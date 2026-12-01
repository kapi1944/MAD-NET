/* Kontrakt wspólnej listy zasięgu (etap 0): HERO strony głównej i formularz korzystają z tego samego API. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const plik = fileURLToPath(new URL('../assets/js/zasieg.js', import.meta.url));
await import('../assets/js/zasieg.js');
const { MADNET_ZASIEG: zasieg, madnetSprawdzZasieg: sprawdz } = globalThis;

test('zasięg: poprawna składnia i struktura danych', async () => {
  assert.equal(spawnSync(process.execPath, ['--check', plik]).status, 0);
  assert.equal(typeof sprawdz, 'function');
  assert.ok(zasieg.wersja && zasieg.uwaga);
  assert.equal(zasieg.tymczasowe, true, 'technologie per miejscowość czekają na potwierdzenie (F11)');
  const nazwy = zasieg.miejscowosci.map(wpis => wpis.nazwa);
  assert.equal(nazwy.length, 38);
  assert.deepEqual(nazwy, [...nazwy].sort((a, b) => a.localeCompare(b, 'pl')), 'lista alfabetycznie');
  for (const nazwa of ['Trzebiatów', 'Mrzeżyno', 'Rogowo', 'Rewal', 'Niechorze', 'Pogorzelica', 'Pobierowo', 'Kołobrzeg', 'Gryfice']) assert.ok(nazwy.includes(nazwa), nazwa);
  for (const wpis of zasieg.miejscowosci) {
    assert.ok(wpis.technologie.length > 0);
    assert.ok(wpis.technologie.every(technologia => ['LAN', 'FIBER', 'AIR'].includes(technologia)), wpis.nazwa);
  }
  // Ta sama lista co pinezki mapy strony głównej.
  const home = await readFile(new URL('../assets/js/home.js', import.meta.url), 'utf8');
  for (const wpis of zasieg.miejscowosci) assert.ok(home.includes(`nazwa:'${wpis.nazwa}'`), wpis.nazwa);
});

test('zasięg: porównanie bez wielkości liter, polskich znaków i zbędnych odstępów', () => {
  for (const wpisany of ['Trzebiatów', 'trzebiatow', '  TRZEBIATÓW ', 'Trzebiatow, ul. Kamieniecka 19B/7']) {
    const wynik = sprawdz(wpisany);
    assert.equal(wynik.status, 'w-zasiegu', wpisany);
    assert.equal(wynik.miejscowosc, 'Trzebiatów');
    assert.deepEqual(wynik.technologie, ['LAN', 'FIBER', 'AIR']);
  }
  assert.equal(sprawdz('mrzezyno').miejscowosc, 'Mrzeżyno');
  assert.equal(sprawdz('POBIEROWO').status, 'w-zasiegu');
  assert.equal(sprawdz('kolobrzeg').miejscowosc, 'Kołobrzeg');
  assert.equal(zasieg.miejscowosci.length, 38);
});

test('zasięg: nieznana lub pusta miejscowość wymaga sprawdzenia', () => {
  assert.deepEqual(sprawdz('Szczecin'), { status: 'do-sprawdzenia', miejscowosc: 'Szczecin', technologie: [], tymczasowe: true });
  assert.equal(sprawdz('').status, 'do-sprawdzenia');
  assert.equal(sprawdz(null).miejscowosc, null);
  assert.equal(sprawdz('Rewal Pogorzelica').status, 'do-sprawdzenia');
  // Wynik nie pozwala zmienić wspólnej listy.
  sprawdz('Rewal').technologie.push('XYZ');
  assert.deepEqual(sprawdz('Rewal').technologie, ['LAN', 'FIBER', 'AIR']);
  assert.throws(() => { 'use strict'; zasieg.miejscowosci[0].technologie.push('XYZ'); });
});
