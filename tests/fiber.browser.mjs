import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';
/* Regresja sprzętu SC/APC: rzeczywisty ruch, punkty styku i gesty Chromium. */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';

const katalog='test-results/fiber/po';
await mkdir(katalog,{recursive:true});
const publiczny=process.env.MADNET_ADRES;
const port=publiczny?null:await wybierzPort('MADNET_PORT_TESTOW_FIBER');
const adres=publiczny?new URL('cennik.html',publiczny).href:`http://127.0.0.1:${port}/cennik.html`;
const serwer=publiczny?null:spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
const bledy=[],pomiary=[],przebiegi=[];
let przegladarka;
const portFiber=id=>`[data-port-plan-id="FIBER-${id}M"]`;
const kartaFiber=id=>`[data-select-plan="FIBER-${id}M"]`;
async function stan(strona,oczekiwany){
 await strona.waitForFunction(oczekiwany=>document.querySelector('#connection-zone').dataset.fiberState===oczekiwany,oczekiwany,{timeout:10000});
}
async function uspokojPrzewijanie(strona){
 await strona.evaluate(()=>new Promise(zakoncz=>{
  let poprzednie=scrollY,stabilne=0;
  function sprawdz(){
   stabilne=Math.abs(scrollY-poprzednie)<.5?stabilne+1:0;poprzednie=scrollY;
   if(stabilne>=10)zakoncz();else requestAnimationFrame(sprawdz);
  }
  sprawdz();
 }));
}
function sledz(strona){
 strona.on('pageerror',blad=>bledy.push(blad.message));
 strona.on('console',wpis=>{if(wpis.type()==='error'&&!wpis.location().url.startsWith('https://'))bledy.push(wpis.text());});
}
async function rozpocznijPomiar(strona){
 await strona.evaluate(()=>{
  window.probkiFiber=[];window.stanyFiber=[];window.przewodyFiber=[];window.konektoryFiber=[];window.przewijaniaFiber=[];window.linkiFiber=[];window.mierzFiber=true;
  const strefa=document.querySelector('#connection-zone');
  let poprzednieY=scrollY;
  const zapiszPrzewijanie=()=>{
   // Chromium może dostarczyć zaległe zdarzenie po ustaleniu pozycji przed kliknięciem.
   const pozycja=scrollY;
   if(pozycja===poprzednieY)return;
   poprzednieY=pozycja;
   window.przewijaniaFiber.push({
    stan:strefa.dataset.fiberState,czas:performance.now(),y:pozycja,
    goraStrefy:strefa.getBoundingClientRect().top+pozycja
   });
  };
  window.addEventListener('scroll',zapiszPrzewijanie,{passive:true});
  // Odróżniamy polecenie przewinięcia od zmian scrollY wywołanych m.in. przez kotwiczenie.
  const przewin=window.scrollTo;
  window.poleceniaPrzewijaniaFiber=[];
  window.scrollTo=function(...argumenty){
   const gniazdo=polaczenieFiber?.urzadzenie;
   window.poleceniaPrzewijaniaFiber.push({
    stan:strefa.dataset.fiberState,cel:argumenty[0]?.top,y:scrollY,
    osadzony:gniazdo?.dataset.stanPolaczenia==='DEVICE_CONNECTED'&&
     Number(getComputedStyle(gniazdo.querySelector('.sc-konektor')).opacity)>.99
   });
   return przewin.apply(this,argumenty);
  };
  window.zakonczSledzeniePrzewijaniaFiber=()=>{
   window.removeEventListener('scroll',zapiszPrzewijanie);
   window.scrollTo=przewin;
  };
  window.obserwatorTestowyFiber=new MutationObserver(wpisy=>{
   wpisy.forEach(wpis=>window.stanyFiber.push({stan:wpis.oldValue,czas:performance.now(),y:scrollY}));
   const stan=document.querySelector('#connection-zone').dataset.fiberState;
   window.stanyFiber.push({stan,czas:performance.now(),y:scrollY,goraStrefy:strefa.getBoundingClientRect().top+scrollY});
  });
  window.obserwatorTestowyFiber.observe(document.querySelector('#connection-zone'),{attributes:true,attributeFilter:['data-fiber-state'],attributeOldValue:true});
  function zmierz(){
   if(!window.mierzFiber)return;
   const przewod=document.querySelector('#link-active');
   if(przewod.getAttribute('d')&&polaczenieFiber){
    const macierz=przewod.getScreenCTM(),dlugosc=przewod.getTotalLength();
    const poczatek=przewod.getPointAtLength(0),dalej=przewod.getPointAtLength(10);
    const koniec=przewod.getPointAtLength(dlugosc),przed=przewod.getPointAtLength(dlugosc-10);
    const zrodlo=polaczenieFiber.urzadzenie.querySelector('.sc-kabel-punkt').getBoundingClientRect();
    const cel=polaczenieFiber.cel.querySelector('.sc-kabel-punkt').getBoundingClientRect();
    const ekranPoczatku=poczatek.matrixTransform(macierz),ekranKonca=koniec.matrixTransform(macierz);
    const przeszkody=[...document.querySelectorAll('#plans .plan-body,#plans .plan-bottom,#plans .card-terminal-label'),
     ...[...document.querySelectorAll('#plans .plan')].filter(karta=>karta.dataset.planId!==polaczenieFiber.id)].map(element=>element.getBoundingClientRect());
    const zakres=document.createRange();
    for(const element of document.querySelectorAll('#device-guide,.device-hint')){
     zakres.selectNodeContents(element);przeszkody.push(...zakres.getClientRects());
    }
    let kolizje=0;
    for(let odleglosc=0;odleglosc<=dlugosc;odleglosc+=3){
     const punkt=przewod.getPointAtLength(odleglosc).matrixTransform(macierz);
     if(przeszkody.some(prostokat=>punkt.x>prostokat.left+1&&punkt.x<prostokat.right-1&&punkt.y>prostokat.top+1&&punkt.y<prostokat.bottom-1))kolizje++;
    }
    window.przewodyFiber.push({stan:polaczenieFiber.stan,
     kolizje,
     ...(kolizje?{trasa:przewod.getAttribute('d')}:{}),
     pionowyPoczatek:Math.abs(dalej.x-poczatek.x)<.1&&dalej.y-poczatek.y>9.9,
     pionowyKoniec:Math.abs(przed.x-koniec.x)<.1&&przed.y-koniec.y>9.9,
     bladPoczatku:Math.hypot(ekranPoczatku.x-zrodlo.x,ekranPoczatku.y-zrodlo.y),
     bladKonca:Math.hypot(ekranKonca.x-cel.x,ekranKonca.y-cel.y)});
    const ruchomy=document.querySelector('#konektor-ruchomy-fiber');
    if(polaczenieFiber.ruchomyWidoczny){
     const koniecWidocznego=przewod.getPointAtLength(dlugosc*polaczenieFiber.postep).matrixTransform(macierz);
     const kotwica=new DOMPoint(0,0).matrixTransform(ruchomy.getScreenCTM());
     const model=ruchomy.querySelector('use');
     const granice=model.getBBox(),uklad=ruchomy.getScreenCTM();
     const wierzcholki=[[granice.x,granice.y],[granice.x+granice.width,granice.y],
      [granice.x+granice.width,granice.y+granice.height],[granice.x,granice.y+granice.height]]
      .map(([x,y])=>new DOMPoint(x,y).matrixTransform(uklad));
     const obrys=ruchomy.getBoundingClientRect();
     const przeszkodyKonektora=[...document.querySelectorAll('#plans .plan-body,#plans .plan-bottom,#plans .card-terminal-label'),
      ...[...document.querySelectorAll('#plans .plan')].filter(karta=>karta.dataset.planId!==polaczenieFiber.id)].map(element=>{
      const prostokat=element.getBoundingClientRect(),luz=element.classList.contains('plan')?6:0;
      // Obrys obróconego wtyku na zakręcie jest ukośny; ramki kart skracamy o 6 px (przy 320 px pas obok karty ma ok. 11 px).
      return {nazwa:element.className||element.textContent,prostokat:{left:prostokat.left+luz,right:prostokat.right-luz,top:prostokat.top+luz,bottom:prostokat.bottom-luz}};
     });
     // Instrukcja pod urządzeniem: mierzymy glify tekstu (jak dla przewodu), nie ramkę na całą szerokość urządzenia.
     const zakresInstrukcji=document.createRange();zakresInstrukcji.selectNodeContents(document.querySelector('#device-guide'));
     // Przy 320 px jedyny wolny pas obok instrukcji ma ok. 25 px, a obrys obróconego wtyku jest na zakręcie ukośny: skracamy go o 8 px z każdej strony.
     for(const prostokat of zakresInstrukcji.getClientRects())przeszkodyKonektora.push({nazwa:'device-guide',prostokat:{left:prostokat.left+8,right:prostokat.right-8,top:prostokat.top+8,bottom:prostokat.bottom-8}});
     // Podpis urządzenia (.device-hint) omija również przewód: jego wiersze tekstu są pełnymi przeszkodami wtyku.
     // Stopka (.device-foot) celowo nie jest przeszkodą — przewód FIBER schodzi przez nią pionowo.
     zakresInstrukcji.selectNodeContents(document.querySelector('.device-hint'));
     for(const prostokat of zakresInstrukcji.getClientRects())przeszkodyKonektora.push({nazwa:'device-hint',prostokat});
     // Prostokąt ekranowy obróconego wtyku zawiera puste narożniki. Rzutujemy
     // obie bryły na osie wtyku, a osie ekranu sprawdzamy jego obrysem.
     const osie=[[uklad.a,uklad.b],[uklad.c,uklad.d]];
     const kolizjeKonektora=przeszkodyKonektora.filter(({prostokat:{left,right,top,bottom}})=>{
      if(left>=right||top>=bottom||obrys.left>=right||obrys.right<=left||obrys.top>=bottom||obrys.bottom<=top)return false;
      return osie.every(([x,y])=>{
       const wtyk=wierzcholki.map(punkt=>punkt.x*x+punkt.y*y);
       const przeszkoda=[left*x+top*y,left*x+bottom*y,right*x+top*y,right*x+bottom*y];
       return Math.max(...wtyk)>Math.min(...przeszkoda)&&Math.max(...przeszkoda)>Math.min(...wtyk);
      });
     }).map(({nazwa})=>nazwa);
     const styl=getComputedStyle(ruchomy);
     window.konektoryFiber.push({stan:polaczenieFiber.stan,postep:polaczenieFiber.postep,
      widoczny:styl.visibility==='visible'&&Number(styl.opacity)>0&&obrys.width>0&&obrys.height>0,
      pozaEkranem:Math.max(0,-obrys.left,obrys.right-innerWidth),
      przepelnienie:document.documentElement.scrollWidth-innerWidth,
      x:kotwica.x,y:kotwica.y+scrollY,dlugosc,trasa:przewod.getAttribute('d'),
      bladTrasy:Math.hypot(koniecWidocznego.x-kotwica.x,koniecWidocznego.y-kotwica.y),kolizje:kolizjeKonektora});
    }
   }
   const stan=document.querySelector('#connection-zone').dataset.fiberState;
   const id=polaczenieFiber?.id;
   window.linkiFiber.push({stan,link:id?document.querySelector(`[data-port-plan-id="${id}"]`)?.dataset.link:null});
   for(const gniazdo of polaczenieFiber?.elementy??[]){
    const oslona=gniazdo.querySelector('.sc-zaslepka'),wtyk=gniazdo.querySelector('.sc-konektor');
    // Wtyk działa w warstwie animacji poza ramką: mieści się w terminalu karty lub w obudowie urządzenia, a ramka nie zmienia wysokości.
    const obrys=wtyk.getBoundingClientRect(),ramkaEl=gniazdo.closest('.mini-interface,.speed-port'),korytarz=gniazdo.closest('.card-terminal,.device-shell').getBoundingClientRect();
    window.probkiFiber.push({stan:polaczenieFiber.stan,koniec:gniazdo===polaczenieFiber.urzadzenie?'urzadzenie':'karta',oslona:Number(getComputedStyle(oslona).opacity),
     wtyk:Number(getComputedStyle(wtyk).opacity),miesciSie:obrys.bottom<=korytarz.bottom,wysokoscRamki:ramkaEl.offsetHeight,rodzajRamki:ramkaEl.classList.contains('mini-interface')?'karta':'urzadzenie'});
   }
   // Pomiar po klatce kontrolera obejmuje bieżącą pozycję animowanego wtyku.
   requestAnimationFrame(()=>setTimeout(zmierz,0));
  }
  zmierz();
 });
}
async function zakonczPomiar(strona){
 return strona.evaluate(()=>{
  window.mierzFiber=false;window.obserwatorTestowyFiber.disconnect();window.zakonczSledzeniePrzewijaniaFiber();
  return {stany:window.stanyFiber.map(wpis=>wpis.stan).filter((stan,numer,lista)=>stan&&stan!==lista[numer-1]),zdarzenia:window.stanyFiber,probki:window.probkiFiber,przewody:window.przewodyFiber,konektory:window.konektoryFiber,przewijania:window.przewijaniaFiber,poleceniaPrzewijania:window.poleceniaPrzewijaniaFiber,linki:window.linkiFiber};
 });
}
function sprawdzPrzebiegPrzewodu(przebieg,szerokosc){
 assert.ok(przebieg.przewody.length>10,'Pomiar przewodu podczas animacji');
 assert.ok(przebieg.przewody.every(probka=>probka.pionowyPoczatek&&probka.pionowyKoniec&&probka.bladPoczatku<1&&probka.bladKonca<1),'Kierunek i kotwice podczas animacji (szer. '+szerokosc+'): '+JSON.stringify(przebieg.przewody.filter(probka=>!probka.pionowyPoczatek||!probka.pionowyKoniec||probka.bladPoczatku>=1||probka.bladKonca>=1)));
 assert.ok(przebieg.przewody.every(probka=>probka.kolizje===0),'Kolizje podczas animacji (szer. '+szerokosc+'): '+JSON.stringify(przebieg.przewody.filter(probka=>probka.kolizje).slice(0,3)));
 assert.ok(przebieg.konektory.length>10,'Drugi konektor pozostaje widoczny podczas rozwijania (szer. '+szerokosc+')');
 const przerwy=przebieg.konektory.filter(probka=>!probka.widoczny);
 assert.equal(przerwy.length,0,'Przerwy widoczności konektora (szer. '+szerokosc+'): '+JSON.stringify(przerwy.slice(0,3)));
 assert.ok(przebieg.konektory.every(probka=>probka.pozaEkranem<.5&&probka.przepelnienie===0),'Konektor mieści się poziomo w oknie: '+JSON.stringify(przebieg.konektory.filter(probka=>probka.pozaEkranem>=.5||probka.przepelnienie!==0).slice(0,3)));
 for(let numer=1;numer<przebieg.konektory.length;numer++){
  const poprzednia=przebieg.konektory[numer-1],obecna=przebieg.konektory[numer];
  const droga=obecna.dlugosc*(obecna.postep-poprzednia.postep);
  const zmianaTrasy=Math.abs(obecna.dlugosc-poprzednia.dlugosc);
  assert.ok(droga>=0&&Math.hypot(obecna.x-poprzednia.x,obecna.y-poprzednia.y)<=droga+zmianaTrasy+2,'Konektor porusza się bez skoków między klatkami (szer. '+szerokosc+'): '+JSON.stringify({poprzednia,obecna}));
 }
 assert.ok(przebieg.konektory.every(probka=>probka.widoczny&&probka.bladTrasy<1),'Ruchomy konektor jest zsynchronizowany z końcem widocznego przewodu: '+JSON.stringify(przebieg.konektory.filter(probka=>probka.bladTrasy>=1)));
 assert.ok(przebieg.konektory.every(probka=>probka.kolizje.length===0),'Konektor omija tekst, ceny, przyciski i inne karty: '+JSON.stringify(przebieg.konektory.filter(probka=>probka.kolizje.length)));
 assert.ok(Math.min(...przebieg.konektory.map(probka=>probka.postep))<.45&&Math.max(...przebieg.konektory.map(probka=>probka.postep))>.98,'Konektor jest widoczny w trakcie rozwijania i dociera do karty, bez kolizji');
 const wsuwanie=przebieg.probki.filter(probka=>probka.koniec==='karta'&&probka.stan==='CARD_INSERTING');
 assert.ok(wsuwanie.length>0&&wsuwanie.every(probka=>probka.wtyk>.99),'Wtyk karty jest widoczny od pierwszej klatki wsuwania');
}
async function sprawdzGeometrie(strona,id){
 await strona.waitForFunction(()=>document.querySelector('#link-active').getAttribute('d')&&Number(getComputedStyle(document.querySelector('#link-active')).opacity)>.8,null,{timeout:5000});
 await strona.evaluate(()=>new Promise(zakoncz=>requestAnimationFrame(()=>requestAnimationFrame(zakoncz))));
 const pomiar=await strona.evaluate(id=>{
  const strefa=document.querySelector('#connection-zone').getBoundingClientRect();
  const przewod=document.querySelector('#link-active');
  const dlugosc=przewod.getTotalLength();
  const cel=document.querySelector(`[data-plan-id="${id}"]`);
  const punkt=cel.querySelector('.sc-kabel-punkt').getBoundingClientRect();
  const koniec=przewod.getPointAtLength(dlugosc),poczatek=przewod.getPointAtLength(0);
  const dalej=przewod.getPointAtLength(10),przedKoncem=przewod.getPointAtLength(dlugosc-10);
  const punktZrodla=document.querySelector(`[data-port-plan-id="${id}"] .sc-kabel-punkt`).getBoundingClientRect();
  const karty=[...document.querySelectorAll('#plans .plan')].filter(karta=>karta.dataset.planId!==id);
  const przeszkody=[...karty,...document.querySelectorAll('#plans .plan-body,#plans .plan-bottom,#plans .card-terminal-label')]
   .map(element=>({nazwa:element.className,prostokat:element.getBoundingClientRect()}));
  const zakres=document.createRange();
  for(const element of document.querySelectorAll('#device-guide,.device-hint')){
   zakres.selectNodeContents(element);
   for(const prostokat of zakres.getClientRects())przeszkody.push({nazwa:element.textContent,prostokat});
  }
  const kolizje=new Set();
  for(let odleglosc=0;odleglosc<=dlugosc;odleglosc+=2){
   const punkt=przewod.getPointAtLength(odleglosc),x=punkt.x+strefa.left,y=punkt.y+strefa.top;
   for(const {nazwa,prostokat} of przeszkody){
    if(x>prostokat.left+1&&x<prostokat.right-1&&y>prostokat.top+1&&y<prostokat.bottom-1)kolizje.add(nazwa);
   }
  }
  const adapter=cel.querySelector('.sc-simplex').getBoundingClientRect(),wtyk=cel.querySelector('.sc-konektor').getBoundingClientRect(),tor=cel.querySelector('.sc-wtyk-tor').getBoundingClientRect();
  // Przód ferruli zajmuje pierwsze 13/112 wysokości modelu; po wsunięciu jest schowany za wargą adaptera.
  return {szerokosc:innerWidth,id,dlugosc,kolizje:[...kolizje],
   pionowyPoczatek:Math.abs(dalej.x-poczatek.x)<.1&&dalej.y-poczatek.y>9.9,
   pionowyKoniec:Math.abs(przedKoncem.x-koniec.x)<.1&&przedKoncem.y-koniec.y>9.9,
   bladKonca:Math.hypot(koniec.x+strefa.left-punkt.x,koniec.y+strefa.top-punkt.y),
   bladPoczatku:Math.hypot(poczatek.x+strefa.left-punktZrodla.x,poczatek.y+strefa.top-punktZrodla.y),
   bladOsi:Math.abs(wtyk.left+wtyk.width/2-adapter.left-adapter.width/2),
   ferrulaSchowana:wtyk.top+wtyk.height*13/112<=tor.top+1,
   wtykNaZewnatrz:wtyk.bottom>adapter.bottom&&wtyk.width<adapter.width,
   widocznyPrzewod:getComputedStyle(przewod).opacity,
   przepelnienie:document.documentElement.scrollWidth-innerWidth};
 },`FIBER-${id}M`);
 assert.ok(pomiar.dlugosc>50,JSON.stringify(pomiar));
 assert.ok(pomiar.pionowyPoczatek&&pomiar.pionowyKoniec,'Przewód musi wychodzić dołem z obu wtyków: '+JSON.stringify(pomiar));
 assert.ok(pomiar.bladKonca<1&&pomiar.bladPoczatku<1&&pomiar.bladOsi<1,JSON.stringify(pomiar));
 assert.ok(pomiar.ferrulaSchowana&&pomiar.wtykNaZewnatrz,JSON.stringify(pomiar));
 assert.deepEqual(pomiar.kolizje,[],JSON.stringify(pomiar));
 assert.equal(pomiar.przepelnienie,0);
 assert.ok(Number(pomiar.widocznyPrzewod)>.8);
 pomiary.push(pomiar);
}
try{
 if(serwer)await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke(chromium);
 const strona=await przegladarka.newPage({viewport:{width:1440,height:1100}});sledz(strona);
 for(const szerokosc of [320,360,390,430,768,1024,1280,1366,1440,1920]){
  await strona.setViewportSize({width:szerokosc,height:1100});await strona.goto(adres);
  await strona.evaluate(()=>document.fonts.ready);
  if(szerokosc<=430){
   const instrukcja=await strona.evaluate(()=>{
    const element=document.querySelector('#device-guide'),czcionka=element.style.fontFamily;
    element.style.fontFamily='monospace';setHover(null);const przed=element.getBoundingClientRect().height;
    setHover('FIBER-50M');const po=element.getBoundingClientRect().height;
    setHover(null);element.style.fontFamily=czcionka;return {przed,po};
   });
   assert.equal(instrukcja.po,instrukcja.przed,'Podgląd nie zmienia wysokości instrukcji także przy czcionce zastępczej');
  }
  assert.equal(await strona.locator('.sc-simplex').count(),6);
  assert.equal(await strona.locator('.adapter-szafy-fiber').count(),3);
  const portPakietu=strona.locator(portFiber(50));
  await portPakietu.hover();await uspokojPrzewijanie(strona);
  const polozenie=await portPakietu.boundingBox();
  assert.ok(polozenie,'Przycisk portu przed pomiarem jest widoczny');
  const x=polozenie.x+polozenie.width/2,y=polozenie.y+polozenie.height/2;
  assert.ok(await portPakietu.evaluate((element,{x,y})=>element.contains(document.elementFromPoint(x,y)),{x,y}),'Punkt kliknięcia trafia w port');
  await rozpocznijPomiar(strona);
  // Kliknięcie przez locator może przewinąć widok już po włączeniu pomiaru.
  await strona.mouse.click(x,y);
  await stan(strona,'DEVICE_CONNECTED');
  await stan(strona,'CONNECTED');
  await sprawdzGeometrie(strona,50);
  assert.equal(await strona.locator('[data-plan-id="FIBER-50M"] .plan-hit').getAttribute('aria-pressed'),'true');
  assert.equal(await strona.locator('[data-port-plan-id="FIBER-50M"]').getAttribute('aria-pressed'),'true');
  assert.match(await strona.locator('#availability-choice-summary').textContent(),/FIBER-50/);
  await strona.locator(kartaFiber(50)).click();await stan(strona,'IDLE');
  const przebieg=await zakonczPomiar(strona);przebiegi.push({szerokosc,...przebieg});
  sprawdzPrzebiegPrzewodu(przebieg,szerokosc);
  const etapy=['IDLE','SELECTED','OPENING_COVER','COVER_OPEN','CONNECTOR_APPROACH','INSERTING','DEVICE_CONNECTED','SCROLLING','ROUTING_CABLE','CARD_CONNECTOR_APPROACH','CARD_INSERTING','CARD_CONNECTED','CONNECTED','DISCONNECTING','COVER_OPEN','CLOSING_COVER','IDLE'];
  assert.deepEqual(przebieg.stany.filter(etap=>etapy.includes(etap)),etapy);
  const indeksOsadzenia=przebieg.stany.indexOf('DEVICE_CONNECTED'),indeksPrzewijania=przebieg.stany.indexOf('SCROLLING'),indeksRozwijania=przebieg.stany.indexOf('ROUTING_CABLE');
  assert.ok(indeksOsadzenia>=0&&indeksOsadzenia<indeksPrzewijania&&indeksPrzewijania<indeksRozwijania,'Najpierw osadź konektor, potem przewiń, a następnie rozwijaj przewód: '+przebieg.stany.join(' → '));
  const poczatekPrzewijania=przebieg.zdarzenia.find(zdarzenie=>zdarzenie.stan==='SCROLLING');
  const przedPrzewijaniem=przebieg.przewijania.filter(zdarzenie=>zdarzenie.czas<poczatekPrzewijania.czas);
  assert.deepEqual(przedPrzewijaniem,[],'Widok pozostaje nieruchomy do osadzenia pierwszego konektora');
  assert.equal(przebieg.poleceniaPrzewijania.length,1,'Jedno polecenie przewinięcia do pakietu');
  const [polecenie]=przebieg.poleceniaPrzewijania;
  assert.equal(polecenie.stan,'SCROLLING','Aplikacja inicjuje przewijanie we właściwej fazie');
  assert.ok(polecenie.osadzony,'Pierwszy konektor jest widoczny i osadzony przy rozpoczęciu przewijania');
  assert.ok(przebieg.przewijania.some(zdarzenie=>zdarzenie.stan==='SCROLLING'&&Math.abs(zdarzenie.y-polecenie.y)>=4),
   'Przeglądarka faktycznie przewija do pakietu');
  const poczatekRozwijania=przebieg.zdarzenia.find(zdarzenie=>zdarzenie.stan==='ROUTING_CABLE');
  assert.ok(Math.abs(poczatekRozwijania.goraStrefy-poczatekPrzewijania.goraStrefy)<1,'Status połączenia nie przesuwa strefy przewodu');
  assert.ok(Math.abs(poczatekRozwijania.y-polecenie.cel)<4,'Przed rozwijaniem widok dociera do pakietu: '+JSON.stringify({polecenie,poczatekRozwijania,przewijania:przebieg.przewijania}));
  assert.equal(przebieg.przewody[0].stan,'ROUTING_CABLE','Pierwsza geometria kabla pojawia się dopiero po przewijaniu');
  const linkPrzedOsadzeniem=przebieg.linki.filter(probka=>['SELECTED','OPENING_COVER','COVER_OPEN','CONNECTOR_APPROACH','INSERTING','DEVICE_CONNECTED','SCROLLING','ROUTING_CABLE','CARD_CONNECTOR_APPROACH','CARD_INSERTING','CARD_CONNECTED'].includes(probka.stan));
  assert.ok(linkPrzedOsadzeniem.length>0&&linkPrzedOsadzeniem.every(probka=>probka.link==='disconnected'),'LINK pozostaje nieaktywny aż do osadzenia obu konektorów');
  const wsuwanie=przebieg.probki.filter(probka=>(probka.koniec==='urzadzenie'&&['CONNECTOR_APPROACH','INSERTING','DEVICE_CONNECTED','DISCONNECTING'].includes(probka.stan))||
   (probka.koniec==='karta'&&['CARD_INSERTING','CARD_CONNECTED','DISCONNECTING'].includes(probka.stan)));
  assert.ok(wsuwanie.length>5);
  assert.ok(wsuwanie.every(probka=>probka.oslona<.01&&probka.miesciSie),'Każdy konektor jest widoczny przy odsłoniętym adapterze i nie rozciąga ramki');
  const otwieranieAdapteraKarty=przebieg.probki.filter(probka=>probka.koniec==='karta'&&probka.stan==='CARD_CONNECTOR_APPROACH');
  assert.ok(otwieranieAdapteraKarty.some(probka=>probka.oslona<.01),'Osłona karty otwiera się, gdy ruchomy konektor dociera do adaptera');
  for(const rodzaj of ['karta','urzadzenie']){
   const wysokosci=przebieg.probki.filter(probka=>probka.rodzajRamki===rodzaj).map(probka=>probka.wysokoscRamki);
   assert.ok(wysokosci.length>5&&Math.max(...wysokosci)===Math.min(...wysokosci),'Animowany wtyk nie zmienia wysokości ramki: '+rodzaj);
  }
  assert.ok(przebieg.probki.filter(probka=>probka.stan==='CLOSING_COVER').every(probka=>probka.wtyk<.01),'Zaślepka zamyka się po wycofaniu wtyku');
  await strona.waitForFunction(()=>[...document.querySelectorAll('.sc-zaslepka')].every(oslona=>getComputedStyle(oslona).opacity==='1'));
  await strona.waitForFunction(()=>!document.querySelector('#link-active').getAttribute('d'));
  await rozpocznijPomiar(strona);
  await strona.locator('[data-select-plan="FIBER-100M"]').click();await stan(strona,'CONNECTED');
  await sprawdzGeometrie(strona,100);
  const przebiegKarty=await zakonczPomiar(strona);przebiegi.push({szerokosc,zrodlo:'card',...przebiegKarty});sprawdzPrzebiegPrzewodu(przebiegKarty,szerokosc);
  await strona.locator('.device-tech-tabs [data-technology="LAN"]').click();await stan(strona,'IDLE');
  await strona.waitForFunction(()=>!document.querySelector('#link-active').getAttribute('d'));
  assert.equal(await strona.locator('#central-device .jack-rj').count(),5);
  await strona.locator('.device-tech-tabs [data-technology="FIBER"]').click();
  await strona.emulateMedia({reducedMotion:'reduce'});
  // Szeroka czcionka zastępcza przy 430 px zajmuje część domyślnego korytarza w karcie.
  if(szerokosc===430)await strona.addStyleTag({content:`
   .card-terminal-label{letter-spacing:.12em}
   #device-guide,#device-guide b{width:100%}
   #device-guide b{display:inline-block}
  `});
  for(const id of [50,100,300]){
   await strona.locator(`[data-select-plan="FIBER-${id}M"]`).click();await stan(strona,'CONNECTED');
   await sprawdzGeometrie(strona,id);
   assert.equal(await strona.locator('#konektor-ruchomy-fiber').getAttribute('visibility'),'hidden','Ograniczony ruch kończy się z wtykiem osadzonym w porcie');
   assert.equal(await strona.locator('#link-active').getAttribute('pathLength'),null,'Ograniczony ruch pokazuje od razu pełną trasę');
   await strona.locator(`[data-select-plan="FIBER-${id}M"]`).click();await stan(strona,'IDLE');
  }
  await strona.emulateMedia({reducedMotion:'no-preference'});
  console.log(`PASS SC/APC ${szerokosc}px: urządzenie, karty, sekwencja i geometria`);
 }
 // Najnowsze żądanie wygrywa również podczas otwierania osłon.
 await strona.setViewportSize({width:1440,height:1100});await strona.goto(adres);
 await strona.evaluate(()=>{
  const przyciski=[...document.querySelectorAll('[data-select-plan]')];
  [0,1,2,1,0,2].forEach(numer=>przyciski[numer].click());
 });
 await stan(strona,'ROUTING_CABLE');
 assert.equal(await strona.locator('#link-active').getAttribute('pathLength'),'1');
 await strona.setViewportSize({width:390,height:844});
 await stan(strona,'CONNECTED');
 assert.equal(await strona.locator('#link-active').getAttribute('pathLength'),null);
 assert.equal(await strona.locator('.plan.is-selected').getAttribute('data-plan-id'),'FIBER-300M');
 assert.equal(await strona.locator('.sc-simplex[data-stan-polaczenia="CONNECTED"]').count(),2);
 await sprawdzGeometrie(strona,300);
 console.log('PASS SC/APC szybkie przełączanie');
 await strona.setViewportSize({width:1440,height:1100});
 await strona.locator('[data-term="none"]').click();await stan(strona,'CONNECTED');await sprawdzGeometrie(strona,300);
 assert.equal(await strona.locator('[data-plan-id="FIBER-300M"] .price strong').textContent(),'Wycena indywidualna');
 await strona.locator('#compare-show-all').click();await sprawdzGeometrie(strona,300);
 await strona.locator('[data-table-technology="FIBER"]').click();await sprawdzGeometrie(strona,300);
 await strona.locator(kartaFiber(300)).click();await stan(strona,'IDLE');
 await strona.locator(portFiber(100)).focus();await strona.keyboard.press('Enter');await stan(strona,'CONNECTED');
 await sprawdzGeometrie(strona,100);
 await strona.locator(kartaFiber(100)).focus();await strona.keyboard.press('Space');await stan(strona,'IDLE');
 console.log('PASS SC/APC filtry tabel i klawiatura');
 await strona.locator(kartaFiber(50)).click();await strona.locator('.device-tech-tabs [data-technology="AIR"]').click();await stan(strona,'IDLE');
 assert.equal(await strona.locator('#central-device .sc-simplex,#central-device .jack-rj').count(),0);
 await strona.locator('.device-tech-tabs [data-technology="FIBER"]').click();
 await strona.locator(kartaFiber(100)).click();await strona.locator('#animation-toggle').click();await stan(strona,'CONNECTED');
 await sprawdzGeometrie(strona,100);
 await strona.locator(kartaFiber(100)).click();await stan(strona,'IDLE');
 await strona.locator('#animation-toggle').click();
 await strona.emulateMedia({reducedMotion:'reduce'});
 await rozpocznijPomiar(strona);await strona.locator(kartaFiber(50)).click();await stan(strona,'CONNECTED');
 const ograniczony=await zakonczPomiar(strona);assert.ok(ograniczony.stany.indexOf('OPENING_COVER')<ograniczony.stany.indexOf('INSERTING'));
 assert.equal(await strona.locator('.sc-zaslepka').first().evaluate(element=>getComputedStyle(element).transitionDuration),'0s');
 await sprawdzGeometrie(strona,50);await strona.locator(kartaFiber(50)).click();await stan(strona,'IDLE');
 console.log('PASS SC/APC anulowanie i ograniczony ruch');
 await strona.emulateMedia({reducedMotion:'no-preference'});

 // Materiały do kontroli wizualnej — zrzuty rzeczywistych stanów, bez aranżowania CSS.
 await strona.goto(adres);
 await strona.locator('#compare-show-all').click();
 await strona.locator('.rack-box').screenshot({path:`${katalog}/01-rack-diody.png`});
 await strona.locator('#central-area').screenshot({path:`${katalog}/02-porty-przed.png`});
 await strona.locator('.compare-head-port--FIBER').first().screenshot({path:`${katalog}/03-diody-tabela.png`});
 await strona.locator(portFiber(100)).scrollIntoViewIfNeeded();await uspokojPrzewijanie(strona);
 await strona.locator(portFiber(100)).click();await stan(strona,'DEVICE_CONNECTED');
 await strona.locator('#central-area').screenshot({path:`${katalog}/04-pierwszy-konektor.png`});
 await stan(strona,'ROUTING_CABLE');
 await strona.waitForFunction(()=>polaczenieFiber?.postep>.4&&polaczenieFiber?.postep<.72);
 await strona.locator('#connection-zone').screenshot({path:`${katalog}/05-rozwijany-patchcord.png`});
 await stan(strona,'CARD_CONNECTOR_APPROACH');
 await strona.locator('#connection-zone').screenshot({path:`${katalog}/06-konektor-przed-karta.png`});
 await stan(strona,'CONNECTED');
 await strona.locator('#connection-zone').screenshot({path:`${katalog}/07-polaczone-konce.png`});
 await strona.locator('#central-area').screenshot({path:`${katalog}/08-diody-urzadzenie.png`});
 await strona.locator('[data-plan-id="FIBER-100M"] .card-terminal').screenshot({path:`${katalog}/09-diody-karta.png`});
 await strona.locator('.compare-head-port--FIBER').first().screenshot({path:`${katalog}/10-diody-tabela-aktywne.png`});
 await strona.locator('.rack-box').screenshot({path:`${katalog}/11-diody-rack-aktywne.png`});
 await strona.locator('#cennik').screenshot({path:`${katalog}/12-fiber-desktop.png`,style:'.wspolny-naglowek{visibility:hidden!important}'});
 console.log('PASS SC/APC zrzuty stanów desktop');

 const dotyk=await przegladarka.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});sledz(dotyk);await dotyk.goto(adres);
 const sesja=await dotyk.context().newCDPSession(dotyk);
 await dotyk.evaluate(()=>document.fonts.ready);
 await dotyk.locator(kartaFiber(50)).scrollIntoViewIfNeeded();
 await uspokojPrzewijanie(dotyk);
 const prostokat=await dotyk.locator(kartaFiber(50)).boundingBox();
 const punkt={x:prostokat.x+prostokat.width/2,y:prostokat.y+prostokat.height/2};
 assert.equal(await dotyk.evaluate(punkt=>document.elementFromPoint(punkt.x,punkt.y)?.closest('[data-select-plan]')?.dataset.selectPlan,punkt),'FIBER-50M','Punkt dotyku musi trafiać w przycisk karty');
 await dotyk.evaluate(()=>{
  window.sladDotykuFiber=[];
  for(const nazwa of ['pointerdown','pointermove','pointerup','pointercancel','scroll','contextmenu','focusin','focusout'])document.addEventListener(nazwa,zdarzenie=>window.sladDotykuFiber.push({nazwa,czas:performance.now(),typ:zdarzenie.pointerType,cel:zdarzenie.target?.closest?.('[data-select-plan]')?.dataset.selectPlan,y:scrollY}),{capture:true,passive:true});
 });
 const przewinieciePrzedPrzytrzymaniem=await dotyk.evaluate(()=>scrollY);
 await sesja.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[punkt]});
 try{await dotyk.waitForFunction(()=>document.querySelectorAll('.plan.is-hovered').length===1,null,{timeout:3000});}
 catch(blad){
  const slad=await dotyk.evaluate(()=>({zdarzenia:window.sladDotykuFiber,sesja:touchSession,wybrany:selectedPlanId,podglad:hoveredPlanId,widocznosc:document.visibilityState,fokus:document.hasFocus(),scroll:scrollY}));
  console.error('Diagnostyka long press FIBER:',JSON.stringify(slad));
  await writeFile(katalog+'/dotyk-blad.json',JSON.stringify(slad,null,2));
  await dotyk.screenshot({path:katalog+'/dotyk-blad.png'});throw blad;
 }
 assert.equal(await dotyk.locator('.plan.is-hovered').count(),1);
 assert.equal(await dotyk.evaluate(()=>scrollY),przewinieciePrzedPrzytrzymaniem,'Podgląd nie uruchamia kotwiczenia przewijania');
 assert.equal(await dotyk.locator('#connection-zone').getAttribute('data-fiber-state'),'IDLE');
 assert.equal(await dotyk.locator('.sc-zaslepka').first().evaluate(element=>getComputedStyle(element).opacity),'1');
 await sesja.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await dotyk.waitForTimeout(600);
 assert.equal(await dotyk.locator('.plan.is-hovered').count(),0);assert.equal(await dotyk.locator('.plan.is-selected').count(),0);
 await sesja.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[punkt]});
 await sesja.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:punkt.x,y:punkt.y-85}]});
 await sesja.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await dotyk.waitForTimeout(600);
 assert.equal(await dotyk.locator('.plan.is-selected').count(),0);assert.equal(await dotyk.locator('.plan.is-hovered').count(),0);
 await dotyk.locator(kartaFiber(50)).scrollIntoViewIfNeeded();await uspokojPrzewijanie(dotyk);
 await dotyk.locator(kartaFiber(50)).tap();await stan(dotyk,'CONNECTED');await sprawdzGeometrie(dotyk,50);
 await dotyk.setViewportSize({width:844,height:390});await dotyk.waitForTimeout(150);await sprawdzGeometrie(dotyk,50);
 await dotyk.locator(kartaFiber(50)).tap();await stan(dotyk,'IDLE');
 await dotyk.setViewportSize({width:390,height:844});
 await dotyk.locator(kartaFiber(100)).scrollIntoViewIfNeeded();await rozpocznijPomiar(dotyk);
 await dotyk.locator(kartaFiber(100)).tap();await stan(dotyk,'CONNECTED');
 await sprawdzGeometrie(dotyk,100);
 sprawdzPrzebiegPrzewodu(await zakonczPomiar(dotyk),390);
 assert.deepEqual(bledy,[],'Błędy JavaScript/konsoli');
 console.log('PASS szybkie przełączanie, anulowanie, klawiatura, zachowanie tabel, reduced motion, tap/long press/scroll, orientacja i brak błędów JS');
}finally{
 await writeFile(`${katalog}/wyniki.json`,JSON.stringify({pomiary,przebiegi,bledy},null,2));
 await przegladarka?.close();serwer?.kill();
}
