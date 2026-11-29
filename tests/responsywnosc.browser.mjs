/* Proporcje dziewięciu stron, wspólne krawędzie i niezależność układu od DPR. */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const etap=process.argv[2]||'po';
assert.ok(['przed','po'].includes(etap));
const katalog=`test-results/responsywnosc/${etap}`;
const strony=['index','cennik','uslugi','kontakt','internet','monitoring-alarmy','sieci-it','strony-www-hosting','instalacje-tv-sat'];
const szerokosci=[320,360,390,768,1024,1280,1366,1440,1600,1920,2560];
const port=await wybierzPort('MADNET_PORT_RESPONSYWNOSCI');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
const wyniki=[],bledy=[],usterki=[];
let przegladarka;
await mkdir(katalog,{recursive:true});
try{
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke();
 const kontekst=await przegladarka.newContext({deviceScaleFactor:1,reducedMotion:'reduce'});
 // Powtarzalna mapa offline; test nie zależy od dostępności publicznych kafelków.
 await kontekst.route(/https:\/\/.*/,trasa=>trasa.abort());
 const strona=await kontekst.newPage();
 strona.on('pageerror',blad=>bledy.push(blad.message));
 strona.on('console',wpis=>{if(wpis.type()==='error'&&!/ERR_FAILED/.test(wpis.text()))bledy.push(wpis.text());});
 for(const nazwa of strony)for(const szerokosc of szerokosci){
  const wysokosc=szerokosc>=2560?1440:szerokosc>=1920?1080:szerokosc>=1600?900:szerokosc>=1280?800:900;
  await strona.setViewportSize({width:szerokosc,height:wysokosc});
  await strona.goto(`http://127.0.0.1:${port}/${nazwa}.html`);
  await strona.evaluate(async()=>{await document.fonts.ready;document.querySelectorAll('img[loading]').forEach(obraz=>obraz.loading='eager');});
  const pomiar=await strona.evaluate(()=>{
   const prostokat=element=>{const r=element.getBoundingClientRect();return {x:r.x,y:r.y,szerokosc:r.width,wysokosc:r.height};};
   const kontener=document.querySelector('main .kontener,main .ramka-uslug,.hero-in');
   const naglowek=document.querySelector('main h1,.hero h1');
   const fotografia=document.querySelector('.hero-fotografia');
   const problemy=[];
   if(document.documentElement.scrollWidth>innerWidth)problemy.push('poziome przewijanie');
   for(const element of document.querySelectorAll('main h1,main h2,main h3,main p,main .przycisk,main .wspolne-cta,.wspolny-pasek>a')){
    const r=element.getBoundingClientRect();if(!r.width||!r.height)continue;
    const zakres=document.createRange();zakres.selectNodeContents(element);
    if([...zakres.getClientRects()].some(tekst=>tekst.left<-.5||tekst.right>innerWidth+.5))problemy.push('tekst poza viewportem: '+element.textContent.trim().slice(0,55));
    if(element.matches('a')&&[...zakres.getClientRects()].some(tekst=>tekst.left<r.left-1||tekst.right>r.right+1||tekst.bottom>r.bottom+1))problemy.push('tekst poza CTA');
   }
   const nawigacja=[...document.querySelectorAll('.wspolny-pasek>a,.wspolny-pasek>button,.menu-glowne')].filter(element=>getComputedStyle(element).display!=='none');
   for(let i=0;i<nawigacja.length;i++)for(let j=i+1;j<nawigacja.length;j++){
    const a=nawigacja[i].getBoundingClientRect(),b=nawigacja[j].getBoundingClientRect();
    if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)problemy.push('kolizja nawigacji');
   }
   return {viewport:innerWidth,dpr:devicePixelRatio,kontener:prostokat(kontener),nawigacja:prostokat(document.querySelector('.wspolny-pasek')),stopka:prostokat(document.querySelector('.stopka-wiersz')),naglowek:parseFloat(getComputedStyle(naglowek).fontSize),fotografia:fotografia?prostokat(fotografia):null,problemy};
  });
  if(etap==='po')for(const element of [pomiar.nawigacja,pomiar.stopka]){
   if(Math.abs(element.x-pomiar.kontener.x)>1||Math.abs(element.szerokosc-pomiar.kontener.szerokosc)>1)pomiar.problemy.push('niespójne krawędzie kontenerów');
  }
  if(pomiar.problemy.length)usterki.push({nazwa,szerokosc,problemy:pomiar.problemy});
  wyniki.push({nazwa,szerokosc,wysokosc,...pomiar});
  await strona.screenshot({path:`${katalog}/${nazwa}-${szerokosc}.png`,animations:'disabled'});
  if(nazwa==='index'&&[1920,2560].includes(szerokosc))await strona.screenshot({path:`${katalog}/${nazwa}-${szerokosc}-calosc.png`,fullPage:true,animations:'disabled'});
 }
 for(const szerokosc of [...szerokosci,1231,1500,1510]){
  await strona.setViewportSize({width:szerokosc,height:1000});
  await strona.goto(`http://127.0.0.1:${port}/cennik.html`);
  await strona.evaluate(()=>document.fonts.ready);
  await strona.evaluate(()=>new Promise(zakoncz=>requestAnimationFrame(()=>requestAnimationFrame(zakoncz))));
  let wysokoscPanelu;
  for(const technologia of ['LAN','FIBER','AIR']){
   await strona.locator(`[data-rack-tech="${technologia}"]`).evaluate(element=>element.click());
   await strona.waitForFunction(technologia=>document.querySelector('#hero-tech-panel').dataset.tech===technologia,technologia);
   const pomiar=await strona.evaluate(()=>{
    const panel=document.querySelector('#hero-tech-panel').getBoundingClientRect();
    const hero=document.querySelector('.hero').getBoundingClientRect();
    const cta=document.querySelector('#hero-tech-link').getBoundingClientRect();
    return {wysokosc:panel.height,dol:panel.bottom,dolHero:hero.bottom,dolCta:cta.bottom};
   });
   if(wysokoscPanelu!==undefined)assert.ok(Math.abs(wysokoscPanelu-pomiar.wysokosc)<1,`Skok panelu ${szerokosc} ${technologia}`);
   assert.ok(pomiar.dol<=pomiar.dolHero+1&&pomiar.dolCta<=pomiar.dol+1,`Przycięcie panelu ${szerokosc} ${technologia}`);
   wysokoscPanelu=pomiar.wysokosc;
  }
 }
 for(const dpr of [1,1.25,2]){
  const kontekstDpr=await przegladarka.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:dpr,reducedMotion:'reduce'});
  await kontekstDpr.route(/https:\/\/.*/,trasa=>trasa.abort());
  const stronaDpr=await kontekstDpr.newPage();
  await stronaDpr.goto(`http://127.0.0.1:${port}/index.html`);
  await stronaDpr.evaluate(()=>document.fonts.ready);
  const szerokosc=await stronaDpr.locator('.hero-zawartosc').evaluate(element=>element.getBoundingClientRect().width);
  assert.equal(szerokosc,wyniki.find(wynik=>wynik.nazwa==='index'&&wynik.szerokosc===1920).kontener.szerokosc);
  await kontekstDpr.close();
 }
 if(etap==='po'&&!process.argv.includes('--bez-porownania'))for(const szerokosc of [1920,2560]){
  const obrazy=await Promise.all(['przed','po'].map(async wariant=>(await readFile(`test-results/responsywnosc/${wariant}/index-${szerokosc}.png`)).toString('base64')));
  const porownanie=await kontekst.newPage();
  await porownanie.setViewportSize({width:1600,height:510});
  await porownanie.setContent(`<html lang="pl"><style>body{margin:0;background:#101318;color:white;font:18px Arial}main{display:grid;grid-template-columns:1fr 1fr;gap:2px}h1{font-size:18px;margin:18px}img{width:100%;display:block}</style><main>${obrazy.map((obraz,numer)=>`<section><h1>${szerokosc} px — ${numer?'PO':'PRZED'}</h1><img src="data:image/png;base64,${obraz}"></section>`).join('')}</main></html>`);
  await porownanie.evaluate(()=>Promise.all([...document.images].map(obraz=>obraz.decode())));
  await porownanie.screenshot({path:`test-results/responsywnosc/porownanie-${szerokosc}.png`});
  await porownanie.close();
 }
 assert.deepEqual(bledy,[],'Błędy JS i konsoli');
 if(etap==='po')assert.deepEqual(usterki,[],'Usterki responsywności');
 console.log(`${etap}: ${wyniki.length} układów, DPR 1/1.25/2; usterki: ${usterki.length}, błędy JS: ${bledy.length}`);
}finally{
 await writeFile(`${katalog}/wyniki.json`,JSON.stringify({wyniki,usterki,bledy},null,2));
 await przegladarka?.close();serwer.kill();
}
