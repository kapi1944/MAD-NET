import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';

const port=await wybierzPort('MADNET_PORT_KOLIZJI'),katalog='test-results/ci-fiber';
await mkdir(katalog,{recursive:true});
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
const wyniki=[];let przegladarka;
try{
 await poczekajNaSerwer(serwer);przegladarka=await uruchomPrzegladarke();
 const strona=await przegladarka.newPage({viewport:{width:320,height:1100}});
 for(const szerokosc of [320,360,390,430,768,1024,1280,1366,1440,1920]){
  await strona.setViewportSize({width:szerokosc,height:1100});await strona.goto(`http://127.0.0.1:${port}/cennik.html`);
  // Odtworzenie szerokiego bloku instrukcji z czcionką zastępczą, bez zmian produktu.
  await strona.addStyleTag({content:'body{font-family:Arial,sans-serif} #device-guide,#device-guide b{width:100%;font-family:monospace} @media(max-width:320px){#device-guide{height:26px;line-height:13px}}'});
  for(const id of ['FIBER-50M','FIBER-100M','FIBER-300M']){
   await strona.locator(`[data-select-plan="${id}"]`).click();
   await strona.waitForFunction(()=>polaczenieFiber?.stan==='CONNECTED');
   const pomiar=await strona.evaluate(()=>{
    const poprzedniPostep=polaczenieFiber.postep,poprzedniaWidocznosc=polaczenieFiber.ruchomyWidoczny;
    const opis=document.querySelector('#device-guide'),blok=opis.getBoundingClientRect(),zakres=document.createRange();
    zakres.selectNodeContents(opis);const wiersze=[...zakres.getClientRects()];
    const przecina=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    let pusteKolizje=0,kolizjeTekstu=0,probki=0,niewidoczne=0,dodatniaKolizja=false;
    try{
     polaczenieFiber.ruchomyWidoczny=true;
     for(let krok=0;krok<=1000;krok++){
      polaczenieFiber.postep=krok/1000;rysujKonektorRuchomyFiber();
      const obrys=konektorRuchomyFiber.getBoundingClientRect();
      if(getComputedStyle(konektorRuchomyFiber).visibility!=='visible'||obrys.width<=0||obrys.height<=0)niewidoczne++;
      const tekst=wiersze.some(wiersz=>przecina(obrys,wiersz));
      if(przecina(obrys,blok)&&!tekst)pusteKolizje++;
      if(tekst)kolizjeTekstu++;
      probki++;
     }
     if(innerWidth===320&&selectedPlanId==='FIBER-50M'){
      // Próba dodatnia: prawdziwy tekst pod konektorem musi zostać wykryty.
      polaczenieFiber.postep=.395686;rysujKonektorRuchomyFiber();
      const obrys=konektorRuchomyFiber.getBoundingClientRect(),tekst=document.createElement('span');
      tekst.textContent='PRÓBA';tekst.style.cssText=`position:fixed;left:${obrys.left}px;top:${obrys.top}px;font:10px monospace`;
      opis.append(tekst);
      try{zakres.selectNodeContents(opis);dodatniaKolizja=[...zakres.getClientRects()].some(wiersz=>przecina(obrys,wiersz));}
      finally{tekst.remove();}
     }
    }finally{polaczenieFiber.postep=poprzedniPostep;polaczenieFiber.ruchomyWidoczny=poprzedniaWidocznosc;rysujKonektorRuchomyFiber();}
    return {pusteKolizje,kolizjeTekstu,probki,niewidoczne,wiersze:wiersze.length,dodatniaKolizja};
   });
   assert.equal(pomiar.probki,1001);assert.equal(pomiar.niewidoczne,0);assert.ok(pomiar.wiersze>0);assert.equal(pomiar.kolizjeTekstu,0,JSON.stringify({szerokosc,id,...pomiar}));
   wyniki.push({szerokosc,id,...pomiar});
   await strona.locator(`[data-select-plan="${id}"]`).click();await strona.waitForFunction(()=>!polaczenieFiber);
  }
 }
 assert.ok(wyniki.some(wynik=>wynik.szerokosc===320&&wynik.pusteKolizje>0),'Regresja musi odtworzyć fałszywe trafienie w pusty fragment bloku');
 assert.ok(wyniki.some(wynik=>wynik.dodatniaKolizja),'Pomiar musi wykrywać rzeczywiste przecięcie tekstu');
 console.log('PASS FIBER: 30 tras × 1001 pozycji; odtworzony pusty obrys, brak kolizji z tekstem.');
}finally{await writeFile(`${katalog}/gesty-pomiar.json`,JSON.stringify(wyniki,null,2));await przegladarka?.close();serwer.kill();}
