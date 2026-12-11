import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const text = path => readFileSync(join(root, path), 'utf8');
const html = text('cennik.html');
const js = text('assets/js/cennik.js');

test('strona główna HOME ma własne zasoby i sekcje', () => {
  const stronaGlowna = text('index.html');
  for (const znacznik of ['<html lang="pl">', 'id="tytul-glowny"', 'id="nawigacja"', 'id="mapa-ramka"', './assets/css/home.css', './assets/js/home.js']) {
    assert.ok(stronaGlowna.includes(znacznik), `HOME: brak ${znacznik}`);
  }
  assert.ok(!stronaGlowna.includes('./assets/css/styles.css'));
  assert.ok(!stronaGlowna.includes('./assets/js/cennik.js'));
  assert.ok(!existsSync(join(root, 'home.html')), 'HOME ma jedno źródło w index.html');
});

test('struktura startowa i poprawne odnośniki do rozdzielonych zasobów', () => {
  for (const file of [
    'assets/css/styles.css', 'assets/js/cennik.js',
    'assets/js/dostepnosc.js', 'assets/js/hero-rack.js',
    'assets/img/mad-net-logo.png',
  ]) {
    assert.ok(existsSync(join(root, file)), `Brak pliku: ${file}`);
    assert.ok(html.includes(`./${file}`), `Brak odnośnika do: ${file}`);
  }
  assert.equal((html.match(/<style>/g) ?? []).length, 0);
  assert.equal((html.match(/<script>/g) ?? []).length, 0);
  assert.ok(!html.includes('data:image/png;base64,'));
});

test('skrypty wykonują się w pierwotnej kolejności', () => {
  const positions = ['cennik.js', 'dostepnosc.js', 'hero-rack.js'].map(name => html.indexOf(`assets/js/${name}`));
  assert.ok(positions.every(v => v > 0));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});

test('oryginalny szablon V18 jest zachowany do porównań i rollbacku', () => {
  const original = text('docs/archiwum/V18_oryginal.html');
  assert.ok(original.includes('rack-device'));
  assert.ok(original.includes('<style>'));
  assert.ok(original.includes('<script>'));
});

test('13 wariantów: 5 LAN, 3 FIBER i 5 AIR', () => {
  for (const [tech, speeds] of Object.entries({
    LAN: [10,20,40,60,80], FIBER: [50,100,300], AIR: [10,20,40,60,80],
  })) {
    for (const speed of speeds) {
      assert.ok(js.includes(`${tech}-${speed}M`), `Brak ${tech}-${speed}M`);
    }
  }
  assert.equal((html.match(/data-rack-tech="(LAN|FIBER|AIR)"/g) ?? []).length, 3);
});

test('zachowano sekcje i formularz, bez fikcyjnego backendu SMTP', () => {
  for (const marker of ['id="cennik"', 'id="oplaty"', 'id="kontakt"', 'id="availability-form"', 'id="hero-rack-stage"']) {
    assert.ok(html.includes(marker), `Brak sekcji: ${marker}`);
  }
  assert.ok(text('assets/js/dostepnosc.js').includes('api/zapytanie.php'));
  assert.ok(!existsSync(join(root, 'api/zapytanie.php')), 'Backend nie powinien być pozornie udostępniony.');
});

test('poprawna składnia JavaScript we wszystkich trzech skryptach', () => {
  for (const file of ['assets/js/cennik.js','assets/js/dostepnosc.js','assets/js/hero-rack.js']) {
    const result = spawnSync(process.execPath, ['--check', join(root, file)], { encoding:'utf8' });
    assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test('Kontakt i O firmie: pełne strony z potwierdzonymi faktami (etap 7)', async () => {
  const { runInNewContext } = await import('node:vm');
  const kontakt = text('kontakt.html');
  const oFirmie = text('o-firmie.html');
  for (const [plik, tresc] of [['kontakt.html', kontakt], ['o-firmie.html', oFirmie]]) {
    // U3, U4: bez ramki „Strona tymczasowa”, jeden numer telefonu.
    assert.doesNotMatch(tresc, /Strona tymczasowa|tymczasowa-informacja|91 387 45 00|\+48913874500/, plik);
    assert.match(tresc, /href="tel:\+48608144747"/, plik);
    assert.match(tresc, /mailto:biuro@mad-net\.pl/, plik);
    assert.match(tresc, /ul\. Kamieniecka 19B\/7, 72-320 Trzebiatów/, plik);
    assert.match(tresc, /671-103-67-80/, plik);
    assert.match(tresc, /321437754/, plik);
    const main = tresc.match(/<main[\s\S]*<\/main>/)[0];
    // U6: ikony znaczące zamiast strzałek; każdy użyty symbol jest zdefiniowany na tej stronie.
    assert.doesNotMatch(main, /[↗↘→]|#ik-strzalka/, `${plik}: strzałki zamiast ikon`);
    for (const [, id] of main.matchAll(/<use href="#([^"]+)"/g)) assert.ok(main.includes(`<symbol id="${id}"`), `${plik}: brak symbolu ${id}`);
    for (const [, cel] of tresc.matchAll(/href="\.\/([^"#?]+)/g)) assert.ok(existsSync(join(root, cel)), `${plik}: martwy cel ${cel}`);
  }
  // 7.1: godziny jako [do uzupełnienia], brak mapy dojazdu (adres domowy, biuro nie przyjmuje interesantów), droga do formularza.
  assert.match(kontakt, /do-uzupelnienia">\[do uzupełnienia: godziny pracy biura\]/);
  assert.doesNotMatch(kontakt, /google\.com\/maps|openstreetmap\.org\/search|Mapa dojazdu/, 'Kontakt: mapa dojazdu przy adresie domowym');
  assert.doesNotMatch(kontakt, /\d{2}\.\d{4,},\s*\d{2}\.\d{4,}|@5\d\.\d+,1\d\./, 'Kontakt: wymyślone współrzędne');
  assert.match(kontakt, /href="\.\/cennik\.html#kontakt"[^>]*>[\s\S]*?Sprawdź dostępność internetu/);
  // 7.2: data założenia i obszar działania zgodny z assets/js/zasieg.js.
  assert.match(oFirmie, /od 18 października 2013/);
  const kontekst = {};
  runInNewContext(text('assets/js/zasieg.js'), kontekst);
  const lista = oFirmie.match(/<ul class="kt-lista" id="of-obszar"[^>]*>([\s\S]*?)<\/ul>/)[1];
  assert.deepEqual([...lista.matchAll(/<li>([^<]+)<\/li>/g)].map(([, nazwa]) => nazwa), Array.from(kontekst.MADNET_ZASIEG.miejscowosci, wpis => wpis.nazwa));
  assert.ok(oFirmie.indexOf('./assets/js/zasieg.js') < oFirmie.lastIndexOf('MADNET_ZASIEG'));
  // 7.4 (runda 4): imię i nazwisko osoby prowadzącej (F6) — tylko w „O firmie”, bez zdjęcia osoby.
  assert.match(oFirmie, /<figure class="kt-osoba"[\s\S]*Grzegorz Madej[\s\S]*<\/figure>/);
  assert.doesNotMatch(oFirmie.match(/<figure class="kt-osoba"[\s\S]*?<\/figure>/)[0], /<img/, '7.4: bez zdjęcia osoby');
  assert.doesNotMatch(kontakt, /Madej|Grzegorz/, 'Kontakt bez danych osobowych');
  // F12: bez zdjęć realizacji, anten i nadajników.
  assert.doesNotMatch(oFirmie, /zdjęcia z realizacji/);
});
