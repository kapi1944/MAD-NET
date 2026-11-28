/*
 * MAD-NET — lista miejscowości, w których działamy, z technologiami (wspólny kontrakt etapu 0).
 *
 * Używają jej: HERO strony głównej (pole „Twoja miejscowość”, decyzja 2.1/2.6)
 * i formularz dostępności (wstępna kwalifikacja, decyzja 4.5). Backend w `api/`
 * ma mieć tę samą listę w module JSON/ESM — przy zmianie aktualizuj oba miejsca.
 *
 * Kontrakt:
 *   window.MADNET_ZASIEG = {wersja, uwaga, tymczasowe, miejscowosci:[{nazwa, technologie:['LAN','FIBER','AIR']}]}
 *   window.madnetSprawdzZasieg(nazwa)
 *     → {status:'w-zasiegu'|'do-sprawdzenia', miejscowosc, technologie, tymczasowe}
 *   Porównanie bez wielkości liter, polskich znaków i zbędnych odstępów.
 *   Wynik „w-zasiegu” to zawsze tylko wstępna kwalifikacja — adres potwierdzamy indywidualnie.
 *
 * Plik nie wymaga DOM: działa w przeglądarce (zwykły <script>) i w Node (import dla testów).
 */
(function (globalny) {
  'use strict';

  // Miejscowości z obecnej mapy strony głównej. Przypisanie technologii jest TYMCZASOWE
  // (fakt F11 — do potwierdzenia przez Tatę): na razie każda miejscowość ma wszystkie trzy.
  const ZASIEG = Object.freeze({
    wersja: '2026-11-29-tymczasowa',
    tymczasowe: true,
    uwaga: 'Lista tymczasowa: miejscowości z mapy strony głównej, technologie do potwierdzenia (F11). Wynik jest wstępny — adres zawsze potwierdzamy indywidualnie.',
    miejscowosci: Object.freeze([
      { nazwa: 'Trzebiatów', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Mrzeżyno', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Rogowo', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Rewal', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Niechorze', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Pogorzelica', technologie: ['LAN', 'FIBER', 'AIR'] },
      { nazwa: 'Pobierowo', technologie: ['LAN', 'FIBER', 'AIR'] },
    ].map(wpis => Object.freeze({ nazwa: wpis.nazwa, technologie: Object.freeze(wpis.technologie.slice()) }))),
  });

  // „ł” nie rozkłada się w NFD, dlatego zamieniamy je osobno.
  function normalizuj(tekst) {
    return String(tekst == null ? '' : tekst)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[łŁ]/g, 'l')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  const indeks = new Map(ZASIEG.miejscowosci.map(wpis => [normalizuj(wpis.nazwa), wpis]));

  function sprawdzZasieg(nazwa) {
    const wpisany = String(nazwa == null ? '' : nazwa).trim();
    // Pierwszy człon przed przecinkiem: „Rewal, ul. Mickiewicza 5” → „Rewal”.
    const kandydaci = [wpisany, wpisany.split(',')[0]].map(normalizuj).filter(Boolean);
    for (const klucz of kandydaci) {
      const wpis = indeks.get(klucz);
      if (wpis) {
        return { status: 'w-zasiegu', miejscowosc: wpis.nazwa, technologie: wpis.technologie.slice(), tymczasowe: ZASIEG.tymczasowe };
      }
    }
    return { status: 'do-sprawdzenia', miejscowosc: wpisany || null, technologie: [], tymczasowe: ZASIEG.tymczasowe };
  }

  globalny.MADNET_ZASIEG = ZASIEG;
  globalny.madnetSprawdzZasieg = sprawdzZasieg;
})(typeof window !== 'undefined' ? window : globalThis);
