# Etap 09C — audyt gotowości produkcyjnej

Data kontroli: 2026-11-21. **Wynik: BLOKADA PRODUKCJI — brak kodu etapu 09B w dostarczonym repozytorium.** Przygotowano ankietę i warunkowy plan, ale nie wykonano pełnego audytu backendu ani jego testów. Nie jest to pozytywna walidacja Node + SQLite + Nodemailer.

## Rzeczywisty stan Git i zakres

- Katalog: `C:\GitHub\Projects\MAD-NET`; gałąź `main`; początkowo czyste drzewo.
- HEAD i `origin/main`: `a503b1bd2f74ed5e2ef9f642cc26e9b3f8721fe5`. Bezpośredni odczyt `git ls-remote origin refs/heads/main` potwierdził tę samą wersję zdalną.
- `git cat-file -t 31e8060` i `git cat-file -t 761e524`: brak obiektów. Sprawdzono listę gałęzi, worktree i reflog; nie odnaleziono etapu 09B. `git fsck --full --no-reflogs --unreachable` nie wykazał nieosiągalnych commitów pozwalających go odzyskać.
- Brak `docs/etap-09/09A-formularz.md`, `09A-kontrakt-api.md`, `09B-backend.md`, `09B-decyzje-wlasciciela.md`. W `api/` tylko `README.md`, stwierdzające brak backendu. Brak Nodemailer w `package.json` i skryptów/testów backendu.
- Przeczytano `AGENTS.md`, README, plan rozwoju, decyzje i architekturę; sprawdzono dostępny frontend formularza, serwer podglądu, build i testy. Nie uzyskano dostępu do firmowego panelu hostingu ani poczty.
- Nie tworzono gałęzi, nie zmieniano historii, nie pobierano obcej implementacji i nie wykonywano push. Ankieta i dokumentacja nie trafiają do `dist/`, którego allowlista pozostała bez zmian.

Zgłoszono użytkownikowi brak właściwej kopii i poproszono o jej ścieżkę. Nie zastąpiono audytu implementacji opinią o samej architekturze. Zarządzanego skanu bezpieczeństwa brakującego backendu nie uruchamiano: nie ma źródeł do związania z jego zakresem.

## Aktualny stan bezpieczeństwa

| Kontrola | Dowód w sprawdzonej kopii | Ocena |
|---|---|---|
| Walidacja danych | `assets/js/dostepnosc.js:192` i dalej: wybór technologii, adres/punkt, kontakt, zgoda w przeglądarce | Tylko UX; walidacja serwerowa niezweryfikowana |
| Honeypot | `assets/js/dostepnosc.js:187`: `website: ''`, bez odczytu pułapki z pola | Nie można uznać za działającą ochronę antyspamową; brak źródeł 09A/09B |
| Rate limiting | Brak serwera API | Niezweryfikowany |
| Idempotencja | Brak klucza przy obecnym POST, brak serwera/bazy | Niezweryfikowana; brak dowodu bezpiecznego ponawiania |
| SQLite i zapytania | Brak implementacji, schematu i pliku konfiguracji | Niezweryfikowane: transakcje, prawa plików, SQL, blokady, trwałość |
| Dostęp do magazynu | Brak magazynu zgłoszeń | Niezweryfikowany |
| Konfiguracja | `.gitignore` wyklucza `.env`, `api/config.php` i klucze; build publikuje tylko 9 HTML i `assets/`; serwer podglądu blokuje `/api` i ukryte ścieżki | Lokalne zabezpieczenia sprawdzone; `.gitignore` nie zabezpiecza plików już śledzonych ani rzeczywistego hostingu |
| Błędy i awarie SMTP | Brak transportu SMTP | Niezweryfikowane |
| Kolejka i restart | Brak kodu workera, tabel i testów | Niezweryfikowane; brak gwarancji zachowania przyjętych zgłoszeń |
| Fałszywy sukces UI | `assets/js/dostepnosc.js:238`: sprawdzenie HTTP i odpowiedzi JSON | Błędy HTTP/JSON/sieci przetestowane; potwierdzono też wadę kontroli typów i poprawiono ją lokalnie |

Ograniczony przegląd nie jest potwierdzeniem braku podatności całego repozytorium. Nie zbadano działającego serwera firmy, aktualności jego pakietów ani konfiguracji operatora poczty. Nie skanowano infrastruktury zewnętrznej.

### Potwierdzony problem i lokalna poprawka

W obecnym frontendzie warunek `!answer.ok` uznawał tekst `"false"` i liczbę `1` za sukces. Odtworzono to odpowiedzią HTTP 200 z `{"ok":"false"}`: panel podziękowania pojawiał się mimo braku logicznego potwierdzenia. Analogicznie tekst `"false"` w `confirmationSent` mógł wywołać komunikat o wysłanym potwierdzeniu.

Poprawka ogranicza sukces do `answer?.ok === true`, a informację o wysłaniu potwierdzenia do `answer.confirmationSent === true`. Nie zmienia pól żądania ani wyglądu formularza. Testy obejmują oba przypadki i prawidłowe wartości logiczne. Nie jest to zmiana kontraktu kolejki ani dowód dostarczenia wiadomości.

### Przyjęcie zgłoszenia a nieudana wysyłka

Nie można potwierdzić, że zgłoszenie przeżywa awarię SMTP i restart: brakuje bazy oraz kodu kolejki. Produkcję blokuje brak dowodu następujących własności:

1. Zgłoszenie i zadanie są zapisane atomowo przed odpowiedzią sukcesu.
2. Brak SMTP, błąd uwierzytelnienia, timeout i wyczerpane próby nie usuwają zgłoszenia. Zaległość jest widoczna operatorowi.
3. Porzucone zadanie „w trakcie” jest odzyskiwane po restarcie bez kolizji z aktywną pracą.
4. Powtórzenie po utracie odpowiedzi i równoległe żądania nie tworzą dodatkowych zgłoszeń dla tego samego klucza.
5. SMTP przyjęło wiadomość, ale status nie został zapisany: zgłoszenie zostaje, wynik jest niepewny, możliwy duplikat jest kontrolowany. Nie obiecywać dostarczenia dokładnie raz.

Obecne teksty „Zapytanie dotarło do operatora” / „zostało wysłane” nie odróżniają trwałego przyjęcia do kolejki od wysyłki SMTP. Tekst błędu sieci „Nie wysłano” również nie rozstrzyga, czy serwer wcześniej zapisał dane. Przed integracją z 09B trzeba sprawdzić kontrakt i uzgodnić te komunikaty; w 09C nie wymyślano brakujących statusów API. Ścisła kontrola wartości logicznych usuwa konkretny fałszywy sukces, ale **nie zamyka tej blokady**.

## Hosting i wymagania

Szczegółowe porównanie wariantów A/B/C oraz wymagania: [plan wdrożenia](09C-plan-wdrozenia.md). Podstawowy wariant zakłada Node 24, trwały dysk lokalny dla SQLite, wykonawcę kolejki, proxy HTTPS, firmowy SMTP, chronione sekrety, kopie oraz nadzór z restartem i alarmami. Zestaw nie wymaga z definicji Redis ani osobnej usługi bazodanowej. Faktyczne zależności sprawdzimy po otrzymaniu kodu.

- A: obecny hosting Node — pierwszy do sprawdzenia, pod warunkiem trwałości dysku, obsługi workera i SMTP.
- B: tylko PHP — obecny Node nie zadziała; nie przepisano API na PHP i nie wybrano nowego hostingu.
- C: oddzielny backend — zgodny kierunek po potwierdzeniu zasobów firmy, wymaga proxy lub jawnego adresu API i właściwego CORS.

GitHub Pages to hosting statyczny ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)); nie uruchomi kolejki. `mad-net.pl` na Pages nie daje automatycznie routingu `/api`. Trasa `/api/zapytanie.php` może być trasą Node i nie musi oznaczać pliku PHP. Nie sprawdzono bieżącego hostingu domeny w panelu firmy i nie zmieniono DNS.

## Testy i ich granice

Środowisko: Windows, Node.js `v24.16.0`, Microsoft Edge uruchomiony przez istniejący Playwright Core. Bez prawdziwych wiadomości i bez kontaktu z rzeczywistym SMTP. Dane testowe syntetyczne, adres `example.invalid`.

| Scenariusz wymagany w zadaniu | Wynik faktyczny | Warunek do sprawdzenia po dostarczeniu 09B |
|---|---|---|
| Brak SMTP | NIEWYKONANY — brak backendu | Brak konfiguracji blokuje wysyłkę, zachowuje istniejące zadania; tryb przyjęć jawny; alarm |
| Awaria SMTP | NIEWYKONANY — brak backendu | Atrapa: błąd połączenia, 4xx, 5xx, timeout; zgłoszenie pozostaje i retry jest kontrolowane |
| Brak miejsca na dysku | NIEWYKONANY — brak backendu | Izolowana baza: rzeczywisty SQLITE_FULL / fault injection w warstwie zapisu; brak `ok: true`, brak częściowej transakcji, starsze dane zachowane |
| Restart serwera | NIEWYKONANY — brak backendu | Osobny proces zabity po COMMIT i w trakcie zadania; po ponownym otwarciu wszystkie zgłoszenia zachowane, zadania odzyskane |
| Utrata połączenia | Frontend: PASS — zerwane żądanie nie pokazuje sukcesu, pola pozostają | Backend: zerwanie po COMMIT, ponowienie z tym samym kluczem daje ten sam identyfikator |
| Powtórzenie żądania | NIEWYKONANY dla backendu | Ten sam klucz i treść: jeden zapis; inna treść z tym kluczem: konflikt; również po restarcie |
| Jednoczesne zgłoszenia | NIEWYKONANY — brak backendu | Równoległe różne i takie same klucze; kontrola liczby rekordów, kolejki i błędów blokad |
| Niepoprawne dane | Frontend: błędne odpowiedzi API nie dają sukcesu; walidacja serwerowa NIEWYKONANA | Zły JSON/typy/rozmiar, kontakt, zgoda, pakiety, honeypot, nagłówki SMTP; żadnych zapisów odrzuconych danych |
| Stan kolejki po błędzie zapisu statusu SMTP | NIEWYKONANY — brak backendu | Zachowane zgłoszenie, stan niepewny i alarm; brak cichego usunięcia |

Wyniki uruchomionych kontroli:

- `npm run verify`: **PASS, 18/18 testów**, build dziewięciu stron. Statyczne `dist/` nie zawiera ankiety ani plików API.
- `node tests/integracja.browser.mjs`: **PASS, 9 stron × 7 szerokości = 63 układy**, bez błędów JS, konsoli i zasobów. HOME, oferty, RACK, FIBER oraz ceny nie były modyfikowane.
- `node tests/ankieta-hosting.browser.mjs`: **PASS**. Ankieta otwierana bezpośrednio jako `file://`, offline; szerokości 320/390/768/1024/1440, brak poziomego overflow, obsługa klawiatury i dotyku, przewijanie telefonu. Zapis/odtworzenie/usunięcie danych lokalnych, eksport/import JSON, odrzucenie błędnego i zbyt dużego importu bez zmiany odpowiedzi, tekst HTML pozostaje tekstem, kopiowanie i fallback przy odmowie schowka. JSON działa także przy niedostępnym localStorage. Brak żądań HTTP ankiety i błędów JS.
- Ten sam test: formularz klienta — HTML 404, JSON 503, błędny JSON, `ok: false`, brak `ok`, tekstowe `ok`, liczbowe `ok`, `null`, zerwane połączenie. Brak sukcesu, dane zachowane, ponowne użycie przycisku możliwe. Dodatkowo kontrola logicznego `confirmationSent` przy prawidłowym `ok: true`.
- Oczekiwane komunikaty konsoli o odrzuconych żądaniach sieciowych odróżniono od błędów wykonania JS. Nie ma nieoczekiwanych błędów skryptów. Zrzuty 390 i 1440 obejrzano wizualnie.
- Artefakty lokalne: `test-results/etap-09c/wyniki.json` i `ankieta-{szerokość}.png` (ignorowane przez Git). Brak testów backendu w tej kopii; nie zaliczono ich na podstawie atrap frontendu.

## Ankieta dla właściciela

[09C-ankieta-hosting.html](09C-ankieta-hosting.html) jest jednym samodzielnym plikiem, bez bibliotek, fontów i obrazów z sieci. Otwiera się dwuklikiem w przeglądarce. Polska, responsywna stylistyka wykorzystuje kolory LAN/FIBER/AIR. Pytania nie wymagają wiedzy administracyjnej; dostępne są „Tak”, „Nie”, „Nie wiem”, „Do ustalenia”.

Zapis jest dobrowolny w lokalnej przeglądarce; eksportowany JSON lub skopiowany tekst właściciel przekazuje sam. Przeniesienie samego pustego HTML nie przenosi odpowiedzi. Import umożliwia kontynuowanie na innym urządzeniu. CSP zabrania połączeń sieciowych i wysyłania formularza; odpowiedzi nie są wstawiane jako HTML. Inline JS/CSS służy samodzielności tego lokalnego dokumentu, nie stanowi szablonu polityki CSP serwera produkcyjnego.

Nie wpisywać haseł, tokenów, kluczy SMTP ani danych klientów. Plik odpowiedzi może zawierać służbowe kontakty, dlatego nie należy dodawać go do repozytorium. Zachowanie zapisu dla plików lokalnych zależy od przeglądarki, profilu i ścieżki — przenośną kopią jest JSON. Czyszczenie danych przeglądarki usuwa lokalny zapis.

## Blokady i następne działania

1. **Dostarczyć właściwe źródła 09A/09B** wraz z historią, dokumentami i testami. Ustalić, skąd pochodziły wskazane commity; zachować dotychczasową historię main.
2. Odebrać ankietę od właściciela i techniczne potwierdzenie możliwości aktualnego hostingu od administratora.
3. Przeprowadzić właściwy audyt backendu i testy awaryjne, szczególnie granice COMMIT/odpowiedź HTTP/SMTP oraz odzyskanie zadań po restarcie. Poprawiać wyłącznie odtworzone błędy.
4. Dopasować routing, ochronę żądań i komunikaty UI do rzeczywistego kontraktu przyjęcia i kolejki. Dopiero potem zatwierdzić wariant hostingu.
5. Przećwiczyć kopie, rollback i alarmy w izolowanym środowisku. Uzgodnić politykę prywatności, retencję i role dostępu.
6. Osobnym poleceniem zatwierdzić testowe, a następnie produkcyjne uruchomienie. Ten etap kończy się na dokumentach i lokalnej walidacji dostępnego zakresu.

| Obszar | Wynik |
|---|---|
| Git | main; punkt wejścia a503b1b; brak wskazanych commitów 09A/09B; historia zachowana |
| Backend | Brak implementacji w dostarczonej kopii; audyt zablokowany |
| Bezpieczeństwo | Ograniczony przegląd dostępnego kodu i lokalna korekta typów odpowiedzi; backend nieoceniony |
| Hosting | Porównano A/B/C; infrastruktura firmy niepotwierdzona, nic nie zamówiono |
| SMTP | Nieskonfigurowany, brak rzeczywistych wysyłek |
| Formularz dla właściciela | Gotowy i sprawdzony offline |
| Testy | verify i test przeglądarkowy 09C; testy backendu niewykonane z braku źródeł |
| Commit | Jeden lokalny commit tego etapu po walidacji dostępnego zakresu; identyfikator w historii Git |
| Push | NIEWYKONANY |
| Gotowość produkcyjna | NIE — brak źródeł, testów backendu i decyzji infrastrukturalnych |

## Co dokładnie ustalić z właścicielem MAD-NET

- Nazwę firmy/pakietu hostingu, opiekuna strony i kontakt do administratora; czy jest własny serwer.
- Osobę odpowiedzialną za domenę, HTTPS i pocztę; rolę GitHub Pages (podgląd czy docelowa strona).
- Adres odbiorczy lub listę odbiorców, firmowy adres nadawczy oraz czy klient ma dostawać potwierdzenie.
- Osobę/zespół odpowiadający klientom i osobę reagującą na awarie lub zaległe zgłoszenia.
- Odpowiedzialnego za przechowywanie danych, aktualną politykę prywatności i jej treść/lokalizację.
- Osobę zatwierdzającą dostęp do zgłoszeń, czas przechowywania i usuwania danych/kopii oraz oczekiwany czas odtworzenia i dopuszczalną utratę danych.
- Ewentualny budżet dopiero, gdy administrator wykaże, że obecna infrastruktura nie wystarcza. Żadnych haseł ani kluczy w ankiecie.
