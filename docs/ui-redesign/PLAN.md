# MAD-NET — plan poprawek UI (czytelność i estetyka)

Status: **rundy 1–3 zamknięte, trwa runda 4 ([ANKIETA_UI_R4.html](ANKIETA_UI_R4.html), budowana skillem /generuj-ankiete-abcd). Nic nie jest jeszcze wdrażane.** Runda 1: [ANKIETA_UI.html](ANKIETA_UI.html), wynik w [decyzje/runda-1.md](decyzje/runda-1.md), streszczenie w sekcji 5. Runda 2 (pytania otwarte, nowe pytania, poprawki RACK, fakty od Taty): [ANKIETA_UI_R2.html](ANKIETA_UI_R2.html). Wycinki obecnego wyglądu: [przed/](przed/).

Analiza objęła 9 stron (`index`, `cennik`, `uslugi`, `internet`, `monitoring-alarmy`, `sieci-it`, `strony-www-hosting`, `instalacje-tv-sat`, `kontakt`) na szerokościach 1440 px i 390 px.

## 1. Co działa dobrze (zostawiamy)

- Ciemny motyw z czerwonym akcentem i kolorami technologii (LAN czerwony, FIBER `#FF7B19`, AIR niebieski) — rozpoznawalny i spójny z logo.
- HERO RACK 3D na cenniku i stronie Internet — najmocniejszy element strony, zatwierdzony punkt odniesienia.
- Schematy SVG na podstronach usług (strefy ochrony, sieć LAN, makiety WWW) — czytelne i „firmowe”.
- Wspólne menu z rozwijaną listą usług, breadcrumbs, mapa regionu z realnymi współrzędnymi.

## 2. Najważniejsze problemy (audyt)

| # | Problem | Gdzie | Wpływ |
|---|---|---|---|
| P1 | Logo ma **czarny prostokąt** zamiast przezroczystego tła (PNG bez kanału alfa, 679 px) | nagłówek i stopka, wszystkie strony | widoczny „naklejony” kwadrat, wygląda nieprofesjonalnie |
| P2 | Brak własnego kroju pisma — `Inter` nie jest ładowany, więc Windows pokazuje Segoe UI Black, a telefon Roboto/SF. Do tego mocno ujemny `letter-spacing` (do −0,07 em) | wszystkie nagłówki | litery zlewają się („Trzy drogi”), strona wygląda inaczej na każdym urządzeniu |
| P3 | Dużo tekstu 10–12 px w szarym kolorze | etykiety, opisy kart, stopka, przypisy cennika | słaba czytelność, szczególnie dla starszych klientów |
| P4 | Trzy różne style etykiet sekcji: `▌ INTERNET MAD-NET`, `▌▌ 01 / CENNIK`, `01 / MAD-NET` (mono) | home / cennik / podstrony | brak spójności; „01 / MAD-NET” nic nie mówi |
| P5 | Różne przyciski i strzałki (`→ ↗ ↘`), różne wysokości i grubości | cały serwis | chaos wizualny, niejasne co jest linkiem zewnętrznym |
| P6 | Zdjęcia usług 516×420 px, rozmyte, z **wtopionymi ikonami** w rogu; na monitoringu użyto zdjęcia serwerowni z IT | home, katalog, podstrony | niska jakość, powtórzenia, ikona dubluje się z ikoną karty |
| P7 | Trzy sekcje mówią to samo („lokalnie, bez procedur”): pasek atutów, „Dlaczego MAD-NET”, karty-cytaty | strona główna | strona dłuższa niż trzeba; karty z cudzysłowem wyglądają jak opinie klientów, choć nimi nie są |
| P8 | Duża karta „Internet” ma pustą przestrzeń pod opisem | siatka usług na home | wygląda na niedokończoną |
| P9 | Mobilny nagłówek: czerwony kwadrat tylko ze strzałką `↗` | telefon, wszystkie strony | nie wiadomo, co robi |
| P10 | Stopka bez danych firmy (adres, godziny, telefon, NIP, prywatność) | wszystkie strony | klient musi szukać kontaktu |
| P11 | Dwa różne numery: `91 387 45 00` (home, podstrony) i `608 144 747` (cennik, formularz) | home vs cennik | dezorientacja — wymaga decyzji |
| P12 | Karta pakietu: nazwa, prędkość i cena konkurują wielkością; „Na zapytanie” obok ceny | cennik | trudno szybko porównać |
| P13 | Na telefonie 5 kart LAN jedna pod drugą (~2 ekrany na technologię) | cennik 390 px | długie przewijanie |
| P14 | Opłaty jednorazowe schowane w zwiniętym akordeonie | cennik | „Bez zgadywania”, a trzeba klikać |
| P15 | Formularz: lewa kolumna długa, prawa (mapa) kończy się wcześniej — duża pusta plama | cennik #kontakt | nierówny układ |
| P16 | Katalog usług: zygzak z dużymi zdjęciami, mało treści przy każdej usłudze | uslugi.html | dużo przewijania, mało informacji |
| P17 | Podstrony: proste FAQ (trójkąt + tekst), słaby pasek CTA na końcu, powtórzone karty LAN/FIBER/AIR na stronie Internet | 5 podstron | „surowy” wygląd końcówki strony |
| P18 | „O firmie” prowadzi do sekcji na home; Kontakt to strona tymczasowa | menu | brak miejsca na historię firmy i dane kontaktowe |

### 2a. Ślady „strony z generatora” (AI-slop)

Strona ma nie zdradzać, że teksty i układ powstały z pomocą AI. Audyt tekstów 9 stron:

| # | Wzorzec | Skala | Pytanie |
|---|---|---|---|
| P19 | Nagłówki-formułki „Krótko. **Na czerwono.**” („Trzy drogi. Jeden kontakt.”, „Twój pakiet. Twoje tempo.”) | ok. 20 sekcji | T.1 |
| P20 | Zastrzeżenia: „dostępność potwierdzamy indywidualnie”, „schemat poglądowy”, „fotografia ilustracyjna”, „nie przedstawia portfolio” | ok. 20 razy | T.2 |
| P21 | Ogólniki bez faktów („Zakres rozwiązania należy ustalić przed doborem urządzeń”), ok. 55 długich myślników | wszystkie podstrony | T.3 |
| P22 | Ikony ze znaków Unicode (✦ ▣ ◉ ◔ ⌖ ☎ ↗ ↘), różne na każdym systemie | cały serwis | T.4 |
| P23 | Ozdobniki: poświaty, odznaka „RZECZYWISTE WSPÓŁRZĘDNE GPS”, liczniki, legenda kolorów | home, cennik | T.5 |
| P24 | Strona tłumaczy własny interfejs („Najedź na port…”, „Diody ACT… pokazują tempo…”) | cennik | T.6 |
| P25 | Brak rzeczy prawdziwych: zdjęć ludzi, realizacji, adresu, NIP, roku założenia | cały serwis | T.7 |

**Zasada wdrożenia (część T):** etap 0 spisuje reguły w `docs/ui-redesign/STYL_TEKSTOW.md` (nagłówki, zastrzeżenia, ton, ikony, słownik: MAD-NET, Mbit/s, „internet” małą literą). Każdy etap 2–7 poprawia teksty **we własnych plikach** — bez osobnej gałęzi, żeby nie było konfliktów w długich liniach HTML. Miejsca na fakty od Taty oznaczamy `[w nawiasach]` i nie wymyślamy ich.

### 2b. Usterki logiczne (bez pytań, do poprawy w etapach)

16 pozycji (U1–U16) jest w ankiecie, w zakładce „Usterki”. Najważniejsze:
- teksty robocze widoczne dla klienta: „…zaktualizować dane w prototypie przed publikacją” (cennik), „Formularz w obecnej wersji demonstracyjnej…” (internet), „Strona tymczasowa” (kontakt);
- niespójności: „Mad-Net” / „MAD-NET”, dwa numery i trzy zapisy telefonu, ↗ przy ok. 50 linkach wewnętrznych, różne nazwy okresu umowy w RACK i w formularzu, numeracja „01A”;
- karty z cudzysłowem udające opinie i te same atuty w czterech sekcjach strony głównej.

## 3. Etapy (gałęzie)

Zasada: **każdy etap ma własny zakres plików**, żeby gałęzie dało się robić równolegle i scalić bez konfliktów. Etap 0 idzie pierwszy (fundament, z którego korzystają pozostałe), etap 9 na końcu.

```
main ── ui/00-fundament ──┬── ui/01-nawigacja ─────────┐
                          ├── ui/02-home ──────────────┤
                          ├── ui/03-cennik ────────────┤
                          ├── ui/04-formularz ─────────┤
                          ├── ui/05-katalog ───────────┼── ui/09-scalenie-qa ── main ── push origin
                          ├── ui/06-podstrony ─────────┤
                          ├── ui/07-kontakt-o-firmie ──┤
                          └── ui/08-grafika ───────────┘
```

| Etap | Gałąź | Zakres | Pliki „własne” (tylko ten etap je zmienia) | Problemy |
|---|---|---|---|---|
| **0. Fundament** *(sekwencyjny)* | `ui/00-fundament` | krój pisma (self-hosted), skala nagłówków, min. rozmiary i kontrast tekstu, jeden styl etykiet sekcji, jeden system przycisków i strzałek, stonowanie linii PCB | nowy `assets/css/fundament.css`, `assets/fonts/`, `<link>` w `<head>` 9 stron, tokeny `--madnet-*` | P2–P5 |
| **T. Teksty i autentyczność** *(przekrojowo)* | — (zasady w `ui/00-fundament`) | reguły tekstów i ikon; wdrożenie w etapach 2–7 w ich własnych plikach | `docs/ui-redesign/STYL_TEKSTOW.md` | P19–P25, U1–U16 |
| **1. Nawigacja i stopka** | `ui/01-nawigacja` | nagłówek (zachowanie przy przewijaniu), dropdown usług, mobilny przycisk akcji, rozbudowana stopka | `nawigacja.css`, `nawigacja.js`, bloki `<header>` i `<footer>` w 9 HTML | P9, P10 |
| **2. Strona główna** | `ui/02-home` | HERO, karty technologii, siatka usług, scalenie powtarzających się sekcji, mapa, sekcja kontaktu | `<main>` w `index.html`, `home.css`, `hero.css`, `home.js` | P7, P8 |
| **3. Cennik** | `ui/03-cennik` | porządek w HERO (bez zmian RACK), karta pakietu, pakiety na telefonie, tabela, opłaty | sekcje HERO/cennik/opłaty w `cennik.html`, `styles.css` (bez reguł formularza), prezentacyjne fragmenty `cennik.js` — **bez zmian trasowania przewodów** | P12–P14 |
| **4. Formularz dostępności** | `ui/04-formularz` | układ kolumn, mapa opcjonalna, akcja zastępcza do czasu uruchomienia wysyłki | sekcja `#kontakt` w `cennik.html`, nowy `assets/css/formularz.css`, warstwa UI `dostepnosc.js` | P15 |
| **5. Katalog usług** | `ui/05-katalog` | układ katalogu i treść przy każdej usłudze | `<main>` w `uslugi.html`, `uslugi.css` (część katalogu) | P16 |
| **6. Podstrony usług** | `ui/06-podstrony` | wspólny szablon sekcji, FAQ, pasek CTA, porządek na stronie Internet | `<main>` w 5 podstronach, `oferta.css`, `internet-rack.css` (tylko układ) | P17 |
| **7. Kontakt i O firmie** | `ui/07-kontakt-o-firmie` | pełna strona Kontakt, opcjonalnie nowa strona „O firmie”, ujednolicenie telefonu | `kontakt.html`, nowy `o-firmie.html`, allowlista w `scripts/build.mjs`, test nawigacji | P11, P18 |
| **8. Grafika i zdjęcia** | `ui/08-grafika` | logo z przezroczystym tłem / SVG, zdjęcia usług w jednym stylu i wysokiej rozdzielczości, HERO | wyłącznie `assets/img/` — **te same nazwy plików**, więc zero zmian w HTML | P1, P6 |
| **9. Scalenie i QA** *(sekwencyjny)* | `ui/09-scalenie-qa` | scalanie, `npm run verify`, `npm run test:browser`, zrzuty 390/768/1024/1440, galeria PRZED/PO do akceptacji, push | — | wszystkie |

### Punkty styku (żeby uniknąć konfliktów)

- **HTML ma bardzo długie linie** (np. cały `<main>` w jednej linii). Dlatego: etap 1 zmienia tylko linie nagłówka/stopki, etapy 2–7 tylko `<main>`. Nowe `<link>` do CSS dodaje wyłącznie etap 0; etap 4 dopisuje `formularz.css` w `cennik.html` w osobnej linii.
- **Link „O firmie” w menu** (jeśli powstanie `o-firmie.html`): zmienia go etap 1 według ustalonej z góry nazwy pliku `o-firmie.html`; etap 7 tworzy stronę.
- **Numer telefonu**: decyzja (pytanie 7.3) obowiązuje wszystkie etapy; zamianę numerów w treści robi etap, który jest właścicielem danego fragmentu.
- **Cennik**: etapy 3 i 4 dzielą `cennik.html` — etap 3 nie dotyka sekcji `#kontakt`, etap 4 nie dotyka niczego powyżej niej.
- Ceny, liczba pakietów (LAN 5 / FIBER 3 / AIR 5), wygląd urządzeń RACK, porty i trasowanie przewodów — **bez zmian** we wszystkich etapach.

### Kolejność scalania (etap 9)

`00` (już w main) → `08-grafika` → `01-nawigacja` → `02-home` → `05-katalog` → `06-podstrony` → `07-kontakt-o-firmie` → `03-cennik` → `04-formularz`. Po każdym scaleniu `npm run verify`; na końcu `npm run test:browser`, galeria PRZED/PO i push `origin/main`.

### Definicja „gotowe” dla każdego etapu

1. Zrzuty PRZED/PO na 390 / 768 / 1024 / 1440 px.
2. `npm run verify` + testy przeglądarkowe danego obszaru, brak błędów JS w konsoli.
3. Hover, dotyk, klawiatura, `prefers-reduced-motion`.
4. Merytoryczny commit na gałęzi etapu; bez merge do `main` przed akceptacją.

## 4. Co jest potrzebne od Ciebie (poza ankietą)

- Potwierdzenie numeru telefonu, adresu, godzin otwarcia, NIP (stopka i Kontakt).
- Jeśli wybierzesz prawdziwe zdjęcia — zdjęcia z realizacji / sprzętu / Taty przy pracy.
- Jeśli powstanie „O firmie” — kilka faktów: od kiedy firma działa, kto ją prowadzi, czym się wyróżnia.
- Wektorowe logo, jeśli gdzieś istnieje (plik od drukarni, wizytówki) — oszczędzi odtwarzania.

## 5. Decyzje — runda 1 (28.11.2026)

Pełny eksport: [decyzje/runda-1.md](decyzje/runda-1.md). Etapy ruszają po rundzie 2 — tak ustalił właściciel w uwagach ogólnych.

| Obszar | Decyzja | Skutek dla wdrożenia |
|---|---|---|
| 0.1–0.3 | Barlow (nagłówki) + Inter (tekst), self-hosted; nagłówki 800 bez ujemnego odstępu; opisy min. 14 px, etykiety min. 12 px, kontrast ≥ 4,5:1 | etap 0, zmienne w `styles.css` |
| 0.4 + U9 | Etykieta: czerwona kreska + numer + nazwa sekcji; **numeracja bez zera** (1, 2, 3) | etap 0 (komponent), etapy 2–7 (treść etykiet) |
| 0.5 | Przyciski jak wariant A, **zaokrąglenie 10 px** | etap 0 |
| T.2 | Jedno zastrzeżenie tam, gdzie klient decyduje (cennik, formularz) | `STYL_TEKSTOW.md`, etapy 3–4, reszta usuwana w 2–7 |
| T.5 | Bez poświat, gradientów, odznak GPS i legend; świecą tylko diody i porty | etap 0 + 2 + 3 |
| T.6 | Bez instrukcji obsługi w tekście; jedna podpowiedź przy RACK | etap 3, 6 |
| 1.2, 1.4 | Lista „Usługi” z ikoną i opisem; stopka 4 kolumny | etap 1 |
| 2.2–2.4 | Scalić powtórzenia, usunąć karty-cytaty; bento z wypełnioną kartą Internet; w kartach technologii tylko „do X Mbit/s” | etap 2 |
| 3.1, 3.5 | HERO cennika: porządek wokół RACK; opłaty jako widoczna tabela | etap 3 |
| 3.2 | Hierarchia karty jak A, **nazwy pakietów bez zmian** (LAN-80, FIBER-100, AIR-60…); usunąć „▣ 1 × SC/APC SIMPLEX” z kart | etap 3 |
| 3.4 | **Etykiety pakietów: tak.** Oferta docelowo: **4 pakiety na technologię** (uzgodnione z Tatą) — treść etykiet i termin zmiany w rundzie 2 | etap 3; zmiana liczby pakietów osobno, po danych od Taty |
| 4.1–4.2 | Formularz w dwóch kolumnach, mapa przyklejona i **widoczna od razu** | etap 4 |
| 4.3 | **Prawdziwa wysyłka**: zapytanie na skrzynkę Taty, potwierdzenie na stronie, mail do klienta z podsumowaniem, wybór preferowanej formy kontaktu, wstępna kwalifikacja adresu („wstępnie w zasięgu, wymaga potwierdzenia”) | etap 4 + backend `api/` (istnieje z 09B: SQLite, SMTP, potwierdzenia) — brakuje hostingu, pola „forma kontaktu” i reguły obszaru |
| 6.2, 6.3 | FAQ w kartach „+”; ten sam pasek kontaktu na końcu podstron, z krótkim opisem pod nagłówkiem | etap 6 |
| 7.1, 7.2 | Pełna strona Kontakt; osobna strona „O firmie” | etap 7 |
| 7.3 + U4 | **Jeden numer: 608 144 747**; „91 387 45 00” był przykładowy — usunąć wszędzie | etapy 1–7 |
| 8.1 | Logo: wierny SVG obecnego znaku (Tata akceptuje nowe logo) | etap 8 |
| 8.2 | Brak prawdziwych zdjęć — **nowe, lepsze grafiki usług** (rodzaj w rundzie 2) | etap 8 |
| 9.1, 9.2 | Akceptacja każdego etapu z galerią PRZED/PO; test na telefonie w sieci domowej | etap 9 |
| U1–U16 | Wszystkie do poprawy. U6: strzałki można zastąpić innym znakiem (runda 2) | etapy wg listy |
| Ogólne | RACK zostaje, ale wymaga poprawek (lista w rundzie 2); czerwony jest kolorem przewodnim | etap 3 |

**Otwarte → runda 2:** 0.6, T.1 (połączenie wariantów), T.3, T.4, T.7, 1.1, 1.3, 2.1, 2.5, 3.3, 5.1, 5.2, 6.1, 6.4, 8.3 oraz nowe: tło HERO cennika, strzałki, numeracja, etykiety i przejście na 4 pakiety, poprawki RACK, hosting backendu, obszar wstępnej kwalifikacji, forma kontaktu, rodzaj grafik usług, osoba Taty w „O firmie”, fakty od Taty.

## 6. Decyzje — runda 2 (28.11.2026)

Eksport: [decyzje/runda-2.md](decyzje/runda-2.md).

| Obszar | Decyzja | Skutek dla wdrożenia |
|---|---|---|
| 0.6 + RACK | Zdjęcie płyty PCB w HERO cennika zostaje, **delikatnie** przygaszone i rozmyte (PCB czytelne); pod szafą miękki, szeroki czarny cień | etap 3; stopień rozmycia — runda 3 (0.9) |
| 0.8 | Numer w etykiecie tylko tam, gdzie oznacza kolejność (kroki cennika, przebieg podłączenia), bez zera | etap 0 + 2–7 |
| T.3 | Teksty konkretne, w pierwszej osobie („my”), fakty w `[nawiasach]` do uzupełnienia | `STYL_TEKSTOW.md` |
| T.4 | Własny komplet ok. 10 ikon w stylu portów RACK. **Arkusz ikon do zatwierdzenia przez właściciela przed podmianą w plikach strony** | etap 0 (arkusz), wdrożenie po akceptacji |
| 1.1, 1.3, 1.5 | „Zadzwoń” na telefonie; nagłówek przyklejony, po przewinięciu niższy; przełącznik animacji w stopce | etap 1 |
| 2.1 | HERO: tekst + zdjęcie + pole „Twoja miejscowość”; przebieg po sprawdzeniu — runda 3 (2.6) | etap 2 |
| 3.4, 3.6 | Etykiety „dla kogo”; strona gotowa na dowolną liczbę pakietów (jedna lista → karty, tabele, porty, przewody), nowa oferta po danych od Taty | etap 3 |
| 4.6 | Telefon / SMS / e-mail + pora dnia, **wielokrotny wybór** | etap 4 + walidacja w `api/` |
| 5.2 | Pasek 5 skrótów w katalogu | etap 5 |
| 8.2 | Własne ilustracje techniczne SVG w stylu RACK | etap 8 |
| R1–R3, R5, R7–R9 | Poprawić; **R1 bez zmniejszania szafy** | etap 3 |
| R4 | Logo zostaje na górze szafy **i na każdym urządzeniu** — poprawić estetykę (runda 3, 3.7) | etap 3 |
| R6 | Na razie zostaje; do ponownej decyzji | runda 3 |
| Fakty | Od 18.10.2013; ul. Kamieniecka 19B/7, 72-320 Trzebiatów; NIP 671-103-67-80, REGON 321437754; Grzegorz Madej; skrzynka na zapytania do ustalenia (propozycja: zapytania@mad-net.pl) | stopka, Kontakt, O firmie |

**Runda 3:** 0.7, T.1, T.7, 2.5, 3.3, 4.4, 4.5, 4.7 (wybór Taty), 5.1, 6.1, 6.4, 7.4, 8.3 oraz nowe: 0.9 (stopień rozmycia PCB), 2.6 (co po sprawdzeniu miejscowości), 3.7 (estetyka logo na urządzeniach), R6 i brakujące fakty.

## 7. Decyzje — runda 3 (29.11.2026)

Eksport: [decyzje/runda-3.md](decyzje/runda-3.md).

| Obszar | Decyzja | Skutek dla wdrożenia |
|---|---|---|
| 0.9 | PCB za szafą: rozmycie **jeszcze delikatniejsze** niż „lekkie”, jasność ok. 70%; poza cieniem pod szafą **lekka czarna winieta wzdłuż krawędzi** HERO | etap 3 (HERO cennika); stopień do akceptacji na zrzutach |
| 0.7 | Zamiast strzałek — **ikona znacząca** (słuchawka, pinezka; brak ikony, gdy nic nie dodaje). Hover przycisków: **płynne powiększenie o 5% + delikatna poświata**, płynny powrót; bez ruchu przy `prefers-reduced-motion` | etap 0 (komponent przycisku), ikony z arkusza T.4 po akceptacji |
| 2.6 | Po sprawdzeniu miejscowości w HERO: zielony / pomarańczowy komunikat pod polem + przycisk do formularza z wpisaną miejscowością | etap 2 + etap 4 (przekazanie miejscowości) |
| 4.5 | „Wstępnie w zasięgu” liczone z **listy miejscowości per technologia**; obszary na mapie wyłącznie **orientacyjne** | etap 4 + `api/` (lista w jednym pliku); mapa — runda 4 (2.5) |
| 6.1 | Wspólny szablon 5 podstron; rozważana sekcja specjalna per usługa — runda 4 (6.5) | etap 6 |
| R6 | Na telefonie panel technologii widoczny razem z szafą | etap 3 |
