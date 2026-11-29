import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const strony = ['index.html','cennik.html','uslugi.html','kontakt.html','internet.html','monitoring-alarmy.html','sieci-it.html','strony-www-hosting.html','instalacje-tv-sat.html'];
const czytaj = plik => readFileSync(new URL(`../${plik}`,import.meta.url),'utf8');
test('nawigacja: dziewięć stron ma wspólne elementy i istniejące względne cele',()=>{
  for(const plik of strony){
    const html = czytaj(plik);
    for(const znacznik of ['wspolny-naglowek','wspolna-stopka','./assets/img/mad-net-logo.png','./assets/css/nawigacja.css','./assets/js/nawigacja.js','aria-controls="lista-uslug"']) assert.ok(html.includes(znacznik),`${plik}: ${znacznik}`);
    assert.doesNotMatch(html,/href="#"|https:\/\/kapi1944\.github\.io/);
    for(const [,cel] of html.matchAll(/<a\b[^>]*href="(\.\/[^"#]+)(?:#[^"]*)?"/g)){
      // o-firmie.html tworzy etap 7; do scalenia link w menu i stopce wskazuje stronę w przygotowaniu.
      if(cel==='./o-firmie.html'&&!existsSync(new URL('../o-firmie.html',import.meta.url)))continue;
      assert.ok(existsSync(new URL(`../${cel.split('?')[0]}`,import.meta.url)),`${plik}: martwy cel ${cel}`);
    }
    for(const [,cel,fragment] of html.matchAll(/<a\b[^>]*href="(?:\.\/([^"#]+))?#([^"$]+)"/g)){
      assert.ok(czytaj((cel||plik).split('?')[0]).includes(`id="${fragment}"`),`${plik}: brak fragmentu ${fragment}`);
    }
  }
  assert.equal((czytaj('uslugi.html').match(/class="baner-uslugi"/g)||[]).length,5);
  for(const plik of strony.slice(4)) assert.match(czytaj(plik),/oferta-hero/);
});
test('nawigacja: nagłówek i stopka etapu 1 (1.1–1.4, U4, U6) są takie same na dziewięciu stronach',()=>{
  const blok=(html,wzor)=>(html.match(wzor)||[''])[0];
  const bezBiezacej=tekst=>tekst.replace(/ aria-current="[^"]*"/g,'');
  let wzorzec;
  for(const plik of strony){
    const html=czytaj(plik).replace(/\r\n/g,'\n');
    const naglowek=blok(html,/<header class="wspolny-naglowek[\s\S]*?<\/header>/);
    const stopka=blok(html,/<footer class="wspolna-stopka">[\s\S]*?<\/footer>/);
    assert.ok(naglowek&&stopka,`${plik}: brak nagłówka lub stopki`);
    const wspolne=naglowek+stopka;
    // U6: bez strzałek i znaków Unicode zamiast ikon; U4: jeden numer telefonu.
    assert.doesNotMatch(wspolne,/[↗↘→☰⌄☎✉]|ik-strzalka/,`${plik}: strzałka lub znak zamiast ikony`);
    assert.doesNotMatch(wspolne,/91 387|913874500/,`${plik}: stary numer`);
    assert.doesNotMatch(wspolne,/Projekt rozwojowy|potwierdzamy indywidualnie|index\.html#o-nas/,`${plik}: tekst roboczy lub stary link O firmie`);
    // 1.1: „Zadzwoń” ze słuchawką na telefonie; na komputerze „Sprawdź dostępność” z pinezką.
    assert.match(naglowek,/naglowek-zadzwon" href="tel:\+48608144747"[^>]*><svg class="mn-ikona"[^>]*><use href="#nav-ik-telefon"\/><\/svg><span>Zadzwoń<\/span>/,`${plik}: przycisk Zadzwoń`);
    assert.match(naglowek,/naglowek-dostepnosc" href="\.\/cennik\.html#kontakt"[^>]*><svg class="mn-ikona"[^>]*><use href="#nav-ik-pin"\/>/,`${plik}: przycisk dostępności`);
    // 1.2: pięć usług z ikoną i jednozdaniowym opisem + „Wszystkie usługi”.
    const lista=blok(naglowek,/<div class="lista-uslug"[\s\S]*?<\/div><\/div>/);
    assert.equal((lista.match(/<a href="[^"]+"[^>]*><svg class="mn-ikona"[^>]*><use href="#nav-ik-[a-z]+"\/><\/svg><span><strong>[^<]+<\/strong><small>[^<]+\.<\/small><\/span><\/a>/g)||[]).length,5,`${plik}: lista usług`);
    assert.match(lista,/class="lista-uslug-wszystkie" href="\.\/uslugi\.html">Wszystkie usługi</);
    assert.match(naglowek,/<a href="\.\/o-firmie\.html">O firmie<\/a>/,`${plik}: O firmie → o-firmie.html`);
    for(const [,id] of wspolne.matchAll(/<use href="#(nav-ik-[a-z]+)"/g))assert.ok(naglowek.includes(`<symbol id="${id}"`),`${plik}: brak symbolu ${id}`);
    // 1.4: cztery kolumny, fakty potwierdzone z STYL_TEKSTOW.md, brakujące jako [do uzupełnienia].
    assert.equal((stopka.match(/class="stopka-kolumna/g)||[]).length,4,`${plik}: cztery kolumny stopki`);
    for(const fakt of ['href="tel:+48608144747">608 144 747','mailto:biuro@mad-net.pl','ul. Kamieniecka 19B/7','72-320 Trzebiatów','NIP 671-103-67-80','REGON 321437754','id="rok"','[do uzupełnienia: godziny pracy biura','Polityka prywatności','Mapa strony','href="./cennik.html">Cennik internetu'])assert.ok(stopka.includes(fakt),`${plik}: stopka bez „${fakt}”`);
    // Te same bloki na każdej stronie (poza aria-current, klasą .brand i przełącznikiem animacji cennika).
    const porownanie=bezBiezacej(naglowek.replace(/^<header[^>]*>/,'').replace(/\s*<button type="button" id="animation-toggle"[\s\S]*?<\/button>/,'').replace('wspolne-logo brand','wspolne-logo'))+bezBiezacej(stopka.replace(/<!--[\s\S]*?-->/g,''));
    if(wzorzec===undefined)wzorzec=porownanie;
    else assert.equal(porownanie,wzorzec,`${plik}: nagłówek/stopka różnią się od index.html`);
  }
  // 1.5 (etap 3): przełącznik „Animacje” nie stoi w nagłówku cennika — cennik.js wstawia go do wspólnej stopki.
  assert.equal((czytaj('cennik.html').match(/id="animation-toggle"/g)||[]).length,0,'Przełącznik animacji poza nagłówkiem cennika');
  assert.match(czytaj('assets/js/cennik.js'),/stopka-animacje[\s\S]*id="animation-toggle"[\s\S]*wspolna-stopka/,'cennik.js wstawia przełącznik animacji do stopki');
});
test('nawigacja: nowe skrypty mają poprawną składnię',()=>{
  for(const plik of ['nawigacja.js','stare-adresy.js']) assert.equal(spawnSync(process.execPath,['--check',fileURLToPath(new URL(`../assets/js/${plik}`,import.meta.url))]).status,0);
});
