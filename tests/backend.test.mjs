import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {fork,spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {zwaliduj,odczytajKatalog} from '../api/walidacja.mjs';
import {MagazynZapytan} from '../api/magazyn.mjs';
import {utworzAPI} from '../api/aplikacja.mjs';
import {sprawdzKonfiguracje,konfiguracjaZeSrodowiska} from '../api/konfiguracja.mjs';
import {przygotujWiadomosc,obsluzKolejke,utworzTransportSMTP} from '../api/poczta.mjs';
import {odczytajZasieg,ocenZasieg} from '../api/zasieg.mjs';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {przykladoweDane,srodowiskoTestowe} from './backend-pomoc.mjs';

test('backend: poprawne zapytanie zostaje trwale przyjęte przed odpowiedzią',async test=>{
 const {wyslij,magazyn,konfiguracja}=await srodowiskoTestowe(test);
 const odpowiedz=await wyslij();assert.equal(odpowiedz.status,202);
 assert.equal(odpowiedz.headers.get('cache-control'),'no-store');assert.equal(odpowiedz.headers.get('x-content-type-options'),'nosniff');
 const wynik=await odpowiedz.json();assert.equal(wynik.status,'accepted');assert.match(wynik.requestId,/^MN_[a-f0-9]{32}$/);
 const drugaBaza=new MagazynZapytan(konfiguracja);
 try{assert.equal(drugaBaza.baza.prepare('SELECT stan FROM zapytania WHERE id=?').get(wynik.requestId).stan,'pending');}finally{drugaBaza.zamknij();}
 assert.equal(magazyn.statystyki()[0].liczba,1);
});
test('backend: telefon LUB e-mail, opcjonalne imię i sam punkt',()=>{
 for(const kontakt of [{phone:'+48 000 000 000',email:''},{phone:'',email:'test@example.invalid'}]){
  const dane={...przykladoweDane(),...kontakt,name:''};assert.ok(zwaliduj(dane).dane);
  assert.ok(zwaliduj({...dane,town:'',street:'',position:{lat:54,lng:15},mapSource:'manual'}).dane);
 }
 const brak=zwaliduj({...przykladoweDane(),phone:'',email:''});assert.ok(brak.bledy.phone);assert.ok(brak.bledy.email);
 assert.ok(zwaliduj({...przykladoweDane(),phone:'+48\u00a0000\u00a0000\u00a0000'}).dane,'Spacje nierozdzielające w skopiowanym telefonie są obsługiwane jak we frontendzie');
});
test('backend: walidacja pól, typów, struktur, kontaktu, lokalizacji i zgody',()=>{
 const przypadki=[{phone:'abc1234567'},{email:'zly-adres'},{consent:'true'},{consent:false},{term:24},{term:'48'},
  {town:'A'},{street:'Bez numeru'},{name:'x'.repeat(101)},{comment:'x'.repeat(601)},{comment:[]},{name:null},
  {position:{lat:'54',lng:15},mapSource:'manual'},{position:{lat:91,lng:15},mapSource:'manual'},
  {position:{lat:54,lng:181},mapSource:'geocode'},{mapSource:'manual'},{position:{lat:54,lng:15},mapSource:'none'},
  {position:{lat:54,lng:15,dokladnosc:5},mapSource:'manual'},{cena:1},{website:'bot'},{website:' '},
  {name:'Tekst\u0000'},{name:'\uD800'},{email:'test@example.invalid\r\nBcc: intruz@example.invalid'},
  {phone:'+48 000 000 000\n'},{name:'Nagłówek\r\nBcc: test@example.invalid'}];
 for(const zmiana of przypadki)assert.ok(!zwaliduj({...przykladoweDane(),...zmiana}).dane,JSON.stringify(zmiana));
 for(const dane of [null,[],true,{},'tekst'])assert.ok(!zwaliduj(dane).dane);
 assert.ok(zwaliduj({...przykladoweDane(),comment:'Pierwsza linia\nDruga linia\ttekst'}).dane);
 assert.ok(zwaliduj({...przykladoweDane(),comment:'😀'.repeat(300)}).dane);
 assert.ok(!zwaliduj({...przykladoweDane(),comment:'😀'.repeat(301)}).dane);
});
test('backend: wszystkie 13 pakietów ze źródła, wiele pakietów i okresy',()=>{
 const katalog=odczytajKatalog();assert.equal(Object.values(katalog).flat().length,13);
 for(const term of ['12','24','none'])assert.ok(zwaliduj({...przykladoweDane(),term,interest:Object.entries(katalog).map(([tech,packages])=>({tech,packages}))}).dane);
 for(const interest of [[{tech:'LAN',packages:['LAN-999M']}],[{tech:'LAN',packages:['FIBER-50M']}],[{tech:'LAN',packages:['LAN-10M','LAN-10M']}],[{tech:'LAN',packages:[],price:1}],[{tech:'LAN',packages:[]},{tech:'LAN',packages:[]}],[{tech:'__proto__',packages:[]}],[]])assert.ok(!zwaliduj({...przykladoweDane(),interest}).dane);
 assert.ok(zwaliduj({...przykladoweDane(),interest:[{tech:'FIBER',packages:[]}]}).dane);
});
test('backend HTTP: błędny JSON, rozmiar, honeypot, pola, metoda i origin',async test=>{
 const {wyslij,adres,magazyn,konfiguracja}=await srodowiskoTestowe(test);
 for(const [dane,status] of [['{',400],['x'.repeat(16385),413],[{...przykladoweDane(),website:'bot'},400],[{...przykladoweDane(),email:'blad'},400]])assert.equal((await wyslij(dane)).status,status);
 const bledy=await (await wyslij({...przykladoweDane(),phone:'',email:''})).json();assert.ok(bledy.errors.phone);
 assert.equal((await wyslij(przykladoweDane(),'zly')).status,400);
 for(const [headers,status] of [[{'Content-Type':'text/plain'},415],[{Origin:'https://intruz.example.invalid'},403],[{'Sec-Fetch-Site':'cross-site'},403]]){
  const odpowiedz=await fetch(adres+'/api/zapytanie.php',{method:'POST',headers:{Origin:konfiguracja.origin,'Content-Type':'application/json','Idempotency-Key':'a'.repeat(32),...headers},body:JSON.stringify(przykladoweDane())});assert.equal(odpowiedz.status,status);
 }
 const metoda=await fetch(adres+'/api/zapytanie.php');assert.equal(metoda.status,405);assert.equal(metoda.headers.get('allow'),'POST');
 assert.equal(magazyn.statystyki().length,0);
});
test('backend: limit prób i ponowienie przyjętego zgłoszenia ponad limit',async test=>{
 const {wyslij,magazyn}=await srodowiskoTestowe(test,{limitIP:2});
 const klucz='1'.repeat(32),dane=przykladoweDane();
 assert.equal((await wyslij(dane,klucz)).status,202);assert.equal((await wyslij({...dane,consent:false})).status,400);
 const limit=await wyslij();assert.equal(limit.status,429);assert.ok(Number(limit.headers.get('retry-after'))>0);
 assert.equal((await wyslij(dane,klucz)).status,200);
 assert.ok(!JSON.stringify(magazyn.baza.prepare('SELECT * FROM limity').all()).includes('127.0.0.1'));
 magazyn.baza.prepare('UPDATE limity SET wygasa=0').run();assert.equal((await wyslij()).status,202);
});
test('backend: próby ponad limit jednego IP nie wyczerpują limitu globalnego',async test=>{
 const {magazyn}=await srodowiskoTestowe(test,{limitIP:2,limitGlobalny:5});
 const wynikiA=Array.from({length:20},()=>magazyn.ogranicz('192.0.2.10'));
 assert.equal(wynikiA.filter(przerwa=>przerwa===0).length,2);assert.ok(wynikiA.slice(2).every(przerwa=>przerwa>0));
 assert.deepEqual(['192.0.2.11','192.0.2.11','192.0.2.12'].map(ip=>magazyn.ogranicz(ip)),[0,0,0],'Inni klienci nadal mogą wysłać zapytanie');
 assert.ok(magazyn.ogranicz('192.0.2.13')>0,'Limit globalny nadal działa');
});
test('backend: wiek najstarszego oczekującego zgłoszenia i spójna kopia bazy',async test=>{
 const {wyslij,magazyn,konfiguracja,katalog}=await srodowiskoTestowe(test);
 assert.equal(magazyn.najstarszeOczekujace(),null);
 await wyslij();magazyn.baza.prepare('UPDATE zapytania SET utworzono=?').run(Date.now()-30*60000);
 assert.equal(magazyn.najstarszeOczekujace(),30);
 const cel=join(katalog,'kopia-test.sqlite');magazyn.kopia(cel);
 const kopia=new DatabaseSync(cel);try{assert.equal(kopia.prepare('SELECT count(*) AS liczba FROM zapytania').get().liczba,1);}finally{kopia.close();}
 for(const zly of [cel,'kopia.sqlite',join(konfiguracja.publiczny,'kopia.sqlite'),join(katalog,'kopia.txt')])assert.throws(()=>magazyn.kopia(zly),/backup_target_invalid/);
});
test('backend: atomowa idempotencja, konflikt i równoległe HTTP',async test=>{
 const {wyslij,magazyn}=await srodowiskoTestowe(test);const klucz='2'.repeat(32);
 const odpowiedzi=await Promise.all(Array.from({length:10},()=>wyslij(przykladoweDane(),klucz)));
 assert.equal(odpowiedzi.filter(odpowiedz=>odpowiedz.status===202).length,1);
 const tresci=await Promise.all(odpowiedzi.map(odpowiedz=>odpowiedz.json()));assert.equal(new Set(tresci.map(wynik=>wynik.requestId)).size,1);
 assert.equal((await wyslij({...przykladoweDane(),comment:'Inne dane'},klucz)).status,409);
 assert.equal(magazyn.statystyki()[0].liczba,1);
});
test('backend: atomowość między osobnymi procesami i równoległe limity',async test=>{
 const {konfiguracja,magazyn}=await srodowiskoTestowe(test,{limitIP:2});
 const proces=(rodzaj)=>new Promise((rozwiaz,odrzuc)=>{
  const potomny=fork(new URL('./backend-proces.mjs',import.meta.url),{stdio:['ignore','ignore','pipe','ipc']});let wynik;
  potomny.on('message',dane=>{wynik=dane;});potomny.on('error',odrzuc);potomny.on('exit',kod=>kod===0?rozwiaz(wynik):odrzuc(new Error('Proces testu: '+kod)));
  potomny.send({konfiguracja,klucz:'3'.repeat(32),rodzaj});
 });
 const wyniki=await Promise.all([proces('accept'),proces('accept')]);assert.deepEqual(wyniki.map(wynik=>wynik.status).sort(),[200,202]);
 assert.equal(magazyn.statystyki()[0].liczba,1);
 const limity=await Promise.all(Array.from({length:5},()=>proces('limit')));assert.equal(limity.filter(wynik=>wynik===0).length,2);
});
test('backend: równolegli workerzy rezerwują tylko jedno zadanie',async test=>{
 const {wyslij,magazyn,konfiguracja}=await srodowiskoTestowe(test);await wyslij();
 const drugaBaza=new MagazynZapytan(konfiguracja),wiadomosci=[];
 try{
  const transport={async wyslij(wiadomosc){wiadomosci.push(wiadomosc);await new Promise(rozwiaz=>setTimeout(rozwiaz,30));}};
  const wyniki=await Promise.all([obsluzKolejke(magazyn,transport,konfiguracja),obsluzKolejke(drugaBaza,transport,konfiguracja)]);
  assert.equal(wyniki.filter(Boolean).length,1);assert.equal(wiadomosci.length,1);
 }finally{drugaBaza.zamknij();}
});
test('backend: zaufanie proxy jest jawne, nagłówek publicznego klienta ignorowany',async test=>{
 const {wyslij,adres,konfiguracja}=await srodowiskoTestowe(test,{limitIP:1});
 const wyslijZIP=ip=>fetch(adres+'/api/zapytanie.php',{method:'POST',headers:{Origin:konfiguracja.origin,'Content-Type':'application/json','Idempotency-Key':randomBytes(16).toString('hex'),'X-Real-IP':ip},body:JSON.stringify(przykladoweDane())});
 assert.equal((await wyslijZIP('192.0.2.1')).status,202);assert.equal((await wyslijZIP('192.0.2.2')).status,429);
 konfiguracja.proxyLokalne=true;
 assert.equal((await wyslijZIP('192.0.2.1')).status,202);assert.equal((await wyslijZIP('192.0.2.2')).status,202);
 assert.equal((await wyslijZIP('nieprawidlowy')).status,503);assert.equal((await wyslij()).status,503);
});
test('backend: transport przechwytuje czytelną wiadomość i nie powiela ponowień',async test=>{
 const {wyslij,magazyn,konfiguracja,logi}=await srodowiskoTestowe(test);const klucz='4'.repeat(32),wiadomosci=[];
 const dane={...przykladoweDane(),email:'klient@example.invalid',interest:[{tech:'LAN',packages:['LAN-10M','LAN-20M']},{tech:'FIBER',packages:[]} ]};
 await wyslij(dane,klucz);await obsluzKolejke(magazyn,{async wyslij(wiadomosc){wiadomosci.push(wiadomosc);}},konfiguracja,zdarzenie=>logi.push(zdarzenie));
 assert.equal(wiadomosci.length,1);assert.match(wiadomosci[0].text,/LAN-10M, LAN-20M/);assert.match(wiadomosci[0].text,/Testowa 12/);assert.match(wiadomosci[0].text,/UTC/);
 assert.equal(wiadomosci[0].from.address,'nadawca@example.invalid');assert.equal(wiadomosci[0].replyTo.address,dane.email);
 assert.ok(!wiadomosci[0].subject.includes(dane.name));assert.equal(wiadomosci[0].encoding,'utf-8');
 assert.equal((await wyslij(dane,klucz)).status,200);
 assert.equal(await obsluzKolejke(magazyn,{async wyslij(){throw new Error('Nie wolno wysłać duplikatu');}},konfiguracja),false);
 assert.equal(magazyn.baza.prepare('SELECT dane FROM zapytania').get().dane,null);
 assert.ok(!JSON.stringify(logi).includes(dane.phone));assert.ok(!JSON.stringify(logi).includes(dane.email));
});
test('backend: błąd SMTP i timeout nie cofają trwałego przyjęcia ani nie duplikują',async test=>{
 const {wyslij,magazyn,konfiguracja,logi}=await srodowiskoTestowe(test);
 for(const blad of [new Error('SMTP_PASSWORD=sekret dane klienta'),Object.assign(new Error('timeout'),{name:'TimeoutError'})]){
  const klucz=randomBytes(16).toString('hex'),odpowiedz=await wyslij(przykladoweDane(),klucz);assert.equal(odpowiedz.status,202);
  await obsluzKolejke(magazyn,{async wyslij(){throw blad;}},konfiguracja,zdarzenie=>logi.push(zdarzenie));
  assert.equal((await wyslij(przykladoweDane(),klucz)).status,200);
 }
 assert.equal(magazyn.statystyki()[0].stan,'uncertain');assert.equal(magazyn.statystyki()[0].liczba,2);
 assert.ok(magazyn.baza.prepare('SELECT dane FROM zapytania').all().every(rekord=>rekord.dane));
 assert.ok(!JSON.stringify(logi).includes('SMTP_PASSWORD'));assert.ok(!JSON.stringify(logi).includes('timeout'));
 await wyslij();await obsluzKolejke(magazyn,{async wyslij(){throw Object.assign(new Error('Kontrolowana odmowa'),{responseCode:451});}},konfiguracja);
 assert.equal(magazyn.statystyki().find(grupa=>grupa.stan==='failed').liczba,1);
});
test('backend: adapter SMTP wymaga TLS, nie loguje protokołu i ogranicza czas',async test=>{
 const {konfiguracja}=await srodowiskoTestowe(test);let opcje,wyslana;
 const konfiguracjaSMTP={...konfiguracja,tryb:'smtp',smtpWlaczone:true,smtp:{...konfiguracja.smtp,host:'smtp.example.invalid',port:465,szyfrowanie:'tls',uzytkownik:'syntetyczny',haslo:'test-bez-wartosci'}};
 const transport=await utworzTransportSMTP(konfiguracjaSMTP,ustawienia=>{opcje=ustawienia;return {async sendMail(wiadomosc){wyslana=wiadomosc;return {accepted:['biuro@example.invalid'],rejected:[]};}};});
 await transport.wyslij({subject:'Test'});assert.equal(opcje.tls.rejectUnauthorized,true);assert.equal(opcje.tls.minVersion,'TLSv1.2');assert.equal(opcje.requireTLS,true);assert.equal(opcje.secure,true);
 assert.equal(opcje.logger,false);assert.equal(opcje.debug,false);assert.equal(opcje.disableFileAccess,true);assert.equal(opcje.disableUrlAccess,true);assert.ok(wyslana.signal instanceof AbortSignal);
 const odmowa=await utworzTransportSMTP(konfiguracjaSMTP,()=>({async sendMail(){return {accepted:[],rejected:['biuro@example.invalid']};}}));
 await assert.rejects(odmowa.wyslij({}),/transport_not_accepted/);
 const timeout=await utworzTransportSMTP(konfiguracjaSMTP,()=>({async sendMail(){throw Object.assign(new Error('Kontrolowany timeout'),{name:'TimeoutError'});}}));
 await assert.rejects(timeout.wyslij({}),{name:'TimeoutError'});
});
test('backend: błąd potwierdzenia klienta jest osobnym wynikiem',async test=>{
 const {wyslij,magazyn,konfiguracja}=await srodowiskoTestowe(test,{potwierdzenia:true});
 const wynik=await (await wyslij({...przykladoweDane(),email:'klient@example.invalid'})).json();assert.equal(wynik.confirmationStatus,'queued');
 const wiadomosci=[];await obsluzKolejke(magazyn,{async wyslij(wiadomosc){wiadomosci.push(wiadomosc);}},konfiguracja);
 await obsluzKolejke(magazyn,{async wyslij(wiadomosc){wiadomosci.push(wiadomosc);throw new Error('awaria');}},konfiguracja);
 assert.equal(wiadomosci.length,2);assert.match(wiadomosci[1].text,/nie zawarcie umowy/);
 const stan=magazyn.statystyki()[0];assert.equal(stan.stan,'smtp_accepted');assert.equal(stan.potwierdzenie,'uncertain');
 assert.ok(magazyn.ponow(wynik.requestId));await obsluzKolejke(magazyn,{async wyslij(wiadomosc){assert.match(wiadomosc.subject,/przyjęcie/);}},konfiguracja);
 assert.equal(magazyn.baza.prepare('SELECT dane FROM zapytania').get().dane,null);
});
test('backend: awaria zapisu nie daje sukcesu ani szczegółów wyjątku',async test=>{
 const {wyslij,magazyn,logi}=await srodowiskoTestowe(test);
 magazyn.baza.exec("CREATE TRIGGER awaria BEFORE INSERT ON zapytania BEGIN SELECT RAISE(ABORT,'sekret@example.invalid'); END;");
 const odpowiedz=await wyslij();assert.equal(odpowiedz.status,503);
 assert.ok(!(await odpowiedz.text()).includes('sekret'));assert.ok(!JSON.stringify(logi).includes('sekret'));assert.equal(magazyn.statystyki().length,0);
});
test('backend: konfiguracja nie pozwala na przypadkowe SMTP i publiczny magazyn',async test=>{
 assert.throws(()=>sprawdzKonfiguracje(konfiguracjaZeSrodowiska({})),/configuration_unavailable/);
 const {konfiguracja}=await srodowiskoTestowe(test);
 for(const zmiana of [{host:'0.0.0.0'},{origin:'https://example.invalid'},{sekret:''},{magazyn:konfiguracja.publiczny},{smtpWlaczone:true},{tryb:'smtp'}])assert.throws(()=>sprawdzKonfiguracje({...konfiguracja,...zmiana}));
 await assert.rejects(utworzTransportSMTP(konfiguracja),/smtp_disabled/);
 const serwer=createServer(utworzAPI(null,null));await new Promise(rozwiaz=>serwer.listen(0,'127.0.0.1',rozwiaz));
 try{assert.equal((await fetch(`http://127.0.0.1:${serwer.address().port}/api/zapytanie.php`,{method:'POST'})).status,503);}finally{await new Promise(rozwiaz=>serwer.close(rozwiaz));}
});
test('backend: retencja i odzyskanie stanu po przerwanym transporcie',async test=>{
 const {magazyn,wyslij}=await srodowiskoTestowe(test);
 await wyslij();const zadanie=magazyn.pobierzZadanie();assert.ok(zadanie);
 magazyn.baza.prepare('UPDATE zapytania SET zmieniono=0').run();assert.equal(magazyn.pobierzZadanie(),null);assert.equal(magazyn.statystyki()[0].stan,'uncertain');
 assert.ok(magazyn.ponow(zadanie.id));assert.equal(magazyn.pobierzZadanie().id,zadanie.id);
 magazyn.baza.prepare('UPDATE zapytania SET wygasa=0,deduplikacja_do=0').run();magazyn.porzadkuj();assert.equal(magazyn.statystyki().length,0);
});
test('backend CLI: brak konfiguracji blokuje start; przerwanie procesu zachowuje przyjęte zgłoszenie',async test=>{
 const brak=spawnSync(process.execPath,['api/serwer.mjs'],{encoding:'utf8',env:{...process.env,MADNET_TRYB:'disabled'}});
 assert.equal(brak.status,1);assert.match(brak.stderr,/configuration_or_storage_unavailable/);
 const {konfiguracja,magazyn}=await srodowiskoTestowe(test);
 const potomny=spawn(process.execPath,['api/serwer.mjs','serve'],{env:{...process.env,MADNET_TRYB:'test',MADNET_HOST:'127.0.0.1',MADNET_PORT:'0',MADNET_ORIGIN:konfiguracja.origin,MADNET_PUBLICZNY:konfiguracja.publiczny,MADNET_MAGAZYN:konfiguracja.magazyn,MADNET_SEKRET:konfiguracja.sekret,MADNET_RETENCJA_GODZINY:'1'},stdio:['ignore','pipe','pipe']});
 let logi='',diagnostyka='';potomny.stdout.on('data',czesc=>{logi+=czesc;});potomny.stderr.on('data',czesc=>{diagnostyka+=czesc;});
 try{
  const port=await new Promise((rozwiaz,odrzuc)=>{
   const zegar=setTimeout(()=>odrzuc(new Error('Brak startu lokalnego API')),5000);
   potomny.once('error',blad=>{clearTimeout(zegar);odrzuc(blad);});
   potomny.stdout.on('data',()=>{for(const linia of logi.split('\n').slice(0,-1)){const zdarzenie=JSON.parse(linia);if(zdarzenie.zdarzenie==='api_listening'){clearTimeout(zegar);rozwiaz(zdarzenie.port);}}});
  });
  const odpowiedz=await fetch(`http://127.0.0.1:${port}/api/zapytanie.php`,{method:'POST',headers:{Origin:konfiguracja.origin,'Content-Type':'application/json','Idempotency-Key':'9'.repeat(32)},body:JSON.stringify(przykladoweDane())});
  assert.equal(odpowiedz.status,202);await odpowiedz.json();
 }finally{
  if(potomny.exitCode===null){const koniec=new Promise(rozwiaz=>potomny.once('exit',rozwiaz));potomny.kill();await koniec;}
 }
 assert.equal(magazyn.statystyki()[0].stan,'pending');assert.equal(magazyn.statystyki()[0].liczba,1);
 assert.ok(!logi.includes(przykladoweDane().phone));assert.equal(diagnostyka,'');
});
test('backend etap 4: preferowany kontakt i pora — wielokrotny wybór, kolejność kanoniczna, zgodność z danymi',()=>{
 const pelne=zwaliduj({...przykladoweDane(),email:'klient@example.invalid',contactMethods:['email','sms','phone'],contactTimes:['evening','morning']}).dane;
 assert.deepEqual(pelne.contactMethods,['phone','sms','email']);assert.deepEqual(pelne.contactTimes,['morning','evening']);
 const bez=zwaliduj(przykladoweDane()).dane;assert.deepEqual([bez.contactMethods,bez.contactTimes],[[],[]],'Starszy formularz bez preferencji jest przyjmowany');
 assert.ok(zwaliduj({...przykladoweDane(),contactMethods:[],contactTimes:[]}).dane);
 for(const zmiana of [{contactMethods:'phone'},{contactMethods:['fax']},{contactMethods:['phone','phone']},{contactMethods:[1]},{contactMethods:null},
  {contactMethods:['phone','sms','email','phone']},{contactTimes:['noc']},{contactTimes:{0:'morning'}},{contactTimes:['morning','morning']},{kontakt:['phone']}]){
  const wynik=zwaliduj({...przykladoweDane(),...zmiana});assert.ok(!wynik.dane,JSON.stringify(zmiana));
 }
 assert.equal(zwaliduj({...przykladoweDane(),contactMethods:['fax']}).kod,'invalid_contact_preferences');
 const smsBezTelefonu=zwaliduj({...przykladoweDane(),phone:'',email:'klient@example.invalid',contactMethods:['sms']});assert.ok(smsBezTelefonu.bledy.phone);assert.ok(!smsBezTelefonu.bledy.email);
 const mailBezAdresu=zwaliduj({...przykladoweDane(),contactMethods:['email']});assert.ok(mailBezAdresu.bledy.email);
});
test('backend etap 4: lista zasięgu z assets/js/zasieg.js i reguła wstępnej kwalifikacji',async()=>{
 const zrodlo=await readFile(new URL('../assets/js/zasieg.js',import.meta.url),'utf8');
 const lista=odczytajZasieg();assert.equal(lista.tymczasowe,true);assert.ok(lista.miejscowosci.length>0);
 for(const wpis of lista.miejscowosci)assert.ok(zrodlo.includes(`nazwa: '${wpis.nazwa}'`),wpis.nazwa);
 assert.equal(globalThis.madnetSprawdzZasieg,undefined,'Lista wykonywana w odizolowanym kontekście');
 const lan=[{tech:'LAN',packages:[]}];
 assert.deepEqual([ocenZasieg({town:'  TRZEBIATOW ',interest:lan}).status,ocenZasieg({town:'Trzebiatów',interest:lan}).miejscowosc],['w-zasiegu','Trzebiatów']);
 assert.equal(ocenZasieg({town:'Miejscowość testowa',interest:lan}).status,'do-sprawdzenia');
 assert.equal(ocenZasieg({town:'',interest:lan}).status,'do-sprawdzenia','Sam punkt na mapie wymaga sprawdzenia');
 const tylkoAir={wersja:'test',tymczasowe:true,sprawdz:()=>({status:'w-zasiegu',miejscowosc:'Testowo',technologie:['AIR']})};
 assert.equal(ocenZasieg({town:'Testowo',interest:lan},tylkoAir).status,'do-sprawdzenia','Miejscowość bez wybranej technologii');
 assert.deepEqual(ocenZasieg({town:'Testowo',interest:[...lan,{tech:'AIR',packages:[]}]},tylkoAir).technologie,['AIR']);
});
test('backend etap 4: wiadomości z preferencjami, okresem umowy i wynikiem zasięgu',async test=>{
 const {wyslij,magazyn,konfiguracja}=await srodowiskoTestowe(test,{potwierdzenia:true});const wiadomosci=[];
 const dane={...przykladoweDane(),town:'Rewal',email:'klient@example.invalid',term:'none',contactMethods:['phone','email'],contactTimes:['afternoon'],comment:'Tekst tylko dla firmy.'};
 assert.equal((await wyslij(dane)).status,202);
 while(await obsluzKolejke(magazyn,{async wyslij(wiadomosc){wiadomosci.push(wiadomosc);}},konfiguracja)){}
 assert.equal(wiadomosci.length,2);const [firmowa,klienta]=wiadomosci.map(wiadomosc=>wiadomosc.text);
 assert.match(firmowa,/Preferowany kontakt: telefon, e-mail · pora: po południu/);
 assert.match(firmowa,/Wstępna kwalifikacja: wstępnie w zasięgu, wymaga potwierdzenia — Rewal \(LAN; lista tymczasowa/);
 assert.match(firmowa,/Okres umowy: bez okresu umowy/);assert.match(firmowa,/Tekst tylko dla firmy/);
 assert.match(klienta,/Rewal: wstępnie w zasięgu, wymaga potwierdzenia\./);assert.match(klienta,/Preferowany kontakt: telefon, e-mail · pora: po południu/);
 assert.match(klienta,/LAN: LAN-10M/);assert.match(klienta,/Okres umowy: bez okresu umowy/);assert.match(klienta,/608 144 747/);
 assert.ok(!klienta.includes('Tekst tylko dla firmy')&&!klienta.includes(dane.name),'Do klienta nie wraca dowolny tekst z formularza');
 assert.ok(!/LAN|FIBER|AIR/.test(klienta.split('WSTĘPNA OCENA')[1]),'Wynik dla klienta bez nazw technologii (lista tymczasowa)');
 assert.ok(!/Mad-Net|Bezterminowo/.test(firmowa+klienta));
 // 4.7: list HTML z logo-napisem i dwoma przyciskami; dane klienta zawsze z ucieczką, firma dostaje sam tekst.
 const html=wiadomosci[1].html;
 assert.match(html,/MAD<span[^>]*>-<\/span>NET/);assert.match(html,/href="tel:\+48608144747"[^>]*>Zadzwoń 608 144 747<\/a>/);
 assert.match(html,/href="[^"]*\/cennik\.html#cennik"[^>]*>Zobacz cennik<\/a>/);assert.match(html,/w ciągu 2 dni roboczych/);
 assert.match(html,/<ol[^>]*>(<li[^>]*>[^<]+<\/li>){3}<\/ol>/,'4.8: Co dalej w 3 krokach');assert.match(html,/Jak przygotować się do rozmowy<\/p><ul/);
 assert.match(wiadomosci[1].text,/CO DALEJ\n1\. [\s\S]*JAK PRZYGOTOWAĆ SIĘ DO ROZMOWY\n- /);
 assert.ok(!html.includes('Tekst tylko dla firmy')&&!html.includes(dane.name),'HTML bez dowolnego tekstu z formularza');
 assert.equal(wiadomosci[0].html,undefined,'Wiadomość do firmy pozostaje tekstowa');
 const zlosliwy=przygotujWiadomosc({dane:{...dane,street:'<img src=x onerror=alert(1)>'},id:'MN_html',rodzaj:'klient',utworzono:0},konfiguracja).html;
 assert.ok(!zlosliwy.includes('<img')&&zlosliwy.includes('&lt;img src=x onerror=alert(1)&gt;'),'Adres z formularza trafia do HTML jako tekst');
 const stara=przygotujWiadomosc({dane:{...przykladoweDane(),town:''},id:'MN_test',rodzaj:'firma',utworzono:0},konfiguracja).text;
 assert.match(stara,/Preferowany kontakt: bez preferencji/);assert.match(stara,/Wstępna kwalifikacja: do sprawdzenia — podano tylko punkt/);
});
