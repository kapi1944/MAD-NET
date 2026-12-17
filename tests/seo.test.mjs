import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {wzbogacStrone, daneStrukturalne, robotsTxt, sitemapXml, llmsTxt, wczytajMiejscowosci, adresStrony} from '../scripts/seo.mjs';

const korzen = fileURLToPath(new URL('../', import.meta.url));
const baza = 'https://przyklad.test';
const strony = ['index.html', 'cennik.html', 'uslugi.html', 'kontakt.html', 'o-firmie.html', 'mapa-strony.html', 'internet.html', 'monitoring-alarmy.html', 'sieci-it.html', 'strony-www-hosting.html', 'instalacje-tv-sat.html'];

test('każda strona dostaje canonical, Open Graph i poprawny JSON-LD', async () => {
  const miejscowosci = await wczytajMiejscowosci(korzen);
  for (const plik of strony) {
    const html = await readFile(join(korzen, plik), 'utf8');
    const wynik = wzbogacStrone({plik, html, baza, miejscowosci});
    assert.equal(wynik.match(/rel="canonical"/g).length, 1, `${plik}: dokładnie jeden canonical`);
    assert.ok(wynik.includes(`href="${adresStrony(baza, plik)}"`), `${plik}: canonical z adresem bazowym`);
    assert.equal(wynik.match(/property="og:title"/g).length, 1, `${plik}: bez duplikatu og:title`);
    assert.ok(/<title>[^<]{10,}/.test(wynik) && /name="description" content="[^"]{40,}/.test(wynik), `${plik}: tytuł i opis`);
    const bloki = [...wynik.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)];
    assert.equal(bloki.length, 1);
    const typy = JSON.parse(bloki[0][1])['@graph'].map(wezel => wezel['@type']);
    assert.ok(typy.includes('LocalBusiness') && typy.some(typ => /Page$/.test(typ)), `${plik}: ${typy}`);
  }
});

test('dane firmy: pełny opis tylko na stronach firmowych, bez ulicy i bez cen', async () => {
  const miejscowosci = await wczytajMiejscowosci(korzen);
  const html = await readFile(join(korzen, 'kontakt.html'), 'utf8');
  const json = JSON.stringify(daneStrukturalne({plik: 'kontakt.html', html, baza, miejscowosci}));
  assert.ok(json.includes('+48608144747') && json.includes('Trzebiatów') && json.includes('"72-320"'));
  assert.ok(!json.includes('Kamieniecka') && !/streetAddress|"price"|Offer/.test(json), 'adres domowy i ceny poza danymi strukturalnymi');
  assert.equal(JSON.parse(json)['@graph'].filter(w => w.areaServed?.length).length, 1);
});

test('FAQPage powstaje tylko z widocznych pytań, a okruszki dają BreadcrumbList', async () => {
  const miejscowosci = await wczytajMiejscowosci(korzen);
  const html = await readFile(join(korzen, 'internet.html'), 'utf8');
  const graf = daneStrukturalne({plik: 'internet.html', html, baza, miejscowosci})['@graph'];
  const faq = graf.find(w => w['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, (html.match(/<details/g) || []).length);
  assert.ok(faq.mainEntity.every(p => html.includes(p.name)));
  const okruszki = graf.find(w => w['@type'] === 'BreadcrumbList').itemListElement;
  assert.deepEqual(okruszki.map(p => p.name), ['Strona główna', 'Usługi', 'Internet']);
  assert.equal(okruszki.at(-1).item, `${baza}/internet.html`);
});

test('robots, sitemap i llms.txt wskazują wszystkie strony i adres bazowy', async () => {
  const miejscowosci = await wczytajMiejscowosci(korzen);
  assert.match(robotsTxt(baza), /Allow: \/\n[\s\S]*Sitemap: https:\/\/przyklad\.test\/sitemap\.xml/);
  const mapa = sitemapXml(baza, strony);
  for (const plik of strony) assert.ok(mapa.includes(`<loc>${adresStrony(baza, plik)}</loc>`));
  assert.ok(mapa.includes(`<loc>${baza}/</loc>`));
  const llms = llmsTxt(baza, miejscowosci);
  assert.ok(llms.startsWith('# MAD-NET') && llms.includes('608 144 747') && llms.includes(`${baza}/cennik.html`));
  assert.ok(!llms.includes('Kamieniecka'));
});
