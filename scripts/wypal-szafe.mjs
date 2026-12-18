/* Wypala do assets/img/hero-rack.png statyczne części szafy RACK, które inaczej rysuje dopiero skrypt
   (nowe porty RJ-45, panel i adaptery FIBER, łatki napisów). Dzięki temu strona bez skryptów
   (zrzut w panelu podglądu, wyłączony JS) nie pokazuje starych niebieskich złączy i starych diod.
   Zawsze startuje z oryginału docs/grafika-zrodlowe/hero-rack-oryginal.png, więc można go uruchamiać wielokrotnie.
   Użycie: node scripts/wypal-szafe.mjs */
import {spawn} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from '../tests/srodowisko.mjs';

const oryginal=await readFile('docs/grafika-zrodlowe/hero-rack-oryginal.png');
const port=await wybierzPort('MADNET_PORT_WYPALANIA');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--no-live'],{env:{...process.env,PORT:port}});
let przegladarka;
try{
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke(chromium);
 const strona=await przegladarka.newPage({viewport:{width:1700,height:1200},deviceScaleFactor:1});
 await strona.route('**/assets/img/hero-rack.png',trasa=>trasa.fulfill({status:200,contentType:'image/png',body:oryginal}));
 await strona.goto(`http://127.0.0.1:${port}/cennik.html`);
 await strona.evaluate(()=>document.fonts.ready);
 await strona.locator('.rack-device.is-active').waitFor();
 await strona.evaluate(async()=>{
  const svg=document.querySelector('.grafika-hybrydowa');
  svg.setAttribute('viewBox','0 0 1536 1024');
  svg.removeAttribute('style');
  svg.style.cssText='position:fixed;left:0;top:0;width:1536px;height:1024px;filter:none;overflow:hidden;display:block';
  for(const wybor of ['[data-technologia-kanalu]','.konektor-ruchomy-fiber','.blaszki-logo'])svg.querySelectorAll(wybor).forEach(e=>e.setAttribute('display','none'));
  const definicje=document.querySelector('.modele-sprzetu-fiber');
  document.body.replaceChildren(...[definicje,svg].filter(Boolean));
  document.body.style.cssText='margin:0;background:transparent';document.documentElement.style.background='transparent';
  await new Promise(z=>setTimeout(z,600));
 });
 const png=await strona.screenshot({clip:{x:0,y:0,width:1536,height:1024},omitBackground:true});
 await writeFile('assets/img/hero-rack.png',png);
 console.log('Zapisano assets/img/hero-rack.png',png.length,'B');
}finally{
 await przegladarka?.close();
 serwer.kill();
}
