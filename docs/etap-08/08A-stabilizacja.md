# MAD-NET — etap 08A. Stabilizacja repozytorium

Sprawdzony zakres to `a2e587e..68ca87d` i stan gałęzi `main` z 16.11.2026.

## Git i miejsce na dysku

- Przed audytem katalog roboczy był czysty. HEAD i odświeżone `origin/main` wskazują `68ca87dfad338157c375d8a717f449f901ed1ef6`. Porównanie `main...origin/main` dało `0 / 0`.
- `origin` wskazuje `https://github.com/kapi1944/MAD-NET.git`. Próba w piaskownicy zakończyła się błędem rozwiązywania adresu. Fetch wyłącznie `main`, z wyłączoną automatyczną konserwacją i zapisem `FETCH_HEAD`, powiódł się poza piaskownicą. Gałąź robocza nie wymagała aktualizacji.
- Na dysku C: dostępne było 620,32 GB (577,72 GiB). Katalog projektu wraz z `.git`, zależnościami i lokalnymi artefaktami zajmował około 917,1 MB, z czego `.git` około 149,4 MB.
- `git fsck --full` zgłosił tylko pięć obiektów nieosiągalnych z referencji. Ponowna kontrola z `--no-dangling` zwróciła kod 0. `git count-objects -vH` wykazał `garbage: 0`. W `.git` nie znaleziono plików tymczasowych ani blokad pasujących do `tmp*`, `*.tmp` i `*.lock`. Nie było potrzeby odzyskiwania miejsca ani ingerowania w obiekty.

## Kontrola commita

| Obszar | Wynik |
| --- | --- |
| Sekwencja FIBER | Najpierw otwiera się osłona urządzenia i osadza pierwszy konektor. Wybór z portu uruchamia przewijanie, następnie rozwija się przewód, otwiera osłona karty i osadza drugi konektor. LINK aktywuje się po osadzeniu obu końców. |
| Przewód i konektor | Testy potwierdziły pionowe wyjście w dół, wejście do karty od dołu, zbieżność kotwic poniżej 1 px i brak kolizji linii z badanymi obszarami kart. Widoczny koniec przewodu pokrywa się z kotwicą ruchomego konektora. Dodatkowa obserwacja wykazała przerwy widoczności samego konektora. |
| Adaptery i LINK/ACT | W badanych stanach adaptery w urządzeniu miały wysokość 38 px na telefonie i 42 px od 768 px, a adaptery kart 38 px. LINK i ACT przeniesiono w narożniki obudów SC/APC. Testy LINK/ACT sprawdzają urządzenie, karty, RACK i tabelę dla LAN oraz FIBER, w tym ciągłość ACT i tryb ograniczonego ruchu. |
| HOME i mapa | Test regresji przechwytuje adresy ArcGIS/CARTO i zwraca dwa lokalne obrazy SVG. Sprawdza obie warstwy i przełączenie źródła na satelitę. Odrębny `test:home:mapa-online` weryfikuje HTTP, typ i nagłówki plików obrazów. Tego testu dostawców nie uruchamiano w audycie lokalnym. |
| LAN, AIR i formularz | Zmiana nie obejmuje HTML, danych 13 pakietów ani kodu formularza. Regresja przeglądarkowa potwierdziła trasy trzech technologii, wybór pakietów oraz obsługę formularza i jego stanów z lokalnymi odpowiedziami testowymi. Wysyłka formularza do produkcyjnego backendu była poza zakresem. |

## Testy i CI

Pierwsza próba uruchomienia Edge w piaskownicy kończyła się zamknięciem przeglądarki przed pierwszą asercją. Testy przeglądarkowe powtórzono poza piaskownicą, kolejno, z asercjami z repozytorium.

| Polecenie | Wynik lokalny |
| --- | --- |
| `npm run verify` | PASS · 18 testów i build 9 stron |
| `npm run test:fiber` | PASS · 10 szerokości, sekwencja, trasy, dotyk, klawiatura i ograniczony ruch |
| `npm run test:led` | PASS · LAN i FIBER na 320, 390 i 1440 px |
| `npm run test:porty` | PASS · 18 pomiarów |
| `npm run test:home` | PASS · 9 szerokości, obie lokalne warstwy mapy, CTA i brak błędów JS oraz konsoli |
| `npm run test:browser` | PASS · jeden pełny przebieg, w tym 286 tras V20, 64 kombinacje tabel V21, formularz, nawigacja i 45 układów ofert |

Przebieg GitHub Actions [43844757061](https://github.com/kapi1944/MAD-NET/actions/runs/43844757061) zakończył się sukcesem. Zadanie `static-checks` przeszło pełną regresję przeglądarkową, PCB i integrację dziewięciu stron. Zadanie `publikacja` również zakończyło się sukcesem w tym wcześniejszym przebiegu CI.

## Kontrola wizualna

Zrzuty lokalnego Edge obejmują HOME V5, HERO Internetu i trzy stany FIBER na każdej szerokości. HOME korzysta z lokalnych kafelków testowych. Na szczegółowych zrzutach FIBER z ruchu i po podłączeniu ukryto przyklejony nagłówek podczas zapisu obrazu, żeby odsłonić trasę i karty. Pomiar DOM nie wykazał poziomego przepełnienia żadnej z trzech stron. W sesjach zrzutów nie wystąpiło zdarzenie `pageerror`.

| Szerokość | HOME V5 | HERO Internetu | FIBER odłączony | FIBER w ruchu | FIBER połączony |
| ---: | --- | --- | --- | --- | --- |
| 320 px | [PNG](../../test-results/etap-08a/320/home.png) | [PNG](../../test-results/etap-08a/320/internet-hero.png) | [PNG](../../test-results/etap-08a/320/fiber-odlaczony.png) | [PNG](../../test-results/etap-08a/320/fiber-animacja.png) | [PNG](../../test-results/etap-08a/320/fiber-polaczony.png) |
| 390 px | [PNG](../../test-results/etap-08a/390/home.png) | [PNG](../../test-results/etap-08a/390/internet-hero.png) | [PNG](../../test-results/etap-08a/390/fiber-odlaczony.png) | [PNG](../../test-results/etap-08a/390/fiber-animacja.png) | [PNG](../../test-results/etap-08a/390/fiber-polaczony.png) |
| 768 px | [PNG](../../test-results/etap-08a/768/home.png) | [PNG](../../test-results/etap-08a/768/internet-hero.png) | [PNG](../../test-results/etap-08a/768/fiber-odlaczony.png) | [PNG](../../test-results/etap-08a/768/fiber-animacja.png) | [PNG](../../test-results/etap-08a/768/fiber-polaczony.png) |
| 1366 px | [PNG](../../test-results/etap-08a/1366/home.png) | [PNG](../../test-results/etap-08a/1366/internet-hero.png) | [PNG](../../test-results/etap-08a/1366/fiber-odlaczony.png) | [PNG](../../test-results/etap-08a/1366/fiber-animacja.png) | [PNG](../../test-results/etap-08a/1366/fiber-polaczony.png) |
| 1920 px | [PNG](../../test-results/etap-08a/1920/home.png) | [PNG](../../test-results/etap-08a/1920/internet-hero.png) | [PNG](../../test-results/etap-08a/1920/fiber-odlaczony.png) | [PNG](../../test-results/etap-08a/1920/fiber-animacja.png) | [PNG](../../test-results/etap-08a/1920/fiber-polaczony.png) |

HOME zachowuje czytelny układ tekstu i CTA przy 320 px i 390 px. Na 768 px fotografia nadal jest pod tekstem, a od 1366 px tworzy z nim dwie kolumny. Na podstronie Internet RACK przechodzi pod tekst na telefonie. Wszystkie trzy urządzenia pozostają widoczne, a proporcje ilustracji są zachowane. W cenniku trzy karty układają się pionowo na telefonie, a na 768 px mieszczą się obok siebie, z miejscem na ceny i przyciski.

Surowe [próbki klatek i geometrii](../../test-results/etap-08a/kontrola-wizualna.json) oraz dzienniki testów są lokalne w ignorowanym katalogu `test-results/etap-08a`. Zrzuty przedstawiają stan badanego commita.

## Wykryte problemy

- **P0 · blokujące** — brak wykrytych problemów produktu.
- **P1 · funkcjonalne** — brak potwierdzonych błędów w ukończeniu połączenia, wyborze pakietu lub logice LINK/ACT.
- **P2 · wizualne** — ruchomy konektor FIBER okresowo znika podczas rysowania przewodu na wszystkich pięciu szerokościach. Aby odtworzyć, kliknij środkowy port FIBER-100M z włączoną animacją. Po przekroczeniu 2% trasy ukrytych było odpowiednio 25/39, 11/53, 8/55, 14/59 i 15/44 próbek. To liczby z pojedynczego przebiegu na każdą szerokość i zależą od tempa klatek. `rysujKonektorRuchomyFiber` ustawia `visibility:hidden` przy kolizji obrysu konektora, a aktualny test geometrii rejestruje próbki konektora tylko przy `visibility="visible"`.
- **P2 · wizualne** — przy 320 px widoczny konektor wystaje w części klatek do ok. 46 px poza boczny obrys strefy. W osobnej próbie przekroczył prawą krawędź okna o ok. 23 px. Po podłączeniu prawa krawędź osi przewodu jest przy x = 304 px. [Pomiar krawędzi ekranu](../../test-results/etap-08a/kontrola-krawedzi-320.json), [FIBER 320 px w ruchu](../../test-results/etap-08a/320/fiber-pomiar-krawedzi.png).
- **P2 · wizualne** — na 320 i 390 px szeroka pusta strefa pod adapterem zwiększa wysokość każdej karty nawet w stanie odłączonym. Sam adapter ma 38 px wysokości, a dolny odstęp sekcji terminala wynosi 54 px. [FIBER 390 px w stanie odłączonym](../../test-results/etap-08a/390/fiber-odlaczony.png).
- **P3 · kosmetyczne** — brak osobnych ustaleń.

## Kolejne zadania

1. Skorygować tor ruchomego konektora FIBER z uwzględnieniem jego całego obrysu oraz dostępnego miejsca przy 320 px. Dodać asercję ciągłej widoczności i pozostawania w kadrze podczas rozwijania.
2. Sprawdzić, ile przestrzeni pod adapterami kart jest potrzebne dla kabla na telefonie, i ograniczyć pustą strefę tam, gdzie pomiary tras na to pozwalają.

Jedyną zmianą śledzoną przez Git jest ten raport. Push na `main` uruchamia workflow z wdrożeniem GitHub Pages, więc raport pozostaje lokalny zgodnie z zakresem etapu.
