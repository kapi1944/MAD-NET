import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync, execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const czytaj = plik => readFileSync(new URL(`../${plik}`, import.meta.url));
const skrot = dane => createHash('sha256').update(dane).digest('hex');
const oryginal = czytaj('docs/archiwum/MAD-NET_HOME_V3_JEDEN_PLIK_ORIGINAL.html');
const html = czytaj('index.html').toString('utf8');

test('HOME: archiwum i obrazy zachowują oryginalne bajty i MIME V3', () => {
  assert.equal(skrot(oryginal), 'ceeef68c1d719bb37c161aa8df4c3c0a3395c7123da5e3f70571a6806dded99d');
  const obrazy = JSON.parse(czytaj('docs/integracja-home-v3/01-obrazy.json'));
  const osadzone = [...oryginal.toString('utf8').matchAll(/data:([^;,]+);base64,([A-Za-z0-9+/=]+)/g)];
  assert.equal(obrazy.length, 10);
  for (const obraz of obrazy) {
    const bajty = czytaj(obraz.plik);
    assert.equal(skrot(bajty), obraz.sha256);
    assert.equal(bajty.length, obraz.bajty);
    assert.ok(osadzone.some(([, mime, kod]) => mime === obraz.mime && Buffer.from(kod, 'base64').equals(bajty)));
    if (obraz.mime === 'image/png') assert.equal(bajty.subarray(1, 4).toString(), 'PNG');
    if (obraz.mime === 'image/jpeg') assert.equal(bajty.subarray(0, 3).toString('hex'), 'ffd8ff');
    if (obraz.mime === 'image/svg+xml') assert.match(bajty.toString(), /<svg/);
  }
});

test('HOME: osobne zasoby, język polski, brak zależności od stylów cennika', () => {
  assert.match(html, /<html lang="pl">/);
  assert.ok(html.includes('./assets/css/home.css'));
  assert.ok(html.includes('./assets/js/home.js'));
  assert.doesNotMatch(html, /data:|<style\b|<script\s*>|assets\/css\/styles\.css/);
  const css = czytaj('assets/css/home.css').toString();
  assert.doesNotMatch(css, /data:|@import/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /pointer-events:none/);
  assert.equal(spawnSync(process.execPath, ['--check', fileURLToPath(new URL('../assets/js/home.js', import.meta.url))]).status, 0);
});

test('cennik: specjalistyczny main i chronione moduły pozostają zgodne z baseline', () => {
  const manifest = JSON.parse(czytaj('docs/integracja-home-v3/dowody/manifest-cennika.json'));
  // Kontrakt portów, pionowych przewodów i lokalnej biblioteki mapy po konsolidacji.
  const skrotyEtapu05 = {
  "assets/css/hero-hybryda.css": "32c7bdc0a97e5c24f5989c1ed00d2bb4246d24cc92b8540433db0f5ad80ba8ea",
  "assets/css/styles.css": "bc240edf958d0f1044ab895d7e9e64776c9003d7713a3c2f46ecfb46dfb6105d",
  "assets/js/cennik.js": "92b90582c47ad72d47b7fe476dc43202b185bf9eb5d08b6baaad70cda37e6c20",
  "assets/js/hero-rack.js": "4c11a7d6bdc8da3ac38af32bcd09cd50d54dec15b647d4d56ffa1d424e8e91aa",
  "assets/js/dostepnosc.js": "625b0137409ecf4a6a250eeface2932f3ea5fd819e0d1b4058547b8bf6842132"
};
  for (const wpis of manifest.filter(wpis => wpis.plik.startsWith('assets/'))) {
    // Git może zmieniać końce linii tekstu między Windows a Linux.
    const bajty = czytaj(wpis.plik === 'index.html' ? 'cennik.html' : wpis.plik);
    if (skrotyEtapu05[wpis.plik]) {
      assert.equal(skrot(bajty.toString().replaceAll('\r\n', '\n')), skrotyEtapu05[wpis.plik], wpis.plik);
    } else {
      assert.ok([wpis.sha256Git, wpis.sha256Lokalny].includes(skrot(/\.(css|js|svg)$/.test(wpis.plik) ? bajty.toString().replaceAll('\r\n', '\n') : bajty)), wpis.plik);
    }
  }
  const przed = execFileSync('git', ['show', '603ecb6b34509db80b46d659b0eeb1368eb2f275:cennik.html'], {encoding:'utf8'});
  const opisEtapu05 = "<p class=\"compare-sub\">Zaznacz dowolną liczbę technologii — jedną, dwie lub wszystkie trzy. Wybrane cenniki pojawią się poniżej, jeden pod drugim, z oddzielnymi kolorami i pełnymi parametrami. Diody ACT w portach LAN i FIBER oraz symbole Wi-Fi w tabeli AIR pokazują tempo odpowiadające prędkości pakietu.</p>";
  const opisBazowy = przed.match(/<p class="compare-sub">[\s\S]*?<\/p>/)[0];
  const daneBazowe = execFileSync('git', ['show', '1987ad3aa8a65fd1aa86f077af1addf3225bb228:assets/js/cennik.js'], {encoding:'utf8'}).replaceAll('\r\n', '\n');
  assert.equal(czytaj('assets/js/cennik.js').toString().replaceAll('\r\n', '\n').split('const TITLES=')[0], daneBazowe.split('const TITLES=')[0], '13 pakietów, ceny i opłaty bez zmian');
  const main = tresc => tresc.match(/<main>[\s\S]*?<\/main>/)[0].replaceAll('\r\n', '\n');
  // Zatwierdzony zakres 09A: nowy wzorzec wyłącznie formularza, reszta main nadal identyczna.
  const sekcjaFormularza=/<section class="contact contact--with-map"[\s\S]*?<\/section>/;
  const aktualnyCennik=czytaj('cennik.html').toString();
  assert.equal(skrot(aktualnyCennik.match(sekcjaFormularza)[0].replaceAll('\r\n','\n')),'4e67449a182c0b8562cfa500fe49dd7532ee0d40b8f480e1b3810e8e65e43df9','Zatwierdzony formularz 09A');
  assert.equal(skrot(czytaj('assets/css/dostepnosc.css').toString().replaceAll('\r\n','\n')),'90e862954569c471d1354563d76ca01aa9ea22c8d6044bc58111204503771f73','Lokalne style formularza 09A');
  assert.equal(main(aktualnyCennik.replace(sekcjaFormularza,przed.match(sekcjaFormularza)[0]).replace(opisEtapu05, opisBazowy).replace('Krok 1: Wybierz technologię','TECHNOLOGIA INTERNETU').replace('Krok 2: Wybierz czas umowy','UMOWA').replaceAll('SC/APC', 'SC/UPC')), main(przed));
});


test('HOME V5: nawigacja, stopka i sekcje poza zakresem zachowują treść', () => {
  const baza = execFileSync('git', ['show', '201931a:index.html'], {encoding:'utf8'});
  for(const klasa of ['sekcja-powody','sekcja-proces','sekcja-relacje','sekcja-kontakt']){
    const wyrazenie=new RegExp('<section class="[^">]*'+klasa+'[\\s\\S]*?<\\/section>');
    assert.equal(html.match(wyrazenie)[0].replaceAll('\r\n','\n'),baza.match(wyrazenie)[0].replaceAll('\r\n','\n'),klasa);
  }
  for(const znacznik of ['header','footer']){
    const wyrazenie=new RegExp('<'+znacznik+'[\\s\\S]*?<\\/'+znacznik+'>');
    assert.equal(html.match(wyrazenie)[0].replaceAll('\r\n','\n'),baza.match(wyrazenie)[0].replaceAll('\r\n','\n'),znacznik);
  }
  assert.match(html,/Internet\.<br><span>Po sąsiedzku\./);
  assert.equal((html.match(/class="technologia-karta /g)||[]).length,3);
  assert.match(html,/cennik.html\?technologia=FIBER#cennik/);
});
