# MAD-NET · Etap 09B · Identyfikacja wizualna

[Galeria akceptacyjna](../GRAFIKA.html) · [Arkusz ikon](../IKONY.html)

Zrzuty „Przed” pochodzą z konfiguracji `a890662`. Zrzuty „Po” pokazują proponowane zasoby i ikony w tych samych elementach HTML, z rozmiarem kart wynikającym z CSS danej strony. Podmiany wykonano w sesji przeglądarki na potrzeby zrzutów. Katalog `docs/ui-redesign/` znajduje się poza artefaktem GitHub Pages.

## Materiały do akceptacji

| Materiał | Wynik |
| --- | --- |
| [Logo A](../../../assets/img/mad-net-logo.svg) | Wektorowy plik Claude Code, proporcje 679 × 167 jak w [PNG](../../../assets/img/mad-net-logo.png). Przy nałożeniu na czarne tło część wspólna masek stanowi 93,3% sumy dla bieli i 94,1% dla czerwieni. W próbce z „MAD” PNG ma `#ffffff`, a SVG `#fafafa`. Próbka z „NET” to odpowiednio `#fc0a1a` i `#fa0c1c`. Różnice widać także przy odbłyskach łuku i w drobnym podpisie. |
| [Logo B](warianty/mad-net-logo-jasne.svg) | Te same ścieżki, proporcje i czerwienie co w A. „MAD” ma kolor `#1b2129`, podpis `#2a313a`. Oba SVG przepuszczają tło. Przy wysokości 24 px podpis w obu wariantach jest drobny. |
| [Internet](warianty/internet.svg) | Zmiana skali i położenia istniejącego motywu. [Kadr pionowy](warianty/internet-pion.svg) mieści przyłącze w dzielonej karcie HOME między 521 i 780 px. |
| [Monitoring i alarmy](../../../assets/img/uslugi/monitoring.svg) | Kamera, uchwyt i przewód mieszczą się w sprawdzonych kadrach pierwotnego SVG. |
| [Sieci LAN i IT](warianty/sieci-it.svg) | Skala pozwala zmieścić korytko, całą szafę, mocowania i UPS. |
| [Strony WWW i hosting](warianty/strony-www.svg) | Zmiana skali i położenia zachowuje w kadrze ekran, podstawę laptopa i telefon. |
| [Instalacje TV/SAT](warianty/tv-sat.svg) | Satelita, czasza i konwerter mieszczą się w kadrze. Ilustracja pokazuje połączenie pojedynczą linią sygnału. |
| [Ikony](../IKONY.html) | Dziesięć symboli. Siatka 24 × 24, kreska 1,75 i zaokrąglone zakończenia. Podgląd w 16, 20, 24 i 32 px. Geometria części symboli uproszczona z myślą o małych rozmiarach. |

Do decyzji właściciela pozostają oba warianty logo, pięć ilustracji z kadrowaniem i delikatniejszą nakładką w HOME oraz zestaw ikon i jego zastosowania. Numery 1–4 oraz ilustracje przestrzenne sekcji „Jak to działa?” odtworzono na zrzutach bez zmian.

## Zrzuty

- [Logo od telefonu po Full HD, QHD i 4K](logo.webp). Gęstość pikseli emulowana w Edge na Windows. Wycinki desktopowe powiększono.
- HOME [1440 px](home-1440.webp) i [390 px](home-390.webp). Katalog [1440 px](katalog-1440.webp) i [390 px](katalog-390.webp).
- [Kadry graniczne](kadry.webp) z pierwotnym SVG i poprawkami dla Internetu, Sieci LAN i IT oraz TV/SAT.
- [Ikony w komponentach](ikony.webp), [typografia wyjściowa](typografia.webp) i [sekcja Industrial 3D](proces.webp).

## Typografia odłożona

W zrzutach Windows nagłówki cennika renderują się w Bahnschrift, a menu i stopka w Segoe UI. Zachowano punkt odniesienia dla przyszłego porównania krojów. Wybór fontów, pobranie WOFF2 i pomiar po podmianie wrócą przy następnym etapie typografii.

| Element cennika | Szerokość ekranu 1440 px | Szerokość ekranu 390 px |
| --- | ---: | ---: |
| Panel technologii | 255 × 442 px | 354 × 284 px |
| Obszar kart pakietów | 1090 × 428 px | 354 × 1333 px |
| Panel tabeli FIBER | 1044 × 392 px | 324 × 383 px |
| Formularz | 1090 × 1578 px | 354 × 2959 px |

## Weryfikacja

- `npm test` na Node 24.22.3 przeszedł lokalnie. W zestawie 48 testów jednostkowych, build i szybki przebieg integracyjny dziesięciu stron. Pełny zestaw publikacyjny uruchamia CI.
- Edge sprawdził 160 kadrów, po pięć usług na dwóch stronach i 16 szerokościach z przedziału 320–3840 px. Wyznaczone obszary najważniejszych elementów mieszczą się w kadrach propozycji.
- Galeria i arkusz ikon przeszły kontrolę na 320, 390, 768, 1024 i 1440 px. Sprawdzono ładowanie lokalnych obrazów, rozmiary i obrysy 10 ikon, obsługę klawiaturą i dotykiem oraz przełączanie akcentu.
- Sekcja „Jak to działa?” ma cztery karty z numerami bez zer wiodących i cztery ilustracje SVG zarówno na 1440, jak i 390 px.
