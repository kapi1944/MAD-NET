import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:tls';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {przykladoweDane,srodowiskoTestowe} from './backend-pomoc.mjs';
import {utworzTransportSMTP,przygotujWiadomosc} from '../api/poczta.mjs';

const poczta=createRequire(new URL('../api/package.json',import.meta.url))('nodemailer');
// Kontrolowany serwer testowy, wyłącznie loopback. Nie jest klientem SMTP ani adapterem produkcyjnym.
async function serwerTestowy(test,katalog){
 const openssl=process.env.MADNET_OPENSSL||(process.platform==='win32'?'C:\\Program Files\\Git\\usr\\bin\\openssl.exe':'openssl');
 const klucz=join(katalog,'test.key'),certyfikat=join(katalog,'test.pem');
 execFileSync(openssl,['req','-x509','-newkey','rsa:2048','-nodes','-keyout',klucz,'-out',certyfikat,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1'],{stdio:'ignore'});
 const cert=await readFile(certyfikat),polaczenia=new Set(),wiadomosci=[],komendy=[];
 let awaria=false,zawieszenie=false;
 const serwer=createServer({key:await readFile(klucz),cert},gniazdo=>{
  polaczenia.add(gniazdo);gniazdo.on('close',()=>polaczenia.delete(gniazdo));gniazdo.on('error',()=>{});
  gniazdo.setEncoding('utf8');gniazdo.write('220 localhost test\r\n');
  let bufor='',dane=false,tresc=[];
  gniazdo.on('data',czesc=>{
   bufor+=czesc;let koniec;
   while((koniec=bufor.indexOf('\r\n'))>=0){
    const linia=bufor.slice(0,koniec);bufor=bufor.slice(koniec+2);
    if(dane){
     if(linia!=='.'){tresc.push(linia);continue;}
     dane=false;if(zawieszenie)continue;
     if(awaria)gniazdo.write('451 Temporary test failure\r\n');
     else{wiadomosci.push(tresc.join('\r\n'));gniazdo.write('250 queued in test capture\r\n');}
     tresc=[];continue;
    }
    // Dane uwierzytelniające pozostają poza diagnostyką, również w fixture.
    const komenda=linia.split(' ')[0];komendy.push(komenda);
    if(komenda==='EHLO')gniazdo.write('250-localhost\r\n250-AUTH PLAIN\r\n250 SIZE 20000\r\n');
    else if(komenda==='AUTH')gniazdo.write('235 Authenticated test\r\n');
    else if(['MAIL','RCPT','RSET','NOOP'].includes(komenda))gniazdo.write('250 OK\r\n');
    else if(komenda==='DATA'){dane=true;gniazdo.write('354 End with dot\r\n');}
    else if(komenda==='QUIT'){gniazdo.end('221 Bye\r\n');}
    else gniazdo.write('500 Unsupported test command\r\n');
   }
  });
 });
 serwer.on('tlsClientError',()=>{});
 await new Promise(rozwiaz=>serwer.listen(0,'127.0.0.1',rozwiaz));
 test.after(async()=>{for(const polaczenie of polaczenia)polaczenie.destroy();await new Promise(rozwiaz=>serwer.close(rozwiaz));});
 return {port:serwer.address().port,cert,wiadomosci,komendy,ustawAwarie:()=>{awaria=true;},ustawTimeout:()=>{awaria=false;zawieszenie=true;}};
}
test('SMTP lokalnie: prawdziwy Nodemailer, TLS, UTF-8, odmowa i timeout bez prawdziwej poczty',async test=>{
 const {katalog,konfiguracja}=await srodowiskoTestowe(test);
 const serwer=await serwerTestowy(test,katalog);
 const konfiguracjaSMTP={...konfiguracja,tryb:'smtp',smtpWlaczone:true,smtp:{...konfiguracja.smtp,host:'127.0.0.1',port:serwer.port,szyfrowanie:'tls',uzytkownik:'test',haslo:'syntetyczne',nadawca:'nadawca@example.invalid',odbiorca:'biuro@example.invalid'}};
 const transport=await utworzTransportSMTP(konfiguracjaSMTP,opcje=>poczta.createTransport({...opcje,tls:{...opcje.tls,ca:serwer.cert,servername:'localhost'}}));
 const wiadomosc=przygotujWiadomosc({id:'MN_TEST',rodzaj:'firma',utworzono:Date.now(),dane:{...przykladoweDane(),email:'klient@example.invalid'}},konfiguracjaSMTP);
 await transport.wyslij(wiadomosc);
 assert.equal(serwer.wiadomosci.length,1);
 const zapis=serwer.wiadomosci[0];assert.match(zapis,/Content-Type: text\/plain; charset=utf-8/i);assert.match(zapis,/Reply-To: klient@example.invalid/);assert.match(zapis,/From: "MAD-NET" <nadawca@example.invalid>/);assert.match(zapis,/To: biuro@example.invalid/);
 const tekst=zapis.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/=\r\n/g,'').replace(/=([A-F0-9]{2})/g,(_,liczba)=>String.fromCharCode(parseInt(liczba,16)));
 assert.match(Buffer.from(tekst,'latin1').toString('utf8'),/Miejscowość: Miejscowość testowa/);
 assert.ok(serwer.komendy.includes('AUTH'));assert.ok(serwer.komendy.includes('DATA'));
 const bezZaufanegoCA=await utworzTransportSMTP(konfiguracjaSMTP);
 await assert.rejects(bezZaufanegoCA.wyslij(wiadomosc));assert.equal(serwer.wiadomosci.length,1,'Niezaufany certyfikat nie został zaakceptowany');
 serwer.ustawAwarie();await assert.rejects(transport.wyslij(wiadomosc));assert.equal(serwer.wiadomosci.length,1);
 serwer.ustawTimeout();
 const krotki=await utworzTransportSMTP(konfiguracjaSMTP,opcje=>{
  const rzeczywisty=poczta.createTransport({...opcje,tls:{...opcje.tls,ca:serwer.cert,servername:'localhost'}});
  return {sendMail:wiadomosc=>rzeczywisty.sendMail({...wiadomosc,signal:AbortSignal.timeout(300)})};
 });
 await assert.rejects(krotki.wyslij(wiadomosc));assert.equal(serwer.wiadomosci.length,1);
});
