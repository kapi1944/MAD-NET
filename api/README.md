# Backend zapytań — lokalny wariant 09B

Node.js 24.17+ obsługuje `POST /api/zapytanie.php` zgodny z kontraktem 09A. Jest to trasa HTTP, nie plik PHP. PHP nie jest dostępne lokalnie; hosting firmy pozostaje nieznany. Produkcyjny endpoint ani firmowa konfiguracja SMTP nie są wdrożone.

Przyjęcie oznacza trwały zapis do SQLite, nie doręczenie e-maila. Oddzielny worker obsługuje pocztę przez Nodemailer. Domyślnie start i SMTP są zablokowane, potwierdzenia klienta wyłączone. Tryb testowy nie kontaktuje się z SMTP.

```powershell
npm ci --prefix api --ignore-scripts
npm run test:backend
npm run test:backend:e2e
```

Testy SMTP używają wyłącznie loopback, tymczasowego certyfikatu i adresów example.invalid. Potrzebny OpenSSL z Git na Windows lub systemowy na Linux; własna ścieżka przez MADNET_OPENSSL. Nie instalują globalnych narzędzi ani nie wysyłają prawdziwych wiadomości.

## Etap 4 UI — pola i wiadomości

- Odpowiedź API bez zmian: `{ok,status:"accepted",requestId}` (plus dotychczasowe `confirmationStatus`).
- Nowe **opcjonalne** pola zapytania (4.3/4.6, wielokrotny wybór): `contactMethods` — lista z `phone`, `sms`, `email`; `contactTimes` — lista z `morning`, `afternoon`, `evening`. Bez powtórzeń, inne wartości → 400 `invalid_contact_preferences`. Brak pól = pusta lista (starszy formularz nadal działa). Zapis w kolejności kanonicznej. Wybór telefonu/SMS wymaga numeru, wybór e-maila wymaga adresu (błąd pola `phone`/`email`).
- Wstępna kwalifikacja (4.5): `api/zasieg.mjs` czyta tę samą listę co przeglądarka — `assets/js/zasieg.js` (jedno źródło, wykonywane w odizolowanym `node:vm`). Reguła: miejscowość z listy i co najmniej jedna wybrana technologia dostępna w tej miejscowości → „wstępnie w zasięgu, wymaga potwierdzenia”; inaczej (także sam punkt na mapie) → „do sprawdzenia”. Wynik nie jest zapisywany ani zwracany przez API — trafia tylko do treści wiadomości. Przy wdrożeniu `assets/js/zasieg.js` musi leżeć obok `api/` tak jak `assets/js/cennik.js`.
- Wiadomość do firmy: preferowany kontakt i pora, wynik kwalifikacji z wersją listy, okres umowy (24 miesiące · 12 miesięcy · bez okresu umowy). Potwierdzenie dla klienta (nadal domyślnie wyłączone): podsumowanie wyboru, adresu, kontaktu i wstępna ocena bez nazw technologii; **bez imienia i komentarza**, żeby na podany adres nie wracał dowolny tekst z formularza.

- Potwierdzenie dla klienta (4.7, runda 4): wersja tekstowa i HTML — list z małym logo-napisem MAD-NET u góry i dwoma przyciskami („Zadzwoń 608 144 747”, „Zobacz cennik” → `MADNET_ORIGIN/cennik.html#cennik`), czas odpowiedzi „w ciągu 2 dni roboczych” (F8). Wszystkie dane z formularza w HTML przechodzą przez ucieczkę znaków; wiadomość do firmy zostaje tekstowa. Od rundy 5 (4.8) mail zawiera też „Co dalej” w 3 krokach i „Jak przygotować się do rozmowy” (porady bez faktów o firmie).

Konfiguracja: [.env.example](.env.example); prawdziwy plik poza repo i katalogiem publicznym. Nie kopiować api ani bazy do dist. GitHub Pages nie uruchamia Node ani PHP.

[Kontrakt 09A](../docs/etap-09/09A-kontrakt-api.md) · [Architektura, testy i wdrożenie 09B](../docs/etap-09/09B-backend.md) · [Informacje od właściciela](../docs/etap-09/09B-decyzje-wlasciciela.md)

## Monitorowanie i kopie (audyt 2026-12-17)

- `node --env-file=… api/serwer.mjs status` — liczniki stanów i `najstarszeOczekujaceMinuty` (wiek najstarszego zgłoszenia czekającego na wysyłkę lub operatora; `null`, gdy nic nie czeka).
- `node --env-file=… api/serwer.mjs kopia /abs/sciezka/zapytania-RRRR-MM-DD.sqlite` — spójna kopia przez `VACUUM INTO`; tylko nowy plik `.sqlite` poza katalogiem publicznym, prawa 0600. Nie kopiuj pliku bazy zwykłym `cp` przy działającym WAL.
- Próba ponad limit jednego IP nie zużywa limitu globalnego.

Pełny audyt: [09C-audyt-gotowosci.md](../docs/etap-09/09C-audyt-gotowosci.md).
