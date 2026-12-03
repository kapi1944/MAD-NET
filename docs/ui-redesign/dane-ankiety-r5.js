/* MAD-NET · dane ankiety UI, runda 5 — format skilla generuj-ankiete-abcd (FORMAT_DANYCH.md).
   Wygenerowane z eksportu rundy 4 (decyzje/runda-4.md): pytania pominięte, do omówienia,
   „do dopracowania” oraz nowe pytania z uwag (hasła HERO, wizualizacje wybrzeża, cennik dla Taty, zdjęcie w „O firmie”).
   Budowanie:
   node ~/.claude/skills/generuj-ankiete-abcd/zbuduj.mjs docs/ui-redesign/dane-ankiety-r5.js docs/ui-redesign/ANKIETA_UI_R5.html */

/* ───────── Pomocnicze makiety ───────── */
const IMG = '../../assets/img/';
const ekran = (html, styl = '') => `<div class="mk" style="background:#0b1119;color:#f5f6f8;min-height:170px;padding:14px;font-size:13px;line-height:1.4;${styl}">${html}</div>`;
const czerw = t => `<span style="color:#ff203e">${t}</span>`;

/* HERO z hasłem dwuczłonowym (T.1: czerwona część = fakt). */
const haslo = (l1, l2, lead, etyk = '') => ekran(
 (etyk ? `<div style="font-size:9px;letter-spacing:.12em;color:#9fb0bd;text-transform:uppercase;display:flex;gap:6px;align-items:center"><span style="width:16px;height:2px;background:#ff203e;display:inline-block"></span>${etyk}</div>` : '') +
 `<div style="font-weight:800;font-size:21px;line-height:1.12;margin:8px 0 7px;font-family:Barlow,Bahnschrift,'Segoe UI',sans-serif">${l1}${l2 ? '<br>' + czerw(l2) : ''}</div>` +
 `<div style="color:#b8c5d0;font-size:11px;line-height:1.5">${lead}</div>`,
 'display:flex;flex-direction:column;justify-content:center');

/* Mapa wybrzeża z prawdziwymi współrzędnymi miejscowości (te same co w assets/js/home.js). */
const MIASTA = [
 ['Pobierowo',54.05708,14.93326,1],['Rewal',54.08207,15.01419,1],['Niechorze',54.09537,15.08200,1],['Pogorzelica',54.10189,15.12119,0],
 ['Trzebiatów',54.06263,15.26566,1],['Mrzeżyno',54.14350,15.29055,1],['Rogowo',54.15045,15.33734,0],['Pustkowo',54.06828,14.97158,0],
 ['Ninikowo',54.05822,15.02694,0],['Darżewo',54.04654,14.99208,0],['Gostyń',54.02801,14.95313,0],['Gostyniec',53.99495,14.97226,0],
 ['Świerzno',53.96510,14.96953,0],['Lędzin',54.06909,15.07478,0],['Karnice',54.02922,15.05564,0],['Konarzewo',54.07392,15.12126,0],
 ['Czaplin Mały',54.03929,15.15064,0],['Cerkwica',54.00745,15.11032,0],['Trzeszyn',53.99939,15.14996,0],['Otok',53.98043,15.20874,0],
 ['Skalin',53.95622,15.25248,0],['Niekładź',53.93280,15.19097,0],['Gryfice',53.91624,15.20190,1],['Nowielice',54.07593,15.25726,0],
 ['Jaromin',54.05218,15.30852,0],['Mirosławice',54.04412,15.28255,0],['Roby',54.11978,15.31809,0],['Karcino',54.12139,15.38780,0],
 ['Dźwirzyno',54.15916,15.39874,1],['Grzybowo',54.16278,15.49305,0],['Głowaczewo',54.12943,15.43974,0],['Drzonowo',54.09605,15.43496,0],
 ['Głąb',54.07754,15.43018,0],['Mołstowo',53.98810,15.34680,0],['Kołobrzeg',54.17563,15.58190,1],['Budzistowo',54.15796,15.57985,0],
 ['Zieleniewo',54.14591,15.55935,0],['Niekanin',54.14992,15.61539,0]
];
/* Linia brzegu — uproszczona, orientacyjna (do makiet, nie do strony). */
const BRZEG = [[54.040,14.86],[54.066,14.93],[54.087,15.01],[54.098,15.07],[54.108,15.13],[54.128,15.21],[54.147,15.29],[54.157,15.35],[54.164,15.40],[54.170,15.49],[54.181,15.55],[54.192,15.60],[54.205,15.68]];
const G = {lonMin:14.86, lonMax:15.68, latMin:53.89, latMax:54.235};
const pxy = (lat, lon, W, H) => [+((lon - G.lonMin) / (G.lonMax - G.lonMin) * W).toFixed(1), +((G.latMax - lat) / (G.latMax - G.latMin) * H).toFixed(1)];
const linia = (W, H) => BRZEG.map(([la, lo], i) => (i ? 'L' : 'M') + pxy(la, lo, W, H).join(' ')).join(' ');

/* Warstwa mapy: morze, ląd, brzeg, pinezki 38 miejscowości. o = {morze, lad, brzeg, pin, maly, etykiety, wyroznij, kontury} */
function warstwaMapy(W, H, o = {}) {
 const l = linia(W, H);
 let s = '';
 if (o.morze) s += `<path d="${l} L${W} 0 L0 0 Z" fill="${o.morze}"/>`;
 if (o.lad) s += `<path d="${l} L${W} ${H} L0 ${H} Z" fill="${o.lad}"/>`;
 if (o.kontury) for (const d of [6, 13, 21]) s += `<path d="${l}" transform="translate(0 -${d})" fill="none" stroke="${o.kontury}" stroke-width=".6" stroke-dasharray="3 3" opacity="${1 - d / 30}"/>`;
 s += `<path d="${l}" fill="none" stroke="${o.brzeg || '#cfe3f0'}" stroke-width="${o.gruby || 1.3}" stroke-linecap="round"/>`;
 for (const [n, la, lo, glowne] of MIASTA) {
  const [x, y] = pxy(la, lo, W, H);
  const wyr = o.wyroznij === n;
  if (glowne || wyr) {
   s += `<circle cx="${x}" cy="${y}" r="${wyr ? 4.2 : 2.9}" fill="${o.pin || '#ff2848'}" stroke="#fff" stroke-width="${wyr ? 1.4 : .8}"/>`;
   if (o.etykiety !== false) s += `<text x="${x + 4.5}" y="${y - 3}" font-size="${wyr ? 8.5 : 7}" font-weight="${wyr ? 800 : 600}" fill="#eef3f7" font-family="Inter,Segoe UI,sans-serif" paint-order="stroke" stroke="#0b1119" stroke-width="2">${n}</text>`;
  } else s += `<circle cx="${x}" cy="${y}" r="1.4" fill="${o.maly || '#ff8a9b'}" opacity=".85"/>`;
 }
 return s;
}
const svg = (inner, W = 320, H = 180, styl = '') => `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Makieta" style="display:block;border-radius:6px;background:#0b1119;${styl}">${inner}</svg>`;
const heroTekst = (x, y, w = 118) => `<g font-family="Barlow,Bahnschrift,Segoe UI,sans-serif"><text x="${x}" y="${y}" font-size="13" font-weight="800" fill="#fff">Internet.</text><text x="${x}" y="${y + 14}" font-size="13" font-weight="800" fill="#ff203e">Po sąsiedzku.</text><rect x="${x}" y="${y + 22}" width="${w}" height="13" rx="3" fill="#141d27" stroke="#5b6b78" stroke-width=".7"/><text x="${x + 4}" y="${y + 31}" font-size="6.5" fill="#9fb0bd" font-family="Inter,sans-serif">Twoja miejscowość</text><rect x="${x + w - 30}" y="${y + 22}" width="30" height="13" rx="3" fill="#d21f3a"/><text x="${x + w - 26}" y="${y + 31}" font-size="6.2" fill="#fff" font-family="Inter,sans-serif">Sprawdź</text></g>`;

/* 8.4 — cztery wizualizacje morze + latarnia + mapa */
const LATARNIA = IMG + 'home/latarnia-hero.jpg';
const wizPrzejscie = svg(
 `<defs><linearGradient id="r5v1g" x1="0" x2="1"><stop offset=".52" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#fff"/></linearGradient><mask id="r5v1m"><rect width="320" height="180" fill="url(#r5v1g)"/></mask></defs>
 <rect width="320" height="180" fill="#0e2233"/><svg x="0" y="30" width="205" height="150" viewBox="0 0 205 150" preserveAspectRatio="none">${warstwaMapy(205, 150, {morze:'#0e2233', lad:'#121a22', brzeg:'#8fc4e4'})}</svg>
 <image href="${LATARNIA}" x="0" y="0" width="320" height="180" preserveAspectRatio="xMaxYMid slice" mask="url(#r5v1m)"/>
 ${heroTekst(10, 22)}`);

const wizSnop = svg(
 `<defs><linearGradient id="r5v2g" x1="0" x2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>
 <style>.r5-snop{transform-origin:39px 49px;animation:r5snop 6s ease-in-out infinite alternate}@keyframes r5snop{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}@media (prefers-reduced-motion:reduce){.r5-snop{animation:none}}</style></defs>
 <image href="${LATARNIA}" x="0" y="0" width="320" height="180" preserveAspectRatio="xMinYMid slice" style="filter:brightness(.42) saturate(.8)"/>
 <svg x="110" y="62" width="205" height="112" viewBox="0 0 205 112" preserveAspectRatio="none">${warstwaMapy(205, 112, {brzeg:'#f2f6f9', gruby:.9, etykiety:false})}</svg>
 <polygon class="r5-snop" points="39,49 320,18 320,112" fill="url(#r5v2g)"/>
 ${heroTekst(160, 22, 112)}`);

const wizPasek = svg(
 `<image href="${LATARNIA}" x="0" y="0" width="320" height="112" preserveAspectRatio="xMidYMid slice" style="filter:brightness(.7)"/>
 <rect x="0" y="0" width="320" height="112" fill="url(#r5v3g)"/>
 <defs><linearGradient id="r5v3g" x1="0" x2="1"><stop offset="0" stop-color="#0b1119" stop-opacity=".85"/><stop offset=".55" stop-color="#0b1119" stop-opacity="0"/></linearGradient></defs>
 ${heroTekst(10, 30)}
 <rect x="0" y="112" width="320" height="68" fill="#0e1720"/>
 <svg x="6" y="104" width="308" height="80" viewBox="0 0 308 80" preserveAspectRatio="none">${warstwaMapy(308, 80, {morze:'#0e2233', lad:'#121a22', brzeg:'#8fc4e4'})}</svg>
 <text x="314" y="176" text-anchor="end" font-size="6.5" fill="#9fb0bd" font-family="Inter,sans-serif">38 miejscowości · od Pobierowa po Kołobrzeg</text>`);

const [nx, ny] = pxy(54.0958, 15.0640, 320, 180);
const wizBulaj = svg(
 `<defs><clipPath id="r5v4c"><circle cx="262" cy="52" r="40"/></clipPath>
 <pattern id="r5v4p" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1c3346" stroke-width=".5"/></pattern></defs>
 <rect width="320" height="180" fill="#0c1b28"/><rect width="320" height="180" fill="url(#r5v4p)"/>
 ${warstwaMapy(320, 180, {lad:'#121a22', brzeg:'#8fc4e4', kontury:'#3d6a8a'})}
 <g transform="translate(150 24)" stroke="#8fc4e4" stroke-width=".7" fill="none" opacity=".8"><circle r="11"/><path d="M0-15V15M-15 0H15"/><path d="M0-15l3 7h-6z" fill="#8fc4e4"/></g><text x="147" y="7" font-size="6" fill="#8fc4e4">N</text>
 <line x1="${nx}" y1="${ny}" x2="226" y2="66" stroke="#fff" stroke-width=".8" stroke-dasharray="2 2"/>
 <image href="${LATARNIA}" x="212" y="12" width="110" height="80" preserveAspectRatio="xMinYMid slice" clip-path="url(#r5v4c)"/>
 <circle cx="262" cy="52" r="40" fill="none" stroke="#c9d3da" stroke-width="3"/><circle cx="262" cy="52" r="43" fill="none" stroke="#5b6b78" stroke-width="1"/>
 ${heroTekst(10, 22)}`);

/* 8.5 — co na zdjęciu: mini-mapa z wyróżnionym miejscem */
const miejsceFoto = (nazwa, lat, lon, podpis) => {
 const [x, y] = pxy(lat, lon, 320, 150);
 return ekran(svg(`${warstwaMapy(320, 150, {morze:'#0e2233', lad:'#121a22', brzeg:'#8fc4e4', etykiety:false})}
 <circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#ffc23d" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="3.4" fill="#ffc23d"/>
 <text x="${Math.min(x + 14, 230)}" y="${y - 10}" font-size="10" font-weight="800" fill="#ffc23d" font-family="Inter,sans-serif" paint-order="stroke" stroke="#0b1119" stroke-width="3">${nazwa}</text>`, 320, 150) +
 `<div style="color:#b8c5d0;font-size:11px;margin-top:7px">${podpis}</div>`, 'padding:8px');
};

/* 3.8 — karty pakietów z portem (model użytkownika) */
const port = (kolor) => `<div style="margin:0 auto 6px;width:46px;height:22px;border-radius:4px;background:#1d2a35;border:1px solid #5b6b78;display:grid;place-items:center"><div style="width:22px;height:14px;background:${kolor};border-radius:2px;position:relative"><span style="position:absolute;right:-3px;top:-3px;width:5px;height:5px;border-radius:50%;background:#ffc23d;box-shadow:0 0 5px #ffc23d"></span></div></div>`;
const karta = (nazwa, mb, cena, o = {}) => `<div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:${o.maly ? '6px' : '9px'};min-width:${o.min || 0}">${port('#2f6b3f')}<span style="font-size:8px;border:1px solid #ff7b19;color:#ffd2b0;border-radius:9px;padding:1px 5px">${o.etyk || 'Dla rodziny'}</span><div style="font-weight:800;font-size:${o.maly ? 13 : 16}px;margin-top:4px"><span style="color:#ff7b19">FIBER</span>-${nazwa}</div><div style="font-size:9px;color:#b8c5d0">↓ ${mb} Mbit/s</div><div style="font-weight:800;font-size:${o.maly ? 14 : 18}px;margin-top:3px">${cena} <small style="font-size:9px;font-weight:400">zł / mies.</small></div>${o.szczegoly === false ? '' : '<div style="margin-top:5px;background:#5a1420;border-radius:5px;text-align:center;font-size:9px;padding:4px">Zapytaj o dostępność</div>'}</div>`;
const telefon = html => `<div class="mk" style="background:#0b1119;padding:10px"><div style="max-width:200px;margin:auto;border:2px solid #344250;border-radius:16px;padding:10px 8px;min-height:190px;overflow:hidden">${html}</div></div>`;

/* 3.9 — tabela cennika (propozycja) */
const cennik = (wiersze, uwaga) => ekran(`<table style="width:100%;border-collapse:collapse;font-size:10px;color:#e9eef3">${wiersze.map(([t, kol, p]) => `<tr><th style="text-align:left;padding:3px 4px;color:${kol};border-bottom:1px solid #2b3946">${t}</th>${p.map(([v, c]) => `<td style="padding:3px 4px;border-bottom:1px solid #2b3946;white-space:nowrap"><b>${v}</b> <span style="color:#9fb0bd">· ${c} zł</span></td>`).join('')}</tr>`).join('')}</table><div style="color:#9fb0bd;font-size:10px;margin-top:8px">${uwaga}</div>`, 'padding:10px');
const LAN = '#ff3654', FIB = '#ff7b19', AIR = '#3f9cff';

/* 7.5 — zamiennik zdjęcia osoby */
const LOGO = IMG + 'mad-net-logo.png';
const blaszka = ekran(`<div style="margin:6px auto;width:86%;aspect-ratio:2.4;border-radius:6px;background:repeating-linear-gradient(90deg,#1b1e22 0 1px,#24282d 1px 2px,#1e2226 2px 4px);box-shadow:inset 0 0 0 1px #555c63,inset 0 1px 0 #6a737b,0 8px 18px #000a;display:grid;place-items:center;position:relative"><img src="${LOGO}" alt="Logo MAD-NET" style="width:70%;mix-blend-mode:lighten"><i style="position:absolute;left:6px;top:6px;width:5px;height:5px;border-radius:50%;background:#8a939b"></i><i style="position:absolute;right:6px;top:6px;width:5px;height:5px;border-radius:50%;background:#8a939b"></i><i style="position:absolute;left:6px;bottom:6px;width:5px;height:5px;border-radius:50%;background:#8a939b"></i><i style="position:absolute;right:6px;bottom:6px;width:5px;height:5px;border-radius:50%;background:#8a939b"></i></div><div style="color:#b8c5d0;font-size:11px;text-align:center">render tabliczki na ścianie biura / przy drzwiach</div>`);
const auto = ekran(`<svg viewBox="0 0 240 110" width="100%"><rect x="20" y="30" width="150" height="55" rx="8" fill="#e9edf0"/><path d="M170 45h28l22 22v18h-50z" fill="#d7dde2"/><path d="M176 50h20l15 15h-35z" fill="#5a7182"/><circle cx="55" cy="88" r="13" fill="#20262b"/><circle cx="190" cy="88" r="13" fill="#20262b"/><circle cx="55" cy="88" r="5" fill="#8a939b"/><circle cx="190" cy="88" r="5" fill="#8a939b"/><rect x="30" y="40" width="120" height="32" rx="3" fill="#0b0b0b"/><image href="${LOGO}" x="34" y="42" width="112" height="28" preserveAspectRatio="xMidYMid meet"/></svg><div style="color:#b8c5d0;font-size:11px;text-align:center">bok auta z logo · bez tablic rejestracyjnych</div>`);
const przedmiot = ekran(`<svg viewBox="0 0 240 110" width="100%"><rect x="0" y="80" width="240" height="30" fill="#3a2c22"/><path d="M40 30h56v52a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8z" fill="#111"/><path d="M96 42c18 0 18 28 0 28" fill="none" stroke="#111" stroke-width="7"/><image href="${LOGO}" x="44" y="48" width="48" height="16" preserveAspectRatio="xMidYMid meet"/><rect x="128" y="36" width="88" height="54" rx="5" fill="#16191c"/><rect x="128" y="36" width="88" height="12" rx="5" fill="#22262a"/><image href="${LOGO}" x="140" y="56" width="64" height="20" preserveAspectRatio="xMidYMid meet"/></svg><div style="color:#b8c5d0;font-size:11px;text-align:center">kubek, teczka albo odzież robocza z logo na biurku</div>`);
const krajobraz = ekran(`<div style="position:relative;border-radius:6px;overflow:hidden"><img src="${LATARNIA}" alt="Obecne zdjęcie latarni" style="display:block;width:100%;height:120px;object-fit:cover;filter:brightness(.75)"><img src="${LOGO}" alt="Logo MAD-NET" style="position:absolute;right:8px;bottom:8px;width:90px;mix-blend-mode:lighten"></div><div style="color:#b8c5d0;font-size:11px;text-align:center;margin-top:6px">okolica (latarnia / port) + logo w rogu</div>`);

/* 4.8 — mail */
const mail = (tresc) => `<div class="mk" style="background:#fafafa;color:#20242a;border:1px solid #ddd;padding:12px;font:11.5px/1.5 Arial,sans-serif;min-height:170px"><div style="background:#111a23;padding:5px;display:inline-block;margin-bottom:6px"><img src="${LOGO}" alt="Logo MAD-NET" style="display:block;width:78px"></div>${tresc}</div>`;
const przyciskiMail = `<div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap"><span style="background:#d21f3a;color:#fff;border-radius:6px;padding:4px 8px;font-size:10px">Zadzwoń 608 144 747</span><span style="border:1px solid #d21f3a;color:#d21f3a;border-radius:6px;padding:4px 8px;font-size:10px">Zobacz cennik</span></div>`;

/* 2.7 — chipy miejscowości */
const chip = (t, kol = '#344250') => `<span style="display:inline-block;border:1px solid ${kol};border-radius:12px;padding:2px 7px;margin:2px;font-size:9.5px;background:#141d27">${t}</span>`;
const mapkaMala = svg(warstwaMapy(320, 110, {morze:'#0e2233', lad:'#121a22', brzeg:'#8fc4e4', etykiety:false}), 320, 110);

/* 5.3 — katalog */
const IL = IMG + 'home/';
const pkt3 = (a, b, c, ik = false) => `<ul style="margin:5px 0 0;padding:0;list-style:none;font-size:10px;color:#cfd8df">${[a, b, c].map(x => `<li style="display:flex;gap:5px;align-items:center;margin:2px 0"><span style="${ik ? 'width:9px;height:9px;border:1px solid #ff203e;border-radius:2px' : 'width:9px;height:2px;background:#ff203e'};display:inline-block"></span>${x}</li>`).join('')}</ul>`;

const ANKIETA = {
 projekt: 'MAD-NET',
 podtytul: 'arkusz decyzji · runda 5',
 runda: 5,
 klucz: 'madnet_ankieta_ui_r5',
 logo: '../../assets/img/mad-net-logo.png',
 logoTryb: 'czarne-tlo',
 akcent: '#d21f3a',
 konsultacja: {etykieta: 'Do omówienia z Tatą', krotko: 'Tata', pytaj: 'zapytam Tatę'},
 przedKatalog: './',
 stopka: ['Rundy 1–4: docs/ui-redesign/decyzje/ · plan: docs/ui-redesign/PLAN.md', 'Odpowiedzi zapisują się tylko w tej przeglądarce'],
 wstep: {
  tytul: 'Runda 5: hasła, wybrzeże z latarnią i nowy cennik dla Taty.',
  tekst: 'Tym razem 21 pytań, ale połowa jest szybka: <b>dział „Hasła”</b> i pytania 6.6–6.10 to propozycje nagłówków HERO dla każdej strony (zasada z T.1: czerwona część podaje fakt). Do tego cztery wizualizacje HERO z mapą 38 miejscowości (8.4), wybór zdjęcia (8.5), dopracowania oznaczone w rundzie 4 oraz <b>3.9 — nowy cennik do wyboru przez Tatę</b>. Pytania Taty (3.9, 4.4, 7.5) najlepiej oznaczyć <b>T</b> i pokazać mu ekran. Klawisze: <b>1–5</b> wybór, <b>0</b> pomija, <b>T</b> Tata, <b>+</b> uwagi; do własnej odpowiedzi i uwag można dodać grafiki.'
 },
 ustalone: {
  tytul: 'Ustalone w rundach 1–4',
  zrodlo: 'docs/ui-redesign/decyzje/ i 10A-DECYZJE.md',
  lista: [
   ['0.x', 'Barlow + Inter, przyciski 10 px, ikony zamiast strzałek, PCB przygaszone z winietą'],
   ['T.1', 'Nagłówek dwuczłonowy tylko z faktem w czerwonej części; najwyżej jeden w sekcji'],
   ['T.7', 'Na razie dane firmy (od 2013, adres, NIP) w stopce i O firmie; realizacji ze zdjęciami nie będzie (F12)'],
   ['F14', 'Bez marek sprzętu — najwyżej „certyfikowany, atestowany sprzęt”'],
   ['2.5', 'Mapa szersza, miejscowości jako chipy pod mapą'],
   ['3.3', 'Twoje karty pakietów z podłączanymi, migającymi portami zostają także na telefonie'],
   ['3.7', 'Logo na urządzeniach: nadruk w oryginalnych kolorach na blaszce z czernionego, szczotkowanego metalu'],
   ['4.7', 'Mail: list + małe logo + przyciski „Zadzwoń 608 144 747” i „Zobacz cennik”'],
   ['5.1', 'Katalog: zygzak, mniejsze zdjęcia, 3 punkty „co obejmuje”'],
   ['6.5', 'Każda podstrona ma jedną sekcję specjalną (Internet: RACK, WWW: ta strona jako przykład…)'],
   ['7.4', 'O firmie: imię i nazwisko + kilka zdań Taty, BEZ zdjęcia osoby'],
   ['8.3', 'HERO: mapa wybrzeża przechodząca w prawdziwe zdjęcie portu lub latarni']
  ]
 },
 bezZmian: '<b>Bez zmian, dopóki Tata nie wybierze w 3.9:</b> 13 obecnych pakietów i ceny z <code>PLAN_DATA</code>. Także bez zmian: kolory technologii, szafa RACK poza ustalonymi poprawkami, trasy przewodów. Na stronie nie pojawią się marki sprzętu ani zdjęcia realizacji, anten i nadajników.',
 czesci: [
  {n: 'H', tytul: 'Hasła HERO', krotko: 'Hasła', opis: 'Nagłówki HERO strony głównej, cennika, katalogu, Kontaktu i O firmie. Opcja 4 to zawsze obecny nagłówek.', meta: 'T.1 · STYL_TEKSTOW.md', tag: 'szybkie'},
  {n: '8', tytul: 'Grafika HERO', krotko: 'Grafika', opis: 'Jak połączyć morze, latarnię i mapę 38 miejscowości.', meta: 'ui/08-grafika, ui/02-home', tag: 'najpierw'},
  {n: '2', tytul: 'Strona główna', krotko: 'Home', opis: 'Chipy miejscowości pod mapą.', meta: 'ui/02-home'},
  {n: '3', tytul: 'Cennik i pakiety', krotko: 'Cennik', opis: 'Karty z portami na telefonie i nowy zestaw pakietów (wybór Taty).', meta: 'ui/03-cennik, PLAN_DATA'},
  {n: '4', tytul: 'Formularz i mail', krotko: 'Formularz', opis: 'Serwer wysyłki i treść maila.', meta: 'ui/04-formularz, api/'},
  {n: '5', tytul: 'Katalog usług', krotko: 'Katalog', opis: 'Dopracowanie zygzaka.', meta: 'ui/05-katalog'},
  {n: '6', tytul: 'Podstrony usług', krotko: 'Podstrony', opis: 'Powtórzenia na stronie Internet i hasła HERO pięciu podstron.', meta: 'ui/06-podstrony'},
  {n: '7', tytul: 'O firmie', krotko: 'O firmie', opis: 'Co zamiast zdjęcia Taty i jak pokazać dane firmy.', meta: 'ui/07-kontakt-o-firmie'}
 ],
 pytania: [
  /* ───────── H — Hasła HERO ───────── */
  {id: 'H.1', cz: 'H', nav: 'Strona główna', tytul: 'Jakie hasło w HERO strony głównej?',
   dlaczego: 'Dziś: „Internet. <b>Po sąsiedzku.</b>” Po T.1 czerwona część ma podawać fakt — „Po sąsiedzku” to raczej obietnica. Fakty, które mamy: od 2013 r., 38 miejscowości od Pobierowa po Kołobrzeg, trzy technologie, odpowiedź do 2 dni roboczych (F8). Pod hasłem zostaje pole „Twoja miejscowość”.',
   przed: 'przed/home-hero.jpg',
   A: ['„Internet po sąsiedzku. 38 miejscowości w zasięgu.”', 'Zachowuje znane już „po sąsiedzku”, a czerwona część mówi, ile miejscowości obsługujecie — od razu prowadzi do pola z miejscowością.', haslo('Internet po sąsiedzku.', '38 miejscowości w zasięgu.', 'Od Pobierowa po Kołobrzeg. Wpisz swoją miejscowość — sprawdzimy, które łącze dociera pod Twój adres.', 'Internet · Trzebiatów i okolice')],
   B: ['„Internet nad morzem. Od Pobierowa po Kołobrzeg.”', 'Hasło gra z grafiką wybrzeża (8.3) — granice obszaru wprost w nagłówku.', haslo('Internet nad morzem.', 'Od Pobierowa po Kołobrzeg.', 'Kablowy, światłowodowy i radiowy — dla domu i firmy.', 'Internet · wybrzeże')],
   C: ['„Internet z Trzebiatowa. Od 2013 roku.”', 'Najkrótszy fakt o firmie: lokalna i działa od lat. Mniej o zasięgu, więcej o zaufaniu.', haslo('Internet z Trzebiatowa.', 'Od 2013 roku.', 'Lokalna sieć w 38 miejscowościach. Sprawdź, co podłączymy pod Twoim adresem.', 'MAD-NET')],
   D: ['Zostaje „Internet. Po sąsiedzku.”', 'Obecne hasło; fakt (38 miejscowości, od 2013) przechodzi do zdania pod nagłówkiem.', haslo('Internet.', 'Po sąsiedzku.', 'Internet dla domu i firmy w 38 miejscowościach, od 2013 roku.', 'obecnie')],
   pc: {A: ['+ zachowuje rozpoznawalne „po sąsiedzku”', '+ liczba to sprawdzalny fakt z listy zasięgu', '+ naturalnie prowadzi do pola miejscowości', '- liczbę trzeba zmienić przy każdej zmianie listy'],
    B: ['+ spójne z mapą wybrzeża w HERO', '+ od razu widać obszar', '- Gryfice i miejscowości w głębi lądu nie są w haśle'],
    C: ['+ krótko i pewnie', '+ fakt, który się nie zmieni', '- nic o tym, gdzie działacie'],
    D: ['+ bez zmian i bez ryzyka', '- czerwona część nie podaje faktu, wbrew T.1']},
   rec: 'A', uzasadnienie: 'Łączy znane hasło z faktem, którego wymaga T.1, i kieruje wzrok do pola „Twoja miejscowość” — głównego działania na stronie. Liczbę można wyliczać z <code>zasieg.js</code>, żeby nie rozjechała się z listą.'},

  {id: 'H.2', cz: 'H', nav: 'Cennik', tytul: 'Jakie hasło w HERO cennika?',
   dlaczego: 'Dziś: „Wybierz łącze. <b>Zobacz różnicę.</b>” — opisuje działanie szafy RACK, ale nie podaje faktu. Cena startowa zmieni się po wyborze Taty (3.9), dlatego kwota jest w nawiasie.',
   przed: 'przed/cennik-hero.jpg',
   A: ['„Pakiety internetu. Od [49] zł miesięcznie.”', 'Najważniejszy fakt cennika w nagłówku. Kwota z najtańszego pakietu w <code>PLAN_DATA</code>, liczona automatycznie.', haslo('Pakiety internetu.', 'Od [49] zł miesięcznie.', 'Światłowód, kabel i radio w Trzebiatowie i okolicach. Wybierz technologię i wskaż port w szafie.', 'Cennik')],
   B: ['„Wybierz łącze. LAN, FIBER albo AIR.”', 'Zostaje początek, czerwona część wymienia trzy technologie — te same, które przełącza szafa.', haslo('Wybierz łącze.', 'LAN, FIBER albo AIR.', 'Trzy technologie, jedna lokalna sieć. Wskaż port, żeby zobaczyć pakiety.', 'Cennik')],
   C: ['„Trzy łącza. Do [600] Mbit/s.”', 'Nagłówek o prędkości — górna granica zależy od nowego cennika (F13: FIBER do 600).', haslo('Trzy łącza.', 'Do [600] Mbit/s.', 'Kabel i radio do [150] Mbit/s, światłowód do [600] Mbit/s.', 'Cennik')],
   D: ['Zostaje „Wybierz łącze. Zobacz różnicę.”', 'Obecne hasło dobrze opisuje interaktywną szafę; fakty idą do zdania pod spodem.', haslo('Wybierz łącze.', 'Zobacz różnicę.', 'Internet światłowodowy, kablowy i bezprzewodowy w Trzebiatowie i okolicach.', 'obecnie')],
   pc: {A: ['+ odpowiada na pierwsze pytanie klienta: ile to kosztuje', '+ kwota wyliczana z danych — nie rozjedzie się', '- „od” może sugerować, że wszystko jest tanie'],
    B: ['+ zapowiada przełącznik technologii', '+ nie zależy od cen', '- skróty LAN/FIBER/AIR nie dla każdego są jasne'],
    C: ['+ prędkość przyciąga uwagę', '- wymaga decyzji Taty w 3.9', '- „do” bywa odbierane jako obietnica'],
    D: ['+ bez zmian', '- czerwona część bez faktu (T.1)']},
   rec: 'A', uzasadnienie: 'Cena „od” to fakt, którego klient szuka w cenniku. Kwota pochodzi z <code>PLAN_DATA</code>, więc zmieni się sama po decyzji Taty w 3.9.'},

  {id: 'H.3', cz: 'H', nav: 'Katalog usług', tytul: 'Jakie hasło w HERO katalogu usług?',
   dlaczego: 'Dziś: „Usługi MAD-NET. <b>Technologia blisko Ciebie.</b>” — ogólnik. Pod nagłówkiem jest pasek 5 skrótów (5.2).',
   przed: 'przed/katalog.jpg',
   A: ['„Pięć usług. Jeden numer: 608 144 747.”', 'Fakt i działanie w jednym: wszystkie usługi, jeden kontakt.', haslo('Pięć usług.', 'Jeden numer: 608 144 747.', 'Internet, monitoring i alarmy, sieci IT, strony WWW, instalacje TV/SAT.', 'Usługi')],
   B: ['„Usługi MAD-NET. Od internetu po anteny TV.”', 'Czerwona część pokazuje rozpiętość oferty.', haslo('Usługi MAD-NET.', 'Od internetu po anteny TV.', 'Pięć usług dla domu i firmy w Trzebiatowie i okolicach.', 'Usługi')],
   C: ['„Usługi dla domu i firmy. Od 2013 roku.”', 'Akcent na doświadczenie.', haslo('Usługi dla domu i firmy.', 'Od 2013 roku.', 'Internet, monitoring, sieci IT, strony WWW i instalacje TV/SAT.', 'Usługi')],
   D: ['Zostaje „Usługi MAD-NET. Technologia blisko Ciebie.”', 'Bez zmian; fakty w zdaniu pod nagłówkiem.', haslo('Usługi MAD-NET.', 'Technologia blisko Ciebie.', 'Internet, bezpieczeństwo i codzienne wsparcie techniczne.', 'obecnie')],
   pc: {A: ['+ jedyne hasło z gotowym działaniem (telefon)', '+ fakt: 5 usług, 1 numer', '- numer w nagłówku jest mniej „ładny” typograficznie'],
    B: ['+ widać zakres w jednym zdaniu', '+ prosto', '- pomija monitoring i sieci'],
    C: ['+ buduje zaufanie', '- „od 2013” powtarza się też w O firmie i H.5'],
    D: ['+ bez zmian', '- ogólnik, wbrew T.1']},
   rec: 'A', uzasadnienie: 'Katalog to miejsce, gdzie klient jeszcze wybiera — jeden numer do wszystkich usług jest konkretny i skraca drogę do kontaktu.'},

  {id: 'H.4', cz: 'H', nav: 'Kontakt', tytul: 'Jakie hasło w HERO strony Kontakt?',
   dlaczego: 'Dziś: „Porozmawiajmy <b>o Twoich potrzebach.</b>” Adres to mieszkanie (bez mapy dojazdu, biuro nie przyjmuje interesantów), więc nie trafia do nagłówka. Mamy czas odpowiedzi: do 2 dni roboczych (F8). Godziny pracy (F3) — jeszcze nieznane.',
   przed: 'przed/kontakt.jpg',
   A: ['„Zadzwoń albo napisz. Odpowiemy w ciągu 2 dni roboczych.”', 'Najbardziej użyteczny fakt dla kogoś, kto pisze: kiedy dostanie odpowiedź.', haslo('Zadzwoń albo napisz.', 'Odpowiemy w ciągu 2 dni roboczych.', 'Telefon 608 144 747 · e-mail · formularz dostępności internetu.', 'Kontakt')],
   B: ['„Kontakt. 608 144 747.”', 'Numer jako czerwona część — najkrótsza droga.', haslo('Kontakt.', '608 144 747.', 'Zadzwoń albo napisz — odpowiemy w ciągu 2 dni roboczych.', 'Kontakt')],
   C: ['„Porozmawiajmy. Pon.–pt. [godziny].”', 'Godziny pracy w nagłówku — po uzupełnieniu F3.', haslo('Porozmawiajmy.', 'Pon.–pt. [godziny pracy].', 'Telefon 608 144 747, e-mail i formularz.', 'Kontakt')],
   D: ['Zostaje „Porozmawiajmy o Twoich potrzebach.”', 'Bez zmian.', haslo('Porozmawiajmy', 'o Twoich potrzebach.', 'Zadzwoń albo napisz.', 'obecnie')],
   pc: {A: ['+ odpowiada na „kiedy się odezwiecie?”', '+ fakt potwierdzony (F8)', '- dłuższe niż obecne'],
    B: ['+ najszybciej do telefonu', '+ krótkie', '- numer jest już w nagłówku strony i karcie poniżej'],
    C: ['+ godziny to częste pytanie', '- czeka na F3'],
    D: ['+ bez zmian', '- ogólnik, wbrew T.1']},
   rec: 'A', uzasadnienie: 'Numer jest już w nagłówku i w pierwszej karcie; czas odpowiedzi to nowy, potwierdzony fakt, który uspokaja piszącego.'},

  {id: 'H.5', cz: 'H', nav: 'O firmie', tytul: 'Jakie hasło w HERO strony O firmie?',
   dlaczego: 'Dziś: „Działamy od 2013 roku <b>w Trzebiatowie i okolicy</b>” — już rzeczowe, ale bez rytmu dwóch zdań. Bez zdjęcia osoby (7.4).',
   A: ['„MAD-NET. Od 18 października 2013.”', 'Dokładna data jako fakt — brzmi pewnie i lokalnie.', haslo('MAD-NET.', 'Od 18 października 2013.', 'Internet, monitoring, sieci, strony WWW i anteny w 38 miejscowościach wokół Trzebiatowa.', 'O firmie')],
   B: ['„Lokalna firma. Od Pobierowa po Kołobrzeg.”', 'Akcent na obszar, spójny z mapą HERO.', haslo('Lokalna firma.', 'Od Pobierowa po Kołobrzeg.', 'Działamy od 2013 roku z Trzebiatowa.', 'O firmie')],
   C: ['„Od 2013 roku. W Trzebiatowie i okolicy.”', 'Obecna treść w rytmie T.1 — najmniejsza zmiana.', haslo('Od 2013 roku.', 'W Trzebiatowie i okolicy.', 'Podłączamy internet LAN, FIBER i AIR oraz zajmujemy się monitoringiem, sieciami, WWW i TV/SAT.', 'O firmie')],
   D: ['Zostaje obecny nagłówek', '„Działamy od 2013 roku w Trzebiatowie i okolicy” — jedno zdanie.', haslo('Działamy od 2013 roku', 'w Trzebiatowie i okolicy', 'MAD-NET działa od 18 października 2013.', 'obecnie')],
   pc: {A: ['+ konkretna data robi wrażenie „prawdziwej” firmy', '+ krótko', '- data powtarza się w akapicie'],
    B: ['+ łączy się z mapą i H.1/B', '- „od 2013” trafia dopiero do opisu'],
    C: ['+ najmniejsza zmiana', '+ dwa fakty', '- najmniej charakteru'],
    D: ['+ bez zmian', '- inny rytm niż reszta strony']},
   rec: 'C', uzasadnienie: 'O firmie już mówi faktami; wystarczy ułożyć je w rytm dwóch zdań z T.1. Data dzienna dobrze pasuje do akapitu pod spodem.'},

  /* ───────── 8 — Grafika HERO ───────── */
  {id: '8.4', cz: '8', nav: 'Wizualizacja HERO', tytul: 'Jak połączyć w HERO morze, latarnię i mapę miejscowości?',
   dlaczego: 'W 8.3 wybrałeś mapę wybrzeża przechodzącą w prawdziwe zdjęcie portu lub latarni i poprosiłeś o kilka wersji. Makiety używają <b>prawdziwych współrzędnych 38 zatwierdzonych miejscowości</b> (te same co mapa na stronie; czerwone kropki = większe miejscowości z podpisem) i obecnego zdjęcia latarni jako zastępstwa do czasu własnego (8.5). Linia brzegu jest uproszczona. Na telefonie każda wersja ma układ pionowy: tekst i pole na górze, grafika pod spodem.',
   waski: false,
   A: ['Przejście: mapa po lewej → zdjęcie po prawej', 'Wersja z 8.3. Tekst i pole miejscowości leżą na „morzu” mapy, linia brzegu z pinezkami biegnie przez środek i miękko przechodzi w zdjęcie latarni.', ekran(wizPrzejscie, 'padding:6px')],
   B: ['Snop światła latarni nad mapą', 'Zdjęcie latarni na całe HERO, przyciemnione. Z latarni wychodzi powoli kołyszący się snop światła, który oświetla rysowaną linię brzegu z miejscowościami. Przy „ograniczonym ruchu” snop stoi.', ekran(wizSnop, 'padding:6px')],
   C: ['Panorama ze zdjęciem i pasek wybrzeża pod nią', 'U góry szerokie zdjęcie z tekstem, pod nim niski pasek mapy: cała linia brzegu od Pobierowa po Kołobrzeg z 38 pinezkami, jak trasa.', ekran(wizPasek, 'padding:6px')],
   D: ['Mapa morska z „bulajem”', 'Całe HERO to mapa w stylu morskim (siatka, izobaty, róża wiatrów). Zdjęcie latarni w okrągłym okienku, połączone kreską z Niechorzem.', ekran(wizBulaj, 'padding:6px')],
   pc: {A: ['+ dokładnie to, co wybrałeś w 8.3', '+ tekst na spokojnym tle — dobra czytelność', '+ działa z dowolnym zdjęciem po prawej', '- przejście wymaga starannego dopasowania kolorów mapy i zdjęcia'],
    B: ['+ najbardziej efektowna, zapada w pamięć', '+ latarnia „świeci” na obszar działania — czytelna metafora', '- tekst na zdjęciu wymaga mocnego przyciemnienia', '- animacja to dodatkowy ruch obok RACK i PCB'],
    C: ['+ cała linia brzegu i wszystkie miejscowości widoczne naraz', '+ najprostsza na telefonie', '- mapa w pasku jest niska — małe pinezki', '- mniej „jednej grafiki”, bardziej dwa bloki'],
    D: ['+ spójny, „morski” charakter całej sekcji', '+ zdjęcie może być małe — łatwiej o dobre własne', '- dużo detali (siatka, róża) — ryzyko przeładowania', '- styl odchodzi od technicznego stylu RACK']},
   rec: 'A', uzasadnienie: 'To wariant z Twojej decyzji 8.3 i najczytelniejszy dla tekstu i pola miejscowości. Jeśli chcesz więcej efektu, snop światła z wersji B można dodać jako delikatny akcent — napisz w uwagach.'},

  {id: '8.5', cz: '8', nav: 'Co na zdjęciu', tytul: 'Co ma być na zdjęciu po prawej stronie HERO?',
   dlaczego: 'Zdjęcie ma być własne (8.3); do tego czasu zostaje obecne, przycięte. Obecny obraz nie przedstawia żadnej okolicznej latarni. Wszystkie propozycje leżą w zatwierdzonym obszarze działania — żółty punkt pokazuje miejsce na mapie. Nie fotografujemy anten ani nadajników (F12).',
   A: ['Latarnia Niechorze', 'W samym środku obszaru, rozpoznawalna w regionie, łatwo dojechać i zrobić zdjęcie o zachodzie.', miejsceFoto('Latarnia Niechorze', 54.0958, 15.0640, 'Środek wybrzeża: Pobierowo–Mrzeżyno po obu stronach.')],
   B: ['Port w Mrzeżynie', 'Ujście Regi, falochrony i łodzie — „port” z Twojego pomysłu, najbliżej Trzebiatowa.', miejsceFoto('Port Mrzeżyno', 54.1460, 15.2870, 'Najbliższe morze od Trzebiatowa (ok. 10 km).')],
   C: ['Latarnia Kołobrzeg', 'Najbardziej znana latarnia w okolicy, ale na wschodnim skraju obszaru.', miejsceFoto('Latarnia Kołobrzeg', 54.1857, 15.5542, 'Wschodni skraj zasięgu.')],
   D: ['Plaża i wydmy o zachodzie, bez budowli', 'Uniwersalny kadr z dowolnej miejscowości na wybrzeżu, np. Pogorzelicy.', miejsceFoto('Plaża (np. Pogorzelica)', 54.1050, 15.1250, 'Kadr możliwy w każdej nadmorskiej miejscowości.')],
   pc: {A: ['+ latarnia pasuje do dotychczasowego kierunku HERO', '+ w centrum obszaru — „to my, tutaj”', '+ łatwa do sfotografowania z plaży', '- popularny kadr — trudniej o oryginalne ujęcie'],
    B: ['+ najbliżej siedziby', '+ mniej oczywiste niż latarnia', '- port mniej czytelny na małym kadrze'],
    C: ['+ rozpoznawalna', '- skraj obszaru, kojarzy się z dużym miastem, nie z okolicą Trzebiatowa'],
    D: ['+ łatwe zdjęcie, dowolna pora', '- bez charakterystycznego obiektu — mniej lokalne']},
   rec: 'A', uzasadnienie: 'Latarnia w Niechorzu łączy dotychczasowy motyw HERO z prawdziwym miejscem w środku obszaru działania. Zdjęcie zrobione telefonem o zachodzie wystarczy.'},

  /* ───────── 2 — Strona główna ───────── */
  {id: '2.7', cz: '2', nav: 'Chipy miejscowości', tytul: 'Jak pokazać 38 miejscowości jako chipy pod mapą?',
   dlaczego: 'W 2.5 wybrałeś szerszą mapę i chipy pod nią („do dopracowania”). Lista ma dziś <b>38 miejscowości</b> — wszystkie naraz to ok. 5 rzędów chipów na komputerze i kilkanaście na telefonie. Kliknięcie chipa przybliża mapę do miejscowości.',
   przed: 'aktualny-widok/mapa.jpg',
   A: ['Grupy według okolicy', 'Cztery rozwijane grupy: Wybrzeże (Pobierowo–Rogowo) · Okolice Trzebiatowa · Okolice Gryfic · Okolice Kołobrzegu. Po rozwinięciu chipy grupy.', ekran(mapkaMala + `<div style="margin-top:6px">${chip('Wybrzeże · 10 ▾', '#ff203e')}${chip('Okolice Trzebiatowa · 9 ▸')}${chip('Okolice Gryfic · 11 ▸')}${chip('Okolice Kołobrzegu · 8 ▸')}</div><div>${chip('Pobierowo')}${chip('Rewal')}${chip('Niechorze')}${chip('Pogorzelica')}${chip('Mrzeżyno')}${chip('…')}</div>`, 'padding:8px')],
   B: ['9 głównych chipów + „pokaż wszystkie 38”', 'Widać największe miejscowości; przycisk rozwija pełną, alfabetyczną listę.', ekran(mapkaMala + `<div style="margin-top:6px">${['Pobierowo', 'Rewal', 'Niechorze', 'Trzebiatów', 'Mrzeżyno', 'Dźwirzyno', 'Kołobrzeg', 'Gryfice'].map(n => chip(n)).join('')}${chip('+ 30 miejscowości', '#ff203e')}</div>`, 'padding:8px')],
   C: ['Wszystkie 38 alfabetycznie + pole „filtruj”', 'Pełna lista od razu, nad nią pole, które zawęża chipy w trakcie pisania.', ekran(mapkaMala + `<div style="margin:6px 0 3px;border:1px solid #5b6b78;border-radius:5px;padding:3px 6px;font-size:9.5px;color:#9fb0bd">Filtruj: „rew”</div><div>${['Budzistowo', 'Cerkwica', 'Czaplin Mały', 'Darżewo', 'Drzonowo', 'Dźwirzyno', 'Głąb', 'Głowaczewo', 'Gostyniec', 'Gostyń', 'Gryfice', '…'].map(n => chip(n)).join('')}</div>`, 'padding:8px')],
   D: ['Jeden przewijany w bok rząd chipów', 'Na telefonie rząd przewijany palcem, na komputerze 2–3 rzędy; kolejność od zachodu na wschód, jak na mapie.', ekran(mapkaMala + `<div style="margin-top:6px;white-space:nowrap;overflow:hidden;mask-image:linear-gradient(90deg,#000 80%,transparent)">${['Pobierowo', 'Pustkowo', 'Rewal', 'Ninikowo', 'Niechorze', 'Pogorzelica', 'Trzebiatów', 'Mrzeżyno', 'Rogowo'].map(n => chip(n)).join('')}</div>`, 'padding:8px')],
   pc: {A: ['+ porządek bez długiej listy', '+ grupy pokrywają się z mapą', '- jedno kliknięcie więcej', '- trzeba ustalić podział (propozycja do akceptacji)'],
    B: ['+ zwięźle, najważniejsze od razu', '+ pełna lista o jedno kliknięcie', '- mniejsze miejscowości schowane'],
    C: ['+ nic nie jest schowane', '+ filtr szybko znajduje miejscowość', '- długi blok, zwłaszcza na telefonie', '- dubluje pole „Twoja miejscowość” z HERO'],
    D: ['+ zajmuje mało miejsca', '+ kolejność jak na mapie', '- przewijanie w bok łatwo przeoczyć']},
   rec: 'B', uzasadnienie: 'Pole w HERO już sprawdza każdą miejscowość, więc pod mapą wystarczą najważniejsze punkty orientacyjne, a pełna lista jest o jedno kliknięcie. Blok zostaje krótki także na telefonie.'},

  /* ───────── 3 — Cennik ───────── */
  {id: '3.8', cz: '3', nav: 'Karty na telefonie', tytul: 'Jak ułożyć Twoje karty z portami na telefonie?',
   dlaczego: 'W 3.3 zdecydowałeś: karty pakietów z podłączanymi, migającymi portami zostają. Dziś na telefonie stoją pod sobą w pełnej wysokości — 3 karty FIBER to ok. 2,5 ekranu, a przy 4 pakietach na technologię (F13) będzie ok. 3,5 ekranu. Każda propozycja zachowuje model karty i port.',
   przed: 'aktualny-widok/pakiety-mobile.jpg', waski: true,
   A: ['Poziome przewijanie pełnych kart', 'Jedna karta na ekranie, następna wystaje z boku, kropki pokazują pozycję. Karta bez żadnych zmian.', telefon(`<div style="display:flex;gap:6px;overflow:hidden">${karta('100', 100, 55, {min: '150px'})}${karta('300', 300, 65, {min: '150px', etyk: 'Dla wymagających'})}</div><div style="text-align:center;margin-top:6px;color:#9fb0bd;letter-spacing:3px">●○○○</div>`)],
   B: ['Karty pod sobą, ale niższe', 'Ten sam model, mniejsze odstępy; cena 12-miesięczna i przycisk w jednym wierszu. Ok. 40% krótsze.', telefon(`${karta('50', 50, 45, {maly: true, etyk: 'Na start'})}<div style="height:6px"></div>${karta('100', 100, 55, {maly: true})}`)],
   C: ['Siatka 2 × 2', 'Cztery mniejsze karty jednej technologii na jednym ekranie. Port i miganie zostają, przycisk pod siatką.', telefon(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">${karta('50', 50, 45, {maly: true, szczegoly: false, etyk: 'Start'})}${karta('100', 100, 55, {maly: true, szczegoly: false, etyk: 'Rodzina'})}${karta('300', 300, 65, {maly: true, szczegoly: false, etyk: 'Praca'})}${karta('600', 600, '[79]', {maly: true, szczegoly: false, etyk: 'Max'})}</div><div style="margin-top:5px;background:#5a1420;border-radius:5px;text-align:center;font-size:9px;padding:4px">Zapytaj o wybrany pakiet</div>`)],
   D: ['Zostaje jak dziś', 'Pełne karty pod sobą; zmiana tylko w przełączniku technologii nad nimi.', telefon(karta('50', 50, 45, {etyk: 'Na start'}))],
   pc: {A: ['+ karta i port dokładnie jak na komputerze', '+ jeden ekran wysokości niezależnie od liczby pakietów', '- pozostałe pakiety schowane — trzeba przesunąć', '- przesuwanie w bok musi współgrać z przewijaniem strony'],
    B: ['+ wszystko widać, przewijając jak zwykle', '+ najmniejsze ryzyko dla testów przewijania', '- nadal ok. 2 ekranów przy 4 pakietach'],
    C: ['+ porównanie wszystkich pakietów naraz', '+ najkrótsze', '- karty o połowę węższe: drobniejsze napisy', '- przy 390 px ciasno dla nazw typu FIBER-600'],
    D: ['+ zero pracy i ryzyka', '- najdłuższa strona na telefonie']},
   rec: 'A', uzasadnienie: 'Karta zostaje nietknięta — dokładnie tak, jak chcesz — a długość strony nie rośnie z liczbą pakietów. Wymaga testu przewijania na 390 px (jak dotychczasowe testy RACK).'},

  {id: '3.9', cz: '3', nav: 'Nowy cennik (Tata)', tytul: 'Który zestaw nowych pakietów wybiera Tata? (wybór Taty)',
   dlaczego: 'F13: Tata poprosił, żebyś zaproponował cennik — po <b>4 pakiety</b> w każdej technologii: <b>LAN do 150 Mbit/s, FIBER do 600 Mbit/s, AIR do 150 Mbit/s</b>. Dziś: LAN 10–80 Mbit/s za 49–74 zł, AIR 10–80 Mbit/s za 54–94 zł, FIBER 50/100/300 Mbit/s za 45/55/65 zł (umowa 24 mies.). Poniżej cztery zestawy z cenami za umowę 24-miesięczną — to <b>propozycje do wyboru i poprawy przez Tatę</b>; nic nie zmienia się na stronie bez jego decyzji. Wysyłanie (upload) i ceny na 12 miesięcy Tata ustala osobno (dziś +5 zł). Oznacz <b>T</b> i pokaż mu ten ekran.',
   A: ['Równe kroki, ceny blisko obecnych', 'Proste progi, każdy pakiet ok. 2× szybszy od poprzedniego, ceny w krokach co 10 zł.', cennik([
     ['LAN', LAN, [['25', 49], ['50', 59], ['100', 69], ['150', 79]]],
     ['FIBER', FIB, [['100', 45], ['200', 55], ['400', 65], ['600', 79]]],
     ['AIR', AIR, [['25', 59], ['50', 69], ['100', 79], ['150', 89]]]], 'Mbit/s · cena za miesiąc, umowa 24 mies. AIR +10 zł jak dziś (koszt radia).')],
   B: ['Podwajanie prędkości', 'Każdy pakiet dokładnie 2× szybszy (ostatni do maksimum). Najłatwiej porównać.', cennik([
     ['LAN', LAN, [['20', 49], ['40', 59], ['80', 69], ['150', 79]]],
     ['FIBER', FIB, [['75', 45], ['150', 55], ['300', 65], ['600', 85]]],
     ['AIR', AIR, [['20', 54], ['40', 64], ['80', 79], ['150', 94]]]], 'Najniższe pakiety blisko obecnych — łatwe przejście dla dzisiejszych klientów.')],
   C: ['Tani start, duży skok wyżej', 'Najtańszy pakiet niżej niż dziś (przyciąga), wyższe pakiety szybkie i w podobnej cenie.', cennik([
     ['LAN', LAN, [['10', 39], ['50', 54], ['100', 64], ['150', 74]]],
     ['FIBER', FIB, [['50', 39], ['200', 55], ['400', 65], ['600', 79]]],
     ['AIR', AIR, [['10', 44], ['50', 64], ['100', 79], ['150', 94]]]], '„Od 39 zł” w haśle cennika (H.2).')],
   D: ['Jedna drabinka: Start · Dom · Rodzina · Max', 'Ta sama cena na danym poziomie we wszystkich technologiach; różni się tylko prędkość.', cennik([
     ['Cena', '#e9eef3', [['Start', 49], ['Dom', 59], ['Rodzina', 69], ['Max', 79]]],
     ['LAN', LAN, [['25', '·'], ['50', '·'], ['100', '·'], ['150', '·']]],
     ['FIBER', FIB, [['100', '·'], ['200', '·'], ['400', '·'], ['600', '·']]],
     ['AIR', AIR, [['25', '·'], ['50', '·'], ['100', '·'], ['150', '·']]]], 'Najprostsza komunikacja; AIR w tej samej cenie co LAN.')],
   pc: {A: ['+ ceny prawie jak dziś — mało zaskoczeń dla klientów', '+ prosta, równa drabinka', '+ FIBER zostaje najkorzystniejszy', '- brak pakietu tańszego niż 49 zł dla osób, którym wystarcza mało', '- przy tych samych cenach przychód na kliencie nie rośnie'],
    B: ['+ najłatwiej porównać (×2)', '+ dolne pakiety blisko obecnych', '- nietypowe 75 Mbit/s w FIBER', '- największa rozpiętość cen AIR'],
    C: ['+ niska cena wejścia przyciąga', '+ duża prędkość w średnich pakietach', '- najniższy pakiet 10 Mbit/s to dziś bardzo mało', '- niższy przychód z najtańszego pakietu'],
    D: ['+ najprostsze do zapamiętania i opisania', '+ etykiety „dla kogo” (3.4) wynikają z nazw', '- AIR tańszy niż dziś — koszt radia nie jest uwzględniony', '- odejście od nazw LAN-25M itd.']},
   rec: 'A', uzasadnienie: 'Najmniejsza zmiana dla obecnych klientów (ceny prawie te same, prędkości wyższe) i spełnia granice Taty: LAN/AIR do 150, FIBER do 600. Ostateczne kwoty należą do Taty — w uwagach można wpisać jego poprawki.'},

  /* ───────── 4 — Formularz i mail ───────── */
  {id: '4.4', cz: '4', nav: 'Serwer wysyłki', tytul: 'Gdzie ma działać serwer, który wysyła zapytania? (do omówienia z Tatą)',
   dlaczego: 'Wraca z rundy 4 (do omówienia). Nowe: domena i poczta mad-net.pl są na <b>SeoHost</b> (F15). Backend Node.js i kolejka SQLite działają lokalnie; potrzebny jest hosting i SMTP. Czy plan SeoHost uruchamia Node.js, trzeba sprawdzić w panelu (F19) — <b>bez podawania haseł w ankiecie</b>.',
   A: ['SeoHost — tam, gdzie domena i poczta', 'Jeśli plan obsługuje Node.js — obecny backend bez zmian; jeśli nie — ta sama logika w wersji PHP. Maile z poczty mad-net.pl.', ekran(`<div class="mk-grid" style="display:grid;gap:6px"><div class="mk-card" style="padding:6px 9px;font-size:10px">Formularz na stronie</div><div class="mk-card" style="padding:6px 9px;font-size:10px;border-color:#0c9a6a">SeoHost · Node.js <span style="color:#9fb0bd">albo PHP</span></div><div class="mk-card" style="padding:6px 9px;font-size:10px">Poczta mad-net.pl → Tata + klient</div></div>`)],
   B: ['Mały serwer VPS', 'Własny serwer z Node.js i trwałym dyskiem; poczta dalej z SeoHost. Więcej kontroli, osobny koszt i utrzymanie.', ekran(`<div style="display:grid;gap:6px"><div class="mk-card" style="padding:6px 9px;font-size:10px">Formularz na stronie</div><div class="mk-card" style="padding:6px 9px;font-size:10px">VPS · Node.js <span style="color:#ff7b19">(osobna opłata)</span></div><div class="mk-card" style="padding:6px 9px;font-size:10px">SMTP SeoHost → Tata + klient</div></div>`)],
   C: ['Zewnętrzna usługa formularzy', 'Gotowy serwis przyjmuje formularz i wysyła maile. Szybko, ale zwykle limit lub opłata, a dane klientów trafiają do obcej firmy.', ekran(`<div style="display:grid;gap:6px"><div class="mk-card" style="padding:6px 9px;font-size:10px">Formularz na stronie</div><div class="mk-card" style="padding:6px 9px;font-size:10px">Usługa zewnętrzna <span style="color:#ff203e">(limit / dane poza firmą)</span></div></div>`)],
   D: ['Na razie bez serwera: telefon i SMS z gotowym tekstem', 'Formularz otwiera SMS lub połączenie do 608 144 747 z podsumowaniem. Działa od razu; bez maila do klienta (4.7 czeka).', ekran(`<div style="display:grid;gap:6px"><div class="mk-card" style="padding:6px 9px;font-size:10px">Formularz na stronie</div><div class="mk-card" style="padding:6px 9px;font-size:10px">„Wyślij SMS” → aplikacja SMS z gotowym tekstem</div></div>`)],
   pc: {A: ['+ bez nowego dostawcy i nowych opłat', '+ maile wychodzą z prawdziwej skrzynki firmy', '+ wszystko w jednym panelu', '- jeśli brak Node.js — trzeba przepisać backend na PHP'],
    B: ['+ obecny backend bez zmian', '+ pełna kontrola', '- osobny koszt i aktualizacje serwera'],
    C: ['+ najszybszy start', '- dane klientów u obcej firmy', '- limity i opłaty'],
    D: ['+ działa od razu, bez kosztów', '- brak maila i kolejki zapytań', '- zależne od telefonu klienta']},
   rec: 'A', uzasadnienie: 'Domena i poczta już są na SeoHost, więc tam jest najmniej nowych kosztów i kont. Najpierw sprawdzić w panelu, czy jest Node.js (F19); od tego zależy, czy backend zostaje, czy dostaje wersję PHP.'},

  {id: '4.8', cz: '4', nav: 'Treść maila', tytul: 'Co dokładnie ma być w mailu z potwierdzeniem?',
   dlaczego: 'W 4.7 Tata wybrał formę: list + małe logo + przyciski „Zadzwoń 608 144 747” i „Zobacz cennik” (do dopracowania). Do ustalenia jest treść. Znany fakt: odpowiadamy w ciągu 2 dni roboczych (F8); przebieg podłączenia (F10) jeszcze nieznany.',
   A: ['Krótko: podziękowanie, wynik, termin odpowiedzi', 'Trzy zdania, przyciski i podpis „Zespół MAD-NET”.', mail(`<b>Dzień dobry,</b><p style="margin:5px 0">dziękujemy za zapytanie. Miejscowość [Rewal] jest wstępnie w zasięgu. Odpowiemy w ciągu 2 dni roboczych.</p>${przyciskiMail}<span style="color:#666">Zespół MAD-NET</span>`)],
   B: ['Pełne podsumowanie + „Co dalej” w 3 krokach', 'Tabelka: pakiet, cena, okres umowy, adres, preferowany kontakt; pod nią 3 kroki (sprawdzamy adres → dzwonimy → ustalamy termin).', mail(`<b>Dzień dobry,</b><p style="margin:5px 0">dziękujemy za zapytanie — odpowiemy w ciągu 2 dni roboczych.</p><table style="font-size:10px;border-collapse:collapse"><tr><td style="color:#666;padding-right:8px">Pakiet</td><td>[FIBER-100 · 55 zł · 24 mies.]</td></tr><tr><td style="color:#666">Adres</td><td>[Rewal, ul. …]</td></tr><tr><td style="color:#666">Kontakt</td><td>[telefon, po południu]</td></tr></table><p style="margin:5px 0;font-size:10px">1. Sprawdzamy adres · 2. Dzwonimy · 3. Ustalamy termin</p>${przyciskiMail}`)],
   C: ['Jak B + „Jak przygotować się do wizyty”', 'Dodatkowo krótka lista: dostęp do miejsca montażu, gniazdko, zgoda zarządcy — po uzupełnieniu F10.', mail(`<b>Dzień dobry,</b><p style="margin:5px 0">[podsumowanie jak w B]</p><p style="margin:5px 0;font-size:10px"><b>Przed wizytą:</b> [F10 — do uzupełnienia przez Tatę]</p>${przyciskiMail}`)],
   D: ['Krótko + podpis Taty i dane firmy', 'Jak A, ale podpisane „Grzegorz Madej, MAD-NET” i stopka: adres, NIP, telefon.', mail(`<b>Dzień dobry,</b><p style="margin:5px 0">dziękujemy za zapytanie. Odpowiemy w ciągu 2 dni roboczych.</p>${przyciskiMail}<span>Grzegorz Madej · MAD-NET</span><div style="color:#888;font-size:9px;border-top:1px solid #ddd;margin-top:6px;padding-top:4px">ul. Kamieniecka 19B/7, 72-320 Trzebiatów · NIP 671-103-67-80</div>`)],
   pc: {A: ['+ czyta się w 10 sekund', '+ niczego nie trzeba uzupełniać', '- klient nie widzi, co dokładnie wysłał'],
    B: ['+ klient ma wszystko w jednym miejscu', '+ mniej telefonów z pytaniem „co wybrałem?”', '+ dane już są w formularzu', '- dłuższy mail'],
    C: ['+ przygotowany klient = szybsza instalacja', '- czeka na fakty od Taty (F10)', '- najdłuższy'],
    D: ['+ osobisty ton', '+ pełne dane firmy', '- imię Taty w każdym mailu — wymaga jego zgody']},
   rec: 'B', uzasadnienie: 'Formularz ma już wszystkie dane, więc podsumowanie nic nie kosztuje, a oszczędza dopytywania. Sekcję z C można dodać później, gdy Tata opisze podłączenie (F10).'},

  /* ───────── 5 — Katalog ───────── */
  {id: '5.3', cz: '5', nav: 'Dopracowanie zygzaka', tytul: 'Jak dopracować zygzak w katalogu usług?',
   dlaczego: 'W 5.1 zostaje zygzak z mniejszymi zdjęciami i 3 punktami „co obejmuje” (do dopracowania). Propozycje punktów (bez marek, F14): <b>Internet</b> — LAN · FIBER · AIR; <b>Monitoring</b> — kamery · alarmy · kontrola dostępu; <b>Sieci IT</b> — okablowanie · Wi‑Fi · szafy sieciowe; <b>WWW</b> — projekt · hosting · domena; <b>TV/SAT</b> — antena naziemna · satelitarna · rozprowadzenie sygnału.',
   przed: 'aktualny-widok/katalog.jpg',
   A: ['Zdjęcie ok. 40% szerokości + 3 punkty z kreską', 'Najbliżej obecnego układu: mniejsze zdjęcie, obok nazwa, zdanie, 3 punkty i przycisk „Poznaj usługę”.', ekran(`<div style="display:grid;grid-template-columns:.8fr 1.2fr;gap:9px;align-items:center"><img src="${IL}usluga-monitoring.jpg" alt="Obecne zdjęcie usługi" style="width:100%;height:90px;object-fit:cover;border-radius:5px"><div><b>Monitoring i alarmy</b>${pkt3('kamery', 'alarmy', 'kontrola dostępu')}<span style="display:inline-block;margin-top:6px;background:#d21f3a;border-radius:5px;padding:3px 7px;font-size:9px">Poznaj usługę</span></div></div>`)],
   B: ['Ilustracje SVG zamiast zdjęć + punkty jako chipy', 'Własne ilustracje z etapu 8 (spójne z RACK), punkty w formie chipów.', ekran(`<div style="display:grid;grid-template-columns:.8fr 1.2fr;gap:9px;align-items:center"><img src="${IMG}uslugi/monitoring.svg" alt="Ilustracja usługi" style="width:100%;height:90px;object-fit:contain;background:#101820;border-radius:5px"><div><b>Monitoring i alarmy</b><div style="margin-top:5px">${chip('kamery')}${chip('alarmy')}${chip('kontrola dostępu')}</div></div></div>`)],
   C: ['Zdjęcie 1/3 + 3 punkty z ikonami + „dla kogo”', 'Każdy punkt z małą ikoną, pod spodem jedno zdanie: dom / firma.', ekran(`<div style="display:grid;grid-template-columns:.6fr 1.4fr;gap:9px;align-items:center"><img src="${IL}usluga-monitoring.jpg" alt="Obecne zdjęcie usługi" style="width:100%;height:80px;object-fit:cover;border-radius:5px"><div><b>Monitoring i alarmy</b>${pkt3('kamery', 'alarmy', 'kontrola dostępu', true)}<div style="font-size:9.5px;color:#9fb0bd;margin-top:4px">Dla domu, sklepu i biura.</div></div></div>`)],
   D: ['Zdjęcie jako wąski pas tła', 'Zdjęcie przyciemnione za tekstem, 3 punkty w trzech kolumnach. Bez naprzemienności — każda usługa to pas.', ekran(`<div style="position:relative;border-radius:6px;overflow:hidden"><img src="${IL}usluga-monitoring.jpg" alt="Obecne zdjęcie usługi" style="width:100%;height:110px;object-fit:cover;filter:brightness(.35)"><div style="position:absolute;inset:10px"><b>Monitoring i alarmy</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:20px;font-size:10px"><span>kamery</span><span>alarmy</span><span>kontrola dostępu</span></div></div></div>`)],
   pc: {A: ['+ dokładnie wybrany zygzak, tylko gęstszy', '+ najmniej pracy', '+ zdjęcia już są', '- zdjęcia ilustracyjne zostają do czasu własnych grafik'],
    B: ['+ jeden styl z RACK i ikonami', '+ ostre na każdym ekranie', '- ilustracje mniej „prawdziwe” niż zdjęcia'],
    C: ['+ najwięcej informacji', '- najgęstszy wizualnie', '- zdanie „dla kogo” trzeba napisać dla 5 usług'],
    D: ['+ efektowne, nowoczesne', '- odchodzi od zygzaka z 5.1', '- tekst na zdjęciu słabiej czytelny']},
   rec: 'A', uzasadnienie: 'Realizuje 5.1 bez nowego stylu: mniejsze zdjęcie zostawia miejsce na 3 konkretne punkty i przycisk.'},

  /* ───────── 6 — Podstrony ───────── */
  {id: '6.4', cz: '6', nav: 'Powtórzenia Internet', tytul: 'Co z powtórzeniami na stronie Internet?',
   dlaczego: 'Wraca z rundy 4 (pominięte). Nowe: w 6.5 RACK został sekcją specjalną strony Internet, a w 3.3 karty pakietów z portami zostają. Dziś strona ma RACK, schemat trzech mediów i trzy karty opisujące LAN/FIBER/AIR — trzy razy to samo.',
   przed: 'aktualny-widok/internet.jpg',
   A: ['RACK + schemat; opisowe karty LAN/FIBER/AIR usunąć', 'Linki „Pakiety LAN / FIBER / AIR” trafiają pod schemat każdej technologii.', ekran(`<img src="./aktualny-widok/rack.jpg" alt="Obecna szafa RACK" style="display:block;width:100%;max-height:90px;object-fit:cover;border-radius:5px"><img src="${IMG}uslugi/internet.svg" alt="Schemat" style="display:block;width:100%;height:60px;object-fit:contain;margin-top:5px"><div style="margin-top:4px"><span style="text-decoration:line-through;color:#8fa0ad;font-size:10px">karty LAN · FIBER · AIR</span></div>`)],
   B: ['Zostawić wszystkie trzy elementy', 'Karty dają dłuższy opis, schemat — obraz, RACK — interakcję.', ekran(`<img src="./aktualny-widok/rack.jpg" alt="Obecna szafa RACK" style="display:block;width:100%;max-height:90px;object-fit:cover;border-radius:5px"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:5px">${['LAN', 'FIBER', 'AIR'].map(t => `<div style="background:#141d27;border:1px solid #344250;border-radius:5px;padding:5px;font-size:9px">${t}</div>`).join('')}</div>`)],
   C: ['Tylko schemat; RACK wyłącznie w cenniku', 'Wymaga zmiany decyzji 6.5 (RACK jako sekcja specjalna Internetu).', ekran(`<img src="${IMG}uslugi/internet.svg" alt="Schemat" style="display:block;width:100%;height:110px;object-fit:contain">`)],
   D: ['RACK + schemat, a zamiast opisów po jednej Twojej karcie pakietu', 'Pod schematem każdej technologii najpopularniejszy pakiet w modelu karty z portem (3.3) i link „wszystkie pakiety”.', ekran(`<img src="${IMG}uslugi/internet.svg" alt="Schemat" style="display:block;width:100%;height:56px;object-fit:contain"><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px">${karta('100', 100, 55, {maly: true, szczegoly: false})}${karta('300', 300, 65, {maly: true, szczegoly: false, etyk: 'Dla wymagających'})}</div>`)],
   pc: {A: ['+ koniec powtórzeń', '+ zgodne z 6.5 (RACK = sekcja specjalna)', '+ krótsza strona', '- dłuższy opis technologii znika (zostaje w podpisach schematu)'],
    B: ['+ zero pracy', '- trzy razy to samo — wydłuża stronę'],
    C: ['+ najkrótsza strona', '- sprzeczne z 6.5'],
    D: ['+ zamiast opisu — konkretny pakiet z ceną', '+ wykorzystuje Twój model karty', '- dubluje cennik', '- ceny w dwóch miejscach (z jednych danych, ale do pilnowania)']},
   rec: 'A', uzasadnienie: 'RACK już pokazuje pakiety i porty, a schemat — różnice technologii. Karty opisowe nic nie dodają; zgodne z 6.5.'},

  {id: '6.6', cz: '6', nav: 'Hasło: Internet', tytul: 'Jakie hasło w HERO strony Internet?',
   dlaczego: 'Dziś: „Internet do pracy. <b>I po pracy.</b>” — zgrabne, ale bez faktu. Prędkości w nawiasach zależą od wyboru Taty w 3.9.',
   przed: 'przed/internet-hero.jpg',
   A: ['„Internet w domu i firmie. LAN, FIBER albo AIR.”', 'Czerwona część to trzy technologie.', haslo('Internet w domu i firmie.', 'LAN, FIBER albo AIR.', 'Kabel, światłowód albo radio — sprawdzimy, co dociera pod Twój adres.', 'Internet')],
   B: ['„Trzy łącza. Do [600] Mbit/s.”', 'Prędkość maksymalna w nagłówku.', haslo('Trzy łącza.', 'Do [600] Mbit/s.', 'Światłowód do [600], kabel i radio do [150] Mbit/s.', 'Internet')],
   C: ['„Internet nad morzem. Także tam, gdzie nie ma kabla.”', 'Fakt o AIR: radio dociera tam, gdzie nie ma przewodów.', haslo('Internet nad morzem.', 'Także tam, gdzie nie ma kabla.', 'Gdzie nie dojdzie kabel ani światłowód, podłączamy internet radiowy AIR.', 'Internet')],
   D: ['Zostaje „Internet do pracy. I po pracy.”', 'Bez zmian.', haslo('Internet do pracy.', 'I po pracy.', 'Pracuj z domu, oglądaj filmy i rozmawiaj z bliskimi.', 'obecnie')],
   pc: {A: ['+ jasno, co oferujecie', '+ niezależne od cen', '- skróty LAN/FIBER/AIR wymagają wyjaśnienia pod spodem'],
    B: ['+ liczba przyciąga uwagę', '- zależy od 3.9', '- „do” bywa odbierane jako obietnica'],
    C: ['+ odpowiada na częsty problem na wsi', '+ lokalny charakter', '- zawęża przekaz do AIR'],
    D: ['+ lubiane, zgrabne', '- bez faktu (T.1)']},
   rec: 'A', uzasadnienie: 'Strona Internet wyjaśnia technologie — nagłówek z ich nazwami zapowiada RACK i schemat poniżej.'},

  {id: '6.7', cz: '6', nav: 'Hasło: Monitoring', tytul: 'Jakie hasło w HERO strony Monitoring i alarmy?',
   dlaczego: 'Dziś: „Miej wejścia <b>pod kontrolą.</b>” Sekcja specjalna tej strony to „ile kamer potrzebujesz” (6.5). Bez marek (F14).',
   przed: 'przed/monitoring-hero.jpg',
   A: ['„Monitoring i alarmy. Kamery, alarm, kontrola dostępu.”', 'Czerwona część wylicza zakres.', haslo('Monitoring i alarmy.', 'Kamery, alarm, kontrola dostępu.', 'Dobierzemy liczbę kamer i zakres alarmu do budynku.', 'Monitoring')],
   B: ['„Ile kamer potrzebujesz? Policzymy na miejscu.”', 'Pytanie zapowiada sekcję specjalną.', haslo('Ile kamer potrzebujesz?', 'Policzymy na miejscu.', 'Kamery, alarmy i kontrola dostępu dla domu i firmy.', 'Monitoring')],
   C: ['„Monitoring. Certyfikowany sprzęt i montaż.”', 'Fakt o sprzęcie bez marek (F14).', haslo('Monitoring.', 'Certyfikowany sprzęt i montaż.', 'Kamery, alarmy i kontrola dostępu — dobór, montaż i konfiguracja.', 'Monitoring')],
   D: ['Zostaje „Miej wejścia pod kontrolą.”', 'Bez zmian.', haslo('Miej wejścia', 'pod kontrolą.', 'Obserwuj otoczenie i sygnalizuj zdarzenia w budynku.', 'obecnie')],
   pc: {A: ['+ pełny zakres w jednym zdaniu', '+ fakt bez obietnic', '- dość długie'],
    B: ['+ wciąga i prowadzi do kalkulatora kamer', '- „na miejscu” wymaga potwierdzenia, że jest wizyta'],
    C: ['+ buduje zaufanie bez marek', '- „certyfikowany” musi być prawdą dla całego sprzętu'],
    D: ['+ bez zmian', '- bez faktu (T.1)']},
   rec: 'A', uzasadnienie: 'Najprościej mówi, co obejmuje usługa — te same 3 punkty co w katalogu (5.3).'},

  {id: '6.8', cz: '6', nav: 'Hasło: Sieci IT', tytul: 'Jakie hasło w HERO strony Sieci i IT?',
   dlaczego: 'Dziś: „Komputery i Wi‑Fi. <b>W jednej sieci.</b>” Sekcja specjalna: schemat sieci domowej/firmowej (6.5).',
   A: ['„Sieci LAN i Wi‑Fi. Od szafy po gniazdko.”', 'Zakres prac w obrazowym skrócie.', haslo('Sieci LAN i Wi‑Fi.', 'Od szafy po gniazdko.', 'Okablowanie, punkty Wi‑Fi i szafy sieciowe dla domu i biura.', 'Sieci i IT')],
   B: ['„Sieć w domu i firmie. Kabel i Wi‑Fi.”', 'Najprostsze.', haslo('Sieć w domu i firmie.', 'Kabel i Wi‑Fi.', 'Dobierzemy układ sieci do pomieszczeń i pracy zespołu.', 'Sieci i IT')],
   C: ['„Sieci i IT. Certyfikowany, atestowany sprzęt.”', 'Fakt o sprzęcie (F14).', haslo('Sieci i IT.', 'Certyfikowany, atestowany sprzęt.', 'Okablowanie, Wi‑Fi i szafy sieciowe.', 'Sieci i IT')],
   D: ['Zostaje „Komputery i Wi‑Fi. W jednej sieci.”', 'Bez zmian.', haslo('Komputery i Wi‑Fi.', 'W jednej sieci.', 'Połącz stanowiska i zaplanuj dostęp bezprzewodowy.', 'obecnie')],
   pc: {A: ['+ obrazowo pokazuje zakres', '+ zapowiada schemat', '- „szafa” może nie mówić nic klientowi domowemu'],
    B: ['+ zrozumiałe dla każdego', '- mało charakteru'],
    C: ['+ zaufanie bez marek', '- sucho'],
    D: ['+ bez zmian', '- bez faktu (T.1)']},
   rec: 'A', uzasadnienie: '„Od szafy po gniazdko” to konkretny zakres i łączy się z motywem szafy RACK.'},

  {id: '6.9', cz: '6', nav: 'Hasło: WWW', tytul: 'Jakie hasło w HERO strony Strony WWW i hosting?',
   dlaczego: 'Dziś: „Pokaż ofertę. <b>Ułatw kontakt.</b>” Sekcja specjalna: ta strona MAD-NET jako przykład (U14, 6.5).',
   przed: 'przed/www-hero.jpg',
   A: ['„Strony WWW. Ta strona to nasza praca.”', 'Najmocniejszy dowód — czytelnik właśnie ją ogląda.', haslo('Strony WWW.', 'Ta strona to nasza praca.', 'Projekt, hosting i domena dla Twojej firmy — czytelnie na telefonie i komputerze.', 'WWW i hosting')],
   B: ['„Strona dla Twojej firmy. Z hostingiem i domeną.”', 'Pełny pakiet w nagłówku.', haslo('Strona dla Twojej firmy.', 'Z hostingiem i domeną.', 'Projekt, publikacja i wsparcie po starcie.', 'WWW i hosting')],
   C: ['„Pokaż ofertę. Na telefonie i komputerze.”', 'Zostaje początek, fakt o responsywności.', haslo('Pokaż ofertę.', 'Na telefonie i komputerze.', 'Czytelna strona, hosting i domena.', 'WWW i hosting')],
   D: ['Zostaje „Pokaż ofertę. Ułatw kontakt.”', 'Bez zmian.', haslo('Pokaż ofertę.', 'Ułatw kontakt.', 'Czytelna strona na komputerze, tablecie i telefonie.', 'obecnie')],
   pc: {A: ['+ dowód zamiast obietnicy', '+ zapowiada sekcję specjalną', '- strona musi być naprawdę dopracowana przed publikacją'],
    B: ['+ jasny zakres', '- brzmi jak każda agencja'],
    C: ['+ mała zmiana', '- responsywność to dziś standard'],
    D: ['+ bez zmian', '- bez faktu (T.1)']},
   rec: 'A', uzasadnienie: 'Klient ogląda dowód w tej samej chwili — to najbardziej przekonujący fakt, jaki można podać.'},

  {id: '6.10', cz: '6', nav: 'Hasło: TV/SAT', tytul: 'Jakie hasło w HERO strony Instalacje TV/SAT?',
   dlaczego: 'Dziś: „Oglądaj telewizję. <b>Dobierz instalację.</b>” Sekcja specjalna: dobór anteny (6.5). Bez zdjęć anten z realizacji (F12) i bez marek (F14).',
   A: ['„Anteny TV i SAT. Montaż i ustawienie sygnału.”', 'Zakres usługi.', haslo('Anteny TV i SAT.', 'Montaż i ustawienie sygnału.', 'Antena naziemna lub satelitarna i rozprowadzenie sygnału po budynku.', 'TV/SAT')],
   B: ['„Telewizja naziemna i satelitarna. Jedna instalacja w budynku.”', 'Akcent na rozprowadzenie sygnału do wielu pokoi.', haslo('Telewizja naziemna i satelitarna.', 'Jedna instalacja w budynku.', 'Dobierzemy antenę i punkty odbioru.', 'TV/SAT')],
   C: ['„Dobry sygnał. Antenę ustawiamy na miejscu.”', 'Fakt o sposobie pracy.', haslo('Dobry sygnał.', 'Antenę ustawiamy na miejscu.', 'Sprawdzimy warunki odbioru i dobierzemy instalację.', 'TV/SAT')],
   D: ['Zostaje „Oglądaj telewizję. Dobierz instalację.”', 'Bez zmian.', haslo('Oglądaj telewizję.', 'Dobierz instalację.', 'Antena, przewody i punkty odbioru dopasowane do budynku.', 'obecnie')],
   pc: {A: ['+ jasno, co robicie', '+ zapowiada dobór anteny', '- dość techniczne'],
    B: ['+ odpowiada na częsty problem (TV w kilku pokojach)', '- długie'],
    C: ['+ podkreśla pracę na miejscu', '- „dobry sygnał” to obietnica'],
    D: ['+ bez zmian', '- bez faktu (T.1)']},
   rec: 'A', uzasadnienie: 'Prosty, sprawdzalny zakres usługi; sekcja doboru anteny rozwija go niżej.'},

  /* ───────── 7 — O firmie ───────── */
  {id: '7.5', cz: '7', nav: 'Zamiast zdjęcia Taty', tytul: 'Co pokazać w „O firmie” zamiast zdjęcia Taty?',
   dlaczego: 'W 7.4 zostaje imię i nazwisko oraz kilka zdań Taty, ale <b>Tata nie chce swojego zdjęcia</b>. Twoja sugestia: przedmiot z logo firmy. Odpadają zdjęcia realizacji, anten i nadajników (F12). Co z logo istnieje (auto, odzież, kubek) — F18. Oznacz <b>T</b>, jeśli Tata ma wybrać.',
   A: ['Tabliczka z logo na czernionym, szczotkowanym metalu', 'Ten sam materiał co logo na urządzeniach RACK (3.7). Może być renderem od razu, bez sesji zdjęciowej; później ewentualnie zdjęcie prawdziwej tabliczki.', blaszka],
   B: ['Samochód firmowy z logo', 'Bok auta z logo, kadr bez tablic rejestracyjnych i bez osób. Tylko jeśli auto jest oznakowane (F18).', auto],
   C: ['Przedmiot z logo na biurku', 'Kubek, teczka albo odzież robocza z haftem — prosta martwa natura.', przedmiot],
   D: ['Krajobraz okolicy z logo', 'Zdjęcie latarni lub portu (jak w HERO, 8.5) z logo w rogu — bez przedmiotów.', krajobraz],
   pc: {A: ['+ gotowe od razu, bez zdjęć i zgód', '+ spójne z RACK i Twoją decyzją 3.7', '+ elegancko i „technicznie”', '- render, nie prawdziwe zdjęcie'],
    B: ['+ prawdziwy dowód działającej firmy', '+ auto widać też w okolicy — rozpoznawalność', '- wymaga oznakowanego auta (F18)', '- trzeba uważać na tablice i otoczenie'],
    C: ['+ ciepłe, „ludzkie” bez pokazywania osoby', '- wymaga przedmiotu z logo', '- łatwo o efekt „gadżetu reklamowego”'],
    D: ['+ zero dodatkowych materiałów', '- powtarza HERO strony głównej', '- nic nie mówi o firmie']},
   rec: 'A', uzasadnienie: 'Nie wymaga ani zgody na wizerunek, ani sesji zdjęciowej, a materiał jest ten sam, który wybrałeś dla logo na urządzeniach (3.7) — strona O firmie i RACK będą spójne.'},

  {id: '7.6', cz: '7', nav: 'Dane firmy', tytul: 'Jak pokazać dane firmy, skoro nie będzie realizacji ze zdjęciami?',
   dlaczego: 'W T.7 wybrałeś: na razie tylko dane firmy (od 2013, adres, NIP) w stopce i O firmie — „do dopracowania”. Nowe: zdjęć realizacji nie będzie wcale (F12), a firma ma wizytówkę Google (F16). Nie kopiujemy opinii na stronę bez zgody autorów — najwyżej link.',
   A: ['Tylko stopka + karta „Dane firmy” w O firmie', 'Dokładnie jak w T.7: od 18.10.2013, adres, NIP, REGON, obszar działania (38 miejscowości).', ekran(`<div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:10px;font-size:10.5px;line-height:1.7"><b style="font-size:12px">Dane firmy</b><br>MAD-NET · od 18 października 2013<br>ul. Kamieniecka 19B/7, 72-320 Trzebiatów<br>NIP 671-103-67-80 · REGON 321437754<br>Obszar: 38 miejscowości</div>`)],
   B: ['+ poprawiony pasek faktów pod HERO strony głównej', 'Pasek już jest („Od 2013 r. · LAN · FIBER · AIR · Biuro w Trzebiatowie, ul. Kamieniecka 19B/7”). Adres domowy zamienić na „38 miejscowości” i „odpowiedź do 2 dni roboczych”.', ekran(`<div style="font-weight:800;font-size:15px">Internet po sąsiedzku.</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;border-top:1px solid #344250;padding-top:8px;font-size:10px;color:#cfd8df"><span><b style="color:#fff">od 2013</b> w regionie</span><span><b style="color:#fff">38</b> miejscowości</span><span>odpowiedź <b style="color:#fff">do 2 dni</b> roboczych</span></div>`)],
   C: ['+ przycisk „Opinie w Google”', 'Link do wizytówki w stopce i O firmie — klient sam czyta opinie, bez kopiowania ich na stronę.', ekran(`<div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:10px;font-size:10.5px">MAD-NET · od 2013 · NIP 671-103-67-80</div><span style="display:inline-block;margin-top:8px;border:1px solid #d21f3a;border-radius:6px;padding:4px 9px;font-size:10px">★ Zobacz opinie w Google</span>`)],
   D: ['B + C razem', 'Pasek faktów na stronie głównej i link do opinii w stopce / O firmie.', ekran(`<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:10px;color:#cfd8df;border-bottom:1px solid #344250;padding-bottom:8px"><span><b style="color:#fff">od 2013</b></span><span><b style="color:#fff">38</b> miejscowości</span><span><b style="color:#fff">do 2 dni</b> odpowiedź</span></div><span style="display:inline-block;margin-top:10px;border:1px solid #d21f3a;border-radius:6px;padding:4px 9px;font-size:10px">★ Zobacz opinie w Google</span>`)],
   pc: {A: ['+ dokładnie T.7, nic do sprawdzania', '- mało widoczne — tylko stopka i podstrona'],
    B: ['+ fakty widoczne od pierwszego ekranu', '+ wszystkie trzy już potwierdzone', '- kolejny element w HERO'],
    C: ['+ prawdziwe opinie bez kopiowania', '+ zero pracy przy aktualizacji', '- wyprowadza klienta ze strony', '- zależy od tego, jakie opinie są w wizytówce'],
    D: ['+ najpełniejszy obraz prawdziwej firmy', '- dwa nowe elementy do wdrożenia']},
   rec: 'D', uzasadnienie: 'Skoro realizacji ze zdjęciami nie będzie, zaufanie budują potwierdzone liczby i prawdziwe opinie. Oba elementy są tanie i nie wymagają nowych materiałów; link do wizytówki trzeba tylko skrócić do stałego adresu.'}
 ],
 poprawki: null,
 fakty: {
  zakladka: 'Fakty od Taty', tytul: 'Fakty od Taty',
  wstep: 'Znane fakty są już wpisane (rundy 1–4). Brakujące wracają; doszły dwa nowe: F18 (co ma logo — do 7.5) i F19 (plan SeoHost — do 4.4). Bez haseł i danych klientów.',
  lista: [
   {id: 'F1', grupa: 'Firma', t: 'Rok założenia firmy', ph: '', uzycie: 'O firmie, stopka, hasła (H.5)', def: '18 października 2013'},
   {id: 'F2', grupa: 'Firma', t: 'Adres biura / siedziby', ph: '', uzycie: 'Kontakt, stopka (bez mapy dojazdu)', def: 'ul. Kamieniecka 19B/7, 72-320 Trzebiatów'},
   {id: 'F3', grupa: 'Firma', t: 'Godziny pracy biura i telefonu', ph: 'np. pon.–pt. 8–16, sob. 9–12', uzycie: 'Kontakt, stopka, H.4/C'},
   {id: 'F4', grupa: 'Firma', t: 'NIP (i REGON, jeśli ma być widoczny)', ph: '', uzycie: 'stopka, O firmie, mail (4.8/D)', def: 'NIP 671-103-67-80 · REGON 321437754'},
   {id: 'F5', grupa: 'Firma', t: 'Adres e-mail do zapytań', ph: 'tylko adres, bez haseł', uzycie: 'formularz (odbiorca), Kontakt', def: 'propozycja: zapytania@mad-net.pl (do potwierdzenia z Tatą)'},
   {id: 'F6', grupa: 'Ludzie', t: 'Imię i nazwisko osoby prowadzącej firmę', ph: '', uzycie: 'O firmie (bez zdjęcia), podpis maila', def: 'Grzegorz Madej'},
   {id: 'F7', grupa: 'Ludzie', t: 'Kilka zdań Taty o firmie', ph: 'jak zaczynał, dlaczego lokalnie, co lubi w tej pracy', uzycie: 'O firmie (7.4)'},
   {id: 'F8', grupa: 'Obsługa', t: 'Czas odpowiedzi na zapytanie', ph: '', uzycie: 'H.4, mail (4.8), pasek faktów (7.6)', def: 'do 2 dni roboczych'},
   {id: 'F9', grupa: 'Obsługa', t: 'Typowy czas od zgłoszenia do podłączenia', ph: 'np. LAN 3–5 dni, AIR 1–2 dni, FIBER 2 tygodnie', uzycie: '„Jak wygląda podłączenie” (U16)'},
   {id: 'F10', grupa: 'Obsługa', t: 'Jak wygląda podłączenie krok po kroku', ph: 'kto dzwoni, kiedy wizyta, ile trwa montaż, co klient przygotowuje', uzycie: 'U16, mail (4.8/C)'},
   {id: 'F11', grupa: 'Zasięg', t: 'Miejscowości w zasięgu — osobno dla LAN, FIBER, AIR', ph: 'np. Trzebiatów: LAN, FIBER, AIR; Mrzeżyno: LAN, AIR…', uzycie: 'wstępna kwalifikacja, HERO, chipy (2.7)'},
   {id: 'F12', grupa: 'Zasięg', t: 'Realizacje', ph: '', uzycie: 'T.7 / 7.6', def: 'Tata nie chce i nie może umieszczać zdjęć realizacji ani anten czy nadajników'},
   {id: 'F13', grupa: 'Oferta', t: 'Nowa oferta: 4 pakiety w każdej technologii', ph: '', uzycie: 'pytanie 3.9 (wybór Taty)', def: 'LAN do 150, FIBER do 600, AIR do 150 Mbit/s — zestaw do wyboru w 3.9'},
   {id: 'F14', grupa: 'Oferta', t: 'Sprzęt, który montujecie', ph: '', uzycie: 'wszystkie teksty', def: 'bez marek sprzętu i urządzeń; najwyżej „certyfikowany, atestowany sprzęt”'},
   {id: 'F15', grupa: 'Technika', t: 'Hosting domeny i poczty', ph: '', uzycie: 'wysyłka formularza (4.4)', def: 'domena i poczta mad-net.pl na SeoHost'},
   {id: 'F16', grupa: 'Technika', t: 'Wizytówka Google / opinie', ph: '', uzycie: '7.6 — link „Zobacz opinie w Google”', def: 'jest — „Mad-Net” w wyszukiwarce Google; potrzebny stały link do wizytówki'},
   {id: 'F17', grupa: 'Inne', t: 'Co Tata koniecznie chce mieć na stronie', ph: '', uzycie: '—'},
   {id: 'F18', grupa: 'Firma', t: 'Co ma logo MAD-NET: auto, odzież, kubek, tabliczka?', ph: 'np. auto oznakowane z obu stron, polary z haftem', uzycie: 'O firmie (7.5)'},
   {id: 'F19', grupa: 'Technika', t: 'Plan SeoHost: czy panel ma Node.js / SSH?', ph: 'nazwa planu i co jest w panelu — bez haseł', uzycie: 'serwer wysyłki (4.4)'}
  ]
 },
 eksport: {plik: 'MAD-NET_decyzje_UI_runda5', prefiksGrafik: 'R5_'}
};

/* Silnik wyświetla tytuł, opis pytania, opisy propozycji i uzasadnienie jako zwykły tekst —
   wyróżnienia <b>/<code> zostawiamy w źródle dla czytelności, a tu je zdejmujemy. */
{
 const tekst = t => typeof t === 'string' ? t.replace(/<\/?(b|code)>/g, '') : t;
 for (const p of ANKIETA.pytania) {
  p.dlaczego = tekst(p.dlaczego);
  p.uzasadnienie = tekst(p.uzasadnienie);
  for (const L of 'ABCD') if (p[L]) { p[L][0] = tekst(p[L][0]); p[L][1] = tekst(p[L][1]); }
 }
}
