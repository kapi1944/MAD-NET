import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const katalog='test-results/formularz';await mkdir(katalog,{recursive:true});
const port=await wybierzPort('MADNET_PORT_FORMULARZA'),adres=`http://127.0.0.1:${port}`;
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
const kafelek=await readFile('tests/fixtures/home-mapa/ciemna.svg');
const wyniki=[],bledy=[],zapytania=[],wyszukiwania=[];
let przegladarka,strona,kontekst,odpowiedzAPI;
const przyjecie=trasa=>trasa.fulfill({status:202,json:{ok:true,status:'accepted',requestId:'TEST-09A'+'W'.repeat(72)}});
async function przygotuj(szerokosc=390){
 await strona.setViewportSize({width:szerokosc,height:1000});zapytania.length=0;odpowiedzAPI=przyjecie;
 await strona.goto(`${adres}/cennik.html`,{waitUntil:'networkidle'});
}
async function danePoprawne(kontakt='telefon'){
 await strona.locator('.availability-tech-toggle[data-tech=LAN]').check();
 await strona.locator('.availability-package[value=LAN-10M]').check();
 await strona.locator('#availability-town').fill('Miejscowość testowa');
 await strona.locator('#availability-street').fill('Testowa 12');
 await strona.locator(kontakt==='telefon'?'#availability-phone':'#availability-email').fill(kontakt==='telefon'?'+48 000 000 000':'formularz@example.invalid');
 await strona.locator('#availability-consent').check();
}
async function wyslij(){await strona.locator('#availability-submit').click();}
async function wybierzOkres(wartosc){
 await strona.locator(`[name=umowa][value="${wartosc}"]`).focus();await strona.keyboard.press('Space');
 assert.equal(await strona.locator('[name=umowa]:checked').inputValue(),wartosc);
}
async function blad(tekst){
 await strona.waitForFunction(()=>document.querySelector('#availability-feedback').dataset.error==='true');
 assert.match(await strona.locator('#availability-feedback').innerText(),tekst);
 assert.ok(await strona.locator('#availability-thanks').isHidden());
}
function zalicz(nazwa){wyniki.push(nazwa);console.log('PASS formularz: '+nazwa);}
// 4.2: mapa wczytuje się sama po wejściu w sekcję; przycisk służy tylko do ponowienia.
async function uruchomMape(){
 await strona.locator('#availability-map').scrollIntoViewIfNeeded();
 await strona.waitForFunction(()=>!document.querySelector('#availability-map-pin').disabled||(!document.querySelector('#availability-map-loading').classList.contains('is-hidden')&&!document.querySelector('#availability-map-load').disabled&&document.querySelector('#availability-map-load').textContent.includes('Ponów')));
 if(await strona.locator('#availability-map-pin').isDisabled())await strona.locator('#availability-map-load').click();
 await strona.waitForFunction(()=>!document.querySelector('#availability-map-pin').disabled);
}
try{
 await poczekajNaSerwer(serwer);przegladarka=await uruchomPrzegladarke();
 kontekst=await przegladarka.newContext({reducedMotion:'reduce',hasTouch:true});
 await kontekst.route('**/*',trasa=>{
  const url=new URL(trasa.request().url());
  if(url.hostname==='127.0.0.1')return trasa.continue();
  if(url.hostname==='tile.openstreetmap.org')return trasa.fulfill({body:kafelek,contentType:'image/svg+xml'});
  throw new Error('Nieoczekiwane zewnętrzne żądanie: '+url.hostname);
 });
 strona=await kontekst.newPage();strona.on('pageerror',blad=>bledy.push(blad.message));
 await strona.route('**/nominatim.openstreetmap.org/search?**',trasa=>{wyszukiwania.push(trasa.request().url());return trasa.fulfill({json:[]});});
 await strona.route('**/api/zapytanie.php',trasa=>{
  zapytania.push({dane:trasa.request().postDataJSON(),klucz:trasa.request().headers()['idempotency-key']});return odpowiedzAPI(trasa);
 });
 for(const szerokosc of [320,390,768,1366,1920]){
  await przygotuj(szerokosc);await wyslij();await blad(/Zaznacz/);
  assert.equal(await strona.evaluate(()=>document.activeElement.id),'availability-interests');
  assert.equal(await strona.locator('[aria-invalid=true]').count(),6);
  for(const pole of await strona.locator('[aria-invalid=true]').all()){
   assert.ok(await pole.evaluate(element=>element.getAttribute('aria-describedby').split(' ').some(id=>{const opis=document.getElementById(id);return opis&&!opis.hidden&&opis.textContent.trim();})));
  }
  assert.equal(await strona.locator('#availability-phone').getAttribute('inputmode'),'tel');
  assert.equal(await strona.locator('#availability-email').getAttribute('inputmode'),'email');
  assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc);
  const wystajace=await strona.locator('#availability-form input:not([type=radio]),#availability-form textarea,#availability-form button,#availability-form .blad-pola:not([hidden])').evaluateAll(elementy=>elementy.filter(element=>{
   if(element.closest('[aria-hidden=true]')||!element.getClientRects().length)return false;
   const pole=element.getBoundingClientRect();return pole.left<0||pole.right>innerWidth+.5;
  }).map(element=>element.id));assert.deepEqual(wystajace,[]);
  await strona.locator('#availability-town').focus();await strona.keyboard.press('Tab');
  assert.equal(await strona.evaluate(()=>document.activeElement.id),'availability-street');
  await strona.locator('#availability-consent').focus();await strona.keyboard.press('Tab');
  assert.equal(await strona.evaluate(()=>document.activeElement.id),'availability-submit','Honeypot poza kolejnością klawiatury');
  await danePoprawne();await strona.locator('#availability-phone').fill('');await wyslij();await blad(/telefon lub e-mail/);
  assert.equal(zapytania.length,0);
  await strona.locator('#availability-phone').fill('+48 000 000 000');await wyslij();
  await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
  assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc);
  assert.ok(await strona.locator('#availability-feedback').evaluate(element=>element.scrollWidth<=element.clientWidth+1),'Pełny identyfikator API o długości 80 znaków mieści się w komunikacie');
  assert.equal(zapytania.length,1);assert.equal(zapytania[0].dane.email,'');assert.equal(zapytania[0].dane.position,null);assert.equal(zapytania[0].dane.consent,true);
  assert.equal(zapytania[0].dane.website,'');assert.match(zapytania[0].klucz,/^[0-9a-f]{32}$/);
  assert.equal(await strona.evaluate(()=>document.activeElement.id),'availability-thanks');
  assert.ok(await strona.locator('#availability-submit').isDisabled());
  await strona.locator('#availability-form').dispatchEvent('submit');assert.equal(zapytania.length,1);
  await strona.locator('#availability-new').click();assert.equal(await strona.locator('#availability-town').inputValue(),'');
  await danePoprawne('email');await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
  assert.equal(zapytania[1].dane.phone,'');assert.notEqual(zapytania[0].klucz,zapytania[1].klucz);
  zalicz(`${szerokosc}px: walidacja, opisy błędów, klawiatura, sam telefon i sam e-mail, brak overflow`);
 }

 await przygotuj();await danePoprawne();
 const danePakietow=await strona.evaluate(()=>PLAN_DATA);
 for(const [technologia,pakiety] of Object.entries(danePakietow)){
  await strona.locator(`.device-tech-tabs [data-technology=${technologia}]`).click();
  for(const pakiet of pakiety){
   await strona.locator(`[data-select-plan="${pakiet.id}"]`).click();
   assert.ok(await strona.locator(`.availability-package[value="${pakiet.id}"]`).isChecked());
  }
 }
 assert.equal(await strona.locator('.availability-package:checked').count(),13);
 await wybierzOkres('none');assert.equal(await strona.evaluate(()=>term),'none');
 await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
 assert.equal(zapytania[0].dane.interest.flatMap(wybor=>wybor.packages).length,13);
 for(const wybor of zapytania[0].dane.interest)assert.deepEqual(wybor.packages,danePakietow[wybor.tech].map(pakiet=>pakiet.id));
 assert.equal(zapytania[0].dane.term,'none');assert.ok(!('price' in zapytania[0].dane));
 await strona.locator('.availability-package[value=LAN-10M]').uncheck();
 await strona.locator('.availability-tech-toggle[data-tech=AIR]').uncheck();
 assert.equal(await strona.locator('.availability-package:checked').count(),7);
 await strona.locator('.device-tech-tabs [data-technology=LAN]').click();
 await wybierzOkres('12');assert.equal(await strona.evaluate(()=>term),'12');
 await strona.locator('.device-tech-tabs [data-technology=FIBER]').click();assert.equal(await strona.locator('[name=umowa]:checked').inputValue(),'24');
 await wybierzOkres('12');assert.match(await strona.locator('#availability-choice-summary').innerText(),/nie opublikowano ceny/);
 await strona.locator('.availability-package-all[data-tech=LAN]').check();await wyslij();
 await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
 assert.deepEqual(zapytania[1].dane.interest.find(wybor=>wybor.tech==='LAN').packages,[]);
 assert.ok(!zapytania[1].dane.interest.some(wybor=>wybor.tech==='AIR'));
 zalicz('13 pakietów z PLAN_DATA, wielokrotny wybór, usuwanie, zmiana technologii i okresu');

 await przygotuj();await danePoprawne('email');await strona.locator('#availability-email').fill('bledny-adres');await wyslij();await blad(/e-mail/);assert.equal(zapytania.length,0);
 await strona.locator('#availability-email').fill('formularz@example.invalid');await strona.locator('#availability-phone').fill('abc1234567');await wyslij();await blad(/cyfr/);assert.equal(zapytania.length,0);
 await strona.locator('#availability-phone').fill('');await strona.locator('#availability-street').fill('Bez numeru');await wyslij();await blad(/numer/);
 await strona.locator('#availability-street').fill('12');await strona.locator('#availability-consent').uncheck();await wyslij();await blad(/Potwierdź/);
 await strona.locator('#availability-consent').check();await strona.locator('#availability-comment').evaluate(element=>element.value='x'.repeat(601));
 await wyslij();await blad(/600 znaków/);assert.equal(zapytania.length,0);
 zalicz('błędny e-mail, litery w telefonie, brak numeru budynku i brak zgody bez POST');

 for(const [kod,wzor] of [[404,/jeszcze dostępna/],[405,/jeszcze dostępna/],[400,/Sprawdź oznaczone/],[500,/chwilowo/],[503,/chwilowo/]]){
  await przygotuj();await danePoprawne();
  odpowiedzAPI=trasa=>trasa.fulfill(kod===400?{status:kod,json:{ok:false,errors:{phone:'Numer wymaga poprawy.'}}}:{status:kod,body:'Brak usługi',contentType:'text/html'});
  await wyslij();await blad(wzor);assert.equal(await strona.locator('#availability-phone').inputValue(),'+48 000 000 000');
  if(kod===400){assert.equal(await strona.locator('#availability-phone').getAttribute('aria-invalid'),'true');assert.equal(await strona.evaluate(()=>document.activeElement.id),'availability-phone');}
  odpowiedzAPI=przyjecie;await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
  assert.equal(zapytania.length,2);assert.equal(zapytania[0].klucz,zapytania[1].klucz);assert.deepEqual(zapytania[0].dane,zapytania[1].dane);
 }
 zalicz('404/405, 400 z błędem pola, 500/503, zachowanie danych i ponowienie z tym samym kluczem');

 await przygotuj();await danePoprawne();odpowiedzAPI=trasa=>trasa.fulfill({status:429,headers:{'Retry-After':'1'},json:{ok:false}});
 await wyslij();await blad(/Zbyt wiele prób/);assert.ok(await strona.locator('#availability-submit').isDisabled());
 await strona.locator('#availability-form').dispatchEvent('submit');assert.equal(zapytania.length,1);
 await strona.waitForFunction(()=>!document.querySelector('#availability-submit').disabled);odpowiedzAPI=przyjecie;
 await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].klucz,zapytania[1].klucz);
 zalicz('429 i Retry-After blokują przedwczesne ponowienie');

 for(const odpowiedz of [{body:'nie JSON',contentType:'text/plain'},{json:{ok:'true',status:'accepted',requestId:'TEST'}},{json:{ok:true}},{json:{ok:true,status:'accepted',requestId:'<script>'}}]){
  await przygotuj();await danePoprawne();odpowiedzAPI=trasa=>trasa.fulfill({status:200,...odpowiedz});await wyslij();await blad(/odpowiedź|potwierdzenia/);
 }
 zalicz('błędny JSON, niepełna odpowiedź i nieprawidłowe potwierdzenia nie pokazują sukcesu');

 await przygotuj();await danePoprawne();await kontekst.setOffline(true);
 await strona.locator('#availability-form').dispatchEvent('submit');await blad(/Brak połączenia/);assert.equal(zapytania.length,0);await kontekst.setOffline(false);
 odpowiedzAPI=trasa=>trasa.abort('failed');await wyslij();await blad(/połączyć z serwerem/);
 odpowiedzAPI=przyjecie;await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].klucz,zapytania[1].klucz);
 zalicz('offline i błąd połączenia: bez utraty danych, świadome ponowienie');

 await przygotuj();await danePoprawne();let zwolnij,rozpoczeto;
 const rozpoczecie=new Promise(zakoncz=>rozpoczeto=zakoncz);
 odpowiedzAPI=async trasa=>{rozpoczeto();await new Promise(zakoncz=>zwolnij=zakoncz);try{await przyjecie(trasa);}catch{}};
 await strona.clock.install();await wyslij();await rozpoczecie;await strona.waitForFunction(()=>document.querySelector('#availability-form').getAttribute('aria-busy')==='true');
 await strona.locator('#availability-form').dispatchEvent('submit');assert.equal(zapytania.length,1);
 await strona.clock.runFor(15001);await blad(/15 sekund/);assert.ok(await strona.locator('#availability-submit').isEnabled());zwolnij();await strona.clock.resume();
 odpowiedzAPI=przyjecie;await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].klucz,zapytania[1].klucz);
 zalicz('timeout 15 s, aria-busy, blokada podwójnego POST i bezpieczne ponowienie');

 await przygotuj();await danePoprawne();
 await strona.route('**/nominatim.openstreetmap.org/search?**',trasa=>trasa.fulfill({json:[{lat:'54.063203',lon:'15.266009'}]}));
 await strona.locator('#availability-address-search').click();await strona.waitForFunction(()=>document.querySelector('#availability-location-summary').classList.contains('has-location'));
 await strona.locator('#availability-street').fill('Nowa testowa 24');assert.match(await strona.locator('#availability-location-description').innerText(),/Nie wskazano/);
 await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].dane.position,null);
 await przygotuj();await danePoprawne();await uruchomMape();
 await strona.locator('#availability-map-pin').click();await strona.locator('#availability-town').fill('');await strona.locator('#availability-street').fill('');
 await strona.locator('#availability-map-pin').click();await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
 assert.equal(zapytania[0].dane.mapSource,'manual');assert.ok(Number.isFinite(zapytania[0].dane.position.lat));
 await strona.locator('#availability-map-clear').click();assert.ok(await strona.locator('#availability-map-clear').isDisabled());
 zalicz('geokodowanie kontrolowane, zmiana adresu usuwa stary punkt, sam punkt i usuwanie znacznika');

 await przygotuj();await danePoprawne();let zwolnijAdres,rozpoczetoAdres;
 const poczatekAdresu=new Promise(zakoncz=>rozpoczetoAdres=zakoncz);
 const opoznionyAdres=async trasa=>{rozpoczetoAdres();await new Promise(zakoncz=>zwolnijAdres=zakoncz);try{await trasa.fulfill({json:[{lat:'54.063203',lon:'15.266009'}]});}catch{}};
 await strona.route('**/nominatim.openstreetmap.org/search?**',opoznionyAdres);
 await strona.locator('#availability-address-search').click();await poczatekAdresu;
 await strona.locator('#availability-street').fill('Zmieniona testowa 44');zwolnijAdres();
 await strona.waitForFunction(()=>!document.querySelector('#availability-address-search').disabled);
 assert.match(await strona.locator('#availability-location-description').innerText(),/Nie wskazano/);
 await strona.unroute('**/nominatim.openstreetmap.org/search?**',opoznionyAdres);
 zalicz('opóźniona odpowiedź geokodowania nie przywraca punktu poprzedniego adresu');

 await strona.route('**/assets/vendor/leaflet/leaflet.js',trasa=>trasa.abort());await przygotuj();await danePoprawne();
 await strona.locator('#availability-map-load').click();await strona.waitForFunction(()=>document.querySelector('#availability-map-load').textContent.includes('Ponów'));
 await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].dane.position,null);
 await strona.unroute('**/assets/vendor/leaflet/leaflet.js');
 await przygotuj();await uruchomMape();
 await strona.locator('#availability-map-pin').focus();await strona.keyboard.press('Enter');assert.match(await strona.locator('#availability-location-description').innerText(),/ręcznie/);
 await strona.locator('#availability-map-pin').tap();
 assert.match(await strona.locator('#availability-location-description').innerText(),/ręcznie/);
 zalicz('niedostępna biblioteka mapy: wysyłka z adresem; ręczne wskazanie klawiaturą/dotykiem');

 await strona.route('https://tile.openstreetmap.org/**',trasa=>trasa.abort());await przygotuj();await danePoprawne();
 await strona.locator('#availability-map-load').click();await strona.waitForFunction(()=>document.querySelector('#availability-map-loading span').textContent.includes('niedostępny'));
 await wyslij();await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);assert.equal(zapytania[0].dane.position,null);
 await strona.unroute('https://tile.openstreetmap.org/**');await strona.locator('#availability-map-load').click();
 await strona.waitForFunction(()=>document.querySelector('#availability-map-loading').classList.contains('is-hidden'));
 zalicz('niedostępny podkład mapy: formularz działa, ponowienie ładuje lokalny podkład');

 for(const sukces of [true,false]){
  await przygotuj();let zwolnijMape,rozpoczetoMape;
  if(!sukces)odpowiedzAPI=trasa=>trasa.fulfill({status:503,json:{ok:false}});
  const poczatekMapy=new Promise(zakoncz=>rozpoczetoMape=zakoncz);
  const opoznionaMapa=async trasa=>{rozpoczetoMape();await new Promise(zakoncz=>zwolnijMape=zakoncz);try{await trasa.abort();}catch{}};
  // 4.2: mapa wczytuje się sama po wejściu w sekcję — opóźnienie dotyczy tego automatycznego wczytania.
  await strona.route('**/assets/vendor/leaflet/leaflet.js',opoznionaMapa);
  await danePoprawne();await poczatekMapy;await wyslij();
  if(sukces)await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);else await blad(/chwilowo/);
  const komunikat=await strona.locator('#availability-feedback').innerText();
  await strona.clock.runFor(12001);
  assert.equal(await strona.locator('#availability-feedback').getAttribute('data-error'),String(!sukces));
  assert.equal(await strona.locator('#availability-feedback').innerText(),komunikat);
  assert.equal(await strona.locator('#availability-thanks').isVisible(),sukces);
  zwolnijMape();await strona.unroute('**/assets/vendor/leaflet/leaflet.js',opoznionaMapa);
 }
 zalicz('opóźniona awaria mapy nie nadpisuje przyjęcia ani błędu API');

 // Etap 4: 2.6 przekazanie miejscowości z HERO, 4.1 przyklejona prawa kolumna, 4.2 mapa bez kliknięcia.
 for(const szerokosc of [1024,1440]){
  await strona.setViewportSize({width:szerokosc,height:900});zapytania.length=0;odpowiedzAPI=przyjecie;
  await strona.goto(`${adres}/cennik.html?miejscowosc=%20trzebiatow%20#kontakt`,{waitUntil:'networkidle'});
  assert.equal(await strona.locator('#availability-town').inputValue(),'Trzebiatów','Nazwa z listy zasięgu w zapisie kanonicznym');
  assert.match(await strona.locator('#availability-picked-address').innerText(),/Trzebiatów/);
  await strona.waitForFunction(()=>!document.querySelector('#availability-map-pin').disabled);
  assert.ok(await strona.locator('#availability-map-loading').evaluate(element=>element.classList.contains('is-hidden')),'Mapa widoczna bez klikania');
  const uklad=await strona.evaluate(async()=>{
   const mapa=document.querySelector('.availability-map-col'),pola=document.querySelector('.availability-fields'),adres=document.querySelector('.availability-address');
   const klatka=()=>new Promise(koniec=>requestAnimationFrame(()=>requestAnimationFrame(koniec)));
   scrollTo(0,adres.getBoundingClientRect().top+scrollY+40);await klatka();const pierwszy=mapa.getBoundingClientRect().top;
   scrollBy(0,160);await klatka();const drugi=mapa.getBoundingClientRect().top;
   return {pierwszy,drugi,obok:mapa.getBoundingClientRect().left>=pola.getBoundingClientRect().right,naglowek:document.querySelector('.wspolny-naglowek').getBoundingClientRect().bottom,dol:mapa.getBoundingClientRect().bottom,wysokosc:innerHeight};
  });
  assert.ok(uklad.obok,'Mapa w prawej kolumnie obok pól');
  assert.ok(Math.abs(uklad.pierwszy-uklad.drugi)<1,`Prawa kolumna przyklejona: ${JSON.stringify(uklad)}`);
  assert.ok(uklad.pierwszy>=uklad.naglowek-1,'Przyklejona kolumna nie chowa się pod nagłówkiem');
  assert.ok(uklad.dol<=uklad.wysokosc+1,`Cała prawa kolumna mieści się na ekranie: ${JSON.stringify(uklad)}`);
  assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc);
 }
 zalicz('1024/1440px: miejscowość z ?miejscowosc=, mapa od razu, prawa kolumna przyklejona i w całości widoczna');

 // 4.3/4.6: wielokrotny wybór formy kontaktu i pory; 4.5 wstępna kwalifikacja w potwierdzeniu.
 await strona.setViewportSize({width:390,height:900});zapytania.length=0;odpowiedzAPI=przyjecie;
 await strona.goto(`${adres}/cennik.html?miejscowosc=Rewal#kontakt`,{waitUntil:'networkidle'});
 await strona.locator('.availability-tech-toggle[data-tech=AIR]').check();
 await strona.locator('#availability-street').fill('Testowa 3');
 await strona.locator('#availability-email').fill('formularz@example.invalid');
 await strona.locator('#availability-email').focus();await strona.keyboard.press('Tab');
 assert.deepEqual(await strona.evaluate(()=>[document.activeElement.name,document.activeElement.value]),['kontakt','phone'],'Preferencje kontaktu dostępne z klawiatury');
 await strona.keyboard.press('Space');await strona.locator('[name=kontakt][value=sms]').check();await strona.locator('[name=pora][value=evening]').check();
 await strona.locator('#availability-consent').check();await wyslij();await blad(/zadzwonić lub wysłać SMS/);
 assert.equal(await strona.locator('#availability-phone').getAttribute('aria-invalid'),'true');assert.equal(zapytania.length,0);
 await strona.locator('#availability-phone').fill('+48 000 000 000');await wyslij();
 await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
 assert.deepEqual(zapytania[0].dane.contactMethods,['phone','sms']);assert.deepEqual(zapytania[0].dane.contactTimes,['evening']);
 assert.equal(zapytania[0].dane.town,'Rewal');
 assert.equal(await strona.locator('#availability-thanks-zasieg').getAttribute('data-status'),'w-zasiegu');
 assert.match(await strona.locator('#availability-thanks-zasieg').innerText(),/^Rewal: wstępnie w zasięgu, wymaga potwierdzenia\.$/);
 assert.match(await strona.locator('#availability-thanks-text').innerText(),/telefonicznie lub SMS-em, wieczorem/);
 await strona.locator('#availability-new').click();
 assert.equal(await strona.locator('[name=kontakt]:checked').count(),0);assert.equal(await strona.locator('#availability-thanks-zasieg').isHidden(),true);
 await danePoprawne('email');await strona.locator('[name=kontakt][value=email]').check();await wyslij();
 await strona.waitForFunction(()=>!document.querySelector('#availability-thanks').hidden);
 assert.deepEqual(zapytania[1].dane.contactMethods,['email']);assert.deepEqual(zapytania[1].dane.contactTimes,[]);
 assert.equal(await strona.locator('#availability-thanks-zasieg').getAttribute('data-status'),'do-sprawdzenia');
 assert.match(await strona.locator('#availability-thanks-zasieg').innerText(),/musimy sprawdzić/);
 assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),390);
 zalicz('preferowany kontakt i pora (wielokrotny wybór, klawiatura), walidacja zgodności z danymi, wynik zasięgu w potwierdzeniu');

 // U5, U6, U8, U15, T.2: teksty sekcji.
 const tekstSekcji=await strona.locator('#kontakt').innerText();
 assert.doesNotMatch(tekstSekcji,/Mad-Net|Bezterminowo|nie doręczenia|Pozostaw puste|[↗↘→☎✉⌖⧉＋×✓✦▣◉]/);
 assert.match(tekstSekcji,/24 miesiące[\s\S]*12 miesięcy[\s\S]*Bez okresu umowy/);
 assert.equal((tekstSekcji.match(/Dostępność sprawdzamy pod Twoim adresem/g)||[]).length,1,'T.2: jedno zastrzeżenie');
 assert.equal(await strona.locator('#availability-submit').innerText(),'Wyślij zapytanie');
 assert.equal(await strona.locator('#kontakt a[href="tel:+48608144747"]').count(),1);
 zalicz('MAD-NET, okres umowy, jedno zastrzeżenie i przyciski bez strzałek');

 await przygotuj();await strona.locator('#availability-phone').fill('');
 await kontekst.grantPermissions(['clipboard-read','clipboard-write']);await strona.locator('#availability-copy').click();
 assert.match(await strona.evaluate(()=>navigator.clipboard.readText()),/ZAPYTANIE O DOSTĘPNOŚĆ/);assert.equal(zapytania.length,0);
 assert.deepEqual(bledy,[]);zalicz('kopiowanie także niepełnego szkicu bez zgody i brak nieobsłużonych wyjątków JS');
}finally{
 await writeFile(`${katalog}/wyniki.json`,JSON.stringify({wyniki,bledy,liczbaKontrolowanychWyszukiwan:wyszukiwania.length},null,2));
 await przegladarka?.close();serwer.kill();
}
