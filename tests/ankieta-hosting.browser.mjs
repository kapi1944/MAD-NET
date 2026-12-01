// Etap 09C: samodzielna ankieta offline oraz błędy obecnego formularza klienta.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { uruchomPrzegladarke, wybierzPort, poczekajNaSerwer } from './srodowisko.mjs';

const katalog = resolve('test-results/etap-09c');
await mkdir(katalog, { recursive: true });
const adresAnkiety = pathToFileURL(resolve('docs/etap-09/09C-ankieta-hosting.html')).href;
const bledy = [], siecAnkiety = [], wyniki = [];
const przegladarka = await uruchomPrzegladarke();
let serwer;
function obserwuj(strona) {
  strona.on('pageerror', blad => bledy.push(blad.message));
  strona.on('console', wpis => { if (wpis.type() === 'error') bledy.push(wpis.text()); });
}
try {
  const kontekst = await przegladarka.newContext({ reducedMotion: 'reduce', offline: true });
  const strona = await kontekst.newPage();
  obserwuj(strona);
  strona.on('request', zadanie => { if (/^https?:/.test(zadanie.url())) siecAnkiety.push(zadanie.url()); });
  await strona.goto(adresAnkiety);
  assert.equal(await strona.locator('html').getAttribute('lang'), 'pl');
  assert.equal(await strona.locator('#ankieta [name]').count(), 18);
  for (const szerokosc of [320, 390, 768, 1024, 1440]) {
    await strona.setViewportSize({ width: szerokosc, height: 900 });
    assert.equal(await strona.evaluate(() => document.documentElement.scrollWidth), szerokosc, `Ankieta ${szerokosc}: brak przewijania poziomego`);
    assert.deepEqual(await strona.locator('input,select,textarea,button').evaluateAll(elementy => elementy.filter(element => {
      const ramka = element.getBoundingClientRect();
      return ramka.width > 0 && (ramka.left < 0 || ramka.right > innerWidth);
    }).map(element => element.id)), []);
    await strona.screenshot({ path: `${katalog}/ankieta-${szerokosc}.png`, fullPage: true });
  }
  await strona.locator('#opiekun-strony').fill('Administrator testowy');
  await strona.locator('#znany-hosting').selectOption('Nie wiem');
  await strona.locator('#adres-odbiorczy').fill('test@example.invalid');
  await strona.locator('#potwierdzenie-klienta').selectOption('Do ustalenia');
  await strona.locator('#uwagi').fill('<img src=x onerror="alert(1)">');
  await strona.locator('#zapisz').focus();
  assert.notEqual(await strona.locator('#zapisz').evaluate(element => getComputedStyle(element).outlineStyle), 'none');
  await strona.keyboard.press('Enter');
  assert.match(await strona.locator('#komunikat').innerText(), /Zapisano/);
  await strona.reload();
  assert.equal(await strona.locator('#opiekun-strony').inputValue(), 'Administrator testowy');
  assert.equal(await strona.locator('#znany-hosting').inputValue(), 'Nie wiem');
  assert.match(await strona.locator('#komunikat').innerText(), /Przywrócono/);
  assert.equal(await strona.locator('img').count(), 0, 'Odpowiedź jest tekstem, nie HTML');
  await strona.locator('#kopiuj').click();
  await strona.locator('#komunikat').filter({ hasText: /Skopiowano|Tekst zaznaczono/ }).waitFor();
  assert.match(await strona.locator('#komunikat').innerText(), /Skopiowano|Tekst zaznaczono/);
  const pobieranie = strona.waitForEvent('download');
  await strona.locator('#eksportuj').click();
  const pobrany = await pobieranie;
  const sciezkaJson = `${katalog}/${pobrany.suggestedFilename()}`;
  await pobrany.saveAs(sciezkaJson);
  const eksport = JSON.parse(await readFile(sciezkaJson, 'utf8'));
  assert.equal(eksport.wersja, 1);
  assert.equal(eksport.odpowiedzi.opiekunStrony, 'Administrator testowy');
  await strona.locator('#opiekun-strony').fill('Zmieniono');
  await strona.locator('#importuj').setInputFiles(sciezkaJson);
  await strona.locator('#komunikat').filter({ hasText: /Wczytano odpowiedzi/ }).waitFor();
  assert.equal(await strona.locator('#opiekun-strony').inputValue(), 'Administrator testowy');
  assert.match(await strona.locator('#podsumowanie').inputValue(), /test@example.invalid/);
  for (const dane of [
    { ...eksport, wersja: 999 },
    { ...eksport, odpowiedzi: { ...eksport.odpowiedzi, znanyHosting: 'Niedozwolona opcja' } },
    { ...eksport, odpowiedzi: { ...eksport.odpowiedzi, opiekunStrony: 'a'.repeat(301) } },
    { wersja: 1, odpowiedzi: {} },
  ]) {
    await strona.locator('#importuj').setInputFiles({ name: 'bledny.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(dane)) });
    await strona.waitForFunction(() => document.getElementById('importuj').value === '');
    await strona.locator('#komunikat').filter({ hasText: /Nie wczytano/ }).waitFor();
    assert.match(await strona.locator('#komunikat').innerText(), /Nie wczytano/);
    assert.equal(await strona.locator('#opiekun-strony').inputValue(), 'Administrator testowy', 'Błędny import nie zmienia pól');
  }
  await strona.locator('#importuj').setInputFiles({ name: 'duzy.json', mimeType: 'application/json', buffer: Buffer.alloc(50001, 32) });
  assert.match(await strona.locator('#komunikat').innerText(), /Nie wczytano/);
  await strona.locator('#usun-zapis').click();
  await strona.reload();
  assert.equal(await strona.locator('#opiekun-strony').inputValue(), '');
  assert.deepEqual(siecAnkiety, [], 'Ankieta nie wykonuje żądań HTTP nawet po zapisie i eksporcie');
  wyniki.push('Ankieta file:// offline: 5 szerokości, klawiatura, zapis i odtworzenie, JSON, import błędny/za duży, kopiowanie, usunięcie zapisu, bez żądań HTTP');

  const bezZapisu = await przegladarka.newContext({ offline: true });
  await bezZapisu.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Zapis zablokowany', 'SecurityError'); } });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('Schowek zablokowany'); } } });
    document.execCommand = () => false;
  });
  const zablokowana = await bezZapisu.newPage();
  obserwuj(zablokowana);
  await zablokowana.goto(adresAnkiety);
  await zablokowana.locator('#zapisz').click();
  assert.match(await zablokowana.locator('#komunikat').innerText(), /nie pozwala/);
  await zablokowana.locator('#kopiuj').click();
  await zablokowana.locator('#komunikat').filter({ hasText: /Kopiowanie jest zablokowane/ }).waitFor();
  assert.match(await zablokowana.locator('#komunikat').innerText(), /Kopiowanie jest zablokowane/);
  const pobranieBezZapisu = zablokowana.waitForEvent('download');
  await zablokowana.locator('#eksportuj').click();
  assert.equal((await pobranieBezZapisu).suggestedFilename(), 'mad-net-odpowiedzi-hosting.json');
  wyniki.push('Zablokowany localStorage i schowek: czytelne komunikaty, JSON nadal dostępny');

  const dotyk = await przegladarka.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, offline: true });
  const telefon = await dotyk.newPage();
  obserwuj(telefon);
  await telefon.goto(adresAnkiety);
  await telefon.locator('#wlasny-serwer').selectOption('Nie');
  await telefon.locator('#zapisz').tap();
  assert.match(await telefon.locator('#komunikat').innerText(), /Zapisano/);
  const sesja = await dotyk.newCDPSession(telefon);
  await telefon.evaluate(() => scrollTo(0, 0));
  await sesja.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 600 }] });
  for (let krok = 1; krok <= 10; krok++) await sesja.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y: 600 - krok * 35 }] });
  await sesja.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok(await telefon.evaluate(() => scrollY) > 0, 'Gest dotykowy przewija ankietę');
  await sesja.detach();
  wyniki.push('Telefon: dotyk, wybór odpowiedzi, zapis i przewijanie');

  const port = await wybierzPort('MADNET_PORT_ANKIETY');
  serwer = spawn(process.execPath, ['scripts/serve.mjs', '--root', 'dist', '--no-live'], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'pipe'] });
  await poczekajNaSerwer(serwer);
  const adres = `http://127.0.0.1:${port}`;
  const kontekstKlienta = await przegladarka.newContext({ reducedMotion: 'reduce' });
  // Próby błędów nie łączą się z żadnym serwerem zewnętrznym ani SMTP.
  await kontekstKlienta.route('**/*', trasa => new URL(trasa.request().url()).origin === adres ? trasa.continue() : trasa.abort());
  const klient = await kontekstKlienta.newPage();
  klient.on('pageerror', blad => bledy.push(blad.message));
  const bledyKlienta = [];
  klient.on('console', wpis => { if (wpis.type() === 'error') bledyKlienta.push(wpis.text()); });
  const scenariusze = [
    { nazwa: 'HTML zamiast API', status: 404, contentType: 'text/html', body: '<html>Brak API</html>', komunikat: /Wysyłka przez formularz nie jest jeszcze dostępna/ },
    { nazwa: 'Awaria API', status: 503, contentType: 'application/json', body: '{"ok":false,"message":"Niedostępne"}', komunikat: /Serwer jest chwilowo niedostępny/ },
    { nazwa: 'Błędny JSON', status: 200, contentType: 'application/json', body: '{', komunikat: /Serwer odesłał błędną odpowiedź/ },
    { nazwa: 'Odmowa przyjęcia', status: 200, contentType: 'application/json', body: '{"ok":false}' },
    { nazwa: 'Brak potwierdzenia w JSON', status: 200, contentType: 'application/json', body: '{}' },
    { nazwa: 'Tekstowe false zamiast logicznego ok', status: 200, contentType: 'application/json', body: '{"ok":"false"}' },
    { nazwa: 'Liczba zamiast logicznego ok', status: 200, contentType: 'application/json', body: '{"ok":1}' },
    { nazwa: 'Pusta odpowiedź JSON', status: 200, contentType: 'application/json', body: 'null' },
    { nazwa: 'Zerwane połączenie', zerwij: true, komunikat: /Nie udało się połączyć z serwerem/ },
  ];
  for (const scenariusz of scenariusze) {
    await klient.goto(`${adres}/cennik.html`);
    await klient.locator('.availability-tech-toggle[data-tech="LAN"]').check();
    await klient.locator('#availability-town').fill('Miejscowość testowa');
    await klient.locator('#availability-street').fill('Ulica testowa 1');
    await klient.locator('#availability-phone').fill('123456789');
    await klient.locator('#availability-consent').check();
    await klient.route('**/api/zapytanie.php', trasa => scenariusz.zerwij ? trasa.abort('connectionreset') : trasa.fulfill({ status: scenariusz.status, contentType: scenariusz.contentType, body: scenariusz.body }));
    await klient.locator('#availability-submit').click();
    await klient.waitForFunction(() => !document.getElementById('availability-submit').disabled);
    assert.equal(await klient.locator('#availability-thanks').isVisible(), false, scenariusz.nazwa);
    assert.match(await klient.locator('#availability-feedback').innerText(), scenariusz.komunikat ?? /Nie dostaliśmy potwierdzenia z serwera/, scenariusz.nazwa);
    assert.equal(await klient.locator('#availability-phone').inputValue(), '123456789');
    assert.equal(await klient.locator('#availability-submit').isEnabled(), true);
    await klient.unroute('**/api/zapytanie.php');
    wyniki.push(`Frontend: ${scenariusz.nazwa} — brak sukcesu, dane zachowane`);
  }
  for (const [dawnaFlaga, stanPotwierdzenia] of [['false', 'false'], [false, false], [true, 'none'], [false, 'queued']]) {
    await klient.goto(`${adres}/cennik.html`);
    await klient.locator('.availability-tech-toggle[data-tech="LAN"]').check();
    await klient.locator('#availability-town').fill('Miejscowość testowa');
    await klient.locator('#availability-street').fill('Ulica testowa 1');
    await klient.locator('#availability-email').fill('test@example.invalid');
    await klient.locator('#availability-consent').check();
    await klient.route('**/api/zapytanie.php', trasa => trasa.fulfill({
      status: 202,
      json: { ok: true, status: 'accepted', requestId: '09C-test', confirmationSent: dawnaFlaga, confirmationStatus: stanPotwierdzenia },
    }));
    await klient.locator('#availability-submit').click();
    await klient.locator('#availability-thanks').waitFor({ state: 'visible' });
    assert.equal((await klient.locator('#availability-thanks-text').innerText()).includes('Podsumowanie wyślemy na Twój e-mail.'), stanPotwierdzenia === 'queued');
    await klient.unroute('**/api/zapytanie.php');
  }
  wyniki.push('Frontend: podsumowanie jest zapowiadane tylko dla confirmationStatus=queued');
  assert.ok(bledyKlienta.every(blad => /Failed to load resource|net::ERR_/.test(blad)), `Tylko oczekiwane błędy sieci: ${bledyKlienta.join('; ')}`);
  assert.deepEqual(bledy, [], 'Brak błędów JS i nieoczekiwanych błędów konsoli');
  console.log(wyniki.join('\n'));
} finally {
  await writeFile(`${katalog}/wyniki.json`, JSON.stringify({ wyniki, bledy, siecAnkiety, przegladarka: przegladarka.version() }, null, 2));
  await przegladarka.close();
  if (serwer && serwer.exitCode === null) {
    const zakonczony = new Promise(zakoncz => serwer.once('exit', zakoncz));
    serwer.kill();
    await zakonczony;
  }
}
