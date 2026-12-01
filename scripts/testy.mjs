import { spawn } from 'node:child_process';
import { copyFile, mkdir, open, rm } from 'node:fs/promises';

const przegladarkowe = [
  'home', 'lan', 'fiber', 'led', 'diagnostyka-panelu', 'v20', 'v21',
  'nawigacja', 'oferta', 'porty', 'pakiety-dowolne', 'formularz',
];
const geometria = new Set([
  'lan', 'fiber', 'fiber-kolizje', 'led', 'diagnostyka-panelu', 'porty', 'pcb',
  'rack-led', 'responsywnosc', 'integracja',
]);
const pelnyZestaw = [...new Set([
  ...przegladarkowe, ...geometria, 'backend', 'ankieta-hosting',
])];
const obszary = {
  HOME: { jednostkowe: ['home'], przegladarkowe: ['home'] },
  NAV: { jednostkowe: ['nawigacja'], przegladarkowe: ['nawigacja'] },
  LAN: { przegladarkowe: ['lan', 'led', 'porty'] },
  FIBER: { jednostkowe: ['fiber'], przegladarkowe: ['fiber', 'fiber-kolizje', 'led', 'porty'] },
  AIR: { przegladarkowe: ['v20', 'pakiety-dowolne'] },
  RACK: { przegladarkowe: ['diagnostyka-panelu', 'rack-led'] },
  PCB: { przegladarkowe: ['pcb'] },
  FORMULARZ: { przegladarkowe: ['formularz', 'backend'] },
  BACKEND: { jednostkowe: ['backend', 'backend-smtp'], przegladarkowe: ['backend'] },
  'USŁUGI': { przegladarkowe: ['oferta'] },
};

function uruchom(argumenty, opcje = {}) {
  return new Promise((zakoncz, odrzuc) => {
    const proces = spawn(process.execPath, argumenty, { stdio: 'inherit', ...opcje });
    proces.once('error', odrzuc);
    proces.once('close', (kod, sygnal) => zakoncz(kod ?? sygnal));
  });
}

async function wymagaj(argumenty) {
  const wynik = await uruchom(argumenty);
  if (wynik !== 0) throw new Error(`${argumenty.join(' ')} — wynik: ${wynik}`);
}

function plikTestu(nazwa) {
  return nazwa === 'diagnostyka-panelu' ? `tests/${nazwa}.mjs` : `tests/${nazwa}.browser.mjs`;
}

async function testuj(zestaw, argumenty = []) {
  const bledy = [];
  for (const nazwa of zestaw) {
    const poczatek = performance.now();
    console.log(`\n▶ ${nazwa}`);
    const opcje = nazwa === 'responsywnosc' ? ['po', '--bez-porownania'] : argumenty;
    const wynik = await uruchom([plikTestu(nazwa), ...opcje]);
    console.log(`${nazwa}: ${wynik === 0 ? 'PASS' : 'FAIL'} (${((performance.now() - poczatek) / 1000).toFixed(1)} s)`);
    if (wynik !== 0) bledy.push(nazwa);
  }
  if (bledy.length) throw new Error(`Nieudane testy: ${bledy.join(', ')}`);
}

const zbuduj = () => wymagaj(['scripts/build.mjs']);
const przygotuj = async () => {
  await wymagaj(['--test', 'tests/*.test.mjs']);
  await zbuduj();
};

async function diagnozujOferte(liczbaProb) {
  if (!Number.isSafeInteger(liczbaProb) || liczbaProb < 1) throw new Error('Podaj dodatnią całkowitą liczbę prób.');
  await zbuduj();
  const katalog = 'test-results/finalizacja';
  const siec = `${katalog}/oferta-network.json`;
  await mkdir(katalog, { recursive: true });
  const bledy = [];
  for (let proba = 1; proba <= liczbaProb; proba++) {
    const wynikowy = `${katalog}/oferta-proba-${proba}`;
    await rm(siec, { force: true });
    await rm(`${wynikowy}.json`, { force: true });
    const log = await open(`${wynikowy}.log`, 'w');
    try {
      const kod = await uruchom([plikTestu('oferta')], {
        env: { ...process.env, MADNET_DEBUG_NETWORK: '1' },
        stdio: ['ignore', log.fd, log.fd],
      });
      await copyFile(siec, `${wynikowy}.json`).catch(blad => {
        if (blad.code !== 'ENOENT') throw blad;
      });
      console.log(`Próba ${proba}/${liczbaProb}: ${kod} (${wynikowy}.log)`);
      if (kod !== 0) bledy.push(proba);
    } finally {
      await log.close();
    }
  }
  if (bledy.length) throw new Error(`Nieudane próby ofert: ${bledy.join(', ')}`);
}

try {
  const [tryb = 'szybki', parametr] = process.argv.slice(2);
  switch (tryb) {
    case 'szybki':
      await przygotuj();
      await testuj(['integracja'], ['--szybki']);
      break;
    case 'obszar': {
      const nazwa = parametr?.toUpperCase().replace('USLUGI', 'USŁUGI');
      const obszar = Object.hasOwn(obszary, nazwa) && obszary[nazwa];
      if (!obszar) throw new Error(`Wybierz obszar: ${Object.keys(obszary).join(', ')}.`);
      if (obszar.jednostkowe) await wymagaj(['--test', ...obszar.jednostkowe.map(plik => `tests/${plik}.test.mjs`)]);
      await zbuduj();
      await testuj(obszar.przegladarkowe);
      break;
    }
    case 'pelny':
      await przygotuj();
      await testuj(pelnyZestaw);
      break;
    case 'przygotuj':
      await przygotuj();
      break;
    case 'geometria':
    case 'strony':
      await testuj(pelnyZestaw.filter(nazwa => geometria.has(nazwa) === (tryb === 'geometria')));
      break;
    case 'browser':
      await zbuduj();
      await testuj(przegladarkowe);
      break;
    case 'diagnostyka-oferty':
      await diagnozujOferte(Number(parametr ?? 3));
      break;
    default:
      throw new Error(`Nieznany tryb testów: ${tryb}`);
  }
} catch (blad) {
  console.error(blad.message);
  process.exitCode = 1;
}
