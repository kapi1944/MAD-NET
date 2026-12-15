/* SEO i widoczność w wyszukiwarkach oraz odpowiedziach AI — generowane w buildzie.
 * Adres bazowy: zmienna MADNET_URL (domyślnie https://mad-net.pl). Zmienić dopiero po potwierdzeniu domeny.
 * Dane strukturalne opisują wyłącznie fakty widoczne na stronie; ceny celowo pominięte do czasu weryfikacji cennika. */
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

export const BAZA_DOMYSLNA = 'https://mad-net.pl';

const FIRMA = Object.freeze({
  nazwa: 'MAD-NET',
  telefon: '+48608144747',
  telefonCzytelny: '608 144 747',
  email: 'biuro@mad-net.pl',
  zalozona: '2013-10-18',
  miejscowosc: 'Trzebiatów',
  kod: '72-320',
  wojewodztwo: 'zachodniopomorskie',
  nip: '6711036780',
  regon: '321437754',
});

const USLUGI = Object.freeze({
  'internet.html': { nazwa: 'Internet LAN, FIBER i AIR', typ: 'Dostęp do internetu' },
  'monitoring-alarmy.html': { nazwa: 'Monitoring, alarmy i kontrola dostępu', typ: 'Monitoring i systemy alarmowe' },
  'sieci-it.html': { nazwa: 'Sieci LAN, Wi-Fi i usługi IT', typ: 'Sieci komputerowe i usługi IT' },
  'strony-www-hosting.html': { nazwa: 'Projektowanie stron WWW i hosting', typ: 'Strony internetowe i hosting' },
  'instalacje-tv-sat.html': { nazwa: 'Instalacje antenowe TV i SAT', typ: 'Instalacje telewizyjne i satelitarne' },
});

const ucieknij = tekst => String(tekst).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const odkodujHtml = tekst => String(tekst)
  .replace(/<[^>]*>/g, '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'")
  .replace(/\s+/g, ' ').trim();

export function adresStrony(baza, plik) {
  return plik === 'index.html' ? `${baza}/` : `${baza}/${plik}`;
}

export async function wczytajMiejscowosci(korzen) {
  await import(pathToFileURL(join(korzen, 'assets/js/zasieg.js')).href);
  const zasieg = globalThis.MADNET_ZASIEG;
  if (!zasieg?.miejscowosci?.length) throw new Error('SEO: brak listy miejscowości w assets/js/zasieg.js.');
  return zasieg.miejscowosci.map(wpis => wpis.nazwa);
}

function okruszki(html, baza) {
  const nav = html.match(/<nav class="okruszki"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nav) return null;
  const pozycje = [];
  for (const dopasowanie of nav[1].matchAll(/<a\s+[^>]*href="\.\/([^"#]*)"[^>]*>([\s\S]*?)<\/a>|<span[^>]*aria-current="page"[^>]*>([\s\S]*?)<\/span>/g)) {
    const [, href, nazwaLinku, nazwaBiezacej] = dopasowanie;
    pozycje.push({ nazwa: odkodujHtml(nazwaLinku ?? nazwaBiezacej), href: nazwaBiezacej !== undefined ? null : href });
  }
  return pozycje.length ? pozycje : null;
}

function pytania(html) {
  const wynik = [];
  for (const [, pytanie, odpowiedz] of html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*([\s\S]*?)<\/details>/g)) {
    const q = odkodujHtml(pytanie), a = odkodujHtml(odpowiedz);
    if (q && a) wynik.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } });
  }
  return wynik;
}

export function daneStrukturalne({ plik, html, baza, miejscowosci }) {
  const idFirmy = `${baza}/#firma`;
  const url = adresStrony(baza, plik);
  const tytul = odkodujHtml((html.match(/<title>([^<]*)<\/title>/) || [, ''])[1]);
  // Ulicy (adres domowy) nie powielamy w danych strukturalnych, nawet jeśli jest w meta opisie.
  const opis = odkodujHtml((html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]).replace(/ul\.\s+[^,]+,\s*/g, '');
  const graf = [];
  const firmaPelna = {
    '@type': 'LocalBusiness',
    '@id': idFirmy,
    name: FIRMA.nazwa,
    url: `${baza}/`,
    logo: `${baza}/assets/img/home/logo.png`,
    image: `${baza}/assets/img/home/logo.png`,
    description: 'Lokalny operator internetu LAN, FIBER i AIR oraz usługi IT, monitoring, strony WWW i instalacje TV/SAT w Trzebiatowie i okolicy.',
    telephone: FIRMA.telefon,
    email: FIRMA.email,
    foundingDate: FIRMA.zalozona,
    taxID: FIRMA.nip,
    vatID: `PL${FIRMA.nip}`,
    address: { '@type': 'PostalAddress', addressLocality: FIRMA.miejscowosc, postalCode: FIRMA.kod, addressRegion: FIRMA.wojewodztwo, addressCountry: 'PL' },
    areaServed: miejscowosci.map(nazwa => ({ '@type': 'City', name: nazwa })),
    knowsAbout: ['internet światłowodowy FIBER', 'internet LAN', 'internet radiowy AIR', 'monitoring wizyjny', 'sieci komputerowe', 'strony internetowe', 'instalacje antenowe TV i SAT'],
    contactPoint: { '@type': 'ContactPoint', contactType: 'obsługa klienta i zapytania o dostępność', telephone: FIRMA.telefon, email: FIRMA.email, availableLanguage: 'pl' },
  };
  if (['index.html', 'kontakt.html', 'o-firmie.html'].includes(plik)) graf.push(firmaPelna);
  else graf.push({ '@type': 'LocalBusiness', '@id': idFirmy, name: FIRMA.nazwa, url: `${baza}/` });
  if (plik === 'index.html') {
    graf.push({ '@type': 'WebSite', '@id': `${baza}/#witryna`, url: `${baza}/`, name: FIRMA.nazwa, inLanguage: 'pl-PL', publisher: { '@id': idFirmy } });
  }
  const strona = { '@type': plik === 'kontakt.html' ? 'ContactPage' : plik === 'o-firmie.html' ? 'AboutPage' : 'WebPage', '@id': `${url}#strona`, url, name: tytul, description: opis, inLanguage: 'pl-PL', isPartOf: { '@id': `${baza}/#witryna` }, about: { '@id': idFirmy } };
  graf.push(strona);
  const sciezka = okruszki(html, baza);
  if (sciezka) {
    graf.push({
      '@type': 'BreadcrumbList',
      itemListElement: sciezka.map((pozycja, numer) => ({
        '@type': 'ListItem', position: numer + 1, name: pozycja.nazwa,
        item: pozycja.href === null ? url : adresStrony(baza, pozycja.href || 'index.html'),
      })),
    });
  }
  if (USLUGI[plik]) {
    graf.push({ '@type': 'Service', '@id': `${url}#usluga`, name: USLUGI[plik].nazwa, serviceType: USLUGI[plik].typ, description: opis, url, provider: { '@id': idFirmy }, areaServed: { '@type': 'AdministrativeArea', name: 'Trzebiatów i okolice, powiat gryficki i kołobrzeski' } });
  }
  const faq = pytania(html);
  if (faq.length) graf.push({ '@type': 'FAQPage', mainEntity: faq });
  return { '@context': 'https://schema.org', '@graph': graf };
}

/** Wstawia canonical, Open Graph, Twitter Card i JSON-LD tuż przed </head>; nie duplikuje istniejących znaczników. */
export function wzbogacStrone({ plik, html, baza, miejscowosci }) {
  const url = adresStrony(baza, plik);
  const tytul = odkodujHtml((html.match(/<title>([^<]*)<\/title>/) || [, ''])[1]);
  const opis = odkodujHtml((html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]);
  const jest = wzor => wzor.test(html);
  const linie = [];
  if (!jest(/rel="canonical"/)) linie.push(`<link rel="canonical" href="${ucieknij(url)}">`);
  if (!jest(/property="og:title"/)) linie.push(`<meta property="og:title" content="${ucieknij(tytul)}">`);
  if (!jest(/property="og:description"/) && opis) linie.push(`<meta property="og:description" content="${ucieknij(opis)}">`);
  if (!jest(/property="og:type"/)) linie.push('<meta property="og:type" content="website">');
  linie.push(`<meta property="og:url" content="${ucieknij(url)}">`);
  linie.push('<meta property="og:site_name" content="MAD-NET">');
  linie.push('<meta property="og:locale" content="pl_PL">');
  linie.push(`<meta property="og:image" content="${ucieknij(baza)}/assets/img/home/logo.png">`);
  linie.push('<meta name="twitter:card" content="summary">');
  const json = JSON.stringify(daneStrukturalne({ plik, html, baza, miejscowosci })).replace(/</g, '\\u003c');
  linie.push(`<script type="application/ld+json">${json}</script>`);
  if (!html.includes('</head>')) throw new Error(`${plik}: brak </head> — nie można dodać znaczników SEO.`);
  return html.replace('</head>', `${linie.join('\n')}\n</head>`);
}

export function robotsTxt(baza) {
  return [
    '# MAD-NET — wszystkie roboty (wyszukiwarki i asystenci AI) mają dostęp do całej witryny.',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${baza}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(baza, pliki) {
  const wpisy = pliki.map(plik => `  <url><loc>${ucieknij(adresStrony(baza, plik))}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${wpisy.join('\n')}\n</urlset>\n`;
}

/** llms.txt: zwięzły, rzeczowy opis firmy i spis stron dla asystentów AI (konwencja llmstxt.org). */
export function llmsTxt(baza, miejscowosci) {
  const strona = plik => adresStrony(baza, plik);
  return [
    '# MAD-NET',
    '',
    `> Lokalny operator internetu LAN, FIBER i AIR z Trzebiatowa (od ${FIRMA.zalozona.split('-').reverse().join('.')}). Internet dla domu i firmy, monitoring, sieci IT, strony WWW i instalacje TV/SAT w Trzebiatowie i okolicy.`,
    '',
    '## Fakty',
    '',
    `- Firma: MAD-NET, ${FIRMA.kod} ${FIRMA.miejscowosc}, NIP ${FIRMA.nip.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1-$2-$3-$4')}, REGON ${FIRMA.regon}.`,
    `- Telefon: ${FIRMA.telefonCzytelny}. E-mail: ${FIRMA.email}.`,
    '- Technologie internetu: LAN (łącze kablowe), FIBER (światłowód SC/APC), AIR (łącze radiowe, bez gniazd fizycznych).',
    '- Dostępność zależy od adresu: wstępnie sprawdzamy miejscowość, a adres zawsze potwierdzamy indywidualnie.',
    '- Odpowiadamy na zapytania w ciągu 2 dni roboczych.',
    `- Obszar działania (lista wstępna): ${miejscowosci.join(', ')}.`,
    '',
    '## Strony',
    '',
    `- [Internet LAN, FIBER i AIR](${strona('internet.html')}): opis technologii i wybór łącza.`,
    `- [Cennik internetu](${strona('cennik.html')}): pakiety, opłaty, okresy umowy i formularz zapytania o dostępność.`,
    `- [Usługi](${strona('uslugi.html')}): katalog wszystkich usług.`,
    `- [Monitoring, alarmy i kontrola dostępu](${strona('monitoring-alarmy.html')})`,
    `- [Sieci LAN, Wi-Fi i usługi IT](${strona('sieci-it.html')})`,
    `- [Strony WWW i hosting](${strona('strony-www-hosting.html')})`,
    `- [Instalacje antenowe TV i SAT](${strona('instalacje-tv-sat.html')})`,
    `- [Kontakt](${strona('kontakt.html')}) i [O firmie](${strona('o-firmie.html')})`,
    '',
  ].join('\n');
}
