# Plan rozwoju MAD-NET po imporcie V18

Ostatnia weryfikacja: 2026-12-14 (przegląd `main` na f49fc7d — bez nowych zmian funkcjonalnych od 2026-12-11; wcześniej 2026-12-11 po decyzjach rundy 4 i PR #9). Legenda: `[x]` zrobione i potwierdzone w repo, `[~]` zrobione częściowo, `[ ]` do zrobienia. Pozycje oznaczone **(właściciel)** zależą od decyzji lub danych od właściciela MAD-NET.

## Zasada nadrzędna

Celem jest oficjalna witryna firmy, ale pierwszym krokiem **nie jest redesign od zera**. Wersja V18 jest bazą wizualną. Wprowadzać usprawnienia małymi commitami po sprawdzeniu działania na komputerze i telefonie.

## Stan na dziś

Strona ma 11 podstron (od 2026-12-11 także „Mapa strony”), własny backend zapytań i rozbudowany zestaw testów przeglądarkowych (Node 24, Playwright, CI). **Do publikacji brakuje przede wszystkim rzeczy poza kodem:** decyzji o hostingu backendu i poczcie, treści prawnych, danych firmy (godziny, czasy realizacji, zdjęcia) i zgody właściciela. Strona w repozytorium nadal ma status „nie do publikacji”.

## Etap 0 — stabilny fundament

- [x] Przeniesienie V18 do `index.html`, `assets/css`, `assets/js`, `assets/img`.
- [x] Archiwum oryginalnego pliku (`docs/archiwum/`).
- [x] Lokalny podgląd z odświeżaniem, statyczny build (allowlista 11 stron + `assets`), testy i CI (GitHub Actions: `verify` → regresja przeglądarkowa).
- [x] Pierwszy commit i repozytorium GitHub (154 commity). Uwaga: repo jest **publiczne**, nie prywatne — patrz Etap 5.
- [x] Zgodność z oryginałem V18: potwierdzana testami regresji (V20/V21, HOME, integracja); zamrożone testy pikselowe z wcześniejszych etapów świadomie wycofano.

## Etap 1 — HERO RACK: jakość i realizm

- [x] Proporcje szafy, kąt 3D, mocowania, logo na szafie (etapy V20/V21, HERO V4, poprawki R1–R9).
- [x] Prawy panel technologii bez skoków layoutu, kolor LAN/FIBER/AIR; stabilna wysokość panelu mobilnego (R6).
- [x] Kontrolki działają niezależnie, tempo zależne od pakietu (testy `led`, `porty`, `rack-led`).
- [x] Hover, dotyk i klawiatura; przewijanie palcem nie podłącza urządzeń (decyzje w `DECYZJE.md`).
- [x] Układ desktop / tablet / mobile (testy `responsywnosc`, 9–11 szerokości).
- [x] `prefers-reduced-motion` obsłużone, jest też przełącznik animacji w stopce.
- [x] Wykończenie logo na urządzeniach RACK — decyzja 3.7 rundy 4 (2026-12-17): wygenerowana blaszka `assets/img/rack-blaszka-logo.svg` (czerniony, szczotkowany metal, logo w oryginalnych kolorach) nałożona na trzy urządzenia w `cennik.html` i `internet.html`; `hero-rack.png` bez zmian.
- [~] Audyt kontrastu i podstaw dostępności (WCAG AA) — automatyczny przegląd 11 stron na 1440 i 390 px: `scripts/audyt-dostepnosci.mjs` (2026-12-11: 0 uwag po poprawce kontrastu „Wczytaj mapę” i przełącznika Dom/Firma). Pomija tekst na tłach z gradientem/zdjęciem — te sprawdzić ręcznie; formalny audyt i Lighthouse — patrz Etap 5.

## Etap 2 — silnik połączeń / cable management

- [x] Routing ortogonalny z zaokrąglonymi zakrętami (promienie łuków LAN 12 px, FIBER 14 px).
- [x] Poprawne wejścia gniazd, także w dolnym rzędzie; zero przecięć wnętrz kart (`fiber-kolizje`, `geometria-rack`).
- [x] Sekwencja: wtyczka → scroll do środka widoku → podłączenie; animacja prowadzenia przewodu LAN.
- [x] AIR: kropki po tych samych trasach z tempem zależnym od szybkości.
- [x] Testy tras: 286 tras, 112 wyborów bez skoku geometrii, dowolna liczba pakietów (`pakiety-dowolne`).
- [ ] Kontrola przewodów po zmianie liczby pakietów na 4 na technologię — osobny etap po danych od Taty **(właściciel)**.

## Etap 3 — cennik i czytelność

- [x] Karta pakietu, etykiety „dla kogo”, widoczna tabela opłat, okres umowy (24 / 12 miesięcy / bez okresu).
- [x] Strona gotowa na dowolną liczbę pakietów (jedna lista `PLAN_DATA` → karty, tabele, porty, przewody).
- [x] Powiązanie wybranego pakietu z formularzem (`dostepnosc.js`, wielokrotny wybór technologii i pakietów).
- [ ] Przegląd pakietów, cen i okresów z oficjalnym cennikiem; „Wycena indywidualna” przy bezterminowych **(właściciel)**. Ceny nie są zmieniane bez weryfikacji (chroni je test danych handlowych).
- [ ] Zmiana oferty na 4 pakiety na technologię (obecnie LAN 5, FIBER 3, AIR 5) **(właściciel)**.
- [x] Decyzja 3.3 rundy 4: „kompaktowa lista” odrzucona — na telefonie zostają karty z podłączanymi, migającymi portami.
- [ ] Układ tych kart na telefonie: w rundzie 5 (3.8) podoba się przewijanie pełnych kart w bok, ale trzeba sprawdzić podłączanie przewodów — pytanie 3.13 rundy 6 (rekomendacja: prototyp) **(właściciel)**.
- [ ] Nowy cennik: kształt drabinki (większy skok A→B niż B→C, D dla najbardziej wymagających) i pakiet z opieką wliczoną w cenę — pytania 3.10–3.12 rundy 6 **(Tata)**.

## Etap 4 — formularz i prawdziwe zapytania

- [x] Serwerowy moduł `api/` (Node + wbudowany SQLite + Nodemailer): walidacja, honeypot, limity, idempotencja, kolejka z odzyskiwaniem po restarcie, brak sekretów w repo (`api/.env.example`).
- [x] Testy bez prawdziwej poczty (`test:backend`, `test:backend:e2e`, lokalny SMTP/TLS).
- [x] Formularz: dwie kolumny, mapa od razu, preferowany kontakt (telefon / SMS / e-mail + pora), wstępna kwalifikacja zasięgu, miejscowość z HERO przez `?miejscowosc=`.
- [x] SMS: nie ma integracji i nie jest planowana — „SMS” to tylko preferowana forma kontaktu, którą zapytanie przekazuje obsłudze.
- [ ] **Hosting backendu** (własny Node / VPS / inny) — GitHub Pages nie uruchomi API **(właściciel)**. Bez tego formularz nie wyśle zapytań z produkcji.
- [ ] Skrzynka docelowa i konto SMTP (obecnie w kodzie `biuro@mad-net.pl`; propozycja `zapytania@mad-net.pl`), sekrety u administratora **(właściciel)**.
- [ ] Test rzeczywistej wiadomości do firmy i potwierdzenia do klienta; forma wiadomości (decyzja 4.7) **(właściciel)**.
- [x] Ponowny audyt gotowości produkcyjnej (2026-12-17): [`docs/etap-09/09C-audyt-gotowosci.md`](etap-09/09C-audyt-gotowosci.md). Kod gotowy do wdrożenia próbnego. Poprawiono wyczerpywanie limitu globalnego przez jeden adres IP; dodano wiek najstarszego zgłoszenia w `status` i polecenie `kopia` (VACUUM INTO). Produkcję blokują decyzje właściciela: hosting z Node 24 (F19), SMTP i skrzynka (F5), retencja, kopie, alarm, polityka prywatności.
- [ ] Polityka prywatności i RODO: w stopce jest tylko `[do uzupełnienia: treść polityki prywatności]`; brak strony polityki, zasad retencji zapytań, klauzuli przy formularzu **(właściciel + prawnik)**.
- [ ] Zgodność z zasadami OpenStreetMap/Nominatim (limity zapytań, atrybucja, ewentualny własny dostawca); `test:home:mapa-online` sprawdza dostawców kafelków.

## Etap 4a — poprawki UI (rundy 1–3, etapy wdrożeniowe 0–8)

- [x] Fundament (`fundament.css`, tokeny, przyciski, etykiety, ikony), nowy nagłówek/menu/stopka (4 kolumny), strona główna z polem miejscowości, katalog usług, wspólny szablon 5 podstron, pełna strona Kontakt i nowa „O firmie”, jeden numer 608 144 747.
- [x] Mapa z obrysem obszaru działania i 38 miejscowościami (`zasieg.js`).
- [~] Grafika: powstały `mad-net-logo.svg` i ilustracje usług SVG, ale strony nadal używają PNG/JPG — podmiana po akceptacji galerii `GRAFIKA.html` **(właściciel)**.
- [~] Ikony: arkusz `IKONY.html` czeka na akceptację przed podmianą na stronach **(właściciel)**.
- [~] Czcionki Barlow/Inter: ustalone, ale brak plików w `assets/fonts` i brak `@font-face` — wymagają pobrania i self-hostingu (zgoda właściciela).
- [x] Runda 4 ankiety UI rozstrzygnięta 2026-12-03 (`docs/ui-redesign/decyzje/runda-4.md`, `10A-DECYZJE.md`): 10 z 12 decyzji, 6.4 pominięta, 4.4 czeka na Tatę.
- [x] Strona „Mapa strony” (`mapa-strony.html`) zamiast placeholdera w stopce wszystkich stron (2026-12-11).
- [x] Wdrożone 2026-12-11 (decyzje rundy 4 niezależne od rundy 5):
  - T.1 — nagłówki H2 strony głównej i cennika: czerwona część to fakt albo zwykły nagłówek (zasada w `STYL_TEKSTOW.md` §7); hasła HERO czekają na rundę 5.
  - 2.5 — mapa obszaru na całą szerokość sekcji, 38 miejscowości jako chipy pod mapą; chip przybliża miejscowość (pinezka na mapie zachowuje skalę).
  - 4.7 — potwierdzenie dla klienta także w HTML: list, logo-napis MAD-NET, przyciski „Zadzwoń 608 144 747” i „Zobacz cennik” (`api/poczta.mjs`, test ucieczki znaków).
  - 5.1 — katalog usług: zygzak, mniejsze zdjęcia, po 3 punkty „co obejmuje”.
  - 6.5 — po jednej sekcji specjalnej: Monitoring „ile kamer”, Sieci IT schemat dom/firma, WWW „ta strona jako przykład”, TV/SAT dobór anteny (`assets/js/sekcje-specjalne.js`); Internet — szafa RACK (bez zmian).
  - 7.4 — O firmie: Grzegorz Madej, miejsce na kilka zdań (F7) i na grafikę z logo zamiast zdjęcia osoby (7.5).
  - F8 — „Odpowiadamy w ciągu 2 dni roboczych” zamiast placeholderów na 6 stronach i w mailu. F14 — sprawdzone: brak marek sprzętu na stronach.
- [x] 3.7 — logo na urządzeniach RACK: właściciel nie ma grafiki wzorcowej, więc 2026-12-17 wygenerowano ją (`assets/img/rack-blaszka-logo.svg`).
- [x] F12 — zdjęcie `usluga-anteny.jpg` (czasza z logo) zastąpione 2026-12-17 ilustracją `assets/img/uslugi/tv-sat.svg` na stronie głównej i w katalogu usług (plik zdjęcia został tylko w galerii `GRAFIKA.html` jako „przed”).
- [x] Runda 5 ankiety UI rozstrzygnięta 2026-12-15 (`docs/ui-redesign/decyzje/runda-5.md`): 18 z 21 odpowiedzi. Wdrożone tego dnia: hasła HERO H.1–H.5 i 6.6, 9 głównych miejscowości + „Pokaż wszystkie 38” (2.7), mail z „Co dalej” i „Jak przygotować się do rozmowy” (4.8); 4.4 — SeoHost.
- [~] Runda 6 ankiety UI (`ANKIETA_UI_R6.html`), część 1 rozstrzygnięta 2026-12-16 (`docs/ui-redesign/decyzje/runda-6.md`): 3.11 — każdy pakiet w wersji Standard i Z opieką; 3.12 — opieka = przyjazdy, priorytet, router, coroczna zmiana sieci (raczej rabaty niż „za darmo”, do potwierdzenia z Tatą); 3.13 — prototyp A/B gotowy (`docs/ui-redesign/prototypy/3.13-przewijanie-kart.html`); 8.4 — przejście + snop → nowe pytanie 8.6 (4 wizualizacje, latarnia z lewej/prawej). Czeka: 3.10, 5.4, 6.4, 6.7–6.10, 7.5, 7.6, 8.5/8.6 i wynik prototypu **(właściciel / Tata)**.
- [x] 7.5 — „O firmie” zamiast zdjęcia osoby (2026-12-17): właściciel nie ma zdjęć, więc wdrożono rekomendowany wariant A — render tabliczki z logo na czernionym, szczotkowanym metalu `assets/img/o-firmie-tabliczka.svg` (spójny z 3.7). Do zmiany, jeśli Tata wybierze inaczej.
- [ ] Uzupełnienie ok. 37 miejsc `[do uzupełnienia: …]` (stan 2026-12-14; było ok. 50) (godziny pracy, czasy odpowiedzi i realizacji F8–F10, historia firmy F7, zdjęcia, potwierdzenie technologii per miejscowość F11) **(właściciel)**. Lista `zasieg.js` ma flagę `tymczasowe: true`.

## Etap 5 — uruchomienie oficjalnej witryny

- [~] Lighthouse 12 (2026-12-15, `dist/` serwowane lokalnie, Chromium headless; mobile + desktop): SEO 100 na wszystkich mierzonych stronach, Best Practices 96–100, Dostępność 96–100 (po poprawkach cennik 100: poprawione nazwy dostępne portów — `50Mb/s, Port 1, …` zamiast „Port 1 1” — i `role="region"` mapy). Wydajność: kontakt 99–100, home 86 (mobile) / 100 (desktop), internet 74 / 90, cennik 72 / 78 — LCP rośnie głównie przez obraz szafy. Do zrobienia: (1) `assets/img/hero-rack.png` (1,9 MB) i osadzony PNG w `hero-rack-baza.svg` (2,5 MB) → WebP/AVIF; **oba pliki mają osadzone dane C2PA (Content Credentials) — konwersja je usuwa, wymaga decyzji właściciela**; wersja bezstratna WebP ma 1,1–1,3 MB (−35–45%), stratna q95 ok. 270 KB, ale z widocznymi różnicami na drobnych krawędziach; (2) kompresja tekstu i nagłówki cache na hostingu (symulowane 258 KiB i ok. 5 MB do zaoszczędzenia przy kolejnych odwiedzinach); (3) miniaturyzacja CSS/JS, nieużywany CSS (ok. 94 KiB); (4) małe cele dotykowe punktów mapy na home (desktop); (5) `width`/`height` logo w karcie urządzenia. Brak jeszcze testów z czytnikiem ekranu i pomiaru na rzeczywistym hostingu.
- [~] SEO i widoczność w odpowiedziach AI (2026-12-15, `scripts/seo.mjs`, generowane w buildzie): `canonical`, Open Graph, `robots.txt` (wszystkie roboty dopuszczone), `sitemap.xml`, `llms.txt`, dane strukturalne JSON-LD (LocalBusiness z listą miejscowości, WebPage, BreadcrumbList, Service, FAQPage z widocznych pytań). Adres bazowy z `MADNET_URL` (domyślnie `https://mad-net.pl`) — **po potwierdzeniu domeny zbudować z właściwym adresem**. Ulica (adres domowy) i ceny nie trafiają do danych strukturalnych. Zostaje: treść pod pytania klientów (np. „internet światłowodowy w Rewalu”) i podstrony miejscowości po potwierdzeniu listy zasięgu F11 **(właściciel)**, `lastmod`, weryfikacja w Google Search Console i Bing Webmaster po uruchomieniu.
- [~] Audyt wydajności, dostępności, praktyk i SEO (2026-12-17): [`docs/audyt-2026-12/RAPORT.md`](audyt-2026-12/RAPORT.md), skrypt `scripts/audyt-strony.mjs` (zamiennik Lighthouse bez pobierania pakietów; kontrast mierzony także na gradientach i zdjęciach). Poprawiono: podwójne pobieranie obrazu szafy w cenniku (−2,55 MB, LCP na telefonie 9,0 → 6,8 s, wygląd bez zmian), kontrast numeru telefonu w sekcji kontaktu, okruszki „Strona główna”. Dostępność 100 na wszystkich stronach. **Do decyzji:** WebP dla `hero-rack.png` (LCP strony Internet 11,8 s), tekst z cieniem na kolorze FIBER i mapie, „Start” w menu, cache na hostingu.
- [ ] Wydajność: monitorowanie błędów na produkcji.
- [ ] Hosting statyczny, domena, kopie, plan wycofania. Pages działa w trybie legacy z `main` (`/`); historia z PR #6 zawiera decyzje „F/G” o publikacji (`docs/FINAL_MERGE_2026-11-02.md`) — **stan Pages i domeny trzeba odczytać na żywo**, nie był sprawdzany w tej weryfikacji.
- [ ] Repo jest publiczne: potwierdzić, że materiały biznesowe (cztery pliki 4×3 z PR #3) nie są dłużej wystawione; zdecydować, czy repo ma zostać publiczne **(właściciel)**.
- [ ] Niestabilność CI „ERR_CONNECTION_CLOSED” w teście oferty (bramka C) pozostaje niepotwierdzona; obserwować w kolejnych przebiegach.
- [ ] Kontrola ostatecznej treści i zgoda właściciela MAD-NET na publikację.

## Najbliższe kroki (kolejność)

1. Decyzje właściciela: hosting + SMTP + skrzynka (odblokowuje Etap 4; kandydat SeoHost — F15), runda 6 ankiety UI, wybór nowego cennika i pakietu z opieką (3.10–3.12: LAN do 150, FIBER do 600, AIR do 150 Mbit/s).
2. Treści: polityka prywatności, dane do `[do uzupełnienia]`, potwierdzenie listy zasięgu.
3. Kod bez blokad: self-hosting czcionek (po zgodzie). Audyt stron i backendu zrobione 2026-12-17 — zostały decyzje z raportów.
4. Podmiana logo i ilustracji SVG oraz ikon po akceptacji.
5. Pełna regresja (`npm run test:pelny`), publikacja po zgodzie właściciela.

## Uwaga o weryfikacji

Status wynika z przeglądu kodu, dokumentacji i historii Git. W tej sesji **nie uruchamiano** pełnych testów: środowisko ma Node 22 bez zainstalowanych zależności (`npm run verify` zatrzymuje się na brakujących `nodemailer` i `playwright-core`; projekt wymaga Node 24.17+). Pozycje `[x]` opierają się na istnieniu kodu, testów i raportów, nie na bieżącym przebiegu.
