import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const katalog='test-results/lan/po';
const szerokosci=[320,360,390,768,1080,1440,1920];
const pakiety=['LAN-10M','LAN-20M','LAN-40M','LAN-60M','LAN-80M'];
const bledy=[];
const port=await wybierzPort('MADNET_PORT_LAN');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port}});
let przegladarka;

const portPakietu=id=>`[data-port-plan-id="${id}"]`;
const przyciskKarty=id=>`[data-select-plan="${id}"]`;
const zakladka=technologia=>`.device-tech-tabs [data-technology="${technologia}"]`;
const stan=(strona,oczekiwany)=>strona.waitForFunction(oczekiwany=>document.querySelector('#connection-zone').dataset.lanState===oczekiwany,oczekiwany);

async function otworzCennik(szerokosc,dotyk=szerokosc<=390){
 const strona=await przegladarka.newPage({viewport:{width:szerokosc,height:dotyk?844:900},hasTouch:dotyk});
 strona.on('pageerror',blad=>bledy.push(blad.message));
 strona.on('console',wpis=>{if(wpis.type()==='error'&&!wpis.location().url.startsWith('https://'))bledy.push(wpis.text());});
 await strona.goto(`http://127.0.0.1:${port}/cennik.html`);
 await strona.evaluate(()=>document.fonts.ready);
 await strona.locator(zakladka('LAN')).click();
 return strona;
}

async function obserwujPolaczenie(strona,id){
 await strona.evaluate(id=>{
  const urzadzenie=document.querySelector(`[data-port-plan-id="${id}"]`);
  const karta=document.querySelector(`[data-plan-id="${id}"]`);
  const styk=punkt=>punkt.matrixTransform(layer.getScreenCTM());
  const prostokaty=[...plansRoot.querySelectorAll('.plan')].filter(element=>element!==karta);
  function przecinaKarte(obrys,macierz){
   return prostokaty.find(element=>{
    const karta=element.getBoundingClientRect();
    if(obrys.right<=karta.left+.5||obrys.left>=karta.right-.5||obrys.bottom<=karta.top+.5||obrys.top>=karta.bottom-.5)return false;
    // Osie obróconego wtyku odróżniają kolizję od przecięcia pustych narożników obwiedni.
    const odwrotna=macierz.inverse();
    const rogi=[karta.left+.5,karta.right-.5].flatMap(x=>[karta.top+.5,karta.bottom-.5].map(y=>new DOMPoint(x,y).matrixTransform(odwrotna)));
    const model=modelWtykuLan.getBBox();
    return rogi.some(punkt=>punkt.x>model.x)&&rogi.some(punkt=>punkt.x<model.x+model.width)
     &&rogi.some(punkt=>punkt.y>model.y)&&rogi.some(punkt=>punkt.y<model.y+model.height);
   });
  }
  window.klatkiLan=[];
  function pomiar(){
   const stan=zone.dataset.lanState;
   if(!stan){requestAnimationFrame(pomiar);return;}
   const widoczny=ruchomyWtykLan.getAttribute('visibility')==='visible';
   const podlaczone=[urzadzenie,karta].map(koniec=>getComputedStyle(koniec.querySelector('.rj-plug')).visibility==='visible');
   const diody=[urzadzenie.dataset.link,karta.dataset.link];
   const zapis={stan,widoczny,podlaczone,diody};
   if(widoczny){
    const macierz=ruchomyWtykLan.getScreenCTM();
    const obrys=modelWtykuLan.getBoundingClientRect();
    zapis.naEkranie=obrys.left>=-.5&&obrys.right<=innerWidth+.5&&obrys.top>=-.5&&obrys.bottom<=innerHeight+.5;
    const obcaKarta=przecinaKarte(obrys,macierz);
    zapis.kolizja=obcaKarta?.dataset.planId;
    if(!zapis.naEkranie||zapis.kolizja)zapis.geometria={obrys:obrys.toJSON(),karta:obcaKarta?.getBoundingClientRect().toJSON(),trasa:activePath.getAttribute('d')};
    zapis.polozenie=[macierz.e,macierz.f];
    zapis.kat=Math.atan2(macierz.b,macierz.a)*180/Math.PI;
    if(stan==='wsuwanie-urzadzenie'){
     zapis.odstep=macierz.f-urzadzenie.querySelector('.rj-plug').getBoundingClientRect().bottom;
     zapis.maKabel=Boolean(activePath.getAttribute('d'));
    }else{
     const dlugosc=activePath.getTotalLength();
     zapis.odsuniecie=Number(activePath.style.strokeDashoffset);
     const wspolrzedne=styk(activePath.getPointAtLength(dlugosc*(1-zapis.odsuniecie)));
     zapis.luka=Math.hypot(wspolrzedne.x-macierz.e,wspolrzedne.y-macierz.f);
     zapis.warstwy=activePath.getAttribute('pathLength')==='1'&&cableUnderlay.getAttribute('pathLength')==='1'
      &&activePath.getAttribute('d')===cableUnderlay.getAttribute('d')
      &&activePath.style.strokeDasharray===cableUnderlay.style.strokeDasharray
      &&activePath.style.strokeDashoffset===cableUnderlay.style.strokeDashoffset
      &&Number(getComputedStyle(cableUnderlay).opacity)>.9;
    }
   }
   window.klatkiLan.push(zapis);
   if(stan!=='polaczono')requestAnimationFrame(pomiar);
  }
  requestAnimationFrame(pomiar);
 },id);
}

async function sprawdzOsadzenie(strona,id){
 // Przeglądarka może jeszcze kończyć przewijanie po osadzeniu wtyku. Pomiar
 // klatek ruchu jest osobny, a końcowe kotwice mierzymy po ustabilizowaniu widoku.
 await strona.evaluate(()=>new Promise(zakoncz=>{
  let polozenie=scrollY,stabilneKlatki=0;
  function zmierz(){
   stabilneKlatki=scrollY===polozenie?stabilneKlatki+1:0;
   polozenie=scrollY;
   if(stabilneKlatki>=6)zakoncz();else requestAnimationFrame(zmierz);
  }
  requestAnimationFrame(zmierz);
 }));
 const wynik=await strona.evaluate(id=>{
  const aktywna=document.querySelector('#link-active');
  const oslona=document.querySelector('#link-casing');
  const dlugosc=aktywna.getTotalLength();
  const diody=[...document.querySelectorAll('#central-device [data-link="connected"],#plans [data-link="connected"]')];
  const odleglosci=diody.map((element,numer)=>{
   const koniec=element.querySelector('.rj-plug').getBoundingClientRect();
   const punkt=aktywna.getPointAtLength(numer*dlugosc).matrixTransform(aktywna.getScreenCTM());
   return Math.hypot(punkt.x-koniec.left-koniec.width/2,punkt.y-koniec.bottom);
  });
  const inne=[...document.querySelectorAll(`#plans .plan:not([data-plan-id="${id}"])`)].map(karta=>karta.getBoundingClientRect());
  const zakres=document.createRange();
  const podpisy=[...document.querySelectorAll(`[data-plan-id="${id}"] :is(.plan-name span,.card-terminal-label)`)].flatMap(podpis=>{
   zakres.selectNodeContents(podpis);
   return [...zakres.getClientRects()];
  });
  let kolizja=false;
  for(let odleglosc=0;odleglosc<dlugosc;odleglosc+=2){
   const punkt=aktywna.getPointAtLength(odleglosc).matrixTransform(aktywna.getScreenCTM());
   if([...inne,...podpisy].some(b=>punkt.x>b.left-2&&punkt.x<b.right+2&&punkt.y>b.top-2&&punkt.y<b.bottom+2))kolizja=true;
  }
  return {
   dlugosc,odleglosci,kolizja,
   glowica:document.querySelector('#rj-wtyk-ruchomy').getAttribute('visibility'),
   zamontowane:document.querySelectorAll('.rj-plug[data-osadzony]').length,
   pelnyPrzewod:[aktywna,oslona].every(element=>!element.hasAttribute('pathLength')&&!element.style.strokeDasharray),
   wspolnaTrasa:aktywna.getAttribute('d')===oslona.getAttribute('d'),
   diody:diody.map(element=>element.dataset.portPlanId||element.dataset.planId)
  };
 },id);
 assert.ok(wynik.dlugosc>0&&wynik.wspolnaTrasa&&wynik.pelnyPrzewod,JSON.stringify(wynik));
 assert.ok(!wynik.kolizja,JSON.stringify({id,...wynik}));
 assert.equal(wynik.glowica,'hidden');
 assert.equal(wynik.zamontowane,2);
 assert.deepEqual(wynik.diody,[id,id]);
 assert.ok(wynik.odleglosci.every(odleglosc=>odleglosc<.8),JSON.stringify(wynik));
}

async function sprawdzKlatki(strona,etykieta){
 await strona.waitForFunction(()=>window.klatkiLan.at(-1)?.stan==='polaczono');
 const klatki=await strona.evaluate(()=>window.klatkiLan);
 const [urzadzenie,trasa,karta]=['wsuwanie-urzadzenie','rozwijanie','wsuwanie-karta'].map(stan=>klatki.filter(klatka=>klatka.stan===stan));
 assert.deepEqual([...new Set(klatki.map(klatka=>klatka.stan))],['wsuwanie-urzadzenie','rozwijanie','wsuwanie-karta','polaczono'],etykieta);
 assert.ok(urzadzenie.length>1&&urzadzenie[0].odstep>urzadzenie.at(-1).odstep+4,etykieta);
 assert.ok(urzadzenie.every(klatka=>!klatka.maKabel&&!klatka.podlaczone.some(Boolean)),etykieta);
 assert.ok(trasa.length>=8&&karta.length>=2,etykieta);
 assert.ok(trasa[0].odsuniecie>.8&&trasa.at(-1).odsuniecie<.18,etykieta);
 assert.ok(trasa.every((klatka,numer)=>!numer||klatka.odsuniecie<=(trasa[numer-1].odsuniecie+.02)),etykieta);
 assert.ok(new Set(trasa.map(klatka=>Math.round(klatka.kat/15))).size>=4,`${etykieta}: wtyk obraca się na zakrętach`);
 assert.ok(karta.every(klatka=>Math.abs(klatka.kat)<.1)&&karta[0].odsuniecie>karta.at(-1).odsuniecie,etykieta);
 for(const klatka of [...urzadzenie,...trasa,...karta]){
  assert.ok(klatka.widoczny&&klatka.naEkranie&&!klatka.kolizja,JSON.stringify({etykieta,klatka}));
  assert.deepEqual(klatka.diody,['disconnected','disconnected'],etykieta);
  assert.equal(klatka.podlaczone[1],false,etykieta);
 }
 for(const klatka of [...trasa,...karta]){
  assert.ok(klatka.warstwy&&klatka.luka<.7&&klatka.podlaczone[0],JSON.stringify({etykieta,klatka}));
 }
}

async function sprawdzWyczyszczenie(strona){
 await stan(strona,undefined);
 await strona.evaluate(()=>new Promise(zakoncz=>requestAnimationFrame(()=>requestAnimationFrame(zakoncz))));
 assert.equal(await strona.locator('#plans .plan.is-selected,.rj-plug[data-osadzony]').count(),0);
 assert.equal(await strona.locator('#rj-wtyk-ruchomy').getAttribute('visibility'),'hidden');
 for(const przewod of ['#link-active','#link-casing']){
  assert.equal(await strona.locator(przewod).getAttribute('d'),'');
  assert.equal(await strona.locator(przewod).getAttribute('pathLength'),null);
 }
}

try{
 await mkdir(katalog,{recursive:true});
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke();
 for(const szerokosc of szerokosci){
  const strona=await otworzCennik(szerokosc);
  for(const id of pakiety){
   const przycisk=strona.locator(portPakietu(id));
   await przycisk.scrollIntoViewIfNeeded();
   await obserwujPolaczenie(strona,id);
   await przycisk.click();
   if(id==='LAN-40M'&&szerokosc===1440){
    await strona.waitForFunction(()=>polaczenieLan?.stan==='rozwijanie'&&polaczenieLan.postep>.36);
    await strona.screenshot({path:`${katalog}/1440-wtyk-w-ruchu.png`});
   }
   await stan(strona,'polaczono');
   await sprawdzKlatki(strona,`${szerokosc}px / ${id}`);
   await sprawdzOsadzenie(strona,id);
   if(id==='LAN-40M'&&[390,1440].includes(szerokosc)){
    await strona.waitForFunction(id=>{
     const granice=document.querySelector(`[data-plan-id="${id}"]`).getBoundingClientRect();
     const poczatek=document.querySelector('.nav').getBoundingClientRect().height+12;
     const miejsce=innerHeight-12-poczatek;
     return Math.abs(granice.top-poczatek-Math.max(0,(miejsce-granice.height)/2))<8;
    },id);
    await strona.mouse.move(0,0);
    await strona.locator('#connection-zone').screenshot({path:`${katalog}/${szerokosc}-polaczenie.png`,style:'.wspolny-naglowek{visibility:hidden}'});
   }
   await strona.locator(przyciskKarty(id)).click();
   await sprawdzWyczyszczenie(strona);
  }
  console.log(`PASS LAN ${szerokosc}px: 5 pakietów, trzy fazy, obrót, osadzenie, geometria i LINK`);
  await strona.close();
 }

 const strona=await otworzCennik(1440);
 const [pierwszy,drugi,trzeci,,ostatni]=pakiety;
 const karta=id=>strona.locator(przyciskKarty(id));
 await strona.locator(portPakietu(pierwszy)).hover();
 await strona.waitForFunction(()=>Boolean(document.querySelector('#link-hover').getAttribute('d')));
 assert.equal(await strona.locator('.plan.is-selected').count(),0);
 await karta(pierwszy).focus();
 await strona.keyboard.press('Enter');
 await stan(strona,'rozwijanie');
 await karta(pierwszy).focus();
 await strona.keyboard.press('Space');
 await sprawdzWyczyszczenie(strona);
 await karta(drugi).click();
 await stan(strona,'rozwijanie');
 await strona.evaluate(pakiety=>{
  for(const id of pakiety)document.querySelector(`[data-select-plan="${id}"]`).click();
 },[pierwszy,trzeci,drugi,ostatni]);
 assert.equal(await strona.locator('#plans .plan.is-selected').getAttribute('data-plan-id'),ostatni);
 await stan(strona,'rozwijanie');
 await strona.setViewportSize({width:390,height:844});
 await strona.evaluate(()=>window.scrollBy(0,480));
 await stan(strona,'polaczono');
 await sprawdzOsadzenie(strona,ostatni);
 await strona.evaluate(()=>window.scrollBy(0,-260));
 await sprawdzOsadzenie(strona,ostatni);
 await strona.locator('[data-term="none"]').click();
 await sprawdzOsadzenie(strona,ostatni);
 await karta(ostatni).click();
 await sprawdzWyczyszczenie(strona);

 const przelacznik=strona.locator('#animation-toggle');
 await karta(trzeci).click();
 await stan(strona,'rozwijanie');
 await przelacznik.dispatchEvent('click');
 await stan(strona,'polaczono');
 await sprawdzOsadzenie(strona,trzeci);
 await karta(trzeci).click();
 await karta(pierwszy).click();
 await sprawdzOsadzenie(strona,pierwszy);
 await karta(pierwszy).click();
 await przelacznik.dispatchEvent('click');
 await karta(trzeci).click();
 await stan(strona,'wsuwanie-karta');
 await strona.emulateMedia({reducedMotion:'reduce'});
 await stan(strona,'polaczono');
 await sprawdzOsadzenie(strona,trzeci);
 await karta(trzeci).click();
 const natychmiast=await karta(pierwszy).evaluate(element=>{
  element.click();
  return document.querySelector('#connection-zone').dataset.lanState;
 });
 assert.equal(natychmiast,'polaczono');
 await sprawdzOsadzenie(strona,pierwszy);
 await karta(pierwszy).click();
 await strona.emulateMedia({reducedMotion:'no-preference'});
 await karta(drugi).click();
 await stan(strona,'rozwijanie');
 await strona.locator(zakladka('AIR')).click();
 await sprawdzWyczyszczenie(strona);
 await karta('AIR-10M').click();
 assert.ok(await strona.locator('#link-active.is-radio').getAttribute('d'));
 await strona.locator(zakladka('FIBER')).click();
 await sprawdzWyczyszczenie(strona);
 await karta('FIBER-50M').click();
 await strona.waitForFunction(()=>document.querySelector('#connection-zone').dataset.fiberState==='CONNECTED');
 await strona.close();

 const dotyk=await otworzCennik(390,true);
 await dotyk.locator(przyciskKarty(trzeci)).tap();
 await stan(dotyk,'rozwijanie');
 await stan(dotyk,'polaczono');
 await sprawdzOsadzenie(dotyk,trzeci);
 await dotyk.locator(przyciskKarty(trzeci)).tap();
 await sprawdzWyczyszczenie(dotyk);
 await dotyk.close();
 assert.deepEqual(bledy,[]);
 console.log('PASS LAN: anulowanie, szybkie przełączanie, scroll, resize, umowa, animacje, reduced motion, hover, klawiatura, dotyk, AIR/FIBER');
}finally{
 await przegladarka?.close();
 serwer.kill();
}
