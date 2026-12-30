import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const port=await wybierzPort('MADNET_PORT_RACK_LED');
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port}});
const bledy=[];
let przegladarka;
await mkdir('test-results/rack-led',{recursive:true});
try{
 await poczekajNaSerwer(serwer);
 przegladarka=await uruchomPrzegladarke();
 for(const plik of ['cennik.html','internet.html'])for(const szerokosc of [320,360,390,430,768,1024,1366,1440,1920]){
  const strona=await przegladarka.newPage({viewport:{width:szerokosc,height:1100}});
  strona.on('pageerror',blad=>bledy.push(blad.message));
  strona.on('console',wpis=>{if(wpis.type()==='error'&&!wpis.location().url.startsWith('https://'))bledy.push(wpis.text());});
  await strona.goto(`http://127.0.0.1:${port}/${plik}`);
  await strona.waitForFunction(()=>[...document.querySelectorAll('.rj-link,.fiber-activity')].every(element=>element.getAnimations().length>0));
  const szafa=strona.locator('.grafika-hybrydowa,.hero-infrastruktura');
  const diody=szafa.locator('.rj-link,.fiber-activity');
  assert.equal(await diody.count(),10);
  if(plik==='internet.html'){
   const geometria=await diody.evaluateAll(elementy=>elementy.map(element=>{
    const kanal=element.parentNode;
    const dioda=element.querySelector('rect').getBBox();
    const link=kanal.querySelector('.dioda-link-szafy').getBBox();
    const szafaBBox={x:0,y:0,width:1536,height:1024};
    return [dioda,link].every(led=>led.width>0&&led.height>0&&led.x>=szafaBBox.x&&led.y>=szafaBBox.y&&led.x+led.width<=szafaBBox.x+szafaBBox.width&&led.y+led.height<=szafaBBox.y+szafaBBox.height);
   }));
   assert.ok(geometria.every(Boolean),'Diody mieszczą się w szafie: '+JSON.stringify(geometria));
  }
  for(const [faza,jasnosc] of [[.1,.1],[.65,1]]){
   const odczyty=await diody.evaluateAll((elementy,faza)=>elementy.map(element=>{
    const animacja=element.getAnimations()[0];
    if(!animacja)throw Error('Brak animacji diody');
    animacja.pause();
    const czas=Number(animacja.effect.getTiming().duration);
    const opoznienie=Number(animacja.effect.getTiming().delay);
    animacja.currentTime=opoznienie+czas*(Math.ceil(Math.abs(opoznienie)/czas)+2+faza);
    return Number(getComputedStyle(element).opacity);
   }),faza);
   assert.ok(odczyty.every(odczyt=>Math.abs(odczyt-jasnosc)<.01),JSON.stringify(odczyty));
   if([390,1440].includes(szerokosc))await szafa.screenshot({path:`test-results/rack-led/${plik}-${szerokosc}-${faza}.png`});
  }
  await strona.emulateMedia({reducedMotion:'reduce'});
  assert.ok(await diody.evaluateAll(elementy=>elementy.every(element=>getComputedStyle(element).animationName==='none')));
  if(plik==='cennik.html'){
   await strona.emulateMedia({reducedMotion:'no-preference'});
   await strona.locator('#animation-toggle').click();
   assert.ok(await diody.evaluateAll(elementy=>elementy.every(element=>getComputedStyle(element).animationName==='none')));
  }
  await strona.close();
 }
 assert.deepEqual(bledy,[]);
 console.log('RACK LED: 2 strony × 9 szerokości, geometria, fazy migania i ograniczony ruch — OK');
}finally{await przegladarka?.close();serwer.kill();}
