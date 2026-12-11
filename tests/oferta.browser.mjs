import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';
/* Etap 07: rzeczywiste CTA, dziewięć szerokości, schematy, dotyk i klawiatura. */
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {spawn,execFileSync} from 'node:child_process';
import {chromium} from 'playwright-core';

const katalog='test-results/integracja-home-v3/04';
await mkdir(katalog,{recursive:true});
const port=await wybierzPort('MADNET_PORT_OFERTY');
const adres=`http://127.0.0.1:${port}`;
const strony=['internet','monitoring-alarmy','sieci-it','strony-www-hosting','instalacje-tv-sat'];
const wyniki=[],bledy=[],konsola=[],zasoby=[],cele=[];
const zdarzeniaSieci=[],aktywne=new Map(),stanStron=new Map();
const faza={plik:null,szerokosc:null,href:null,scenariusz:'start'};
const zapis=(typ,dane={})=>zdarzeniaSieci.push({czas:new Date().toISOString(),typ,...faza,...dane});
const identyfikatory=new WeakMap();let numerZadania=0;
const daneZadania=zadanie=>{
  if(!identyfikatory.has(zadanie))identyfikatory.set(zadanie,++numerZadania);
  return {id:identyfikatory.get(zadanie),url:zadanie.url(),metoda:zadanie.method(),resourceType:zadanie.resourceType()};
};
const serwer=spawn(process.execPath,['scripts/serve.mjs','--root','dist','--no-live'],{env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
let serwerZakonczony=false;
serwer.stdout.on('data',dane=>zapis('serwer-stdout',{tekst:String(dane)}));
serwer.stderr.on('data',dane=>zapis('serwer-stderr',{tekst:String(dane)}));
serwer.on('exit',(kod,sygnal)=>{serwerZakonczony=true;zapis('serwer-exit',{kod,sygnal});});
serwer.on('error',blad=>{serwerZakonczony=true;zapis('serwer-error',{blad:blad.message});});
let przegladarka,wersjaPrzegladarki;
const obserwuj=(strona,kontekst)=>{
  const stan={kontekst,urlStrony:strona.url(),poprzedniUrl:null,viewport:strona.viewportSize(),zamknieta:false};stanStron.set(strona,stan);
  strona.on('framenavigated',ramka=>{if(ramka===strona.mainFrame()){stan.poprzedniUrl=stan.urlStrony;stan.urlStrony=ramka.url();stan.viewport=strona.viewportSize();zapis('nawigacja',{...stan});}});
  strona.on('close',()=>{stan.zamknieta=true;zapis('strona-close',{...stan});});
  strona.on('request',zadanie=>{
    const dane={...daneZadania(zadanie),...stan,fazaStartu:{...faza}};aktywne.set(zadanie,dane);
    if(process.env.MADNET_DEBUG_NETWORK==='1')zapis('request',dane);
  });
  strona.on('requestfinished',zadanie=>{
    if(process.env.MADNET_DEBUG_NETWORK==='1')zapis('requestfinished',{...aktywne.get(zadanie),...daneZadania(zadanie)});
    aktywne.delete(zadanie);
  });
  strona.on('requestfailed',zadanie=>{zapis('requestfailed',{...aktywne.get(zadanie),...daneZadania(zadanie),blad:zadanie.failure()?.errorText});aktywne.delete(zadanie);});
  strona.on('pageerror',blad=>{bledy.push(blad.message);zapis('pageerror',{...stan,blad:blad.message});});
  strona.on('console',wpis=>{if(wpis.type()==='error'){konsola.push(wpis.text());zapis('console-error',{...stan,tekst:wpis.text(),location:wpis.location()});}});
  strona.on('response',odpowiedz=>{if(odpowiedz.status()>=400){zapis('http-error',{...daneZadania(odpowiedz.request()),status:odpowiedz.status(),kontekst});if(odpowiedz.url().startsWith(adres))zasoby.push({url:odpowiedz.url(),status:odpowiedz.status()});}});
};
const przejdz=async(strona,url,opcje)=>{zapis('goto',{url,poprzedniUrl:strona.url(),viewport:strona.viewportSize(),aktywne:[...aktywne.values()]});return strona.goto(url,opcje);};
try{
  await poczekajNaSerwer(serwer);
  przegladarka=await uruchomPrzegladarke(chromium);
  wersjaPrzegladarki=przegladarka.version();
  const kontekst=await przegladarka.newContext({deviceScaleFactor:1,reducedMotion:'reduce'});
  kontekst.on('close',()=>zapis('kontekst-close',{kontekst:'desktop'}));
  await kontekst.route(`${adres}/MAD-NET/**`,async trasa=>{
    const dane={...daneZadania(trasa.request()),cel:trasa.request().url().replace('/MAD-NET/','/'),kontekst:'desktop'};
    try{const odpowiedz=await trasa.fetch({url:dane.cel});zapis('route-fetch',{...dane,status:odpowiedz.status()});await trasa.fulfill({response:odpowiedz});}
    catch(blad){zapis('route-fetch-failed',{...dane,blad:blad.message});throw blad;}
  });
  const strona=await kontekst.newPage();obserwuj(strona,'desktop');
  await przejdz(strona,`${adres}/cennik.html`,{waitUntil:'networkidle'});
  assert.equal(await strona.locator('link[href="./assets/vendor/leaflet/leaflet.css"]').count(),1,'Biblioteka mapy pochodzi z lokalnego wdrożenia');
  assert.equal(await strona.locator('link[href*="unpkg.com"],link[href*="jsdelivr.net"]').count(),0,'Ładowanie cennika nie wymaga CDN');
  const tytuly=new Set(),opisy=new Set();
  for(const plik of strony){
    for(const szerokosc of [320,360,390,430,768,1024,1366,1440,1920]){
      Object.assign(faza,{plik,szerokosc,href:null,scenariusz:'uklad-klawiatura'});
      await strona.setViewportSize({width:szerokosc,height:1000});
      assert.equal((await przejdz(strona,`${adres}/${plik}.html`,{waitUntil:'networkidle'})).status(),200);
      await strona.evaluate(()=>document.fonts.ready);
      assert.equal(await strona.locator('h1').count(),1);
      if(plik==='internet'){
        assert.equal(await strona.locator('.oferta-hero .hero-infrastruktura').count(),1,'RACK w HERO Internet');
        assert.equal(await strona.locator('.oferta-hero .scena-internetu').count(),0);
        assert.equal(await strona.locator('.oferta-rozdzial .droga-internetu').count(),3,'Zachowany schemat trzech mediów');
        assert.equal(await strona.locator('.porty-szafy-lan>svg').count(),5);
        assert.equal(await strona.locator('.adapter-szafy-fiber').count(),3);
        assert.equal(await strona.locator('[data-technologia-kanalu="AIR"]').count(),5);
        const wysokosci=[];
        for(const technologia of ['LAN','FIBER','AIR']){
          const przycisk=strona.locator('[data-rack-technologia='+technologia+']');
          await przycisk.focus();await strona.keyboard.press('Enter');
          assert.equal(await przycisk.getAttribute('aria-pressed'),'true');
          assert.equal(await strona.locator('.hero-wybor [aria-pressed=true]').count(),1);
          assert.match(await strona.locator('.hero-panel strong').innerText(),new RegExp(technologia));
          assert.equal(await strona.locator('.hero-panel a').getAttribute('href'),'./cennik.html?technologia='+technologia+'#cennik');
          wysokosci.push(await strona.locator('.rack-internetu').evaluate(element=>element.getBoundingClientRect().height));
        }
        assert.ok(Math.max(...wysokosci)-Math.min(...wysokosci)<1,'Stabilna wysokość RACK i panelu');
        await strona.locator('[data-rack-technologia=LAN]').hover();
        assert.equal(await strona.locator('.hero-panel').getAttribute('data-technologia'),'LAN','Podgląd myszą');
        assert.ok(await strona.locator('.rack-internetu .rj-link,.rack-internetu .wi').evaluateAll(elementy=>elementy.every(element=>getComputedStyle(element).animationName==='none')),'RACK respektuje reduced motion');
      }
      assert.equal(await strona.locator('html').getAttribute('lang'),'pl');
      assert.equal(await strona.locator('.strona-tymczasowa').count(),0);
      assert.equal(await strona.locator('.wspolny-naglowek').count(),1);
      assert.equal(await strona.locator('.wspolna-stopka').count(),1);
      assert.equal(await strona.evaluate(()=>document.documentElement.scrollWidth),szerokosc,`${plik} ${szerokosc}: overflow`);
      if(plik==='internet'&&szerokosc===320){
        // Szersze glify systemowe zwiększają szerokość napisu „Zadzwoń”.
        const szerszyNapis=await strona.addStyleTag({content:'.naglowek-zadzwon span{letter-spacing:.15em}'});
        const granice=await strona.evaluate(()=>{
          const pasek=document.querySelector('.wspolny-pasek').getBoundingClientRect();
          const menu=document.querySelector('#otworz-menu').getBoundingClientRect();
          return {dokument:document.documentElement.scrollWidth,pasek:pasek.right,menu:menu.right};
        });
        await szerszyNapis.evaluate(element=>element.remove());
        assert.equal(granice.dokument,szerokosc,'Internet 320: dokument z szerszym napisem Zadzwoń');
        assert.ok(granice.menu<=granice.pasek,'Internet 320: przycisk menu mieści się w nagłówku z szerszym napisem Zadzwoń');
      }
      const wystajace=await strona.locator('main :is(h1,h2,h3,p,a,figure,svg,details)').evaluateAll(elementy=>elementy.filter(element=>{
        if(element.classList.contains('katalog-pcb'))return false;
        // Zagnieżdżony SVG przycina pełną bitmapę do własnego viewportu portu.
        // getBoundingClientRect zwraca także niewidoczny obszar elementu <use>.
        if(element instanceof SVGSVGElement&&element.ownerSVGElement){
          const macierz=element.parentElement.getScreenCTM();
          const lewy=new DOMPoint(element.x.baseVal.value,element.y.baseVal.value).matrixTransform(macierz);
          const prawy=new DOMPoint(element.x.baseVal.value+element.width.baseVal.value,element.y.baseVal.value+element.height.baseVal.value).matrixTransform(macierz);
          return lewy.x<-.5||prawy.x>innerWidth+.5;
        }
        const r=element.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>innerWidth+.5);
      }).map(element=>element.outerHTML.slice(0,150)));
      assert.deepEqual(wystajace,[],`${plik} ${szerokosc}: obcięta treść`);
      assert.ok(await strona.locator('main .mn-przycisk').evaluateAll(elementy=>elementy.every(element=>{
        const r=element.getBoundingClientRect(),zakres=document.createRange();zakres.selectNodeContents(element);
        return [...zakres.getClientRects()].every(tekst=>tekst.left>=r.left-1&&tekst.right<=r.right+1&&tekst.top>=r.top-1&&tekst.bottom<=r.bottom+1);
      })),`${plik} ${szerokosc}: tekst CTA wykracza poza przycisk`);
      assert.ok(await strona.locator('img').evaluateAll(elementy=>elementy.every(obraz=>obraz.complete&&obraz.naturalWidth>0)));
      const kolizje=await strona.locator('.urzadzenie-www,.wezel-sieci,.droga-internetu,.tor-telewizji').evaluateAll(elementy=>elementy.flatMap(element=>{
        const ramka=element.getBoundingClientRect();
        return [...element.querySelectorAll('b,strong,p,small,.projekt-przycisk')].filter(tekst=>{
          const r=tekst.getBoundingClientRect();return r.left<ramka.left-1||r.right>ramka.right+1||tekst.scrollWidth>tekst.clientWidth+1;
        }).map(tekst=>tekst.textContent);
      }));
      assert.deepEqual(kolizje,[],`${plik} ${szerokosc}: tekst poza urządzeniem lub schematem`);
      if(plik==='sieci-it'){
        const polaczenia=await strona.locator('.odbiorcy-sieci').evaluate(element=>{
          const ramka=element.getBoundingClientRect(),pion=getComputedStyle(element,'::before');
          const wezly=[...element.children].map(wezel=>{
            const pole=wezel.getBoundingClientRect(),odgalezienie=getComputedStyle(wezel,'::before');
            return {srodek:pole.y+pole.height/2,x:pole.x+wezel.clientLeft+parseFloat(odgalezienie.left),koniec:pole.x+wezel.clientLeft+parseFloat(odgalezienie.left)+parseFloat(odgalezienie.width),krawedz:pole.x};
          });
          return {gora:ramka.y+parseFloat(pion.top),dol:ramka.bottom-parseFloat(pion.bottom),x:ramka.x+parseFloat(pion.left),wezly};
        });
        assert.ok(Math.abs(polaczenia.dol-polaczenia.wezly.at(-1).srodek)<1.1,'Pion topologii dochodzi dokładnie do ostatniego odbiorcy');
        if(szerokosc>760)assert.ok(Math.abs(polaczenia.gora-polaczenia.wezly[0].srodek)<1.1,'Pion topologii zaczyna się przy pierwszym odbiorcy');
        for(const wezel of polaczenia.wezly){
          assert.ok(Math.abs(wezel.x-polaczenia.x)<1.1,'Każda gałąź dochodzi do pionu');
          assert.ok(Math.abs(wezel.koniec-wezel.krawedz)<1.1,'Każda gałąź dochodzi do karty urządzenia');
        }
      }
      if(plik==='strony-www-hosting'){
        const ekrany=await strona.locator('.urzadzenie-www .ekran-www').evaluateAll(elementy=>elementy.map(element=>{
          const pole=element.getBoundingClientRect();return {proporcja:pole.width/pole.height,wysokosc:pole.height};
        }));
        for(const [numer,oczekiwana] of [16/10,3/4,9/19.5].entries())assert.ok(Math.abs(ekrany[numer].proporcja-oczekiwana)<.01,`Proporcje urządzenia WWW ${numer+1}`);
        assert.ok(ekrany[2].wysokosc<ekrany[1].wysokosc*.75,'Telefon jest wyraźnie mniejszy od tabletu');
        if(szerokosc>760)assert.ok(ekrany[1].wysokosc<ekrany[0].wysokosc,'Na wspólnej podstawie tablet jest niższy od monitora');
        const urzadzenia=await strona.locator('.urzadzenie-www').evaluateAll(elementy=>elementy.map(element=>{const r=element.getBoundingClientRect();return {x:r.x,y:r.y,prawa:r.right,dol:r.bottom};}));
        assert.equal(urzadzenia.length,3,'Komputer, tablet i telefon');
        for(let a=0;a<urzadzenia.length;a++)for(let b=a+1;b<urzadzenia.length;b++){
          const pierwsze=urzadzenia[a],drugie=urzadzenia[b];
          assert.ok(!(pierwsze.x<drugie.prawa&&pierwsze.prawa>drugie.x&&pierwsze.y<drugie.dol&&pierwsze.dol>drugie.y),'Urządzenia nie zasłaniają swoich ekranów');
        }
      }
      assert.ok(await strona.locator('.katalog-pcb').evaluate(element=>getComputedStyle(element).pointerEvents==='none'));
      assert.ok(await strona.locator('.sygnal,.impuls-katalogu').evaluateAll(elementy=>elementy.every(element=>getComputedStyle(element).animationName==='none')));
      // Kursor pozostaje poza menu podczas niezależnego scenariusza klawiatury.
      await strona.mouse.move(0,0);
      const pytanie=strona.locator('summary').first();
      await pytanie.focus();
      assert.notEqual(await pytanie.evaluate(element=>getComputedStyle(element).outlineStyle),'none');
      await strona.keyboard.press('Enter');
      assert.equal(await pytanie.evaluate(element=>element.parentElement.open),true);
      await strona.keyboard.press('Space');
      assert.equal(await pytanie.evaluate(element=>element.parentElement.open),false);
      await strona.keyboard.press('Tab');
      assert.equal(await pytanie.evaluate(element=>element===document.activeElement),false,'Tab opuszcza FAQ');
      if(szerokosc<=900){
        await strona.locator('#otworz-menu').focus();await strona.keyboard.press('Enter');
      }
      await strona.locator('.rozwijanie-uslug').focus();
      await strona.keyboard.press('Escape');
      assert.equal(await strona.locator('.rozwijanie-uslug').getAttribute('aria-expanded'),'false');
      await strona.keyboard.press('Space');
      assert.equal(await strona.locator('.rozwijanie-uslug').getAttribute('aria-expanded'),'true');
      await strona.keyboard.press('Tab');
      assert.ok(await strona.locator('.lista-uslug a').first().evaluate(element=>element===document.activeElement));
      await strona.keyboard.press('Escape');
      if(szerokosc<=900)await strona.keyboard.press('Escape');
      await strona.locator('h1').click();
      await strona.evaluate(()=>scrollTo(0,0));
      await strona.screenshot({path:`${katalog}/${plik}-${szerokosc}.png`,fullPage:true,animations:'disabled'});
      wyniki.push({plik,szerokosc,status:'PASS'});
    }
    // Etap 6 (6.1–6.3, U2, U4, U6, U7, U10, U14, T.2): wspólny szablon pięciu podstron.
    faza.scenariusz='szablon';
    const etykiety=await strona.locator('main .oferta-rozdzial>.mn-etykieta').allInnerTexts();
    assert.deepEqual(etykiety.map(tekst=>tekst.trim().toUpperCase()).slice(-2),['JAK WSPÓŁPRACUJEMY','PYTANIA I ODPOWIEDZI'],`${plik}: kolejność sekcji szablonu`);
    // 6.5 (runda 4): podstrona może mieć jedną sekcję specjalną — po „Co robimy”, przed „Jak współpracujemy”.
    const specjalne=await strona.locator('main .oferta-rozdzial.sekcja-specjalna').count();
    assert.ok(specjalne<=1,`${plik}: najwyżej jedna sekcja specjalna`);
    assert.equal(etykiety.length,3+specjalne,`${plik}: trzy sekcje treści (+ sekcja specjalna) przed paskiem kontaktu`);
    if(['monitoring-alarmy','sieci-it','strony-www-hosting','instalacje-tv-sat'].includes(plik))assert.equal(specjalne,1,`${plik}: sekcja specjalna 6.5`);
    assert.equal(await strona.locator('.oferta-hero .mn-etykieta').count(),1,`${plik}: etykieta HERO z nazwą usługi`);
    if(plik!=='internet')assert.ok((await strona.locator('.karty-uslugi>.karta-uslugi').count())>=3,`${plik}: 3–4 karty „Co robimy”`);
    assert.deepEqual(await strona.locator('.kroki-wspolpracy .krok-numer').allInnerTexts(),['1','2','3','4'],`${plik}: cztery kroki bez zera`);
    assert.ok((await strona.locator('.kroki-wspolpracy .do-uzupelnienia').count())>=1,`${plik}: brakujące fakty oznaczone`);
    const faq=strona.locator('.oferta-faq details').first();
    assert.equal(await faq.locator('summary').evaluate(element=>getComputedStyle(element,'::after').content),'"+"',`${plik}: FAQ z „+”`);
    await faq.locator('summary').click();
    assert.equal(await faq.locator('summary').evaluate(element=>getComputedStyle(element,'::after').content),'"−"',`${plik}: otwarte FAQ z „−”`);
    await faq.locator('summary').click();
    assert.equal(await strona.locator('.pasek-kontaktu').count(),1,`${plik}: jeden pasek kontaktu`);
    assert.equal(await strona.locator('.pasek-kontaktu .kafle-kontaktu>a').count(),3,`${plik}: telefon, e-mail, przycisk`);
    assert.equal(await strona.locator('.pasek-kontaktu a[href="tel:+48608144747"]').count(),1);
    assert.equal(await strona.locator('.pasek-kontaktu a[href="mailto:biuro@mad-net.pl"]').count(),1);
    assert.ok((await strona.locator('.pasek-kontaktu__tekst p:not(.mn-etykieta)').innerText()).length>20,`${plik}: opis pod nagłówkiem paska`);
    const tekstMain=await strona.locator('main').innerText();
    for(const zakazane of ['91 387 45 00','↗','↘','→','◔','wersji demonstracyjnej','Schemat poglądowy','Fotografia ilustracyjna','pracownia.example','portfolio','/ MAD-NET'])assert.ok(!tekstMain.includes(zakazane),`${plik}: niedozwolony tekst „${zakazane}”`);
    assert.equal(await strona.locator('main a[href^="tel:"]:not([href="tel:+48608144747"])').count(),0,`${plik}: jeden numer telefonu`);
    if(plik==='monitoring-alarmy')assert.equal(await strona.locator('main img[src*="usluga-it"]').count(),0,'Monitoring bez zdjęcia serwerowni (U10)');
    if(plik==='strony-www-hosting')assert.ok((await strona.locator('.makieta-www').innerText()).includes('MAD-NET'),'Makieta WWW pokazuje stronę MAD-NET (U14)');
    tytuly.add(await strona.title());opisy.add(await strona.locator('meta[name="description"]').getAttribute('content'));
    await strona.emulateMedia({reducedMotion:'no-preference'});
    if(plik==='internet'){
      assert.ok(await strona.locator('.rack-internetu .rj-link,.rack-internetu .wi').evaluateAll(elementy=>elementy.every(element=>getComputedStyle(element).animationName!=='none')),'Animowane kontrolki transmisji RACK');
    }
    const impuls=strona.locator('.sygnal,.impuls-katalogu').first();
    const przed=await impuls.evaluate(element=>getComputedStyle(element).strokeDashoffset);
    await strona.waitForTimeout(180);
    assert.notEqual(await impuls.evaluate(element=>getComputedStyle(element).strokeDashoffset),przed,`${plik}: ruch sygnału`);
    await strona.emulateMedia({reducedMotion:'reduce'});
    // Klikamy każdą treściową drogę wyjścia, nie tylko sprawdzamy href.
    const linki=await strona.locator('main a').evaluateAll(elementy=>[...new Set(elementy.map(element=>element.getAttribute('href')))]);
    for(const href of linki){
      if(href.startsWith('tel:')){
        assert.equal(href,'tel:+48608144747','Jeden numer telefonu (U4)');
        cele.push({plik,href,status:'PASS'});continue;
      }
      if(href.startsWith('mailto:')){
        assert.equal(href,'mailto:biuro@mad-net.pl','E-mail w pasku kontaktu');
        cele.push({plik,href,status:'PASS'});continue;
      }
      Object.assign(faza,{href,scenariusz:'CTA'});
      await przejdz(strona,`${adres}/${plik}.html`);
      zapis('klik-CTA',{url:strona.url(),href});
      await strona.locator(`main a[href="${href}"]`).filter({visible:true}).first().click();
      const cel=new URL(href,`${adres}/${plik}.html`);
      await strona.waitForURL(cel.href);
      if(cel.hash)assert.equal(await strona.locator(`[id="${cel.hash.slice(1)}"]`).count(),1);
      if(cel.search){
        const technologia=cel.searchParams.get('technologia');
        assert.equal(await strona.locator(`.device-tech-tabs button[data-technology="${technologia}"]`).getAttribute('aria-pressed'),'true');
        assert.equal(await strona.locator('#plans .plan').count(),technologia==='FIBER'?3:5);
      }
      cele.push({plik,href,status:'PASS'});
    }
    faza.scenariusz='prefiks-MAD-NET';
    await przejdz(strona,`${adres}/MAD-NET/${plik}.html`,{waitUntil:'networkidle'});
    assert.equal(await strona.locator('.oferta-hero').count(),1);
    assert.ok(await strona.locator('img').evaluateAll(elementy=>elementy.every(obraz=>obraz.complete&&obraz.naturalWidth>0)));
    console.log(`PASS ${plik}: 9 szerokości, FAQ/klawiatura, animacja/reduced motion, CTA, /MAD-NET/`);
  }
  assert.equal(tytuly.size,5);assert.equal(opisy.size,5);
  for(const wartosc of ['BRAK','lan','<script>']){
    Object.assign(faza,{plik:'cennik',href:wartosc,scenariusz:'nieznana-technologia'});
    await przejdz(strona,`${adres}/cennik.html?technologia=${encodeURIComponent(wartosc)}`);
    assert.equal(await strona.locator('.device-tech-tabs button[data-technology="FIBER"]').getAttribute('aria-pressed'),'true','Nieznana technologia zachowuje wybór domyślny');
  }
  const dotyk=await przegladarka.newContext({viewport:{width:390,height:650},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  dotyk.on('close',()=>zapis('kontekst-close',{kontekst:'mobile'}));
  const telefon=await dotyk.newPage();obserwuj(telefon,'mobile');
  for(const plik of strony){
    Object.assign(faza,{plik,szerokosc:390,href:null,scenariusz:'dotyk'});
    await przejdz(telefon,`${adres}/${plik}.html`);
    if(plik==='internet'){
      await telefon.locator('[data-rack-technologia=FIBER]').tap();
      assert.equal(await telefon.locator('.hero-panel').getAttribute('data-technologia'),'FIBER');
      const przed=await telefon.evaluate(()=>scrollY);
      const pole=await telefon.locator('[data-rack-technologia=FIBER]').boundingBox();
      const sesja=await dotyk.newCDPSession(telefon);
      const x=Math.round(pole.x+pole.width/2),y=Math.round(pole.y+pole.height/2);
      await sesja.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let krok=1;krok<=12;krok++){
        await sesja.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-krok*15}]});
        await telefon.waitForTimeout(20);
      }
      await sesja.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await telefon.waitForTimeout(300);await sesja.detach();
      assert.ok(await telefon.evaluate(()=>scrollY)>przed,'Gest nad RACK przewija stronę');
      assert.equal(await telefon.locator('.hero-panel').getAttribute('data-technologia'),'FIBER','Scroll zachowuje wybór');
      await telefon.locator('[data-rack-technologia=AIR]').tap();
      assert.equal(await telefon.locator('.hero-panel').getAttribute('data-technologia'),'AIR');
    }
    await telefon.locator('#otworz-menu').tap();await telefon.locator('.rozwijanie-uslug').tap();
    assert.equal(await telefon.locator('.rozwijanie-uslug').getAttribute('aria-expanded'),'true');
    const r=await telefon.locator('#nawigacja').boundingBox();assert.ok(r.y+r.height<=651);
    await telefon.locator('#otworz-menu').tap();
    await telefon.locator('summary').first().tap();
    assert.equal(await telefon.locator('details').first().evaluate(element=>element.open),true);
    zapis('tap-CTA',{url:telefon.url()});await telefon.locator('.oferta-hero .mn-przycisk').tap();
    await telefon.waitForURL(new URL(plik==='internet'?'./cennik.html#kontakt':'./kontakt.html',`${adres}/${plik}.html`).href);
  }
  zapis('zamykanie-mobile',{aktywne:[...aktywne.values()],strony:[...stanStron.values()]});await dotyk.close();
  assert.deepEqual(bledy,[]);assert.deepEqual(konsola,[]);assert.deepEqual(zasoby,[]);
  console.log('PASS pięć stron: 45 układów, dotyk/klawiatura, CTA, brak błędów JS/konsoli/HTTP');
}finally{
  await writeFile(`${katalog}/wyniki.json`,JSON.stringify({wyniki,cele,bledy,konsola,zasoby},null,2));
  faza.scenariusz='sprzatanie';zapis('zamykanie',{aktywne:[...aktywne.values()],strony:[...stanStron.values()],serwerExit:serwer.exitCode});
  await przegladarka?.close();
  const wyjscie=new Promise(zakoncz=>serwerZakonczony?zakoncz():serwer.once('exit',zakoncz));serwer.kill();await wyjscie;
  await mkdir('test-results/finalizacja',{recursive:true});
  await writeFile('test-results/finalizacja/oferta-network.json',JSON.stringify({sha:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),shaZdarzenia:process.env.GITHUB_SHA||null,platforma:process.platform,wersjaPrzegladarki,zdarzeniaSieci},null,2));
}
