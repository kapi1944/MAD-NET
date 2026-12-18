# MAD-NET — styl tekstów, ikon i elementów wspólnych

Obowiązuje etapy 1–9 z [WDROZENIE.md](WDROZENIE.md). Źródło decyzji: [PLAN.md](PLAN.md) sekcje 5–7 i [decyzje/runda-1..3](decyzje/). Każdy etap poprawia teksty **wyłącznie we własnych plikach**. Pytania otwarte w rundzie 4 (T.1, T.7, 2.5, 3.3, 3.7, 4.4, 4.7, 5.1, 6.4, 6.5, 7.4, 8.3) nie są tu rozstrzygane — w tych miejscach zostaje obecny stan.

## 1. Fakty potwierdzone (tylko te wolno wpisywać)

| Fakt | Zapis na stronie | Źródło |
|---|---|---|
| Data założenia | od 18 października 2013 (krótko: od 2013 r.) | F1, runda 2 |
| Adres | ul. Kamieniecka 19B/7, 72-320 Trzebiatów | F2, runda 2 |
| NIP | 671-103-67-80 | F4, runda 2 |
| REGON | 321437754 | F4, runda 2 |
| Telefon (jedyny) | **608 144 747**, link `tel:+48608144747` | 7.3, U4 |
| E-mail na stronie | biuro@mad-net.pl (bez zmian) | obecny stan |
| Obszar działania | miejscowości z [`assets/js/zasieg.js`](../../assets/js/zasieg.js): Trzebiatów, Mrzeżyno, Rogowo, Rewal, Niechorze, Pogorzelica, Pobierowo | mapa strony głównej |
| Technologie | LAN (kablowy, RJ-45), FIBER (światłowód, SC/APC SIMPLEX), AIR (radiowy) | AGENTS.md |
| Pakiety i ceny | wyłącznie z `PLAN_DATA` w `assets/js/cennik.js` (LAN 5, FIBER 3, AIR 5) — bez zmian | AGENTS.md |

Znane, ale **nie do publikacji** do czasu decyzji:

- Grzegorz Madej (F6) — imię i zdjęcie osoby dopiero po decyzji 7.4 (runda 4). Na razie strona mówi „my”.
- zapytania@mad-net.pl (F5) — tylko propozycja osobnej skrzynki. Na stronie zostaje biuro@mad-net.pl.
- Przypisanie technologii do miejscowości w `zasieg.js` jest tymczasowe (F11). W tekstach nie piszemy „w Rewalu jest światłowód”. Piszemy tylko „działamy w Twojej okolicy”.

## 2. Fakty brakujące → `[do uzupełnienia]`

Brakujący fakt wpisujemy jako widoczny znacznik (styl `.do-uzupelnienia` jest w `styles.css`; etapy z innymi arkuszami dodają ten sam wygląd u siebie):

```html
<span class="do-uzupelnienia">[do uzupełnienia: godziny pracy biura]</span>
```

Niczego nie wymyślamy: ani liczb, ani terminów, ani opinii klientów.

| ID | Brakuje | Gdzie potrzebne |
|---|---|---|
| F3 | godziny pracy biura i telefonu | stopka, Kontakt |
| F7 | kilka zdań Taty o firmie | O firmie |
| F8 | czas odpowiedzi na zapytanie | formularz, mail do klienta, zastrzeżenie T.2 |
| F9 | typowy czas od zgłoszenia do podłączenia (per technologia) | „Jak to działa” (U16), podstrony |
| F10 | przebieg podłączenia krok po kroku (kto dzwoni, wizyta, montaż, co przygotować) | „Jak to działa” (U16), „Jak współpracujemy” (6.1) |
| F11 | miejscowości w zasięgu osobno dla LAN / FIBER / AIR | `zasieg.js`, HERO, formularz |
| F12 | 3–6 realizacji (miejscowość · co · rok, bez nazwisk) | T.7 (otwarte) |
| F13 | nowa oferta: 4 pakiety na technologię | cennik — do tego czasu 13 obecnych pakietów |
| F14 | sprzęt, który montujemy | podstrony usług |
| F15 | hosting domeny i poczty | wysyłka formularza (4.4 otwarte) |
| F16 | wizytówka Google / opinie | O firmie, stopka |
| F17 | czego Tata koniecznie chce na stronie | — |

## 3. Ton (T.3)

- Piszemy w pierwszej osobie liczby mnogiej: „podłączamy”, „sprawdzimy”, „oddzwonimy”. Bez „firma MAD-NET oferuje”.
- Konkret zamiast ogólnika. Zamiast „Sprawna instalacja w dogodnym terminie” piszemy „Montaż zajmuje [do uzupełnienia: czas]. Termin ustalamy telefonicznie”.
- Krótkie zdania, zwykłe słowa. Komunikaty formularza brzmią jak rozmowa, a nie jak dokumentacja (U15): „Dziękujemy, odezwiemy się [do uzupełnienia: kiedy].”
- Unikamy długich myślników jako ozdobnika. Myślnik tylko tam, gdzie w zdaniu jest wtrącenie albo zakres.
- Bez tekstów roboczych widocznych dla klienta: „prototyp”, „wersja demonstracyjna”, „strona tymczasowa”, „fotografia ilustracyjna”, „schemat poglądowy” (U1, U2, U3, U10).
- Bez kart z cudzysłowem udających opinie (U11). Prawdziwe opinie tylko z F16.
- Każdy atut („lokalnie”, „bezpośredni kontakt”) pojawia się na stronie **raz** (U12).

## 4. Zastrzeżenia (T.2)

Jedno zdanie, tylko tam, gdzie klient podejmuje decyzję: **cennik** i **formularz**. Wzór:

> Dostępność sprawdzamy pod Twoim adresem — odpowiadamy [do uzupełnienia: czas odpowiedzi, F8].

Wszystkie pozostałe dopiski typu „dostępność potwierdzamy indywidualnie”, „schemat poglądowy”, „nie przedstawia portfolio” usuwamy. Wynik z `zasieg.js` zawsze opisujemy jako wstępny: „wstępnie w zasięgu, wymaga potwierdzenia”.

## 5. Ozdobniki (T.5)

- Płaskie tła, cienkie obramowania. Bez poświat, gradientów i „technicznych” odznak (np. „RZECZYWISTE WSPÓŁRZĘDNE GPS”), bez liczników typu „13 pakietów” i bez legendy kolorów w cenniku.
- Świecą tylko prawdziwe elementy sprzętu: diody, porty, przewody w RACK.
- Wyjątek z decyzji 0.7: przycisk po najechaniu dostaje delikatną poświatę (komponent `.mn-przycisk`).

## 6. Strona nie tłumaczy własnej obsługi (T.6)

- Bez instrukcji typu „Najedź na port…”, „Diody ACT pokazują tempo…”, „Kliknij kafelek, aby…”.
- Wyjątek: **jedna** krótka podpowiedź przy szafie RACK, zależna od urządzenia: „Wskaż port” (mysz) / „Dotknij portu” (dotyk) (R7).

## 7. Nagłówki (T.1 — decyzja rundy 4, wariant 2)

- Forma dwóch zdań zostaje, ale **czerwona część zawsze podaje fakt**: „Gdzie działamy. Trzebiatów, Rewal i okolice.”, „Pakiety internetu. Od 10 do 300 Mbit/s.”, „Na miejscu. Od 2013 roku.”
- Brak faktu → **zwykły nagłówek** jednym kolorem („Internet i inne usługi”, „Pozostałe opłaty”).
- Najwyżej jeden taki nagłówek w sekcji; krótkie sekcje dostają zwykły nagłówek.
- Hasła HERO (H1) z rundy 5 są wdrożone (H.1–H.5, 6.6); hasła Monitoringu, Sieci IT, WWW i TV/SAT wdrożone 2026-12-17 według rekomendacji z rundy 6 (6.7/A, 6.8/A, 6.9/A, 6.10/C; właściciel zlecił wdrożenie rekomendowanych, pytania w ankiecie pozostają do potwierdzenia).

Wygląd nagłówków jest ustalony: krój Barlow (zastępczo Bahnschrift), waga 800, bez ujemnego odstępu liter.

## 8. Słownik i pisownia (U5, U13)

| Pisz | Nie pisz |
|---|---|
| MAD-NET | Mad-Net, Madnet, MADNET |
| Mbit/s | Mb/s, Mbps, mbit |
| internet (małą literą w środku zdania) | Internet (poza początkiem zdania i nazwą usługi w menu) |
| światłowód / FIBER, kablowy / LAN, radiowy / AIR | mieszanie nazw w obrębie jednego bloku |
| SC/APC SIMPLEX | SC/UPC, duplex |
| zł / mies. | PLN/m-c |
| 608 144 747 | +48 608-144-747, ☎ 608 144 747, 91 387 45 00 |

**Okres umowy (U8)** — wszędzie ta sama nazwa i kolejność: **24 miesiące · 12 miesięcy · bez okresu umowy**. W RACK i w formularzu tak samo (nie „1 rok / 2 lata / Bezterminowo”).

**Telefon (U4)** — jeden numer, jeden zapis: `608 144 747`, link `tel:+48608144747`. Numer `91 387 45 00` usuwamy wszędzie.

## 9. Etykiety sekcji i numeracja (0.4, 0.8, U7, U9)

- Jeden komponent `.mn-etykieta`: czerwona kreska + nazwa sekcji. Wersaliki daje CSS, w HTML piszemy zwykłą pisownią.
- Numer **tylko** tam, gdzie oznacza kolejność (kroki cennika, przebieg podłączenia). Numer bez zera i bez liter: 1, 2, 3 (nie „01”, „01A”).
- Etykieta mówi, co jest w sekcji: „Warunki i opłaty”, „Zabezpieczenia”. Nie „01 / MAD-NET”.

```html
<p class="mn-etykieta">Warunki i opłaty</p>
<p class="mn-etykieta"><span class="mn-etykieta__numer">2</span>Wybierz okres umowy</p>
```

## 10. Przyciski, strzałki i ikony (0.5, 0.7, U6, T.4)

- Trzy rodzaje (wariant A, promień 10 px, wysokość 48 px): główny `.mn-przycisk`, drugorzędny `.mn-przycisk .mn-przycisk--obrys`, link tekstowy `.mn-link`.
- **Bez strzałek** → ↗ ↘ i bez `#ik-strzalka` w przyciskach. Zamiast tego ikona znacząca z istniejącego sprite'u: słuchawka `#ik-telefon` przy „Zadzwoń”, pinezka `#ik-pin` przy „Sprawdź dostępność”, koperta `#ik-mail` przy e-mailu. Gdy ikona nic nie dodaje, przycisk jest bez ikony.
- Link do innego serwisu opisujemy słowem („mapa w OpenStreetMap”), bez znaku ↗.
- Ikony ze znaków Unicode (✦ ▣ ◉ ◔ ⌖ ☎ ✉ ↳) zastępujemy SVG.
- Własny komplet ikon w stylu portów RACK czeka na akceptację w [IKONY.html](IKONY.html). **Do czasu akceptacji nie podmieniamy ikon na stronach** — używamy istniejącego sprite'u.

```html
<a class="mn-przycisk" href="tel:+48608144747"><svg class="mn-ikona" aria-hidden="true"><use href="#ik-telefon"/></svg>Zadzwoń</a>
<a class="mn-przycisk mn-przycisk--obrys" href="cennik.html#kontakt"><svg class="mn-ikona" aria-hidden="true"><use href="#ik-pin"/></svg>Sprawdź dostępność</a>
```

## 11. Etykiety „dla kogo” przy pakietach (3.4) — do akceptacji

Mechanizm w danych pakietu (etap 3), przypisanie **tymczasowe**: najniższy pakiet technologii „Na start”, najwyższy „Dla wymagających”, pośrednie „Dla rodziny” / „Praca i nauka zdalna”. Treść do akceptacji właściciela; nazwy pakietów (LAN-80, FIBER-100, AIR-60…) bez zmian.

## 12. Przekazanie miejscowości do formularza (2.6)

HERO strony głównej sprawdza miejscowość przez `madnetSprawdzZasieg(nazwa)` i prowadzi do `cennik.html?miejscowosc=<nazwa>#kontakt`. Komunikaty:

- zielony: „Działamy w Twojej okolicy — wyślij zapytanie, potwierdzimy adres.”
- pomarańczowy: „Ta miejscowość wymaga sprawdzenia — wyślij zapytanie, zweryfikujemy lokalizację.”
