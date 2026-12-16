/* MAD-NET · dane ankiety UI, runda 6 — format skilla generuj-ankiete-abcd (FORMAT_DANYCH.md).
   Wygenerowane z eksportu rundy 5 (decyzje/runda-5.md): pytania bez odpowiedzi (8.4, 8.5, 7.5),
   nowe propozycje tam, gdzie żadna nie pasowała (5.4, 6.4, 6.7–6.10, 7.6), cennik z opieką (3.10–3.12) i 3.13.
   Pomocnicze makiety skopiowane z rundy 5.
   Budowanie:
   node ~/.claude/skills/generuj-ankiete-abcd/zbuduj.mjs docs/ui-redesign/dane-ankiety-r6.js docs/ui-redesign/ANKIETA_UI_R6.html */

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

/* 8.6 — cztery nowe wizualizacje: połączenie przejścia (8.4-1) i snopu (8.4-2), latarnia z lewej albo z prawej */
const SNOP_GRAD = (id, odwr) => `<linearGradient id="${id}" x1="${odwr ? 1 : 0}" x2="${odwr ? 0 : 1}"><stop offset="0" stop-color="#fff6d8" stop-opacity=".6"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>`;
const RUCH = (kl, ox, oy, od, doo, s = 6) => `<style>.${kl}{transform-origin:${ox}px ${oy}px;animation:${kl}k ${s}s ease-in-out infinite alternate}@keyframes ${kl}k{from{transform:rotate(${od}deg)}to{transform:rotate(${doo}deg)}}@media (prefers-reduced-motion:reduce){.${kl}{animation:none}}</style>`;
const [niechX, niechY] = pxy(54.09537, 15.08200, 320, 180);

/* A — latarnia z lewej, snop w prawo na mapę; tekst i pole pod snopem */
const wiz6A = svg(
 `<defs>${SNOP_GRAD('r6aG')}<linearGradient id="r6aF" x1="0" x2="1"><stop offset=".3" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="r6aM"><rect width="320" height="180" fill="url(#r6aF)"/></mask>${RUCH('r6a-snop', 39, 49, -4, 7)}</defs>
 <rect width="320" height="180" fill="#0e2233"/>
 <svg x="120" y="20" width="200" height="160" viewBox="0 0 200 160" preserveAspectRatio="none">${warstwaMapy(200, 160, {morze: '#0e2233', lad: '#121a22', brzeg: '#8fc4e4'})}</svg>
 <image href="${LATARNIA}" x="0" y="0" width="320" height="180" preserveAspectRatio="xMinYMid slice" mask="url(#r6aM)" style="filter:brightness(.55)"/>
 <polygon class="r6a-snop" points="39,49 320,30 320,120" fill="url(#r6aG)"/>
 ${heroTekst(14, 108, 116)}`);

/* B — latarnia z prawej, snop w lewo przez mapę na pole miejscowości */
const wiz6B = svg(
 `<defs>${SNOP_GRAD('r6bG', true)}<linearGradient id="r6bF" x1="0" x2="1"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#fff"/></linearGradient><mask id="r6bM"><rect width="320" height="180" fill="url(#r6bF)"/></mask>${RUCH('r6b-snop', 281, 49, 5, -4)}</defs>
 <rect width="320" height="180" fill="#0e2233"/>
 <svg x="0" y="30" width="215" height="150" viewBox="0 0 215 150" preserveAspectRatio="none">${warstwaMapy(215, 150, {morze: '#0e2233', lad: '#121a22', brzeg: '#8fc4e4'})}</svg>
 <g mask="url(#r6bM)"><image href="${LATARNIA}" x="0" y="0" width="320" height="180" preserveAspectRatio="xMinYMid slice" transform="translate(320 0) scale(-1 1)" style="filter:brightness(.7)"/></g>
 <polygon class="r6b-snop" points="281,49 0,64 0,118" fill="url(#r6bG)"/>
 ${heroTekst(12, 70, 120)}`);

/* C — cała mapa, latarnia stoi w Niechorzu i obraca snop nad pinezkami; zdjęcie nie jest potrzebne */
const wiz6C = svg(
 `<defs><radialGradient id="r6cG" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${niechX} ${niechY}) scale(230)"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
 <style>.r6c-snop{transform-origin:${niechX}px ${niechY}px;animation:r6ck 12s linear infinite}@keyframes r6ck{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.r6c-snop{animation:none;transform:rotate(-25deg)}}</style></defs>
 <rect width="320" height="180" fill="#0e2233"/>${warstwaMapy(320, 180, {morze: '#0e2233', lad: '#121a22', brzeg: '#8fc4e4', kontury: '#2b5470'})}
 <polygon class="r6c-snop" points="${niechX},${niechY} ${niechX + 240},${niechY - 40} ${niechX + 240},${niechY + 40}" fill="url(#r6cG)"/>
 <g transform="translate(${niechX} ${niechY})"><path d="M-3 0 L-2 -15 L2 -15 L3 0 Z" fill="#e9eef3" stroke="#0b1119" stroke-width=".6"/><rect x="-2" y="-12" width="4" height="2.2" fill="#ff203e"/><rect x="-2" y="-6" width="4" height="2.2" fill="#ff203e"/><circle cx="0" cy="-17" r="2.4" fill="#ffe08a"/></g>
 ${heroTekst(12, 18, 116)}`);

/* D — zdjęcie latarni w tle, snop „odsłania” linię brzegu z miejscowościami */
const wiz6D = svg(
 `<defs>${SNOP_GRAD('r6dG')}<mask id="r6dM"><polygon class="r6d-snop" points="39,49 330,10 330,150" fill="#fff"/></mask>${RUCH('r6d-snop', 39, 49, -6, 8, 7)}</defs>
 <image href="${LATARNIA}" x="0" y="0" width="320" height="180" preserveAspectRatio="xMinYMid slice" style="filter:brightness(.38) saturate(.8)"/>
 <svg x="95" y="55" width="225" height="125" viewBox="0 0 225 125" preserveAspectRatio="none" opacity=".18">${warstwaMapy(225, 125, {brzeg: '#f2f6f9', gruby: .9, etykiety: false})}</svg>
 <g mask="url(#r6dM)"><svg x="95" y="55" width="225" height="125" viewBox="0 0 225 125" preserveAspectRatio="none">${warstwaMapy(225, 125, {brzeg: '#fff6d8', gruby: 1.2})}</svg></g>
 <polygon class="r6d-snop" points="39,49 330,10 330,150" fill="url(#r6dG)" opacity=".7"/>
 ${heroTekst(178, 20, 128)}`);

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

/* ───────── Runda 6: dodatkowe makiety ───────── */
/* Strona jako pionowy pasek sekcji (6.4): [nazwa, wysokość, styl: 'z' zostaje, 'u' usunięte, 'n' nowe] */
const pasekStrony = (tytul, sekcje) => `<div style="background:#0f1720;border:1px solid #344250;border-radius:7px;padding:6px;font-size:9.5px">
 <div style="color:#9fb0bd;font-size:8.5px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px">${tytul}</div>${sekcje.map(([n, h, t, obraz]) => {
  const kol = t === 'u' ? '#ff4d66' : t === 'n' ? '#34d39a' : '#5b6b78';
  return `<div style="position:relative;height:${h}px;margin-top:3px;border-radius:4px;border:1px ${t === 'u' ? 'dashed' : 'solid'} ${kol};background:${t === 'u' ? 'repeating-linear-gradient(135deg,#2a141c 0 5px,#1a1016 5px 10px)' : '#141d27'};overflow:hidden;${t === 'u' ? 'opacity:.75' : ''}">${obraz ? `<img src="${obraz}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55">` : ''}<span style="position:absolute;left:5px;top:3px;font-weight:700;color:${t === 'u' ? '#ff8a9b' : '#e9eef3'};text-shadow:0 1px 2px #000">${n}${t === 'u' ? ' — usunąć' : t === 'n' ? ' — nowe' : ''}</span></div>`;
 }).join('')}
 <div style="color:#9fb0bd;font-size:8.5px;margin-top:5px">≈ ${sekcje.filter(s => s[2] !== 'u').reduce((a, s) => a + s[1], 0) * 6} px wysokości strony na komputerze</div></div>`;

/* Karta usługi do katalogu (5.4) */
const ikUslugi = {internet: 'internet', monitoring: 'monitoring', it: 'sieci-it', www: 'strony-www', tv: 'tv-sat'};
const USLUGI = [['Internet', 'internet', ['Światłowód FIBER', 'Kabel LAN', 'Radio AIR']], ['Monitoring i alarmy', 'monitoring', ['Kamery', 'Alarmy', 'Kontrola dostępu']], ['Sieci i IT', 'it', ['Sieci LAN i Wi‑Fi', 'Serwis komputerów', 'Serwery']], ['Strony WWW', 'www', ['Projekt strony', 'Hosting', 'Wsparcie']], ['TV i SAT', 'tv', ['Naziemna', 'Satelitarna', 'Dobór anteny']]];
const kafelek = ([n, k, p]) => `<div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:7px"><img src="${IMG}uslugi/${ikUslugi[k]}.svg" alt="" style="display:block;width:100%;height:34px;object-fit:contain;margin-bottom:4px"><b style="font-size:10px">${n}</b><div style="font-size:8.5px;color:#b8c5d0;margin-top:2px">${p.join(' · ')}</div><div style="font-size:8.5px;color:#ff5a72;margin-top:3px;font-weight:700">Poznaj usługę</div></div>`;

/* Karta pakietu z opieką (3.11) */
const kartaOpieka = (nazwa, mb, cena, opieka, wl) => `<div style="background:#141d27;border:1px solid ${wl ? '#34d39a' : '#344250'};border-radius:7px;padding:8px;text-align:center;min-width:0">
 <div style="font-size:8.5px;color:#9fb0bd;letter-spacing:.06em">${nazwa}</div><div style="font-weight:800;font-size:15px">${mb}<small style="font-size:8px"> Mbit/s</small></div>
 <div style="font-weight:800;color:#fff;margin-top:2px">${cena} zł<small style="font-size:8px;color:#9fb0bd"> /mies.</small></div>${opieka ? `<div style="margin-top:4px;font-size:8.5px;color:#34d39a;font-weight:700">${opieka}</div>` : ''}</div>`;
const przelacznikOpieki = on => `<div style="display:flex;justify-content:center;gap:0;margin:0 auto 7px;border:1px solid #344250;border-radius:12px;width:max-content;font-size:9px;overflow:hidden"><span style="padding:3px 9px;${on ? '' : 'background:#e9eef3;color:#0b1119'}">Standard</span><span style="padding:3px 9px;${on ? 'background:#34d39a;color:#0b1119' : ''}">Z opieką</span></div>`;

/* Dane firmy (7.6) */
const pasekLiczb = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center">${[['2013', 'od roku'], ['38', 'miejscowości'], ['3', 'technologie'], ['2 dni', 'na odpowiedź']].map(([a, b]) => `<div style="background:#141d27;border:1px solid #344250;border-radius:6px;padding:6px 2px"><b style="display:block;font-size:14px;color:#ff4d66">${a}</b><span style="font-size:8.5px;color:#b8c5d0">${b}</span></div>`).join('')}</div>`;
const wizytowka = `<div style="background:linear-gradient(135deg,#1b2029,#11161d);border:1px solid #445261;border-radius:8px;padding:10px;display:grid;grid-template-columns:auto 1fr;gap:9px;align-items:center;font-size:9.5px">
 <img src="${LOGO}" alt="Logo MAD-NET" style="width:70px;mix-blend-mode:screen"><div><b style="font-size:11px">MAD-NET Grzegorz Madej</b><div style="color:#b8c5d0">ul. Kamieniecka 19B/7, 72-320 Trzebiatów<br>NIP 671-103-67-80 · REGON 321437754<br>tel. 608 144 747</div></div></div>`;
const opinieGoogle = `<div style="display:flex;align-items:center;gap:8px;background:#141d27;border:1px solid #344250;border-radius:7px;padding:8px;font-size:10px"><span style="font-weight:800;font-size:13px;color:#ffc23d">★ ★ ★ ★ ★</span><span>Zobacz opinie o MAD-NET w Google<br><small style="color:#9fb0bd">link do wizytówki (F16), bez kopiowania opinii na stronę</small></span></div>`;
const osCzasu = `<div style="position:relative;padding:4px 0 0 12px;border-left:2px solid #ff4d66;font-size:9.5px;display:grid;gap:7px">${[['2013', 'Start firmy w Trzebiatowie (18 października)'], ['[rok]', 'Pierwsze łącza radiowe AIR [do uzupełnienia]'], ['[rok]', 'Światłowód FIBER [do uzupełnienia]'], ['dziś', '38 miejscowości, LAN · FIBER · AIR']].map(([r, t]) => `<div style="position:relative"><span style="position:absolute;left:-17px;top:2px;width:8px;height:8px;border-radius:50%;background:#ff4d66"></span><b style="color:#ff8a9b">${r}</b> ${t}</div>`).join('')}</div>`;

/* Karty z portami w przewijaniu w bok (3.13) */
const szafaMala = `<div style="height:26px;border-radius:4px;background:linear-gradient(#2a3340,#1b222b);border:1px solid #5b6b78;display:flex;align-items:center;justify-content:center;gap:4px">${[0, 1, 2, 3].map(i => `<span style="width:9px;height:6px;border-radius:1px;background:${i === 1 ? '#34d39a' : '#3a4654'}"></span>`).join('')}</div>`;
const przewijanie = (dopisek, przewod) => telefon(`${szafaMala}${przewod ? `<svg viewBox="0 0 180 26" width="100%" height="26" style="display:block"><path d="M92 0 C92 14, 90 14, 90 26" stroke="#ff7b19" stroke-width="2.4" fill="none"/></svg>` : '<div style="height:10px"></div>'}
 <div style="display:flex;gap:6px;overflow:hidden;margin:0 -10px;padding:0 10px">${[['FIBER', 100, 42, 0], ['FIBER', 300, 57, 1], ['FIBER', 400, 63, 0]].map(([n, mb, c, a]) => `<div style="flex:0 0 74%;${a ? '' : 'opacity:.45;'}">${karta(n + '-' + mb, mb, c, {maly: true})}</div>`).join('')}</div>
 <div style="display:flex;justify-content:center;gap:4px;margin-top:6px">${[0, 1, 2, 3].map(i => `<span style="width:${i === 1 ? 14 : 5}px;height:5px;border-radius:3px;background:${i === 1 ? '#ff7b19' : '#5b6b78'}"></span>`).join('')}</div>
 <div style="font-size:8.5px;color:#b8c5d0;text-align:center;margin-top:5px">${dopisek}</div>`);

const ANKIETA = {
 projekt: 'MAD-NET',
 podtytul: 'arkusz decyzji · runda 6',
 runda: 6,
 klucz: 'madnet_ankieta_ui_r6',
 logo: '../../assets/img/mad-net-logo.png',
 logoTryb: 'czarne-tlo',
 akcent: '#d21f3a',
 konsultacja: {etykieta: 'Do omówienia z Tatą', krotko: 'Tata', pytaj: 'zapytam Tatę'},
 przedKatalog: './',
 stopka: ['Rundy 1–5: docs/ui-redesign/decyzje/ · plan: docs/ui-redesign/PLAN.md', 'Odpowiedzi zapisują się tylko w tej przeglądarce'],
 wstep: {
  tytul: 'Runda 6: cennik z opieką, katalog od nowa, hasła podstron.',
  tekst: 'Pewne decyzje z rundy 5 są już na stronie: hasła strony głównej, cennika, katalogu, Kontaktu, O firmie i Internetu, <b>9 głównych miejscowości + „Pokaż wszystkie 38”</b> oraz mail z „Co dalej” i „Jak przygotować się do rozmowy”. Tu wraca 13 pytań: te bez odpowiedzi (8.4, 8.5, 7.5), nowe propozycje tam, gdzie żadna nie pasowała, oraz <b>Twój pomysł na cennik: większy skok A→B i pakiet z opieką</b> (3.10–3.12, dla Taty). <b>Nowe w arkuszu:</b> propozycje można <b>łączyć</b> — przycisk „＋ połącz z wybraną” na karcie albo <b>Shift + cyfra</b>; widok <b>Zwarty</b> (przełącznik u góry) mieści 3–4 propozycje w rzędzie.'
 },
 ustalone: {
  tytul: 'Ustalone w rundach 1–5',
  zrodlo: 'docs/ui-redesign/decyzje/ i 10A-DECYZJE.md',
  lista: [
   ['T.1', 'Nagłówek dwuczłonowy tylko z faktem w czerwonej części'],
   ['H.1', 'Strona główna: „Internet po sąsiedzku. Od 2013 roku.” — wdrożone'],
   ['H.2', 'Cennik: „Wybierz łącze. LAN, FIBER albo AIR.” — wdrożone'],
   ['H.3', 'Katalog: „Technologia blisko Ciebie. Od internetu i TV po alarmy i monitoring.” — wdrożone'],
   ['H.4', 'Kontakt: „Zadzwoń albo napisz. Odpowiemy w ciągu 2 dni.” — wdrożone'],
   ['H.5', 'O firmie: „Od 2013 roku. W Trzebiatowie i okolicy.” — wdrożone'],
   ['6.6', 'Internet: „Internet w domu i firmie. LAN, FIBER albo AIR.” — wdrożone'],
   ['2.7', '9 głównych miejscowości pod mapą + „Pokaż wszystkie 38” — wdrożone'],
   ['4.4', 'Wysyłka zapytań na SeoHost (Node.js albo wersja PHP — zależy od F19)'],
   ['4.8', 'Mail: podsumowanie + „Co dalej” w 3 krokach + „Jak przygotować się do rozmowy” — wdrożone'],
   ['3.3', 'Twoje karty pakietów z podłączanymi, migającymi portami zostają'],
   ['7.4', 'O firmie: imię i nazwisko + kilka zdań Taty, BEZ zdjęcia osoby'],
   ['F12/F14', 'Bez zdjęć realizacji, anten i nadajników; bez marek sprzętu']
  ]
 },
 bezZmian: '<b>Bez zmian, dopóki Tata nie zdecyduje w 3.10–3.12:</b> 13 obecnych pakietów i ceny z <code>PLAN_DATA</code>. Kwoty w propozycjach to punkt wyjścia do rozmowy, nie gotowy cennik. Także bez zmian: kolory technologii, szafa RACK, trasy przewodów; na stronie nie pojawią się marki sprzętu ani zdjęcia realizacji, anten i nadajników.',
 czesci: [
  {n: '3', tytul: 'Cennik i pakiety', krotko: 'Cennik', opis: 'Drabinka cen (A→B większy skok), pakiet z opieką i karty z portami na telefonie.', meta: 'ui/03-cennik, PLAN_DATA', tag: 'Tata'},
  {n: '8', tytul: 'Grafika HERO', krotko: 'Grafika', opis: 'Wraca z rundy 5 bez odpowiedzi: morze, latarnia i mapa.', meta: 'ui/08-grafika, ui/02-home'},
  {n: '5', tytul: 'Katalog usług', krotko: 'Katalog', opis: 'Nowe układy katalogu — żaden z rundy 5 nie pasował.', meta: 'ui/05-katalog'},
  {n: '6', tytul: 'Podstrony usług', krotko: 'Podstrony', opis: 'Dokładniejsze wizualizacje strony Internet i nowe hasła czterech podstron.', meta: 'ui/06-podstrony', tag: 'szybkie'},
  {n: '7', tytul: 'O firmie', krotko: 'O firmie', opis: 'Co zamiast zdjęcia Taty i nowe sposoby pokazania danych firmy.', meta: 'ui/07-kontakt-o-firmie'}
 ],
 pytania: [
  /* ───────── 3 — Cennik ───────── */
  {id: '3.10', cz: '3', nav: 'Drabinka cen (Tata)', tytul: 'Jaka drabinka cen: większy skok A→B, mniejszy B→C, D dla najbardziej wymagających?',
   dlaczego: 'W 3.9 napisałeś: między najtańszym A a kolejnym B ma być <b>większa różnica w cenie</b> niż między B i C, a D — dla najbardziej wymagających. Granice Taty (F13): LAN i AIR do 150, FIBER do 600 Mbit/s. Dziś: LAN 10–80 Mbit/s za 49–74 zł, FIBER 50/100/300 za 45/55/65 zł, AIR 10–80 za 54–94 zł (umowa 24 mies.). Poniżej trzy kształty drabinki — <b>kwoty to punkt wyjścia do rozmowy z Tatą</b>; poprawki wpisz w uwagach. Najlepiej oznaczyć <b>T</b>.',
   A: ['Wejście tanie, potem wyraźny skok', 'A dla oszczędnych, B to „normalny” pakiet domowy; C niewiele droższy od B, D wyraźnie wyżej.', cennik([
     ['LAN', LAN, [['30', 45], ['80', 62], ['100', 69], ['150', 82]]],
     ['FIBER', FIB, [['100', 42], ['300', 57], ['400', 63], ['600', 79]]],
     ['AIR', AIR, [['30', 52], ['80', 72], ['100', 79], ['150', 95]]]], 'Skoki LAN: +17 · +7 · +13 zł. B ≈ dzisiejsza cena najszybszego pakietu.')],
   B: ['Pakiet „podstawowy” A dla seniorów i jednej osoby', 'A celowo wolny i najtańszy na rynku lokalnym; od B pełny internet domowy.', cennik([
     ['LAN', LAN, [['20', 39], ['60', 59], ['100', 66], ['150', 79]]],
     ['FIBER', FIB, [['50', 39], ['200', 58], ['400', 65], ['600', 82]]],
     ['AIR', AIR, [['20', 45], ['60', 69], ['100', 77], ['150', 94]]]], 'Skoki LAN: +20 · +7 · +13 zł. „Od 39 zł” mocno widoczne w cenniku.')],
   C: ['Okrągłe kwoty co 10 / 20 zł', 'Najłatwiej zapamiętać: A→B +20 zł, B→C +10 zł, C→D +20 zł w każdej technologii.', cennik([
     ['LAN', LAN, [['25', 39], ['75', 59], ['100', 69], ['150', 89]]],
     ['FIBER', FIB, [['100', 39], ['300', 59], ['400', 69], ['600', 89]]],
     ['AIR', AIR, [['25', 49], ['75', 69], ['100', 79], ['150', 99]]]], 'Te same skoki wszędzie; AIR +10 zł jak dziś (koszt radia).')],
   pc: {A: ['+ B blisko dzisiejszych cen — mało zaskoczeń', '+ dokładnie Twój kształt: duży skok A→B, mały B→C', '+ D nadal poniżej 100 zł', '- A droższe niż w wariancie B'],
    B: ['+ najniższa cena wejścia (39 zł)', '+ jasny podział: A dla 1 osoby / seniora, B–D dla rodziny', '- A 20 Mbit/s może rozczarować przy wideo', '- niższy przychód z A'],
    C: ['+ najprostsze do zapamiętania i do opisania', '+ równe skoki we wszystkich technologiach', '- D (89–99 zł) wyraźnie drożej niż dziś', '- B→C tylko 25 Mbit/s różnicy w LAN']},
   rec: 'A', uzasadnienie: 'Najwierniej oddaje Twój pomysł (duży skok A→B, mały B→C), a pakiet B kosztuje mniej więcej tyle co dziś najszybszy — obecni klienci dostają więcej za podobne pieniądze. Kwoty i tak poprawi Tata.'},

  {id: '3.11', cz: '3', nav: 'Pakiet z opieką (Tata)', tytul: 'Jak pokazać pakiet z opieką (Premium / VIP), wliczony w cenę?',
   dlaczego: 'Twój pomysł z 3.9: pakiet „premium/VIP” z dodatkowymi korzyściami (np. bezpłatne przyjazdy do awarii, priorytetowa obsługa) za dopłatę <b>wliczoną w cenę pakietu</b>, żeby na fakturze nie było osobnej pozycji, która wygląda na zbędny koszt. Wysokość dopłaty to F20 (Tata). Co dokładnie obejmuje opieka — pytanie 3.12. Na stronie nic się nie zmieni bez decyzji Taty.',
   A: ['Każdy pakiet w dwóch wersjach: Standard i Z opieką', 'Przełącznik nad kartami zmienia ceny wszystkich pakietów; na fakturze jedna pozycja, np. „Internet FIBER-300 z opieką”.', ekran(`${przelacznikOpieki(true)}<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px">${kartaOpieka('FIBER-100', 100, '42+[x]', '✓ opieka', 1)}${kartaOpieka('FIBER-300', 300, '57+[x]', '✓ opieka', 1)}${kartaOpieka('FIBER-600', 600, '79+[x]', '✓ opieka', 1)}</div>`)],
   B: ['Najwyższy pakiet D zawsze z opieką', 'Opieka tylko w „Max” — dla najbardziej wymagających; A–C bez zmian.', ekran(`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${kartaOpieka('A', 100, 42)}${kartaOpieka('B', 300, 57)}${kartaOpieka('C', 400, 63)}${kartaOpieka('MAX', 600, '79+[x]', '✓ z opieką', 1)}</div>`)],
   C: ['Osobny pakiet „Spokój” ponad drabinką', 'Piąta karta: najwyższa prędkość + pełna opieka, wyróżniona kolorem; reszta bez zmian.', ekran(`<div style="display:grid;grid-template-columns:repeat(3,1fr) 1.25fr;gap:4px;align-items:end">${kartaOpieka('B', 300, 57)}${kartaOpieka('C', 400, 63)}${kartaOpieka('D', 600, 79)}<div style="transform:scale(1.04)">${kartaOpieka('SPOKÓJ', 600, '[cena]', '✓ przyjazd · priorytet', 1)}</div></div>`)],
   D: ['Opieka w każdej umowie na 24 miesiące', 'Bez osobnego pakietu: dłuższa umowa = opieka w cenie. Zachęca do 24 mies. zamiast 12.', ekran(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:10px"><div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:8px"><b>Umowa 12 mies.</b><div style="color:#b8c5d0;margin-top:3px">sam internet</div></div><div style="background:#141d27;border:1px solid #34d39a;border-radius:7px;padding:8px"><b>Umowa 24 mies.</b><div style="color:#34d39a;margin-top:3px;font-weight:700">internet + opieka w cenie</div></div></div>`)],
   pc: {A: ['+ klient sam wybiera, czy chce spokój', '+ jedna pozycja na fakturze — tak jak chcesz', '+ działa w każdej technologii i pakiecie', '- dwa zestawy cen do utrzymania'],
    B: ['+ najprostsze: jeden pakiet więcej wart', '+ podnosi wartość najdroższego pakietu', '- klient z wolniejszym łączem nie może dokupić opieki'],
    C: ['+ wyraźnie widoczny „produkt premium”', '+ nie zmienia obecnej drabinki', '- piąta karta wydłuża cennik na telefonie', '- opieka tylko z najszybszym łączem'],
    D: ['+ zero nowych pakietów', '+ zachęca do dłuższej umowy', '- opieki nie da się „kupić” osobno', '- trudniej pokazać jako korzyść']},
   rec: 'A', uzasadnienie: 'Daje to, o co prosiłeś: opieka wliczona w cenę, jedna pozycja na fakturze — a klient sam decyduje przełącznikiem. Pasuje do każdej drabinki z 3.10.'},

  {id: '3.12', cz: '3', nav: 'Co obejmuje opieka', tytul: 'Co obejmuje opieka w pakiecie Premium? (możesz połączyć kilka)',
   dlaczego: 'Tu najlepiej <b>połączyć kilka propozycji</b> (przycisk „＋ połącz z wybraną” albo Shift + cyfra). Twoje przykłady z 3.9: bezpłatne przyjazdy do awarii i priorytetowa obsługa. Każdy punkt to zobowiązanie firmy — <b>decyduje Tata</b> (czasy i limity wpisz w uwagach albo w F20). Bez decyzji nic z tego nie pojawi się na stronie.',
   A: ['Bezpłatne przyjazdy do awarii', 'Gdy awaria wymaga wizyty, przyjazd technika jest w cenie (bez opłaty za dojazd i robociznę).', ekran(`<div style="font-size:11px;display:grid;gap:5px"><b>✓ Przyjazd do awarii — 0 zł</b><span style="color:#b8c5d0">dziś: opłata za wizytę [do uzupełnienia]</span></div>`)],
   B: ['Priorytet: szybszy przyjazd i kolejka', 'Zgłoszenia klientów z opieką obsługiwane jako pierwsze; czas przyjazdu [do ustalenia z Tatą].', ekran(`<div style="font-size:11px;display:grid;gap:5px"><b>✓ Priorytet zgłoszeń</b><span style="color:#b8c5d0">przyjazd do [24 h] w dni robocze</span></div>`)],
   C: ['Wymiana routera bez opłat', 'Uszkodzony router wymieniany od ręki na sprawny, bez kosztów sprzętu.', ekran(`<div style="font-size:11px;display:grid;gap:5px"><b>✓ Router zastępczy w cenie</b><span style="color:#b8c5d0">bez marek sprzętu (F14)</span></div>`)],
   D: ['Raz w roku zmiana ustawienia lub miejsca sieci', 'Np. przeniesienie routera, dodatkowy punkt Wi‑Fi albo przegląd instalacji — jedna wizyta rocznie w cenie.', ekran(`<div style="font-size:11px;display:grid;gap:5px"><b>✓ Wizyta serwisowa raz w roku</b><span style="color:#b8c5d0">przeniesienie routera · lepsze Wi‑Fi</span></div>`)],
   pc: {A: ['+ najłatwiej zrozumiała korzyść', '+ Twój pierwszy pomysł', '- koszt dojazdów dla firmy'],
    B: ['+ realny „spokój” — klient wie, że będzie pierwszy', '- wymaga obietnicy czasu przyjazdu'],
    C: ['+ szybkie przywrócenie internetu', '- koszt zapasowych routerów'],
    D: ['+ okazja do kontaktu z klientem raz w roku', '+ poprawia Wi‑Fi bez dopłat', '- planowanie wizyt']},
   rec: 'A', uzasadnienie: 'Bezpłatny przyjazd do awarii to Twój pierwszy przykład i najprostszy do opisania. Najmocniej działa połączony z B (priorytet) — połącz je, jeśli Tata się zgodzi.'},

  {id: '3.13', cz: '3', nav: 'Przewijanie kart z portami', tytul: 'Karty z portami przewijane w bok — jak podłączać przewód na telefonie?',
   dlaczego: 'W 3.8 podoba Ci się przewijanie pełnych kart w bok (krótsza strona na telefonie), ale trzeba sprawdzić, jak to współgra z <b>podłączaniem kabli, światłowodów i sygnałów</b>. Dziś przewód biegnie z szafy RACK do portu wybranej karty. Przy przewijaniu w bok widać jedną kartę naraz, więc przewód musi „wiedzieć”, do której karty biegnie.',
   przed: 'aktualny-widok/pakiety-mobile.jpg',
   A: ['Stuknięcie portu podłącza przewód', 'Przewijasz karty palcem; dopiero stuknięcie portu na karcie wpina przewód z szafy (szafa stoi nad kartami).', przewijanie('przewiń → stuknij port → przewód się wpina', true)],
   B: ['Karta na środku = wybrana, przewód wpina się sam', 'Po zatrzymaniu przewijania karta pośrodku jest wybrana, a przewód przeskakuje do jej portu.', przewijanie('zatrzymaj przewijanie → przewód sam przechodzi', true)],
   C: ['Na telefonie bez przewodu — port tylko świeci', 'Przewody zostają na komputerze; na telefonie wybrana karta ma świecący port, co upraszcza przewijanie.', przewijanie('na telefonie: port świeci, bez przewodu', false)],
   D: ['Najpierw prototyp A i B na moim telefonie', 'Zrobię obie wersje na podglądzie, sprawdzisz palcem i wtedy zdecydujesz.', ekran(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${przewijanie('wersja A', true)}${przewijanie('wersja B', true)}</div>`)],
   pc: {A: ['+ przewód pojawia się tylko na wyraźny ruch', '+ przewijanie nie „szarpie” przewodem', '- jeden ruch więcej'],
    B: ['+ najmniej stuknięć', '+ efektowne — przewód „podąża” za kartą', '- przewód skacze przy każdym przewinięciu', '- trudniejsze do zrobienia płynnie'],
    C: ['+ najprostsze i najpewniejsze', '- traci Twój efekt podłączania na telefonie'],
    D: ['+ decyzja na podstawie czucia w palcu', '- decyzja przesuwa się o rundę']},
   rec: 'D', uzasadnienie: 'Sam napisałeś, że trzeba to sprawdzić — prototyp obu wersji na prawdziwym telefonie odpowie najlepiej, a karty z portami (3.3) zostają nietknięte w obu.'},

  /* ───────── 8 — Grafika HERO (wraca bez odpowiedzi) ───────── */
    {id: '8.4', cz: '8', nav: 'Wizualizacja HERO', tytul: 'Jak połączyć w HERO morze, latarnię i mapę miejscowości?',
   dlaczego: '<b>Wraca z rundy 5 bez odpowiedzi.</b> W 8.3 wybrałeś mapę wybrzeża przechodzącą w prawdziwe zdjęcie portu lub latarni i poprosiłeś o kilka wersji. Makiety używają <b>prawdziwych współrzędnych 38 zatwierdzonych miejscowości</b> (te same co mapa na stronie; czerwone kropki = większe miejscowości z podpisem) i obecnego zdjęcia latarni jako zastępstwa do czasu własnego (8.5). Linia brzegu jest uproszczona. Na telefonie każda wersja ma układ pionowy: tekst i pole na górze, grafika pod spodem.',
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
   dlaczego: '<b>Wraca z rundy 5 bez odpowiedzi.</b> Zdjęcie ma być własne (8.3); do tego czasu zostaje obecne, przycięte. Obecny obraz nie przedstawia żadnej okolicznej latarni. Wszystkie propozycje leżą w zatwierdzonym obszarze działania — żółty punkt pokazuje miejsce na mapie. Nie fotografujemy anten ani nadajników (F12).',
   A: ['Latarnia Niechorze', 'W samym środku obszaru, rozpoznawalna w regionie, łatwo dojechać i zrobić zdjęcie o zachodzie.', miejsceFoto('Latarnia Niechorze', 54.0958, 15.0640, 'Środek wybrzeża: Pobierowo–Mrzeżyno po obu stronach.')],
   B: ['Port w Mrzeżynie', 'Ujście Regi, falochrony i łodzie — „port” z Twojego pomysłu, najbliżej Trzebiatowa.', miejsceFoto('Port Mrzeżyno', 54.1460, 15.2870, 'Najbliższe morze od Trzebiatowa (ok. 10 km).')],
   C: ['Latarnia Kołobrzeg', 'Najbardziej znana latarnia w okolicy, ale na wschodnim skraju obszaru.', miejsceFoto('Latarnia Kołobrzeg', 54.1857, 15.5542, 'Wschodni skraj zasięgu.')],
   D: ['Plaża i wydmy o zachodzie, bez budowli', 'Uniwersalny kadr z dowolnej miejscowości na wybrzeżu, np. Pogorzelicy.', miejsceFoto('Plaża (np. Pogorzelica)', 54.1050, 15.1250, 'Kadr możliwy w każdej nadmorskiej miejscowości.')],
   pc: {A: ['+ latarnia pasuje do dotychczasowego kierunku HERO', '+ w centrum obszaru — „to my, tutaj”', '+ łatwa do sfotografowania z plaży', '- popularny kadr — trudniej o oryginalne ujęcie'],
    B: ['+ najbliżej siedziby', '+ mniej oczywiste niż latarnia', '- port mniej czytelny na małym kadrze'],
    C: ['+ rozpoznawalna', '- skraj obszaru, kojarzy się z dużym miastem, nie z okolicą Trzebiatowa'],
    D: ['+ łatwe zdjęcie, dowolna pora', '- bez charakterystycznego obiektu — mniej lokalne']},
   rec: 'A', uzasadnienie: 'Latarnia w Niechorzu łączy dotychczasowy motyw HERO z prawdziwym miejscem w środku obszaru działania. Zdjęcie zrobione telefonem o zachodzie wystarczy.'},
    {id: '8.6', cz: '8', nav: 'Latarnia: lewo czy prawo', tytul: 'Gdzie latarnia i dokąd snop: nowe wizualizacje po 8.4',
   dlaczego: '<b>Nowe pytanie po Twojej odpowiedzi w 8.4</b> (połączenie przejścia mapa → zdjęcie ze snopem światła). Zapytałeś, czy latarnia nie powinna stać po lewej, przy polu miejscowości, i świecić w prawo. <b>Ciekawostka z mapy:</b> Niechorze leży na zachodzie obszaru, więc snop w prawo biegnie wzdłuż wybrzeża w stronę Mrzeżyna i Kołobrzegu — tak jak naprawdę. Makiety są ruchome (snop się kołysze), używają prawdziwych współrzędnych 38 miejscowości i obecnego zdjęcia jako zastępstwa (8.5). Na telefonie każda wersja ma układ pionowy: tekst i pole na górze, grafika ze snopem pod spodem.',
   waski: false,
   A: ['Latarnia z lewej, snop w prawo na mapę', 'Zdjęcie latarni po lewej przechodzi w mapę po prawej. Snop biegnie górą nad mapą i oświetla linię brzegu; tekst i pole leżą pod snopem, na spokojnym tle.', ekran(wiz6A, 'padding:6px')],
   B: ['Latarnia z prawej, snop w lewo na pole', 'Mapa po lewej jako „morze”, zdjęcie latarni po prawej. Snop przechodzi przez mapę i zatrzymuje się na haśle i polu „Twoja miejscowość”.', ekran(wiz6B, 'padding:6px')],
   C: ['Mapa na całe HERO, latarnia w Niechorzu', 'Bez zdjęcia: mała rysowana latarnia stoi dokładnie w Niechorzu i powoli obraca snop nad pinezkami. Zdjęcie z 8.5 można wtedy dać do „O firmie”.', ekran(wiz6C, 'padding:6px')],
   D: ['Snop odsłania wybrzeże', 'Przyciemnione zdjęcie latarni po lewej. Linia brzegu z miejscowościami jest prawie niewidoczna i pojawia się tylko tam, gdzie pada snop. Tekst po prawej.', ekran(wiz6D, 'padding:6px')],
   pc: {A: ['+ pole miejscowości po lewej, tam gdzie wzrok zaczyna czytać', '+ kierunek snopu zgodny z mapą (Niechorze → wschód)', '+ tekst nie leży na snopie — dobra czytelność', '- latarnia przy lewej krawędzi jest mniejsza'],
    B: ['+ snop „wskazuje” pole — wyraźne wezwanie do działania', '+ zostaje układ z 8.3 (zdjęcie po prawej)', '- tekst w świetle snopu wymaga kontrastu', '- kierunek snopu odwrotny do geografii, jeśli to Niechorze'],
    C: ['+ nie trzeba własnego zdjęcia — gotowe od razu', '+ latarnia w prawdziwym miejscu, najmocniej „lokalne”', '- mniej fotograficzne, bardziej grafika', '- obrót snopu to ciągły ruch (przy „ograniczonym ruchu” stoi)'],
    D: ['+ najbardziej efektowne, „latarnia odkrywa zasięg”', '- miejscowości widać tylko chwilami — słabsza informacja', '- tekst na zdjęciu wymaga mocnego przyciemnienia']},
   rec: 'A', uzasadnienie: 'Łączy obie rzeczy z 8.4: przejście zdjęcie → mapa i snop. Pole miejscowości stoi po lewej, jak chciałeś, a snop w prawo zgadza się z położeniem Niechorza, więc w 8.5 pasuje latarnia w Niechorzu. Jeśli wolisz port w Mrzeżynie, lepsza będzie wersja B.'},

  /* ───────── 5 — Katalog ───────── */
  {id: '5.4', cz: '5', nav: 'Nowy układ katalogu', tytul: 'Jak ułożyć katalog usług, skoro zygzak nie pasuje?',
   dlaczego: 'W 5.3 żadna propozycja zygzaka Ci nie odpowiadała. Poniżej cztery inne układy dla 5 usług (z 3 punktami „co obejmuje” z 5.1). Hasło katalogu jest już wdrożone: „Technologia blisko Ciebie. Od internetu i TV po alarmy i monitoring.” Zdjęć realizacji i anten nie będzie (F12), więc wszędzie są ilustracje SVG w stylu strony.',
   przed: 'aktualny-widok/katalog.jpg',
   A: ['Siatka kafelków', '5 kafelków (3 + 2 na komputerze, 1 kolumna na telefonie): ilustracja, nazwa, 3 punkty, „Poznaj usługę”.', ekran(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px">${USLUGI.map(kafelek).join('')}</div>`)],
   B: ['Lista z rozwijaniem', '5 wierszy z ikoną i jednym zdaniem; kliknięcie rozwija 3 punkty i przycisk. Najkrótsza strona.', ekran(`<div style="display:grid;gap:4px">${USLUGI.map(([n, k, p], i) => `<div style="background:#141d27;border:1px solid ${i === 1 ? '#ff4d66' : '#344250'};border-radius:6px;padding:5px 7px;font-size:10px"><div style="display:flex;gap:6px;align-items:center"><img src="${IMG}uslugi/${ikUslugi[k]}.svg" alt="" style="width:26px;height:18px;object-fit:contain"><b style="flex:1">${n}</b><span style="color:#ff5a72">${i === 1 ? '−' : '+'}</span></div>${i === 1 ? `<div style="font-size:9px;color:#b8c5d0;margin:4px 0 0 32px">${p.join(' · ')} · <b style="color:#ff5a72">Poznaj usługę</b></div>` : ''}</div>`).join('')}</div>`)],
   C: ['Przełącznik usług (zakładki)', 'Pięć przycisków u góry; pod spodem duży panel wybranej usługi z ilustracją i punktami — jak przełącznik Dom/Firma w Sieciach IT.', ekran(`<div style="display:flex;gap:3px;flex-wrap:wrap;margin-bottom:6px">${USLUGI.map(([n], i) => `<span style="font-size:8.5px;padding:3px 6px;border-radius:9px;border:1px solid ${i === 1 ? '#ff4d66' : '#344250'};${i === 1 ? 'background:#ff4d66;color:#fff' : ''}">${n}</span>`).join('')}</div><div style="display:grid;grid-template-columns:1fr 1.1fr;gap:8px;align-items:center;background:#141d27;border:1px solid #344250;border-radius:7px;padding:7px"><img src="${IMG}uslugi/monitoring.svg" alt="" style="width:100%;height:70px;object-fit:contain"><div style="font-size:10px"><b>Monitoring i alarmy</b>${pkt3('Kamery', 'Alarmy', 'Kontrola dostępu')}</div></div>`)],
   D: ['Duże pasy z ilustracją schematu', 'Każda usługa to pełny pas: po lewej schemat SVG (jak na podstronach), po prawej punkty. Bez naprzemienności.', ekran(`<div style="display:grid;gap:5px">${USLUGI.slice(0, 2).map(([n, k, p]) => `<div style="display:grid;grid-template-columns:.9fr 1.1fr;gap:7px;align-items:center;background:#141d27;border:1px solid #344250;border-radius:7px;padding:6px"><img src="${IMG}uslugi/${ikUslugi[k]}.svg" alt="" style="width:100%;height:52px;object-fit:contain"><div style="font-size:10px"><b>${n}</b>${pkt3(...p)}</div></div>`).join('')}<div style="text-align:center;color:#9fb0bd;font-size:9px">… i 3 kolejne pasy</div></div>`)],
   pc: {A: ['+ wszystkie usługi widać naraz', '+ czytelne na każdym ekranie', '+ ilustracje zamiast zdjęć — zgodne z F12', '- mniej miejsca na opis'],
    B: ['+ najkrótsza strona', '+ dobrze działa na telefonie', '- szczegóły schowane za kliknięciem'],
    C: ['+ interaktywne, spójne z sekcjami specjalnymi', '+ duży panel na szczegóły', '- widać jedną usługę naraz'],
    D: ['+ najbardziej „techniczny” wygląd', '+ wykorzystuje gotowe schematy', '- najdłuższa strona']},
   rec: 'A', uzasadnienie: 'Katalog ma pokazać wszystko naraz i prowadzić dalej — kafelki robią to najszybciej, także na telefonie, i nie potrzebują zdjęć. Można połączyć z B na telefonie (kafelki zwijane).'},

  /* ───────── 6 — Podstrony ───────── */
  {id: '6.4', cz: '6', nav: 'Powtórzenia Internet', tytul: 'Co z powtórzeniami na stronie Internet? (dokładniejsze wizualizacje)',
   dlaczego: 'W rundzie 5 poprosiłeś o lepsze, dokładniejsze wizualizacje. Dziś strona Internet ma po HERO: <b>szafę RACK</b> (sekcja specjalna z 6.5), <b>schemat trzech mediów</b> i <b>trzy karty opisowe LAN/FIBER/AIR</b> — trzy razy o tym samym. Każda makieta poniżej to cała strona od góry: szare sekcje zostają, czerwone kreskowane znikają, zielone są nowe; na dole szacowana wysokość strony.',
   przed: 'aktualny-widok/internet.jpg',
   A: ['RACK + schemat; karty opisowe usunąć', 'Pod schematem każdej technologii link „Pakiety LAN / FIBER / AIR” do cennika.', ekran(pasekStrony('internet.html', [['HERO', 22, 'z'], ['Szafa RACK', 34, 'z', './aktualny-widok/rack.jpg'], ['Schemat LAN · FIBER · AIR', 26, 'z', IMG + 'uslugi/internet.svg'], ['Karty LAN / FIBER / AIR', 26, 'u'], ['Współpraca + kontakt', 16, 'z']]))],
   B: ['Zostawić wszystkie trzy', 'Bez zmian w treści; tylko mniejsze odstępy.', ekran(pasekStrony('internet.html', [['HERO', 22, 'z'], ['Szafa RACK', 34, 'z', './aktualny-widok/rack.jpg'], ['Schemat LAN · FIBER · AIR', 26, 'z', IMG + 'uslugi/internet.svg'], ['Karty LAN / FIBER / AIR', 26, 'z'], ['Współpraca + kontakt', 16, 'z']]))],
   C: ['Schemat z kartami w jednym', 'Schemat i karty łączą się: kliknięcie medium na schemacie pokazuje jego opis i link do pakietów. RACK zostaje.', ekran(pasekStrony('internet.html', [['HERO', 22, 'z'], ['Szafa RACK', 34, 'z', './aktualny-widok/rack.jpg'], ['Schemat klikalny + opis wybranego medium', 30, 'n', IMG + 'uslugi/internet.svg'], ['Karty LAN / FIBER / AIR', 26, 'u'], ['Współpraca + kontakt', 16, 'z']]))],
   D: ['RACK + schemat + po jednej karcie pakietu', 'Zamiast opisów — najpopularniejszy pakiet każdej technologii w Twoim modelu karty z portem (3.3).', ekran(pasekStrony('internet.html', [['HERO', 22, 'z'], ['Szafa RACK', 34, 'z', './aktualny-widok/rack.jpg'], ['Schemat LAN · FIBER · AIR', 26, 'z', IMG + 'uslugi/internet.svg'], ['Karty opisowe', 26, 'u'], ['3 karty pakietów z portem', 24, 'n'], ['Współpraca + kontakt', 16, 'z']]))],
   pc: {A: ['+ koniec powtórzeń, najkrótsza strona', '+ zgodne z 6.5', '- dłuższy opis technologii znika'],
    B: ['+ zero pracy', '- trzy razy to samo — najdłuższa strona'],
    C: ['+ opis zostaje, ale bez powtórzenia', '+ schemat staje się interaktywny', '- więcej pracy niż A'],
    D: ['+ konkretny pakiet z ceną zamiast opisu', '+ wykorzystuje Twój model karty', '- ceny w dwóch miejscach (z jednych danych)']},
   rec: 'C', uzasadnienie: 'Zachowuje opisy technologii, ale bez powtarzania: jeden interaktywny schemat zamiast schematu i trzech kart. Strona jest krótsza, a RACK z 6.5 zostaje.'},

  {id: '6.7', cz: '6', nav: 'Hasło: Monitoring', tytul: 'Jakie hasło w HERO strony Monitoring i alarmy? (nowe propozycje)',
   dlaczego: 'W rundzie 5 poprosiłeś o inne opcje. Dziś: „Miej wejścia pod kontrolą.” Zasada T.1: czerwona część podaje fakt (tu: zakres usług). Bez marek (F14).',
   A: ['„Bezpieczny dom i firma. Kamery, alarm, kontrola dostępu.”', 'Korzyść na górze, zakres usług na czerwono.', haslo('Bezpieczny dom i firma.', 'Kamery, alarm, kontrola dostępu.', 'Dobieramy, montujemy i konfigurujemy system na miejscu.', 'Monitoring i alarmy')],
   B: ['„Monitoring i alarmy. Dla domu i firmy.”', 'Najkrótsze; nazwa usługi i dla kogo.', haslo('Monitoring i alarmy.', 'Dla domu i firmy.', 'Kamery, alarm i kontrola dostępu w jednym systemie.', 'Monitoring i alarmy')],
   C: ['„Kamery i alarm. Montaż i konfiguracja na miejscu.”', 'Podkreśla, że robicie wszystko na miejscu.', haslo('Kamery i alarm.', 'Montaż i konfiguracja na miejscu.', 'Dla domu, firmy i gospodarstwa.', 'Monitoring i alarmy')],
   D: ['„Monitoring i alarmy. Od projektu po montaż.”', 'Pokazuje cały proces: od doboru kamer po montaż.', haslo('Monitoring i alarmy.', 'Od projektu po montaż.', 'Policzymy kamery, dobierzemy alarm i wszystko zamontujemy.', 'Monitoring i alarmy')],
   pc: {A: ['+ korzyść i pełny zakres w jednym', '+ pasuje do kalkulatora kamer (6.5)', '- najdłuższe'],
    B: ['+ najkrótsze i czytelne', '- mało charakteru'],
    C: ['+ „na miejscu” — lokalna firma', '- pomija kontrolę dostępu'],
    D: ['+ cały proces w trzech słowach', '- „projekt” może brzmieć poważnie dla domu']},
   rec: 'A', uzasadnienie: 'Zaczyna od tego, czego szuka klient (bezpieczeństwo), a czerwona część od razu mówi, co robicie — zgodnie z T.1.'},

  {id: '6.8', cz: '6', nav: 'Hasło: Sieci IT', tytul: 'Jakie hasło w HERO strony Sieci i IT? (coś pomiędzy)',
   dlaczego: 'W rundzie 5 szukałeś czegoś pomiędzy „Sieci LAN i Wi‑Fi. Od szafy po gniazdko.” a „Sieć w domu i firmie. Kabel i Wi‑Fi.” Dziś: „Komputery i Wi‑Fi. W jednej sieci.” Propozycje mieszają oba.',
   A: ['„Sieć w domu i firmie. Od szafy po gniazdko.”', 'Początek z 2, czerwona część z 1.', haslo('Sieć w domu i firmie.', 'Od szafy po gniazdko.', 'Kabel i Wi‑Fi, serwis komputerów i serwerów.', 'Sieci i IT')],
   B: ['„Sieci LAN i Wi‑Fi. W domu i w firmie.”', 'Początek z 1, czerwona część z 2.', haslo('Sieci LAN i Wi‑Fi.', 'W domu i w firmie.', 'Od szafy po gniazdko — z serwisem komputerów.', 'Sieci i IT')],
   C: ['„Kabel i Wi‑Fi. Od szafy po gniazdko.”', 'Najkrótsze, techniczne.', haslo('Kabel i Wi‑Fi.', 'Od szafy po gniazdko.', 'Sieci w domu i firmie, serwis komputerów i serwerów.', 'Sieci i IT')],
   D: ['„Sieć w domu i firmie. Kabel, Wi‑Fi i komputery.”', 'Mówi też o serwisie komputerów, nie tylko o sieci.', haslo('Sieć w domu i firmie.', 'Kabel, Wi‑Fi i komputery.', 'Projekt, montaż i serwis — w jednym miejscu.', 'Sieci i IT')],
   pc: {A: ['+ dokładnie „pomiędzy” — dla kogo i jak daleko', '+ obrazowe „od szafy po gniazdko”', '- nie wspomina o komputerach'],
    B: ['+ nazwy technologii na początku — dobre dla wyszukiwarki', '- mniej obrazowe'],
    C: ['+ najkrótsze', '- brak „dla kogo”'],
    D: ['+ obejmuje całą usługę IT', '- mniej obrazowe niż „od szafy po gniazdko”']},
   rec: 'A', uzasadnienie: 'Łączy najlepsze części obu Twoich typów: „dla kogo” z 2 i obrazowe „od szafy po gniazdko” z 1.'},

  {id: '6.9', cz: '6', nav: 'Hasło: WWW', tytul: 'Jakie hasło w HERO strony Strony WWW i hosting? (lepsze propozycje)',
   dlaczego: 'W rundzie 5 poprosiłeś o lepsze hasła. Dziś: „Pokaż ofertę. Ułatw kontakt.” Sekcja specjalna tej strony to „Ta strona MAD-NET to nasza robota” (6.5), więc hasło nie musi tego powtarzać.',
   A: ['„Twoja firma w internecie. Strona, hosting i domena.”', 'Korzyść + pełny zakres na czerwono.', haslo('Twoja firma w internecie.', 'Strona, hosting i domena.', 'Projektujemy, uruchamiamy i opiekujemy się stroną.', 'Strony WWW i hosting')],
   B: ['„Strona dla Twojej firmy. Projekt, hosting i wsparcie.”', 'Akcent na opiekę po uruchomieniu.', haslo('Strona dla Twojej firmy.', 'Projekt, hosting i wsparcie.', 'Czytelna na telefonie i komputerze.', 'Strony WWW i hosting')],
   C: ['„Strony WWW. Czytelne na telefonie i komputerze.”', 'Konkretna cecha strony zamiast zakresu.', haslo('Strony WWW.', 'Czytelne na telefonie i komputerze.', 'Z hostingiem, domeną i wsparciem.', 'Strony WWW i hosting')],
   D: ['„Strona, hosting, poczta. W jednym miejscu.”', 'Jedno miejsce na wszystko, co firma potrzebuje w sieci.', haslo('Strona, hosting, poczta.', 'W jednym miejscu.', 'Projekt, uruchomienie i opieka — lokalnie.', 'Strony WWW i hosting')],
   pc: {A: ['+ mówi do właściciela firmy', '+ pełny zakres', '- dość długie'],
    B: ['+ podkreśla wsparcie po uruchomieniu', '- „projekt” bez słowa „hosting” w pierwszej części'],
    C: ['+ konkretna, sprawdzalna cecha', '- mniej o zakresie usługi'],
    D: ['+ krótkie, wygodne „w jednym miejscu”', '- poczta — do potwierdzenia, czy to usługa MAD-NET']},
   rec: 'A', uzasadnienie: 'Mówi wprost do właściciela firmy, a czerwona część wymienia wszystko, co dostaje — bez obietnic, których trzeba by pilnować.'},

  {id: '6.10', cz: '6', nav: 'Hasło: TV/SAT', tytul: 'Jakie hasło w HERO strony Instalacje TV/SAT? (coś pomiędzy)',
   dlaczego: 'W rundzie 5 szukałeś czegoś między „Anteny TV i SAT. Montaż i ustawienie sygnału.” a „Telewizja naziemna i satelitarna. Jedna instalacja w budynku.” Dziś: „Oglądaj telewizję. Dobierz instalację.” Bez zdjęć anten (F12).',
   A: ['„Telewizja naziemna i satelitarna. Montaż i ustawienie sygnału.”', 'Początek z 2, czerwona część z 1.', haslo('Telewizja naziemna i satelitarna.', 'Montaż i ustawienie sygnału.', 'Jedna instalacja dla całego domu.', 'Instalacje TV/SAT')],
   B: ['„Anteny TV i SAT. Jedna instalacja w budynku.”', 'Początek z 1, czerwona część z 2.', haslo('Anteny TV i SAT.', 'Jedna instalacja w budynku.', 'Montaż i ustawienie sygnału na miejscu.', 'Instalacje TV/SAT')],
   C: ['„Instalacje TV i SAT. Od anteny po gniazdko.”', 'Ten sam rytm co w Sieciach IT („od szafy po gniazdko”).', haslo('Instalacje TV i SAT.', 'Od anteny po gniazdko.', 'Telewizja naziemna i satelitarna w każdym pokoju.', 'Instalacje TV/SAT')],
   D: ['„Telewizja w każdym pokoju. Naziemna i satelitarna.”', 'Korzyść dla domu na górze.', haslo('Telewizja w każdym pokoju.', 'Naziemna i satelitarna.', 'Dobór anteny, montaż i ustawienie sygnału.', 'Instalacje TV/SAT')],
   pc: {A: ['+ pełna nazwa usługi i co robicie', '- najdłuższe'],
    B: ['+ krótkie', '+ „jedna instalacja” — dobra dla bloków', '- „anteny” na górze, choć zdjęć anten nie pokazujemy (F12)'],
    C: ['+ spójne z hasłem Sieci IT', '+ obrazowe', '- nie mówi wprost „naziemna i satelitarna”'],
    D: ['+ korzyść zrozumiała dla każdego', '- czerwona część mniej konkretna']},
   rec: 'C', uzasadnienie: 'Obrazowe i krótkie, a „od anteny po gniazdko” ma ten sam rytm co hasło Sieci IT (6.8/A) — podstrony brzmią jak jedna rodzina.'},

  /* ───────── 7 — O firmie ───────── */
    {id: '7.5', cz: '7', nav: 'Zamiast zdjęcia Taty', tytul: 'Co pokazać w „O firmie” zamiast zdjęcia Taty?',
   dlaczego: '<b>Wraca z rundy 5 bez odpowiedzi.</b> W 7.4 zostaje imię i nazwisko oraz kilka zdań Taty, ale <b>Tata nie chce swojego zdjęcia</b>. Twoja sugestia: przedmiot z logo firmy. Odpadają zdjęcia realizacji, anten i nadajników (F12). Co z logo istnieje (auto, odzież, kubek) — F18. Oznacz <b>T</b>, jeśli Tata ma wybrać.',
   A: ['Tabliczka z logo na czernionym, szczotkowanym metalu', 'Ten sam materiał co logo na urządzeniach RACK (3.7). Może być renderem od razu, bez sesji zdjęciowej; później ewentualnie zdjęcie prawdziwej tabliczki.', blaszka],
   B: ['Samochód firmowy z logo', 'Bok auta z logo, kadr bez tablic rejestracyjnych i bez osób. Tylko jeśli auto jest oznakowane (F18).', auto],
   C: ['Przedmiot z logo na biurku', 'Kubek, teczka albo odzież robocza z haftem — prosta martwa natura.', przedmiot],
   D: ['Krajobraz okolicy z logo', 'Zdjęcie latarni lub portu (jak w HERO, 8.5) z logo w rogu — bez przedmiotów.', krajobraz],
   pc: {A: ['+ gotowe od razu, bez zdjęć i zgód', '+ spójne z RACK i Twoją decyzją 3.7', '+ elegancko i „technicznie”', '- render, nie prawdziwe zdjęcie'],
    B: ['+ prawdziwy dowód działającej firmy', '+ auto widać też w okolicy — rozpoznawalność', '- wymaga oznakowanego auta (F18)', '- trzeba uważać na tablice i otoczenie'],
    C: ['+ ciepłe, „ludzkie” bez pokazywania osoby', '- wymaga przedmiotu z logo', '- łatwo o efekt „gadżetu reklamowego”'],
    D: ['+ zero dodatkowych materiałów', '- powtarza HERO strony głównej', '- nic nie mówi o firmie']},
   rec: 'A', uzasadnienie: 'Nie wymaga ani zgody na wizerunek, ani sesji zdjęciowej, a materiał jest ten sam, który wybrałeś dla logo na urządzeniach (3.7) — strona O firmie i RACK będą spójne.'},

  {id: '7.6', cz: '7', nav: 'Dane firmy', tytul: 'Jak pokazać dane firmy bez realizacji ze zdjęciami? (nowe opcje)',
   dlaczego: 'W rundzie 5 poprosiłeś o inne opcje i lepsze wizualizacje. Zdjęć realizacji nie będzie (F12); firma ma wizytówkę Google (F16). Teraz można <b>połączyć kilka propozycji</b> — np. pasek liczb z wizytówką.',
   przed: 'aktualny-widok/firma.jpg',
   A: ['Pasek „MAD-NET w liczbach”', 'Pod HERO strony głównej i O firmie: od 2013 · 38 miejscowości · 3 technologie · odpowiedź do 2 dni. Wszystko potwierdzone.', ekran(pasekLiczb)],
   B: ['Karta-wizytówka firmy', 'Jak wizytówka papierowa: logo, pełna nazwa, adres, NIP, REGON, telefon — w O firmie i w Kontakcie.', ekran(wizytowka)],
   C: ['Oś czasu „Od 2013”', '3–4 kamienie milowe firmy. Wymaga lat uruchomienia AIR i FIBER od Taty (F21).', ekran(osCzasu)],
   D: ['Przycisk „Opinie w Google”', 'Link do wizytówki w stopce i O firmie — klient czyta prawdziwe opinie, bez kopiowania ich na stronę.', ekran(opinieGoogle)],
   pc: {A: ['+ widoczne od pierwszego ekranu', '+ wszystkie liczby już potwierdzone', '- kolejny element pod HERO'],
    B: ['+ wygląda „urzędowo” i wiarygodnie', '+ wszystkie dane już są', '- dubluje stopkę'],
    C: ['+ pokazuje historię i doświadczenie', '- wymaga nowych faktów (F21)'],
    D: ['+ prawdziwe opinie, zero pracy przy aktualizacji', '- wyprowadza ze strony', '- potrzebny stały link (F16)']},
   rec: 'A', uzasadnienie: 'Potwierdzone liczby budują zaufanie bez nowych materiałów. Najlepiej połączyć z D (opinie Google) — dwa tanie elementy, które razem zastępują realizacje.'}
 ],
 poprawki: null,
 fakty: {
  zakladka: 'Fakty od Taty', tytul: 'Fakty od Taty',
  wstep: 'Znane fakty są już wpisane (rundy 1–5). Brakujące wracają; doszły F20 (dopłata za opiekę — do 3.11/3.12) i F21 (lata uruchomienia technologii — do 7.6/C). Bez haseł i danych klientów.',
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
   {id: 'F13', grupa: 'Oferta', t: 'Nowa oferta: 4 pakiety w każdej technologii', ph: '', uzycie: 'pytania 3.10–3.12 (wybór Taty)', def: 'LAN do 150, FIBER do 600, AIR do 150 Mbit/s; większy skok cen A→B niż B→C, D dla najbardziej wymagających, opcja pakietu z opieką (runda 5)'},
   {id: 'F14', grupa: 'Oferta', t: 'Sprzęt, który montujecie', ph: '', uzycie: 'wszystkie teksty', def: 'bez marek sprzętu i urządzeń; najwyżej „certyfikowany, atestowany sprzęt”'},
   {id: 'F15', grupa: 'Technika', t: 'Hosting domeny i poczty', ph: '', uzycie: 'wysyłka formularza (4.4)', def: 'domena i poczta mad-net.pl na SeoHost'},
   {id: 'F16', grupa: 'Technika', t: 'Wizytówka Google / opinie', ph: '', uzycie: '7.6 — link „Zobacz opinie w Google”', def: 'jest — „Mad-Net” w wyszukiwarce Google; potrzebny stały link do wizytówki'},
   {id: 'F17', grupa: 'Inne', t: 'Co Tata koniecznie chce mieć na stronie', ph: '', uzycie: '—'},
   {id: 'F18', grupa: 'Firma', t: 'Co ma logo MAD-NET: auto, odzież, kubek, tabliczka?', ph: 'np. auto oznakowane z obu stron, polary z haftem', uzycie: 'O firmie (7.5)'},
   {id: 'F20', grupa: 'Oferta', t: 'Dopłata za opiekę Premium (zł/mies.) i jej zasady', ph: 'np. +15 zł; przyjazd do 24 h w dni robocze; bez limitu wizyt', uzycie: 'pakiet z opieką (3.11, 3.12)'},
   {id: 'F21', grupa: 'Firma', t: 'Od kiedy działają AIR, LAN i FIBER (lata)', ph: 'np. AIR od 2013, LAN od 2015, FIBER od 2020', uzycie: 'oś czasu (7.6/C)'},
   {id: 'F19', grupa: 'Technika', t: 'Plan SeoHost: czy panel ma Node.js / SSH?', ph: 'nazwa planu i co jest w panelu — bez haseł', uzycie: 'serwer wysyłki (4.4: SeoHost wybrany)'}
  ]
 },
 eksport: {plik: 'MAD-NET_decyzje_UI_runda6', prefiksGrafik: 'R6_'}
};
