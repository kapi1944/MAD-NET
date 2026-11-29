# MAD-NET — plan wdrożenia ustalonych poprawek UI (rundy 1–3)

Zakres: **tylko decyzje już podjęte** (PLAN.md sekcje 5–7, `decyzje/runda-1..3.md`). Pytania otwarte w rundzie 4 (T.1, T.7, 2.5, 3.3, 3.7, 4.4, 4.7, 5.1, 6.4, 6.5, 7.4, 8.3) **nie są wdrażane** — w tych miejscach zostaje obecny stan.

Zgoda właściciela (29.11.2026): commity i push do `origin/main` bez pytania, aż wszystkie ustalone poprawki będą wdrożone. Etapy 1–8 pracują równolegle w osobnych worktree; orkiestrator scala je kolejno do `main`, uruchamia testy i wypycha.

## Kolejność

```
Etap 0 (fundament, sam) ──► Etapy 1–8 równolegle (worktree, każdy własne pliki) ──► Etap 9 (scalanie, testy, podmiana grafik, push)
```

## Zasady wspólne dla wszystkich etapów (wklejane do każdego promptu)

1. Przeczytaj `AGENTS.md`, `docs/ui-redesign/PLAN.md` (sekcje 5–7), `docs/ui-redesign/STYL_TEKSTOW.md` (po etapie 0) i swoją sekcję tego pliku.
2. **Worktree:** jeśli pracujesz w osobnym worktree, podłącz zależności bez pobierania: `cmd /c mklink /J node_modules C:\GitHub\Projects\MAD-NET\node_modules` i `cmd /c mklink /J api\node_modules C:\GitHub\Projects\MAD-NET\api\node_modules`. Nie uruchamiaj `npm install`/`npm ci` (bez pobierania z sieci).
3. **Zmieniaj tylko pliki i fragmenty swojego etapu** (tabela niżej). Nagłówek `<header class="wspolny-naglowek…">` i stopka `<footer class="wspolna-stopka…">` w plikach HTML należą wyłącznie do etapu 1. `styles.css` po etapie 0 — wyłącznie do etapu 3. `scripts/build.mjs` — wyłącznie do etapu 7.
4. **Nie zmieniaj:** cen, nazw i liczby pakietów (LAN 5, FIBER 3, AIR 5 — `PLAN_DATA`), kolorów technologii, wyglądu szafy RACK poza poprawkami R1–R9, tras przewodów (poza R9, z testami kolizji).
5. Fakty: tylko te z `STYL_TEKSTOW.md` → „Fakty potwierdzone”. Brakujące fakty wstaw jako `<span class="do-uzupelnienia">[do uzupełnienia: …]</span>` — nic nie wymyślaj.
6. Jeden numer telefonu wszędzie: **608 144 747**, link `tel:+48608144747`. Numer `91 387 45 00` usuń w swoich plikach.
7. `prefers-reduced-motion`, klawiatura, dotyk, brak poziomego przewijania na 390 / 768 / 1024 / 1440 px.
8. Przed commitem: `npm run verify` + testy przeglądarkowe swojego obszaru (lista przy etapie) + kontrola błędów JS w konsoli. Testy, które sprawdzają usuwane elementy, zaktualizuj świadomie (opisz w commicie).
9. Commituj merytorycznie (po polsku, co i dlaczego), na swojej gałęzi. **Nie pushuj i nie scalaj do main** — robi to orkiestrator.
10. Na końcu raport: lista zmian z ID decyzji, wyniki testów, czego nie zrobiono i dlaczego, ryzyka dla scalania.

## Wspólne kontrakty (tworzy etap 0, używają etapy 2 i 4)

- `assets/js/zasieg.js` — lista miejscowości z technologiami (tymczasowa, do potwierdzenia przez Tatę — fakt F11): `window.MADNET_ZASIEG = {wersja, uwaga, miejscowosci:[{nazwa, technologie:['LAN','FIBER','AIR']}]}` + `window.madnetSprawdzZasieg(nazwa)` → `{status:'w-zasiegu'|'do-sprawdzenia', miejscowosc, technologie}` (porównanie bez wielkości liter i polskich znaków).
- Przekazanie miejscowości z HERO do formularza: `cennik.html?miejscowosc=<nazwa>#kontakt`. Formularz (etap 4) czyta parametr i wypełnia pole miejscowości.
- Komponent przycisku (etap 0): klasy w `styles.css`, ikona z istniejącego sprite’u SVG (`#ik-telefon`, `#ik-pin`, `#ik-mail`…), bez strzałek ↗ ↘ i bez `#ik-strzalka` w przyciskach; hover: płynne `scale(1.05)` + delikatna poświata, płynny powrót; brak ruchu przy `prefers-reduced-motion`.
- Etykieta sekcji (etap 0): kreska + (opcjonalnie) numer bez zera + nazwa sekcji.

---

## Etap 0 — Fundament (sekwencyjnie, przed wszystkimi)
**Pliki:** `assets/css/styles.css` (tokeny i komponenty), nowy `assets/js/zasieg.js`, nowy `docs/ui-redesign/STYL_TEKSTOW.md`, nowy `docs/ui-redesign/IKONY.html` (arkusz do akceptacji).
**Zakres:**
- 0.1–0.3: zmienne typografii — nagłówki `"Barlow","Bahnschrift","Segoe UI",sans-serif`, tekst `"Inter","Segoe UI",system-ui,sans-serif` (pliki czcionek dojdą po zgodzie właściciela na pobranie; na razie bez `@font-face` do nieistniejących plików); nagłówki 800 bez ujemnego `letter-spacing`; opisy min. 14 px, etykiety WERSALIKAMI min. 12 px; jaśniejszy szary z kontrastem ≥ 4,5:1.
- 0.4/0.8: komponent etykiety sekcji (kreska + nazwa; numer tylko dla kroków, bez zera).
- 0.5/0.7: system przycisków — kształt wariantu A, `border-radius:10px`, ikona znacząca zamiast strzałki, hover `scale(1.05)` + lekka poświata (patrz kontrakty).
- T.5: wycofaj globalne poświaty/gradienty ozdobne na kartach (zostają diody i porty).
- `STYL_TEKSTOW.md`: zasady T.2 (jedno zastrzeżenie przy decyzji), T.3 („my”, konkret, `[do uzupełnienia]`), T.5, T.6 (jedna podpowiedź przy RACK), słownik (MAD-NET, Mbit/s, „internet” małą literą — U13), okres umowy „24 miesiące · 12 miesięcy · bez okresu umowy” (U8), numeracja bez zera (U9), telefon (U4), strzałki → ikony (U6), etykiety z nazwą sekcji (U7), fakty potwierdzone (od 18.10.2013; ul. Kamieniecka 19B/7, 72-320 Trzebiatów; NIP 671-103-67-80; REGON 321437754; tel. 608 144 747; e-mail na stronie bez zmian: biuro@mad-net.pl — zapytania@ do potwierdzenia), lista faktów brakujących. T.1 (styl nagłówków) — **otwarte, nie przepisuj nagłówków-formułek**.
- `zasieg.js` (kontrakt wyżej) z miejscowościami z obecnej mapy strony głównej (Trzebiatów, Mrzeżyno, Rogowo, Rewal, Niechorze, Pogorzelica, Pobierowo) i technologiami oznaczonymi jako tymczasowe.
- T.4: `IKONY.html` — arkusz ~10 własnych ikon w stylu portów RACK (RJ-45, SC/APC, antena, kamera, szafa, przeglądarka, czasza SAT, telefon, e-mail, pinezka) do akceptacji właściciela. **Nie podmieniaj ikon na stronach.**
**Testy:** `npm run verify`, `npm run test:browser`.

## Etap 1 — Nagłówek, menu, stopka (`ui/01-nawigacja`)
**Pliki:** `assets/css/nawigacja.css`, `assets/js/nawigacja.js`, bloki `<header class="wspolny-naglowek…">` i `<footer class="wspolna-stopka…">` we wszystkich 9 stronach, `tests/nawigacja.*`.
**Zakres:** 1.1 na telefonie przycisk „Zadzwoń” (słuchawka, `tel:+48608144747`) zamiast samej strzałki; 1.2 lista „Usługi” z ikoną (istniejący sprite) i jednozdaniowym opisem + „Wszystkie usługi”; 1.3 nagłówek przyklejony, po przewinięciu kompaktowy ~60 px; 1.4 stopka 4 kolumny (Firma: logo + zdanie; Kontakt: tel., e-mail, adres, godziny `[do uzupełnienia]`; Usługi; Informacje: prywatność, cennik, mapa strony) z NIP/REGON; link „O firmie” w menu → `o-firmie.html` (stronę tworzy etap 7); U4 i U6 w nagłówku/stopce. **Nie ruszaj** przełącznika animacji w `cennik.html` (etap 3).
**Testy:** `npm run test:nawigacja`, `npm run verify`.

## Etap 2 — Strona główna (`ui/02-home`)
**Pliki:** `<main>` w `index.html`, `assets/css/home.css`, `assets/js/home.js`, `tests/home.*`.
**Zakres:** 2.1/2.6 HERO: pole „Twoja miejscowość” + przycisk; wynik z `madnetSprawdzZasieg`: zielony „Działamy w Twojej okolicy — wyślij zapytanie, potwierdzimy adres” / pomarańczowy „Ta miejscowość wymaga sprawdzenia — wyślij zapytanie, zweryfikujemy lokalizację” + przycisk do `cennik.html?miejscowosc=…#kontakt`; 2.2 scalić pasek atutów i „Dlaczego MAD-NET”, usunąć karty-cytaty (U11, U12 — każdy atut raz), proces zostaje; 2.3 bento — karta Internet wypełniona chipami LAN/FIBER/AIR i „Sprawdź dostępność”; 2.4 w kartach technologii tylko „do X Mbit/s” (X = maksimum z `PLAN_DATA`), bez cen; T.5 mapa bez odznaki GPS i współrzędnych (układ mapy bez zmian — 2.5 otwarte); U16 „Jak to działa” z placeholderami `[do uzupełnienia]` zamiast ogólników; U4, U6 w `<main>`; zdjęcie HERO bez zmian (8.3 otwarte).
**Testy:** `npm run test:home`, `npm run verify`.

## Etap 3 — Cennik i RACK (`ui/03-cennik`)
**Pliki:** `cennik.html` **poza** sekcją `#kontakt` i poza nagłówkiem/stopką, `assets/css/styles.css`, `hero*.css`, `sprzet-fiber.css`, `assets/js/cennik.js`, `hero-rack.js`, `sprzet-fiber.js`, `wybor-technologii.js`, testy RACK/portów/LED/v20/v21/oferta/pcb.
**Zakres:** 3.1 porządek w HERO (krótka etykieta, przyciski z etapu 0, bez liczników — R8/T.5); 0.6/0.9 tło PCB **bardzo delikatnie** rozmyte (~0,6 px), jasność ~70%, miękki szeroki czarny cień pod szafą + lekka czarna winieta przy krawędziach HERO, PCB czytelne; R1 panel nie zasłania boku szafy (**nie zmniejszaj szafy** — przesuń panel/kolumny); R2 odstęp tekst–szafa; R3 czytelne napisy na frontach (nazwa + liczba portów; drobne powiększ lub usuń); R4 logo zostaje na szafie i urządzeniach (wygląd — 3.7 otwarte, bez zmian); R5 etykiety panelu min. 12 px; R6 na telefonie panel technologii widoczny razem z szafą; R7 jedna podpowiedź przy szafie, tekst zależny od urządzenia („Wskaż port” / „Dotknij portu”) — T.6; R9 + 3.6 porty, przewody, karty i tabele generowane z `PLAN_DATA` (dowolna liczba pakietów; dane bez zmian), testy tras i kolizji; 3.2 hierarchia karty pakietu, nazwy bez zmian, usunąć „▣ 1 × SC/APC SIMPLEX”; 3.4 mechanizm etykiet „dla kogo” w danych pakietu z tymczasowym przypisaniem (najniższy „Na start”, najwyższy „Dla wymagających”, pośrednie „Dla rodziny” / „Praca i nauka zdalna”) — oznaczone w `STYL_TEKSTOW.md` jako do akceptacji; 3.5 opłaty jako widoczna tabela (aktywacja / sprzęt / serwis); U1 usunąć notatkę o prototypie; U8 okres umowy w RACK; U9 numeracja 1, 2, 3; 1.5 przełącznik „Animacje” z nagłówka cennika do stopki strony (logika w `cennik.js`/`hero-rack.js`).
**Testy:** `npm run test:browser` (całość — obejmuje porty, LED, fiber, v20/v21, oferta), `npm run verify`.

## Etap 4 — Formularz i wysyłka (`ui/04-formularz`)
**Pliki:** sekcja `<section id="kontakt">` w `cennik.html`, `assets/js/dostepnosc.js`, `assets/css/dostepnosc.css`, `api/walidacja.mjs`, `api/poczta.mjs`, `api/README.md`, `docs/etap-09/*` (jeśli trzeba), `tests/formularz.*`, `tests/backend*`.
**Zakres:** 4.1 dwie kolumny, prawa (mapa + wybrany adres) przyklejona przy przewijaniu; 4.2 mapa widoczna od razu; 4.3/4.6 pole „Preferowany kontakt” — **wielokrotny wybór** Telefon / SMS / E-mail + opcjonalna pora (rano / po południu / wieczorem), walidacja w `api/walidacja.mjs` i treść maili w `api/poczta.mjs`; 4.5 wstępna kwalifikacja z listy (`zasieg.js` po stronie przeglądarki; w backendzie ta sama lista jako moduł JSON/ESM w `api/`) — komunikat „wstępnie w zasięgu, wymaga potwierdzenia” w potwierdzeniu na stronie i w mailu do klienta (mail: obecny tekstowy szablon, rozszerzony o podsumowanie i wynik — wygląd 4.7 otwarty); 2.6 odczyt `?miejscowosc=`; U5 „MAD-NET”; U8 okres umowy; U15 komunikaty krótkie i zwykłe; T.2 jedno zastrzeżenie. Kontrakt API (`{ok,status,requestId}`) bez zmian; bez sekretów w repo.
**Testy:** `npm run test:formularz`, `npm run test:backend`, `npm run test:backend:e2e`, `npm run verify`.

## Etap 5 — Katalog usług (`ui/05-katalog`)
**Pliki:** `<main>` w `uslugi.html`, `assets/css/uslugi.css`.
**Zakres:** 5.2 pasek 5 skrótów pod nagłówkiem (przewijanie do usługi; na telefonie poziomo); U7 etykiety z nazwą sekcji zamiast „01 / MAD-NET”; U10 bez podpisów „fotografia ilustracyjna”; T.5 bez ozdobników; U6 ikony zamiast strzałek; układ zygzaka bez zmian (5.1 otwarte).
**Testy:** `npm run verify`, `node tests/responsywnosc.browser.mjs` (jeśli obejmuje katalog), kontrola 390/1440.

## Etap 6 — Podstrony usług (`ui/06-podstrony`)
**Pliki:** `<main>` w `internet.html`, `monitoring-alarmy.html`, `sieci-it.html`, `strony-www-hosting.html`, `instalacje-tv-sat.html`; `assets/css/oferta.css`, `internet-rack.css`, `assets/js/internet-rack.js`.
**Zakres:** 6.1 wspólny szablon: HERO + schemat → „Co robimy” (3–4 karty) → „Jak współpracujemy” (4 kroki, fakty `[do uzupełnienia]`) → FAQ → pasek kontaktu; 6.2 FAQ w kartach z „+”/„−”; 6.3 jeden pasek kontaktu (tel., e-mail, przycisk) z krótkim opisem pod nagłówkiem (np. „Opisz wskazówki odnośnie budynku, dojazdu czy innych informacji.”); U2 usunąć „wersji demonstracyjnej”; U7; U10 (monitoring bez zdjęcia serwerowni — do czasu ilustracji z etapu 8 bez zdjęcia albo neutralny blok); U13 „internet”; U14 makieta WWW pokazuje stronę MAD-NET, bez zastrzeżeń; T.2/T.5/T.6. Strona Internet: układ RACK/schemat/karty bez zmian (6.4 otwarte); bez sekcji specjalnych (6.5 otwarte).
**Testy:** `npm run verify`, testy przeglądarkowe dotyczące `internet.html` (v21/oferta — uruchom całe `npm run test:browser`).

## Etap 7 — Kontakt i O firmie (`ui/07-kontakt-o-firmie`)
**Pliki:** `kontakt.html` (`<main>`), nowy `o-firmie.html` (z nagłówkiem i stopką skopiowanymi z `index.html` w obecnej postaci — etap 9 wyrówna je po etapie 1), `scripts/build.mjs` (allowlista i znaczniki), nowy `assets/css/kontakt.css` (jeśli potrzebny), `tests/build.test.mjs`/`projekt.test.mjs` w zakresie allowlisty.
**Zakres:** 7.1 pełna strona Kontakt: karty (telefon 608 144 747, e-mail, adres), godziny `[do uzupełnienia]`, mapa dojazdu (link do map z adresem; bez wymyślonych współrzędnych), przycisk „Sprawdź dostępność internetu” (→ `cennik.html#kontakt`); U3 usunąć ramkę „Strona tymczasowa”; 7.2 strona „O firmie”: od 18 października 2013, adres, NIP, REGON, obszar działania (z `zasieg.js`), wartości (krótko, „my”), miejsca `[do uzupełnienia]` na historię i zdjęcia; **bez imienia/zdjęcia osoby** (7.4 otwarte); 7.3/U4.
**Testy:** `npm run verify`.

## Etap 8 — Grafika (`ui/08-grafika`)
**Pliki:** wyłącznie nowe pliki w `assets/img/` (np. `assets/img/mad-net-logo.svg`, `assets/img/uslugi/*.svg`) i `docs/ui-redesign/GRAFIKA.html` (galeria do akceptacji). **Nie zmieniaj żadnego HTML ani CSS stron.**
**Zakres:** 8.1 wektorowe odtworzenie logo z `assets/img/mad-net-logo.png` (przezroczyste tło, kształt możliwie 1:1, do akceptacji Taty); 8.2 pięć ilustracji usług w SVG w jednym stylu z RACK (ciemne tło, cienka kreska, czerwony akcent): internet (router/dom), monitoring (kamera na elewacji), sieci IT (szafa sieciowa), WWW (laptop ze stroną), TV/SAT (czasza na dachu). Galeria porównuje PRZED/PO. Podmianę odwołań robi etap 9.
**Testy:** pliki SVG poprawne (otwierają się w przeglądarce), `npm run verify`.

## Etap 9 — Scalanie i kontrola (orkiestrator)
Scalanie kolejno: 0 → 8 → 1 → 7 → 5 → 6 → 2 → 4 → 3 (od najmniejszego ryzyka konfliktu do największego). Po każdym scaleniu `npm run verify`; na końcu `npm run test:browser`, `npm run test:backend`, kontrola konsoli na 390/768/1024/1440. Wyrównanie nagłówka/stopki w `o-firmie.html` do etapu 1; podmiana ilustracji usług i logo na SVG (8.1/8.2) w HTML; push do `origin/main` po każdym udanym scaleniu.

## Prompt startowy dla agenta etapu N (do użycia ręcznie albo przez orkiestratora)

> Pracujesz w repozytorium MAD-NET (`C:\GitHub\Projects\MAD-NET` albo jego worktree). Wykonaj **Etap N** z pliku `docs/ui-redesign/WDROZENIE.md`: przeczytaj „Zasady wspólne”, „Wspólne kontrakty” i sekcję swojego etapu, a także `AGENTS.md`, `docs/ui-redesign/PLAN.md` (sekcje 5–7) i `docs/ui-redesign/STYL_TEKSTOW.md`. Zmieniaj wyłącznie pliki i fragmenty przypisane do etapu. Wdrażaj tylko decyzje wymienione w sekcji etapu; otwarte pytania zostaw bez zmian. Po pracy uruchom testy z sekcji etapu, popraw błędy, zrób merytoryczne commity na bieżącej gałęzi (bez push i bez scalania do main). Zakończ raportem: zmiany z ID decyzji, wyniki testów, rzeczy niezrobione, ryzyka scalania.

## Ustalenia po etapie 0 (obowiązują etapy 1–8)

- Komponenty fundamentu są we **wspólnym `assets/css/fundament.css`** (podłączony do wszystkich 9 stron przed `nawigacja.css`). Nie edytuj go w etapach 1–8 — w razie potrzeby nadpisz w arkuszu swojego etapu i opisz w raporcie. Klasy: `.mn-przycisk` (`--obrys`, `--maly`, `--pelny`, `--lan`, `--fiber`, `--air`), `.mn-ikona`, `.mn-link`, `.mn-przyciski`, `.mn-etykieta` (+ `.mn-etykieta__numer`), `.do-uzupelnienia`; tokeny `--madnet-*`. Szczegóły i przykłady: `STYL_TEKSTOW.md`.
- `assets/js/zasieg.js`: `window.MADNET_ZASIEG`, `window.madnetSprawdzZasieg(nazwa)` → `{status:'w-zasiegu'|'do-sprawdzenia', miejscowosc, technologie, tymczasowe}`; działa też w Node.
- Zamrożone testy porównań pikselowych/sum kontrolnych z poprzednich etapów zostały wycofane; zostaje test danych handlowych: wszystko w `assets/js/cennik.js` **przed** `const TITLES=` musi pozostać bajt w bajt (etap 3: etykiety „dla kogo” i inne nowe dane umieszczaj **po** `const TITLES=`).
- `tests/v20.browser.mjs` („Skok przycisk.y po wyborze FIBER: 612.25 → 606.25”) nie przechodził już przed etapem 0 — naprawia **etap 3**. Pozostałe testy przeglądarkowe przechodzą.
