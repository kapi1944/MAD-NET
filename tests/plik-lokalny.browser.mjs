import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from 'playwright-core';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

// Strona otwarta z dysku (file://) musi wyglądać tak samo jak przez serwer.
// Bez skryptów widać samą bazową grafikę szafy: stare niebieskie złącza FIBER i stare diody.
const katalog=resolve(process.env.MADNET_KATALOG_PLIKU||'dist');
const port=await wybierzPort('MADNET_PORT_PLIKU');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root',katalog,'--no-live'],{env:{...process.env,PORT:port}});
const bledy=[];
let przegladarka;
try{
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke(chromium);
 const migawka=async(adres)=>{
  const strona=await przegladarka.newPage({viewport:{width:1440,height:900}});
  strona.on('pageerror',blad=>bledy.push(`${adres}: ${blad.message}`));
  strona.on('console',wpis=>{if(wpis.type()==='error'&&!wpis.location().url.startsWith('https://'))bledy.push(`${adres}: ${wpis.text()}`);});
  await strona.goto(adres);
  await strona.evaluate(()=>document.fonts.ready);
  await strona.locator('.rack-device.is-active').waitFor();
  const stan=await strona.evaluate(()=>({
   skryptyFiber:typeof definicjeSprzetuFiber,
   konektory:document.querySelectorAll('.konektor-ruchomy-fiber').length,
   modele:document.querySelectorAll('.modele-sprzetu-fiber').length,
   zasoby:performance.getEntriesByType('resource').filter(w=>w.responseStatus>=400).length,
  }));
  await strona.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await strona.waitForTimeout(300);
  const obraz=await strona.locator('#hero-rack-stage').screenshot();
  await strona.close();
  return {stan,obraz};
 };
 const plik=await migawka(pathToFileURL(resolve(katalog,'cennik.html')).href);
 const serwerowa=await migawka(`http://127.0.0.1:${port}/cennik.html`);
 assert.equal(plik.stan.skryptyFiber,'object','z dysku nie uruchomił się sprzet-fiber.js');
 assert.ok(plik.stan.konektory>=1,'z dysku brak ruchomego złącza FIBER (generowanego skryptem)');
 assert.deepEqual(plik.stan,serwerowa.stan,'stan strony z dysku różni się od stanu przez serwer');
 // Migotanie diod i fal jest animowane skryptem, więc porównujemy z tolerancją: różni się najwyżej 0,3% pikseli.
 const porownanie=await (await przegladarka.newPage()).evaluate(async([a,b])=>{
  const wczytaj=async(dane)=>{const obraz=await createImageBitmap(await (await fetch('data:image/png;base64,'+dane)).blob());const p=new OffscreenCanvas(obraz.width,obraz.height).getContext('2d');p.drawImage(obraz,0,0);return {w:obraz.width,h:obraz.height,d:p.getImageData(0,0,obraz.width,obraz.height).data};};
  const [x,y]=await Promise.all([wczytaj(a),wczytaj(b)]);
  if(x.w!==y.w||x.h!==y.h)return {rozmiar:false};
  let rozne=0;for(let i=0;i<x.d.length;i+=4)if(Math.abs(x.d[i]-y.d[i])>24||Math.abs(x.d[i+1]-y.d[i+1])>24||Math.abs(x.d[i+2]-y.d[i+2])>24)rozne++;
  return {rozmiar:true,udzial:rozne/(x.w*x.h)};
 },[plik.obraz.toString('base64'),serwerowa.obraz.toString('base64')]);
 assert.ok(porownanie.rozmiar,'szafa z dysku ma inny rozmiar niż przez serwer');
 assert.ok(porownanie.udzial<0.003,'szafa RACK z dysku wygląda inaczej niż przez serwer: '+(porownanie.udzial*100).toFixed(2)+'% pikseli');
 // Bez skryptów (panel podglądu, wyłączony JS) szafa ma być już poprawna: zielone złącza FIBER, bez starych niebieskich.
 const bezJs=await (await przegladarka.newContext({viewport:{width:1440,height:900},javaScriptEnabled:false})).newPage();
 await bezJs.goto(`http://127.0.0.1:${port}/cennik.html`);
 await bezJs.waitForTimeout(500);
 const zdjecie=await bezJs.locator('#hero-rack-stage').screenshot();
 const widok=await bezJs.evaluate(async(dane)=>{
  const obraz=await createImageBitmap(await (await fetch('data:image/png;base64,'+dane)).blob());
  const plotno=new OffscreenCanvas(obraz.width,obraz.height),ctx=plotno.getContext('2d');ctx.drawImage(obraz,0,0);
  const x0=Math.round(obraz.width*.40),x1=Math.round(obraz.width*.60),y0=Math.round(obraz.height*.45),y1=Math.round(obraz.height*.60);
  const piksele=ctx.getImageData(x0,y0,x1-x0,y1-y0).data;let niebieskie=0,zielone=0;
  for(let i=0;i<piksele.length;i+=4){const [r,g,b]=[piksele[i],piksele[i+1],piksele[i+2]];if(b>140&&b>r*1.6&&b>g*1.2)niebieskie++;if(g>110&&g>r*1.3&&g>b*1.3)zielone++;}
  return {niebieskie,zielone};
 },zdjecie.toString('base64'));
 assert.ok(widok.zielone>200,'bez skryptów brak zielonych złączy FIBER w szafie');
 assert.ok(widok.niebieskie<30,'bez skryptów w szafie widać stare niebieskie złącza FIBER ('+widok.niebieskie+' px)');
 assert.deepEqual(bledy,[],'błędy skryptów lub konsoli');
 console.log('PASS plik lokalny: cennik z dysku (file://) = cennik przez serwer; szafa RACK zgodna (tolerancja 0,3% pikseli); bez skryptów szafa jest już poprawna');
}finally{
 await przegladarka?.close();
 serwer.kill();
}
