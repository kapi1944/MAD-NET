// Audyt stron w stylu Lighthouse (wydajność, dostępność, dobre praktyki, SEO), bez pobierania pakietów.
// Lokalnie (buduje serwer z dist/): node scripts/audyt-strony.mjs [--json plik.json]
// Opublikowana strona:               node scripts/audyt-strony.mjs https://kapi1944.github.io/MAD-NET/ [--json plik.json]
// Wyniki są przybliżone: metryki i krzywe punktacji jak w Lighthouse 12 (bez Speed Index), testy dostępności własne.
import {spawn} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {uruchomPrzegladarke, wybierzPort, poczekajNaSerwer} from '../tests/srodowisko.mjs';

const argumenty=process.argv.slice(2);
const jsonIdx=argumenty.indexOf('--json');
const plikJson=jsonIdx>=0?argumenty.splice(jsonIdx,2)[1]:null;
const tylko=argumenty.indexOf('--strony');const filtr=tylko>=0?argumenty.splice(tylko,2)[1].split(','):null;
let adres=argumenty[0];
let serwer=null;
if(!adres){
 const port=await wybierzPort('MADNET_AUDYT_PORT');
 serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 await poczekajNaSerwer(serwer);
 adres=`http://127.0.0.1:${port}/`;
}
if(!adres.endsWith('/'))adres+='/';
const STRONY=(filtr||['index.html','cennik.html','uslugi.html','kontakt.html','o-firmie.html','mapa-strony.html','internet.html','monitoring-alarmy.html','sieci-it.html','strony-www-hosting.html','instalacje-tv-sat.html']);

// Profile jak w Lighthouse: telefon (Moto G Power, wolne 4G, CPU ×4) i komputer.
const PROFILE={
 telefon:{viewport:{width:412,height:823},deviceScaleFactor:1.75,isMobile:true,hasTouch:true,cpu:4,siec:{latency:150,downloadThroughput:1.6*1024*1024/8*0.9,uploadThroughput:750*1024/8*0.9},
  krzywe:{FCP:[1800,3000],LCP:[2500,4000],TBT:[200,600],CLS:[0.1,0.25]}},
 komputer:{viewport:{width:1350,height:940},deviceScaleFactor:1,isMobile:false,hasTouch:false,cpu:1,siec:{latency:40,downloadThroughput:10*1024*1024/8,uploadThroughput:10*1024*1024/8},
  krzywe:{FCP:[934,1600],LCP:[1200,2400],TBT:[150,350],CLS:[0.1,0.25]}},
};
const WAGI={FCP:10,LCP:25,TBT:30,CLS:25}; // Speed Index (10) pominięty, wynik renormalizowany.

// Krzywa log-normalna Lighthouse: p10 → 0,9, mediana → 0,5.
const erfc=x=>{const z=Math.abs(x),t=1/(1+z/2);const r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));return x>=0?r:2-r;};
function punkty(wartosc,[p10,mediana]){
 if(wartosc<=0)return 1;
 const INV=0.9061938024368232; // erfc^-1(0.2)
 const mu=Math.log(mediana),sigma=Math.abs(Math.log(p10)-mu)/(Math.SQRT2*INV);
 return Math.max(0,Math.min(1,erfc((Math.log(wartosc)-mu)/(Math.SQRT2*sigma))/2));
}

const przegladarka=await uruchomPrzegladarke();
const wyniki=[];
for(const [nazwaProfilu,profil] of Object.entries(PROFILE)){
 for(const plik of STRONY){
  const kontekst=await przegladarka.newContext({viewport:profil.viewport,deviceScaleFactor:profil.deviceScaleFactor,isMobile:profil.isMobile,hasTouch:profil.hasTouch,serviceWorkers:'block'});
  const strona=await kontekst.newPage();
  const cdp=await kontekst.newCDPSession(strona);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,...profil.siec});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:profil.cpu});
  const bledyKonsoli=[],nieudane=[],zasoby=new Map();
  strona.on('console',m=>{if(m.type()==='error')bledyKonsoli.push(m.text().slice(0,160));});
  strona.on('pageerror',e=>bledyKonsoli.push('JS: '+e.message.slice(0,160)));
  cdp.on('Network.responseReceived',e=>zasoby.set(e.requestId,{url:e.response.url,typ:e.type,status:e.response.status,naglowki:e.response.headers,mime:e.response.mimeType,bajty:0}));
  cdp.on('Network.loadingFinished',e=>{const z=zasoby.get(e.requestId);if(z)z.bajty=e.encodedDataLength;});
  cdp.on('Network.loadingFailed',e=>{if(!e.canceled)nieudane.push(e.errorText);});
  await strona.addInitScript(()=>{
   window.__pomiar={lcp:0,cls:0,dlugie:[],fcp:0};
   new PerformanceObserver(l=>{for(const e of l.getEntries())window.__pomiar.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__pomiar.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
   new PerformanceObserver(l=>{for(const e of l.getEntries())window.__pomiar.dlugie.push([e.startTime,e.duration]);}).observe({type:'longtask',buffered:true});
   new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')window.__pomiar.fcp=e.startTime;}).observe({type:'paint',buffered:true});
  });
  const start=Date.now();
  const odp=await strona.goto(adres+plik,{waitUntil:'load',timeout:120000}).catch(e=>({blad:e.message}));
  await strona.waitForLoadState('networkidle',{timeout:30000}).catch(()=>{});
  await strona.waitForTimeout(1500);
  const czasLadowania=Date.now()-start;
  const pomiar=await strona.evaluate(()=>{
   const p=window.__pomiar;const fcp=p.fcp;
   const tbt=p.dlugie.filter(([s])=>s>=fcp).reduce((a,[,d])=>a+Math.max(0,d-50),0);
   return {FCP:Math.round(fcp),LCP:Math.round(p.lcp||fcp),CLS:+p.cls.toFixed(3),TBT:Math.round(tbt)};
  });
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  // Wydajność: wynik i diagnostyka zasobów.
  let suma=0,wagi=0;const pktMetryk={};
  for(const [m,w] of Object.entries(WAGI)){pktMetryk[m]=punkty(pomiar[m],profil.krzywe[m]);suma+=pktMetryk[m]*w;wagi+=w;}
  const lista=[...zasoby.values()];
  const bajtyRazem=lista.reduce((a,z)=>a+z.bajty,0);
  const lokalny=u=>u.startsWith(adres);
  const bezCache=adres.startsWith('http://127.')?[]:lista.filter(z=>lokalny(z.url)&&!/\.html$|\/$/.test(z.url)&&!/max-age=(\d{5,})/.test(z.naglowki['cache-control']||z.naglowki['Cache-Control']||'')).map(z=>z.url.replace(adres,''));
  const wydajnosc=await strona.evaluate(()=>{
   const blokujace=[...document.querySelectorAll('head link[rel=stylesheet], head script[src]:not([async]):not([defer]):not([type=module])')].map(e=>(e.href||e.src).split('/').slice(-2).join('/'));
   const obrazy=[...document.images].filter(i=>i.complete&&i.naturalWidth&&i.getBoundingClientRect().width>0).map(i=>{const r=i.getBoundingClientRect();return {src:i.currentSrc.split('/').slice(-2).join('/'),nat:i.naturalWidth+'×'+i.naturalHeight,wysw:Math.round(r.width)+'×'+Math.round(r.height),nadmiar:(i.naturalWidth*i.naturalHeight)/Math.max(1,(r.width*devicePixelRatio)*(r.height*devicePixelRatio)),wymiary:i.hasAttribute('width')&&i.hasAttribute('height'),lazy:i.loading==='lazy',ponizej:r.top>innerHeight}});
   const lcpEl=null;
   return {blokujace,zaDuze:obrazy.filter(o=>o.nadmiar>2.5).map(o=>`${o.src} ${o.nat} → ${o.wysw}`),bezWymiarow:obrazy.filter(o=>!o.wymiary).map(o=>o.src),bezLazy:obrazy.filter(o=>o.ponizej&&!o.lazy).map(o=>o.src),dom:document.getElementsByTagName('*').length};
  });
  // Dostępność, dobre praktyki, SEO — zestaw testów zbliżony do Lighthouse.
  const testy=await strona.evaluate(()=>{
   const T={};const dodaj=(kat,id,ok,szczegoly=[])=>{T[kat]??={};T[kat][id]={ok,szczegoly:szczegoly.slice(0,8)};};
   const widoczny=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
   const opis=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
   const nazwaDostepna=e=>{const lb=e.getAttribute('aria-labelledby');if(lb)return lb.split(/\s+/).map(i=>document.getElementById(i)?.textContent||'').join(' ').trim();return (e.getAttribute('aria-label')||e.innerText||e.textContent||[...e.querySelectorAll('img[alt]')].map(i=>i.alt).join(' ')||e.getAttribute('title')||'').trim();};
   // Dostępność
   const kontrolki=[...document.querySelectorAll('a[href],button,[role=button],[role=link],[role=tab],[role=menuitem]')].filter(widoczny);
   dodaj('dostepnosc','nazwy-przyciskow-i-linkow',!kontrolki.some(e=>!nazwaDostepna(e)),kontrolki.filter(e=>!nazwaDostepna(e)).map(opis));
   const pola=[...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter(e=>!e.closest('[hidden]')&&!e.closest('[aria-hidden=true]'));
   const bezEtykiety=pola.filter(e=>!(e.labels?.length||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title));
   dodaj('dostepnosc','etykiety-pol',!bezEtykiety.length,bezEtykiety.map(opis));
   const imgBezAlt=[...document.images].filter(i=>!i.hasAttribute('alt')&&i.getAttribute('role')!=='presentation');
   dodaj('dostepnosc','alt-obrazow',!imgBezAlt.length,imgBezAlt.map(i=>i.src.split('/').pop()));
   dodaj('dostepnosc','lang-html',!!document.documentElement.lang);
   dodaj('dostepnosc','tytul-dokumentu',!!document.title.trim());
   const ids={};for(const e of document.querySelectorAll('[id]'))ids[e.id]=(ids[e.id]||0)+1;
   const powt=Object.entries(ids).filter(([,n])=>n>1).map(([i])=>i);
   dodaj('dostepnosc','unikalne-id',!powt.length,powt);
   const ukryteFokus=[...document.querySelectorAll('[aria-hidden=true]')].flatMap(e=>[...e.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]).filter(e=>!e.disabled&&e.tabIndex>=0&&!e.closest('[inert]'));
   dodaj('dostepnosc','aria-hidden-bez-fokusu',!ukryteFokus.length,ukryteFokus.map(opis));
   const tabDodatni=[...document.querySelectorAll('[tabindex]')].filter(e=>e.tabIndex>0);
   dodaj('dostepnosc','tabindex-niedodatni',!tabDodatni.length,tabDodatni.map(opis));
   const naglowki=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(widoczny).map(h=>+h.tagName[1]);
   const skoki=[];for(let i=1;i<naglowki.length;i++)if(naglowki[i]-naglowki[i-1]>1)skoki.push(`h${naglowki[i-1]}→h${naglowki[i]}`);
   dodaj('dostepnosc','kolejnosc-naglowkow',!skoki.length,skoki);
   dodaj('dostepnosc','jeden-main',document.querySelectorAll('main').length===1);
   const vp=document.querySelector('meta[name=viewport]')?.content||'';
   dodaj('dostepnosc','powiekszanie-dozwolone',!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vp));
   const rolePoprawne=['alert','application','article','banner','button','cell','checkbox','columnheader','combobox','complementary','contentinfo','definition','dialog','directory','document','feed','figure','form','grid','gridcell','group','heading','img','link','list','listbox','listitem','log','main','marquee','math','menu','menubar','menuitem','menuitemcheckbox','menuitemradio','navigation','none','note','option','presentation','progressbar','radio','radiogroup','region','row','rowgroup','rowheader','scrollbar','search','searchbox','separator','slider','spinbutton','status','switch','tab','table','tablist','tabpanel','term','textbox','timer','toolbar','tooltip','tree','treegrid','treeitem','meter','paragraph','image','generic','code','strong','emphasis','insertion','deletion','subscript','superscript','time','caption','blockquote'];
   const zleRole=[...document.querySelectorAll('[role]')].filter(e=>!e.getAttribute('role').split(/\s+/).every(r=>rolePoprawne.includes(r)));
   dodaj('dostepnosc','poprawne-role-aria',!zleRole.length,zleRole.map(e=>opis(e)+' role='+e.getAttribute('role')));
   const zleOdwolania=[...document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls]')].filter(e=>['aria-labelledby','aria-describedby','aria-controls'].some(a=>e.getAttribute(a)?.split(/\s+/).some(i=>i&&!document.getElementById(i))));
   dodaj('dostepnosc','odwolania-aria-istnieja',!zleOdwolania.length,zleOdwolania.map(opis));
   const listy=[...document.querySelectorAll('ul,ol')].filter(l=>!l.getAttribute('role')&&[...l.children].some(c=>!['LI','SCRIPT','TEMPLATE'].includes(c.tagName)));
   dodaj('dostepnosc','struktura-list',!listy.length,listy.map(opis));
   const prostokaty=kontrolki.map(e=>e.getBoundingClientRect());
   const male=kontrolki.filter((e,i)=>{if(e.closest('p')&&getComputedStyle(e).display==='inline')return false;const r=prostokaty[i];if(r.width>=24&&r.height>=24)return false;
    const cx=r.x+r.width/2,cy=r.y+r.height/2;
    return prostokaty.some((o,j)=>{if(j===i||e.contains(kontrolki[j])||kontrolki[j].contains(e))return false;const dx=Math.max(o.x-cx,0,cx-(o.x+o.width)),dy=Math.max(o.y-cy,0,cy-(o.y+o.height));return Math.hypot(dx,dy)<12;});});
   dodaj('dostepnosc','rozmiar-celu-24px',!male.length,male.map(e=>{const r=e.getBoundingClientRect();return opis(e)+` ${Math.round(r.width)}×${Math.round(r.height)}`;}));
   const linkiTylkoKolorem=[...document.querySelectorAll('main p a[href], main li a[href]')].filter(a=>{if(!widoczny(a))return false;const s=getComputedStyle(a);return getComputedStyle(a).display==='inline'&&!s.textDecorationLine.includes('underline')&&s.fontWeight===getComputedStyle(a.parentElement).fontWeight&&s.color!==getComputedStyle(a.parentElement).color&&a.parentElement.innerText.trim().length>a.innerText.trim().length+5;});
   dodaj('dostepnosc','linki-w-tekscie-nie-tylko-kolorem',!linkiTylkoKolorem.length,linkiTylkoKolorem.map(e=>opis(e)+' „'+e.innerText.slice(0,30)+'”'));
   // Dobre praktyki
   dodaj('praktyki','doctype',document.doctype?.name==='html');
   dodaj('praktyki','charset',!!document.querySelector('meta[charset]'));
   const znieksztalcone=[...document.images].filter(i=>{if(!i.complete||!i.naturalWidth||!widoczny(i))return false;const s=getComputedStyle(i);if(s.objectFit==='cover'||s.objectFit==='contain')return false;const r=i.getBoundingClientRect();return Math.abs(r.width/r.height-i.naturalWidth/i.naturalHeight)/(i.naturalWidth/i.naturalHeight)>0.05;});
   dodaj('praktyki','proporcje-obrazow',!znieksztalcone.length,znieksztalcone.map(i=>i.src.split('/').pop()));
   const httpZasoby=[...document.querySelectorAll('[src],[href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(u=>/^http:\/\//.test(u)&&!u.startsWith(location.origin));
   dodaj('praktyki','bez-zasobow-http',!httpZasoby.length,httpZasoby);
   const zewn=[...document.querySelectorAll('a[target=_blank]')].filter(a=>!/noopener|noreferrer/.test(a.rel));
   dodaj('praktyki','target-blank-noopener',!zewn.length,zewn.map(a=>a.href));
   // SEO
   const desc=document.querySelector('meta[name=description]')?.content?.trim()||'';
   dodaj('seo','meta-description',desc.length>=50,[desc.length+' znaków']);
   dodaj('seo','title',document.title.trim().length>=10&&document.title.length<=70,[document.title.length+' znaków']);
   dodaj('seo','viewport',/width=device-width/.test(vp));
   const robots=document.querySelector('meta[name=robots]')?.content||'';
   dodaj('seo','indeksowanie-dozwolone',!/noindex/.test(robots),robots?[robots]:[]);
   const canon=document.querySelector('link[rel=canonical]')?.href||'';
   dodaj('seo','canonical',!!canon,[canon]);
   const ogolne=/^(kliknij|kliknij tutaj|tutaj|więcej|czytaj więcej|link|zobacz|start|dalej|here|more)$/i;
   const slabeLinki=[...document.querySelectorAll('a[href]')].filter(a=>widoczny(a)&&ogolne.test(a.innerText.trim()));
   dodaj('seo','opisowe-linki',!slabeLinki.length,slabeLinki.map(a=>a.innerText.trim()));
   const niewidoczneLinki=[...document.querySelectorAll('a')].filter(a=>{const h=a.getAttribute('href');return h!==null&&(h===''||/^javascript:/i.test(h));});
   dodaj('seo','linki-indeksowalne',!niewidoczneLinki.length,niewidoczneLinki.map(opis));
   let tekstLacznie=0,tekstMaly=0;const maleTeksty=[];
   const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   while(w.nextNode()){const n=w.currentNode;const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(!e||!widoczny(e)||e.closest('svg'))continue;const fs=parseFloat(getComputedStyle(e).fontSize);tekstLacznie+=t.length;if(fs<12){tekstMaly+=t.length;if(maleTeksty.length<6)maleTeksty.push(`${fs}px „${t.slice(0,24)}”`);}}
   dodaj('seo','czytelne-czcionki',tekstLacznie===0||tekstMaly/tekstLacznie<0.4,[`${tekstLacznie?Math.round(100*tekstMaly/tekstLacznie):0}% tekstu <12px`,...maleTeksty]);
   const ld=[...document.querySelectorAll('script[type="application/ld+json"]')];let ldOk=true;for(const s of ld){try{JSON.parse(s.textContent);}catch{ldOk=false;}}
   dodaj('seo','dane-strukturalne-poprawne',ldOk,[ld.length+' bloków']);
   dodaj('seo','hreflang-lub-lang',!!document.documentElement.lang);
   return T;
  });
  // Kontrast tekstu, także na gradientach i zdjęciach: próbkowanie pikseli tła pod tekstem.
  const kandydaci=await strona.evaluate(()=>{
   const rgb=t=>{const m=t.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return [p[0],p[1],p[2],p.length>3?p[3]:1];};
   const out=[];let n=0;const widziane=new Set();
   for(const e of document.querySelectorAll('body *')){
    if(e.closest('svg,[aria-hidden="true"],script,style,noscript,canvas,[hidden],[inert]'))continue;
    const zamkniete=e.closest('details:not([open])');if(zamkniete&&!e.closest('summary'))continue; // treść zwiniętej odpowiedzi
    if(e.closest('button:disabled,[aria-disabled="true"],input:disabled'))continue; // WCAG 1.4.3: nieaktywne kontrolki wyłączone
    const tekst=[...e.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim();
    if(!tekst)continue;
    const r=e.getBoundingClientRect();const s=getComputedStyle(e);
    if(r.width<2||r.height<2||s.visibility==='hidden'||s.display==='none')continue;
    let op=1;for(let x=e;x;x=x.parentElement)op*=Number(getComputedStyle(x).opacity);
    if(op<0.2)continue;
    const c=rgb(s.color);if(!c)continue;
    const klucz=e.tagName+'|'+(typeof e.className==='string'?e.className:'')+'|'+s.color+'|'+tekst.slice(0,12);
    if(widziane.has(klucz))continue;widziane.add(klucz);
    e.setAttribute('data-audyt-k',String(n));
    out.push({n:n++,tekst:tekst.slice(0,40),kolor:c,op,rozmiar:parseFloat(s.fontSize),gruby:Number(s.fontWeight)>=700,sel:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''),cieniowany:s.textShadow!=='none'||/text/.test(s.backgroundClip+s.webkitBackgroundClip)});
   }
   return out;
  });
  const { PNG } = await import('./png-mini.mjs');
  const kontrastBledy=[],kontrastCien=[];
  // Kontrast oceniamy w stanie końcowym: ograniczony ruch (bez animacji wejścia), bez przejść.
  await strona.emulateMedia({reducedMotion:'reduce'});
  await strona.addStyleTag({content:'*,*::before,*::after{transition:none!important;caret-color:transparent!important}'});
  await strona.waitForTimeout(400);
  for(const k of kandydaci){
   const el=strona.locator(`[data-audyt-k="${k.n}"]`);
   const box=await el.boundingBox().catch(()=>null);
   if(!box||box.width<2||box.height<2)continue;
   await el.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})).catch(()=>{});await strona.waitForTimeout(60);
   // Prostokąty samych linii tekstu (Range po bezpośrednich węzłach tekstowych): bez obramowań i tekstu rodzica w tej samej linii.
   const prost=await el.evaluate(e=>{const o=[];for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>=2&&q.height>=2)o.push({x:q.left,y:q.top,width:q.width,height:q.height});}return o;}).catch(()=>[]);
   const vp=strona.viewportSize();
   const klipy=prost.filter(b=>b.y>=0&&b.x>=0&&b.y+b.height<=vp.height+1).map(b=>({x:Math.max(0,b.x),y:Math.max(0,b.y),width:Math.min(b.width,vp.width-Math.max(0,b.x)),height:Math.min(b.height,vp.height-Math.max(0,b.y))})).filter(c=>c.width>=2&&c.height>=2); // poza ekranem (np. ukryty link „Przejdź do treści”) odpada
   if(!klipy.length)continue;
   await el.evaluate(e=>{e.dataset.audytKolor=e.style.color;e.dataset.audytCien=e.style.textShadow;e.style.setProperty('color','transparent','important');e.style.setProperty('text-shadow','none','important');e.style.setProperty('-webkit-text-fill-color','transparent','important');e.dataset.audytDek=e.style.textDecorationColor;e.style.setProperty('text-decoration-color','transparent','important');let op=1;for(let x=e;x;x=x.parentElement)op*=Number(getComputedStyle(x).opacity);return op;}).then(op=>{k.op=op;});
   const lumy=[];
   for(const clip of klipy){const zrzut=await strona.screenshot({clip,animations:'disabled',caret:'hide',scale:'css'}).catch(()=>null);if(!zrzut)continue;const piksele=PNG.dekoduj(zrzut);for(let i=0;i<piksele.dane.length;i+=4*3)lumy.push([piksele.dane[i],piksele.dane[i+1],piksele.dane[i+2]]);}
   await el.evaluate(e=>{e.style.color=e.dataset.audytKolor;e.style.textShadow=e.dataset.audytCien;e.style.removeProperty('-webkit-text-fill-color');e.style.textDecorationColor=e.dataset.audytDek;});
   const lum=([r,g,b])=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
   if(!lumy.length)continue;
   const posort=lumy.map(lum).sort((a,b)=>a-b);
   const pct=p=>posort[Math.min(posort.length-1,Math.floor(p*posort.length))];
   const [r,g,bb,a]=k.kolor;const alfa=a*Math.min(1,k.op);
   // Kolor tekstu nałożony na najjaśniejsze i najciemniejsze tło (5./95. centyl), liczymy gorszy przypadek.
   const kontrast=(tlo)=>{const L=lum([r*alfa+0,g*alfa,bb*alfa].map((c,i)=>c));const lt=alfa>=1?lum([r,g,bb]):null;const tekstL=lt??L;const hi=Math.max(tekstL,tlo),lo=Math.min(tekstL,tlo);return (hi+.05)/(lo+.05);};
   const tekstL=lum([r,g,bb]);
   const wyniki2=[pct(0.05),pct(0.95)].map(t=>{const L=alfa>=1?tekstL:tekstL*alfa+t*(1-alfa);const hi=Math.max(L,t),lo=Math.min(L,t);return (hi+.05)/(lo+.05);});
   const k2=Math.min(...wyniki2);
   const prog=(k.rozmiar>=24||(k.rozmiar>=18.66&&k.gruby))?3:4.5;
   if(k2<prog-0.05)(k.cieniowany?kontrastCien:kontrastBledy).push(`${k.sel} „${k.tekst}” ${k2.toFixed(2)}<${prog}${k.cieniowany?' (ma cień)':''}`);
  }
  testy.dostepnosc['kontrast-tekstu']={ok:!kontrastBledy.length,szczegoly:kontrastBledy.slice(0,12),liczba:kontrastBledy.length};
  testy.ostrzezenia={'kontrast-tekst-z-cieniem':{ok:!kontrastCien.length,szczegoly:kontrastCien.slice(0,8)}};
  testy.praktyki['brak-bledow-konsoli']={ok:!bledyKonsoli.length,szczegoly:bledyKonsoli.slice(0,6)};
  testy.praktyki['brak-nieudanych-zadan']={ok:!nieudane.length,szczegoly:nieudane.slice(0,6)};
  if(!adres.startsWith('http://127.'))testy.praktyki['https']={ok:adres.startsWith('https://'),szczegoly:[]};
  testy.seo['status-http-200']={ok:odp?.status?.()===200,szczegoly:[String(odp?.status?.()??odp?.blad)]};
  // Wagi zbliżone do Lighthouse: kontrast i nazwy ważą więcej.
  const WAGI_TESTOW={'kontrast-tekstu':7,'nazwy-przyciskow-i-linkow':10,'etykiety-pol':7,'alt-obrazow':10,'lang-html':7,'tytul-dokumentu':7,'powiekszanie-dozwolone':10,'aria-hidden-bez-fokusu':7,'poprawne-role-aria':7,'odwolania-aria-istnieja':7,'rozmiar-celu-24px':7,'meta-description':1,'title':1,'viewport':1,'indeksowanie-dozwolone':1,canonical:1,'status-http-200':1};
  const wynikKat=kat=>{let s=0,w=0;for(const [id,t] of Object.entries(testy[kat])){const wg=WAGI_TESTOW[id]??3;w+=wg;if(t.ok)s+=wg;}return Math.round(100*s/w);};
  wyniki.push({profil:nazwaProfilu,strona:plik,wydajnosc:Math.round(100*suma/wagi),dostepnosc:wynikKat('dostepnosc'),praktyki:wynikKat('praktyki'),seo:wynikKat('seo'),
   metryki:pomiar,punktyMetryk:Object.fromEntries(Object.entries(pktMetryk).map(([k,v])=>[k,Math.round(v*100)])),zadania:lista.length,kB:Math.round(bajtyRazem/1024),czasLadowania,bezCache:bezCache.slice(0,10),...wydajnosc,testy});
  process.stderr.write(`${nazwaProfilu} ${plik}: W${wyniki.at(-1).wydajnosc} D${wyniki.at(-1).dostepnosc} P${wyniki.at(-1).praktyki} S${wyniki.at(-1).seo}\n`);
  await kontekst.close();
 }
}
await przegladarka.close();
serwer?.kill();
if(plikJson)await writeFile(plikJson,JSON.stringify({adres,data:new Date().toISOString(),wyniki},null,1));
const tabela=wyniki.map(w=>`${w.profil.padEnd(8)} ${w.strona.padEnd(24)} W ${String(w.wydajnosc).padStart(3)}  D ${String(w.dostepnosc).padStart(3)}  P ${String(w.praktyki).padStart(3)}  S ${String(w.seo).padStart(3)}  FCP ${w.metryki.FCP} LCP ${w.metryki.LCP} TBT ${w.metryki.TBT} CLS ${w.metryki.CLS} ${w.kB}kB`);
console.log(tabela.join('\n'));
const niezdane={};for(const w of wyniki)for(const kat of ['dostepnosc','praktyki','seo','ostrzezenia'])for(const [id,t] of Object.entries(w.testy[kat]))if(!t.ok)(niezdane[`${kat}/${id}`]??=[]).push(`${w.strona}@${w.profil}: ${t.szczegoly.join('; ')}`);
for(const [k,v] of Object.entries(niezdane)){console.log('\n✗ '+k);for(const l of v.slice(0,30))console.log('   '+l);}
