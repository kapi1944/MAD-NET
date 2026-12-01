/* 3.6 / R9: cennik działa dla dowolnej liczby pakietów z PLAN_DATA.
   Test podmienia w przeglądarce dane w cennik.js (plik w repo bez zmian) i sprawdza, że porty urządzenia,
   karty, tabele, filtry, panel HERO i przewody powstają z danych — bez kolizji tras z obcymi kartami. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const zrodlo=await readFile(new URL('../assets/js/cennik.js',import.meta.url),'utf8');
const poczatekDanych=zrodlo.indexOf('const PLAN_DATA = Object.freeze({'),koniecDanych=zrodlo.indexOf('});',poczatekDanych)+3;
assert.ok(poczatekDanych>=0&&koniecDanych>poczatekDanych,'Nie znaleziono PLAN_DATA w cennik.js');
const pakiet=(technologia,down,up,cena24,cena12)=>({id:`${technologia}-${down}M`,down,up,monthly24:cena24,monthly12:cena12});
const WARIANTY={
 // Docelowa oferta (F13): 4 pakiety na technologię. Wartości testowe — nie są cenami.
 '4-4-4':{LAN:[pakiet('LAN',20,5,1,2),pakiet('LAN',40,10,3,4),pakiet('LAN',60,10,5,6),pakiet('LAN',100,20,7,8)],
  FIBER:[pakiet('FIBER',100,40,1,null),pakiet('FIBER',300,80,2,null),pakiet('FIBER',600,100,3,null),pakiet('FIBER',1000,200,4,null)],
  AIR:[pakiet('AIR',10,2,1,2),pakiet('AIR',30,5,3,4),pakiet('AIR',50,10,5,6),pakiet('AIR',80,10,7,8)]},
 '6-2-1':{LAN:[10,20,30,40,60,80].map((v,i)=>pakiet('LAN',v,2,10+i,20+i)),
  FIBER:[pakiet('FIBER',100,40,1,null),pakiet('FIBER',300,80,2,null)],
  AIR:[pakiet('AIR',40,5,3,4)]}
};
const port=await wybierzPort('MADNET_PORT_PAKIETOW');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{cwd:new URL('..',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
const bledy=[];let przegladarka,liczbaTras=0;
try{
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke(chromium);
 for(const [nazwa,dane] of Object.entries(WARIANTY)){
  const kod=zrodlo.slice(0,poczatekDanych)+'const PLAN_DATA = Object.freeze('+JSON.stringify(dane)+');'+zrodlo.slice(koniecDanych);
  for(const szerokosc of [320,390,768,1024,1440,1920]){
   const strona=await przegladarka.newPage({viewport:{width:szerokosc,height:1000}});
   strona.on('pageerror',blad=>bledy.push(`${nazwa}/${szerokosc}: ${blad.message}`));
   strona.on('console',wpis=>{if(wpis.type()==='error')bledy.push(`${nazwa}/${szerokosc}: ${wpis.text()}`);});
   await strona.route('**/assets/js/cennik.js',trasa=>trasa.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:kod}));
   await strona.goto(`http://127.0.0.1:${port}/cennik.html`);
   await strona.evaluate(()=>document.fonts.ready);
   // Panel HERO: liczba wariantów z danych.
   for(const technologia of ['LAN','FIBER','AIR']){
    await strona.locator(`[data-rack-tech="${technologia}"]`).focus();
    await strona.waitForFunction(t=>document.querySelector('#hero-tech-panel').dataset.tech===t,technologia);
    assert.match(await strona.locator('#hero-tech-count').innerText(),new RegExp('^'+dane[technologia].length+' '),`Panel HERO ${technologia} (${nazwa})`);
   }
   if(await strona.locator('#compare-show-all').isEnabled())await strona.locator('#compare-show-all').click();
   for(const technologia of ['FIBER','LAN','AIR']){
    const lista=dane[technologia];
    await strona.locator(`.device-tech-tabs [data-technology="${technologia}"]`).click();
    await strona.mouse.move(0,0);
    assert.equal(await strona.locator('#central-device .speed-port').count(),lista.length,`Porty ${technologia} ${nazwa} ${szerokosc}`);
    assert.equal(await strona.locator('#plans .plan').count(),lista.length,`Karty ${technologia} ${nazwa} ${szerokosc}`);
    assert.equal(await strona.locator(`#comparison-${technologia} .plan-head`).count(),lista.length,`Tabela ${technologia} ${nazwa}`);
    assert.match(await strona.locator(`[data-table-technology="${technologia}"] small`).innerText(),new RegExp('^'+lista.length+' pakiet'));
    const etykiety=await strona.locator('#plans .plan-dla-kogo').allInnerTexts();
    assert.equal(etykiety[0],'Na start');if(lista.length>1)assert.equal(etykiety.at(-1),'Dla wymagających');
    // Trasy wszystkich pakietów: brak kolizji z obcymi kartami i wyjścia poza strefę.
    const trasy=await strona.evaluate(()=>PLAN_DATA[technology].map(p=>{
     const warstwa=document.querySelector('#link-layer'),strefa=document.querySelector('#connection-zone').getBoundingClientRect();
     const sciezka=document.createElementNS('http://www.w3.org/2000/svg','path');
     sciezka.setAttribute('d',locate(p.id)||'');warstwa.append(sciezka);
     const dlugosc=sciezka.getTotalLength(),kolizje=new Set();let pozaStrefa=false;
     const obce=[...document.querySelectorAll('#plans .plan')].filter(k=>k.dataset.planId!==p.id).map(k=>({id:k.dataset.planId,g:k.getBoundingClientRect()}));
     for(let d=0;d<=dlugosc;d+=2){
      const punkt=sciezka.getPointAtLength(d),x=punkt.x+strefa.left,y=punkt.y+strefa.top;
      if(x<0||x>document.documentElement.clientWidth)pozaStrefa=true;
      for(const {id,g} of obce)if(x>g.left-2&&x<g.right+2&&y>g.top-2&&y<g.bottom+2)kolizje.add(id);
     }
     sciezka.remove();return {id:p.id,dlugosc,kolizje:[...kolizje],pozaStrefa};
    }));
    for(const trasa of trasy){
     assert.ok(trasa.dlugosc>0,`Brak trasy ${trasa.id} (${nazwa}, ${szerokosc}px)`);
     assert.deepEqual(trasa.kolizje,[],`Kolizja ${trasa.id} (${nazwa}, ${szerokosc}px)`);
     assert.equal(trasa.pozaStrefa,false,`Trasa poza ekranem ${trasa.id} (${nazwa}, ${szerokosc}px)`);
     liczbaTras++;
    }
    // Rzeczywiste połączenie ostatniego pakietu.
    await strona.locator('#central-device .speed-port').last().click();
    await strona.waitForFunction(()=>document.querySelector('#link-active').getAttribute('d'));
    assert.equal(await strona.locator('#plans .plan.is-selected').count(),1);
   }
   assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc,`Poziome przewijanie ${nazwa} ${szerokosc}`);
   await strona.close();
  }
  console.log(`PASS ${nazwa}: porty, karty, tabele, filtry, panel HERO i trasy na 6 szerokościach`);
 }
 assert.deepEqual(bledy,[],'Błędy JavaScript');
 console.log(`PASS dowolna liczba pakietów: ${liczbaTras} tras bez kolizji`);
}finally{await przegladarka?.close();serwer.kill();}
