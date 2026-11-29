// Sekcja procesu korzysta z ustawienia przełącznika „Animacje” z cennika.
(function ustawRuchProcesu(){
 const sekcja=document.getElementById('jak-dzialamy');
 if(!sekcja)return;
 try {
  sekcja.classList.toggle('mot-off',localStorage.getItem('madnet-animacje')==='wyłączone');
 } catch {
  // Preferencja systemowa działa także bez dostępu do pamięci przeglądarki.
 }
 window.addEventListener('storage',zdarzenie=>{
  if(zdarzenie.key==='madnet-animacje'||zdarzenie.key===null){
   sekcja.classList.toggle('mot-off',zdarzenie.newValue==='wyłączone');
  }
 });
})();

// Boczne trasy PCB za treścią, aktywne impulsy bez nakładania na litery.
// Trasy zaczynają się poza krawędzią i kończą w bezpiecznych strefach bocznych.
(function dodajObwodyZImpulsami(){
 const sciezki = [
  'M -36 28 H 98 L 127 58 V 91 L 158 122 H 286',
  'M -36 43 H 87 L 114 70 V 104 L 149 138 H 258',
  'M -36 63 H 67 L 99 95 V 118 L 134 151 H 217',
  'M 1636 21 H 1500 L 1471 49 H 1390 L 1362 78 V 104 L 1336 130 H 1210',
  'M 1636 35 H 1509 L 1483 62 H 1409 L 1380 89 V 118 L 1352 143 H 1240',
  'M 1636 52 H 1516 L 1494 76 H 1428 L 1397 109 V 136 L 1372 156 H 1288'
 ];
 document.querySelectorAll('.sekcja-uslugi,.sekcja-obszar,.sekcja-powody,.sekcja-proces,.sekcja-kontakt').forEach((sekcja,index)=>{
   const ns='http://www.w3.org/2000/svg';
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 1600 170');svg.setAttribute('preserveAspectRatio','none');
   svg.setAttribute('class','pcb-ornament');svg.setAttribute('aria-hidden','true');
   for(const [numer,d] of sciezki.entries()){
     const obrys=document.createElementNS(ns,'path');obrys.setAttribute('d',d);obrys.setAttribute('class','pcb-obrys');svg.append(obrys);
     if(numer===0||numer===3||numer===5){
       const impuls=document.createElementNS(ns,'path');impuls.setAttribute('d',d);impuls.setAttribute('class','pcb-iskra');
       impuls.style.animationDelay=`-${(index*1.6+numer*.7).toFixed(1)}s`;
       svg.append(impuls);
     }
   }
   sekcja.prepend(svg);
 });
})();



'use strict';
/**
 * MAD-NET / mapa rzeczywista bez frameworków i kluczy API.
 * Geolokalizacje pochodzą z punktów miejscowości OSM (dostęp przez Mapcarta).
 * Podkład: tiles OpenStreetMap/CARTO lub Esri. To NIE jest mapa zasięgu usług.
 * Pozycja każdego punktu jest rzutowana matematycznie (Web Mercator / EPSG:3857).
 */
(() => {
  const dane = [
    {nazwa:'Pobierowo', lat:54.05708, lon:14.93326},
    {nazwa:'Rewal', lat:54.08207, lon:15.01419},
    {nazwa:'Niechorze', lat:54.09537, lon:15.08200},
    {nazwa:'Pogorzelica', lat:54.10189, lon:15.12119},
    {nazwa:'Trzebiatów', lat:54.06263, lon:15.26566},
    {nazwa:'Mrzeżyno', lat:54.14350, lon:15.29055},
    {nazwa:'Rogowo', lat:54.15045, lon:15.33734}
  ];
  const element = document.getElementById('mapa-ramka');
  if (!element) return;
  const podklad = document.getElementById('mapa-podklad');
  const znaczniki = document.getElementById('mapa-pinezki');
  let status = document.getElementById('mapa-status');
  const przypis=document.querySelector('.mapa-legenda');
  const osmLink = document.getElementById('otworz-w-osm');
  const stan = { lat:54.1058,lon:15.139,z:10,tryb:'satelita', wybrane:'Trzebiatów',renderowane:0,drag:null, blokadaKlikniecia:false };
  const tileSize = 256;
  element.classList.add('mapa-satelitarna');
  document.getElementById('mapa-dark').setAttribute('aria-pressed','false');
  document.getElementById('mapa-satelita').setAttribute('aria-pressed','true');
  const zoomMin=8, zoomMax=13;
  const licz = v=>Math.max(0, Math.min(1, v));
  const xy = (lat,lon,z) => {
    const skala = tileSize * (2**z),rad = lat*Math.PI/180;
    return [(lon+180)/360*skala,(1-Math.asinh(Math.tan(rad))/Math.PI)/2*skala];
  };
  const odwroc = (x,y,z) => {
    const skala = tileSize * (2**z);
    return {lon:x/skala*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y/skala)))*180/Math.PI};
  };
  const bezpieczna = s=>String(s).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
  function wyliczWidok() {
    const w=element.clientWidth,h=element.clientHeight;
    const wsp = xy(stan.lat,stan.lon,stan.z);
    return {w,h,ox:wsp[0]-w/2,oy:wsp[1]-h/2};
  }
  let kluczPodkladu=''; let tiles=new Map();
  function urlTile(z,x,y){
    if(stan.tryb==='satelita')return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
    return `https://a.basemaps.cartocdn.com/dark_all/${z}/${x}/${y}.png`;
  }
  function renderuj() {
    if (!element.clientWidth || !element.clientHeight)return;
    const {w,h,ox,oy}=wyliczWidok();
    const firstX=Math.floor(ox/tileSize),lastX=Math.floor((ox+w)/tileSize);
    const firstY=Math.floor(oy/tileSize),lastY=Math.floor((oy+h)/tileSize);
    const potrzebne=new Set();
    for(let x=firstX;x<=lastX;x++)for(let y=firstY;y<=lastY;y++) {
      if(x<0||x>=2**stan.z||y<0||y>=2**stan.z)continue;
      const key=`${stan.tryb}/${stan.z}/${x}/${y}`;
      potrzebne.add(key);
      let img=tiles.get(key);
      if(!img){
        img=document.createElement('img');img.className='mapa-kafelek';
        img.alt='';img.draggable=false;img.decoding='async';img.referrerPolicy='no-referrer';
        img.loading='eager';img.src=urlTile(stan.z,x,y);
        img.addEventListener('load',()=>{status.textContent=stan.tryb==='satelita'?'Źródło: Esri World Imagery':'Źródło: CARTO / OpenStreetMap';element.classList.add('mapa-zaladowana')});
        img.addEventListener('error',()=>{
          status.textContent='Podkład mapy wymaga internetu';
          if(stan.tryb==='satelita'&&!stan.autoFallback){
            stan.autoFallback=true;stan.tryb='dark';element.classList.remove('mapa-satelitarna');
            document.getElementById('mapa-dark').setAttribute('aria-pressed','true');
            document.getElementById('mapa-satelita').setAttribute('aria-pressed','false');
            renderuj();
          }
        });
        podklad.appendChild(img);tiles.set(key,img);
      }
      img.style.left=`${x*tileSize-ox}px`;
      img.style.top=`${y*tileSize-oy}px`;
    }
    for(const [key,img] of tiles){ if(!potrzebne.has(key)){img.remove();tiles.delete(key);} }
    if(kluczPodkladu!==stan.tryb){
      przypis.dataset.tryb=stan.tryb;
      if(stan.tryb==='satelita')przypis.innerHTML='<span id="mapa-status">Podkład satelitarny online</span> · © Esri / Maxar';
      else przypis.innerHTML='<span id="mapa-status">Podkład geograficzny online</span> · © OpenStreetMap / CARTO';
      status=document.getElementById('mapa-status');
      kluczPodkladu=stan.tryb;
    }
    for(const p of dane) {
      let marker=znaczniki.querySelector(`[data-mapa-miasto="${p.nazwa}"]`);
      if(!marker){
        marker=document.createElement('button');marker.type='button';marker.className='punkt-mapy punkt-prawdziwy';
        marker.dataset.mapaMiasto=p.nazwa;marker.dataset.miasto=p.nazwa;
        marker.setAttribute('aria-label',p.nazwa);
        marker.innerHTML=`<span class="kropka-mapy"></span><span class="napis-mapy">${bezpieczna(p.nazwa)}</span>`;
        marker.addEventListener('click',()=>wybierzMiasto(p.nazwa));
        znaczniki.appendChild(marker);
      }
      const pt=xy(p.lat,p.lon,stan.z);
      marker.style.left=`${pt[0]-ox}px`;marker.style.top=`${pt[1]-oy}px`;
      marker.hidden=(pt[0]-ox<-100||pt[0]-ox>w+100||pt[1]-oy<-30||pt[1]-oy>h+30);
      marker.classList.toggle('aktywny',stan.wybrane===p.nazwa);
      marker.setAttribute('aria-pressed',String(stan.wybrane===p.nazwa));
    }
  }
  function wybierzMiasto(nazwa) {
    const p = dane.find(d=>d.nazwa===nazwa);
    if(!p)return;
    stan.wybrane=nazwa;
    document.getElementById('wybrane-miasto').textContent=nazwa;
    osmLink.href=`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=13/${p.lat}/${p.lon}`;
    document.querySelectorAll('.miejscowosci-przyciski [data-miasto]').forEach(b=>{
      b.classList.toggle('wybrany',b.dataset.miasto===nazwa);
      b.setAttribute('aria-pressed',String(b.dataset.miasto===nazwa));
    });
    // Gdy punkt jest poza widokiem, przesuń do niego mapę, zachowując skale.
    const {w,h,ox,oy}=wyliczWidok(),pt=xy(p.lat,p.lon,stan.z);
    const px=pt[0]-ox,py=pt[1]-oy;
    if(px<45||px>w-55||py<38||py>h-60){stan.lat=(stan.lat+p.lat)/2;stan.lon=(stan.lon+p.lon)/2;}
    renderuj();
  }
  // Fit do faktycznego bounding boxa GPS siedmiu miejscowości.
  function pokazCalyRegion(){
    const minLat=Math.min(...dane.map(p=>p.lat)),maxLat=Math.max(...dane.map(p=>p.lat));
    const minLon=Math.min(...dane.map(p=>p.lon)),maxLon=Math.max(...dane.map(p=>p.lon));
    const w=element.clientWidth,h=element.clientHeight;
    let dopasowanie=10;
    for(let z=12;z>=8;z--){
      const p1=xy(maxLat,minLon,z),p2=xy(minLat,maxLon,z);
      if(Math.abs(p2[0]-p1[0])<=w-145 && Math.abs(p2[1]-p1[1])<=h-155){dopasowanie=z;break;}
    }
    stan.z=dopasowanie;
    const pt1=xy(maxLat,minLon,stan.z),pt2=xy(minLat,maxLon,stan.z);
    const center=odwroc((pt1[0]+pt2[0])/2,(pt1[1]+pt2[1])/2,stan.z);
    stan.lat=center.lat;stan.lon=center.lon;
    renderuj();
  }
  document.querySelectorAll('.miejscowosci-przyciski [data-miasto]').forEach(button=>{
    button.addEventListener('click',()=>wybierzMiasto(button.dataset.miasto));
  });
  document.getElementById('mapa-przybliz').addEventListener('click',()=>{stan.z=Math.min(zoomMax,stan.z+1);renderuj()});
  document.getElementById('mapa-oddal').addEventListener('click',()=>{stan.z=Math.max(zoomMin,stan.z-1);renderuj()});
  document.getElementById('mapa-widok').addEventListener('click',pokazCalyRegion);
  for(const [id,tryb] of [['mapa-dark','dark'],['mapa-satelita','satelita']]) {
    document.getElementById(id).addEventListener('click',()=>{
      stan.tryb=tryb;element.classList.toggle('mapa-satelitarna',tryb==='satelita');
      document.getElementById('mapa-dark').setAttribute('aria-pressed',String(tryb==='dark'));
      document.getElementById('mapa-satelita').setAttribute('aria-pressed',String(tryb==='satelita'));
      status.textContent='Ładowanie mapy...';element.classList.remove('mapa-zaladowana');renderuj();
    });
  }
  // Przeciąganie na komputerach, nie przechwytujemy scrollowania palcem.
  podklad.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;const p=xy(stan.lat,stan.lon,stan.z);stan.drag={x:e.clientX,y:e.clientY,px:p[0],py:p[1]};podklad.setPointerCapture(e.pointerId);element.classList.add('mapa-przeciaganie');});
  podklad.addEventListener('pointermove',e=>{if(!stan.drag)return;const dx=e.clientX-stan.drag.x,dy=e.clientY-stan.drag.y;const center=odwroc(stan.drag.px-dx,stan.drag.py-dy,stan.z);stan.lat=center.lat;stan.lon=center.lon;renderuj()});
  const koniec=()=>{stan.drag=null;element.classList.remove('mapa-przeciaganie')};
  podklad.addEventListener('pointerup',koniec);podklad.addEventListener('pointercancel',koniec);
  // Ogranicz liczbę klatek podczas resize.
  if('ResizeObserver' in window){new ResizeObserver(()=>pokazCalyRegion()).observe(element)}
  else window.addEventListener('resize',pokazCalyRegion);
  requestAnimationFrame(pokazCalyRegion);
})();

/*
 * HERO — „Twoja miejscowość” (decyzje 2.1 i 2.6, kontrakt assets/js/zasieg.js).
 * Wynik jest zawsze wstępny: zielony „działamy w okolicy” albo pomarańczowy „wymaga sprawdzenia”,
 * a przycisk prowadzi do formularza z wpisaną miejscowością: cennik.html?miejscowosc=<nazwa>#kontakt.
 * Bez JS formularz GET wysyła to samo (action z #kontakt, pole name="miejscowosc").
 */
(() => {
  const formularz = document.getElementById('sprawdz-zasieg');
  if (!formularz) return;
  const pole = document.getElementById('hero-miejscowosc');
  const wynik = document.getElementById('hero-wynik');
  const tekst = document.getElementById('hero-wynik-tekst');
  const przycisk = document.getElementById('hero-wynik-link');
  const lista = document.getElementById('hero-miejscowosci');
  const zasieg = window.MADNET_ZASIEG;
  const sprawdz = window.madnetSprawdzZasieg;
  const KOMUNIKATY = {
    'w-zasiegu': 'Działamy w Twojej okolicy — wyślij zapytanie, potwierdzimy adres.',
    'do-sprawdzenia': 'Ta miejscowość wymaga sprawdzenia — wyślij zapytanie, zweryfikujemy lokalizację.',
    pusto: 'Wpisz nazwę miejscowości.',
  };

  if (lista && zasieg && Array.isArray(zasieg.miejscowosci)) {
    for (const wpis of zasieg.miejscowosci) {
      const opcja = document.createElement('option');
      opcja.value = wpis.nazwa;
      lista.append(opcja);
    }
  }

  const adresFormularza = nazwa => `./cennik.html?miejscowosc=${encodeURIComponent(nazwa)}#kontakt`;

  function wyczysc() {
    delete wynik.dataset.stan;
    tekst.textContent = '';
    przycisk.hidden = true;
    przycisk.setAttribute('href', './cennik.html#kontakt');
    pole.removeAttribute('aria-invalid');
  }

  function pokaz(stan, komunikat, nazwa) {
    wynik.dataset.stan = stan;
    tekst.textContent = komunikat;
    if (nazwa) {
      przycisk.setAttribute('href', adresFormularza(nazwa));
      przycisk.hidden = false;
    } else {
      przycisk.hidden = true;
    }
  }

  formularz.addEventListener('submit', zdarzenie => {
    zdarzenie.preventDefault();
    const wpisana = pole.value.trim().replace(/\s+/g, ' ');
    if (!wpisana) {
      wyczysc();
      pole.setAttribute('aria-invalid', 'true');
      pokaz('pusto', KOMUNIKATY.pusto, null);
      pole.focus();
      return;
    }
    pole.removeAttribute('aria-invalid');
    // Gdy zasieg.js się nie wczytał, każda miejscowość trafia do sprawdzenia (bez obietnic).
    const odpowiedz = typeof sprawdz === 'function' ? sprawdz(wpisana) : {status:'do-sprawdzenia', miejscowosc:wpisana};
    const stan = odpowiedz.status === 'w-zasiegu' ? 'w-zasiegu' : 'do-sprawdzenia';
    pokaz(stan, KOMUNIKATY[stan], odpowiedz.miejscowosc || wpisana);
  });

  pole.addEventListener('input', () => { if (wynik.dataset.stan) wyczysc(); });
})();
