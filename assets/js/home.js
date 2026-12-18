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
 * Podkład: tiles OpenStreetMap/CARTO lub Esri. Czerwony obrys to orientacyjny obszar działania —
 * dostępność pod konkretnym adresem zawsze potwierdzamy indywidualnie.
 * Pozycja każdego punktu jest rzutowana matematycznie (Web Mercator / EPSG:3857).
 */
(() => {
  // podpis = od którego zoomu nazwa jest stale widoczna (0 = zawsze); pozostałe pokazują się
  // po najechaniu, fokusie lub wybraniu. Pierwsze 7 punktów: OSM; reszta: kalibracja z mapy
  // właściciela (dokładność ok. 0,5 km — wystarcza do orientacji, nie do adresu).
  const dane = [
    {nazwa:'Pobierowo', lat:54.05708, lon:14.93326, podpis:0},
    {nazwa:'Rewal', lat:54.08207, lon:15.01419, podpis:0},
    {nazwa:'Niechorze', lat:54.09537, lon:15.08200, podpis:10},
    {nazwa:'Pogorzelica', lat:54.10189, lon:15.12119, podpis:10},
    {nazwa:'Trzebiatów', lat:54.06263, lon:15.26566, podpis:0},
    {nazwa:'Mrzeżyno', lat:54.14350, lon:15.29055, podpis:0},
    {nazwa:'Rogowo', lat:54.15045, lon:15.33734, podpis:10},
    {nazwa:'Pustkowo', lat:54.06828, lon:14.97158, podpis:12},
    {nazwa:'Ninikowo', lat:54.05822, lon:15.02694, podpis:12},
    {nazwa:'Darżewo', lat:54.04654, lon:14.99208, podpis:12},
    {nazwa:'Gostyń', lat:54.02801, lon:14.95313, podpis:12},
    {nazwa:'Gostyniec', lat:53.99495, lon:14.97226, podpis:12},
    {nazwa:'Świerzno', lat:53.96510, lon:14.96953, podpis:12},
    {nazwa:'Lędzin', lat:54.06909, lon:15.07478, podpis:12},
    {nazwa:'Karnice', lat:54.02922, lon:15.05564, podpis:12},
    {nazwa:'Konarzewo', lat:54.07392, lon:15.12126, podpis:12},
    {nazwa:'Czaplin Mały', lat:54.03929, lon:15.15064, podpis:12},
    {nazwa:'Cerkwica', lat:54.00745, lon:15.11032, podpis:12},
    {nazwa:'Trzeszyn', lat:53.99939, lon:15.14996, podpis:12},
    {nazwa:'Otok', lat:53.98043, lon:15.20874, podpis:12},
    {nazwa:'Skalin', lat:53.95622, lon:15.25248, podpis:12},
    {nazwa:'Niekładź', lat:53.93280, lon:15.19097, podpis:12},
    {nazwa:'Gryfice', lat:53.91624, lon:15.20190, podpis:0},
    {nazwa:'Nowielice', lat:54.07593, lon:15.25726, podpis:12},
    {nazwa:'Jaromin', lat:54.05218, lon:15.30852, podpis:12},
    {nazwa:'Mirosławice', lat:54.04412, lon:15.28255, podpis:12},
    {nazwa:'Roby', lat:54.11978, lon:15.31809, podpis:12},
    {nazwa:'Karcino', lat:54.12139, lon:15.38780, podpis:12},
    {nazwa:'Dźwirzyno', lat:54.15916, lon:15.39874, podpis:12},
    {nazwa:'Grzybowo', lat:54.16278, lon:15.49305, podpis:12},
    {nazwa:'Głowaczewo', lat:54.12943, lon:15.43974, podpis:12},
    {nazwa:'Drzonowo', lat:54.09605, lon:15.43496, podpis:12},
    {nazwa:'Głąb', lat:54.07754, lon:15.43018, podpis:12},
    {nazwa:'Mołstowo', lat:53.98810, lon:15.34680, podpis:12},
    {nazwa:'Kołobrzeg', lat:54.17563, lon:15.58190, podpis:0},
    {nazwa:'Budzistowo', lat:54.15796, lon:15.57985, podpis:12},
    {nazwa:'Zieleniewo', lat:54.14591, lon:15.55935, podpis:12},
    {nazwa:'Niekanin', lat:54.14992, lon:15.61539, podpis:12}
  ];
  // Obszar działania: obrys wokół wszystkich miejscowości z buforem ok. 2 km (lat, lon).
  // Wyliczony raz offline (bufor wielokąta w metrach, uproszczenie 60 m); bez znaczników w narożnikach.
  const obszar = [[54.0496,14.9020],[54.0569,14.8996],[54.0642,14.9018],[54.0675,14.9046],[54.0730,14.9130],[54.0995,14.9980],[54.1143,15.0714],[54.1207,15.1101],[54.1619,15.2776],[54.1785,15.3909],[54.1825,15.4879],[54.1950,15.5739],[54.1953,15.5868],[54.1928,15.5989],[54.1878,15.6086],[54.1621,15.6421],[54.1553,15.6478],[54.1477,15.6489],[54.1405,15.6450],[54.1346,15.6369],[54.1310,15.6257],[54.1263,15.5652],[54.1133,15.4712],[54.0930,15.4682],[54.0711,15.4621],[53.9755,15.3728],[53.9708,15.3635],[53.9410,15.2753],[53.9043,15.2289],[53.8992,15.2193],[53.8966,15.2071],[53.8969,15.1942],[53.9000,15.1824],[53.9056,15.1735],[53.9160,15.1660],[53.9458,14.9615],[53.9491,14.9495],[53.9549,14.9406],[53.9623,14.9362],[53.9922,14.9383],[54.0211,14.9216]];
  const element = document.getElementById('mapa-ramka');
  if (!element) return;
  const podklad = document.getElementById('mapa-podklad');
  const znaczniki = document.getElementById('mapa-pinezki');
  const SVG='http://www.w3.org/2000/svg';
  const warstwaObszaru=document.createElementNS(SVG,'svg');
  warstwaObszaru.setAttribute('class','mapa-obszar');warstwaObszaru.setAttribute('aria-hidden','true');
  const sciezkaObszaru=document.createElementNS(SVG,'path');
  sciezkaObszaru.setAttribute('class','mapa-obszar-ksztalt');
  warstwaObszaru.appendChild(sciezkaObszaru);
  znaczniki.before(warstwaObszaru);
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
    // Zoom może być ułamkowy (dopasowanie obszaru): kafelki z najbliższego wyższego poziomu, przeskalowane.
    const zt=Math.min(zoomMax,Math.ceil(stan.z-1e-6)),ts=tileSize*2**(stan.z-zt);
    const firstX=Math.floor(ox/ts),lastX=Math.floor((ox+w)/ts);
    const firstY=Math.floor(oy/ts),lastY=Math.floor((oy+h)/ts);
    const potrzebne=new Set();
    for(let x=firstX;x<=lastX;x++)for(let y=firstY;y<=lastY;y++) {
      if(x<0||x>=2**zt||y<0||y>=2**zt)continue;
      const key=`${stan.tryb}/${zt}/${x}/${y}`;
      potrzebne.add(key);
      let img=tiles.get(key);
      if(!img){
        img=document.createElement('img');img.className='mapa-kafelek';
        img.alt='';img.draggable=false;img.decoding='async';img.referrerPolicy='no-referrer';
        img.loading='eager';img.src=urlTile(zt,x,y);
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
      img.style.left=`${x*ts-ox}px`;
      img.style.top=`${y*ts-oy}px`;
      img.style.width=img.style.height=`${ts+.5}px`;
    }
    for(const [key,img] of tiles){ if(!potrzebne.has(key)){img.remove();tiles.delete(key);} }
    if(kluczPodkladu!==stan.tryb){
      przypis.dataset.tryb=stan.tryb;
      if(stan.tryb==='satelita')przypis.innerHTML='<span id="mapa-status">Podkład satelitarny online</span> · © Esri / Maxar';
      else przypis.innerHTML='<span id="mapa-status">Podkład geograficzny online</span> · © OpenStreetMap / CARTO';
      status=document.getElementById('mapa-status');
      kluczPodkladu=stan.tryb;
    }
    warstwaObszaru.setAttribute('viewBox',`0 0 ${w} ${h}`);
    sciezkaObszaru.setAttribute('d','M'+obszar.map(([la,lo])=>{const p=xy(la,lo,stan.z);return `${(p[0]-ox).toFixed(1)} ${(p[1]-oy).toFixed(1)}`}).join('L')+'Z');
    for(const p of dane) {
      let marker=znaczniki.querySelector(`[data-mapa-miasto="${p.nazwa}"]`);
      if(!marker){
        marker=document.createElement('button');marker.type='button';marker.className='punkt-mapy punkt-prawdziwy'+(p.podpis>10?' punkt-drugorzedny':'');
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
      marker.classList.toggle('bez-podpisu',stan.z<p.podpis&&stan.wybrane!==p.nazwa);
      marker.setAttribute('aria-pressed',String(stan.wybrane===p.nazwa));
    }
  }
  // Długa lista przewija się wewnątrz panelu — bez scrollIntoView, żeby nie ruszać strony.
  function przewinListe(nazwa){
    const lista=document.querySelector('.miejscowosci-przyciski');
    const b=lista&&[...lista.querySelectorAll('[data-miasto]')].find(x=>x.dataset.miasto===nazwa);
    if(!b||lista.scrollHeight<=lista.clientHeight)return;
    const gora=b.offsetTop,dol=gora+b.offsetHeight;
    if(gora<lista.scrollTop)lista.scrollTop=gora-4;
    else if(dol>lista.scrollTop+lista.clientHeight)lista.scrollTop=dol-lista.clientHeight+4;
  }
  // 2.7 (runda 5): pod mapą 9 głównych miejscowości; „Pokaż wszystkie 38” rozwija pełną, alfabetyczną listę.
  const listaChipow=document.getElementById('miejscowosci-przyciski');
  const przyciskWiecej=document.querySelector('.miejscowosci-wiecej');
  if(listaChipow&&przyciskWiecej){
    const liczba=listaChipow.querySelectorAll('[data-miasto]').length;
    const ustawRozwiniecie=rozwin=>{
      listaChipow.classList.toggle('rozwinieta',rozwin);
      przyciskWiecej.setAttribute('aria-expanded',String(rozwin));
      przyciskWiecej.textContent=rozwin?'Pokaż mniej':'Pokaż wszystkie '+liczba;
    };
    ustawRozwiniecie(false);
    przyciskWiecej.addEventListener('click',()=>ustawRozwiniecie(!listaChipow.classList.contains('rozwinieta')));
  }
  // 2.5 (runda 4): chip pod mapą przybliża wybraną miejscowość; pinezka na mapie zachowuje skalę.
  function wybierzMiasto(nazwa, przybliz=false) {
    const p = dane.find(d=>d.nazwa===nazwa);
    if(!p)return;
    if(przybliz){stan.z=Math.max(stan.z,12);stan.lat=p.lat;stan.lon=p.lon;}
    stan.wybrane=nazwa;
    document.getElementById('wybrane-miasto').textContent=nazwa;
    osmLink.href=`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=13/${p.lat}/${p.lon}`;
    document.querySelectorAll('.miejscowosci-przyciski [data-miasto]').forEach(b=>{
      b.classList.toggle('wybrany',b.dataset.miasto===nazwa);
      b.setAttribute('aria-pressed',String(b.dataset.miasto===nazwa));
    });
    przewinListe(nazwa);
    // Gdy punkt jest poza widokiem, przesuń do niego mapę, zachowując skale.
    const {w,h,ox,oy}=wyliczWidok(),pt=xy(p.lat,p.lon,stan.z);
    const px=pt[0]-ox,py=pt[1]-oy;
    if(px<45||px>w-55||py<38||py>h-60){stan.lat=(stan.lat+p.lat)/2;stan.lon=(stan.lon+p.lon)/2;}
    renderuj();
  }
  // Fit do faktycznego bounding boxa GPS wszystkich miejscowości z obszaru działania.
  // Dopasowanie (ułamkowy zoom) do obrysu obszaru działania; marginesy omijają kontrolki i etykietę.
  function pokazCalyRegion(){
    const lat=obszar.map(p=>p[0]),lon=obszar.map(p=>p[1]);
    const minLat=Math.min(...lat),maxLat=Math.max(...lat),minLon=Math.min(...lon),maxLon=Math.max(...lon);
    const w=element.clientWidth,h=element.clientHeight;
    const m=w<520?{l:12,r:56,t:58,b:112}:{l:60,r:24,t:56,b:96};
    const p1=xy(maxLat,minLon,0),p2=xy(minLat,maxLon,0);
    const z=Math.log2(Math.min((w-m.l-m.r)/(p2[0]-p1[0]),(h-m.t-m.b)/(p2[1]-p1[1])));
    stan.z=Math.max(zoomMin,Math.min(zoomMax,Math.floor(z*20)/20));
    const s=2**stan.z,cx=(p1[0]+p2[0])/2*s+(m.r-m.l)/2,cy=(p1[1]+p2[1])/2*s+(m.b-m.t)/2;
    const center=odwroc(cx,cy,stan.z);
    stan.lat=center.lat;stan.lon=center.lon;
    renderuj();
  }
  document.querySelectorAll('.miejscowosci-przyciski [data-miasto]').forEach(button=>{
    button.addEventListener('click',()=>wybierzMiasto(button.dataset.miasto,true));
  });
  document.getElementById('mapa-przybliz').addEventListener('click',()=>{stan.z=Math.min(zoomMax,Math.floor(stan.z+1));renderuj()});
  document.getElementById('mapa-oddal').addEventListener('click',()=>{stan.z=Math.max(zoomMin,Math.ceil(stan.z-1));renderuj()});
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

  // Animowany przykład w placeholderze: co 5 s kasujemy znaki miejscowości (przedrostek „np. ” zostaje)
  // i wpisujemy kolejną z listy obsługiwanych. Bez JS lub przy ograniczonym ruchu zostaje statyczne „np. Rewal”.
  const PRZEDROSTEK = 'np. ';
  const nazwy = zasieg && Array.isArray(zasieg.miejscowosci) ? zasieg.miejscowosci.map(wpis => wpis.nazwa) : [];
  const ograniczonyRuch = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (nazwy.length > 1 && !ograniczonyRuch) {
    const PAUZA = 5000, KASOWANIE = 55, PISANIE = 95;
    let indeks = Math.max(0, nazwy.indexOf('Rewal'));
    let biezaca = nazwy[indeks];
    const ustaw = tekstNazwy => pole.setAttribute('placeholder', PRZEDROSTEK + tekstNazwy);

    function kasuj() {
      if (biezaca.length === 0) {
        indeks = (indeks + 1) % nazwy.length;
        pisz(nazwy[indeks]);
        return;
      }
      biezaca = biezaca.slice(0, -1);
      ustaw(biezaca);
      setTimeout(kasuj, KASOWANIE);
    }

    function pisz(cel) {
      if (biezaca.length >= cel.length) {
        setTimeout(kasuj, PAUZA);
        return;
      }
      biezaca = cel.slice(0, biezaca.length + 1);
      ustaw(biezaca);
      setTimeout(() => pisz(cel), PISANIE);
    }

    setTimeout(kasuj, PAUZA);
  }
})();

// HERO: snop latarni w Niechorzu obiega mapę wybrzeża; nazwa miejscowości jest widoczna tylko w świetle.
// Bez JS albo przy ograniczonym ruchu wszystkie nazwy pozostają widoczne, a snop stoi.
(function snopLatarni(){
 const mapa=document.querySelector('.hero-mapa');
 const wiazka=mapa?.querySelector('.hs-wiazka');
 if(!mapa||!wiazka)return;
 const [lx,ly]=(wiazka.getAttribute('transform').match(/[-\d.]+/g)||[]).map(Number);
 const etykiety=[...mapa.querySelectorAll('.hm-etyk text')].map(tekst=>{
  const ramka=tekst.getBBox();
  const kat=Math.atan2(ramka.y+ramka.height/2-ly,ramka.x+ramka.width/2-lx)*180/Math.PI;
  return {tekst,kat};
 });
 const ruch=matchMedia('(prefers-reduced-motion: reduce)');
 // Snop ma ±20°, więc nazwy są oświetlone dłużej. Obrót nie jest jednostajny: nad lądem snop zwalnia,
 // a nad morzem przyspiesza (ok. 2/3 okresu przypada na mapę z miejscowościami).
 const OKRES=7000,POL_SNOPU=20,MIEKKOSC=12,ZWOLNIENIE=.45;
 const katy=etykiety.map(e=>e.kat),srodekLadu=(Math.min(...katy)+Math.max(...katy))/2;
 const katWChwili=faza=>{const f=faza*2*Math.PI;return srodekLadu+(f-ZWOLNIENIE*Math.sin(f))*180/Math.PI;};
 let widoczna=true,klatka=0,start=performance.now();
 const ustaw=kat=>{
  wiazka.setAttribute('transform',`translate(${lx} ${ly}) rotate(${kat.toFixed(2)})`);
  for(const e of etykiety){
   const roznica=Math.abs(((e.kat-kat)%360+540)%360-180);
   const jasnosc=Math.max(0,Math.min(1,1-(roznica-POL_SNOPU)/MIEKKOSC));
   e.tekst.style.opacity=jasnosc.toFixed(3);
  }
 };
 const krok=teraz=>{klatka=0;ustaw(katWChwili(((teraz-start)/OKRES)%1));zaplanuj();};
 const zaplanuj=()=>{if(!klatka&&widoczna&&!document.hidden&&!ruch.matches)klatka=requestAnimationFrame(krok);};
 const zatrzymaj=()=>{cancelAnimationFrame(klatka);klatka=0;};
 const odswiez=()=>{
  if(ruch.matches){zatrzymaj();mapa.removeAttribute('data-snop');etykiety.forEach(e=>e.tekst.style.opacity='');ustaw(15);etykiety.forEach(e=>e.tekst.style.opacity='');return;}
  mapa.setAttribute('data-snop','');zaplanuj();
 };
 new IntersectionObserver(wpisy=>{widoczna=wpisy[0].isIntersecting;widoczna?zaplanuj():zatrzymaj();}).observe(mapa);
 document.addEventListener('visibilitychange',()=>document.hidden?zatrzymaj():zaplanuj());
 ruch.addEventListener?.('change',odswiez);
 odswiez();
})();
