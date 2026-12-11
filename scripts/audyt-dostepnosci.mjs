// Audyt dostępności (WCAG AA, przybliżony; uruchom: npm run dev, potem node scripts/audyt-dostepnosci.mjs [adres]): kontrast tekstu, nazwy kontrolek, etykiety, alt, duplikaty id.
import {uruchomPrzegladarke} from '../tests/srodowisko.mjs';
const adres=process.argv[2]||'http://localhost:4173/';
const strony=['index.html','cennik.html','uslugi.html','kontakt.html','o-firmie.html','mapa-strony.html','internet.html','monitoring-alarmy.html','sieci-it.html','strony-www-hosting.html','instalacje-tv-sat.html'];
const przegladarka=await uruchomPrzegladarke();
const wyniki={};
for(const szerokosc of [1440,390]){
 const strona=await przegladarka.newPage({viewport:{width:szerokosc,height:900},reducedMotion:'reduce'});
 for(const plik of strony){
  await strona.goto(adres+plik,{waitUntil:'networkidle'}).catch(()=>{});
  await strona.waitForTimeout(400);
  const r=await strona.evaluate(()=>{
   const rgb=t=>{const m=t.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};};
   const lum=({r,g,b})=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
   const mieszaj=(gora,dol)=>({r:gora.r*gora.a+dol.r*(1-gora.a),g:gora.g*gora.a+dol.g*(1-gora.a),b:gora.b*gora.a+dol.b*(1-gora.a),a:1});
   const tlo=el=>{const warstwy=[];let niepewne=false;for(let e=el;e;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundImage!=='none')niepewne=true;const c=rgb(s.backgroundColor);if(c&&c.a>0){warstwy.push(c);if(c.a>=1)break;}}
    let wynik={r:10,g:12,b:17,a:1};for(const w of warstwy.reverse())wynik=mieszaj(w,wynik);return {kolor:wynik,niepewne};};
   const problemy=[];
   const widoczny=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&Number(s.opacity)>0.1;};
   for(const e of document.querySelectorAll('main *, header *, footer *')){
    const tekst=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
    if(!tekst||!widoczny(e)||e.closest('svg,[aria-hidden="true"]'))continue;
    const s=getComputedStyle(e);const c=rgb(s.color);if(!c)continue;
    const {kolor,niepewne}=tlo(e);if(niepewne)continue; // tło z gradientem/obrazem — pomijamy (ręcznie)
    const kontrast=(Math.max(lum(mieszaj(c,kolor)),lum(kolor))+.05)/(Math.min(lum(mieszaj(c,kolor)),lum(kolor))+.05);
    const rozmiar=parseFloat(s.fontSize),gruby=Number(s.fontWeight)>=700;
    const prog=(rozmiar>=24||(rozmiar>=18.66&&gruby))?3:4.5;
    if(kontrast<prog)problemy.push({typ:'kontrast',k:+kontrast.toFixed(2),prog,rozmiar,tekst:tekst.slice(0,40),sel:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):''),kolor:s.color});
   }
   for(const e of document.querySelectorAll('a[href],button,[role="button"]')){
    if(!widoczny(e)||e.closest('details:not([open])'))continue;
    const nazwa=(e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText||[...e.querySelectorAll('img')].map(i=>i.alt).join('')).trim();
    if(!nazwa&&!e.getAttribute('aria-labelledby'))problemy.push({typ:'kontrolka bez nazwy',sel:e.outerHTML.slice(0,100)});
   }
   for(const e of document.querySelectorAll('input:not([type=hidden]),select,textarea')){
    if(e.closest('[hidden]'))continue;
    const ok=e.labels?.length||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title;
    if(!ok)problemy.push({typ:'pole bez etykiety',sel:e.outerHTML.slice(0,100)});
   }
   for(const i of document.querySelectorAll('img'))if(!i.hasAttribute('alt'))problemy.push({typ:'img bez alt',sel:i.outerHTML.slice(0,100)});
   const ids={};for(const e of document.querySelectorAll('[id]'))ids[e.id]=(ids[e.id]||0)+1;
   for(const [id,n] of Object.entries(ids))if(n>1)problemy.push({typ:'duplikat id',id,n});
   if(!document.documentElement.lang)problemy.push({typ:'brak lang'});
   const h1=document.querySelectorAll('h1').length;if(h1!==1)problemy.push({typ:'liczba h1',n:h1});
   return problemy;
  });
  for(const p of r){const klucz=JSON.stringify({...p,k:undefined});(wyniki[klucz]??={...p,strony:new Set()}).strony.add(plik+'@'+szerokosc);}
 }
 await strona.close();
}
await przegladarka.close();
const lista=Object.values(wyniki).map(w=>({...w,strony:[...w.strony].join(' ')}));
console.log(JSON.stringify(lista,null,1));
console.log('Problemów (unikalnych):',lista.length);
