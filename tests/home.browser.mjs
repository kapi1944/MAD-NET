import {wybierzPort,poczekajNaSerwer,uruchomPrzegladarke} from './srodowisko.mjs';
/* HOME V5: technologie, usługi, mapa i ścisła regresja sekcji poza zakresem. */
import assert from 'node:assert/strict';
import {readFile, mkdir, writeFile, access} from 'node:fs/promises';
import {spawn, execFileSync} from 'node:child_process';
import {chromium} from 'playwright-core';

const katalog = 'test-results/home-v5';
await mkdir(katalog, {recursive:true});
const port=await wybierzPort('MADNET_PORT_HOME');
const adres = `http://127.0.0.1:${port}`;
const bazaHero = '201931a';
const oryginal = execFileSync('git', ['show', bazaHero + ':index.html'], {encoding:'utf8'}).replace('./assets/css/home.css', './assets/css/oryginal-home.css').replace('./assets/css/hero.css','./assets/css/oryginal-hero.css');
const oryginalnyCss = execFileSync('git', ['show', bazaHero + ':assets/css/home.css'], {encoding:'utf8'});
const kafelkiTestowe = {
  ciemne: await readFile('tests/fixtures/home-mapa/ciemna.svg'),
  satelitarne: await readFile('tests/fixtures/home-mapa/satelitarna.svg'),
};
const serwer = spawn(process.execPath, ['scripts/serve.mjs', '--root', 'dist', '--no-live'], {
  env:{...process.env, PORT:port}, stdio:['ignore','pipe','pipe'],
});
const wyniki = [], smoke = [], bledy = [], konsola = [], kafelkiLokalne = {satelitarne:0, ciemne:0}, pomiaryZrzutow=[];
let kafelkiAnulowane = 0;
let przegladarka;
let argumentyPrzegladarki=[];

async function przygotuj(strona, url) {
  await strona.goto(url, {waitUntil:'networkidle'});
  await strona.mouse.move(0,0);
  await strona.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach(obraz=>obraz.loading='eager');
    await document.fonts.ready;
    for (let y = 0; y < document.body.scrollHeight; y += 800) {
      scrollTo({top:y,left:0,behavior:'instant'}); await new Promise(koniec => setTimeout(koniec, 30));
    }
    scrollTo({top:0,left:0,behavior:'instant'});
  });
  await strona.waitForFunction(() => [...document.images].every(obraz => obraz.complete && obraz.naturalWidth > 0));
  await strona.evaluate(()=>Promise.all([...document.images].map(obraz=>obraz.decode())));
}

async function porownajPiksele(strona, przed, po) {
  return strona.evaluate(async ([pierwszy, drugi]) => {
    const odczytaj = async kod => {
      const obraz = await createImageBitmap(await (await fetch(`data:image/png;base64,${kod}`)).blob());
      const plotno = document.createElement('canvas'); plotno.width = obraz.width; plotno.height = obraz.height;
      const kontekst = plotno.getContext('2d'); kontekst.drawImage(obraz, 0, 0);
      return {szerokosc:obraz.width, wysokosc:obraz.height, dane:kontekst.getImageData(0, 0, obraz.width, obraz.height).data};
    };
    const a = await odczytaj(pierwszy), b = await odczytaj(drugi);
    if (a.szerokosc !== b.szerokosc || a.wysokosc !== b.wysokosc) return {rozneWymiary:true};
    let roznePiksele = 0, maksymalnaRoznica = 0, lewo=a.szerokosc, prawo=0, gora=a.wysokosc, dol=0;
    for (let i = 0; i < a.dane.length; i += 4) {
      let inny = false;
      for (let j = 0; j < 4; j++) {
        const roznica = Math.abs(a.dane[i+j] - b.dane[i+j]);
        if (roznica) inny = true;
        maksymalnaRoznica = Math.max(maksymalnaRoznica, roznica);
      }
      if (inny) {
        roznePiksele++;const x=(i/4)%a.szerokosc,y=Math.floor(i/4/a.szerokosc);
        lewo=Math.min(lewo,x);prawo=Math.max(prawo,x);gora=Math.min(gora,y);dol=Math.max(dol,y);
      }
    }
    return {szerokosc:a.szerokosc, wysokosc:a.wysokosc, roznePiksele, maksymalnaRoznica,obszar:roznePiksele?{lewo,prawo,gora,dol}:null};
  }, [przed.toString('base64'), po.toString('base64')]);
}

async function zrzutSekcji(strona, selektor) {
  // Ten sam stan wejścia i położenie viewportu w obu porównywanych dokumentach.
  await strona.mouse.move(0,0);
  const cel=await strona.locator(selektor).evaluate(element=>{
    const cel=Math.min(Math.floor(element.getBoundingClientRect().top+scrollY),Math.max(0,document.documentElement.scrollHeight-innerHeight));
    scrollTo({top:cel,left:0,behavior:'instant'});return cel;
  });
  await strona.evaluate(()=>new Promise(koniec=>requestAnimationFrame(()=>requestAnimationFrame(koniec))));
  const pomiar=await strona.locator(selektor).evaluate(element=>{
    const r=element.getBoundingClientRect();
    return {przewiniecie:scrollY,x:r.x,y:r.y,szerokosc:r.width,wysokosc:r.height,zachowanieScroll:getComputedStyle(document.documentElement).scrollBehavior,
      hover:[...document.querySelectorAll(':hover')].map(wezel=>wezel.tagName+'#'+wezel.id+'.'+wezel.className),
      aktywnyElement:document.activeElement?.id||document.activeElement?.tagName};
  });
  assert.ok(Math.abs(pomiar.przewiniecie-cel)<1,'Ustalony viewport zrzutu '+selektor);
  pomiaryZrzutow.push({adres:strona.url(),selektor,cel,...pomiar});
  return strona.locator(selektor).screenshot({animations:'disabled',
    // Mapa online ma niezależną kontrolę geometrii, CSS, treści i interakcji.
    ...(selektor==='.sekcja-obszar'?{mask:[strona.locator('.mapa-otoczenie'),strona.locator('.mapa-ramka')]}:{}),
  });
}

async function zrzutyPozaHero(kontekst,html,szerokosc,styl,selektory,wariant){
  const strona=await kontekst.newPage();
  strona.on('pageerror',blad=>bledy.push(blad.message));
  strona.on('console',wpis=>{if(wpis.type()==='error')konsola.push(wpis.text());});
  try{
    await strona.setViewportSize({width:szerokosc,height:1000});
    const url=`${adres}/porownanie-home-${wariant}.html`;
    // Dotychczasowa normalizacja działa od pierwszego renderowania, bez historii wysokości HERO.
    await strona.route(url,trasa=>trasa.fulfill({body:html.replace('</head>',`<style>${styl}</style></head>`),contentType:'text/html; charset=utf-8'}));
    await przygotuj(strona,url);
    const obrazy=[];
    for(const selektor of selektory)obrazy.push(await zrzutSekcji(strona,selektor));
    return obrazy;
  }finally{await strona.close();}
}

async function geometriaHero(strona) {
  return strona.locator('.sekcja-hero').evaluate(sekcja => {
    const baza = sekcja.getBoundingClientRect();
    return ['h1','.hero-glowne>p','.hero-przyciski','.hero-fotografia','.hero-obraz'].map(selektor => {
      const element = sekcja.querySelector(selektor), r = element.getBoundingClientRect();
      if (!element.getClientRects().length) return {selektor,ukryty:true};
      const styl = getComputedStyle(element);
      return {selektor,x:r.x-baza.x,y:r.y-baza.y,szerokosc:r.width,wysokosc:r.height,font:styl.font,color:styl.color};
    });
  });
}

async function sprawdzHero(strona, szerokosc) {
  const pomiary = await strona.locator('.sekcja-hero').evaluate(sekcja => {
    const prostokat = element => {const r=element.getBoundingClientRect();return {x:r.x,y:r.y,prawa:r.right,dol:r.bottom,szerokosc:r.width,wysokosc:r.height};};
    const tekst=sekcja.querySelector('.hero-glowne'),obraz=sekcja.querySelector('.hero-obraz'),zdjecie=sekcja.querySelector('.hero-latarnia');
    const elementy=[...sekcja.querySelectorAll('h1,.hero-glowne>p,.hero-sprawdz,.hero-przyciski a,.fakt')];
    return {tekst:prostokat(tekst),obraz:prostokat(obraz),zdjecie:{plik:zdjecie.getAttribute('src'),zaladowane:zdjecie.complete&&zdjecie.naturalWidth>0},
      elementy:elementy.map(element=>({...prostokat(element),przewija:element.scrollWidth>element.clientWidth+1})),
      animacja:getComputedStyle(sekcja.querySelector('.pcb-puls')).animationName};
  });
  const kolizja=(a,b)=>a.x<b.prawa&&a.prawa>b.x&&a.y<b.dol&&a.dol>b.y;
  assert.ok(!kolizja(pomiary.tekst,pomiary.obraz),'Fotografia i dekoracje poza tekstem/CTA');
  if(szerokosc<=600)assert.ok(pomiary.obraz.y>=pomiary.tekst.dol,'Na telefonie tekst i CTA przed fotografią');
  assert.equal(pomiary.zdjecie.plik,'./assets/img/home/latarnia-hero.jpg');assert.ok(pomiary.zdjecie.zaladowane);assert.equal(pomiary.animacja,'none');
  for(const element of pomiary.elementy){assert.ok(element.x>=0&&element.prawa<=szerokosc+1,'HERO poza ekranem');assert.ok(!element.przewija,'Tekst/CTA przycięte');}
  for(let numer=1;numer<pomiary.elementy.length;numer++)assert.ok(!kolizja(pomiary.elementy[numer-1],pomiary.elementy[numer]),'Kolizja treści HERO');
  assert.equal(await strona.locator('.hero-boczny,.podpis-lokalny').count(),0);
  // 2.2: krótki pasek faktów zamiast pięciu atutów (atuty są raz, w „Dlaczego MAD-NET”).
  assert.equal(await strona.locator('.zaleta').count(),0);
  assert.equal(await strona.locator('.pasek-faktow .fakt').count(),3);
  // 2.1: pole miejscowości → „Sprawdź” → (ukryty wynik pomijany) → „Zobacz pakiety internetu”.
  await strona.locator('#hero-miejscowosc').focus();
  await strona.keyboard.press('Tab');
  assert.equal(await strona.evaluate(()=>document.activeElement.getAttribute('type')),'submit');
  await strona.keyboard.press('Tab');
  assert.equal(await strona.evaluate(()=>document.activeElement.getAttribute('href')),'./cennik.html#cennik');
  await strona.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await strona.locator('.sciezki-hero .pcb-puls').evaluate(element=>getComputedStyle(element).animationName),'hero-sygnal');
  const przed=await strona.locator('.sciezki-hero .pcb-puls').evaluate(element=>getComputedStyle(element).strokeDashoffset);
  await strona.waitForTimeout(100);
  assert.notEqual(await strona.locator('.sciezki-hero .pcb-puls').evaluate(element=>getComputedStyle(element).strokeDashoffset),przed);
  await strona.emulateMedia({reducedMotion:'reduce'});
}

async function geometriaCennika(strona) {
  return strona.locator('main').evaluate(main => {
    const baza=main.getBoundingClientRect();
    return ['.hero','.rack-box','#hero-tech-panel','#connection-zone','.device-logo','#plans','#comparison-panel','#availability-form'].map(selektor=>{
      const element=main.querySelector(selektor),r=element.getBoundingClientRect(),styl=getComputedStyle(element);
      return {selektor,x:r.x-baza.x,y:r.y-baza.y,szerokosc:r.width,wysokosc:r.height,font:styl.font,color:styl.color};
    });
  });
}

try {
  await poczekajNaSerwer(serwer);
  przegladarka = await uruchomPrzegladarke(chromium,{args:['--disable-gpu','--disable-skia-runtime-opts','--enable-automation']});
  const sesjaPrzegladarki=await przegladarka.newBrowserCDPSession();
  argumentyPrzegladarki=(await sesjaPrzegladarki.send('Browser.getBrowserCommandLine')).arguments.filter(argument=>['--disable-gpu','--disable-skia-runtime-opts','--enable-automation'].includes(argument));
  await sesjaPrzegladarki.detach();
  const kontekst = await przegladarka.newContext({deviceScaleFactor:1, reducedMotion:'reduce'});
  // Regresja używa lokalnych obrazów mapy, niezależnych od dostępności dostawców.
  const kafelkiMapy=/https:\/\/(server\.arcgisonline\.com|a\.basemaps\.cartocdn\.com)\//;
  const podstawKafelek = async trasa => {
    const url = trasa.request().url();
    const jestWarstwaSatelitarna = url.includes('server.arcgisonline.com');
    kafelkiLokalne[jestWarstwaSatelitarna ? 'satelitarne' : 'ciemne']++;
    try {
      await trasa.fulfill({
        status:200,
        contentType:'image/svg+xml',
        body:jestWarstwaSatelitarna ? kafelkiTestowe.satelitarne : kafelkiTestowe.ciemne,
      });
    } catch (blad) {
      const komunikat = String(blad?.message || blad);
      if (/net::ERR_ABORTED|(?:route|request).*aborted/i.test(komunikat)) {
        kafelkiAnulowane++;
        return;
      }
      bledy.push(`Obsługa kafelka ${url}: ${komunikat}`);
    }
  };
  await kontekst.route(kafelkiMapy, podstawKafelek);
  await kontekst.route(`${adres}/assets/css/oryginal-hero.css`, trasa => trasa.fulfill({body:execFileSync('git',['show',bazaHero+':assets/css/hero.css'],{encoding:'utf8'}),contentType:'text/css'}));
  await kontekst.route(`${adres}/assets/css/oryginal-home.css`, trasa => trasa.fulfill({body:oryginalnyCss, contentType:'text/css'}));
  await kontekst.route(`${adres}/oryginal-home-v3.html`, trasa => trasa.fulfill({body:oryginal, contentType:'text/html; charset=utf-8'}));
  // Wzorzec migracji używa aktualnych skryptów: uwzględnia zatwierdzony sprzęt Etapu 05.
  const aktualnyCennik = await readFile('cennik.html','utf8');
  const cennikPrzed = execFileSync('git', ['show', 'a6a146b4fa2bf1d46bbebc38e79f68eaf68f2d9a:index.html'], {encoding:'utf8'})
    .replace(/<link[^>]+href="https:\/\/unpkg.com\/leaflet@1.9.4\/dist\/leaflet.css"[^>]*>/,'<link rel="stylesheet" href="./assets/vendor/leaflet/leaflet.css">')
    .replace('<script src="./assets/js/cennik.js">','<script src="./assets/js/sprzet-fiber.js"></script><script src="./assets/js/cennik.js">')
    .replace('</head>','<link rel="stylesheet" href="./assets/css/sprzet-fiber.css"><link rel="stylesheet" href="./assets/css/dostepnosc.css"></head>')
    .replaceAll('SC/UPC','SC/APC')
    .replace(/<p class="compare-sub">[\s\S]*?<\/p>/,aktualnyCennik.match(/<p class="compare-sub">[\s\S]*?<\/p>/)[0])
    // Formularz 09A ma własną regresję. Pozostała geometria i asercje historyczne pozostają ścisłe.
    .replace(/<section class="contact contact--with-map"[\s\S]*?<\/section>/,aktualnyCennik.match(/<section class="contact contact--with-map"[\s\S]*?<\/section>/)[0]);
  await kontekst.route(`${adres}/oryginal-cennik.html`, trasa => trasa.fulfill({body:cennikPrzed, contentType:'text/html; charset=utf-8'}));
  // Symulacja montowania niezmienionego dist w podkatalogu GitHub Pages.
  await kontekst.route(`${adres}/MAD-NET/**`, async trasa => {
    await trasa.fulfill({response:await trasa.fetch({url:trasa.request().url().replace('/MAD-NET/', '/')})});
  });
  const strona = await kontekst.newPage();
  strona.on('pageerror', blad => bledy.push(blad.message));
  strona.on('console', wpis => {if (wpis.type() === 'error') konsola.push(wpis.text());});
  for (const szerokosc of [320,360,390,430,768,1024,1366,1440,1920]) {
    await strona.setViewportSize({width:szerokosc,height:1000});
    await przygotuj(strona, adres+'/oryginal-home-v3.html');
    await strona.screenshot({path:katalog+'/przed-'+szerokosc+'.png',fullPage:true,animations:'disabled'});
    await przygotuj(strona,adres+'/index.html');
    const kolizjePodpisow=await strona.locator('.napis-mapy').evaluateAll(elementy=>{
      // Ukryte podpisy mniejszych miejscowości (pokazywane po najechaniu) nie biorą udziału w kolizjach.
      const podpisy=elementy.filter(element=>!element.closest('.punkt-mapy').hidden&&getComputedStyle(element).opacity!=='0').map(element=>({nazwa:element.textContent,r:element.getBoundingClientRect()}));
      const kolizje=[];
      for(let a=0;a<podpisy.length;a++)for(let b=a+1;b<podpisy.length;b++){
        const pierwszy=podpisy[a].r,drugi=podpisy[b].r;
        if(pierwszy.left<drugi.right&&pierwszy.right>drugi.left&&pierwszy.top<drugi.bottom&&pierwszy.bottom>drugi.top)kolizje.push([podpisy[a].nazwa,podpisy[b].nazwa]);
      }
      return kolizje;
    });
    assert.deepEqual(kolizjePodpisow,[],'Brak kolizji podpisów mapy '+szerokosc);
    // T.5: mapa bez odznaki GPS i bez współrzędnych.
    assert.equal(await strona.locator('.mapa-gps-badge,#wybrane-wspolrzedne').count(),0,'Mapa bez odznaki GPS i współrzędnych');
    assert.doesNotMatch(await strona.locator('.sekcja-obszar').innerText(),/°N|°E|GPS/,'Mapa bez współrzędnych w treści');
    await sprawdzHero(strona,szerokosc);
    await strona.evaluate(()=>document.activeElement?.blur());
    const geometriaPo=await geometriaHero(strona);
    wyniki.push({strona:'HOME V5',szerokosc,geometriaPo});
    await strona.screenshot({path:katalog+'/po-'+szerokosc+'.png',fullPage:true,animations:'disabled'});
    await strona.locator('.sekcja-hero').screenshot({path:katalog+'/hero-'+szerokosc+'.png',animations:'disabled'});
    // Redesign UI (docs/ui-redesign/WDROZENIE.md): sekcje poza HERO świadomie się zmieniają — porównanie pikselowe z V4 wycofane.
    assert.equal(await strona.locator('.technologia-karta').count(),3);
    assert.equal(await strona.locator('.hero-infrastruktura,.hero-panel,[data-home-technologia],[data-rack-technologia]').count(),0,'HOME bez RACK i panelu technologii');
    const kolizje=await strona.locator('.technologia-karta,.karta-uslugi').evaluateAll(karty=>karty.flatMap(karta=>{
      const obszar=karta.getBoundingClientRect();
      return [...karta.querySelectorAll('h3,p,a')].filter(element=>{
        const r=element.getBoundingClientRect();return r.left<obszar.left-1||r.right>obszar.right+1||element.scrollWidth>element.clientWidth+1;
      }).map(element=>element.textContent);
    }));
    assert.deepEqual(kolizje,[],'Czytelne karty '+szerokosc);
    assert.equal(await strona.locator('.karta-uslugi').count(), 5);
    assert.equal(await strona.evaluate(() => document.documentElement.scrollWidth), szerokosc);
    assert.equal(await strona.locator('.pcb-ornament').count(), 5, 'Ornamenty PCB w 5 sekcjach (bez usuniętej sekcji kart-cytatów)');
    assert.ok(await strona.locator('.pcb-iskra').evaluateAll(elementy => elementy.every(element => getComputedStyle(element).animationName === 'none')));
    assert.ok(await strona.locator('.pcb-ornament').evaluateAll(elementy => elementy.every(element => getComputedStyle(element).pointerEvents === 'none')));
    if (szerokosc < 781) {
      await strona.locator('#otworz-menu').focus(); await strona.keyboard.press('Enter');
      assert.equal(await strona.locator('#otworz-menu').getAttribute('aria-expanded'), 'true');
      await strona.keyboard.press('Escape');
      assert.equal(await strona.locator('#otworz-menu').getAttribute('aria-expanded'), 'false');
    }
    const celeKart = ['internet.html','monitoring-alarmy.html','sieci-it.html','strony-www-hosting.html','instalacje-tv-sat.html'];
    for (let numer = 0; numer < celeKart.length; numer++) {
      const karta = strona.locator('.karta-uslugi').nth(numer);
      assert.equal(await karta.locator('.zdjecie-uslugi').getAttribute('href'), `./${celeKart[numer]}`);
      assert.equal(await karta.locator('.link-karty').getAttribute('href'), `./${celeKart[numer]}`);
    }
    assert.equal(await strona.locator('#modal-tlo').count(), 0);
    assert.equal(await strona.locator('.hero-przyciski a').first().getAttribute('href'), './cennik.html#cennik');
    await strona.locator('.miejscowosci-przyciski [data-miasto="Rewal"]').click();
    assert.equal(await strona.locator('#wybrane-miasto').innerText(), 'Rewal');
    assert.match(await strona.locator('#otworz-w-osm').getAttribute('href'), /54\.08207/);
    for(const miasto of ['Trzebiatów','Mrzeżyno','Rogowo','Rewal','Niechorze','Pogorzelica','Pobierowo']){
      const przycisk=strona.locator('.miejscowosci-przyciski [data-miasto="'+miasto+'"]');
      await przycisk.focus();await strona.keyboard.press('Enter');
      assert.equal(await strona.locator('#wybrane-miasto').innerText(),miasto);
      assert.equal(await przycisk.getAttribute('aria-pressed'),'true');
    }
    await strona.locator('#mapa-dark').click();
    await strona.waitForFunction(() => [...document.querySelectorAll('.mapa-kafelek')].every(obraz => obraz.complete && obraz.naturalWidth > 0));
    assert.equal(await strona.locator('#mapa-dark').getAttribute('aria-pressed'), 'true');
    assert.match(await strona.locator('.mapa-kafelek').first().getAttribute('src'), /cartocdn/);
    await strona.locator('#mapa-satelita').click();
    await strona.waitForFunction(() => [...document.querySelectorAll('.mapa-kafelek')].every(obraz => obraz.complete && obraz.naturalWidth > 0));
    assert.equal(await strona.locator('#mapa-satelita').getAttribute('aria-pressed'), 'true');
    assert.match(await strona.locator('.mapa-kafelek').first().getAttribute('src'), /arcgisonline/);
    const pozycja = () => strona.locator('[data-mapa-miasto="Trzebiatów"]').getAttribute('style');
    const przedZoom = await pozycja();
    await strona.locator('#mapa-przybliz').click(); assert.notEqual(await pozycja(), przedZoom);
    await strona.locator('#mapa-oddal').click(); await strona.locator('#mapa-widok').click();
    await strona.emulateMedia({reducedMotion:'no-preference'});
    const impuls = strona.locator('.pcb-iskra').first();
    assert.equal(await impuls.evaluate(element => getComputedStyle(element).animationName), 'pcb-przeplyw');
    const przedRuchem = await impuls.evaluate(element => getComputedStyle(element).strokeDashoffset);
    await strona.waitForTimeout(150);
    assert.notEqual(await impuls.evaluate(element => getComputedStyle(element).strokeDashoffset), przedRuchem);
    await strona.emulateMedia({reducedMotion:'reduce'});
    console.log(`PASS HOME ${szerokosc}px: HOME V5 bez kolizji; 5 sekcji zgodnych pikselowo; technologie/mapa/PCB/linki`);
  }
  // Redesign UI świadomie zmienia cennik — porównanie pikselowe z oryginałem migracji wycofane;
  // geometrię RACK, porty i przewody sprawdzają testy porty/v20/v21/fiber/led.
  for (const sciezka of ['/', '/index.html', '/cennik.html', '/MAD-NET/', '/MAD-NET/index.html', '/MAD-NET/cennik.html']) {
    const zasoby = [];
    const sledz = odpowiedz => {
      if (odpowiedz.url().startsWith(adres)) zasoby.push({url:odpowiedz.url(), status:odpowiedz.status()});
    };
    strona.on('response', sledz);
    const odpowiedz = await strona.goto(`${adres}${sciezka}`, {waitUntil:'networkidle'});
    assert.equal(odpowiedz.status(), 200, sciezka);
    const czyCennik = sciezka.endsWith('cennik.html');
    const selektory = czyCennik ? ['#hero-rack-stage', '#cennik', '#oplaty', '#availability-form'] : ['#tytul-glowny', '#nawigacja', '#mapa-ramka', '.karta-uslugi'];
    for (const selektor of selektory) assert.ok(await strona.locator(selektor).count(), `${sciezka}: brak selektora ${selektor}`);
    const skrypty = await strona.locator('script[src]').evaluateAll(elementy => elementy.map(element => element.getAttribute('src')));
    assert.deepEqual(skrypty, czyCennik ? ['./assets/js/sprzet-fiber.js', './assets/js/cennik.js', './assets/js/zasieg.js', './assets/js/dostepnosc.js', './assets/js/hero-rack.js', './assets/js/nawigacja.js', './assets/js/wybor-technologii.js'] : ['./assets/js/stare-adresy.js', './assets/js/zasieg.js', './assets/js/home.js', './assets/js/nawigacja.js']);
    assert.equal(await strona.locator(czyCennik ? 'link[href="./assets/css/home.css"]' : 'link[href="./assets/css/styles.css"]').count(), 0);
    assert.ok(zasoby.some(zasob => zasob.url.endsWith('.css')), `${sciezka}: nie pobrano CSS`);
    assert.ok(zasoby.some(zasob => zasob.url.endsWith('.js')), `${sciezka}: nie pobrano JS`);
    assert.ok(zasoby.some(zasob => /\.(png|jpg|svg)$/.test(zasob.url)), `${sciezka}: nie pobrano obrazów`);
    assert.ok(zasoby.every(zasob => zasob.status === 200), `${sciezka}: błąd HTTP zasobu ${JSON.stringify(zasoby)}`);
    smoke.push({sciezka, selektory, zasoby});
    strona.off('response', sledz);
    console.log(`PASS smoke ${sciezka}: selektory i ${zasoby.length} odpowiedzi HTTP 200, rozdzielone CSS/JS`);
  }
  // 2.1 / 2.6: miejscowość z listy → zielony komunikat; spoza listy → pomarańczowy; puste pole → podpowiedź.
  await przygotuj(strona, adres+'/index.html');
  const wynikHero=strona.locator('#hero-wynik'),linkHero=strona.locator('#hero-wynik-link');
  assert.equal(await wynikHero.isVisible(),false,'Wynik ukryty przed sprawdzeniem');
  assert.equal(await strona.locator('#hero-miejscowosci option').count(),38,'Podpowiedzi z zasieg.js');
  await strona.locator('#sprawdz-zasieg button[type=submit]').click();
  assert.equal(await wynikHero.getAttribute('data-stan'),'pusto');
  assert.equal(await strona.locator('#hero-miejscowosc').getAttribute('aria-invalid'),'true');
  assert.equal(await linkHero.isVisible(),false,'Bez miejscowości brak przycisku do formularza');
  await strona.locator('#hero-miejscowosc').fill('szczecin');await strona.keyboard.press('Enter');
  assert.equal(await wynikHero.getAttribute('data-stan'),'do-sprawdzenia');
  assert.equal(await strona.locator('#hero-wynik-tekst').innerText(),'Ta miejscowość wymaga sprawdzenia — wyślij zapytanie, zweryfikujemy lokalizację.');
  assert.equal(await linkHero.getAttribute('href'),'./cennik.html?miejscowosc=szczecin#kontakt');
  await strona.locator('#hero-miejscowosc').fill('rewal ');
  assert.equal(await wynikHero.isVisible(),false,'Zmiana pola czyści poprzedni wynik');
  await strona.locator('#sprawdz-zasieg button[type=submit]').click();
  assert.equal(await wynikHero.getAttribute('data-stan'),'w-zasiegu');
  assert.equal(await strona.locator('#hero-wynik-tekst').innerText(),'Działamy w Twojej okolicy — wyślij zapytanie, potwierdzimy adres.');
  assert.equal(await linkHero.getAttribute('href'),'./cennik.html?miejscowosc=Rewal#kontakt');
  await strona.locator('#hero-miejscowosc').fill('Mrzeżyno');await strona.keyboard.press('Enter');
  assert.equal(await linkHero.getAttribute('href'),'./cennik.html?miejscowosc='+encodeURIComponent('Mrzeżyno')+'#kontakt');
  await linkHero.focus();await strona.keyboard.press('Enter');
  await strona.waitForURL('**/cennik.html?miejscowosc=*#kontakt');
  assert.equal(new URL(strona.url()).searchParams.get('miejscowosc'),'Mrzeżyno');
  assert.equal(await strona.locator('#availability-form').count(),1,'Przycisk wyniku prowadzi do formularza');
  await strona.waitForTimeout(900);
  assert.ok(await strona.locator('#kontakt').evaluate(element=>element.getBoundingClientRect().top>=document.querySelector('.wspolny-naglowek').getBoundingClientRect().bottom-1),'Hash kontaktu uwzględnia nagłówek');
  await przygotuj(strona, adres+'/index.html');
  await strona.locator('.hero-przyciski a').first().click();await strona.waitForURL('**/cennik.html#cennik');
  assert.equal(await strona.locator('#cennik').count(),1,'Drugie CTA prowadzi do pakietów');
  await strona.waitForTimeout(900);
  assert.ok(await strona.locator('#cennik').evaluate(element=>element.getBoundingClientRect().top>=document.querySelector('.wspolny-naglowek').getBoundingClientRect().bottom-1),'Hash cennika uwzględnia nagłówek');
  for(const technologia of ['LAN','FIBER','AIR']){
    await przygotuj(strona,adres+'/index.html');
    await strona.locator('.technologia-karta>a[href*="technologia='+technologia+'"]').click();
    await strona.waitForURL('**/cennik.html?technologia='+technologia+'#cennik');
    assert.equal(await strona.locator('.device-tech-tabs [data-technology='+technologia+']').getAttribute('aria-pressed'),'true');
  }
  const dotyk=await przegladarka.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await dotyk.route(kafelkiMapy, podstawKafelek);
  const telefon=await dotyk.newPage();
  telefon.on('pageerror',blad=>bledy.push(blad.message));
  await przygotuj(telefon,adres+'/index.html');
  assert.equal(await telefon.locator('.medium-air rect').count(),0,'AIR bez portów');
  assert.equal(await telefon.locator('.mapa-podklad').evaluate(element=>getComputedStyle(element).touchAction),'pan-y');
  await telefon.locator('.hero-fotografia').scrollIntoViewIfNeeded();
  const przedPrzewijaniem=await telefon.evaluate(()=>scrollY);
  const pole=await telefon.locator('.hero-fotografia').boundingBox();
  const sesjaDotyku=await dotyk.newCDPSession(telefon);
  const x=Math.round(pole.x+pole.width/2),y=Math.round(pole.y+pole.height/2);
  await sesjaDotyku.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let krok=1;krok<=12;krok++){
    await sesjaDotyku.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-krok*15}]});
    await telefon.waitForTimeout(20);
  }
  await sesjaDotyku.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await telefon.waitForTimeout(400);
  assert.ok(await telefon.evaluate(()=>scrollY)>przedPrzewijaniem);
  await sesjaDotyku.detach();
  await dotyk.close();
  console.log('PASS HERO miejscowość: zielony/pomarańczowy/pusty wynik, klawiatura → cennik.html?miejscowosc=…#kontakt; kliknięcie → pakiety');
  await assert.rejects(access('dist/docs/archiwum/MAD-NET_HOME_V3_JEDEN_PLIK_ORIGINAL.html'));
  await assert.rejects(access('dist/home.html'));
  assert.ok(kafelkiLokalne.ciemne > 0, 'Załadowano lokalne kafelki warstwy ciemnej');
  assert.ok(kafelkiLokalne.satelitarne > 0, 'Załadowano lokalne kafelki warstwy satelitarnej');
  assert.deepEqual(bledy, []); assert.deepEqual(konsola, []);
  console.log('PASS dwie strony w dist, zasoby HOME pod /MAD-NET/, archiwum poza dist, brak błędów JS/konsoli');
} finally {
  await writeFile(`${katalog}/wyniki.json`, JSON.stringify({wyniki, smoke, bledy, konsola, pomiaryZrzutow, argumentyPrzegladarki, kafelkiLokalne, kafelkiAnulowane}, null, 2));
  await przegladarka?.close(); serwer.kill();
}
