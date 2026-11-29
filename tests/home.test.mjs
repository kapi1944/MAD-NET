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

// Redesign UI (docs/ui-redesign/WDROZENIE.md) świadomie zmienia main cennika, formularz, HERO i sekcje strony głównej.
// Zamiast zamrożonych skrótów całych plików zostaje ochrona danych handlowych: 13 pakietów, ceny i opłaty.
test('cennik: dane handlowe (PLAN_DATA, ceny, opłaty) bez zmian', () => {
  const daneBazowe = execFileSync('git', ['show', '1987ad3aa8a65fd1aa86f077af1addf3225bb228:assets/js/cennik.js'], {encoding:'utf8'}).replaceAll('\r\n', '\n');
  assert.equal(czytaj('assets/js/cennik.js').toString().replaceAll('\r\n', '\n').split('const TITLES=')[0], daneBazowe.split('const TITLES=')[0], '13 pakietów, ceny i opłaty bez zmian');
});

test('HOME: wspólny nagłówek i trzy karty technologii', () => {
  assert.match(html,/wspolny-naglowek/);
  assert.match(html,/wspolna-stopka/);
  assert.equal((html.match(/class="technologia-karta /g)||[]).length,3);
});

// Etap 2 (docs/ui-redesign/WDROZENIE.md): treść <main> strony głównej.
const glowna = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

test('HOME etap 2.4: „do X Mbit/s” = maksimum z PLAN_DATA, bez cen w kartach', async () => {
  const {runInNewContext} = await import('node:vm');
  const kod = czytaj('assets/js/cennik.js').toString().split('const TITLES=')[0];
  const dane = runInNewContext(`${kod};PLAN_DATA`);
  const wpisy = [...glowna.matchAll(/data-predkosc-max="(LAN|FIBER|AIR)">(\d+)</g)];
  assert.equal(wpisy.length, 6, 'karta technologii + chip w bento dla każdej technologii');
  for (const [, technologia, wartosc] of wpisy) {
    assert.equal(Number(wartosc), Math.max(...dane[technologia].map(pakiet => pakiet.down)), technologia);
  }
  assert.doesNotMatch(glowna, /\bzł\b/, 'ceny tylko w cenniku');
});

test('HOME etap 2: jeden telefon, bez strzałek, bez kart-cytatów i odznaki GPS', () => {
  assert.doesNotMatch(html, /91 387 45 00|913874500/, 'U4: numer 91 387 45 00 usunięty');
  assert.ok(glowna.includes('href="tel:+48608144747"'));
  assert.match(glowna, /608 144 747/);
  assert.doesNotMatch(glowna, /↗|↘|#ik-strzalka/, 'U6: ikony zamiast strzałek');
  assert.doesNotMatch(glowna, /cudzyslow|sekcja-relacje|class="relacja"/, 'U11: bez kart-cytatów');
  assert.doesNotMatch(glowna, /mapa-gps-badge|wybrane-wspolrzedne|WSPÓŁRZĘDNE|GPS/, 'T.5: mapa bez odznaki i współrzędnych');
  assert.doesNotMatch(glowna, /potwierdzamy indywidualnie/, 'T.2: bez dopisków poza cennikiem i formularzem');
  assert.doesNotMatch(glowna, /class="zaleta"|obszar-atuty/, 'U12: każdy atut raz');
  assert.equal((glowna.match(/class="powod"/g) || []).length, 4);
  const proces = glowna.match(/id="jak-dzialamy"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...proces.matchAll(/class="numer-kroku" aria-hidden="true">([0-9]+)</g)].map(wynik => wynik[1]), ['1', '2', '3', '4']);
  assert.equal((proces.match(/<svg viewBox="0 0 320 200"/g) || []).length, 4);
  assert.doesNotMatch(proces, /do-uzupelnienia|Dobieramy najlepsze|Sprawna instalacja/, 'U16: konkretne opisy bez deklarowania nieustalonych terminów');
});

test('HOME etap 2.1/2.6: pole miejscowości z zasieg.js i przejście do formularza', () => {
  assert.ok(html.indexOf('./assets/js/zasieg.js') > 0 && html.indexOf('./assets/js/zasieg.js') < html.indexOf('./assets/js/home.js'), 'zasieg.js przed home.js');
  assert.match(glowna, /<form class="hero-sprawdz" id="sprawdz-zasieg" action="\.\/cennik\.html#kontakt" method="get"/, 'bez JS: GET cennik.html?miejscowosc=…#kontakt');
  assert.match(glowna, /<label[^>]+for="hero-miejscowosc">Twoja miejscowość<\/label>/);
  assert.match(glowna, /id="hero-miejscowosc" name="miejscowosc"/);
  const js = czytaj('assets/js/home.js').toString();
  assert.ok(js.includes('Działamy w Twojej okolicy — wyślij zapytanie, potwierdzimy adres.'));
  assert.ok(js.includes('Ta miejscowość wymaga sprawdzenia — wyślij zapytanie, zweryfikujemy lokalizację.'));
  assert.ok(js.includes('madnetSprawdzZasieg'));
  assert.match(js, /cennik\.html\?miejscowosc=\$\{encodeURIComponent\(nazwa\)\}#kontakt/);
});

