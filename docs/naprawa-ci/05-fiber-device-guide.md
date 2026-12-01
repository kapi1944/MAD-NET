# CI hotfix — pomiar kolizji konektora FIBER

## Baza i dowody

Praca na czystym main, HEAD i lokalny origin/main: `31e806053ed855fbc78b34d01ad0c11fc6bb970a`. Odczyt `git ls-remote origin refs/heads/main` potwierdził ten sam zdalny commit. Historia zabezpieczona i zweryfikowana w ignorowanym `test-results/ci-fiber/przed-hotfix.bundle`. Bez gałęzi, przepisywania historii i push.

Przeanalizowano [workflow 45040491762](https://github.com/kapi1944/MAD-NET/actions/runs/45040491762), log zadania static-checks `137263611984` oraz pobrany artefakt `14761956194` (mad-net-v20-przegladarka, SHA-256 ZIP `845f1f1c0a61251499bae570839ef33906d52e5449277e689e1b4ce7ac19bd96`). Lokalne pliki: `test-results/ci-fiber/artefakt/`, skrót logu `log-ci.txt` i `diag.json`.

Runner: Ubuntu 26.04.1, Node 24.22.3, Chromium 156.0.8078.4. 37 testów strukturalnych/backendu oraz trzy przebiegi ofert przeszły. Pełna regresja zatrzymała się na pierwszej szerokości FIBER: 320 px, FIBER-50M, ROUTING_CABLE, postęp 0.395686. Konektor widoczny, brak overflow, błąd synchronizacji 0; zgłoszony wyłącznie device-guide. Artefakt zawiera pomiar tej klatki. Sam przewód i geometria połączenia przeszły.

## Przyczyna

Detektor konektora używał całego `getBoundingClientRect()` instrukcji, obejmującego pusty obszar z boku i pod wyśrodkowanym tekstem. Na telefonie instrukcja FIBER rezerwuje min-height 2.6em, również dla krótszego tekstu. Tymczasem detektor przewodu już mierzył rzeczywiste prostokąty wierszy przez `Range.getClientRects()`. Zależne od fontu wymiary bloku powodowały fałszywe trafienie w pusty narożnik, mimo braku kolizji z tekstem.

Odtworzono ten rodzaj błędu na 320 px przy szerokiej instrukcji z czcionką zastępczą. Przykładowa próbka lokalna przy postępie 0.395: obrys konektora x=7.618…26.159, y=333.765…369.511; blok instrukcji x=25…295, y=308.578…334.578. Prostokąty nachodzą na siebie. Najbliższy wiersz tekstu zaczyna się przy x=39.031, a drugi przy x=146.25: konektor nie dotyka żadnego z nich. To fałszywy wynik pomiaru tekstu, nie przyczyna do zmiany trasowania.

Środowisko odtworzenia: Windows, Node 24.17.0, Chrome/Chromium 157. Nie ma lokalnego Linuxa/WSL/Dockera; nie deklarujemy wykonania poprawki na Linuxie ani zielonego workflow po poprawce. Użyto możliwie zbliżonego silnika Chromium i kontrolowanych wymiarów/fontu zamiast instalowania globalnego środowiska. Regresja 320 px rezerwuje blok 26 px wysokości, aby przypadek nie zależał wyłącznie od wysokości fontu systemowego.

## Minimalna poprawka i rygor

- `tests/fiber.browser.mjs`: prostokąty całych bloków instrukcji i stopki zastąpiono kompletem prostokątów ich tekstu, zgodnie z dotychczasowym pomiarem kabla. Dodano do kontroli również tekst device-hint.
- Wszystkie asercje pozostały, w tym zerowa liczba kolizji, widoczność konektora, synchroniczność, brak skoków i overflow. Nie zmieniono tolerancji. Karty, ceny, CTA i etykiety kart nadal są pełnymi przeszkodami.
- `tests/fiber-kolizje.browser.mjs`: trzy pakiety FIBER × dziesięć szerokości 320–1920 × 1001 pozycji. Wymagany widoczny konektor, niepuste wiersze i zero kolizji z tekstem. Test musi odtworzyć dawną fałszywą kolizję na 320 px. Próba dodatnia umieszcza widoczny tekst pod konektorem i wymaga jego wykrycia.
- `package.json`: nowa regresja dołączona do test:fiber i pełnego test:browser.

Bez zmian kodu aplikacji, trasowania, animacji, HOME, usług, cen i formularza. Nie ukrywano konektora ani nie zmniejszano jego modelu.

## Walidacja

| Kontrola | Wynik |
| --- | --- |
| npm run verify | PASS — 37 testów i build 9 stron. |
| npm run test:browser | PASS — cały zestaw wraz z nową regresją. |
| Gęsta regresja w test:browser | PASS — 30 tras × 1001 pozycji, zero kolizji tekstu i niewidocznych konektorów, cztery fałszywe trafienia starego pomiaru na 320/FIBER-50M, dodatnia próba rzeczywistej kolizji wykryta. |
| Wszystkie pakiety V20 | PASS — 13 pakietów × 22 szerokości 320–1920, 286 tras. |
| npm run test:integracja | PASS — 63 układy dziewięciu stron. |
| npm run test:backend | PASS — 19 testów, kontrolowany lokalny SMTP/TLS. |
| npm run test:backend:e2e | PASS — pięć szerokości i siedem przechwyconych wiadomości, bez prawdziwej poczty. |
| dist i zakres zmian | PASS — brak kodu backendu, konfiguracji, bazy, wiadomości i wzorców sekretów; pliki aplikacji i backendu bez zmian względem 31e8060. |

Końcowe zestawy wykonano sekwencyjnie. Nie zmieniano fontów ani stylów w produktowych plikach; szeroki blok jest wyłącznie kontrolowaną próbką testową. Nowa regresja również uruchamia połączenia bez wyłączania animacji.

Pierwsze verify uruchomione z lokalnym względnym NODE_OPTIONS modułu offline nie znalazło go w tymczasowym katalogu testu builda. Skorygowano wyłącznie uruchomienie: moduł offline jest włączany tylko w zestawach przeglądarkowych. Powtórzone verify przeszło bez zmiany asercji. Mapy i Nominatim w testach mają kontrolowane odpowiedzi; brak rzeczywistych wiadomości SMTP.

Logi: `test-results/ci-fiber/verify.log`, `test-browser.log`, `test-integracja.log`, `test-backend.log`, `test-backend-e2e.log`; gęste pomiary: `gesty-pomiar.json`. Pełny V20 sprawdza wszystkie 13 pakietów w 22 szerokościach (286 tras), a nowa regresja dokładnie próbuje wszystkie pozycje trzech konektorów FIBER.

## Gotowość CI

Po pozytywnej walidacji jeden commit naprawczy na main, bez push. Zmieniono cztery pliki: tests/fiber.browser.mjs, tests/fiber-kolizje.browser.mjs, package.json i ten raport. Ponowna weryfikacja Ubuntu/Chromium w GitHub Actions wymaga dopiero autoryzowanego wysłania poprawki; nie przedstawiamy lokalnego PASS jako wyniku nowego workflow. Etapu 09C nie rozpoczęto.

## Aktualizacja po scaleniu z origin/main

Przy scaleniu z nowym systemem testów (`scripts/testy.mjs`) regresję `fiber-kolizje` dołączono do obszaru FIBER (`npm run test:obszar -- FIBER`), grupy `geometria` w CI i `npm run test:pelny`, zamiast do usuniętej długiej listy `test:browser`. W `tests/fiber.browser.mjs` zachowano nowszy algorytm rzutowania obróconego wtyku. Dołączono do niego wiersze tekstu `.device-hint` jako przeszkody wtyku. `.device-foot span` nie jest już przeszkodą, bo przewód FIBER celowo schodzi przez stopkę urządzenia (commit 1cc5127).
