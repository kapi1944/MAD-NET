# Etap 09C — audyt gotowości backendu (ponowny)

Data kontroli: 2026-12-17. Zastępuje audyt z 2026-11-21, który opisywał repozytorium bez kodu 09B. Teraz kod jest w `api/`, a testy w `tests/backend*.mjs`.

**Wynik: kod gotowy do wdrożenia próbnego, produkcja zablokowana decyzjami właściciela.** Logika przyjmowania, kolejki i poczty spełnia wymagania 09A/09B i ma testy. Do uruchomienia brakuje: serwera z Node.js 24 (albo decyzji o wersji PHP), danych SMTP, skrzynki odbiorczej, decyzji o retencji i kopiach oraz polityki prywatności. Listę decyzji zawiera ostatnia sekcja.

## Zakres i metoda

- Przeczytano cały kod `api/` (7 modułów, ok. 480 wierszy), frontend wysyłki `assets/js/dostepnosc.js` (wiersze 340–395), testy backendu i dokumenty 09A/09B.
- Uruchomiono `npm run test:backend`: 24 testy, w tym prawdziwy Nodemailer przez lokalny TLS. E2E formularza (`tests/backend.browser.mjs`) działa w `npm run test:pelny`.
- Nie łączono się z żadnym prawdziwym serwerem SMTP ani hostingiem. Nie uruchamiano `npm audit`, bo wysyła lockfile do rejestru. Zależność produkcyjna to tylko `nodemailer@10.5.0`, przypięta w `api/package-lock.json`.

## Wyniki kontroli

| Obszar | Stan w kodzie | Ocena |
|---|---|---|
| Walidacja | `api/walidacja.mjs`: tylko dozwolone pola, typy, limity długości, znaki sterujące i niesparowane surogaty, telefon 7–15 cyfr, e-mail, ID pakietów sprawdzane z `assets/js/cennik.js`, współrzędne, zgoda. Ceny nie są przyjmowane. | ✅ |
| Honeypot | Pole `website` musi być pustym tekstem, inaczej 400 `invalid_honeypot` bez zapisu. Frontend wysyła puste pole. | ✅ Ochrona podstawowa; nie zastąpi CAPTCHA przy celowanym spamie. |
| Limity | 5 prób na IP i 100 łącznie w oknie 15 min. Zapis IP jako HMAC, bez surowego adresu. Nagłówek `X-Real-IP` jest przyjmowany tylko po włączeniu `MADNET_PROXY_LOKALNE` i połączeniu z 127.0.0.1. | ✅ po poprawce (niżej). |
| Idempotencja | Wymagany klucz `Idempotency-Key` (32 znaki hex). Te same dane w ciągu 24 h dają 200 z tą samą odpowiedzią, inne dane 409. Równoległe żądania i osobne procesy tworzą jedno zgłoszenie (testy). Frontend zachowuje klucz, dopóki dane się nie zmienią, więc ponowienie po zerwanym połączeniu jest bezpieczne. | ✅ |
| Zapis przed sukcesem | Odpowiedź 202 przychodzi dopiero po zatwierdzeniu transakcji SQLite (`BEGIN IMMEDIATE`, `synchronous=FULL`, WAL). Awaria zapisu daje 503 `temporarily_unavailable` bez szczegółów. | ✅ |
| Kolejka i restart | Worker (`api/serwer.mjs worker`, z harmonogramu) rezerwuje zadanie w transakcji. Stan `sending` starszy niż 2 min przechodzi w `uncertain`. Kod SMTP 4xx/5xx daje `failed`, zerwane połączenie `uncertain`. Bez automatycznego ponawiania; operator ponawia ręcznie (`retry MN_… --akceptuje-ryzyko-duplikatu`). | ✅ Świadomie bez gwarancji „dokładnie raz”. |
| „Przyjęto” a „wysłano” | API zwraca `status:"accepted"` i `confirmationStatus` (`queued`, `disabled`, `not_requested`). Frontend pisze „Odezwiemy się…” i podaje numer zgłoszenia. Słowo „wysłane” nie pada. Zdanie o podsumowaniu e-mailem pojawia się tylko przy `queued`. Błąd sieci mówi „nie udało się połączyć”, dane zostają w formularzu. | ✅ Blokada z audytu 11.2026 zamknięta. |
| Monitorowanie kolejki | Polecenie `status` zwraca liczniki stanów i (nowość) `najstarszeOczekujaceMinuty`. Worker kończy się kodem 2 i zdarzeniem `queue_requires_attention` (z wiekiem najstarszego zgłoszenia), gdy coś czeka. Wygasłe nieobsłużone zgłoszenia raportuje `expired_unhandled_requests`. | ⚠️ Kod gotowy, ale alarm (mail lub SMS do operatora przy kodzie 2) musi skonfigurować hosting. |
| Kopie SQLite | Dotąd brak. Dodano polecenie `kopia`: spójna kopia działającej bazy przez `VACUUM INTO`, tylko do nowego pliku `.sqlite` poza katalogiem publicznym, prawa 0600. Zwykłe kopiowanie pliku przy WAL jest niebezpieczne. | ⚠️ Narzędzie gotowe; harmonogram, miejsce i szyfrowanie kopii to decyzja właściciela. |
| Retencja | Treść jest kasowana po obsłudze (zostaje tylko skrót do deduplikacji na 24 h) albo po `MADNET_RETENCJA_GODZINY` (1–720). Tryb SMTP nie wystartuje bez `MADNET_RETENCJA_ZATWIERDZONA=true`. `secure_delete` i checkpoint WAL co minutę. | ✅ Liczba godzin to decyzja właściciela. |
| Sekrety | W repo jest tylko `api/.env.example` z pustymi wartościami. `.gitignore` obejmuje `.env*`, `*.sqlite*`, `*.pem`, `*.key`, `*.eml`. Przeszukanie Git: w testach tylko syntetyczne hasła i adresy `example.invalid`. Logi nie zawierają IP, treści, kontaktów ani wyjątków SMTP. `dist/` nie zawiera `api/`. | ✅ |
| Nagłówki i HTTP | `no-store`, `nosniff`, CSP `default-src 'none'`. Sprawdzane `Origin` i `Sec-Fetch-Site`. Wymagany JSON z limitem 16 KB i dekodowaniem UTF-8 w trybie ścisłym. Timeouty 10 s, maksymalnie 40 nagłówków. | ✅ |
| Konfiguracja | Domyślnie `disabled`. Tryb `smtp` wymaga HTTPS w origin, TLS (`tls`/`starttls`), `rejectUnauthorized`, TLS 1.2+, sekretu co najmniej 32 znaki i magazynu poza katalogiem publicznym (także po rozwiązaniu dowiązań). | ✅ |
| Mail HTML (4.7, 4.8) | Klient dostaje wersję tekstową i HTML: logo jako napis, przyciski „Zadzwoń 608 144 747” i „Zobacz cennik”, sekcje „Co dalej” i „Jak przygotować się do rozmowy”. Wszystkie dane z formularza przechodzą przez ucieczkę HTML (test z `<img onerror>`). Bez imienia i komentarza klienta. Nodemailer ma wyłączony dostęp do plików i URL. Mail do firmy jest tekstowy. | ✅ Stopka podaje `biuro@mad-net.pl`; adres zapytań (F5) jest wciąż do potwierdzenia. |
| Katalog pakietów | `odczytajKatalog()` wymaga dokładnie 5 pakietów AIR, 5 LAN i 3 FIBER. | ℹ️ Celowa blokada: po wdrożeniu nowej oferty (F13, 4 pakiety w technologii) trzeba ją zmienić razem z cennikiem, inaczej API nie wystartuje. |

## Poprawki w tym audycie

1. **Wyczerpanie limitu globalnego przez jeden adres.** Wcześniej każda próba, także od IP już zablokowanego, zwiększała licznik globalny. Jeden skrypt mógł w kilka sekund zużyć 100 prób i na 15 minut zablokować formularz wszystkim klientom. Teraz próba ponad limit IP niczego nie zużywa. Test: `backend: próby ponad limit jednego IP nie wyczerpują limitu globalnego`.
2. **Monitorowanie:** `status` i zdarzenie `queue_requires_attention` podają wiek najstarszego oczekującego zgłoszenia w minutach, więc alarm może reagować na czas, a nie tylko na liczbę.
3. **Kopie:** polecenie `node --env-file=… api/serwer.mjs kopia /ścieżka/poza-public/zapytania-RRRR-MM-DD.sqlite`. Test sprawdza zawartość kopii i odrzucenie złych celów (istniejący plik, ścieżka względna, katalog publiczny, inne rozszerzenie).

## Co jest potrzebne do uruchomienia

Wymagania techniczne, niezależne od dostawcy:

- **Node.js 24.17 lub nowszy** z wbudowanym `node:sqlite`. Starszy Node nie uruchomi magazynu.
- **Stały proces** API na prywatnym porcie i **harmonogram** (np. cron co minutę) dla `worker`, plus nadzór z restartem po awarii lub restarcie serwera.
- **Lokalny, trwały dysk** dla bazy, poza katalogiem publicznym. Nie NFS/SMB, bo WAL wymaga lokalnych blokad.
- **Proxy HTTPS** przekazujące dokładnie `POST /api/zapytanie.php` do Node, z ustawionym `X-Real-IP` (i `MADNET_PROXY_LOKALNE=true`).
- **Wychodzące połączenie SMTP** (465/TLS albo 587/STARTTLS) do skrzynki firmowej.
- **Jedna domena** w `MADNET_ORIGIN`, dokładnie taka, z której ładuje się formularz. Przy `mad-net.pl` i `www.mad-net.pl` jeden adres musi przekierowywać na drugi, inaczej część zapytań dostanie 403. Build używa dziś `https://mad-net.pl` jako adresu kanonicznego.
- Z repozytorium na serwer trafiają: `api/` z zależnościami z `api/package-lock.json` oraz `assets/js/cennik.js` i `assets/js/zasieg.js` (backend czyta z nich listę pakietów i zasięg). Wszystko leży obok `api/`, poza katalogiem publicznym. Publiczny jest tylko `dist/`.

**SeoHost (F15):** domena i poczta już tam są. Nie wiadomo, czy plan SeoHost daje Node.js 24 z procesem w tle, cron i SSH (F19). Możliwe warianty:

| Wariant | Kiedy | Co trzeba zrobić |
|---|---|---|
| A. SeoHost z Node.js 24 | Panel ma aplikacje Node w odpowiedniej wersji, cron i trwały katalog poza `public_html` | Wgrać `api/` i dwa pliki z `assets/js/`, ustawić zmienne środowiska w panelu, przekierować `/api/zapytanie.php`, dodać cron workera i cron kopii. SMTP: skrzynka na SeoHost. |
| B. SeoHost tylko PHP | Brak Node albo za stara wersja | Przepisać API na PHP z tym samym kontraktem (09A) i przenieść testy. Osobny etap, nie zaczęty. |
| C. Osobny mały serwer (VPS) z Node | SeoHost nie spełnia warunków, a PHP nie jest pożądane | Strona zostaje na SeoHost lub Pages. API na VPS pod subdomeną (np. `api.mad-net.pl`). Wymaga zmiany adresu w formularzu i nagłówków CORS, a SMTP dalej przez skrzynkę SeoHost. |

GitHub Pages nie uruchomi backendu. Tam formularz pokazuje komunikat „Wysyłka przez formularz nie jest jeszcze dostępna. Zadzwoń…”, co sprawdza test.

## Do decyzji właściciela

1. **Hosting API (F19):** czy plan SeoHost ma Node.js 24, proces w tle, cron i SSH? Od tego zależy wybór wariantu A, B lub C.
2. **Skrzynka odbiorcza i nadawca (F5):** `zapytania@mad-net.pl` czy `biuro@mad-net.pl`? Potrzebne dane SMTP (host, port, login, hasło) do pliku `.env` na serwerze. Hasło nigdy nie trafia do Git ani do rozmowy.
3. **Potwierdzenia dla klientów:** włączyć (`MADNET_POTWIERDZENIA=true`)? Ryzyko: ktoś może wpisać cudzy adres i wywołać wiadomość do obcej osoby. Limity to ograniczają, ale nie eliminują.
4. **Retencja:** ile godzin (1–720) przechowywać nieobsłużone zgłoszenie, zanim zostanie skasowane?
5. **Kopie bazy:** czy robić kopie (przy krótkiej retencji mogą być zbędne), jak często, gdzie i jak długo je trzymać. Kopia wydłuża przechowywanie danych osobowych i musi być opisana w polityce prywatności.
6. **Alarm:** kto i jak dostaje sygnał, że kolejka czeka (kod 2 workera, `najstarszeOczekujaceMinuty` powyżej np. 60).
7. **Polityka prywatności:** treść z prawnikiem (cel, zakres danych, odbiorcy: hosting, poczta, mapa OSM i geokodowanie Nominatim, okresy, prawa). Bez niej formularz nie powinien przyjmować danych na produkcji.
8. **Domena kanoniczna:** `mad-net.pl` czy `www.mad-net.pl`, z przekierowaniem drugiej.
9. **Nowa oferta (F13):** przy zmianie liczby pakietów trzeba też zmienić kontrolę katalogu w `api/walidacja.mjs`.

Warunkowy plan wdrożenia: [09C-plan-wdrozenia.md](09C-plan-wdrozenia.md) (stan z 2026-11-21, przed kodem 09B; wymagania z §2 pozostają aktualne). Architektura: [09B-backend.md](09B-backend.md). Kontrakt: [09A-kontrakt-api.md](09A-kontrakt-api.md).
