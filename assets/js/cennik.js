
'use strict';
// Przepisano z oficjalnego cennika mad-net.pl/cennik.php, odczyt 29.10.2026.
// Wartości miesięczne: 24 m-ce, 12 m-cy, czas nieokreślony = telefonicznie.
const PLAN_DATA = Object.freeze({
 AIR:[
  {id:'AIR-10M',down:10,up:2,monthly24:54,monthly12:59},
  {id:'AIR-20M',down:20,up:2,monthly24:64,monthly12:69},
  {id:'AIR-40M',down:40,up:5,monthly24:74,monthly12:79},
  {id:'AIR-60M',down:60,up:5,monthly24:84,monthly12:89},
  {id:'AIR-80M',down:80,up:10,monthly24:94,monthly12:99}
 ],
 LAN:[
  {id:'LAN-10M',down:10,up:2,monthly24:49,monthly12:54},
  {id:'LAN-20M',down:20,up:2,monthly24:59,monthly12:64},
  {id:'LAN-40M',down:40,up:5,monthly24:64,monthly12:69},
  {id:'LAN-60M',down:60,up:5,monthly24:69,monthly12:74},
  {id:'LAN-80M',down:80,up:10,monthly24:74,monthly12:79}
 ],
 FIBER:[
  {id:'FIBER-50M',down:50,up:20,monthly24:45,monthly12:null},
  {id:'FIBER-100M',down:100,up:40,monthly24:55,monthly12:null},
  {id:'FIBER-300M',down:300,up:80,monthly24:65,monthly12:null}
 ]
});
const FEES=[
 ['Aktywacja usługi','od 10 zł','jednorazowo'],
 ['Zwiększenie pakietu','0 zł','jednorazowo'],
 ['Zmniejszenie pakietu','40 zł','jednorazowo'],
 ['Stały zewnętrzny adres IP','10 zł','m-c'],
 ['Konfiguracja routera klienta','30 zł','jednorazowo'],
 ['Przeniesienie przyłącza','40 zł','jednorazowo'],
 ['Cesja umowy','60 zł','jednorazowo'],
 ['Nieuzasadnione wezwanie serwisanta','30 zł','jednorazowo'],
 ['Uszkodzenie lub nie zwrócenie sprzętu operatora','300 zł','jednorazowo'],
 ['Uszkodzenie lub nie zwrócenie zasilacza','30 zł','jednorazowo'],
 ['Zwiększenie prędkości wysyłania do 5 Mbit/s','16 zł','m-c'],
 ['Zwiększenie prędkości wysyłania do 10 Mbit/s','26 zł','m-c']
];
const TITLES={AIR:'Bezprzewodowy / AIR',LAN:'Kablowy / LAN',FIBER:'Światłowód / FIBER'};
// 3.4: etykiety „dla kogo”. Pakiet może mieć własne pole dlaKogo; bez niego przypisanie TYMCZASOWE
// (do akceptacji właściciela, STYL_TEKSTOW.md §11): najniższy „Na start”, najwyższy „Dla wymagających”,
// pośrednie — niższa połowa „Dla rodziny”, wyższa „Praca i nauka zdalna”. Działa dla dowolnej liczby pakietów (3.6).
const ETYKIETY_DLA_KOGO=Object.freeze({najnizszy:'Na start',najwyzszy:'Dla wymagających',posrednie:Object.freeze(['Dla rodziny','Praca i nauka zdalna'])});
function etykietaDlaKogo(technologia,pakiet){
 if(pakiet.dlaKogo)return pakiet.dlaKogo;
 const lista=PLAN_DATA[technologia]||[],numer=lista.indexOf(pakiet);
 if(numer<=0)return ETYKIETY_DLA_KOGO.najnizszy;
 if(numer===lista.length-1)return ETYKIETY_DLA_KOGO.najwyzszy;
 const posrednie=lista.length-2,pozycja=numer-1;
 return ETYKIETY_DLA_KOGO.posrednie[pozycja<posrednie/2?0:1];
}
const odmiana=(liczba,jeden,dwa,piec)=>liczba===1?jeden:[2,3,4].includes(liczba%10)&&![12,13,14].includes(liczba%100)?dwa:piec;
const liczbaPakietow=liczba=>liczba+' '+odmiana(liczba,'pakiet','pakiety','pakietów');
// R7/T.6: jedyna podpowiedź przy urządzeniu, zależna od sposobu obsługi (mysz / dotyk).
const wskaznikPrecyzyjny=window.matchMedia('(hover:hover) and (pointer:fine)');
const podpowiedzPortu=()=>wskaznikPrecyzyjny.matches?'Wskaż port':'Dotknij portu';
let technology='FIBER';let term='24';let animations=true;
// 1.5: przełącznik „Animacje” w stopce strony (nie w nagłówku). Tworzony tutaj, bo stopka jest wspólna dla 9 stron.
(()=>{
 if(document.getElementById('animation-toggle'))return;
 const pas=document.createElement('div');pas.className='stopka-animacje';
 pas.innerHTML='<button type="button" id="animation-toggle" class="przelacznik-animacji" role="switch" aria-checked="true" aria-label="Animacje urządzeń, połączeń i tła PCB"><span>Animacje</span><span class="suwak-animacji" aria-hidden="true"></span></button>';
 (document.querySelector('.wspolna-stopka')||document.querySelector('main')||document.body).append(pas);
})();
try {
 animations=localStorage.getItem('madnet-animacje')!=='wyłączone';
} catch {
 // Przełącznik działa także bez dostępu do pamięci przeglądarki.
}
document.getElementById('animation-toggle').setAttribute('aria-checked',String(animations));
const plansRoot=document.getElementById('plans');
const buttonsTech=[...document.querySelectorAll('[data-technology]')];
const buttonsTerm=[...document.querySelectorAll('[data-term]')];
const escapeText=(s)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const BLINK_POINTS=Object.freeze([[10,0.2],[50,1],[100,3],[300,6]]);
function blinkHz(mbps){
 if(mbps<=BLINK_POINTS[0][0])return BLINK_POINTS[0][1];
 for(let i=1;i<BLINK_POINTS.length;i++){
  const [upperSpeed,upperHz]=BLINK_POINTS[i];
  const [lowerSpeed,lowerHz]=BLINK_POINTS[i-1];
  if(mbps<=upperSpeed){
   return lowerHz+(mbps-lowerSpeed)/(upperSpeed-lowerSpeed)*(upperHz-lowerHz);
  }
 }
 return BLINK_POINTS[BLINK_POINTS.length-1][1];
}
const emailLink=(id)=>'mailto:biuro@mad-net.pl?subject='+encodeURIComponent('Zapytanie o internet '+id)+'&body='+encodeURIComponent('Dzień dobry,\nProszę o informację o dostępności pakietu '+id+' pod moim adresem:\n\nMiejscowość:\nUlica i numer:\nTelefon kontaktowy:\n');
// V7: Centralne urządzenie jest diagramem ofert, nie specyfikacją sprzętu.
const logoSrc=document.querySelector('.brand img').src;
const centralRoot=document.getElementById('central-device');
const zone=document.getElementById('connection-zone');
const layer=document.getElementById('link-layer');
const hoverPath=document.getElementById('link-hover');
const activePath=document.getElementById('link-active');
const cableUnderlay=document.getElementById('link-casing');
const konektorRuchomyFiber=document.createElementNS('http://www.w3.org/2000/svg','g');
konektorRuchomyFiber.setAttribute('id','konektor-ruchomy-fiber');
konektorRuchomyFiber.setAttribute('class','konektor-ruchomy-fiber');
konektorRuchomyFiber.setAttribute('visibility','hidden');
const modelKonektoraFiber=document.createElementNS('http://www.w3.org/2000/svg','use');
for(const [nazwa,wartosc] of Object.entries({href:'#sc-apc-konektor',x:-11,y:-51.333,width:22,height:51.333}))modelKonektoraFiber.setAttribute(nazwa,wartosc);
konektorRuchomyFiber.append(modelKonektoraFiber);layer.append(konektorRuchomyFiber);
const grafikaLan=document.createElementNS(layer.namespaceURI,'g');
grafikaLan.innerHTML=`<defs>
 <linearGradient id="rj-obudowa" x2="1" y2="0">
  <stop stop-color="#313738" stop-opacity=".95"/><stop offset=".22" stop-color="#818582" stop-opacity=".84"/>
  <stop offset=".58" stop-color="#555b59" stop-opacity=".78"/><stop offset="1" stop-color="#282d2e" stop-opacity=".96"/>
 </linearGradient>
 <symbol id="rj-wtyk" viewBox="0 0 24 20">
  <polygon points="3,1 21,1 23,3 23,13 19,16 5,16 1,13 1,3" fill="url(#rj-obudowa)" stroke="#969994" stroke-width=".8"/>
  <rect x="4" y="2" width="16" height="7" rx="1" fill="#292c2a" fill-opacity=".72"/>
  ${Array.from({length:8},(_,numer)=>`<rect x="${4.7+numer*1.9}" y="2" width="1.05" height="5.7" rx=".2" fill="#dfb965"/>`).join('')}
  <polyline points="2.6,8 2.6,3.7 4,2.4 19.8,2.4" fill="none" stroke="#f2f1e7" stroke-opacity=".46" stroke-width=".75"/>
  <polygon points="8,8 16,8 17,11 15.5,15 8.5,15 7,11" fill="#a5aaa4" fill-opacity=".64" stroke="#c5c7bb" stroke-opacity=".6" stroke-width=".6"/>
  <rect x="9" y="9" width="6" height="1" fill="#c3c6be" opacity=".64"/>
  <rect x="7" y="14" width="10" height="3.3" rx=".9" fill="#444644" stroke="#777a73" stroke-width=".7"/>
  <rect class="rj-plug-grip" x="8.5" y="16.3" width="7" height="3.7" rx=".7" fill="#282b2b"/>
  <rect x="9" y="17.2" width="6" height=".7" fill="#777a74"/>
  <rect x="9.5" y="18.8" width="5" height="1.2" fill="#aa293c"/>
 </symbol>
 </defs><g id="rj-wtyk-ruchomy" visibility="hidden"><use href="#rj-wtyk"/></g>`;
layer.append(grafikaLan);
const ruchomyWtykLan=grafikaLan.querySelector('#rj-wtyk-ruchomy');
const modelWtykuLan=ruchomyWtykLan.querySelector('use');
const skalaWtykuNaTrasieLan=.76;
const drogaWsuwaniaLan=13;
let polaczenieLan=null;
const waveIcon=`<svg viewBox="0 0 64 48" aria-hidden="true"><path class="wifi-arc wifi-arc--middle" d="M18 26 Q32 12 46 26"/><path class="wifi-arc wifi-arc--large" d="M9 18 Q32 -2 55 18"/><path class="wifi-arc wifi-arc--small" d="M25 34 Q32 27 39 34"/><circle cx="32" cy="42" r="3"/></svg>`;
// W AIR nie pokazujemy wielkiego znaku nad urządzeniem. Każdy kanał/kafelek ma własne animowane łuki Wi-Fi.
const stanyLink=new Map();
function diodyPortu(){return '<span class="port-leds" aria-hidden="true"><i></i><i></i></span>';}
function odswiezDiody(){
 document.querySelectorAll('[data-port-plan-id],.plan,.grafika-hybrydowa [data-led-pakiet]').forEach(element=>{
 const id=element.dataset.portPlanId||element.dataset.planId||element.dataset.ledPakiet;
 element.dataset.link=stanyLink.get(id)?'connected':'disconnected';
 });
}
let selectedPlanId=null;
let hoveredPlanId=null;
let linkPending=false;
let framePending=false;
let activationSequence=0;
const animationEnabled=()=>animations&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tempo wizualizacji Wi-Fi jest symboliczne: 10 Mbit/s ≈ 2.4 s, 80 Mbit/s ≈ 0.74 s.
// Łuki (mały -> średni -> duży) przyspieszają wraz z pakietem, zamiast diod ACT.
const radioPeriod=(speed)=>Math.round(Math.max(700,2400/(1+Math.max(0,speed-10)*.032)));
const portName=()=>technology==='FIBER'?'SC/APC SIMPLEX':technology==='LAN'?'RJ-45':'KANAŁ RADIOWY';
function socketHtml(kind,interaktywny=true){
 if(kind==='LAN')return `<span class="jack-rj" aria-hidden="true">${diodyPortu()}<span class="rj-mouth"></span>${interaktywny?'<svg class="rj-plug" viewBox="0 0 24 20"><use href="#rj-wtyk" width="24" height="20"/></svg>':''}</span>`;
 if(kind==='FIBER')return interaktywny?adapterFiber():adapterTabeliFiber();
 return `<span class="air-virtual" aria-hidden="true">${waveIcon}</span>`;
}
function makeCentralPort(p,i){
 const hz=blinkHz(p.down)*1.5;
 const interval=Math.round(1000/hz);
 const caption=technology==='AIR'?'Wirtualny kanał':'Port '+(i+1);
 const accessibleName=`${caption} ${i+1}, ${p.down} Mbit/s, wybierz pakiet ${p.id}`;
 const indicators=technology==='AIR'?'<span class="signal-tag" aria-hidden="true">RF / TX</span>':'';
 return `<button class="speed-port speed-port--${technology}" type="button" data-port-plan-id="${escapeText(p.id)}" data-speed="${p.down}" style="--pulse-ms:${interval}ms;--wifi-period:${radioPeriod(p.down)}ms" title="${escapeText(accessibleName)}" aria-label="${escapeText(accessibleName)}" aria-pressed="false">
   ${indicators}
   ${socketHtml(technology)}
   <span class="speed-label">${p.down}<small>Mb/s</small></span>
  </button>`;
}
function makeCentralDevice(plans){
 const descriptor=technology==='LAN'?'PORTY ETHERNET / RJ-45':technology==='FIBER'?'ADAPTERY SC/APC SIMPLEX': plans.length+' '+odmiana(plans.length,'WIRTUALNY KANAŁ','WIRTUALNE KANAŁY','WIRTUALNYCH KANAŁÓW')+' · BEZ GNIAZD';

 return `<div class="central-unit" style="--wifi-period:${radioPeriod(plans[0].down)}ms"><div class="device-shell" data-technology="${technology}">
  <div class="device-top"><img src="${logoSrc}" class="device-logo" alt="Logo Mad-Net"><div class="device-title">MAD-NET · SWITCH <strong>${technology} / ${String(plans.length).padStart(2,'0')} ${technology==='AIR'?'CH':'PORT'}</strong></div></div>
  <div class="device-mid"><div class="device-power"><i class="power-light" aria-hidden="true"></i><span>PWR</span></div><div class="device-ports" role="group" aria-label="Wybierz prędkość internetu">${plans.map(makeCentralPort).join('')}</div></div>
  <div class="device-foot"><span>${descriptor}</span><span>LINK / ACT · DEMO</span></div>
  </div><div class="device-hint">${plans.length} ${technology==='AIR'?odmiana(plans.length,'kanał','kanały','kanałów'):odmiana(plans.length,'port','porty','portów')} do wyboru • JEDNO URZĄDZENIE</div></div>`;
}
function makePlan(p){
 const hz=blinkHz(p.down)*1.5;
 const interval=Math.round(1000/hz);
 // Oba okresy umowy obok siebie. FIBER nie ma opublikowanej ceny rocznej.
 const phone=term==='none';
 const cenaWybranegoOkresu=term==='12'?p.monthly12:p.monthly24;
 const cenaRoczna=p.monthly12==null
  ?'<span class="price-placeholder">Na zapytanie</span>'
  :`<strong>${p.monthly12}</strong><span>zł / mies.</span>`;
 const priceHtml=phone?'<strong class="individual-label">Wycena indywidualna</strong>':`
  <div class="price-comparison" role="group" aria-label="Abonament miesięczny: 24 miesiące ${p.monthly24} zł; 12 miesięcy ${p.monthly12==null?'cena na zapytanie':p.monthly12+' zł'}">
   <div class="price-variant price-variant--24${term==='24'?' is-current':''}">
    <div class="price-line"><strong>${p.monthly24}</strong><span>zł / mies.</span></div>
    <span class="price-contract">${term==='24'?'umowa 24 miesiące':'24 miesiące:'}</span>
   </div>
   <div class="price-variant price-variant--12${term==='12'?' is-current':''}${p.monthly12==null?' price-variant--unavailable':''}">
    <div class="price-line">${cenaRoczna}</div>
    <span class="price-contract">${term==='12'?'umowa 12 miesięcy':'12 miesięcy:'}</span>
   </div>
  </div>`;
 const termText=phone?'bez okresu umowy':'';
 const selected=p.id===selectedPlanId;
 return `<article class="plan${selected?' is-selected':''}" data-plan-id="${escapeText(p.id)}" data-technology="${technology}" data-speed="${p.down}" data-port-count="1" data-blink-hz="${hz.toFixed(2)}" data-blink-ms="${interval}" aria-label="Pakiet ${escapeText(p.id)}: pobieranie ${p.down}, wysyłanie ${p.up} Mbit/s" style="--pulse-ms:${interval}ms;--wifi-period:${radioPeriod(p.down)}ms">
 <button class="plan-hit" type="button" data-select-plan="${escapeText(p.id)}" aria-pressed="${selected}" aria-label="Wybierz ${escapeText(p.id)}: ${p.down} Mbit/s, ${phone?'wycena indywidualna':cenaWybranegoOkresu+' zł miesięcznie'}"></button>
 <div class="card-terminal"><div class="mini-interface mini-interface--${technology}" data-card-port="${escapeText(p.id)}">${socketHtml(technology,true)}</div></div>
 <div class="plan-body"><div class="plan-name"><span class="plan-dla-kogo">${escapeText(etykietaDlaKogo(technology,p))}</span></div>
 <div class="plan-speed"><span class="nazwa-technologii">${technology}</span>-${p.down}</div>
 <div class="specs"><div class="spec"><b class="predkosc-pobierania"><span aria-hidden="true">↓</span> <strong>${p.down}</strong> <small>Mbit/s</small></b><span>POBIERANIE</span></div><div class="spec"><b class="predkosc-wysylania"><span aria-hidden="true">↑</span> <strong>${p.up}</strong> Mbit/s</b><span>WYSYŁANIE</span></div></div></div>
 <div class="plan-bottom"><div class="price${phone?'':' price--dual'}">${priceHtml}</div>${phone?`<div class="termline">${termText}</div>`:''}<a class="ask" href="${emailLink(p.id)}">Zapytaj o dostępność</a></div>
 </article>`;
}
// MAD-NET V17 — dwa dopuszczalne wejścia na górnej krawędzi każdego kafelka.
// Routing wspólny dla przewodów LAN/FIBER i strumienia punktów AIR.
// Wnętrze nie-docelowego kafelka jest obszarem zabronionym; kolejne rzędy omijamy ZEWNĘTRZNIE.
function locate(id){
 if(!id)return null;
 const port=[...centralRoot.querySelectorAll('.speed-port')].find(el=>el.dataset.portPlanId===id);
 const card=[...plansRoot.querySelectorAll('.plan')].find(el=>el.dataset.planId===id);
 if(!port||!card)return null;
 const deviceSocket=port.querySelector('.jack-rj,.sc-simplex,.air-virtual')||port;
 const cardSocket=card.querySelector('.mini-interface .jack-rj,.mini-interface .sc-simplex,.mini-interface .air-virtual')||card.querySelector('.mini-interface');
 const cardInterface=card.querySelector('.mini-interface');
 const terminalLabel=card.querySelector('.card-terminal-label');
 if(!cardSocket||!cardInterface)return null;
 const z=zone.getBoundingClientRect();
 const src=deviceSocket.getBoundingClientRect(),dst=cardSocket.getBoundingClientRect();
 const cardRect=card.getBoundingClientRect(),interfaceRect=cardInterface.getBoundingClientRect();
 const pos=(x,y)=>({x:x-z.left,y:y-z.top});
 // Końce połączenia znajdują się POD dolną krawędzią portu (brak wejścia od góry).
 const sprzetPodlaczony=technology==='FIBER'&&id===selectedPlanId&&polaczenieFiber;
 const wtykiLan=technology==='LAN'&&id===polaczenieLan?.id;
 const polowaWtyku=sprzetPodlaczony?odsunieciePrzewoduFiber(cardSocket)/2:0;
 const punktUrzadzenia=sprzetPodlaczony?deviceSocket.querySelector('.sc-kabel-punkt').getBoundingClientRect():null;
 const punktKarty=sprzetPodlaczony?cardSocket.querySelector('.sc-kabel-punkt').getBoundingClientRect():null;
 const koniecUrzadzeniaLan=wtykiLan?polaczenieLan.urzadzenie.getBoundingClientRect():null;
 const koniecKartyLan=wtykiLan?polaczenieLan.cel.getBoundingClientRect():null;
 const zapasLan=koniecKartyLan?Math.hypot(koniecKartyLan.width/2,koniecKartyLan.height)+1:0;
 const origin=punktUrzadzenia?pos(punktUrzadzenia.x,punktUrzadzenia.y):
  koniecUrzadzeniaLan?pos(koniecUrzadzeniaLan.left+koniecUrzadzeniaLan.width/2,koniecUrzadzeniaLan.bottom):pos(src.left+src.width/2,src.bottom-2);
 const endpoint=punktKarty?pos(punktKarty.x,punktKarty.y):
  koniecKartyLan?pos(koniecKartyLan.left+koniecKartyLan.width/2,koniecKartyLan.bottom):pos(dst.left+dst.width/2,dst.bottom-1);
 // Połowy odstępów między portem a kartą, z korektą na rzeczywistą szerokość podpisu.
 const podpis=terminalLabel?.getBoundingClientRect();
 const odstepWejscia=polowaWtyku?polowaWtyku+15:6;
 const entryLeft=Math.max(polowaWtyku?cardRect.left+polowaWtyku+2:-Infinity,Math.min((cardRect.left+interfaceRect.left)/2,(podpis?.left??Infinity)-odstepWejscia))-z.left;
 const entryRight=Math.min(polowaWtyku?cardRect.right-polowaWtyku-2:Infinity,Math.max((interfaceRect.right+cardRect.right)/2,(podpis?.right??-Infinity)+odstepWejscia))-z.left;
 const rects=[...plansRoot.querySelectorAll('.plan')].map(el=>({el,rect:el.getBoundingClientRect()}));
 const rows=[];
 for(const item of rects){
  const top=item.rect.top-z.top;
  // Skalowanie hover/selected zmienia visual bounding rect o kilka px: to ciągle TEN SAM rząd.
  let row=rows.find(row=>Math.abs(row.top-top)<=20);
  if(!row){row={top,bottom:item.rect.bottom-z.top,items:[]};rows.push(row);}
  row.top=Math.min(row.top,top);
  row.bottom=Math.max(row.bottom,item.rect.bottom-z.top);
  row.items.push(item);
 }
 rows.sort((a,b)=>a.top-b.top);
 const targetRow=rows.findIndex(row=>row.items.some(item=>item.el===card));
 if(targetRow<0)return '';
 // Wewnątrz KARTY: po wejściu jednym z dopuszczonych punktów schodzimy,
 // skręcamy pod złączem i wpinamy od dołu, nie przecinając opisu, ceny ani CTA.
 const labelTop=podpis?podpis.top-z.top:Infinity;
 const insideY=technology==='FIBER'?endpoint.y+(sprzetPodlaczony?17:odsunieciePrzewoduFiber(cardSocket)):
  wtykiLan?endpoint.y+drogaWsuwaniaLan+3:Math.max(endpoint.y+5,Math.min(endpoint.y+11,labelTop-4));
 const firstRowTop=rows[0].top;
 const centralBottom=document.getElementById('central-area').getBoundingClientRect().bottom-z.top;
 // Górny korytarz znajduje się POMIĘDZY urządzeniem a pierwszym rzędem.
 const topLane=centralBottom+(polowaWtyku&&rows[0].items.length>1?0:Math.max(5,(firstRowTop-centralBottom)*.5));
 const wyjscie=technology==='AIR'?[origin,{x:origin.x,y:topLane}]:wyjsciePrzewodu(origin,topLane,z,polowaWtyku,zapasLan);
 const wejscieBokiem=polowaWtyku&&targetRow>0&&rows[targetRow].items.length===1;
 const laneForTarget=targetRow===0?topLane:wejscieBokiem?rows[targetRow].top+24:
  rows[targetRow-1].bottom+Math.max(5,(rows[targetRow].top-rows[targetRow-1].bottom)*.5);
 const candidateEntries=[entryLeft,entryRight];
 let best=null;
 for(const entryX of candidateEntries){
  let points;
  if(targetRow===0){
   // Zjazd -> jedna linia pozioma nad rzędem -> wejście przez wybrany punkt.
   points=[...wyjscie,{x:entryX,y:topLane},
    {x:entryX,y:insideY},{x:endpoint.x,y:insideY},endpoint];
  }else{
   // Przy dolnych rzędach pionowa magistrala idzie OBOK wszystkich wcześniejszych kart,
   // nigdy przez nie ani przez pionowe szczeliny pomiędzy nimi.
   const earlier=rows.slice(0,targetRow).flatMap(row=>row.items.map(item=>item.rect));
   const leftEdge=Math.min(...earlier.map(rect=>rect.left-z.left));
   const rightEdge=Math.max(...earlier.map(rect=>rect.right-z.left));
   const luzLan=koniecKartyLan?koniecKartyLan.width*skalaWtykuNaTrasieLan/2+1:0;
   const outsideOptions=luzLan?
    [Math.max(leftEdge-14,luzLan-z.left),Math.min(rightEdge+14,document.documentElement.clientWidth-z.left-luzLan)]:
    [leftEdge-14,rightEdge+14];
   const korytarze=wejscieBokiem?[outsideOptions[entryX===entryLeft?0:1]]:outsideOptions;
   for(const outside of korytarze){
    const route=[...wyjscie,{x:outside,y:topLane},
     {x:outside,y:laneForTarget},{x:entryX,y:laneForTarget},
     {x:entryX,y:insideY},{x:endpoint.x,y:insideY},endpoint];
    const penalty=(outside<3||outside>zone.clientWidth-3)?1000:0;
    const distance=route.slice(1).reduce((sum,p,i)=>sum+Math.abs(p.x-route[i].x)+Math.abs(p.y-route[i].y),0);
    const score=distance+penalty;
    if(!best||score<best.score)best={points:route,score};
   }
   continue;
  }
  const score=points.slice(1).reduce((sum,p,i)=>sum+Math.abs(p.x-points[i].x)+Math.abs(p.y-points[i].y),0);
  if(!best||score<best.score)best={points,score};
 }
 // Światłowód prowadzimy łagodniejszym łukiem. Krótkie odcinki ograniczają promień przy gniazdach.
 const promien=technology==='FIBER'?14:technology==='LAN'?12:6;
 const prostyKoniec=wtykiLan?drogaWsuwaniaLan:polowaWtyku?10.2:0;
 return best?roundedCablePath(best.points,promien,polowaWtyku?10.2:0,prostyKoniec,technology!=='AIR'):'';
}
function wyjsciePrzewodu(poczatek,korytarz,obszar,polowaWtyku,zapasLan){
 // Omijamy napisy, mierząc rzeczywiste wiersze tekstu zamiast całej obudowy.
 // FIBER (polowaWtyku>0): przewód może przejść pionowo przez wiersz stopki urządzenia
 // („ADAPTERY SC/APC SIMPLEX”, „LINK / ACT · DEMO”), więc z napisów liczą się tylko podpis i instrukcja
 // POD obudową, a zakręt wypada w szczelinie pod urządzeniem, tak jak w LAN. Wymiary urządzenia nie zależą od trasy.
 const odstep=polowaWtyku?polowaWtyku+22:6;
 const szerokoscEkranu=document.documentElement.clientWidth;
 const lewyBrzeg=polowaWtyku?polowaWtyku+2-obszar.left:zapasLan?Math.max(3,zapasLan-obszar.left):3;
 const prawyBrzeg=polowaWtyku?szerokoscEkranu-obszar.left-polowaWtyku-2:
  zapasLan?Math.min(obszar.width-3,szerokoscEkranu-obszar.left-zapasLan):obszar.width-3;
 const zakres=document.createRange();
 const przeszkody=[...zone.querySelectorAll(polowaWtyku?'.device-hint,#device-guide':'.device-foot span,.device-hint,#device-guide')].flatMap(element=>{
  zakres.selectNodeContents(element);
  // Mierzymy glify tekstu (a nie pustą ramkę na całą szerokość urządzenia), by przewód nie obchodził instrukcji bokiem.
  const prostokaty=[...zakres.getClientRects()];
  return prostokaty.map(prostokat=>({
   // Zapas może wejść w boczny margines, ale oś przewodu mieści się w SVG.
   lewo:Math.max(lewyBrzeg,prostokat.left-obszar.left-odstep),
   prawo:Math.min(prawyBrzeg,prostokat.right-obszar.left+odstep),
   gora:prostokat.top-obszar.top-odstep,dol:prostokat.bottom-obszar.top+(polowaWtyku?2:odstep)
  }));
 }).filter(prostokat=>prostokat.dol>poczatek.y&&prostokat.gora<korytarz);
 const wolnyPion=x=>przeszkody.every(prostokat=>x<=prostokat.lewo||x>=prostokat.prawo);
 if(wolnyPion(poczatek.x))return [poczatek,{x:poczatek.x,y:korytarz}];
 const [x]=przeszkody.flatMap(prostokat=>[prostokat.lewo,prostokat.prawo])
  .filter(wolnyPion)
  .sort((lewa,prawa)=>Math.abs(lewa-poczatek.x)-Math.abs(prawa-poczatek.x));
 const przeciete=przeszkody.filter(prostokat=>prostokat.lewo<Math.max(x,poczatek.x)&&prostokat.prawo>Math.min(x,poczatek.x));
 let skret=Math.max(poczatek.y+(polowaWtyku?11:0),Math.min(...przeciete.map(prostokat=>prostokat.gora)));
 if(polowaWtyku){
  // Zakręt tuż pod dolną krawędzią obudowy, w szczelinie przed podpisem urządzenia (maksymalny luz od instrukcji).
  const obudowa=zone.querySelector('.device-shell'),podpis=zone.querySelector('.device-hint');
  if(obudowa&&podpis){
   const dol=obudowa.getBoundingClientRect().bottom,szczelina=podpis.getBoundingClientRect().top-dol;
   skret=Math.max(poczatek.y+11,dol+Math.min(4,szczelina/2)-obszar.top);
  }
 }
 return [poczatek,{x:poczatek.x,y:skret},{x,y:skret},{x,y:korytarz}];
}
// Promień gięcia wynika z szerokości fizycznego wtyku także podczas jego ruchu.
function odsunieciePrzewoduFiber(gniazdo){
 return gniazdo.querySelector('.sc-konektor').getBoundingClientRect().width;
}
function roundedCablePath(raw,radius,pionowyPoczatek=0,pionowyKoniec=0,lukiKolowe=false){
 const pts=[];
 for(const point of raw){
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y))continue;
  const p={x:Math.round(point.x*10)/10,y:Math.round(point.y*10)/10};
  if(pts.length&&Math.abs(p.x-pts.at(-1).x)<.2&&Math.abs(p.y-pts.at(-1).y)<.2)continue;
  pts.push(p);
 }
 // Usuwanie współliniowych odcinków.
 for(let i=1;i<pts.length-1;){
  const p=pts[i-1],q=pts[i],r=pts[i+1];
  if((Math.abs(p.x-q.x)<.2&&Math.abs(q.x-r.x)<.2)||(Math.abs(p.y-q.y)<.2&&Math.abs(q.y-r.y)<.2))pts.splice(i,1);else i++;
 }
 if(pts.length<2)return '';
 let d=`M ${pts[0].x} ${pts[0].y}`;
 for(let i=1;i<pts.length-1;i++){
  const a=pts[i-1],p=pts[i],b=pts[i+1];
  const incoming=Math.hypot(p.x-a.x,p.y-a.y),outgoing=Math.hypot(b.x-p.x,b.y-p.y);
  if(incoming<.5||outgoing<.5)continue;
  const corner=Math.min(radius,incoming/2,outgoing/2,
   i===1?Math.max(0,incoming-pionowyPoczatek):Infinity,
   i===pts.length-2?Math.max(0,outgoing-pionowyKoniec):Infinity);
  const p1={x:p.x+(a.x-p.x)*corner/incoming,y:p.y+(a.y-p.y)*corner/incoming};
  const p2={x:p.x+(b.x-p.x)*corner/outgoing,y:p.y+(b.y-p.y)*corner/outgoing};
  d+=` L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  const zwrot=(p.x-a.x)*(b.y-p.y)-(p.y-a.y)*(b.x-p.x);
  if(lukiKolowe&&corner>0&&zwrot!==0){
   const promien=corner.toFixed(1);
   d+=` A ${promien} ${promien} 0 0 ${zwrot>0?1:0} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }else{
   d+=` Q ${p.x} ${p.y} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
 }
 d+=` L ${pts.at(-1).x} ${pts.at(-1).y}`;
 return d;
}
function drawStaticPath(node,id){
 const geometry=locate(id);
 node.setAttribute('d',geometry||'');
 if(node===activePath)cableUnderlay.setAttribute('d',geometry||'');
 node.classList.toggle('is-visible',!!geometry);
 return geometry;
}
function rysujKonektorRuchomyFiber(){
 const dlugoscTrasy=activePath.getAttribute('d')?activePath.getTotalLength():0;
 if(!polaczenieFiber?.ruchomyWidoczny||!dlugoscTrasy){
  konektorRuchomyFiber.setAttribute('visibility','hidden');
  return;
 }
 const odleglosc=dlugoscTrasy*Math.min(1,polaczenieFiber.postep);
 const punkt=activePath.getPointAtLength(odleglosc);
 const wtyk=polaczenieFiber.cel.querySelector('.sc-konektor');
 const szerokoscDocelowa=wtyk.getBoundingClientRect().width;
 const zblizenie=Math.max(0,1-(dlugoscTrasy-odleglosc)/12);
 // Wąskie korytarze mieszczą mniejszy model o tych samych proporcjach.
 // Na ostatniej prostej model dochodzi do rozmiaru osadzanego wtyku.
 const skala=.67+.33*zblizenie*zblizenie*(3-2*zblizenie);
 const szerokosc=szerokoscDocelowa*skala;
 const wysokosc=szerokosc*112/48;
 // Przód wtyku wyprzedza punkt styku kabla. Kierunek ze stycznej do ciasnego
 // łuku wyrzucał go na zewnątrz, zanim kabel zdążył skręcić.
 let blisko=odleglosc+wysokosc,daleko=blisko+wysokosc;
 let przod;
 for(let proba=0;proba<8;proba++){
  const pozycja=(blisko+daleko)/2;
  przod=activePath.getPointAtLength(pozycja);
  przod.y-=Math.max(0,pozycja-dlugoscTrasy);
  if(Math.hypot(przod.x-punkt.x,przod.y-punkt.y)<wysokosc)blisko=pozycja;
  else daleko=pozycja;
 }
 const kat=Math.atan2(przod.y-punkt.y,przod.x-punkt.x)*180/Math.PI+90;
 const model=konektorRuchomyFiber.querySelector('use');
 model.setAttribute('x',String(-szerokosc/2));model.setAttribute('y',String(-wysokosc));
 model.setAttribute('width',String(szerokosc));model.setAttribute('height',String(wysokosc));
 konektorRuchomyFiber.setAttribute('transform',`translate(${punkt.x} ${punkt.y}) rotate(${kat})`);
 konektorRuchomyFiber.setAttribute('visibility','visible');
}
function ustawPostepWidocznegoPrzewoduFiber(){
 const aktywna=polaczenieFiber?.ruchomyWidoczny&&activePath.getAttribute('d');
 if(aktywna){
  const odsuniecie=String(1-Math.min(1,polaczenieFiber.postep));
  for(const przewod of [activePath,cableUnderlay]){
   przewod.setAttribute('pathLength','1');
   przewod.style.transition='none';
   przewod.style.strokeDasharray='1';
   przewod.style.strokeDashoffset=odsuniecie;
  }
 }else if(!activePath.classList.contains('is-drawing')){
  for(const przewod of [activePath,cableUnderlay]){
   przewod.removeAttribute('pathLength');
   przewod.style.strokeDasharray='';
   przewod.style.strokeDashoffset='0';
  }
 }
 rysujKonektorRuchomyFiber();
}
function rysujPolaczenieLan(){
 const polaczenie=polaczenieLan;
 const stan=polaczenie?.stan;
 const odUrzadzenia=stan==='wsuwanie-urzadzenie';
 const dlugosc=activePath.getAttribute('d')?activePath.getTotalLength():0;
 const rozwijanie=dlugosc>0&&(stan==='rozwijanie'||stan==='wsuwanie-karta');
 activePath.classList.toggle('is-drawing',rozwijanie);
 if(!rozwijanie){
  for(const przewod of [activePath,cableUnderlay]){
   przewod.removeAttribute('pathLength');
   przewod.style.strokeDasharray='';
   przewod.style.strokeDashoffset='0';
  }
 }
 if(!odUrzadzenia&&!rozwijanie){
  ruchomyWtykLan.setAttribute('visibility','hidden');
  return;
 }
 const obszar=layer.getBoundingClientRect();
 const gniazdo=(odUrzadzenia?polaczenie.urzadzenie:polaczenie.cel).getBoundingClientRect();
 let szerokosc=gniazdo.width,wysokosc=gniazdo.height,kat=0;
 let punkt;
 if(odUrzadzenia){
  punkt={x:gniazdo.left+gniazdo.width/2-obszar.left,y:gniazdo.bottom-obszar.top+wysokosc*(1-polaczenie.postep)};
 }else{
  const podejscie=Math.max(0,dlugosc-drogaWsuwaniaLan);
  const odleglosc=stan==='rozwijanie'?podejscie*polaczenie.postep:podejscie+(dlugosc-podejscie)*polaczenie.postep;
  punkt=activePath.getPointAtLength(odleglosc);
  if(stan==='rozwijanie'){
   // Korpus mieści się w korytarzach i osiąga rozmiar gniazda przed wsunięciem.
   const zblizenie=Math.max(0,1-(podejscie-odleglosc)/34);
   const skala=skalaWtykuNaTrasieLan+(1-skalaWtykuNaTrasieLan)*zblizenie*zblizenie*(3-2*zblizenie);
   szerokosc*=skala;wysokosc*=skala;
   // Kierunek od nasady do punktu dalej po trasie prowadzi przód wtyku przez łuk.
   let blisko=odleglosc+wysokosc;
   let przod=activePath.getPointAtLength(blisko);
   if(Math.hypot(przod.x-punkt.x,przod.y-punkt.y)<wysokosc-.5){
    let daleko=Math.min(dlugosc,blisko+wysokosc);
    for(let proba=0;proba<6;proba++){
     const srodek=(blisko+daleko)/2;
     przod=activePath.getPointAtLength(srodek);
     if(Math.hypot(przod.x-punkt.x,przod.y-punkt.y)<wysokosc)blisko=srodek;
     else daleko=srodek;
    }
   }
   kat=Math.atan2(przod.y-punkt.y,przod.x-punkt.x)*180/Math.PI+90;
  }
  for(const przewod of [activePath,cableUnderlay]){
   przewod.setAttribute('pathLength','1');
   przewod.style.strokeDasharray='1 1.01';
   przewod.style.strokeDashoffset=String(1-odleglosc/dlugosc);
  }
 }
 for(const [nazwa,wartosc] of Object.entries({x:-szerokosc/2,y:-wysokosc,width:szerokosc,height:wysokosc})){
  modelWtykuLan.setAttribute(nazwa,String(wartosc));
 }
 ruchomyWtykLan.setAttribute('transform',`translate(${punkt.x} ${punkt.y}) rotate(${kat})`);
 ruchomyWtykLan.setAttribute('visibility','visible');
 if(polaczenie.prowadzWidok){
  const dolWtyku=obszar.top+punkt.y+Math.hypot(wysokosc,szerokosc/2);
  const przesuniecie=dolWtyku-window.innerHeight*.78;
  if(przesuniecie>0)window.scrollBy({top:przesuniecie,behavior:'instant'});
 }
}
function updateLinks(){
 if(!zone.isConnected)return;
 const w=Math.max(zone.clientWidth,1),h=Math.max(zone.clientHeight,1);
 layer.setAttribute('viewBox',`0 0 ${w} ${h}`);
 layer.style.width=w+'px';layer.style.height=h+'px';
 if(selectedPlanId&&!linkPending&&!(technology==='FIBER'&&polaczenieFiber?.stan==='CLOSING_COVER')){
   // Nie przerywaj aktywnego rysowania przewodu podczas odświeżania geometrii.
   const wasAnimating=activePath.classList.contains('is-drawing');
   drawStaticPath(activePath,selectedPlanId);
   if(!wasAnimating){activePath.style.strokeDasharray='';activePath.style.strokeDashoffset='0';}
 }else{activePath.setAttribute('d','');cableUnderlay.setAttribute('d','');activePath.classList.remove('is-visible');}
 if(technology==='LAN')rysujPolaczenieLan();
 else ustawPostepWidocznegoPrzewoduFiber();
 drawStaticPath(hoverPath,hoveredPlanId&&hoveredPlanId!==selectedPlanId?hoveredPlanId:null);
}
function scheduleLinks(){
 if(framePending)return;
 framePending=true;
 requestAnimationFrame(()=>{
  framePending=false;updateLinks();
  if(technology==='LAN'&&(selectedPlanId||hoveredPlanId)&&zone.getAnimations({subtree:true}).some(animacja=>
   animacja.playState==='running'&&animacja.transitionProperty==='transform'&&animacja.effect?.target?.matches?.('.plan,.speed-port')))scheduleLinks();
 });
}
function syncStates(){
 odswiezDiody();
 centralRoot.querySelectorAll('.speed-port').forEach(btn=>{
  const id=btn.dataset.portPlanId;
  btn.classList.toggle('is-selected',id===selectedPlanId);
  btn.classList.toggle('is-hovered',id===hoveredPlanId);
  btn.setAttribute('aria-pressed',String(id===selectedPlanId));
 });
 plansRoot.querySelectorAll('.plan').forEach(card=>{
  const id=card.dataset.planId;
  card.classList.toggle('is-selected',id===selectedPlanId);
  card.classList.toggle('is-hovered',id===hoveredPlanId);
  card.querySelector('.plan-hit').setAttribute('aria-pressed',String(id===selectedPlanId));
 });
 // Aktywny strumień kropek AIR ma tempo wybranego pakietu; każda ikona portu i karty zachowuje własny okres.
 const signalPlan=PLAN_DATA[technology].find(p=>p.id===(selectedPlanId||hoveredPlanId)) || PLAN_DATA[technology][0];
 if(technology==='AIR' && signalPlan){
  const ms=radioPeriod(signalPlan.down);
  centralRoot.querySelector('.central-unit')?.style.setProperty('--wifi-period',ms+'ms');
  zone.style.setProperty('--wifi-period',ms+'ms');
  zone.dataset.radioPeriodMs=String(ms);
 }else{zone.style.removeProperty('--wifi-period');delete zone.dataset.radioPeriodMs;}
 document.getElementById('device-guide').innerHTML=hoveredPlanId?`<b>${escapeText(hoveredPlanId)}</b> — wskazany port i odpowiadająca mu karta`:selectedPlanId?`<b>${escapeText(selectedPlanId)}</b> — aktywne połączenie`:podpowiedzPortu();
 scheduleLinks();
}
function setHover(id){
 if(id===hoveredPlanId)return;
 hoveredPlanId=id;
 syncStates();
}
// V10 — dwa niezależne gesty: krótkie tapnięcie = wybór; przytrzymanie = TYMCZASOWY podgląd.
// Ruch palca > 10 px lub przewijanie anuluje podgląd i nie wybiera pakietu.
const HOLD_MS=420;
const MOVE_TOLERANCE=10;
let touchSession=null;
let suppressNativeClickUntil=0;
let lastTouchInteraction=-Infinity;
let klikPoDotknieciu=null;
const przyciskPakietu='.speed-port[data-port-plan-id],.plan-hit[data-select-plan]';
function touchTarget(event){
 const port=event.target.closest('.speed-port[data-port-plan-id]');
 if(port)return port.dataset.portPlanId;
 const plan=event.target.closest('.plan[data-plan-id]');
 return plan?.dataset.planId||null;
}
function cancelTouch(clearPreview=true){
 if(touchSession){clearTimeout(touchSession.timer);touchSession=null;}
 if(clearPreview)setHover(null);
}
function wireInteractiveHover(){
 centralRoot.querySelectorAll('.speed-port').forEach(el=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')setHover(el.dataset.portPlanId);});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')setHover(null);});
  el.addEventListener('focus',()=>{if(performance.now()-lastTouchInteraction>900)setHover(el.dataset.portPlanId);});
  el.addEventListener('blur',()=>setHover(null));
 });
 plansRoot.querySelectorAll('.plan').forEach(el=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')setHover(el.dataset.planId);});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')setHover(null);});
  el.addEventListener('focusin',()=>{if(performance.now()-lastTouchInteraction>900)setHover(el.dataset.planId);});
  el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget))setHover(null);});
 });
}
document.getElementById('cennik').addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 const id=touchTarget(e);if(!id)return;
 lastTouchInteraction=performance.now();
 cancelTouch();
 const przycisk=e.target.closest(przyciskPakietu);
 const data={id,przycisk,pointerId:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),held:false,moved:false,timer:null};
 data.timer=setTimeout(()=>{
  if(touchSession===data&&!data.moved){data.held=true;setHover(id);}
 },HOLD_MS);
 touchSession=data;
},{passive:true});
window.addEventListener('pointermove',e=>{
 const t=touchSession;if(!t||t.pointerId!==e.pointerId)return;
 if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>MOVE_TOLERANCE){
  t.moved=true;clearTimeout(t.timer);setHover(null);
 }
},{passive:true});
window.addEventListener('pointerup',e=>{
 const t=touchSession;
 if(!t||t.pointerId!==e.pointerId)return;
 lastTouchInteraction=performance.now();
 if(t.held||t.moved)suppressNativeClickUntil=performance.now()+550;
 cancelTouch();
 if(t.held||t.moved||!t.przycisk||document.elementFromPoint(e.clientX,e.clientY)?.closest(przyciskPakietu)!==t.przycisk)return;
 // Po przewijaniu Chromium może zakończyć poprawne dotknięcie bez zdarzenia click.
 klikPoDotknieciu={przycisk:t.przycisk,doKiedy:performance.now()+550};
 selectPlan(t.id,true,t.przycisk.matches('.speed-port')?'port':'card');
},{passive:true});
window.addEventListener('pointercancel',e=>{
 if(touchSession?.pointerId===e.pointerId){suppressNativeClickUntil=performance.now()+550;lastTouchInteraction=performance.now();cancelTouch();}
},{passive:true});
// Scroll / gest dotykowy nigdy nie może skończyć się przypięciem przewodu.
window.addEventListener('scroll',()=>{
 if(touchSession){touchSession.moved=true;clearTimeout(touchSession.timer);setHover(null);}
},{passive:true});
document.getElementById('cennik').addEventListener('click',e=>{
 const powtorzenieDotkniecia=klikPoDotknieciu&&performance.now()<klikPoDotknieciu.doKiedy&&
  e.target.closest(przyciskPakietu)===klikPoDotknieciu.przycisk&&((!e.pointerType||e.pointerType==='touch')||e.sourceCapabilities?.firesTouchEvents);
 if(e.detail!==0&&(powtorzenieDotkniecia||performance.now()<suppressNativeClickUntil)){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);
document.getElementById('cennik').addEventListener('contextmenu',e=>{
 if(touchSession?.held||performance.now()-lastTouchInteraction<750){e.preventDefault();}
});
async function scrollToSelectedCard(card,sequence,sygnal){
 const przerwano=()=>sequence!==activationSequence||sygnal?.aborted;
 if(!card||przerwano())return;
 const navHeight=document.querySelector('.nav')?.getBoundingClientRect().height||75;
 const rect=card.getBoundingClientRect();
 const topBoundary=navHeight+12;
 const bottomBoundary=window.innerHeight-12;
 const visibleHeight=Math.max(1,bottomBoundary-topBoundary);
 // Kafelek w środku DOSTĘPNEGO obszaru, nie tuż pod sticky navbar.
 const desiredCenter=topBoundary+visibleHeight/2;
 const desiredTop=rect.height>visibleHeight?topBoundary:desiredCenter-rect.height/2;
 const maxScroll=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
 const destination=Math.min(maxScroll,Math.max(0,Math.round(window.scrollY+rect.top-desiredTop)));
 if(Math.abs(destination-window.scrollY)<4)return;
 const smooth=animationEnabled();
 window.scrollTo({top:destination,behavior:smooth?'smooth':'instant'});
 if(!smooth)return;
 await new Promise(resolve=>{
  // FIBER rysuje trasę po zakończeniu przewijania; LAN prowadzi widok równolegle.
  const tolerancja=technology==='FIBER'?1:4;
  let klatka=0,stabilneKlatki=0,poprzednie=window.scrollY,zamknieto=false;
  const zakoncz=(anulujPrzewijanie=false)=>{
   if(zamknieto)return;
   zamknieto=true;cancelAnimationFrame(klatka);
   sygnal?.removeEventListener('abort',anuluj);
   if(anulujPrzewijanie)window.scrollTo({top:window.scrollY,behavior:'instant'});
   resolve();
  };
  const anuluj=()=>zakoncz(true);
  function sprawdz(){
   if(przerwano())return zakoncz(true);
   const teraz=window.scrollY;
   stabilneKlatki=Math.abs(teraz-poprzednie)<.5?stabilneKlatki+1:0;
   poprzednie=teraz;
   if(Math.abs(teraz-destination)<tolerancja||stabilneKlatki>=10)return zakoncz();
   klatka=requestAnimationFrame(sprawdz);
  }
  sygnal?.addEventListener('abort',anuluj,{once:true});
  klatka=requestAnimationFrame(sprawdz);
 });
 sygnal?.throwIfAborted();
}
function ustawStanLan(polaczenie,stan){
 const opisy={
  'wsuwanie-urzadzenie':'podłączanie wtyku do urządzenia…',
  rozwijanie:'rozwijanie przewodu Ethernet…',
  'wsuwanie-karta':'wsuwanie wtyku do portu karty…',
  polaczono:'RJ-45. Port i kafelek są połączone.'
 };
 polaczenie.stan=stan;
 polaczenie.postep=0;
 zone.dataset.lanState=stan;
 document.getElementById('connection-state').textContent=`${polaczenie.id}: ${opisy[stan]}`;
}
function wyczyscPolaczenieLan(){
 if(!polaczenieLan)return;
 const {urzadzenie,cel,klatka,kontroler,id}=polaczenieLan;
 kontroler.abort();
 cancelAnimationFrame(klatka);
 for(const wtyk of [urzadzenie,cel])wtyk.removeAttribute('data-osadzony');
 stanyLink.delete(id);
 polaczenieLan=null;
 selectedPlanId=null;
 linkPending=false;
 delete zone.dataset.lanState;
 ruchomyWtykLan.setAttribute('visibility','hidden');
 ruchomyWtykLan.removeAttribute('transform');
 updateLinks();
}
function zakonczPolaczenieLan(){
 const polaczenie=polaczenieLan;
 if(!polaczenie||polaczenie.stan==='polaczono')return;
 cancelAnimationFrame(polaczenie.klatka);
 polaczenie.klatka=0;
 ustawStanLan(polaczenie,'polaczono');
 for(const wtyk of [polaczenie.urzadzenie,polaczenie.cel])wtyk.setAttribute('data-osadzony','');
 linkPending=false;
 stanyLink.set(polaczenie.id,true);
 syncStates();
 updateLinks();
 if(polaczenie.prowadzWidok){
  const sygnal=polaczenie.kontroler.signal;
  void scrollToSelectedCard(polaczenie.cel.closest('.plan'),activationSequence,sygnal).catch(blad=>{
   if(!sygnal.aborted)console.error('Przewijanie do pakietu LAN:',blad);
  });
 }
}
function wybierzPolaczenieLan(id,animuj,zrodlo){
 const poprzednie=polaczenieLan?.id;
 wyczyscPolaczenieLan();
 ++activationSequence;
 hoveredPlanId=null;
 if(poprzednie===id){
  document.getElementById('connection-state').textContent=`${id}: odłączono.`;
  syncStates();
  return;
 }
 const urzadzenie=centralRoot.querySelector(`[data-port-plan-id="${id}"] .rj-plug`);
 const cel=plansRoot.querySelector(`[data-plan-id="${id}"] .rj-plug`);
 if(!urzadzenie||!cel)return;
 const polaczenie={id,urzadzenie,cel,klatka:0,kontroler:new AbortController(),prowadzWidok:zrodlo==='port'&&animuj};
 polaczenieLan=polaczenie;
 selectedPlanId=id;
 if(!animuj||!animationEnabled()){
  zakonczPolaczenieLan();
  return;
 }
 let poczatek=performance.now(),czas=360;
 ustawStanLan(polaczenie,'wsuwanie-urzadzenie');
 linkPending=true;
 syncStates();
 updateLinks();
 function klatka(teraz){
  if(!animationEnabled()){zakonczPolaczenieLan();return;}
  const uplyw=Math.min(1,Math.max(0,(teraz-poczatek)/czas));
  polaczenie.postep=uplyw*uplyw*(3-2*uplyw);
  rysujPolaczenieLan();
  if(uplyw===1){
   poczatek=teraz;
   if(polaczenie.stan==='wsuwanie-urzadzenie'){
    polaczenie.urzadzenie.setAttribute('data-osadzony','');
    ustawStanLan(polaczenie,'rozwijanie');
    linkPending=false;
    updateLinks();
    czas=Math.min(2500,Math.max(1050,activePath.getTotalLength()*1.2));
   }else if(polaczenie.stan==='rozwijanie'){
    ustawStanLan(polaczenie,'wsuwanie-karta');
    czas=240;
   }else{
    zakonczPolaczenieLan();
    return;
   }
  }
  polaczenie.klatka=requestAnimationFrame(klatka);
 }
 polaczenie.klatka=requestAnimationFrame(klatka);
}
function selectPlan(id,animate=true,source='card'){
 if(!PLAN_DATA[technology].some(p=>p.id===id))return;
 if(technology==='FIBER'){wybierzPolaczenieFiber(id,source,animate);return;}
 if(technology==='LAN'){wybierzPolaczenieLan(id,animate,source);return;}
 ++activationSequence;
 selectedPlanId=id;
 syncStates();
 // AIR utrzymuje strumień kropek po trasie.
 activePath.classList.add('is-radio');
 activePath.style.transition='none';
 drawStaticPath(activePath,id);
 const okres=radioPeriod(PLAN_DATA.AIR.find(p=>p.id===id).down);
 document.getElementById('connection-state').textContent=`${id}: kanał radiowy ${okres} ms/cykl. Port i kafelek są połączone.`;
}
centralRoot.addEventListener('click',event=>{
 const btn=event.target.closest('.speed-port[data-port-plan-id]');
 if(btn)selectPlan(btn.dataset.portPlanId,true,'port');
});
plansRoot.addEventListener('click',event=>{
 const btn=event.target.closest('.plan-hit[data-select-plan]');
 if(btn)selectPlan(btn.dataset.selectPlan,true,'card');
});
function render(){
 stanyLink.clear();
 const zachowanePolaczenieFiber=technology==='FIBER'&&selectedPlanId?{id:selectedPlanId,zrodlo:polaczenieFiber?.zrodlo||'card'}:null;
 const zachowanePolaczenieLan=technology==='LAN'?polaczenieLan?.id:null;
 wyczyscPolaczenieLan();
 wyczyscPolaczenieFiber();
 linkPending=false;
 cancelTouch();
 hoveredPlanId=null;
 ++activationSequence;
 document.body.classList.remove('tech-LAN','tech-FIBER','tech-AIR');
 document.body.classList.add('tech-'+technology);
 activePath.classList.toggle('is-radio',technology==='AIR');
 const twelve=buttonsTerm.find(el=>el.dataset.term==='12');
 twelve.disabled=technology==='FIBER';
 twelve.title=twelve.disabled?'Nie opublikowano ceny 12-miesięcznej dla FIBER':'';
 if(twelve.disabled&&term==='12')term='24';
 for(const b of buttonsTech)b.setAttribute('aria-pressed',String(b.dataset.technology===technology));
 for(const b of buttonsTerm)b.setAttribute('aria-pressed',String(b.dataset.term===term));
 const plans=PLAN_DATA[technology];
 document.getElementById('selected-title').textContent=TITLES[technology];
 document.getElementById('selected-count').textContent=liczbaPakietow(plans.length);
 document.getElementById('central-count').textContent=plans.length+' '+odmiana(plans.length,'wariant','warianty','wariantów');
 centralRoot.innerHTML=makeCentralDevice(plans);
 plansRoot.className='cards'+(plans.length===3?' cards-3':'');
 plansRoot.innerHTML=plans.map(makePlan).join('');
 // T.2: jedno zastrzeżenie przy decyzji (STYL_TEKSTOW.md §4) + informacja o wybranym okresie.
 document.getElementById('disclaimer').innerHTML=(term==='none'?'<strong>Bez okresu umowy:</strong> cenę ustalamy indywidualnie. ':
  technology==='FIBER'?'<strong>Światłowód:</strong> cena przy umowie na 12 miesięcy na zapytanie. ':'')+
  'Dostępność sprawdzamy pod Twoim adresem — odpowiadamy <span class="do-uzupelnienia">[do uzupełnienia: czas odpowiedzi, F8]</span>.';
 document.body.classList.toggle('mot-off',!animations);
 wireInteractiveHover();
 if(zachowanePolaczenieLan)wybierzPolaczenieLan(zachowanePolaczenieLan,false,'card');
 if(zachowanePolaczenieFiber)wybierzPolaczenieFiber(zachowanePolaczenieFiber.id,zachowanePolaczenieFiber.zrodlo,false);
 syncStates();
 scheduleLinks();
}
buttonsTech.forEach(b=>b.addEventListener('click',()=>{
 if(technology!==b.dataset.technology){
  technology=b.dataset.technology;selectedPlanId=null;hoveredPlanId=null;
  document.getElementById('connection-state').textContent='';
 }render();
}));
buttonsTerm.forEach(b=>b.addEventListener('click',()=>{if(!b.disabled){term=b.dataset.term;render();}}));
wskaznikPrecyzyjny.addEventListener('change',()=>syncStates());
document.getElementById('animation-toggle').addEventListener('click',ev=>{
 animations=!animations;
 try {
  localStorage.setItem('madnet-animacje',animations?'włączone':'wyłączone');
 } catch {
  // Ustawienie obowiązuje na tej stronie także bez pamięci przeglądarki.
 }
 const przelacznik=ev.currentTarget;
 przelacznik.setAttribute('aria-checked',String(animations));
 document.body.classList.toggle('mot-off',!animations);
 if(!animations){
  activePath.getAnimations().forEach(animacja=>animacja.cancel());
  centralRoot.querySelectorAll('.is-connecting').forEach(n=>n.classList.remove('is-connecting'));
  plansRoot.querySelectorAll('.is-connecting').forEach(n=>n.classList.remove('is-connecting'));
  if(polaczenieFiber?.trasa){polaczenieFiber.postep=1;polaczenieFiber.trasa.zakoncz();updateLinks();}
  else if(technology==='LAN')zakonczPolaczenieLan();
  else if(technology==='AIR'){activePath.classList.remove('is-drawing');activePath.style.transition='none';activePath.style.strokeDasharray='';activePath.style.strokeDashoffset='';}
 }
 scheduleLinks();
});
window.addEventListener('resize',scheduleLinks,{passive:true});
window.addEventListener('scroll',scheduleLinks,{passive:true});
for(const zdarzenie of ['wheel','touchmove'])window.addEventListener(zdarzenie,()=>{
 if(polaczenieLan)polaczenieLan.prowadzWidok=false;
},{passive:true});
for(const nazwa of ['transitionrun','transitionend','transitioncancel']){
 zone.addEventListener(nazwa,zdarzenie=>{
  if(technology==='LAN'&&zdarzenie.propertyName==='transform'&&zdarzenie.target.matches('.plan,.speed-port'))scheduleLinks();
 });
}
const obserwatorPolaczen=new ResizeObserver(scheduleLinks);
obserwatorPolaczen.observe(zone);

const kolejnoscTabel=['FIBER','LAN','AIR'];
const widoczneTechnologieTabel=new Set(['FIBER']);
const listaTabel=document.getElementById('comparison-panel');
const przelacznikiTabel=[...document.querySelectorAll('[data-table-technology]')];
const licznikTabel=document.getElementById('compare-chip');
const opisyTabel={
 FIBER:{name:'Światłowód',medium:'Złącze SC/APC simplex',symbol:'✦'},
 LAN:{name:'Kablowy',medium:'Ethernet RJ-45',symbol:'▣'},
 AIR:{name:'Bezprzewodowy',medium:'Sieć radiowa',symbol:'◉'}
};
przelacznikiTabel.forEach(przycisk=>{
 const technologia=przycisk.dataset.tableTechnology,opis=przycisk.querySelector('.compare-filter-copy small');
 if(opis&&PLAN_DATA[technologia])opis.textContent=liczbaPakietow(PLAN_DATA[technologia].length)+' · '+opisyTabel[technologia].medium;
});
function komorkaCeny(wartosc,pogrubiona=false){return wartosc==null?'<span class="muted">Brak ceny w cenniku</span>':pogrubiona?`<strong>${wartosc} zł</strong>`:`${wartosc} zł`;}
function utworzMiniport(technologia,pakiet){
 const okres=Math.round(1000/(blinkHz(pakiet.down)*1.5));
 return `<span class="compare-head-port compare-head-port--${technologia}" data-led-pakiet="${pakiet.id}" aria-hidden="true" data-port-speed="${pakiet.down}" data-blink-ms="${okres}" style="--pulse-ms:${okres}ms;--wifi-period:${radioPeriod(pakiet.down)}ms">${socketHtml(technologia,false)}</span>`;
}
function utworzTabele(technologia){
 const pakiety=PLAN_DATA[technologia],opis=opisyTabel[technologia];
 // Nazwy pakietów pochodzą z PLAN_DATA; wszystkie wiersze są identyczne dla każdej technologii.
 const naglowek='<tr><th class="stub-top" scope="col">Parametr / pakiet</th>'+pakiety.map(pakiet=>`<th class="plan-head" scope="col" aria-label="Pakiet ${escapeText(pakiet.id)}, pobieranie ${pakiet.down} megabitów na sekundę"><span class="compare-package-inner">${utworzMiniport(technologia,pakiet)}<span class="compare-package-name">${escapeText(pakiet.id.replace(/M$/,''))}</span></span></th>`).join('')+'</tr>';
 const wiersze=[
  ['Prędkość pobierania',pakiety.map(pakiet=>`${pakiet.down} Mbit/s`)],
  ['Prędkość wysyłania',pakiety.map(pakiet=>`${pakiet.up} Mbit/s`)],
  // U8: ta sama nazwa i kolejność okresów co w RACK i formularzu.
  ['Abonament — 24 miesiące',pakiety.map(pakiet=>komorkaCeny(pakiet.monthly24,true))],
  ...(technologia==='FIBER'?[]:[['Abonament — 12 miesięcy',pakiety.map(pakiet=>komorkaCeny(pakiet.monthly12))]]),
  ['Abonament — bez okresu umowy',pakiety.map(_=>'<span class="muted">Wycena indywidualna</span>')]
 ];
 const zawartosc=wiersze.map(([etykieta,komorki])=>'<tr><th class="stub" scope="row">'+etykieta+'</th>'+komorki.map(komorka=>`<td>${komorka}</td>`).join('')+'</tr>').join('');
 return `<section class="compare-tech-panel" id="comparison-${technologia}" data-tech="${technologia}" aria-labelledby="compare-tech-title-${technologia}"><header class="compare-tech-header"><div><span class="compare-tech-kicker">${opis.symbol} ${technologia} / ${opis.medium}</span><h4 id="compare-tech-title-${technologia}">${opis.name} <small>· ${liczbaPakietow(pakiety.length)}</small></h4></div></header><div class="compare-scroll" role="region" tabindex="0" aria-label="Przewijalna tabela cen ${opis.name}"><table class="compare-table"><caption class="sr-only">MAD-NET: cennik technologii ${opis.name}; ceny za miesiąc w złotych</caption><thead>${naglowek}</thead><tbody>${zawartosc}</tbody></table></div></section>`;
}
function renderComparisonTable(){
 przelacznikiTabel.forEach(przycisk=>przycisk.setAttribute('aria-pressed',String(widoczneTechnologieTabel.has(przycisk.dataset.tableTechnology))));
 const wybrane=kolejnoscTabel.filter(technologia=>widoczneTechnologieTabel.has(technologia));
 licznikTabel.textContent=wybrane.length+' z '+kolejnoscTabel.length+' technologii';
 listaTabel.innerHTML=wybrane.length?
  wybrane.map(utworzTabele).join(''):
  '<div class="compare-empty" role="status"><span aria-hidden="true">▤</span><strong>Nie wybrano żadnego cennika</strong><p>Zaznacz powyżej jedną lub kilka technologii albo wybierz „Pokaż wszystkie”.</p></div>';
 document.getElementById('compare-show-all').disabled=wybrane.length===kolejnoscTabel.length;
 document.getElementById('compare-clear').disabled=wybrane.length===0;
}
przelacznikiTabel.forEach(przycisk=>{
 przycisk.addEventListener('click',()=>{
  const technologia=przycisk.dataset.tableTechnology;
  if(widoczneTechnologieTabel.has(technologia))widoczneTechnologieTabel.delete(technologia);else widoczneTechnologieTabel.add(technologia);
  renderComparisonTable();
 });
});
document.getElementById('compare-show-all').addEventListener('click',()=>{
 kolejnoscTabel.forEach(technologia=>widoczneTechnologieTabel.add(technologia));
 renderComparisonTable();
});
document.getElementById('compare-clear').addEventListener('click',()=>{
 widoczneTechnologieTabel.clear();renderComparisonTable();
});

// Jeden port urządzenia, jedna karta i najwyżej jeden patchcord FIBER.
let polaczenieFiber=null;
let kontrolerFiber=new AbortController();
let trwaSekwencjaFiber=false;
let klatkaFiber=0;
function ustawStanFiber(polaczenie,stan,elementy=polaczenie.elementy,stanKoncow=stan){
 if(stan==='CONNECTED')stanyLink.set(polaczenie.id,true);
 if(['COVER_OPEN','IDLE'].includes(stan))stanyLink.delete(polaczenie.id);
 odswiezDiody();
 polaczenie.stan=stan;
 zone.dataset.fiberState=stan;
 elementy.forEach(element=>element.dataset.stanPolaczenia=stanKoncow);
 const opisy={SELECTED:'wybrano pakiet',OPENING_COVER:'otwieranie osłony portu urządzenia',COVER_OPEN:'osłona urządzenia otwarta',CONNECTOR_APPROACH:'ustawianie pierwszego konektora',INSERTING:'wsuwanie pierwszego konektora',DEVICE_CONNECTED:'pierwszy konektor osadzony',SCROLLING:'przewijanie do wybranego pakietu',ROUTING_CABLE:'rozwijanie patchcordu SC/APC',CARD_CONNECTOR_APPROACH:'otwieranie adaptera karty',CARD_INSERTING:'wsuwanie drugiego konektora',CARD_CONNECTED:'drugi konektor osadzony',CONNECTED:'SC/APC Simplex — połączono',DISCONNECTING:'wysuwanie konektorów',CLOSING_COVER:'zamykanie osłon',IDLE:'odłączono'};
 document.getElementById('connection-state').textContent=polaczenie.id+': '+opisy[stan]+'.';
 scheduleLinks();
}
async function przejdzStanFiber(polaczenie,stan,sygnal,elementy=polaczenie.elementy,stanKoncow=stan){
 sygnal.throwIfAborted();
 elementy.forEach(element=>element.getBoundingClientRect());
 ustawStanFiber(polaczenie,stan,elementy,stanKoncow);
 const animacje=[...new Set(elementy.flatMap(element=>element.getAnimations({subtree:true})))].filter(animacja=>animacja.effect?.getTiming().iterations!==Infinity);
 await poczekajNaRuchFiber(animacje,sygnal);
}
async function poczekajNaRuchFiber(animacje,sygnal){
 let zakonczAnulowanie;
 const anulowanie=new Promise(zakoncz=>{zakonczAnulowanie=zakoncz;sygnal.addEventListener('abort',zakoncz,{once:true});});
 try{await Promise.race([Promise.allSettled(animacje.map(animacja=>animacja.finished)),anulowanie]);}
 finally{sygnal.removeEventListener('abort',zakonczAnulowanie);}
 sygnal.throwIfAborted();
}
function przygotujWejscieKartyFiber(polaczenie,sygnal){
 if(polaczenie.przygotowanieKarty)return polaczenie.przygotowanieKarty;
 polaczenie.cel.classList.add('sc-ukryj-konektor-trasy');
 polaczenie.przygotowanieKarty=przejdzStanFiber(polaczenie,'CARD_CONNECTOR_APPROACH',sygnal,[polaczenie.cel],'CONNECTOR_APPROACH');
 void polaczenie.przygotowanieKarty.catch(()=>{});
 return polaczenie.przygotowanieKarty;
}
function odswiezGeometrieFiber(){
 if(!trwaSekwencjaFiber){klatkaFiber=0;return;}
 if(polaczenieFiber?.trasa){
  const trasa=polaczenieFiber.trasa;
  const uplyw=animationEnabled()?Math.min(1,(performance.now()-trasa.start)/trasa.czas):1;
  polaczenieFiber.postep=uplyw*uplyw*(3-2*uplyw);
  if(polaczenieFiber.postep>=.9&&!polaczenieFiber.przygotowanieKarty){
   void przygotujWejscieKartyFiber(polaczenieFiber,trasa.sygnal).catch(()=>{});
  }
  if(uplyw>=1){polaczenieFiber.postep=1;trasa.zakoncz();}
 }
 updateLinks();
 klatkaFiber=requestAnimationFrame(odswiezGeometrieFiber);
}
async function rozwinPrzewodFiber(polaczenie,sygnal){
 sygnal.throwIfAborted();
 layer.classList.remove('sc-przewod-przygotowanie');
 linkPending=false;
 polaczenie.ruchomyWidoczny=true;
 polaczenie.postep=0;
 ustawStanFiber(polaczenie,'ROUTING_CABLE',[]);
 activePath.classList.add('is-drawing');
 activePath.style.transition='none';cableUnderlay.style.transition='none';
 updateLinks();
 if(polaczenie.animuj&&animationEnabled()&&activePath.getAttribute('d')){
  await new Promise((resolve,reject)=>{
   const trasa={start:performance.now(),czas:1350,sygnal,zakoncz:null};
   const zakoncz=()=>{
    if(polaczenie.trasa!==trasa)return;
    polaczenie.trasa=null;sygnal.removeEventListener('abort',przerwij);resolve();
   };
   const przerwij=()=>{
    if(polaczenie.trasa!==trasa)return;
    polaczenie.trasa=null;reject(new DOMException('Animacja anulowana','AbortError'));
   };
   trasa.zakoncz=zakoncz;polaczenie.trasa=trasa;
   sygnal.addEventListener('abort',przerwij,{once:true});
   if(!klatkaFiber)klatkaFiber=requestAnimationFrame(odswiezGeometrieFiber);
  });
  sygnal.throwIfAborted();
 }else{
  polaczenie.postep=1;updateLinks();
 }
 if(!polaczenie.przygotowanieKarty)przygotujWejscieKartyFiber(polaczenie,sygnal);
 await polaczenie.przygotowanieKarty;
 sygnal.throwIfAborted();
 polaczenie.ruchomyWidoczny=false;
 konektorRuchomyFiber.setAttribute('visibility','hidden');
 polaczenie.cel.classList.remove('sc-ukryj-konektor-trasy');
 activePath.classList.remove('is-drawing');
 for(const przewod of [activePath,cableUnderlay]){
  przewod.removeAttribute('pathLength');
  przewod.style.strokeDasharray='';przewod.style.strokeDashoffset='0';
 }
 updateLinks();
}
function odswiezGeometriePolaczeniaFiber(){
 if(!trwaSekwencjaFiber){klatkaFiber=0;return;}
 odswiezGeometrieFiber();
}
function wyczyscPolaczenieFiber(){
 kontrolerFiber.abort();kontrolerFiber=new AbortController();
 cancelAnimationFrame(klatkaFiber);klatkaFiber=0;trwaSekwencjaFiber=false;
 stanyLink.clear();odswiezDiody();
 if(polaczenieFiber){
  const elementy=polaczenieFiber.elementy;
  elementy.forEach(element=>{element.classList.add('sc-bez-ruchu');element.classList.remove('sc-ukryj-konektor-trasy');element.dataset.stanPolaczenia='COVER_OPEN';});
  elementy.forEach(element=>element.getBoundingClientRect());
  elementy.forEach(element=>element.dataset.stanPolaczenia='IDLE');
  elementy.forEach(element=>element.getBoundingClientRect());
  elementy.forEach(element=>element.classList.remove('sc-bez-ruchu'));
  selectedPlanId=null;
 }
 activePath.getAnimations().forEach(animacja=>animacja.cancel());
 activePath.removeAttribute('pathLength');cableUnderlay.removeAttribute('pathLength');
 activePath.classList.remove('is-drawing');activePath.style.transition='';cableUnderlay.style.transition='';
 for(const przewod of [activePath,cableUnderlay]){przewod.style.strokeDasharray='';przewod.style.strokeDashoffset='0';}
 activePath.setAttribute('d','');cableUnderlay.setAttribute('d','');activePath.classList.remove('is-visible');
 konektorRuchomyFiber.setAttribute('visibility','hidden');
 layer.classList.remove('sc-przewod-przygotowanie');
 polaczenieFiber=null;zone.dataset.fiberState='IDLE';linkPending=false;
 scheduleLinks();
}
async function wykonajPolaczenieFiber(polaczenie,sygnal){
 trwaSekwencjaFiber=true;klatkaFiber=requestAnimationFrame(odswiezGeometriePolaczeniaFiber);
 try{
  layer.classList.add('sc-przewod-przygotowanie');
  if(!polaczenie.animuj)polaczenie.elementy.forEach(element=>element.classList.add('sc-bez-ruchu'));
  selectedPlanId=polaczenie.id;hoveredPlanId=null;linkPending=true;syncStates();
  ustawStanFiber(polaczenie,'SELECTED');
  await przejdzStanFiber(polaczenie,'OPENING_COVER',sygnal,[polaczenie.urzadzenie]);
  await przejdzStanFiber(polaczenie,'COVER_OPEN',sygnal,[polaczenie.urzadzenie]);
  await przejdzStanFiber(polaczenie,'CONNECTOR_APPROACH',sygnal,[polaczenie.urzadzenie]);
  await przejdzStanFiber(polaczenie,'INSERTING',sygnal,[polaczenie.urzadzenie]);
  await przejdzStanFiber(polaczenie,'DEVICE_CONNECTED',sygnal,[polaczenie.urzadzenie]);
  if(polaczenie.zrodlo==='port'){
   ustawStanFiber(polaczenie,'SCROLLING',[]);
   await scrollToSelectedCard(plansRoot.querySelector(`[data-plan-id="${polaczenie.id}"]`),activationSequence,sygnal);
  }
  sygnal.throwIfAborted();
  await rozwinPrzewodFiber(polaczenie,sygnal);
  await przejdzStanFiber(polaczenie,'CARD_INSERTING',sygnal,[polaczenie.cel],'INSERTING');
  await przejdzStanFiber(polaczenie,'CARD_CONNECTED',sygnal,[polaczenie.cel],'CONNECTED');
  await przejdzStanFiber(polaczenie,'CONNECTED',sygnal,polaczenie.elementy,'CONNECTED');
  polaczenie.elementy.forEach(element=>element.classList.remove('sc-bez-ruchu'));
 }catch(blad){
  if(!sygnal.aborted){console.error('Połączenie SC/APC:',blad);wyczyscPolaczenieFiber();}
 }finally{
  if(sygnal!==kontrolerFiber.signal)return;
  trwaSekwencjaFiber=false;cancelAnimationFrame(klatkaFiber);klatkaFiber=0;
  if(!polaczenieFiber)zone.dataset.fiberState='IDLE';
  syncStates();
 }
}
async function wykonajOdlaczenieFiber(polaczenie,sygnal){
 trwaSekwencjaFiber=true;klatkaFiber=requestAnimationFrame(odswiezGeometriePolaczeniaFiber);
 try{
  await przejdzStanFiber(polaczenie,'DISCONNECTING',sygnal);
  await przejdzStanFiber(polaczenie,'COVER_OPEN',sygnal);
  linkPending=true;scheduleLinks();
  await przejdzStanFiber(polaczenie,'CLOSING_COVER',sygnal);
  ustawStanFiber(polaczenie,'IDLE');
  polaczenie.elementy.forEach(element=>element.classList.remove('sc-bez-ruchu','sc-ukryj-konektor-trasy'));
  selectedPlanId=null;polaczenieFiber=null;
 }catch(blad){if(!sygnal.aborted){console.error('Odłączanie SC/APC:',blad);wyczyscPolaczenieFiber();}}
 finally{
  if(sygnal!==kontrolerFiber.signal)return;
  trwaSekwencjaFiber=false;cancelAnimationFrame(klatkaFiber);klatkaFiber=0;
  if(!polaczenieFiber)zone.dataset.fiberState='IDLE';
  syncStates();
 }
}
function wybierzPolaczenieFiber(id,zrodlo,animuj=true){
 if(polaczenieFiber?.id===id){
  if(polaczenieFiber.stan==='CONNECTED'){
   kontrolerFiber.abort();kontrolerFiber=new AbortController();
   void wykonajOdlaczenieFiber(polaczenieFiber,kontrolerFiber.signal);
  }else{wyczyscPolaczenieFiber();syncStates();}
  return;
 }
 wyczyscPolaczenieFiber();
 const urzadzenie=centralRoot.querySelector(`[data-port-plan-id="${id}"] .sc-simplex`);
 const cel=plansRoot.querySelector(`[data-plan-id="${id}"] .sc-simplex`);
 if(!urzadzenie||!cel)return;
 const polaczenie={id,zrodlo,animuj,elementy:[urzadzenie,cel],urzadzenie,cel,stan:'SELECTED',postep:0,ruchomyWidoczny:false};
 polaczenieFiber=polaczenie;
 void wykonajPolaczenieFiber(polaczenie,kontrolerFiber.signal);
}
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{
 if(!animationEnabled()){
  activePath.getAnimations().forEach(animacja=>animacja.cancel());
  if(polaczenieFiber?.trasa){polaczenieFiber.postep=1;polaczenieFiber.trasa.zakoncz();updateLinks();}
  else if(technology==='LAN')zakonczPolaczenieLan();
 }
});
window.addEventListener('pagehide',zdarzenie=>{
 if(zdarzenie.persisted)return;
 wyczyscPolaczenieLan();wyczyscPolaczenieFiber();cancelTouch();obserwatorPolaczen.disconnect();
},{once:true});
const feesBody=document.getElementById('fees-body');
const GRUPY_OPLAT=[
 ['Aktywacja i zmiany umowy',['Aktywacja usługi','Zwiększenie pakietu','Zmniejszenie pakietu','Przeniesienie przyłącza','Cesja umowy']],
 ['Sprzęt',['Konfiguracja routera klienta','Uszkodzenie lub nie zwrócenie sprzętu operatora','Uszkodzenie lub nie zwrócenie zasilacza']],
 ['Serwis',['Nieuzasadnione wezwanie serwisanta']],
 ['Usługi dodatkowe — co miesiąc',['Stały zewnętrzny adres IP','Zwiększenie prędkości wysyłania do 5 Mbit/s','Zwiększenie prędkości wysyłania do 10 Mbit/s']]
];
const kwotaOplaty=([,kwota,okres])=>okres==='m-c'?kwota+' / mies.':kwota;
const pogrupowaneOplaty=GRUPY_OPLAT.map(([nazwa,pozycje])=>[nazwa,FEES.filter(wiersz=>pozycje.includes(wiersz[0]))]);
const pozostaleOplaty=FEES.filter(wiersz=>!GRUPY_OPLAT.some(([,pozycje])=>pozycje.includes(wiersz[0])));
if(pozostaleOplaty.length)pogrupowaneOplaty.push(['Pozostałe',pozostaleOplaty]);
feesBody.innerHTML=pogrupowaneOplaty.filter(([,wiersze])=>wiersze.length).map(([nazwa,wiersze])=>
 `<tr class="fees-grupa"><th colspan="2" scope="colgroup">${escapeText(nazwa)}</th></tr>`+
 wiersze.map(wiersz=>`<tr><th scope="row">${escapeText(wiersz[0])}</th><td>${escapeText(kwotaOplaty(wiersz))}</td></tr>`).join('')).join('');
render();
renderComparisonTable();
