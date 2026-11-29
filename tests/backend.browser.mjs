import assert from 'node:assert/strict';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {srodowiskoTestowe} from './backend-pomoc.mjs';
import {obsluzKolejke} from '../api/poczta.mjs';
import {uruchomPrzegladarke} from './srodowisko.mjs';

const sprzatanie=[],test={after:czynnosc=>sprzatanie.push(czynnosc)};
const {wyslij,magazyn,konfiguracja,adres}=await srodowiskoTestowe(test,{publiczny:resolve('dist'),potwierdzenia:true});
konfiguracja.origin=adres;
const wiadomosci=[],bledy=[],wyniki=[],katalog='test-results/09B';await mkdir(katalog,{recursive:true});
const transport={async wyslij(wiadomosc){wiadomosci.push(wiadomosc);}};
const kafelek=await readFile('tests/fixtures/home-mapa/ciemna.svg');
let przegladarka,kontekst,strona;
async function wypelnij(email=false){
 await strona.locator('.availability-tech-toggle[data-tech=LAN]').check();
 for(const id of ['LAN-10M','LAN-20M'])await strona.locator(`.availability-package[value=${id}]`).check();
 await strona.locator('#availability-town').fill('Miejscowość testowa');
 await strona.locator('#availability-street').fill('Testowa 12');
 await strona.locator(email?'#availability-email':'#availability-phone').fill(email?'klient@example.invalid':'+48 000 000 000');
 await strona.locator('#availability-consent').check();
}
async function otworz(szerokosc){
 await strona.setViewportSize({width:szerokosc,height:1000});await strona.goto(adres+'/cennik.html',{waitUntil:'networkidle'});
}
try{
 przegladarka=await uruchomPrzegladarke();kontekst=await przegladarka.newContext({reducedMotion:'reduce',hasTouch:true});
 await kontekst.route('**/*',trasa=>{
  const url=new URL(trasa.request().url());
  if(url.hostname==='127.0.0.1')return trasa.continue();
  if(url.hostname==='nominatim.openstreetmap.org')return trasa.fulfill({json:[]});
  if(url.hostname==='tile.openstreetmap.org')return trasa.fulfill({body:kafelek,contentType:'image/svg+xml'});
  throw new Error('Nieoczekiwane żądanie zewnętrzne: '+url.hostname);
 });
 strona=await kontekst.newPage();strona.on('pageerror',blad=>bledy.push(blad.message));
 for(const szerokosc of [320,390,768,1366,1920]){
  await otworz(szerokosc);
  if(szerokosc===390){
   // 4.2: mapa wczytuje się sama po wejściu w sekcję — tu jej biblioteka nie odpowiada.
   await strona.clock.install();
   await strona.route('**/assets/vendor/leaflet/leaflet.js',()=>{});
  }
  await wypelnij(szerokosc===1920);
  if(szerokosc===1366){
   // 4.3/4.6 + 4.5: preferowany kontakt, pora i miejscowość z listy zasięgu trafiają do wiadomości.
   await strona.locator('#availability-town').fill('Trzebiatów');
   await strona.locator('[name=kontakt][value=phone]').check();await strona.locator('[name=kontakt][value=sms]').check();
   await strona.locator('[name=pora][value=morning]').check();
  }
  const oczekiwanie=strona.waitForResponse(odpowiedz=>odpowiedz.url().endsWith('/api/zapytanie.php'));
  await strona.locator('#availability-submit').click();const odpowiedz=await oczekiwanie;
  assert.equal(odpowiedz.status(),202);const przyjete=await odpowiedz.json();
  await strona.locator('#availability-thanks:visible').waitFor();
  const przed=await strona.locator('#availability-feedback').innerText();assert.ok(przed.includes(przyjete.requestId));
  assert.match(przed,/^Numer zgłoszenia: /);assert.ok(await strona.locator('#availability-submit').isDisabled());
  assert.match(await strona.locator('#availability-thanks-zasieg').innerText(),szerokosc===1366?/^Trzebiatów: wstępnie w zasięgu, wymaga potwierdzenia\.$/:/musimy sprawdzić/);
  if(szerokosc===1920)assert.match(await strona.locator('#availability-thanks-text').innerText(),/Podsumowanie wyślemy na Twój e-mail/);
  if(szerokosc===390){
   await strona.clock.fastForward(13000);assert.equal(await strona.locator('#availability-feedback').innerText(),przed);
   await strona.unroute('**/assets/vendor/leaflet/leaflet.js');await strona.clock.resume();
  }
  const zadanie=odpowiedz.request(),dane=zadanie.postDataJSON(),klucz=zadanie.headers()['idempotency-key'];
  assert.equal(dane.interest[0].packages.length,2);
  const przedWiadomosciami=wiadomosci.length;while(await obsluzKolejke(magazyn,transport,konfiguracja)){}
  assert.equal(wiadomosci.length-przedWiadomosciami,szerokosc===1920?2:1);
  const firmowa=wiadomosci[przedWiadomosciami].text;
  if(szerokosc===1366){
   assert.match(firmowa,/Preferowany kontakt: telefon, SMS · pora: rano/);
   assert.match(firmowa,/Wstępna kwalifikacja: wstępnie w zasięgu, wymaga potwierdzenia — Trzebiatów \(LAN;/);
  }else assert.match(firmowa,/Wstępna kwalifikacja: do sprawdzenia/);
  if(szerokosc===1920){
   const klienta=wiadomosci[przedWiadomosciami+1].text;
   assert.match(klienta,/PODSUMOWANIE[\s\S]*LAN: LAN-10M, LAN-20M[\s\S]*Okres umowy: 24 miesiące[\s\S]*WSTĘPNA OCENA\nTę lokalizację musimy sprawdzić/);
   assert.ok(!klienta.includes('Osoba')&&!klienta.includes('Mad-Net'));
  }
  assert.equal((await wyslij(dane,klucz)).status,200);
  assert.equal(await obsluzKolejke(magazyn,transport,konfiguracja),false);
  assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc);
  await strona.locator('#availability-form').screenshot({path:`${katalog}/przyjecie-${szerokosc}.jpg`,type:'jpeg',quality:80});
  wyniki.push({szerokosc,status:przyjete.status,duplikaty:0});
 }
 // Backend zapisuje zgłoszenie, ale odpowiedź ginie przed dotarciem do przeglądarki.
 await otworz(390);await wypelnij();let zgubiona=true,przyjetePrzedBledem;
 await strona.route('**/api/zapytanie.php',async trasa=>{
  if(!zgubiona)return trasa.continue();zgubiona=false;
  const odpowiedz=await trasa.fetch();przyjetePrzedBledem=await odpowiedz.json();await trasa.abort('failed');
 });
 await strona.locator('#availability-submit').click();
 await strona.waitForFunction(()=>document.querySelector('#availability-feedback').dataset.error==='true');
 assert.equal(await strona.locator('#availability-phone').inputValue(),'+48 000 000 000');
 const ponowienie=strona.waitForResponse(odpowiedz=>odpowiedz.url().endsWith('/api/zapytanie.php'));
 await strona.locator('#availability-submit').click();const odpowiedzPonowienia=await ponowienie;
 assert.equal(odpowiedzPonowienia.status(),200);assert.equal((await odpowiedzPonowienia.json()).requestId,przyjetePrzedBledem.requestId);
 await strona.locator('#availability-thanks:visible').waitFor();
 const poprzedniaLiczba=wiadomosci.length;while(await obsluzKolejke(magazyn,transport,konfiguracja)){}assert.equal(wiadomosci.length,poprzedniaLiczba+1);
 assert.deepEqual(bledy,[]);
 const pliki=await readdir('dist',{recursive:true});assert.ok(!pliki.some(plik=>/(^|[\\/])(api|node_modules)([\\/]|$)|\.php$|\.env|\.sqlite|\.log$/.test(plik)));
 assert.equal((await fetch(adres+'/api/.env.example')).status,404);
 assert.equal((await fetch(adres+'/api/magazyn.mjs')).status,404);
 await writeFile(join(katalog,'wyniki.json'),JSON.stringify({uklady:wyniki,przechwyconeWiadomosci:wiadomosci.length,utraconaOdpowiedz:'PASS',bledyJS:bledy,artefaktStatyczny:'PASS'},null,2));
 console.log(`PASS backend E2E: 5 szerokości, ${wiadomosci.length} przechwyconych wiadomości, utracona odpowiedź i retry bez duplikatu, awaria mapy nie zmienia przyjęcia.`);
}finally{
 await kontekst?.close();await przegladarka?.close();for(const czynnosc of sprzatanie.reverse())await czynnosc();
}
