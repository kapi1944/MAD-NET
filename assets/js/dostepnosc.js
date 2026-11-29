
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const form=$('availability-form');
 const town=$('availability-town'),street=$('availability-street'),person=$('availability-name');
 const phone=$('availability-phone'),email=$('availability-email'),note=$('availability-comment');
 const feedback=$('availability-feedback'),locText=$('availability-location-description'),locBox=$('availability-location-summary');
 const loadButton=$('availability-map-load'),loader=$('availability-map-loading'),mapShell=loader.closest('.availability-map-shell');
 const clearButton=$('availability-map-clear'),centerButton=$('availability-map-center'),centerPinButton=$('availability-map-pin');
 const geosearchButton=$('availability-address-search'),geosearchLabel=geosearchButton.querySelector('span')||geosearchButton,submitButton=$('availability-submit');
 const interestRoot=$('availability-interests'),summary=$('availability-choice-summary'),pickedAddress=$('availability-picked-address');
 const methodsRoot=$('availability-contact-methods'),timesRoot=$('availability-contact-times');
 const MAP_CENTER=[54.063203,15.266009];
 const INTEREST_TECHS={FIBER:{name:'Światłowód',hint:'Złącze SC/APC SIMPLEX'},LAN:{name:'Kablowy',hint:'Gniazdo RJ-45'},AIR:{name:'Radiowy',hint:'Sieć radiowa'}};
 // Kolejność i nazwy jak w api/walidacja.mjs (4.3/4.6: wielokrotny wybór, pora opcjonalna).
 const METHODS={phone:'telefonicznie',sms:'SMS-em',email:'e-mailem'};
 const TIMES={morning:'rano',afternoon:'po południu',evening:'wieczorem'};
 const GEO_LABEL='Pokaż adres na mapie';
 const interestState={FIBER:{on:false,packages:new Set()},LAN:{on:false,packages:new Set()},AIR:{on:false,packages:new Set()}};
 let locationPoint=null, map=null, marker=null, mapLoading=false, pinSource=null, lastAddressQuery='';
 let geocoding=false,autoGeoTimer=null, previousGeoTime=0;
 const geocache=new Map();
 let isSubmitting=false;
 let kontrolerGeokodowania=null,wersjaAdresu=0,warstwaMapy=null,bladPodkladu=false;
 let ostatniOkresCennika=term,przyjeteDane='',daneKlucza='',kluczWysylki='',ponowieniePo=0,zegarPonowienia=null;
 const polaBledow={interest:interestRoot,town,street,name:person,phone,email,contactMethods:methodsRoot,contactTimes:timesRoot,comment:note,consent:$('availability-consent')};
 for(const pole of Object.values(polaBledow)){
  const blad=document.createElement('p');blad.id=`blad-${pole.id}`;blad.className='blad-pola';blad.hidden=true;
  pole.setAttribute('aria-describedby',[pole.getAttribute('aria-describedby'),blad.id].filter(Boolean).join(' '));
  const kontener=pole.closest('.availability-field');
  if(kontener)kontener.append(blad);else (pole.closest('.availability-consent')||pole).after(blad);
 }
 function wyczyscBledy(){
  for(const pole of Object.values(polaBledow)){pole.removeAttribute('aria-invalid');$(`blad-${pole.id}`).hidden=true;}
 }
 function oznaczBlad(pole,tresc){
  pole.setAttribute('aria-invalid','true');const blad=$(`blad-${pole.id}`);blad.textContent=tresc;blad.hidden=false;
 }
 function odswiezWysylke(){submitButton.disabled=isSubmitting||Date.now()<ponowieniePo||JSON.stringify(collectData())===przyjeteDane;}
 function zmienionoDane(){
  $('availability-thanks').hidden=true;odswiezWysylke();
 }
 form.addEventListener('input',ev=>{
  const pole=Object.values(polaBledow).find(pole=>pole===ev.target||pole.contains?.(ev.target)&&pole.tagName==='FIELDSET');
  if(pole){pole.removeAttribute('aria-invalid');$(`blad-${pole.id}`).hidden=true;}
  zmienionoDane();
 });
 form.addEventListener('change',zmienionoDane);
 const formatPoint=({lat,lng})=>`${lat.toFixed(6)}, ${lng.toFixed(6)}`;
 // U8: jedna nazwa i kolejność okresów: 24 miesiące · 12 miesięcy · bez okresu umowy.
 const termLabel=v=>v==='24'?'24 miesiące':v==='12'?'12 miesięcy':'bez okresu umowy';
 const currentTerm=()=>form.querySelector('input[name="umowa"]:checked')?.value||'24';
 const zaznaczone=(nazwa,slownik)=>Object.keys(slownik).filter(wartosc=>form.querySelector(`input[name="${nazwa}"][value="${wartosc}"]`)?.checked);
 const lista=wartosci=>wartosci.length<2?wartosci.join(''):wartosci.slice(0,-1).join(', ')+' lub '+wartosci.at(-1);
 const selectedInterests=()=>Object.entries(interestState).filter(([,s])=>s.on).map(([tech,state])=>({tech,packages:PLAN_DATA[tech].filter(pakiet=>state.packages.has(pakiet.id)).map(pakiet=>pakiet.id)}));
 function setFeedback(text,error=false){feedback.textContent=text;feedback.dataset.error=String(error);}
 function offerPrice(plan,v){
  if(v==='none')return 'cena do uzgodnienia';
  const value=v==='12'?plan.monthly12:plan.monthly24;
  return value==null?'cena do potwierdzenia':value+' zł/mies.';
 }
 // 4.5: wstępna kwalifikacja z listy assets/js/zasieg.js — ta sama reguła co w api/zasieg.mjs.
 function wstepnaKwalifikacja(d){
  const sprawdz=typeof window.madnetSprawdzZasieg==='function'?window.madnetSprawdzZasieg:null;
  if(!sprawdz||!d.town)return {status:'do-sprawdzenia',miejscowosc:d.town||null};
  const wynik=sprawdz(d.town);
  if(wynik.status!=='w-zasiegu'||!d.interest.some(wybor=>wynik.technologie.includes(wybor.tech)))return {status:'do-sprawdzenia',miejscowosc:d.town};
  return {status:'w-zasiegu',miejscowosc:wynik.miejscowosc};
 }
 function renderInterestControls(){
  interestRoot.innerHTML=Object.entries(INTEREST_TECHS).map(([tech,info])=>{
   const plans=PLAN_DATA[tech];
   return `<section class="availability-tech-item" data-tech="${tech}"><label class="availability-tech-header"><input type="checkbox" class="availability-tech-toggle" data-tech="${tech}" aria-label="Technologia ${tech} · ${info.name}"><span class="tech-symbol" aria-hidden="true"></span><span><b>${tech} · ${info.name}</b><small>${info.hint}</small></span></label><div class="availability-package-set" data-set="${tech}" hidden><label class="availability-option"><input class="availability-package-all" type="checkbox" data-tech="${tech}" checked>Dowolny pakiet</label>${plans.map(p=>`<label class="availability-option"><input class="availability-package" type="checkbox" data-tech="${tech}" value="${p.id}"><span>${p.id.replace(/M$/,'')}</span></label>`).join('')}</div></section>`;
  }).join('');
  updateInterestUI();
 }
 function updateInterestUI(){
  for(const [tech,state] of Object.entries(interestState)){
   const wrap=interestRoot.querySelector(`[data-tech="${tech}"].availability-tech-item`);
   if(!wrap)continue;
   wrap.classList.toggle('is-checked',state.on);
   wrap.querySelector('.availability-tech-toggle').checked=state.on;
   const set=wrap.querySelector('.availability-package-set');set.hidden=!state.on;
   set.querySelector('.availability-package-all').checked=state.packages.size===0;
   set.querySelectorAll('.availability-package').forEach(c=>c.checked=state.packages.has(c.value));
  }
  zmienionoDane();
  const interests=selectedInterests(),v=currentTerm();
  if(!interests.length){summary.textContent='Zaznacz przynajmniej jedną technologię. Pakiety z różnych technologii można łączyć.';return;}
  const parts=interests.map(({tech,packages})=>{
   if(!packages.length)return `${tech}: dowolny pakiet`;
   return `${tech}: `+packages.map(id=>{
    const p=PLAN_DATA[tech].find(p=>p.id===id);
    return p?`${id.replace(/M$/,'')} (${offerPrice(p,v)})`:id;
   }).join(', ');
  });
  summary.textContent=`Wybrano: ${parts.join(' · ')}. Okres umowy: ${termLabel(v)}.${v==='12'&&interests.some(i=>i.tech==='FIBER')?' Dla FIBER nie opublikowano ceny na 12 miesięcy.':''}`;
 }
 interestRoot.addEventListener('change',ev=>{
  const el=ev.target,tech=el.dataset.tech;
  if(!tech||!interestState[tech])return;
  const state=interestState[tech];
  if(el.classList.contains('availability-tech-toggle')){state.on=el.checked;if(!state.on)state.packages.clear();}
  else if(el.classList.contains('availability-package-all')){state.on=true;state.packages.clear();}
  else if(el.classList.contains('availability-package')){state.on=true;if(el.checked)state.packages.add(el.value);else state.packages.delete(el.value);}
  updateInterestUI();
 });
 form.querySelectorAll('input[name="umowa"]').forEach(el=>el.addEventListener('change',()=>{
  const przycisk=buttonsTerm.find(przycisk=>przycisk.dataset.term===el.value);
  if(przycisk&&!przycisk.disabled&&term!==el.value)przycisk.click();
  updateInterestUI();
 }));
 // Wybór na urządzeniu lub karcie dodaje pakiet do formularza.
 const strefaPakietow=$('cennik');
 strefaPakietow.addEventListener('click',ev=>{
  const hit=ev.target.closest('[data-port-plan-id],[data-select-plan]');
  if(!hit)return;
  const id=hit.dataset.portPlanId||hit.dataset.selectPlan;
  const tech=id.split('-')[0];
  if(!interestState[tech]||!PLAN_DATA[tech].some(p=>p.id===id))return;
  const state=interestState[tech];state.on=true;state.packages.add(id);updateInterestUI();
 });
 buttonsTerm.forEach(b=>b.addEventListener('click',()=>{
  // Zmiana głównego okresu umowy może wypełnić preferencję formularza.
  const value=b.dataset.term;
  if(!b.disabled&&form.querySelector(`input[name="umowa"][value="${value}"]`)){
   form.querySelector(`input[name="umowa"][value="${value}"]`).checked=true;ostatniOkresCennika=term;updateInterestUI();
  }
 }));
 buttonsTech.forEach(przycisk=>przycisk.addEventListener('click',()=>{
  if(term!==ostatniOkresCennika){form.querySelector(`input[name="umowa"][value="${term}"]`).checked=true;updateInterestUI();}
  ostatniOkresCennika=term;
 }));
 renderInterestControls();
 // 4.1: prawa kolumna pokazuje wpisany adres obok mapy.
 function odswiezAdres(){
  const adres=[street.value.trim(),town.value.trim()].filter(Boolean).join(', ');
  pickedAddress.textContent=adres||'Jeszcze nie podano adresu.';
  pickedAddress.closest('.availability-picked')?.classList.toggle('has-address',Boolean(adres));
 }
 function setPoint(latlng,source='manual'){
  const lat=Number(latlng.lat),lng=Number(latlng.lng);
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return;
  if(source==='manual'){kontrolerGeokodowania?.abort();clearTimeout(autoGeoTimer);wersjaAdresu++;}
  locationPoint={lat,lng};pinSource=source;
  locText.textContent=`Punkt ${source==='geocode'?'znaleziony po adresie':'zaznaczony ręcznie'}: ${formatPoint(locationPoint)} (orientacyjnie)`;
  locBox.classList.add('has-location');clearButton.disabled=false;
  if(marker)marker.setLatLng(locationPoint);
  else if(map&&window.L){
   marker=L.marker(locationPoint,{draggable:true,icon:L.divIcon({className:'availability-map-pin-icon',html:'<div class="point"></div>',iconSize:[37,42],iconAnchor:[19,39]})}).addTo(map);
   marker.on('dragend',()=>setPoint(marker.getLatLng(),'manual'));
  }
  if(map)map.panTo(locationPoint,{animate:!matchMedia('(prefers-reduced-motion: reduce)').matches});
  zmienionoDane();
 }
 function clearPoint(){
  kontrolerGeokodowania?.abort();clearTimeout(autoGeoTimer);wersjaAdresu++;lastAddressQuery='';
  locationPoint=null;pinSource=null;locBox.classList.remove('has-location');
  locText.textContent='Nie wskazano jeszcze miejsca na mapie.';clearButton.disabled=true;
  if(map&&marker){map.removeLayer(marker);marker=null;}
  setFeedback('Punkt usunięty. Wskaż inny albo wpisz adres.');
  zmienionoDane();
 }
 clearButton.addEventListener('click',clearPoint);
 centerButton.addEventListener('click',()=>{
  if(!map){void loadMap(true);return;}
  map.setView(MAP_CENTER,12,{animate:!matchMedia('(prefers-reduced-motion: reduce)').matches});
 });
 centerPinButton.addEventListener('click',()=>{if(map)setPoint(map.getCenter(),'manual');});
 function loadScript(url){return new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=url;script.async=true;
  const zegar=setTimeout(()=>{script.remove();reject(new Error('Przekroczono czas ładowania mapy.'));},12000);
  script.onload=()=>{clearTimeout(zegar);resolve();};script.onerror=()=>{clearTimeout(zegar);script.remove();reject(new Error('Nie udało się załadować biblioteki mapy.'));};
  document.head.append(script);
 });}
 async function loadMap(jawnie=false){
  if(map){if(bladPodkladu){bladPodkladu=false;warstwaMapy.redraw();}return true;}
  if(mapLoading)return false;
  mapLoading=true;loadButton.disabled=true;loadButton.textContent='Wczytywanie mapy…';
  try{
   if(!window.L)await loadScript('./assets/vendor/leaflet/leaflet.js');
   if(!window.L)throw new Error('leaflet');
   map=L.map('availability-map',{scrollWheelZoom:false,zoomControl:true}).setView(MAP_CENTER,12);
   warstwaMapy=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    minZoom:7,maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
   }).addTo(map);
   warstwaMapy.on('tileerror',()=>{
    if(bladPodkladu)return;bladPodkladu=true;
    loader.classList.remove('is-hidden');loadButton.disabled=false;loadButton.textContent='Ponów wczytanie mapy';
    loader.querySelector('span').textContent='Podkład mapy jest niedostępny. Wystarczy sam adres.';
   });
   warstwaMapy.on('tileload',()=>{bladPodkladu=false;loader.classList.add('is-hidden');});
   map.on('click',ev=>setPoint(ev.latlng,'manual'));
   if(locationPoint)setPoint(locationPoint,pinSource);
   loader.classList.add('is-hidden');centerPinButton.disabled=false;
   setTimeout(()=>map?.invalidateSize(),120);
   return true;
  }catch(e){
   loadButton.disabled=false;loadButton.textContent='Ponów wczytanie mapy';
   loader.querySelector('span').textContent='Mapa się nie wczytała. Wystarczy sam adres.';
   if(jawnie&&!isSubmitting&&!przyjeteDane&&!feedback.textContent)setFeedback('Mapa się nie wczytała. Resztę formularza wypełnisz bez niej.',true);
   return false;
  }finally{mapLoading=false;}
 }
 loadButton.addEventListener('click',()=>{void loadMap(true);});
 // 4.2: mapa wczytuje się sama, gdy formularz pojawia się na ekranie.
 if('IntersectionObserver' in window){
  const obserwator=new IntersectionObserver(wpisy=>{
   if(!wpisy.some(wpis=>wpis.isIntersecting))return;
   obserwator.disconnect();void loadMap();
  },{rootMargin:'600px 0px'});
  obserwator.observe(mapShell);
 }else void loadMap();
 // Nominatim: tylko wyszukanie ukończonego adresu po zmianie pola lub przyciskiem.
 // Nie implementujemy autocomplete ani zapytań po każdym naciśnięciu klawisza.
 async function geocodeAddress(explicit=false){
  const city=town.value.trim(),road=street.value.trim();
  if(!city){if(explicit){setFeedback('Podaj miejscowość, żeby znaleźć ją na mapie.',true);town.focus();}return;}
  if(!explicit&&!road)return;
  const query=[road,city,'Polska'].filter(Boolean).join(', ');
  if(!explicit&&(pinSource==='manual'||query===lastAddressQuery))return;
  if(geocoding)return;
  const wersja=wersjaAdresu,kontroler=new AbortController();kontrolerGeokodowania=kontroler;
  const zegar=setTimeout(()=>kontroler.abort(),10000);
  geocoding=true;geosearchButton.disabled=true;geosearchLabel.textContent='Szukamy adresu…';
  try{
   let result=geocache.get(query);
   if(!result){
    const delay=Math.max(0,1100-(Date.now()-previousGeoTime));
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
    if(kontroler.signal.aborted||wersja!==wersjaAdresu)return;
    previousGeoTime=Date.now();
    const endpoint=new URL('https://nominatim.openstreetmap.org/search');
    endpoint.searchParams.set('format','jsonv2');endpoint.searchParams.set('q',query);
    endpoint.searchParams.set('limit','1');endpoint.searchParams.set('countrycodes','pl');
    const response=await fetch(endpoint.href,{headers:{'Accept':'application/json'},signal:kontroler.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error('Serwis adresów chwilowo nie odpowiada');
    const hits=await response.json();
    // Automatyczne wyszukiwanie po wpisaniu adresu nie nadpisuje komunikatów walidacji — błąd pokazujemy tylko po kliknięciu.
    if(!Array.isArray(hits)||!hits.length){
     if(explicit)setFeedback('Nie znaleziono tego adresu. Możesz zaznaczyć punkt na mapie.',true);
     return;
    }
    result={lat:Number(hits[0].lat),lng:Number(hits[0].lon)};
    if(!Number.isFinite(result.lat)||!Number.isFinite(result.lng)||Math.abs(result.lat)>90||Math.abs(result.lng)>180)throw new Error('Nieprawidłowe współrzędne');
    geocache.set(query,result);
   }
   if(wersja!==wersjaAdresu||kontroler.signal.aborted)return;
   lastAddressQuery=query;
   if(!explicit&&pinSource==='manual')return;
   setPoint(result,'geocode');
   if(explicit)setFeedback('');
   if(await loadMap(explicit)&&wersja===wersjaAdresu)map.setView(result,Math.min(17,road?16:13));
  }catch(e){if(explicit&&wersja===wersjaAdresu)setFeedback('Nie udało się znaleźć adresu. Zaznacz punkt na mapie albo wyślij sam adres.',true);}
  finally{clearTimeout(zegar);geocoding=false;kontrolerGeokodowania=null;geosearchButton.disabled=false;geosearchLabel.textContent=GEO_LABEL;}
 }
 geosearchButton.addEventListener('click',()=>{void geocodeAddress(true);});
 function addressChanged(){
  clearTimeout(autoGeoTimer);
  autoGeoTimer=setTimeout(()=>void geocodeAddress(false),850);
 }
 town.addEventListener('change',addressChanged);
 street.addEventListener('change',addressChanged);
 for(const pole of [town,street])pole.addEventListener('input',()=>{
  const bylPunkt=Boolean(locationPoint);clearPoint();odswiezAdres();
  setFeedback(bylPunkt?'Adres się zmienił, więc usunęliśmy poprzedni punkt.':'');
 });
 // 2.6: HERO strony głównej przekazuje miejscowość w adresie cennik.html?miejscowosc=…#kontakt.
 try{
  const przekazana=new URLSearchParams(location.search).get('miejscowosc');
  const czysta=(przekazana||'').replace(/[\x00-\x1F\x7F-\x9F]/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  if(czysta&&!town.value.trim()){
   const wynik=typeof window.madnetSprawdzZasieg==='function'?window.madnetSprawdzZasieg(czysta):null;
   town.value=wynik?.status==='w-zasiegu'?wynik.miejscowosc:czysta;
  }
 }catch{}
 odswiezAdres();
 function collectData(){
  return {name:person.value.trim(),town:town.value.trim(),street:street.value.trim(),phone:phone.value.trim(),email:email.value.trim(),comment:note.value.trim(),
   term:currentTerm(),interest:selectedInterests(),position:locationPoint?{lat:locationPoint.lat,lng:locationPoint.lng}:null,
   mapSource:pinSource||'none',contactMethods:zaznaczone('kontakt',METHODS),contactTimes:zaznaczone('pora',TIMES),
   consent:$('availability-consent').checked,website:$('availability-website').value};
 }
 function validPhone(value){const digits=value.replace(/\D/g,'');return /^\+?[\d\s().-]+$/.test(value)&&digits.length>=7&&digits.length<=15;}
 function validate(){
  const data=collectData(),bledy=[];wyczyscBledy();
  const dodaj=(pole,tresc)=>{oznaczBlad(pole,tresc);bledy.push(pole);};
  if(!data.interest.length)dodaj(interestRoot,'Zaznacz przynajmniej jedną technologię.');
  if(!data.position){
   if(data.town.length<2)dodaj(town,'Podaj miejscowość albo wskaż punkt na mapie.');
   if(!/\d/.test(data.street))dodaj(street,'Podaj ulicę z numerem budynku albo sam numer. Możesz też wskazać punkt na mapie.');
  }
  if(!data.email&&!data.phone){dodaj(phone,'Podaj telefon lub e-mail. Wystarczy jedno.');dodaj(email,'Podaj e-mail lub telefon. Wystarczy jedno.');}
  else{
   if(!data.phone&&data.contactMethods.some(sposob=>sposob==='phone'||sposob==='sms'))dodaj(phone,'Podaj telefon, żebyśmy mogli zadzwonić lub wysłać SMS.');
   if(!data.email&&data.contactMethods.includes('email'))dodaj(email,'Podaj e-mail, żebyśmy mogli odpisać.');
  }
  if(data.email&&!email.checkValidity())dodaj(email,'Sprawdź adres e-mail, np. jan@poczta.pl.');
  if(data.phone&&!validPhone(data.phone))dodaj(phone,'Numer telefonu powinien mieć od 7 do 15 cyfr.');
  for(const [klucz,maksimum] of Object.entries({name:100,town:90,street:130,phone:25,email:150,comment:600})){
   if(data[klucz].length>maksimum)dodaj(polaBledow[klucz],`Skróć to pole do ${maksimum} znaków.`);
  }
  if(!data.consent)dodaj(polaBledow.consent,'Potwierdź prośbę o kontakt.');
  if(bledy.length){setFeedback('Sprawdź oznaczone pola. '+$(`blad-${bledy[0].id}`).textContent,true);bledy[0].focus();return false;}
  return true;
 }
 function opisKontaktu(d){
  const sposoby=d.contactMethods.length?d.contactMethods:[d.phone&&'phone',d.email&&'email'].filter(Boolean);
  return lista(sposoby.map(sposob=>METHODS[sposob]))+(d.contactTimes.length?', '+lista(d.contactTimes.map(pora=>TIMES[pora])):'');
 }
 function buildRequestText(){
  const d=collectData();
  return [
   'ZAPYTANIE O DOSTĘPNOŚĆ — MAD-NET','',
   'Technologie i pakiety:',...d.interest.map(i=>'• '+i.tech+': '+(i.packages.length?i.packages.map(p=>p.replace(/M$/,'')).join(', '):'dowolny pakiet')),
   'Okres umowy: '+termLabel(d.term),'',
   'Miejscowość: '+(d.town||'nie podano'),'Ulica i numer: '+(d.street||'nie podano'),
   'Punkt na mapie: '+(d.position?formatPoint(d.position):'nie wskazano'),
   d.position?'Mapa: https://www.openstreetmap.org/?mlat='+d.position.lat.toFixed(6)+'&mlon='+d.position.lng.toFixed(6)+'#map=16/'+d.position.lat.toFixed(6)+'/'+d.position.lng.toFixed(6):'',
   '','Imię: '+(d.name||'nie podano'),'Telefon: '+(d.phone||'nie podano'),'E-mail: '+(d.email||'nie podano'),
   'Preferowany kontakt: '+(d.contactMethods.length?d.contactMethods.map(sposob=>({phone:'telefon',sms:'SMS',email:'e-mail'})[sposob]).join(', '):'bez preferencji')+(d.contactTimes.length?' · '+d.contactTimes.map(pora=>TIMES[pora]).join(', '):''),
   'Uwagi: '+(d.comment||'brak'),'',
   'Proszę o informację o możliwości podłączenia i warunkach.'
  ].filter(s=>s!=='').join('\n');
 }
 $('availability-copy').addEventListener('click',async()=>{
  kontrolerGeokodowania?.abort();clearTimeout(autoGeoTimer);wersjaAdresu++;
  try{
   const data=buildRequestText();
   if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(data);
   else{const t=document.createElement('textarea');t.value=data;t.style.cssText='position:fixed;left:-10000px';document.body.appendChild(t);try{t.select();if(!document.execCommand('copy'))throw new Error('copy');}finally{t.remove();}}
   setFeedback('Skopiowaliśmy treść zapytania. Możesz wkleić ją do e-maila.');
  }catch{setFeedback('Ta przeglądarka nie pozwoliła skopiować tekstu.',true);}
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(isSubmitting||!validate())return;
  if(Date.now()<ponowieniePo)return;
  if(location.protocol==='file:'){
   setFeedback('Z tego podglądu nie wyślesz zapytania. Skopiuj jego treść albo zadzwoń: 608 144 747.',true);return;
  }
  kontrolerGeokodowania?.abort();clearTimeout(autoGeoTimer);wersjaAdresu++;
  const d=collectData(),dane=JSON.stringify(d);
  if(dane===przyjeteDane)return;
  $('availability-thanks').hidden=true;
  if(navigator.onLine===false){setFeedback('Brak połączenia z internetem. Twoje dane zostają w formularzu. Spróbuj ponownie po odzyskaniu połączenia.',true);return;}
  if(dane!==daneKlucza){daneKlucza=dane;kluczWysylki=Array.from(crypto.getRandomValues(new Uint8Array(16)),bajt=>bajt.toString(16).padStart(2,'0')).join('');}
  const kontroler=new AbortController(),zegar=setTimeout(()=>kontroler.abort(),15000);
  isSubmitting=true;submitButton.disabled=true;form.setAttribute('aria-busy','true');
  submitButton.textContent='Wysyłanie…';setFeedback('Wysyłamy zapytanie…');
  try{
   const response=await fetch('api/zapytanie.php',{
    method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json','Idempotency-Key':kluczWysylki},
    body:dane,cache:'no-store',signal:kontroler.signal
   });
   if([404,405].includes(response.status))throw new Error('Wysyłka przez formularz nie jest jeszcze dostępna. Zadzwoń: 608 144 747 albo skopiuj treść zapytania.');
   if(response.status===429){
    const naglowek=response.headers.get('Retry-After');
    const sekundy=naglowek&&/^\d+$/.test(naglowek)?Number(naglowek):Math.ceil((Date.parse(naglowek)-Date.now())/1000);
    const przerwa=Number.isFinite(sekundy)&&sekundy>0?Math.min(sekundy,3600):60;
    ponowieniePo=Date.now()+przerwa*1000;clearTimeout(zegarPonowienia);zegarPonowienia=setTimeout(odswiezWysylke,przerwa*1000);
    throw new Error(`Zbyt wiele prób. Spróbuj ponownie za ${przerwa} s.`);
   }
   if(response.status>=500)throw new Error('Serwer jest chwilowo niedostępny. Spróbuj za chwilę.');
   let answer;try{answer=await response.json();}catch(blad){if(kontroler.signal.aborted)throw blad;throw new Error('Serwer odesłał błędną odpowiedź. Spróbuj ponownie później.');}
   if(response.status===400){
    let pierwszePole=null;
    for(const [klucz,tresc] of Object.entries(answer?.errors||{})){
     if(polaBledow[klucz]&&typeof tresc==='string'){oznaczBlad(polaBledow[klucz],tresc.slice(0,200));pierwszePole??=polaBledow[klucz];}
    }
    pierwszePole?.focus();throw new Error('Sprawdź oznaczone pola i wyślij ponownie.');
   }
   if(![200,202].includes(response.status)||answer?.ok!==true||answer.status!=='accepted'||typeof answer.requestId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(answer.requestId))throw new Error('Nie dostaliśmy potwierdzenia z serwera. Spróbuj ponownie później.');
   przyjeteDane=dane;
   const thanks=$('availability-thanks'),tekst=$('availability-thanks-text'),zasieg=$('availability-thanks-zasieg');
   thanks.hidden=false;
   tekst.textContent=`Odezwiemy się w najbliższym czasie ${opisKontaktu(d)}.`+(answer.confirmationStatus==='queued'?' Podsumowanie wyślemy na Twój e-mail.':'');
   if(JSON.stringify(collectData())!==dane)tekst.textContent+=' Zmian wprowadzonych w trakcie wysyłania nie wysłaliśmy. Możesz je przesłać w nowym zapytaniu.';
   const kwalifikacja=wstepnaKwalifikacja(d);
   zasieg.dataset.status=kwalifikacja.status;zasieg.hidden=false;
   zasieg.textContent=kwalifikacja.status==='w-zasiegu'?`${kwalifikacja.miejscowosc}: wstępnie w zasięgu, wymaga potwierdzenia.`:'Tę lokalizację musimy sprawdzić. Zweryfikujemy ją i odpowiemy.';
   setFeedback(`Numer zgłoszenia: ${answer.requestId}.`);
   thanks.focus();
  }catch(e){
   const komunikat=e?.name==='AbortError'?'Serwer nie odpowiedział w ciągu 15 sekund. Spróbuj ponownie.':e instanceof TypeError?'Nie udało się połączyć z serwerem. Sprawdź internet i spróbuj ponownie.':e?.message||'Nie dostaliśmy potwierdzenia z serwera.';
   setFeedback(komunikat+' Twoje dane zostają w formularzu.',true);
  }finally{clearTimeout(zegar);isSubmitting=false;form.removeAttribute('aria-busy');odswiezWysylke();submitButton.textContent='Wyślij zapytanie';}
 });
 $('availability-new').addEventListener('click',()=>{
  $('availability-thanks').hidden=true;
  przyjeteDane='';daneKlucza='';kluczWysylki='';wyczyscBledy();
  form.reset();clearPoint();odswiezAdres();Object.values(interestState).forEach(s=>{s.on=false;s.packages.clear();});
  updateInterestUI();setFeedback('Możesz przygotować nowe zapytanie.');
  interestRoot.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 });
})();
