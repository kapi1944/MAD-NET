# Audyt stron: wydajność, dostępność, dobre praktyki, SEO (grudzień 2026)

Data: 2026-12-17. Zakres: 11 stron, telefon i komputer, lokalny build `dist/` (przed i po poprawkach) oraz https://kapi1944.github.io/MAD-NET/ (stan przed poprawkami).

## Narzędzie i jego ograniczenia

Lighthouse nie jest zainstalowany w projekcie. Pobieranie pakietów wymaga zgody, a darmowy limit Google PageSpeed Insights był tego dnia wyczerpany (błąd 429). Dlatego powstał własny audyt `scripts/audyt-strony.mjs`, oparty na Playwright i Chromium, które są już w projekcie:

- **Profile jak w Lighthouse.** Telefon: 412×823, DPR 1,75, wolne 4G (150 ms, ok. 1,4 Mb/s), CPU ×4. Komputer: 1350×940, 10 Mb/s, CPU ×1. Cache wyłączony.
- **Wydajność.** FCP, LCP, TBT i CLS z API przeglądarki, punktowane krzywymi log-normalnymi Lighthouse 10+. Wagi: FCP 10, LCP 25, TBT 30, CLS 25. Speed Index pominięty, wynik przeliczony na 100.
- **Dostępność.**
  - Kontrast mierzony także na gradientach i zdjęciach. Tekst jest na chwilę przezroczysty, a tło próbkowane z pikseli pod liniami tekstu (5. i 95. centyl, gorszy przypadek). Próbki są zbierane w stanie końcowym, bez animacji wejścia.
  - Pozostałe testy: nazwy kontrolek i pól, `alt`, `lang`, tytuł, unikalne `id`, `aria-hidden` bez fokusu, `tabindex`, kolejność nagłówków, jedno `main`, powiększanie, poprawne role i odwołania ARIA, listy, rozmiar celu 24 px (z wyjątkiem odstępu z WCAG 2.5.8) oraz linki w tekście nie tylko kolorem.
- **Dobre praktyki:** doctype, charset, proporcje obrazów, brak zasobów http, `noopener`, błędy konsoli i nieudane żądania.
- **SEO:** title, description, viewport, brak noindex, canonical, opisowe linki, linki indeksowalne, czytelne czcionki, poprawny JSON-LD, status 200.

Wyniki są przybliżone i nie są oficjalnym wynikiem Lighthouse. Dla porównania: prawdziwy Lighthouse 12 z 2026-12-15 (opis w `docs/PLAN_ROZWOJU.md`, Etap 5) dał wydajność cennika 72 i strony Internet 74 na telefonie. Ten audyt daje dla tego samego stanu 63 i 72, czyli jest nieco surowszy. Metryki i progi są te same, ale lista testów jest krótsza od axe-core, a Speed Index nie jest liczony. Uruchomienie: `npm run build`, potem `node scripts/audyt-strony.mjs` (lokalnie) albo `node scripts/audyt-strony.mjs https://adres/` (strona opublikowana). Opcje: `--json plik`, `--strony a.html,b.html`.

## Wyniki

W — wydajność, D — dostępność, P — dobre praktyki, S — SEO (0–100). Pełne dane: `przed-lokalnie.*`, `po-lokalnie.*`, `przed-pages.*`.

### Telefon

| Strona | Przed (lokalnie) W/D/P/S | Po (lokalnie) W/D/P/S | Pages przed W/D/P/S | LCP przed → po |
|---|---|---|---|---|
| index | 93/93/100/100 | 94/100/100/100 | 96/93/100/100 | 2,8 s → 2,8 s |
| cennik | **63**/100/100/100 | **66**/100/100/100 | 72/100/100/100 | **9,0 s → 6,8 s** (5,3 MB → 2,8 MB) |
| uslugi | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 0,8 s |
| kontakt | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 0,9 s |
| o-firmie | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 0,9 s |
| mapa-strony | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 0,9 s |
| internet | **72**/100/100/86 | **72**/100/100/100 | 72/100/100/86 | **11,8 s** (bez zmian, patrz niżej) |
| monitoring-alarmy | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 1,3 s |
| sieci-it | 99/100/100/86 | 99/100/100/100 | 100/100/100/86 | 1,5 s |
| strony-www-hosting | 99/100/100/86 | 99/100/100/100 | 100/100/100/86 | 1,7 s |
| instalacje-tv-sat | 100/100/100/86 | 100/100/100/100 | 100/100/100/86 | 1,3 s |

### Komputer

| Strona | Przed W/D/P/S | Po W/D/P/S | Pages przed W/D/P/S |
|---|---|---|---|
| cennik | 95/100/100/86 | **98**/100/100/86 (LCP 1,4 → 1,1 s) | 97/100/100/86 |
| internet | 91/100/100/86 | 92/100/100/86 | 92/100/100/86 |
| pozostałe 9 | 100/100/100/86 | 100/100/100/86 | 100/100/100/86 |

Na komputerze SEO 86 to wyłącznie pozycja „Start” w menu głównym (lista do decyzji, pkt 3). CLS jest wszędzie 0, poza cennikiem (0,008). TBT jest 0 albo prawie 0 na wszystkich stronach.

## Co poprawiono (bez decyzji właściciela)

1. **Cennik: ten sam obraz szafy pobierany dwa razy.** `hero-rack-baza.svg` (2,5 MB) zawierał w base64 dokładnie ten sam obraz co `hero-rack.png` (1,9 MB) i nakładał na niego korektę niebieskich symboli AIR. Korekta jest teraz w SVG strony, na wspólnym `hero-rack.png`, a plik SVG usunięto. Wygląd szafy się nie zmienił: na zrzutach przed i po (1440 i 390 px, ograniczony ruch) żaden piksel nie różni się o więcej niż 2 poziomy jasności, a to szum renderowania. Efekt na telefonie: −2,55 MB, LCP 9,0 → 6,8 s.
2. **Kontrast numeru telefonu w sekcji kontaktu na stronie głównej.** Czerwień `#ff203e` na jaśniejszej części gradientu tła miała 2,9:1 przy wymaganych 3:1 dla dużego tekstu. Teraz używa odcienia `#ff4056`, który strona już ma w linkach tekstowych: 3,2:1. Kolorów technologii to nie dotyczy.
3. **Okruszki „Start” → „Strona główna”** na 9 podstronach. Link „Start” Lighthouse uznaje za nieopisowy. Dane strukturalne `BreadcrumbList` i test SEO poprawiono razem z tym.

Wcześniejsze alarmy pierwszej wersji audytu okazały się błędami pomiaru, nie strony: ramki odznak, wyłączone przyciski okresu umowy, zwinięte odpowiedzi FAQ, ukryty link „Przejdź do treści” i animacje wejścia. Skrypt je teraz pomija, a każdy przypadek obejrzano na zrzucie.

## Do decyzji właściciela

1. **Obraz szafy `hero-rack.png` (1,9 MB) to dziś największy problem wydajności.** To LCP strony Internet (11,8 s na wolnym 4G) i główny koszt cennika. Bezstratna rekompresja PNG daje tylko −4%. WebP dałby:

   | Jakość WebP | Rozmiar | PSNR |
   |---|---|---|
   | 80 | 132 kB | 35,9 dB |
   | 90 | 197 kB | 36,8 dB |
   | 95 | 295 kB | 37,2 dB |

   Przy około 37 dB drobne detale (napisy, diody) mogą się minimalnie zmienić. Zgodnie z zakazem zmiany wyglądu szafy nie podmieniono pliku. Propozycja: przygotować wersję WebP 95, porównać ją z oryginałem na telefonie i komputerze i podmienić dopiero po akceptacji.
2. **Tekst z cieniem** (ostrzeżenia, nie błędy; czytelność zapewnia cień):
   - nazwy pakietów FIBER w nagłówkach tabeli: biały na pomarańczowym kolorze FIBER, 3,0:1 na komputerze;
   - etykiety miejscowości na mapie satelitarnej („Pobierowo”, „Gryfice”);
   - „Mb/s” przy prędkościach w cenniku na telefonie.
   
   Pełna zgodność wymagałaby ciemnego tekstu na pomarańczowym albo jaśniejszej podkładki pod etykietami mapy, czyli zmiany wyglądu elementów w kolorach technologii.
3. **„Start” w menu głównym** (11 stron, komputer): zmiana na „Strona główna” podniosłaby SEO do 100, ale to nazwa pozycji menu ustalona w projekcie nawigacji.
4. **Cache na GitHub Pages:** zasoby mają `Cache-Control: max-age=600`, a Pages nie pozwala tego zmienić. Na SeoHost (F15) warto ustawić długi cache dla `assets/` i wersjonowanie nazw plików przy zmianach.
5. **Czcionki Barlow/Inter** nie są pobierane (brak zgody). Strona używa czcionek systemowych, więc nie ma kosztu pobierania czcionek ani przesunięć układu.
6. **Logo `mad-net-logo.png`** (98 kB, 679×167, wyświetlane w szerokości ok. 210 px) można zmniejszyć do ok. 2× rozmiaru wyświetlania. Zysk jest mały, bo logo trafia do cache po pierwszej stronie.
