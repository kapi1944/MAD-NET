# Etap 09B — backend zapytań

## Stan i Git

**Działający wariant lokalny; wdrożenie produkcyjne oczekuje na informacje o hostingu, poczcie i zasadach danych.** Nie uruchomiono prawdziwej wysyłki, nie wdrożono zmian na domenie firmy i nie wykonano push.

Baza: `761e52484fbcce346bdbb67f4a4cc63577bdb196`, czysty main; lokalny origin/main = `a503b1bd2f74ed5e2ef9f642cc26e9b3f8721fe5`, jedna zmiana przed referencją zdalną. Nie pobierano stanu GitHub. Potwierdzono commit 09A i istniejące kopie. Stary bundle obejmował a503b1b; przed zmianami utworzono i zweryfikowano pełny `../MAD-NET-przed-09B-761e524.bundle`. Zachowano historię, bez nowych gałęzi i jej przepisywania.

Przeczytano AGENTS, README, plan, architekturę, decyzje, raport i kontrakt 09A, api/README i rzeczywisty skrypt formularza. Dokumenty wskazują biuro@mad-net.pl z prototypu, lecz nie potwierdzają hostingu, PHP, własnych procesów, SMTP, logów ani konfiguracji prywatnej. Użytkownik musi ustalić hosting z tatą. Nie uznano Pages za docelowy serwer API.

## Architektura i pliki

Lokalnie brak PHP, Composera i zainstalowanego WSL. Dostępny Node.js 24.17.0 zawiera SQLite 3.53.0. Wybrano testowalny lokalnie wariant Node + wbudowany SQLite, bez frameworka i serwera bazy. Nie jest to wybór infrastruktury produkcyjnej. Jeśli hosting obsługuje tylko PHP, należy zaimplementować ten kontrakt i przypadki testowe w PHP ze sprawdzoną biblioteką SMTP. Samego kodu Node nie uruchomi wgranie go na hosting PHP.

Adres pozostaje `POST /api/zapytanie.php` — trasa HTTP Node, nie plik PHP. Kontrakt nie zmienia się: `{ok:true,status:"accepted",requestId}`. Polecenie 09B wspomina pole accepted; rzeczywisty kontrakt 09A i frontend wymagają **wartości pola status**, którą zachowano. Dodatkowe confirmationStatus opisuje wyłącznie początkowy stan potwierdzenia.

Przepływ: formularz → kontrola HTTP → walidacja → odtworzenie ponowienia → limity → transakcja SQLite → 202 → oddzielny worker → transport. Awaria poczty po zapisie nie cofa przyjęcia. Awaria zapisu daje 503, nigdy sukces.

| Plik | Odpowiedzialność |
| --- | --- |
| api/walidacja.mjs | Schemat, typy, długości, kontakt, adres/punkt, zgoda i honeypot. Odczyt ID z istniejącego PLAN_DATA, bez cen. |
| api/konfiguracja.mjs | Jawne tryby i bezpieczniki, magazyn poza katalogiem publicznym. |
| api/magazyn.mjs | SQLite, atomowość, limity, idempotencja, kolejka, usuwanie danych. |
| api/aplikacja.mjs | HTTP i odpowiedzi kontraktu 09A. |
| api/poczta.mjs | Wiadomości UTF-8 i adapter Nodemailer. |
| api/serwer.mjs | API i CLI worker/status/cleanup/retry; lokalny podgląd dist tylko w trybie testowym. |
| api/.env.example, api/package*.json | Przykład bez sekretów i przypięta zależność backendu. |
| tests/backend*.mjs | Walidacja, HTTP, równoległe procesy, SMTP/TLS, E2E formularza. |

Nodemailer **10.5.0**, **MIT-0**, oficjalne źródło nodemailer/nodemailer. Sprawdzono [wydanie](https://github.com/nodemailer/nodemailer/releases/tag/v10.5.0), [licencję](https://github.com/nodemailer/nodemailer/blob/v10.5.0/LICENSE), [opcje SMTP](https://nodemailer.com/smtp), metadane npm i zainstalowany pakiet. Wersja/integralność są w api/package-lock.json. Pierwszą instalację odrzucił automatyczny przegląd z powodu zakazu internetu. Po wyraźnej zgodzie użytkownika na pobranie biblioteki wykonano lokalną instalację bez skryptów. Nie dodano własnego klienta SMTP ani płatnej usługi.

## Przyjęcie, kolejka i stany

- SQLite: BEGIN IMMEDIATE, unikalny klucz, WAL i synchronous=FULL. Dopiero COMMIT pozwala na 202. Błąd dysku/bazy lub pełna kolejka → 503. Wymagany lokalny trwały dysk, bez NFS i nietrwałego filesystemu kontenera.
- Rekord: losowy ID, czas UTC, wersja prośby o kontakt 09A, treść, stany i zapisana odpowiedź. Ceny nie są przyjmowane; katalog 13 ID pochodzi z PLAN_DATA.
- Klucz idempotencji: 32 małe znaki hex. Magazyn zawiera HMAC klucza i kanonicznych danych. Ten sam klucz/dane → 200 z zapisanym wynikiem, inne dane → 409. Odrzucenia nie rezerwują klucza. Ponowienie przyjętego zgłoszenia działa ponad limit nowych prób. Rejestr deduplikacji: 24 h; nadal nieobsłużony rekord nie jest zastępowany starym kluczem po tym czasie.
- Worker atomowo rezerwuje zadanie. Dwa workery nie pobierają tej samej wiadomości. Firma otrzymuje zapytanie pierwsza; opcjonalne potwierdzenie klienta jest osobnym krokiem po akceptacji wiadomości firmowej przez transport.
- Stan smtp_accepted oznacza akceptację przez transport (w testach kontrolowanych — przechwycenie), nie doręczenie. Nie ma publicznego odczytu zgłoszeń.
- Jednoznaczna odmowa SMTP 4xx/5xx → failed; błąd połączenia/timeout → uncertain. Zachowana treść i techniczne zdarzenie z ID. Wpis sending starszy niż 120 s po awarii procesu również przechodzi w uncertain. Bez automatycznej ponownej wysyłki niejednoznacznej próby. Worker sygnalizuje problem kodem 2; administrator musi reagować.
- Administrator sprawdza log SMTP i dopiero jawnie ponawia zadanie. SMTP nie zapewnia wspólnej transakcji z bazą; exactly-once na granicy SMTP jest niemożliwe do zagwarantowania. Stały Message-ID pomaga w diagnostyce, ale nie gwarantuje deduplikacji u odbiorcy.
- Odpowiedź przyjęcia: confirmationStatus disabled/not_requested/queued. Jest niezmiennym wynikiem przyjęcia, nie raportem doręczenia. Faktyczna akceptacja/awaria potwierdzenia jest osobnym stanem magazynu.

## Walidacja i zabezpieczenia

Walidacja niezależna od JS: dokładne pola, bez nieznanych/cenowych, typy, długości z 09A w UTF-16 bez obcinania, 13 ID przypisanych do technologii, brak duplikatów, 1–3 technologie, trzy okresy. Telefon lub e-mail wymagany; imię opcjonalne. Miejscowość i numer albo poprawny punkt; zgodność mapSource i współrzędnych. Backend nie geokoduje i nie zależy od mapy.

Komentarz jest tekstem z dozwolonymi nowymi liniami i tabulatorami. Pozostałe pola odrzucają znaki sterujące, w tym CR/LF w kontaktach i imieniu. E-mail: ograniczony format ASCII bez list, display-name, komentarzy i znaków sterujących, bez SMTPUTF8; walidacja nie potwierdza własności skrzynki. Sam telefon wystarcza, bez potwierdzenia pocztowego klienta.

HTTP: tylko POST, JSON UTF-8, limit 16 KiB także w strumieniu, limity nagłówków i czasu. Odpowiedzi 202/200, 400 z błędami pól, 403 origin, 405 + Allow, 409, 413, 415, 429 + Retry-After, 503; JSON/no-store/nosniff/CSP. Brak CORS/sesji. Origin musi dokładnie odpowiadać konfiguracji, cross-site jest odrzucany. To ochrona przeglądarkowa, nie uwierzytelnienie dowolnego klienta HTTP.

Honeypot website musi być pustym stringiem. Limity transakcyjne, wspólne dla procesów: 5 nowych prób/IP i 100 globalnie w stałych oknach 15 min. Globalny limit ogranicza rozrost tabeli pseudonimów. Błędne treści także podlegają limitowi. IP zapisane wyłącznie jako HMAC z tajnym kluczem i oknem; rekord znika po oknie. Nagłówki proxy domyślnie ignorowane. Limity wymagają obserwacji, szczególnie przy wspólnych adresach operatora.

Poczta: stały firmowy nadawca i odbiorca; klient wyłącznie jako zwalidowane Reply-To. Subject/Message-ID bez danych klienta. Tekst zawiera ID, czas UTC, kontakt, adres/punkt, technologie/pakiety, okres i komentarz. TLS lub wymagany STARTTLS, weryfikacja certyfikatów, minimum TLS 1.2; bez dostępu do plików/URL i logowania protokołu SMTP. Limit próby 30 s, operacji sieciowych 10 s. Potwierdzenia domyślnie wyłączone, bez obietnic terminu lub dostępności.

## Konfiguracja i dane

api/.env.example ma wyłączony tryb i puste dane. Bez konfiguracji serwer nie startuje. Prawdziwy plik poza repo/publicznym katalogiem, czytelny tylko dla konta usługi. Uruchamiać przez `--env-file=/prywatna/sciezka/backend.env` albo środowisko, nigdy z sekretami w argumentach/logach. HMAC: losowy sekret ≥32 znaki, stały między restartami; jego zmiana unieważnia rozpoznawanie istniejących kluczy.

Tryb SMTP wymaga kompletnej konfiguracji, HTTPS origin, MADNET_WLACZ_SMTP=true, zatwierdzenia retencji i biblioteki. Brak biblioteki blokuje start przed przyjmowaniem. Nie skonfigurowano produkcyjnych wartości.

Absolutny katalog magazynu musi leżeć poza realnym katalogiem publicznym, również po rozwiązaniu symlinków. Unix: 0700 katalog, 0600 baza, konto usługi bez uprawnień administratora. Windows: administrator ustawia ACL; chmod nie gwarantuje analogicznych praw. Ograniczyć dostęp do dysku i kopii.

Treść znika po akceptacji wymaganych wiadomości przez transport. W razie awarii pozostaje do terminu zatwierdzonego przez firmę. MADNET_RETENCJA_GODZINY (1–720) nie ma produkcyjnej wartości domyślnej i wymaga MADNET_RETENCJA_ZATWIERDZONA=true. Godzina w testach dotyczy danych syntetycznych, nie jest biznesową rekomendacją.

Zatwierdzenie przed produkcją obejmuje także techniczny rejestr deduplikacji 24 h i krótkotrwałe pseudonimy limitów. Te parametry wariantu lokalnego nie zastępują firmowej polityki danych.

Cleanup usuwa wygasłe treści/indeksy, wykonuje secure_delete i checkpoint WAL; co minutę w API i osobnym poleceniem. Wygasłe nieobsłużone zgłoszenia raportuje licznik expired_unhandled_requests; monitoring powinien wykryć problem wcześniej. To nie gwarantuje fizycznego wymazania z dysku/kopii. Skrzynka, kopie i logi hostingu wymagają osobnej polityki. Logi aplikacji: tylko kody, ID/rodzaj zadania i liczniki, bez raw IP, treści, kontaktów i wyjątków SMTP.

Do polityki prywatności: cel obsługi zapytania, zakres kontaktu/adresu/lokalizacji, administrator i uprawnieni, dostawcy hostingu/poczty/map, okresy/usuwanie z kopii, kontakt do realizacji praw. Consent nie oznacza marketingu. Dokument nie ustala podstaw prawnych ani ostatecznej treści polityki.

## Lokalne uruchomienie

Node 24.17+, zależności frontendu `npm ci`, backendu `npm ci --prefix api --ignore-scripts`, przeglądarka E2E. Test TLS wymaga OpenSSL z Git na Windows lub systemowego na Linux; inna ścieżka przez MADNET_OPENSSL. Bez globalnych instalacji.

```powershell
npm run test:backend
npm run test:backend:e2e
```

E2E uruchamia rzeczywiste API i bazę w tymczasowym prywatnym katalogu, wypełnia formularz i przechwytuje wiadomości w pamięci adaptera. Osobny test SMTP uruchamia serwer TLS na 127.0.0.1, generuje tymczasowy certyfikat i sprawdza rzeczywisty Nodemailer. Bazy/certyfikaty są usuwane; nie używa się prawdziwych danych i skrzynek.

Ręczny podgląd kolejki bez poczty, w jednym PowerShell:

```powershell
npm run build
$env:MADNET_TRYB='test'
$env:MADNET_PUBLICZNY=(Resolve-Path dist).Path
$env:MADNET_MAGAZYN=Join-Path $env:TEMP 'madnet-lokalny-prywatny'
$env:MADNET_ORIGIN='http://127.0.0.1:4180'
$env:MADNET_RETENCJA_GODZINY='1'
$env:MADNET_SEKRET=node -p "require('node:crypto').randomBytes(32).toString('hex')"
node api/serwer.mjs serve
```

Otwórz http://127.0.0.1:4180/cennik.html; używaj wyłącznie danych syntetycznych. Tryb testowy tylko loopback. Ręczny podgląd zapisuje kolejkę, nie uruchamia testowego workera i nie udaje poczty; przechwycenie sprawdza E2E. Zachowaj ten sam sekret dla ponowień/restartów. Status/cleanup wymagają tego samego środowiska.

## Późniejsze wdrożenie — administrator

1. Ustalić hosting/opiekuna. Node wymaga stałego procesu Node 24, lokalnego trwałego dysku SQLite, prywatnego katalogu, harmonogramu workera i monitoringu. Przy samym PHP zastosować PHP z tym samym kontraktem/testami. Nie wybrano tego za właściciela.
2. Publiczny jest tylko dist. Kod api, api/node_modules, istniejące assets/js/cennik.js potrzebne do katalogu ID, konfigurację i bazę umieścić poza document root, zachowując względne położenie katalogu. Instalacja z api/package-lock. Nie kopiować całego repo do publicznego katalogu.
3. HTTPS reverse proxy przekazuje dokładną trasę /api/zapytanie.php do 127.0.0.1:4180. SMTP tryb Node nie serwuje plików witryny. Przy podkatalogu /MAD-NET/ proxy usuwa prefiks; Origin to sam schemat/host/port, bez ścieżki.
4. Dla lokalnego reverse proxy włączyć MADNET_PROXY_LOKALNE=true, wyczyścić nagłówki klienta i ustawić pojedynczy X-Real-IP z rzeczywistego adresu. Node ufa mu tylko po jawnym włączeniu, od loopback i po walidacji IP. Port Node niedostępny publicznie. Bez tego wszystkie próby za proxy dzielą jeden limit; nie wdrażać tak publicznie. Inne proxy wymaga osobnego dostosowania, bez zaufania dowolnemu X-Forwarded-For.
5. Skonfigurować firmowe SMTP, TLS/STARTTLS, uprawnionego nadawcę i odbiorcę. Administrator sprawdza SPF/DKIM/DMARC, limity i odbicia. SMTP accepted nie dowodzi doręczenia. Potwierdzenia włączyć wyłącznie po decyzji firmy.
6. Uruchomić API i harmonogram `node --env-file=/.../backend.env api/serwer.mjs worker`, np. co minutę. Równoległe przebiegi chroni transakcja. Monitorować exit 1/2, storage/cleanup/queue_requires_attention, miejsce, czas skutecznego workera i liczbę nieobsłużonych. `status` daje agregaty bez danych. `cleanup` uruchamiać także gdy API stoi.
7. Po sprawdzeniu logów SMTP: `node --env-file=/.../backend.env api/serwer.mjs retry MN_<id> --akceptuje-ryzyko-duplikatu`, potem worker. Nie ponawiać automatycznie niejednoznacznych wiadomości.
8. Odbiór na rzeczywistym serwerze: utrata odpowiedzi, równoległość, restart, awaria dysku/SMTP, retencja, limity, telefon/e-mail. Dopiero po upoważnieniu firmy test prawdziwej wiadomości i odebrania/odpowiedzi pracownika.

Gdy frontend pozostaje na Pages, zachowanie tej samej domeny/trasy wymaga reverse proxy na infrastrukturze obsługującej backend. Oddzielna domena API wymaga jawnej konfiguracji adresu frontendu i wąskiego CORS; tego wariantu obecnie nie dodano. Pages nie uruchamia Node/PHP.

## Build i publikacja

Build nadal kopiuje wyłącznie dziewięć HTML i assets. Nie zmieniano go ani joba publikacji Pages. CI otrzymało instalację zależności api przed testami i lokalne E2E backendu po regresji. Backend, konfiguracja, node_modules, baza i logi nie trafiają do dist; test E2E sprawdza artefakt oraz niedostępność źródeł API w podglądzie. Gitignore obejmuje sekrety, SQLite/WAL i eml. Testowe wiadomości pozostają w pamięci, poza Git.

## Wyniki testów

Środowisko: Windows, Node.js 24.17.0, Microsoft Edge/Chromium. Nie uruchamiano CI na GitHub ani odbioru na serwerze firmy. Logi lokalne: test-results/09B/.

| Polecenie | Wynik |
| --- | --- |
| npm run verify | PASS — 37 testów (w tym 19 backendu/SMTP), build dziewięciu stron. |
| npm run test:browser | PASS — pełny istniejący zestaw HOME, FIBER, LED, paneli, V20/V21, nawigacji, usług, portów i formularza. |
| npm run test:integracja | PASS — 63 układy dziewięciu stron i kontrola zgodności zasobów builda. |
| npm run test:backend | PASS — 19 grup testów, w tym rzeczywisty lokalny SMTP/TLS i przerwanie procesu po przyjęciu. |
| npm run test:backend:e2e | PASS — pięć szerokości, 7 przechwyconych wiadomości, retry bez duplikatu, awaria mapy bez nadpisania przyjęcia, brak wyjątków JS. |

Końcowe zestawy wykonywano sekwencyjnie; po pełnym browser powtórzono verify dla końcowego testu CLI, obsługi spacji nierozdzielających telefonu i rozróżnienia odmowy SMTP od niejednoznacznego błędu połączenia. Frontend w całym etapie pozostał identyczny. Nie osłabiono istniejących asercji; test builda rozszerzono o przykładowe pliki prywatne, zachowując dokładną allowlistę.

Nowe testy obejmują wszystkie wymagane przypadki: poprawne i błędne dane, brak kontaktu, sam telefon, sam e-mail, wiele pakietów, niedozwolone ID, długości/typy, błędny JSON, honeypot, limity, ponowienie i dwa równoległe procesy, dwóch workerów, odmowę SMTP, timeout, brak konfiguracji, błąd potwierdzenia, sekrety/logi, metodę HTTP oraz CR/LF w polach nagłówkowych. Sprawdzono również prawdziwy transport Nodemailer przez lokalny TLS i odrzucenie niezaufanego certyfikatu.

E2E korzysta z rzeczywistego HTTP API, a nie mocka jego odpowiedzi: 320/390/768/1366/1920 px, wiele pakietów, telefon/e-mail, utrata odpowiedzi po zapisie i ponowienie z tym samym ID, brak duplikatu, opóźniona awaria mapy oraz zawartość artefaktu statycznego. Wiadomości przechwytuje adapter w pamięci. Publiczny Nominatim nie jest odpytywany.

Zrzuty pięciu szerokości i wynik E2E: test-results/09B/przyjecie-*.jpg oraz wyniki.json. Logi poleceń: verify.log, test-browser.log, test-integracja.log, test-backend.log, test-backend-e2e.log w tym samym ignorowanym katalogu. Testy nie zawierają prawdziwych danych klientów. Test OpenSSL wymagał uruchomienia poza ograniczonym sandboxem Windows; końcowy przebieg PASS nadal korzystał wyłącznie z loopback.

## Kontrola zmian

23 pliki: sześć modułów api, dwa pliki pakietu backendu i .env.example; api/README; pięć nowych plików testowych backendu; tests/build.test.mjs; package.json; .gitignore; .github/workflows/ci.yml; README; docs/ARCHITEKTURA; dwa dokumenty 09B. Sprawdzono diff, niezmienność chronionego frontendu i wzorce sekretów. Nie znaleziono kluczy prywatnych, tokenów ani rzeczywistych danych dostępowych w zmianach. Kontrola wzorców nie zastępuje odbioru konfiguracji produkcyjnej.

Etap kończy jeden merytoryczny commit na lokalnym main po pozytywnej walidacji. Bez push i bez uruchomienia produkcyjnego SMTP.

## Ograniczenia

Nie zweryfikowano hostingu i rzeczywistego doręczania wiadomości MAD-NET. Brak firmowej konfiguracji, zatwierdzonej retencji/potwierdzeń, uruchomionego monitoringu i zatwierdzenia polityki prywatności. Lokalny wariant nie stanowi gotowej integracji produkcyjnej.

SQLite wymaga lokalnego trwałego dysku i działającego fsync; utrata dysku wymaga kopii/odtworzenia. Nie gwarantujemy exactly-once przez SMTP. Potwierdzenia mogą służyć nadużyciom — pozostają wyłączone do decyzji firmy, z limitami i monitoringiem.

Frontend, HOME, usługi, ilustracje, cennik, RACK, FIBER, trasy i LINK/ACT pozostały bez zmian. Bez CRM i panelu. Nie rozpoczęto 09C.
