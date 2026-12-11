/* Sekcje specjalne podstron usług (decyzja 6.5, runda 4).
   Bez JS sekcje pokazują pełną treść; skrypt dodaje tylko liczenie i przełączanie. */
(() => {
  'use strict';

  // Monitoring: ile kamer potrzebujesz — jedno miejsce do obserwacji = jedna kamera (szacunek wstępny).
  const kamery = document.getElementById('kalkulator-kamer');
  if (kamery) {
    const wynik = kamery.querySelector('[data-wynik-kamer]');
    const liczba = kamery.querySelector('[data-liczba-kamer]');
    const odmiana = n => (n === 1 ? 'kamera' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kamery' : 'kamer');
    const przelicz = () => {
      const n = kamery.querySelectorAll('input[type="checkbox"]:checked').length;
      liczba.textContent = n ? `${n} ${odmiana(n)}` : 'zaznacz miejsca';
      wynik.dataset.pusty = n ? 'nie' : 'tak';
    };
    kamery.addEventListener('change', przelicz);
    wynik.hidden = false;
    przelicz();
  }

  // Sieci IT i TV/SAT: przełączniki wariantów (aria-pressed + panele z data-wariant).
  for (const grupa of document.querySelectorAll('[data-przelacznik-wariantow]')) {
    const przyciski = [...grupa.querySelectorAll('button[data-wariant]')];
    const panele = [...document.querySelectorAll(`[data-panel-wariantu="${grupa.dataset.przelacznikWariantow}"]`)];
    const pokaz = wariant => {
      for (const przycisk of przyciski) przycisk.setAttribute('aria-pressed', String(przycisk.dataset.wariant === wariant));
      for (const panel of panele) panel.hidden = panel.dataset.wariant !== wariant;
    };
    grupa.hidden = false;
    grupa.addEventListener('click', zdarzenie => {
      const przycisk = zdarzenie.target.closest('button[data-wariant]');
      if (przycisk) pokaz(przycisk.dataset.wariant);
    });
    pokaz(przyciski[0].dataset.wariant);
  }

  // TV/SAT: dobór anteny — co oglądasz i ile odbiorników.
  const antena = document.getElementById('dobor-anteny');
  if (antena) {
    const lista = antena.querySelector('[data-elementy-instalacji]');
    const elementy = {
      naziemna: 'Antena naziemna skierowana na nadajnik, z którego odbiór w Twojej okolicy jest najlepszy.',
      satelitarna: 'Czasza satelitarna z konwerterem — konwerter ma tyle wyjść, ile odbiorników satelitarnych.',
      rozgaleznik: 'Rozgałęźnik i, jeśli sygnał jest słaby, wzmacniacz — żeby każdy telewizor miał dobry obraz.',
      multiswitch: 'Multiswitch rozdzielający sygnał satelitarny (i naziemny, jeśli go wybierasz) na wiele gniazd w budynku.',
      przewody: 'Przewody i gniazdo przy każdym telewizorze, poprowadzone możliwie niewidocznie.',
    };
    const przelicz = () => {
      const co = antena.querySelector('input[name="tv-co"]:checked').value;
      const ile = antena.querySelector('input[name="tv-ile"]:checked').value;
      const wybrane = [];
      if (co !== 'satelitarna') wybrane.push('naziemna');
      if (co !== 'naziemna') wybrane.push('satelitarna');
      if (ile === '4' && co !== 'naziemna') wybrane.push('multiswitch');
      else if (ile !== '1' && co !== 'satelitarna') wybrane.push('rozgaleznik');
      wybrane.push('przewody');
      lista.replaceChildren(...wybrane.map(klucz => {
        const element = document.createElement('li');
        element.textContent = elementy[klucz];
        return element;
      }));
    };
    antena.addEventListener('change', przelicz);
    antena.querySelector('[data-wynik-anteny]').hidden = false;
    przelicz();
  }
})();
