# Etap 08B.2 — dopracowanie czterech podstron usług

Praca na `main`, baza porównania: `89e622510513771a012314cc3fdaff3781a6222f`. Przeczytano instrukcje repo, README, plan rozwoju, decyzje, architekturę oraz raporty 07 i 08B.1. HOME i Internet z 08B.1 posłużyły jako odniesienie typografii, kolorów i hierarchii CTA. Zachowano cztery różne kompozycje HERO.

## Zabezpieczenie stanu początkowego

- Lokalna referencja `origin/main` wskazuje `68ca87d`. Trzy niewysłane commity to `336d237`, `6a55728` i `89e6225`; pozostają przodkami końcowego commita.
- Zweryfikowano istniejący plik `../MAD-NET-przed-08B-2-89e6225.bundle`: `git bundle verify` potwierdził poprawność i pełną historię. Referencja `refs/heads/main` w kopii wskazuje `89e6225`.
- Zastano niezacommitowane zmiany ilustracji w `monitoring-alarmy.html` i `sieci-it.html` oraz 20 zrzutów PRZED. Przed dalszymi modyfikacjami zachowano kopie obu HTML, patch binarny i zastane zrzuty w ignorowanym `test-results/08B-2-kopia/`. Rozwinięto zastane ilustracje w zakresie tego zadania.
- Końcowe zrzuty PRZED wykonano ponownie z treści HTML i CSS odczytanej przez `git show 89e6225:...`, bez zastępowania plików roboczych. Nie wykonywano czyszczenia, nowych gałęzi, rebase, reset ani push.

## Audyt i osiem najważniejszych poprawek

Najpierw zapisano i obejrzano zrzuty czterech stron przy 320 / 390 / 768 / 1366 / 1920 px w Microsoft Edge 158.0.4370.33. Ocena objęła HERO, typografię, odstępy, CTA, ilustracje, kontrast i układ mobilny. CTA i treści ofert nie wymagały przebudowy. Największe problemy dotyczyły schematów, proporcji i zbyt ciasnego układu przy 768 px.

| Nr | Podstrona | PRZED | PO / stan |
| --- | --- | --- | --- |
| 1 | Monitoring i alarmy | Nieopisany plan; pola kamer i umowne drzwi utrudniały rozpoznanie obszarów ochrony. | Podpisane dojście, wejście i wnętrze; pola obserwacji skierowane od obiektywów, w granicach odpowiednich stref. Gotowe. |
| 2 | Monitoring i alarmy | Dwa jednakowe czujniki i panel przypominający klawiaturę; mała ilustracja przy 768 px. | Rozróżnione czujnik otwarcia, PIR, centrala i sygnalizator; spokojny tor alarmu oraz legenda HTML. Przy 768 px plan pod tekstem. Gotowe. |
| 3 | Sieci LAN i IT | Umowne obudowy i porty; niejasna rola punktu dostępowego. | Dopracowane obudowy routera, switcha i AP, osiem styków w symbolu RJ-45, polskie opisy ról. Router → switch → oddzielne urządzenia; AP jest połączony przewodowo ze switchem. Gotowe. |
| 4 | Sieci LAN i IT | Końce pionu rozgałęzień wyznaczane procentowo pomijały odstępy; duże puste karty na telefonie. | Końce linii odpowiadają środkom skrajnych kart; usunięta wystająca końcówka mobilnego połączenia. Poziome wnętrza kart routera i switcha skracają ilustrację. Gotowe. |
| 5 | Strony WWW i hosting | Monitor na telefonie był pionowym prostokątem; proporcje tabletów i telefonów zależały od długości treści. | Stałe proporcje obudów: monitor 16:10, tablet 3:4, telefon 9:19,5. Telefon ma około 68% wysokości tabletu. Wyrównane podstawy, stonowane cienie, bez nakładania ekranów. Gotowe. |
| 6 | Strony WWW i hosting | Powtarzalne dekoracyjne słupki i nadmiar mikrotekstu. | Ten sam przykładowy projekt i istniejące zdjęcie na trzech urządzeniach; treść skaluje się względem obudowy. Krótszy opis makiety, uproszczone menu, bez dashboardu i statystyk. Gotowe. |
| 7 | Instalacje TV/SAT | Antena naziemna bez czytelnego dipola, umowny trójkąt czaszy i rozmyty pasek zdjęcia. | Kierunkowa antena z reflektorem, dipolem i direktorami; czasza z LNB i wysięgnikiem. Usunięty rozmyty pasek, więcej miejsca dla schematu; przy 768 px ilustracja pod tekstem. Gotowe. |
| 8 | Instalacje TV/SAT | Nierozróżnione połączenia przy dekoderze i drobne wspólne opisy przewodów. | Osobne warianty TV i SAT. Koncentryk: antena → gniazdo TV → odbiornik lub LNB → dekoder. Osobno opisane HDMI: dekoder → TV. Opisy HTML i dostępne opisy SVG. Gotowe. |

Przy 320 px wysokość ilustracji LAN spadła z **820 do 612 px**, a WWW z **955 do 611 px**. Przy 390 px odpowiednio **855 → 635 px** oraz **977 → 715 px**. Monitor przy 320 px miał proporcję szerokości do wysokości **0,758**, po korekcie **1,600**. Zmiany dotyczą ilustracji; CTA pozostają przed nimi na telefonach.

Kontrast nazw stref (`#bfcdd6` na `#1c2933`) wynosi **9,13:1**, a pomocniczych opisów TV/SAT (`#94a7b7` na `#141c25`) **6,93:1**. Są to pomiary tych par kolorów, nie deklaracja pełnej zgodności WCAG. Galeria została dodatkowo sprawdzona w przeglądarce: wszystkie 40 obrazów ładuje się prawidłowo, układy 390 i 1366 px nie mają poziomego przewijania.

## Porównanie i galeria

[Galeria 40 pełnych zrzutów PRZED/PO](08B-2-galeria.html) ma osobne porównania dla każdej strony i szerokości. Obrazy zapisano ze skalą 1, viewportem o wysokości 1000 px i ograniczonym ruchem. Obejrzano wszystkie pięć szerokości każdej kompozycji. W pomiarach obu serii szerokość dokumentu odpowiada szerokości viewportu; brak poziomego przewijania i błędów JS/konsoli.

| Podstrona | 320 px | 390 px | 768 px | 1366 px | 1920 px |
| --- | --- | --- | --- | --- | --- |
| Monitoring | [PRZED](08B-2-zrzuty/przed-monitoring-alarmy-320.jpg) / [PO](08B-2-zrzuty/po-monitoring-alarmy-320.jpg) | [PRZED](08B-2-zrzuty/przed-monitoring-alarmy-390.jpg) / [PO](08B-2-zrzuty/po-monitoring-alarmy-390.jpg) | [PRZED](08B-2-zrzuty/przed-monitoring-alarmy-768.jpg) / [PO](08B-2-zrzuty/po-monitoring-alarmy-768.jpg) | [PRZED](08B-2-zrzuty/przed-monitoring-alarmy-1366.jpg) / [PO](08B-2-zrzuty/po-monitoring-alarmy-1366.jpg) | [PRZED](08B-2-zrzuty/przed-monitoring-alarmy-1920.jpg) / [PO](08B-2-zrzuty/po-monitoring-alarmy-1920.jpg) |
| LAN i IT | [PRZED](08B-2-zrzuty/przed-sieci-it-320.jpg) / [PO](08B-2-zrzuty/po-sieci-it-320.jpg) | [PRZED](08B-2-zrzuty/przed-sieci-it-390.jpg) / [PO](08B-2-zrzuty/po-sieci-it-390.jpg) | [PRZED](08B-2-zrzuty/przed-sieci-it-768.jpg) / [PO](08B-2-zrzuty/po-sieci-it-768.jpg) | [PRZED](08B-2-zrzuty/przed-sieci-it-1366.jpg) / [PO](08B-2-zrzuty/po-sieci-it-1366.jpg) | [PRZED](08B-2-zrzuty/przed-sieci-it-1920.jpg) / [PO](08B-2-zrzuty/po-sieci-it-1920.jpg) |
| WWW i hosting | [PRZED](08B-2-zrzuty/przed-strony-www-hosting-320.jpg) / [PO](08B-2-zrzuty/po-strony-www-hosting-320.jpg) | [PRZED](08B-2-zrzuty/przed-strony-www-hosting-390.jpg) / [PO](08B-2-zrzuty/po-strony-www-hosting-390.jpg) | [PRZED](08B-2-zrzuty/przed-strony-www-hosting-768.jpg) / [PO](08B-2-zrzuty/po-strony-www-hosting-768.jpg) | [PRZED](08B-2-zrzuty/przed-strony-www-hosting-1366.jpg) / [PO](08B-2-zrzuty/po-strony-www-hosting-1366.jpg) | [PRZED](08B-2-zrzuty/przed-strony-www-hosting-1920.jpg) / [PO](08B-2-zrzuty/po-strony-www-hosting-1920.jpg) |
| TV/SAT | [PRZED](08B-2-zrzuty/przed-instalacje-tv-sat-320.jpg) / [PO](08B-2-zrzuty/po-instalacje-tv-sat-320.jpg) | [PRZED](08B-2-zrzuty/przed-instalacje-tv-sat-390.jpg) / [PO](08B-2-zrzuty/po-instalacje-tv-sat-390.jpg) | [PRZED](08B-2-zrzuty/przed-instalacje-tv-sat-768.jpg) / [PO](08B-2-zrzuty/po-instalacje-tv-sat-768.jpg) | [PRZED](08B-2-zrzuty/przed-instalacje-tv-sat-1366.jpg) / [PO](08B-2-zrzuty/po-instalacje-tv-sat-1366.jpg) | [PRZED](08B-2-zrzuty/przed-instalacje-tv-sat-1920.jpg) / [PO](08B-2-zrzuty/po-instalacje-tv-sat-1920.jpg) |

## Walidacja

Polecenia wykonywane sekwencyjnie, bez współbieżnego przebudowywania `dist`:

| Polecenie | Wynik |
| --- | --- |
| `npm run verify` | PASS — 18 testów, build 9 stron. |
| `npm run test:oferta` | PASS — 45 układów na 9 szerokościach; FAQ, CTA, dotyk, klawiatura, reduced motion, brak błędów JS/konsoli/lokalnego HTTP. |
| `npm run test:nawigacja` | PASS — 243 odnośniki, menu na 4 szerokościach, 12 przekierowań dawnych URL i obsługa dotyku. |
| `npm run test:browser` | PASS — HOME, FIBER, LINK/ACT, panele, 286 tras bez kolizji, 80 kombinacji tabel, nawigacja, 45 układów oferty i 18 pomiarów portów. |

Test oferty rozszerzono o geometrię końców i odgałęzień topologii oraz proporcje i wzajemną wielkość trzech urządzeń WWW przy wszystkich dziewięciu szerokościach. Zachowano dotychczasowe asercje. Pierwszy przebieg wykrył ukryte małe etykiety w makietach tabletu i telefonu; usunięto zbędne elementy HTML i powtórzono `verify` oraz test oferty z wynikiem PASS. Po końcowej korekcie skali urządzeń uruchomiono ponownie całą wymaganą sekwencję czterech poleceń.

Zgodnie z zakazem internetu testy korzystają z istniejącego lokalnego modułu `test-results/etap-08b-1/tylko-lokalnie.mjs`, który blokuje zewnętrzne rozwiązywanie nazw i podaje lokalne fixtures map we wszystkich kontekstach Edge, także dotykowych. Nie zmienia to plików aplikacji ani asercji testów. Edge wymagał uruchomienia poza sandboxem procesów. Logi poleceń, pomiary i plansze kontrolne znajdują się lokalnie w ignorowanym `test-results/08B-2/`.

## Zmienione pliki

- `monitoring-alarmy.html`, `sieci-it.html`, `strony-www-hosting.html`, `instalacje-tv-sat.html` — cztery istniejące ilustracje HERO i ich opisy.
- `assets/css/oferta.css` — lokalne reguły ilustracji i ich responsywności, bez selektorów obejmujących HOME lub Internet.
- `tests/oferta.browser.mjs` — dwie grupy kontroli regresyjnych geometrii.
- `docs/etap-08/08B-2-uslugi-visual-refinement.md` — ten raport.
- `docs/etap-08/08B-2-galeria.html` — galeria porównań bez JavaScript.
- `docs/etap-08/08B-2-zrzuty/` — 40 plików JPG, 4 strony × 5 szerokości × PRZED/PO.

Bez nowych zależności. HOME, Internet, cennik, ceny i pakiety, mechanika SC/APC, przewody i LINK/ACT, formularz dostępności oraz backend pozostają poza zmianami. Nie dodano API, integracji ani automatyzacji.

## Znane ograniczenia

- SVG pokazują ogólne, technicznie uporządkowane przykłady, nie projekt wykonawczy ani konkretne modele urządzeń. Pola kamer nie są obliczeniem optyki. Instalacja antenowa wymaga doboru sprzętu i sprawdzenia warunków na miejscu.
- Makiety WWW są ilustracją responsywności, nie portfolio. Wykorzystują istniejące zdjęcie repo; jego prawa do publikacji pozostają do potwierdzenia zgodnie z raportem 08B.1. Drobny tekst wewnątrz miniatur jest częścią obrazu z dostępnym opisem, nie działającym interfejsem.
- Sprawdzono Edge/Chromium i emulację dotyku. Nie wykonano testów na fizycznych urządzeniach, w Safari ani audytu pełnej zgodności WCAG. Map i formularza nie testowano z rzeczywistymi usługami zewnętrznymi.
- Jeden lokalny commit po zakończeniu walidacji; bez push. Projekt pozostaje wersją rozwojową.
