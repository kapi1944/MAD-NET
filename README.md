# MAD-NET — oficjalny projekt strony internetowej

**Punkt wyjścia: zaakceptowany prototyp V18 z interaktywną szafą RACK 3D w HERO.**

Projekt strony lokalnego operatora MAD-NET (internet LAN, FIBER i AIR). Początkowy kod pochodzi z interaktywnego pliku HTML V18 — jego wygląd i logika zostały zachowane, a CSS, JavaScript i logo przeniesiono do odrębnych plików.

> **Stan:** repozytorium rozwojowe, nie publikować jako ukończonej witryny. Formularz zawiera interfejs API, ale w repo **nie ma jeszcze działającego serwera SMTP**. Wysyłka e-mail wymaga osobnego wdrożenia backendu.

Etap 09B dodaje [lokalny backend i instrukcję wdrożenia](docs/etap-09/09B-backend.md): trwałe przyjmowanie w SQLite, adapter SMTP i testy bez prawdziwej poczty. Backend i pełne testy wymagają Node.js **24.17+**, `npm ci --prefix api --ignore-scripts` oraz OpenSSL do lokalnego testu TLS. Hosting i firmowe SMTP pozostają niepotwierdzone; GitHub Pages nie uruchamia backendu. `npm run test:backend` i `npm run test:backend:e2e` sprawdzają nowy zakres.

## Szybkie uruchomienie na Windows

Wymagany **Node.js 22+** (zalecany 24). Zainstalowany Node 24 nie wymaga żadnych dodatkowych pakietów npm.

```powershell
cd C:\GitHub\Projects\MAD-NET
npm run dev
```

Otwórz **http://127.0.0.1:4173**. Serwer odświeża stronę po zmianach HTML/CSS/JS. Zatrzymanie: `Ctrl+C`.

**Szafa RACK działa także bez skryptów** (zrzut w panelu podglądu aplikacji Claude, wyłączony JS): statyczne części, które rysuje `sprzet-fiber.js` (porty RJ-45, panel FIBER, łatki napisów), są wypalone w `assets/img/hero-rack.png`. Po zmianie ich geometrii uruchom `node scripts/wypal-szafe.mjs` (zawsze startuje z oryginału `docs/grafika-zrodlowe/hero-rack-oryginal.png`) i `npm run test:obszar -- RACK`. Animacje (diody, fale AIR, ruchome złącze) nadal wymagają skryptów, więc interaktywny podgląd uruchamiaj przez `npm run dev`. Test `tests/plik-lokalny.browser.mjs` pilnuje, że cennik z `file://` zgadza się z wersją przez serwer, a bez skryptów szafa nie pokazuje starych niebieskich złączy.

Strona główna HOME V5: **http://127.0.0.1:4173/** (`index.html`). Cennik: **http://127.0.0.1:4173/cennik.html**. Dawny `home.html` usunięto; HOME ma jedno źródło. Test obu stron i porównanie z oryginałami: `npm run test:home`; raport migracji: [etap 02](docs/integracja-home-v3/02-raport-migracji.md). Kompozycja, zakres regresji i zrzuty PRZED/PO: [HOME V5](docs/home-v5/README.md); poprzedni etap: [HERO V4](docs/hero-v4/README.md).

Katalog: **http://127.0.0.1:4173/uslugi.html**. Pięć podstron usług ma indywidualne kompozycje, ilustracyjne schematy, FAQ i drogi kontaktu: [raport etapu 07](docs/etap-07/README.md). Kontakt pozostaje stroną tymczasową. Wspólne menu, linki i stare hashe sprawdza `npm run test:nawigacja`. [Raport etapu 03](docs/integracja-home-v3/03-raport-nawigacji.md) zawiera mapę nawigacji. Jeśli port jest zajęty, ustaw wolny `PORT`; nie zatrzymuj innych projektów.

```powershell
npm test            # składnia, struktura, testy jednostkowe, build i szybka kontrola w przeglądarce
npm run test:obszar -- LAN # testy wybranego obszaru
npm run test:pelny  # pełna walidacja przed publikacją, jeden build strony
npm run build       # gotowa statyczna strona w dist/
npm run preview     # podgląd dist/ na http://127.0.0.1:4173
npm run verify      # składnia, struktura, testy jednostkowe i build
npm run test:fiber  # SC/APC: mechanika, geometria, dotyk i 9 szerokości
npm run test:led    # LINK/ACT: urządzenie, karty, RACK i tabele
npm run test:integracja # dziesięć stron, 80 układów i zgodność zasobów
npm run test:browser # dotychczasowa regresja V20/V21 i witryny
npm run test:oferta:diagnostyka -- 3 # ręczna diagnostyka z zapisem logu każdej próby
```

Obszary to `HOME`, `NAV`, `LAN`, `FIBER`, `AIR`, `RACK`, `PCB`, `FORMULARZ`, `BACKEND` i `USŁUGI` (także `USLUGI`). Przed szybkim lub pełnym zestawem wykonaj `npm ci` oraz instalację zależności backendu opisaną wyżej. `npm run test:home:mapa-online` sprawdza dostawców kafelków na żywo. Zestaw wymagany do publikacji sprawdza mapę na kontrolowanych danych.

**Bez instalowania Electrona, frameworków i płatnych API.** To świadoma decyzja na pierwszy etap: najpierw stabilizujemy i dokumentujemy aktualny projekt. Dopiero później ocenimy korzyści Vite/React.

Testy przeglądarkowe korzystają ze wspólnego tests/srodowisko.mjs: na Windows wybierają Microsoft Edge, a gdy go brak — Chromium Playwright. Na Linux/macOS najpierw uruchom `npx playwright-core install chromium` (na CI także `--with-deps`). Własną ścieżkę przeglądarki można wskazać przez `MADNET_PRZEGLADARKA`. Testy uruchamiają tymczasowy podgląd `dist/` na wolnym porcie wybranym przez system (jawny `MADNET_PORT_TESTOW` dla V20 oraz `MADNET_PORT_LED` dla LED jest sprawdzany przed startem), zapisują zrzuty i pomiary w `test-results/v20/po/`, po czym zamykają przeglądarkę i serwer. Szczegóły wdrożenia: [raport V20](docs/RAPORT_V20.md).

## Struktura

```text
MAD-NET/
├── index.html                   # HOME V3
├── cennik.html                  # dotychczasowy cennik z HERO RACK
├── assets/
│   ├── css/styles.css           # cały oryginalny CSS, bez zmian semantycznych
│   ├── js/cennik.js             # urządzenia, pakiety, SVG przewodów, tabela
│   ├── js/dostepnosc.js         # formularz dostępności + mapa
│   ├── js/hero-rack.js          # interakcje HERO RACK
│   └── img/mad-net-logo.png     # oryginalne logo z HTML
├── docs/
│   ├── archiwum/V18_oryginal.html
│   ├── ARCHITEKTURA.md
│   ├── PLAN_ROZWOJU.md
│   ├── DECYZJE.md
│   └── WYTYCZNE_DLA_CODEXA.md
├── scripts/
│   ├── serve.mjs                # lokalny serwer z live-reload
│   ├── build.mjs                # przygotowanie wersji statycznej
│   ├── init-git.ps1             # utworzenie lokalnego repo Git
│   └── publish-github.ps1      # opcjonalne prywatne repo na GitHub
├── tests/projekt.test.mjs
└── .github/workflows/ci.yml    # automatyczne testy i build
```

## Repozytorium Git — start

```powershell
cd C:\GitHub\Projects\MAD-NET
powershell -ExecutionPolicy Bypass -File .\scripts\init-git.ps1
```

Skrypt zainicjuje Git w **tym folderze** i utworzy pierwszy commit na `main`, korzystając z Twojego lokalnie skonfigurowanego autora (`git config user.name` i `user.email`). Nie usuwa poprzedniego repo ani nie nadpisuje zdalnych danych.

Aby następnie utworzyć **prywatne** repo `kapi1944/MAD-NET` na GitHubie, zainstaluj i zaloguj się do GitHub CLI (`gh auth login`), po czym uruchom:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\publish-github.ps1
```

Publikacja repozytorium na GitHubie **nie oznacza publikacji witryny**. Do produkcyjnego uruchomienia strony potrzebny będzie hosting i weryfikacja danych.

## Ustalenia produktowe

- **HERO:** lewa kolumna z „Wybierz łącze. Zobacz różnicę.”, środkowa niska szafa RACK 3D, prawa kolumna z płynnie zmieniającym się opisem technologii.
- **RACK:** trzy moduły MAD-NET: **LAN 5× RJ-45** (czerwony), **FIBER 3× SC/APC Simplex** (pomarańczowy `#FF7B19`), **AIR 5× radio** (niebieski, bez portów fizycznych).
- Każdy kanał ma niezależną, proporcjonalną do prędkości animację. Zmiana panelu prawego przez hover, dotknięcie lub klawiaturę.
- **Cennik:** 13 pakietów i tabela porównawcza z zakładkami technologii i kolorami.
- **Łączenie:** realistyczne wtyki, zaślepki, sekwencja podłączenia, przewody po trasach ortogonalnych. **Routing przewodów wciąż jest obszarem do testów i poprawy**, a nie ukończonym rozwiązaniem.
- **Dostępność:** formularz technologii/pakietów, umowy, adresu i mapy; geokodowanie zależne od internetu. E-mail wysyła wyłącznie produkcyjny backend po skonfigurowaniu.

Więcej: [plan rozwoju](docs/PLAN_ROZWOJU.md) · [architektura](docs/ARCHITEKTURA.md) · [ustalenia](docs/DECYZJE.md) · [instrukcje dla Codexa](docs/WYTYCZNE_DLA_CODEXA.md).

Integracja V21: [audyt](docs/AUDYT_MIGRACJI_V21.md) i [raport](docs/RAPORT_INTEGRACJI_V21.md). `npm run test:browser` sprawdza również 64 kombinacje tabel na ośmiu szerokościach i zapisuje porównania w `test-results/v21/`.
