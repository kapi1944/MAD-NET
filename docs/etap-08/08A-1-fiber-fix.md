# MAD-NET — etap 08A.1

## Przyczyna i poprawka

1. **Przerwy animacji.** W `ROUTING_CABLE` SVG tracił widoczność przy przecięciu prostokąta przeszkody. Nowy test wykrył 30 ukrytych próbek już przy 320 px, począwszy od przejścia nad stopką urządzenia. Konektor jest teraz widoczny od rozpoczęcia rozwijania. Jego tył pozostaje przy końcu rysowanego kabla, a przód skręca z wyprzedzeniem wyznaczonym przez dalszy przebieg trasy. Model w ruchu pozostaje w warstwie SVG przewodów z widocznym overflow. Przy przejściu do wtyku karty animowana jest pozycja, a wtyk karty jest od razu widoczny.
2. **Boczna krawędź przy 320 px.** Poprzedni tor uwzględniał głównie oś przewodu. Ruchomy model obracany po stycznej wystawał poza okno. W torze FIBER jest teraz zapas na obrys wtyku, a przy wąskich zakrętach pomaga model w skali 67% o tych samych proporcjach, płynnie wracający do pełnego rozmiaru na dojściu do adaptera. Położenie adapterów, rozmiar wtyków osadzonych i wyjście kabla dołem zostały zachowane.
3. **Wysokość kart na telefonie.** Dodatkowe miejsce wynikało z dolnego paddingu 54 px. Przy szerokości do 560 px zmniejszyłem go do 46 px. Przesunięcie pozycji podejścia do adaptera i krótszy dolny zakręt przewodu pozwalają zachować przestrzeń na wtyk i kabel.

## Zmienione pliki

- `assets/js/cennik.js` — geometria czynnej trasy FIBER i obrót modelu.
- `assets/css/sprzet-fiber.css` — pozycja przy adapterze, przejęcie widoczności i dolny odstęp na telefonie.
- `tests/fiber.browser.mjs` — pomiar widoczności w każdej zebranej klatce, zakotwiczenia, ciągłości, granic okna i przejścia do wtyku karty. Test obejmuje też dotyk i ograniczony ruch.
- `tests/home.test.mjs` — uaktualniona suma kontrolna zmienionego skryptu cennika. Porównanie pakietów, cen i pozostałych chronionych zasobów nadal obowiązuje.

## PRZED i PO

Zrzuty z lokalnego Edge przy szerokości 320, 390 i 1366 px. Nagłówek ukryto na czas wykonania zdjęć, żeby nie przesłaniał trasy. Każda para pokazuje ten sam pakiet FIBER-100M. Zmierzona wysokość sekcji terminala wynosi 126 → 118 px przy 320 i 390 px oraz 129 → 129 px przy 1366 px. [Pomiary i błędy JS z sesji zrzutów](../../test-results/etap-08a-1/porownanie-zrzutow.json).

| Szerokość | Odłączony | Rozwijanie przewodu | Połączony |
| ---: | --- | --- | --- |
| 320 px | [PRZED](../../test-results/etap-08a-1/przed/320/fiber-odlaczony.png) / [PO](../../test-results/etap-08a-1/po/320/fiber-odlaczony.png) | [PRZED](../../test-results/etap-08a-1/przed/320/fiber-animacja.png) / [PO](../../test-results/etap-08a-1/po/320/fiber-animacja.png) | [PRZED](../../test-results/etap-08a-1/przed/320/fiber-polaczony.png) / [PO](../../test-results/etap-08a-1/po/320/fiber-polaczony.png) |
| 390 px | [PRZED](../../test-results/etap-08a-1/przed/390/fiber-odlaczony.png) / [PO](../../test-results/etap-08a-1/po/390/fiber-odlaczony.png) | [PRZED](../../test-results/etap-08a-1/przed/390/fiber-animacja.png) / [PO](../../test-results/etap-08a-1/po/390/fiber-animacja.png) | [PRZED](../../test-results/etap-08a-1/przed/390/fiber-polaczony.png) / [PO](../../test-results/etap-08a-1/po/390/fiber-polaczony.png) |
| 1366 px | [PRZED](../../test-results/etap-08a-1/przed/1366/fiber-odlaczony.png) / [PO](../../test-results/etap-08a-1/po/1366/fiber-odlaczony.png) | [PRZED](../../test-results/etap-08a-1/przed/1366/fiber-animacja.png) / [PO](../../test-results/etap-08a-1/po/1366/fiber-animacja.png) | [PRZED](../../test-results/etap-08a-1/przed/1366/fiber-polaczony.png) / [PO](../../test-results/etap-08a-1/po/1366/fiber-polaczony.png) |

## Walidacja

- PRZED — [nowa asercja widoczności kończy test błędem w stanie `ROUTING_CABLE`](../../test-results/etap-08a-1/regresja-przed.log).
- PO — w uzupełniających sesjach zrzutów przy 320, 390 i 1366 px odpowiednio 40, 51 i 38 zebranych próbek ruchu bez ukrycia konektora. Kontrola poziomej granicy jest niezależna od naturalnego pionowego przewijania do pakietu.

| Polecenie | Wynik |
| --- | --- |
| `npm run verify` | PASS · 18 testów i build 9 stron |
| `npm run test:fiber` | PASS · 10 szerokości od 320 do 1920 px, sekwencja i rozłączanie, przewijanie, przełączanie technologii, dotyk i ograniczony ruch |
| `npm run test:led` | PASS · LINK/ACT dla LAN i FIBER na 320, 390 i 1440 px |
| `npm run test:porty` | PASS · 18 pomiarów urządzenia, kart, tabel i RACK |
| `npm run test:browser` | PASS · pełna regresja, w tym 286 tras V20 bez kolizji, 80 kombinacji tabel V21, formularz, HOME i 45 układów ofert |

Raport i poprawka pozostają na lokalnej gałęzi `main`. Bez push i wdrożenia.
