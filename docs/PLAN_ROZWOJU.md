# Plan rozwoju MAD-NET po imporcie V18

Ostatnia weryfikacja: 2026-12-01 (przegląd repozytorium na `main` po scaleniu PR #8: kod, testy, dokumentacja etapów 07–10A). Legenda: `[x]` zrobione i potwierdzone w repo, `[~]` zrobione częściowo, `[ ]` do zrobienia. Pozycje oznaczone **(właściciel)** zależą od decyzji lub danych od właściciela MAD-NET.

## Zasada nadrzędna

Celem jest oficjalna witryna firmy, ale pierwszym krokiem **nie jest redesign od zera**. Wersja V18 jest bazą wizualną. Wprowadzać usprawnienia małymi commitami po sprawdzeniu działania na komputerze i telefonie.

## Stan na dziś

Strona ma 10 podstron, własny backend zapytań i rozbudowany zestaw testów przeglądarkowych (Node 24, Playwright, CI). **Do publikacji brakuje przede wszystkim rzeczy poza kodem:** decyzji o hostingu backendu i poczcie, treści prawnych, danych firmy (godziny, czasy realizacji, zdjęcia) i zgody właściciela. Strona w repozytorium nadal ma status „nie do publikacji”.

## Etap 0 — stabilny fundament

- [x] Przeniesienie V18 do `index.html`, `assets/css`, `assets/js`, `assets/img`.
- [x] Archiwum oryginalnego pliku (`docs/archiwum/`).
- [x] Lokalny podgląd z odświeżaniem, statyczny build (allowlista 10 stron + `assets`), testy i CI (GitHub Actions: `verify` → regresja przeglądarkowa).
- [x] Pierwszy commit i repozytorium GitHub (154 commity). Uwaga: repo jest **publiczne**, nie prywatne — patrz Etap 5.
- [x] Zgodność z oryginałem V18: potwierdzana testami regresji (V20/V21, HOME, integracja); zamrożone testy pikselowe z wcześniejszych etapów świadomie wycofano.

## Etap 1 — HERO RACK: jakość i realizm

- [x] Proporcje szafy, kąt 3D, mocowania, logo na szafie (etapy V20/V21, HERO V4, poprawki R1–R9).
- [x] Prawy panel technologii bez skoków layoutu, kolor LAN/FIBER/AIR; stabilna wysokość panelu mobilnego (R6).
- [x] Kontrolki działają niezależnie, tempo zależne od pakietu (testy `led`, `porty`, `rack-led`).
- [x] Hover, dotyk i klawiatura; przewijanie palcem nie podłącza urządzeń (decyzje w `DECYZJE.md`).
- [x] Układ desktop / tablet / mobile (testy `responsywnosc`, 9–11 szerokości).
- [x] `prefers-reduced-motion` obsłużone, jest też przełącznik animacji w stopce.
- [ ] Wykończenie logo na urządzeniach RACK — otwarta decyzja 3.7 rundy 4 **(właściciel)**.
- [ ] Formalny audyt kontrastu i czytelności napisów (WCAG) — patrz Etap 5.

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
- [ ] Zwarta lista pakietów i tabela na telefonie — decyzja 3.3 rundy 4 **(właściciel)**, potem kontrola portów i tras.

## Etap 4 — formularz i prawdziwe zapytania

- [x] Serwerowy moduł `api/` (Node + wbudowany SQLite + Nodemailer): walidacja, honeypot, limity, idempotencja, kolejka z odzyskiwaniem po restarcie, brak sekretów w repo (`api/.env.example`).
- [x] Testy bez prawdziwej poczty (`test:backend`, `test:backend:e2e`, lokalny SMTP/TLS).
- [x] Formularz: dwie kolumny, mapa od razu, preferowany kontakt (telefon / SMS / e-mail + pora), wstępna kwalifikacja zasięgu, miejscowość z HERO przez `?miejscowosc=`.
- [x] SMS: nie ma integracji i nie jest planowana — „SMS” to tylko preferowana forma kontaktu, którą zapytanie przekazuje obsłudze.
- [ ] **Hosting backendu** (własny Node / VPS / inny) — GitHub Pages nie uruchomi API **(właściciel)**. Bez tego formularz nie wyśle zapytań z produkcji.
- [ ] Skrzynka docelowa i konto SMTP (obecnie w kodzie `biuro@mad-net.pl`; propozycja `zapytania@mad-net.pl`), sekrety u administratora **(właściciel)**.
- [ ] Test rzeczywistej wiadomości do firmy i potwierdzenia do klienta; forma wiadomości (decyzja 4.7) **(właściciel)**.
- [ ] Ponowny audyt gotowości produkcyjnej: `docs/etap-09/09C-audyt-gotowosci.md` jest nieaktualny — powstał, gdy w kopii brakowało kodu 09B, który dziś jest w repo. Do sprawdzenia m.in. komunikaty „przyjęto” a „wysłano”, monitorowanie kolejki, kopie SQLite.
- [ ] Polityka prywatności i RODO: w stopce jest tylko `[do uzupełnienia: treść polityki prywatności]`; brak strony polityki, zasad retencji zapytań, klauzuli przy formularzu **(właściciel + prawnik)**.
- [ ] Zgodność z zasadami OpenStreetMap/Nominatim (limity zapytań, atrybucja, ewentualny własny dostawca); `test:home:mapa-online` sprawdza dostawców kafelków.

## Etap 4a — poprawki UI (rundy 1–3, etapy wdrożeniowe 0–8)

- [x] Fundament (`fundament.css`, tokeny, przyciski, etykiety, ikony), nowy nagłówek/menu/stopka (4 kolumny), strona główna z polem miejscowości, katalog usług, wspólny szablon 5 podstron, pełna strona Kontakt i nowa „O firmie”, jeden numer 608 144 747.
- [x] Mapa z obrysem obszaru działania i 38 miejscowościami (`zasieg.js`).
- [~] Grafika: powstały `mad-net-logo.svg` i ilustracje usług SVG, ale strony nadal używają PNG/JPG — podmiana po akceptacji galerii `GRAFIKA.html` **(właściciel)**.
- [~] Ikony: arkusz `IKONY.html` czeka na akceptację przed podmianą na stronach **(właściciel)**.
- [~] Czcionki Barlow/Inter: ustalone, ale brak plików w `assets/fonts` i brak `@font-face` — wymagają pobrania i self-hostingu (zgoda właściciela).
- [ ] Runda 4 ankiety UI (12 decyzji: T.1, T.7, 2.5, 3.3, 3.7, 4.4, 4.7, 5.1, 6.4, 6.5, 7.4, 8.3) — nic nie wdrożone **(właściciel)**.
- [ ] Uzupełnienie ok. 50 miejsc `[do uzupełnienia: …]` (godziny pracy, czasy odpowiedzi i realizacji F8–F10, historia firmy F7, zdjęcia, potwierdzenie technologii per miejscowość F11) **(właściciel)**. Lista `zasieg.js` ma flagę `tymczasowe: true`.

## Etap 5 — uruchomienie oficjalnej witryny

- [ ] Lighthouse i formalny audyt WCAG — jeszcze nie wykonane.
- [ ] SEO: jest `description` i `og:title`, brakuje `sitemap.xml`, `robots.txt`, `canonical`, danych strukturalnych (LocalBusiness) i podstron/treści dla miejscowości w zasięgu.
- [ ] Wydajność: ocena obrazów (JPG z etapu V18), cache, monitorowanie błędów.
- [ ] Hosting statyczny, domena, kopie, plan wycofania. Pages działa w trybie legacy z `main` (`/`); historia z PR #6 zawiera decyzje „F/G” o publikacji (`docs/FINAL_MERGE_2026-11-02.md`) — **stan Pages i domeny trzeba odczytać na żywo**, nie był sprawdzany w tej weryfikacji.
- [ ] Repo jest publiczne: potwierdzić, że materiały biznesowe (cztery pliki 4×3 z PR #3) nie są dłużej wystawione; zdecydować, czy repo ma zostać publiczne **(właściciel)**.
- [ ] Niestabilność CI „ERR_CONNECTION_CLOSED” w teście oferty (bramka C) pozostaje niepotwierdzona; obserwować w kolejnych przebiegach.
- [ ] Kontrola ostatecznej treści i zgoda właściciela MAD-NET na publikację.

## Najbliższe kroki (kolejność)

1. Decyzje właściciela: hosting + SMTP + skrzynka (odblokowuje Etap 4), runda 4 ankiety UI, oficjalny cennik.
2. Treści: polityka prywatności, dane do `[do uzupełnienia]`, potwierdzenie listy zasięgu.
3. Kod bez blokad: `sitemap.xml`/`robots.txt`/`canonical`, Lighthouse + WCAG z poprawkami, self-hosting czcionek (po zgodzie), ponowny audyt backendu.
4. Podmiana logo i ilustracji SVG oraz ikon po akceptacji.
5. Pełna regresja (`npm run test:pelny`), publikacja po zgodzie właściciela.

## Uwaga o weryfikacji

Status wynika z przeglądu kodu, dokumentacji i historii Git. W tej sesji **nie uruchamiano** pełnych testów: środowisko ma Node 22 bez zainstalowanych zależności (`npm run verify` zatrzymuje się na brakujących `nodemailer` i `playwright-core`; projekt wymaga Node 24.17+). Pozycje `[x]` opierają się na istnieniu kodu, testów i raportów, nie na bieżącym przebiegu.
