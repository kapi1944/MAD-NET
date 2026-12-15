/* Kompilacja statyczna bez zależności: kopiowanie zweryfikowanej strony. */
import { cp, mkdir, rm, readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { BAZA_DOMYSLNA, wczytajMiejscowosci, wzbogacStrone, robotsTxt, sitemapXml, llmsTxt } from './seo.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const strony = {
  'index.html': ['<html lang="pl">', 'id="tytul-glowny"', 'id="nawigacja"', 'id="mapa-ramka"', './assets/css/home.css', './assets/js/home.js'],
  'cennik.html': ['id="cennik"', 'id="oplaty"', 'id="kontakt"', 'id="hero-rack-stage"', 'id="availability-form"', './assets/css/styles.css', './assets/css/hero-hybryda.css'],
  'uslugi.html': ['baner-uslugi', 'Usługi MAD-NET', './assets/css/uslugi.css'],
  'kontakt.html': ['id="telefon"', 'href="tel:+48608144747"', 'id="godziny"', 'id="dane-firmy"', 'href="./cennik.html#kontakt"', './assets/css/kontakt.css'],
  'o-firmie.html': ['id="of-obszar"', 'id="dane-firmy"', 'NIP', 'REGON', './assets/js/zasieg.js', './assets/css/kontakt.css'],
  'mapa-strony.html': ['id="ms-tytul"', 'href="./o-firmie.html"', './assets/css/kontakt.css'],
  'internet.html': ['oferta-hero', 'powiazane-uslugi', './assets/css/oferta.css'],
  'monitoring-alarmy.html': ['oferta-hero', 'powiazane-uslugi', './assets/css/oferta.css'],
  'sieci-it.html': ['oferta-hero', 'powiazane-uslugi', './assets/css/oferta.css'],
  'strony-www-hosting.html': ['oferta-hero', 'powiazane-uslugi', './assets/css/oferta.css'],
  'instalacje-tv-sat.html': ['oferta-hero', 'powiazane-uslugi', './assets/css/oferta.css'],
};
for (const [plik, znaczniki] of Object.entries(strony)) {
  const tresc = await readFile(join(root, plik), 'utf8');
  for (const znacznik of znaczniki) {
    if (!tresc.includes(znacznik)) throw new Error(`${plik}: brak ${znacznik} — budowanie przerwane.`);
  }
  for (const znacznik of ['wspolny-naglowek', 'wspolna-stopka', './assets/css/nawigacja.css', './assets/js/nawigacja.js']) {
    if (!tresc.includes(znacznik)) throw new Error(`${plik}: brak wspólnego elementu ${znacznik}.`);
  }
  if (plik === 'cennik.html') {
    const skrypty = ['cennik.js', 'dostepnosc.js', 'hero-rack.js'].map(nazwa => tresc.indexOf(`src="./assets/js/${nazwa}"`));
    if (skrypty.some((pozycja, numer) => pozycja < 0 || (numer > 0 && pozycja <= skrypty[numer - 1]))) {
      throw new Error('cennik.html: brak skryptów lub niepoprawna kolejność — budowanie przerwane.');
    }
  }
  for (const [, zasob] of tresc.matchAll(/(?:src|href)="(\.\/assets\/[^"#?]+)"/g)) {
    await access(join(root, zasob));
  }
}
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
const baza = (process.env.MADNET_URL || BAZA_DOMYSLNA).replace(/\/+$/, '');
const miejscowosci = await wczytajMiejscowosci(root);
for (const plik of Object.keys(strony)) {
  const html = await readFile(join(root, plik), 'utf8');
  await writeFile(join(dist, plik), wzbogacStrone({ plik, html, baza, miejscowosci }));
}
await writeFile(join(dist, 'robots.txt'), robotsTxt(baza));
await writeFile(join(dist, 'sitemap.xml'), sitemapXml(baza, Object.keys(strony)));
await writeFile(join(dist, 'llms.txt'), llmsTxt(baza, miejscowosci));
await cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true });
console.log(`Gotowe: ${Object.keys(strony).length} stron z allowlisty + dist/assets/ + robots.txt, sitemap.xml, llms.txt (adres bazowy: ${baza})`);
console.log('Uwaga: wysyłka zapytań e-mail wymaga osobno wdrożonego backendu.');
