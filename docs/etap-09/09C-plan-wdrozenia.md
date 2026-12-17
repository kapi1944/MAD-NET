# Etap 09C — plan wdrożenia backendu

Data kontroli: 2026-11-21. **Dokument przygotowawczy; nie stanowi zgody na uruchomienie.**

> Aktualizacja 2026-12-17: kod 09B jest już w `api/`. Aktualny stan, poprawki i lista decyzji: [09C-audyt-gotowosci.md](09C-audyt-gotowosci.md). Wymagania z §2 pozostają aktualne; opisy „brak kodu” w §1 są historyczne.

## 1. Stan aktualny

W sprawdzonym `C:\GitHub\Projects\MAD-NET` lokalny `main`, `origin/main` i odczytany przez `git ls-remote` zdalny `main` wskazywały `a503b1bd2f74ed5e2ef9f642cc26e9b3f8721fe5`. Drzewo było czyste. Nie ma obiektów commitów `31e8060` i `761e524`, dokumentów 09A/09B ani implementacji backendu. `api/` zawiera wyłącznie README opisujące brak serwera. Nie wolno utożsamiać tego repozytorium z ukończonym etapem 09B.

Node.js 24 + SQLite + Nodemailer to architektura **zadeklarowana w zadaniu, niezweryfikowana w kodzie**. Poniższe wymagania są kryteriami do sprawdzenia po uzyskaniu właściwych źródeł. Nie dodano zastępczego backendu ani konfiguracji SMTP.

Frontend wykonuje względne `POST api/zapytanie.php`. Pod domeną w katalogu głównym będzie to `/api/zapytanie.php`, a pod projektem Pages `/MAD-NET/api/zapytanie.php`. Rozszerzenie `.php` nie wymusza PHP: proxy może przekazać dokładną ścieżkę do trasy HTTP Node. Obecny lokalny serwer jest wyłącznie podglądem statycznym i odrzuca POST (405).

## 2. Wymagania produkcyjne

| Obszar | Warunek do potwierdzenia przez administratora |
|---|---|
| Środowisko | Obsługiwane wydanie Node.js 24 z poprawkami, instalacja zależności z lockfile; sprawdzenie zgodności rzeczywistego sterownika SQLite. Sam dostęp do `node` w SSH nie wystarcza. |
| Proces HTTP | Stały proces pod nieuprzywilejowanym użytkownikiem; port prywatny; nadzór i start po restarcie systemu. |
| Kolejka | Stały worker lub niezawodny harmonogram uruchamiający istniejący tryb kolejki. Hosting nie może usypiać jedynego wykonawcy. Dokładna komenda dopiero po odczycie 09B. |
| SQLite | Trwały lokalny wolumen poza publicznym katalogiem i katalogiem wydania; poprawne blokady i synchronizacja dysku. Wszyscy użytkownicy bazy na jednym hoście; WAL nie na NFS/SMB. Osobne repliki bez wspólnego spójnego magazynu nie są tym wariantem. |
| Dysk | Zapas na bazę, dziennik/WAL, pliki tymczasowe i kopie; monitoring miejsca i inode; zapis danych ma przetrwać restart i wymianę wydania. |
| HTTPS | Ważny certyfikat, odnowienie i HTTP→HTTPS; proxy wyłącznie dokładnych tras API, bez publicznego dostępu do kodu i danych. |
| SMTP | Zezwolenie na połączenia wychodzące do firmowego SMTP, uzgodniony port i TLS, limity nadawcy. Nie potrzeba publicznego serwera SMTP na maszynie backendu. |
| Sekrety | Konfiguracja poza repo i `dist/`, uprawnienia tylko dla procesu; wstrzykiwanie przez mechanizm hostingu lub chroniony plik. Zakaz sekretów w argumentach poleceń i logach. |
| Kopie | Spójna kopia SQLite poza maszyną, szyfrowanie i ograniczony dostęp; sprawdzona procedura odtworzenia. |
| Obserwacja | Logi błędów bez danych klientów i sekretów, alarm na wiek najstarszego zadania, liczbę błędów, zajętość dysku, niedostępność HTTP i brak pracy workera. |
| Restart | Nadzorca procesów, limity restartów i alarm zamiast cichej pętli; zakończenie pracy z odzyskaniem niewykonanych zadań. |

SQLite nie wymaga osobnego serwera bazodanowego. Dla tej skali nie ma wykazanego powodu dodawania Redis, brokera kolejki ani płatnego API pocztowego. Potrzebne są istniejąca poczta, zakończenie HTTPS, nadzór procesów i miejsce na kopię — mogą być dostępne w obecnej infrastrukturze. Ostateczna liczba procesów zależy od kodu 09B. Nie wybrano dostawcy ani pakietu.

Wymagania lokalności WAL potwierdza [dokumentacja SQLite](https://sqlite.org/wal.html). Dostępność funkcji wbudowanego sterownika należy porównać z dokładną wersją runtime w [dokumentacji Node.js 24](https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html); nie zakładać, że 09B używa `node:sqlite`.

## 3. Możliwe warianty hostingu

Koszty poniżej są względne; bez umowy i danych hostingu nie można podać rzetelnej kwoty.

| Kryterium | A. Obecny hosting z Node.js | B. Obecny hosting tylko PHP | C. Statyczny frontend i osobny backend |
|---|---|---|---|
| Zmiany | Proces API i kolejki, trwały dysk, proxy `/api`, sekrety | Istniejący Node nie uruchomi się. Najpierw zapytać o dostępny serwer firmy lub obsługę Node w obecnej umowie | Uruchomić obecny Node na zatwierdzonej infrastrukturze; zapewnić trasę przez proxy lub jawny adres API |
| Zgodność | Najwyższa, jeśli spełnione wszystkie warunki z §2 | Brak bez zmiany infrastruktury lub osobnego projektu przepisania. PHP nie powstaje w 09C | Wysoka dla backendu; frontend może wymagać lokalnej zmiany adresu i konfiguracji ochrony żądań |
| Koszt | Możliwy brak nowej opłaty; trzeba potwierdzić zasoby i limity | Brak wyceny; nie zamawiać nowej usługi bez danych firmy | Potencjalnie obecny serwer firmy; inaczej dopiero uzgodniony koszt serwera, kopii i administracji |
| Utrzymanie | Najmniej elementów, administrator nadal utrzymuje kolejkę i kopie | Osobna decyzja; przepisanie oznacza nowe testy i utrzymanie | Więcej konfiguracji: dwa wdrożenia, certyfikaty, ewentualnie CORS |
| Ryzyka | Uśpienie procesów, nietrwały dysk, brak SMTP, limity hostingu | Pozorna zgodność przez nazwę `.php`; ciche niedziałanie formularza | Błędy CORS, sieci i proxy, niedopasowane wersje API/UI |
| Bezpieczeństwo | TLS, prywatny port, izolacja danych, zaufanie tylko własnemu proxy | Nie publikować kodu Node/konfiguracji jako plików; nie zastępować backendu przekierowaniem POST | TLS na obu końcach, minimalne originy, backend nadal egzekwuje limity i walidację |
| Wdrożenie | Po testach wydanie kodu, uruchomienie procesów, włączenie precyzyjnej trasy | Wstrzymać; ustalić infrastrukturę; ewentualny PHP wymaga oddzielnego zadania i kontraktu | Po testach osobne API, potem integracja UI i test z rzeczywistego originu |
| Dostępność formularza | Dopiero gdy API i trwały zapis działają; worker musi dostarczać zgłoszenia | Brak przyjęcia zgłoszeń przez obecny backend; zostaje kontakt ręczny | Zależna od API; błąd sieci ma pozostawić dane i zaoferować kontakt ręczny |

Kolejność decyzji: najpierw sprawdzić A; gdy niemożliwy, sprawdzić serwer firmy w C. Sam fakt obsługi Node nie rozstrzyga trwałego dysku i kolejki. B nie jest poleceniem przepisania.

### Domena, routing i GitHub Pages

- Docelowa domena `https://mad-net.pl` wymaga potwierdzenia obecnego operatora i routingu; nie odczytywano panelu firmy, nie zmieniano DNS ani certyfikatów.
- Preferowany wariant przy dostępnym proxy: przeglądarka → `https://mad-net.pl/api/zapytanie.php` → prywatny Node. Proxy zachowuje metodę, body, status, klucz idempotencji; nie cache'uje POST ani odpowiedzi ze zgłoszeniami. Limit body i timeout muszą odpowiadać backendowi. Nie kierować `/api` do mechanizmu PHP lub fallbacku HTML.
- GitHub Pages serwuje statyczne HTML/CSS/JS, nie proces Node ani kolejkę ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Własna domena Pages sama nie dodaje proxy `/api`.
- Dla frontendu pozostającego na Pages potrzebny jest jawny adres osobnego API albo kontrolowane proxy przed originem. Nie wystarczy dopisać `.php` do pliku. Prefiks `/MAD-NET/` trzeba uwzględnić w testach.
- Osobny origin API: JSON POST powoduje preflight. Dozwolić tylko uzgodnione originy, np. `https://mad-net.pl`; `www` i Pages tylko jeśli rzeczywiście używane. Obsłużyć OPTIONS, POST i potrzebne nagłówki, `Vary: Origin`, bez `*` i bez odbijania dowolnego Origin. Zakres zależy od kontraktu 09A.
- CORS ogranicza przeglądarkę; nie jest autoryzacją ani ochroną przed botami. Wymagane pozostają limity, honeypot, walidacja i ograniczenie rozmiaru. Nie umieszczać „tajnego klucza API” w frontendzie. Cookies/CSRF ocenić po odczycie kodu; dla publicznego formularza nie dodawać sesji bez potrzeby. Preflight opisuje [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).
- Adres klienta do limitów ustalać z połączenia; `X-Forwarded-For` ufać tylko od kontrolowanego proxy. Użytkownik nie może sam wskazywać IP.

## 4. Zagrożenia

1. Brak właściwych źródeł uniemożliwia ocenę, czy zgłoszenia i kolejka w ogóle istnieją.
2. Odpowiedź sukcesu przed trwałym COMMIT może spowodować utratę zgłoszenia przy pełnym dysku lub restarcie.
3. SMTP może przyjąć wiadomość, a proces może upaść przed zapisaniem statusu. Ponowienie grozi duplikatem; brak ponowienia grozi pominięciem. Nie obiecywać dostarczenia „dokładnie raz”.
4. Zadanie oznaczone jako „w trakcie” bez odzyskiwalnej blokady może utknąć na zawsze po awarii.
5. Usunięcie danych po określonej liczbie prób, awaria nadpisująca bazę lub wdrożenie na dysku tymczasowym mogą zgubić zapytania.
6. Kopia samego pliku `.sqlite` podczas aktywnego WAL może pominąć przyjęte transakcje.
7. Logi, publiczny magazyn i niekontrolowane potwierdzenia e-mail mogą ujawniać dane albo służyć spamowi.

To ryzyka do sprawdzenia, **nie stwierdzone podatności nieobecnej implementacji**.

## 5. Proponowane zabezpieczenia i kryteria odbioru

Przed wdrożeniem porównać poniższe kryteria z kontraktem 09A i kodem 09B. Nie narzucać nowych nazw pól odpowiedzi bez tej weryfikacji.

- Ścisły schemat i typy JSON, granice długości, zamknięte listy technologii/pakietów, współrzędne w zakresie, kontakt i zgoda; limit body i czasu odbioru. Dane użytkownika nie sterują odbiorcą operatora ani nagłówkami SMTP. Treść HTML, jeśli istnieje, musi być escapowana.
- Rzeczywisty honeypot w UI i kontrola serwerowa; sam wpis `website: ''` w JS nie zbiera wartości pułapki. Limity na brzegu i w API, ograniczony rozmiar magazynu limitów; restart nie powinien pozwalać na nieograniczone obejście.
- Parametryzowane SQL, brak interpolacji zapytań i ścieżek, minimalne prawa do katalogu bazy (np. 0700/0600 na Linux), brak publicznego listowania zgłoszeń. Prywatne dane i kopie poza `dist/` i katalogiem serwowanym HTTP.
- Zgłoszenie, klucz idempotencji i zadanie operatora w **jednej transakcji**; sukces HTTP dopiero po COMMIT. Błąd dysku/SQLite → brak `ok: true`, bez częściowego przyjęcia i bez skasowania starszych zadań. Trwałość ustawień SQLite sprawdzić dla użytego sterownika.
- Klucz idempotencji z unikalnym ograniczeniem w bazie i skrótem treści; równoległe to samo żądanie → ten sam identyfikator; ten sam klucz z inną treścią → jawny konflikt. Utrata odpowiedzi nie uzasadnia nowego klucza. Okres deduplikacji uzgodnić z retencją.
- Zadania operatora i potwierdzenia klienta ze stanami odrębnymi. Błąd potwierdzenia nie może cofać zapisu zgłoszenia ani ponownie wysyłać już potwierdzonej wiadomości operatora.
- Atomowe przejęcie zadania, limit czasu blokady/dzierżawy, identyfikator wykonawcy; odzyskanie porzuconych prac po restarcie, bez odbierania zadania jeszcze aktywnemu workerowi. SMTP poza transakcją blokującą zapis nowych zgłoszeń.
- Ponowienia z rosnącymi odstępami; błędy trwałe i wyczerpane próby → stan wymagający obsługi i alarm, **bez automatycznego usuwania zgłoszenia**. Administrator ma kontrolowaną procedurę ponowienia po naprawie.
- Niepewny wynik SMTP → zachować zgłoszenie i oznaczyć niepewność, kontrolowane ponowienie może dać duplikat. Stały Message-ID pomaga identyfikacji, nie gwarantuje deduplikacji serwera pocztowego.
- UI odróżnia „trwale przyjęto, oczekuje na wysłanie” od „SMTP przyjął wiadomość”. `confirmationSent` nie oznacza przeczytania/dostarczenia do skrzynki. Po zerwaniu połączenia wynik jest nieznany; zachować pola i ponawiać z tym samym kluczem. Ujednolicenie obecnych komunikatów wymaga źródeł 09A/09B i testu kontraktu.

## 6. Procedura konfiguracji poczty (dopiero po decyzjach firmy)

1. Ustalić z właścicielem adresy odbiorcze, firmowego nadawcę, odpowiedzialnych i decyzję o potwierdzeniu klienta. Właściciel nie przekazuje hasła w ankiecie ani do Git.
2. Administrator potwierdza host SMTP, port, sposób uwierzytelnienia, dostęp sieciowy, limity i obsługę nadawcy. Sekret przekazuje bezpiecznym kanałem bezpośrednio do konfiguracji serwera.
3. Administrator weryfikuje istniejące SPF/DKIM/DMARC z operatorem poczty. Nie zmieniać DNS w 09C. `From` należy do firmy; e-mail klienta co najwyżej jako zwalidowane `Reply-To`.
4. TLS z kontrolą certyfikatu; dla portu 465 TLS od początku, dla 587 wymagane STARTTLS. Nie wyłączać weryfikacji certyfikatów. Ustawić skończone timeouty zgodnie z dzierżawą zadania; ustawienia opisuje [Nodemailer](https://nodemailer.com/smtp).
5. Sprawdzenie połączenia/uwierzytelnienia nie dowodzi doręczenia. W 09C nie uruchamiano nawet połączenia do rzeczywistego SMTP. Lokalne testy używają atrapy bez możliwości wyjścia do internetu.
6. Dopiero w osobnym, zatwierdzonym uruchomieniu testowym wysłać syntetyczne zgłoszenie na uzgodnione skrzynki i sprawdzić operatora oraz opcjonalne potwierdzenie. Bez danych klientów.

## 7. Procedura testowego uruchomienia

1. Dostarczyć brakujące commity i dokumenty; sprawdzić historię i ich relację do `a503b1b`. Nie nadpisywać main ani nie odtwarzać 09B z domysłów.
2. Odczytać rzeczywiste skrypty uruchomienia, schemat bazy, zależności i migracje; dopiero wtedy ustalić komendy API i kolejki. Uruchomić istniejące testy 09B.
3. Odizolowane środowisko z tymczasową bazą, syntetycznymi danymi i atrapą SMTP; zablokowane połączenia wychodzące do poczty. Oddzielić konfigurację od produkcji.
4. Wykonać scenariusze z tabeli w raporcie 09C: SMTP, dysk, restart, utrata odpowiedzi, równoległość, walidacja, idempotencja i odzyskanie kolejki. Sprawdzić liczbę zapisów po każdym błędzie i ponownym otwarciu bazy.
5. Lokalnie zasymulować proxy, dokładną ścieżkę `.php`, originy i prefiks Pages; sprawdzić preflight, niedozwolony Origin i fałszywe nagłówki IP. Brak sukcesu dla HTML 404/502 i JSON bez prawidłowego potwierdzenia przyjęcia.
6. Odtworzyć kopię w osobnym katalogu; sprawdzić integralność oraz zgodność identyfikatorów zgłoszeń i zadań. W odtworzonej kopii worker pozostaje wyłączony, żeby nie powtórzyć wysyłek.
7. Na zatwierdzonym serwerze testowym sprawdzić supervisor, restart całej maszyny, trwały dysk i alarmy. Próby z prawdziwą pocztą wymagają osobnego etapu. Obecna procedura nie została wykonana na infrastrukturze firmy.
8. Dopiero po spełnieniu warunków i decyzji właściciela sporządzić polecenie uruchomienia produkcji. W tym zadaniu zatrzymać się przed wdrożeniem.

## 8. Procedura wycofania zmian

1. Zablokować nowe przyjęcia na proxy z kontrolowanym 503 i dostępnym kontaktem ręcznym; UI nie pokazuje sukcesu. Zatrzymać pobieranie kolejnych zadań przez worker, rozliczyć aktywne próby.
2. Zachować aktualną bazę z całym dziennikiem i spójną kopią, statusy zadań, wersję schematu i identyfikator wydania. Nie usuwać zaakceptowanych zgłoszeń ani nie resetować statusów wysyłek.
3. Cofnąć kod/konfigurację do przygotowanego poprzedniego wydania tylko jeśli obsługuje bieżący schemat. Przy migracji nieodwracalnej naprawić do przodu lub przygotować kontrolowaną migrację danych.
4. Nie podmieniać automatycznie bazy starszą kopią: utraciłaby nowe zgłoszenia i mogłaby ponowić stare wysyłki. Przy odtwarzaniu uzgodnić brakujące przyjęcia i wyniki SMTP z zachowanym magazynem/logiem identyfikatorów.
5. Po kontroli spójności uruchomić jednego wykonawcę, sprawdzić kolejkę i dopiero potem ponownie przyjmować zapytania. Wszystkie oczekujące zgłoszenia muszą pozostać dostępne osobie odpowiedzialnej.

## 9. Plan tworzenia kopii

- Propozycja do zatwierdzenia: spójna kopia co godzinę i przed aktualizacją; dobowy zaszyfrowany egzemplarz poza serwerem; test odtworzenia co miesiąc i po zmianie procedury. Wstępny cel RPO ≤ 1 h i RTO ≤ 4 h, **niezweryfikowany na hostingu**. Kopie co godzinę nie gwarantują zerowej straty przy fizycznej utracie dysku; wymaganie RPO=0 wymaga osobnej analizy infrastruktury.
- Użyć SQLite Online Backup API / funkcji backup użytego sterownika lub kontrolowanego zatrzymania wszystkich połączeń i spójnej kopii. Nie kopiować wyłącznie pliku głównego otwartej bazy w WAL; nie kasować ręcznie WAL. Mechanizmy opisuje [SQLite Backup API](https://sqlite.org/backup.html).
- Kopia obejmuje zgłoszenia, kolejkę, idempotencję i wersję schematu. Konfigurację odtwarzania oraz sekrety przechowywać osobno, w chronionym magazynie; nigdy w publicznym archiwum wydania.
- Kontrola integralności odtworzonej bazy, liczb rekordów i kilku identyfikatorów; alarm na nieudaną/zbyt starą kopię. Najpierw test bez wysyłki, potem kontrolowane uruchomienie workera.
- Okres przechowywania zgłoszeń, zadań, kluczy idempotencji, logów i kopii oraz zasady usuwania danych zatwierdza firma. Nie ustalono prawnego okresu retencji; trzeba go uzgodnić z osobą odpowiedzialną za dane i politykę prywatności.

## 10. Decyzje i informacje wymagane od właściciela

Do wypełnienia: [samodzielna ankieta HTML](09C-ankieta-hosting.html). Przekazać pusty plik, a odpowiedzi odebrać jako JSON lub skopiowany tekst. Wypełnionych plików nie zapisywać w Git.

1. Kto utrzymuje stronę, jaka firma i pakiet hostingu, kontakt do administratora, czy jest własny serwer?
2. Kto zarządza domeną `mad-net.pl`, certyfikatem HTTPS i pocztą? Czy Pages ma być tylko podglądem, czy docelowym frontendem?
3. Na jakie adresy trafiają zapytania, jaki firmowy adres jest nadawcą, czy wysyłać potwierdzenie klientowi?
4. Kto odpowiada klientom, kto otrzymuje powiadomienia, kto reaguje na awarię i zaległą kolejkę?
5. Kto odpowiada za przechowywanie danych, czy polityka prywatności jest aktualna i gdzie jest jej zatwierdzona treść?
6. Z kim zatwierdzić czas przechowywania i usuwania danych oraz kopii, uprawnienia do odczytu i akceptowalny czas odtworzenia/utraty danych?
7. Dopiero jeśli obecne zasoby nie wystarczą: kto zatwierdza koszty i jaki jest budżet? Brak zakupu nowego hostingu w 09C.

Administrator, nie właściciel bez wiedzy technicznej, potwierdza: Node 24, trwały lokalny dysk SQLite, tryb uruchamiania kolejki, restart procesów, routing `/api`, dostęp SMTP, sekrety, kopie i alarmy. Hasła i klucze nie należą do ankiety.
