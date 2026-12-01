'use strict';
// Wspólne modele SC/APC: jedna ferrula ceramiczna 2,5 mm, bez osłonki transportowej.
const definicjeSprzetuFiber = document.createElementNS('http://www.w3.org/2000/svg','svg');
definicjeSprzetuFiber.setAttribute('class','modele-sprzetu-fiber');
definicjeSprzetuFiber.setAttribute('aria-hidden','true');
definicjeSprzetuFiber.innerHTML=`<defs>
 <linearGradient id="sc-zielen" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#78b86a"/><stop offset=".22" stop-color="#4a9646"/><stop offset=".7" stop-color="#317b37"/><stop offset="1" stop-color="#20572b"/></linearGradient>
 <linearGradient id="sc-ceramika"><stop stop-color="#adb3aa"/><stop offset=".4" stop-color="#faf9ee"/><stop offset=".75" stop-color="#e6e7da"/><stop offset="1" stop-color="#a0a79e"/></linearGradient>
 <linearGradient id="sc-panel" x2="0" y2="1"><stop stop-color="#353a3d"/><stop offset=".22" stop-color="#202527"/><stop offset="1" stop-color="#101517"/></linearGradient>
 <linearGradient id="sc-tlo-opisu" gradientUnits="userSpaceOnUse" x1="270" x2="475"><stop stop-color="#cd5b13"/><stop offset="1" stop-color="#71391e"/></linearGradient>
 <symbol id="sc-apc-adapter" viewBox="0 0 48 40">
  <path d="M2 7h44v28H2z" fill="#1e4c29" stroke="#0f2819"/>
  <path d="M4 6h40v28H4z" fill="url(#sc-zielen)" stroke="#80b773" stroke-width=".7"/>
  <path d="M8 3h32l4 3H4z" fill="#79ac6a"/><path d="M40 3l4 3v28l-4-3z" fill="#245e2d"/>
  <path d="M10 9h28v23H10z" fill="#15391f" stroke="#91b887" stroke-width=".6"/>
  <path d="M13 11h22v19H13z" fill="#080f0b"/>
  <path d="M13 11h22l-3 4H16z" fill="#25452e"/><path d="M13 11v19l3-3V15z" fill="#3f6943"/>
  <path d="M20 11v3h8v-3M16 27h16" fill="none" stroke="#5c8060" stroke-width="1.2"/>
  <path d="M1 14h4v11H1zM43 14h4v11h-4z" fill="#67846a" stroke="#0d2718"/>
  <path d="M7 7v25M10 34h28" stroke="#9bc288" stroke-opacity=".4" fill="none"/>
 </symbol>
 <symbol id="sc-apc-zaslepka" viewBox="0 0 48 40">
  <path d="M12 10h24v22H12z" fill="#101815" stroke="#435148"/>
  <path d="M19 14h10v14H19z" fill="#27352c" stroke="#566257" stroke-width=".7"/>
  <path d="M20 15h8M14 11h20" stroke="#829183" stroke-opacity=".45"/>
 </symbol>
 <symbol id="sc-apc-konektor" viewBox="0 0 48 112">
  <path d="M20 2l8-1.125v12.125h-8z" fill="url(#sc-ceramika)" stroke="#929c8e" stroke-width=".6"/>
  <path d="M14 10h20v20H14z" fill="url(#sc-ceramika)" stroke="#c2c9b9"/>
  <path d="M6 17l4-5h28l4 5v39l-4 5H10l-4-5z" fill="url(#sc-zielen)" stroke="#204d28"/>
  <path d="M10 12h28l4 5H6z" fill="#8cba77"/><path d="M38 17h4v39l-4 5z" fill="#245b2c"/>
  <path d="M7 21h6v12H7zM35 21h6v12h-6z" fill="#d8dfce" stroke="#2b6233"/>
  <path d="M20 16h8v15l-2 3h-6z" fill="#78a961" stroke="#326b35"/>
  <path d="M21 16h6" stroke="#bdd5a3"/>
  <path d="M10 39h27M10 43h27M10 47h27M10 51h27M10 55h27" stroke="#245f2b" stroke-width="1.8"/>
  <path d="M10 38h27M10 42h27M10 46h27M10 50h27M10 54h27" stroke="#8fb97c" stroke-width=".8"/>
  <path d="M15 61h18l-4 35H19z" fill="url(#sc-zielen)" stroke="#255d30"/>
  <path d="M16 66h16M17 72h14M17 78h14M18 84h12M19 90h10" stroke="#194e27" stroke-width="2.8"/>
  <path d="M18 64l3 29" stroke="#a8c78c" stroke-width="1" opacity=".6"/>
  <path d="M24 96v16" stroke="#ad8735" stroke-width="8"/><path d="M24 96v16" stroke="#e7c66a" stroke-width="5"/>
 </symbol>
</defs>`;
document.body.prepend(definicjeSprzetuFiber);

function rysunekSprzetuFiber(nazwa,klasa=''){
 return `<svg class="${klasa}" viewBox="0 0 ${nazwa==='konektor'?'48 112':'48 40'}" aria-hidden="true"><use href="#sc-apc-${nazwa}"/></svg>`;
}
function adapterFiber(){
 return `<span class="sc-simplex" data-stan-polaczenia="IDLE" aria-hidden="true">${rysunekSprzetuFiber('adapter','sc-adapter')}${rysunekSprzetuFiber('zaslepka','sc-zaslepka')}<span class="sc-wtyk-tor"><span class="sc-konektor">${rysunekSprzetuFiber('konektor')}<i class="sc-kabel-punkt"></i></span></span><span class="port-leds port-leds--fiber-case"><i></i><i></i></span></span>`;
}
// MAD-NET UI PATCH 2026-11-12: bez dekoracyjnych poziomych listew ponad gniazdem.
function adapterTabeliFiber(){
 return `<span class="adapter-tabeli-fiber">${rysunekSprzetuFiber('adapter','sc-adapter')}<span class="port-leds port-leds--fiber-case" aria-hidden="true"><i></i><i></i></span></span>`;
}

// Lokalne wycinki RJ-45 zachowują metal, zagłębienie i osiem styków bitmapy RACK.
const warstwaSzafyFiber=document.querySelector('.grafika-hybrydowa');
if(warstwaSzafyFiber){
 const portySzafyLan=document.createElementNS('http://www.w3.org/2000/svg','g');
 portySzafyLan.setAttribute('class','porty-szafy-lan');
 portySzafyLan.innerHTML=[559,638,718,798,878].map((polozenie,numer)=>`<svg x="${554+numer*82}" y="300" width="79" height="81" viewBox="${polozenie} 304 70 72"><use href="#grafika-szafy"/><path d="M${polozenie} 304h19v17h-19zM${polozenie+51} 304h19v17h-19z" fill="#18201b"/></svg>`).join('');
 warstwaSzafyFiber.insertBefore(portySzafyLan,warstwaSzafyFiber.querySelector('[data-technologia-kanalu]'));
 // R3 (etap 3): drobne napisy frontów (ETHERNET / RJ-45, SC/UPC SIMPLEX, RADIO / RF, „-PORT”, „-CH”, numery portów)
 // miały na stronie 5–7 px. Zakrywamy je łatkami w kolorze blachy (próbki tła tuż nad i pod napisem, miękka krawędź).
 // Zostają czytelne: nazwa LAN / FIBER / AIR i liczba portów; logo bez zmian (R4).
 const latkiFrontow=document.createElementNS('http://www.w3.org/2000/svg','g');
 latkiFrontow.setAttribute('class','latki-frontow');
 latkiFrontow.setAttribute('filter','url(#miekka-latka)');
 latkiFrontow.innerHTML=`<defs><filter id="miekka-latka" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter><linearGradient id="latka-frontu-0"><stop offset="0" stop-color="#c71120"/><stop offset="0.25" stop-color="#bc2631"/><stop offset="0.5" stop-color="#a3121e"/><stop offset="0.75" stop-color="#8f131e"/><stop offset="1" stop-color="#7d131d"/></linearGradient><linearGradient id="latka-frontu-1"><stop offset="0" stop-color="#17181d"/><stop offset="0.25" stop-color="#18181d"/><stop offset="0.5" stop-color="#18181d"/><stop offset="0.75" stop-color="#18181d"/><stop offset="1" stop-color="#1b1c20"/></linearGradient><linearGradient id="latka-frontu-2"><stop offset="0" stop-color="#d35e15"/><stop offset="0.25" stop-color="#c25d22"/><stop offset="0.5" stop-color="#a34b1b"/><stop offset="0.75" stop-color="#8a411d"/><stop offset="1" stop-color="#71381f"/></linearGradient><linearGradient id="latka-frontu-3"><stop offset="0" stop-color="#1b1e23"/><stop offset="0.25" stop-color="#16191e"/><stop offset="0.5" stop-color="#161a1e"/><stop offset="0.75" stop-color="#171a1f"/><stop offset="1" stop-color="#16191d"/></linearGradient><linearGradient id="latka-frontu-4"><stop offset="0" stop-color="#005399"/><stop offset="0.25" stop-color="#095291"/><stop offset="0.5" stop-color="#23629a"/><stop offset="0.75" stop-color="#004c8b"/><stop offset="1" stop-color="#014b8b"/></linearGradient><linearGradient id="latka-frontu-5"><stop offset="0" stop-color="#011b2e"/><stop offset="0.25" stop-color="#001c2f"/><stop offset="0.5" stop-color="#011c30"/><stop offset="0.75" stop-color="#011c2f"/><stop offset="1" stop-color="#021b2e"/></linearGradient><linearGradient id="latka-frontu-6"><stop offset="0" stop-color="#61141d"/><stop offset="0.25" stop-color="#5f121b"/><stop offset="0.5" stop-color="#5f131d"/><stop offset="0.75" stop-color="#5d141d"/><stop offset="1" stop-color="#5c151e"/></linearGradient><linearGradient id="latka-frontu-7"><stop offset="0" stop-color="#49171f"/><stop offset="0.25" stop-color="#491720"/><stop offset="0.5" stop-color="#45171f"/><stop offset="0.75" stop-color="#42161f"/><stop offset="1" stop-color="#41181f"/></linearGradient><linearGradient id="latka-frontu-8"><stop offset="0" stop-color="#321b20"/><stop offset="0.25" stop-color="#2e191e"/><stop offset="0.5" stop-color="#2b181d"/><stop offset="0.75" stop-color="#2c181e"/><stop offset="1" stop-color="#2e191f"/></linearGradient><linearGradient id="latka-frontu-9"><stop offset="0" stop-color="#281d22"/><stop offset="0.25" stop-color="#271c21"/><stop offset="0.5" stop-color="#241b20"/><stop offset="0.75" stop-color="#251c20"/><stop offset="1" stop-color="#281f23"/></linearGradient><linearGradient id="latka-frontu-10"><stop offset="0" stop-color="#221e21"/><stop offset="0.25" stop-color="#201c20"/><stop offset="0.5" stop-color="#1e1b1e"/><stop offset="0.75" stop-color="#211d22"/><stop offset="1" stop-color="#211d21"/></linearGradient><linearGradient id="latka-frontu-11"><stop offset="0" stop-color="#3e2a26"/><stop offset="0.25" stop-color="#3d2c29"/><stop offset="0.5" stop-color="#3f2e2d"/><stop offset="0.75" stop-color="#402e2c"/><stop offset="1" stop-color="#3b2d2c"/></linearGradient><linearGradient id="latka-frontu-12"><stop offset="0" stop-color="#2c2b31"/><stop offset="0.25" stop-color="#2c2c31"/><stop offset="0.5" stop-color="#2a2a30"/><stop offset="0.75" stop-color="#2d2e34"/><stop offset="1" stop-color="#303237"/></linearGradient><linearGradient id="latka-frontu-13"><stop offset="0" stop-color="#232c33"/><stop offset="0.25" stop-color="#20282f"/><stop offset="0.5" stop-color="#1f272f"/><stop offset="0.75" stop-color="#222b35"/><stop offset="1" stop-color="#222c35"/></linearGradient></defs><rect x="267" y="378" width="182" height="27" fill="url(#latka-frontu-0)"/><rect x="1012" y="329" width="72" height="29" fill="url(#latka-frontu-1)"/><rect x="266" y="559" width="211" height="32" fill="url(#latka-frontu-2)"/><rect x="1009" y="522" width="72" height="28" fill="url(#latka-frontu-3)"/><rect x="268" y="742" width="112" height="29" fill="url(#latka-frontu-4)"/><rect x="1026" y="721" width="54" height="28" fill="url(#latka-frontu-5)"/><rect x="578" y="277" width="24" height="23" fill="url(#latka-frontu-6)"/><rect x="655" y="274" width="26" height="24" fill="url(#latka-frontu-7)"/><rect x="735" y="272" width="26" height="24" fill="url(#latka-frontu-8)"/><rect x="815" y="271" width="27" height="24" fill="url(#latka-frontu-9)"/><rect x="895" y="269" width="28" height="24" fill="url(#latka-frontu-10)"/><rect x="640" y="465" width="26" height="24" fill="url(#latka-frontu-11)"/><rect x="717" y="465" width="26" height="24" fill="url(#latka-frontu-12)"/><rect x="797" y="465" width="26" height="24" fill="url(#latka-frontu-13)"/>`;
 warstwaSzafyFiber.insertBefore(latkiFrontow,portySzafyLan);
 const panelFiber=document.createElementNS('http://www.w3.org/2000/svg','g');
 panelFiber.setAttribute('class','panel-sprzetu-fiber');
 panelFiber.innerHTML=`<path d="M603 492l250-3v78l-250 1z" fill="url(#sc-panel)" stroke="#4f5554"/>
  <path d="M610 498h236M610 563h236" stroke="#747e77" stroke-opacity=".25"/>
  ${[610,846].map(polozenie=>`<circle cx="${polozenie}" cy="530" r="3" fill="#121816" stroke="#67746b"/><path d="M${polozenie-1.5} 530h3" stroke="#9ca79b"/>`).join('')}
  ${[616,694,772].map(polozenie=>`<g class="adapter-szafy-fiber" transform="translate(${polozenie} 498)"><use href="#sc-apc-adapter" width="70" height="58.333"/><use href="#sc-apc-zaslepka" width="70" height="58.333"/></g>`).join('')}
`;
 warstwaSzafyFiber.append(panelFiber);
}

// Diody skalują się razem z grafiką portu we wspólnym układzie współrzędnych.
for(const technologia of ['LAN','FIBER']){
 const kanaly=[...warstwaSzafyFiber.querySelectorAll('[data-technologia-kanalu="'+technologia+'"]')];
 kanaly.forEach((kanal,numer)=>{
  kanal.dataset.ledPakiet=technologia+'-'+kanal.dataset.speed+'M';
  const port=warstwaSzafyFiber.querySelectorAll(technologia==='LAN'?'.porty-szafy-lan svg':'.adapter-szafy-fiber')[numer];
  const poczatek=technologia==='LAN'?[559,638,718,798,878][numer]:0;
  const lewy=poczatek+(technologia==='LAN'?5:2);
  const prawy=poczatek+(technologia==='LAN'?49:54.5);
  const gora=technologia==='LAN'?313:2;
  const szerokosc=technologia==='LAN'?11:13.5;
  const wysokosc=technologia==='LAN'?7.5:9.5;
  const aktywnosc=kanal.querySelector('.rj-link,.fiber-activity');
  aktywnosc.innerHTML='<rect x="'+prawy+'" y="'+gora+'" width="'+szerokosc+'" height="'+wysokosc+'" rx="1.5" fill="#e6a346" stroke="#ffe0a5" stroke-opacity=".4"/>';
  const link=document.createElementNS('http://www.w3.org/2000/svg','rect');
  for(const [nazwa,wartosc] of Object.entries({x:lewy,y:gora,width:szerokosc,height:wysokosc,rx:1.5,class:'dioda-link-szafy'}))link.setAttribute(nazwa,wartosc);
  kanal.append(link);
  port.append(kanal);
 });
}
