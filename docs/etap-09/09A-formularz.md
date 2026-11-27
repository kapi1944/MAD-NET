# Etap 09A — formularz dostępności

## Stan Git i kopia bezpieczeństwa

Baza: `8048fc531e65d9150dfa59d1282c9a250c91e81a`, czysta lokalna gałąź `main`. Zachowano niewysłane commity `336d237`, `6a55728`, `89e6225` i `8048fc5`. Przeczytano instrukcje repo, README, plan, architekturę, decyzje, `api/README.md` i raporty 08A–08B.2.

Przed zmianami zweryfikowano wcześniejszy bundle do `89e6225`, utworzono `../MAD-NET-przed-09A-8048fc5.bundle` przez `git bundle create ... --all` i wykonano `git bundle verify`. Nowy bundle zawiera pełną historię z aktualnym HEAD oraz istniejące referencje. `git fsck --full` nie wykazał uszkodzeń; obiekty nieosiągalne pozostawiono bez czyszczenia. Nie tworzono gałęzi, nie zmieniano historii i nie wykonywano push.

W trakcie pracy poza poleceniami agenta pojawił się commit `a503b1b` (`save`), obejmujący wyłącznie 10 zrzutów PRZED. Zachowano go jako przodka końcowego commita i wykonano dodatkową, zweryfikowaną kopię `../MAD-NET-09A-a503b1b.bundle`. Lokalna referencja `origin/main` również zmieniła się na ten commit. Agent nie wykonywał push ani pobierania z sieci; stanu GitHub nie weryfikowano online. Jeden merytoryczny commit agenta zawiera końcową implementację, dokumentację i zrzuty PO.

## Audyt przepływu i usprawnienia

Zakres: istniejąca sekcja kontaktowa w `cennik.html`, `dostepnosc.js`, zależności od `PLAN_DATA`, przycisków okresu i technologii oraz Leaflet. Zrzuty PRZED wykonano przed modyfikacjami na 320 / 390 / 768 / 1366 / 1920 px w lokalnym Edge. Podstawowy układ nie wymagał przebudowy i nie miał poziomego przewijania.

| Krok | Stan PRZED / problem | Stan PO |
| --- | --- | --- |
| 1. Technologia | Wielokrotny wybór działał, ale rola wyboru w cenniku i lista zainteresowań nie były wyjaśnione. Błąd trafiał tylko na dół formularza. | Jasna instrukcja: kliknięcie pakietu w cenniku dodaje go do zapytania, odznaczenie w formularzu usuwa. Grupa ma fokus programowy i opis błędu. Podgląd przewodu pozostaje niezależny. |
| 2. Pakiety | Formularz już odczytywał `PLAN_DATA`. Należało potwierdzić wszystkie warianty i usuwanie. | Zweryfikowane 13 ID: LAN 5, FIBER 3, AIR 5; dowolny, pojedynczy i wielokrotny wybór. Stabilna kolejność pakietów z katalogu, bez drugiej kopii cen i bez wysyłania cen do API. |
| 3. Okres | Cennik wypełniał preferencję, lecz zmiana w formularzu nie aktualizowała cennika. Automatyczny powrót FIBER do 24 miesięcy mógł pozostawić inną preferencję w formularzu. | Preferencja formularza przełącza istniejący przycisk cennika, jeżeli okres jest tam dostępny. Zmiana okresu przez cennik, także przy przejściu do FIBER, trafia do formularza. FIBER/12 pozostaje dozwoloną prośbą o ustalenie warunków z ostrzeżeniem o braku opublikowanej ceny. |
| 4. Adres | Dwie niepuste wartości wystarczały nawet bez numeru. Zmiana adresu mogła zachować poprzednią pinezkę albo zastosować spóźniony wynik wyszukiwania. | Adres bez punktu wymaga miejscowości oraz ulicy i numeru; gdy nie ma ulicy, wystarczy numer budynku. Edycja usuwa stary punkt i przerywa oczekujące geokodowanie; spóźnione odpowiedzi są ignorowane. |
| 5. Mapa | Biblioteka miała obsługę błędu, ale nie limit oczekiwania ani czytelny stan awarii podkładu. Mapa nie była wyraźnie oznaczona jako opcjonalna. | Opcjonalna mapa, 12 s na bibliotekę i 10 s na adres, komunikat i ponowienie podkładu. Poprawny adres pozwala wysłać zapytanie bez mapy i współrzędnych. Możliwy też sam ręczny punkt, wskazany przyciskiem z klawiatury lub dotykiem. |
| 6. Kontakt i błędy | Zasada telefon lub e-mail już istniała. Telefon z literami i odpowiednią liczbą cyfr przechodził walidację; błędy nie miały `aria-invalid` ani powiązań z polem. | Nadal wystarcza jeden kontakt. Kontrola formatu telefonu, e-maila, długości, lokalizacji i prośby o kontakt. Błędy przy polach, `aria-describedby`, fokus na pierwszym błędzie i wspólne podsumowanie `aria-live`. Klawiatury `tel` i `email`. |
| 7. Wysłanie | Istniała blokada równoległej próby, ale bez timeoutu. Błędy HTTP z HTML kończyły się niejasnym błędem JSON. Samo `{ok:true}` uruchamiało komunikat o wysłaniu do skrzynki operatora. Kopiowanie wymagało poprawnego formularza i zgody. | Timeout 15 s, rozróżnienie 400/404/405/429/500/503, sieci i JSON. Wymagane ścisłe potwierdzenie `accepted` z identyfikatorem. Zachowane dane po błędzie, klucz idempotencji przy ponowieniu, blokada identycznego przyjętego zapytania i odstęp `Retry-After`. Kopiowanie działa również dla niepełnego szkicu, bez POST. |

Nie wymagamy imienia i nazwiska, uwag, obu sposobów kontaktu ani współrzędnych przy wystarczającym adresie. Jedynym dodatkowym polem jest niewidoczna pułapka antyspamowa `website`; nie wymaga działania klienta i nie zastępuje ochrony backendu. Prośba o kontakt jest teraz przekazywana jako `consent: true` — wcześniej nie trafiała do JSON.

Przed wysłaniem przerywane jest oczekujące wyszukiwanie adresu, aby jego opóźniony wynik nie zmieniał wysyłanego szkicu. Po błędzie nic nie jest resetowane. Reset następuje wyłącznie po świadomym użyciu przycisku nowego zapytania. Formularz nie zapisuje danych w `localStorage` i nie wysyła ich automatycznie po powrocie internetu.

## PRZED / PO

[Galeria 20 zrzutów](09A-galeria.html): pięć szerokości, stan przed wysłaniem i po błędzie, PRZED/PO. Dane są syntetyczne. Zrzuty mają skalę 1 i ograniczony ruch; na czas zapisu sekcji ukryto przyklejony nagłówek. Układ, CTA i ilustracje poza sekcją formularza pozostają bez zmian.

| Szerokość | Przed wysłaniem | Błędy: brak kontaktu i prośby o kontakt |
| --- | --- | --- |
| 320 | [PRZED](zrzuty/przed-320.jpg) / [PO](zrzuty/po-320.jpg) | [PRZED](zrzuty/przed-bledy-320.jpg) / [PO](zrzuty/po-bledy-320.jpg) |
| 390 | [PRZED](zrzuty/przed-390.jpg) / [PO](zrzuty/po-390.jpg) | [PRZED](zrzuty/przed-bledy-390.jpg) / [PO](zrzuty/po-bledy-390.jpg) |
| 768 | [PRZED](zrzuty/przed-768.jpg) / [PO](zrzuty/po-768.jpg) | [PRZED](zrzuty/przed-bledy-768.jpg) / [PO](zrzuty/po-bledy-768.jpg) |
| 1366 | [PRZED](zrzuty/przed-1366.jpg) / [PO](zrzuty/po-1366.jpg) | [PRZED](zrzuty/przed-bledy-1366.jpg) / [PO](zrzuty/po-bledy-1366.jpg) |
| 1920 | [PRZED](zrzuty/przed-1920.jpg) / [PO](zrzuty/po-1920.jpg) | [PRZED](zrzuty/przed-bledy-1920.jpg) / [PO](zrzuty/po-bledy-1920.jpg) |

## Kontrakt API i backend

[09A-kontrakt-api.md](09A-kontrakt-api.md) opisuje rzeczywisty JSON frontendu, 13 dozwolonych pakietów, wymagane i opcjonalne pola, walidację, przyjęcie/odpowiedzi, błędy, idempotencję, limity, pułapkę antyspamową oraz wymagania dotyczące danych osobowych. `api/README.md` prowadzi do tego dokumentu.

Frontend nadal wykonuje `POST api/zapytanie.php`. **Endpoint ani SMTP nie powstały.** Sukcesy w testach są kontrolowanymi odpowiedziami, nie rzeczywistymi wiadomościami. GitHub Pages nie uruchomi PHP; umieszczenie tam takiego pliku nie wdraża API. Dokument przedstawia wariant istniejącego hostingu PHP, serwera za reverse proxy albo osobnej usługi backendowej. Nie wybrano infrastruktury i nie dodano płatnej integracji.

Odpowiedź `accepted` oznacza trwałe przyjęcie do obsługi, nie doręczenie e-maila ani potwierdzenie zasięgu. Przy timeoutach wynik może być nieznany; niezmieniony szkic zachowuje klucz, a backend musi zapewnić atomową deduplikację. Sam frontend nie zapewnia trwałości zgłoszeń ani ochrony antyspamowej.

## Walidacja

| Polecenie / kontrola | Wynik |
| --- | --- |
| `npm run verify` | PASS — 18 testów, build 9 stron. |
| `npm run test:formularz` | PASS — 18 grup scenariuszy, pięć wymaganych szerokości, bez nieobsłużonych wyjątków JavaScript. |
| `npm run test:browser` | PASS — HOME, SC/APC, LINK/ACT, panele, 286 tras, 80 kombinacji tabel, nawigacja, 45 układów oferty, 18 pomiarów portów i 18 grup testów formularza. |
| `npm run test:integracja` | PASS — 63 układy dziewięciu stron i zgodność serwowanych zasobów z buildem, także w końcowym powtórzeniu po zawijaniu tekstu. |

Test formularza obejmuje 13 pakietów i ich usuwanie, dowolny pakiet, okresy, sam telefon i sam e-mail, błędne/puste/za długie dane, klawiaturę, powiązania błędów, wszystkie wymagane odpowiedzi API, niepełny JSON, offline, timeout, zachowanie danych, ponowienie z tym samym kluczem i blokadę duplikatów. Mapa: kontrolowane geokodowanie, zmiana adresu, spóźniona odpowiedź, sam punkt, usunięcie znacznika, awaria biblioteki i kafelków oraz ponowienie podkładu. Kopiowanie sprawdzono bez zgody i bez POST.

Po pełnej regresji jedynym uzupełnieniem aplikacji była lokalna reguła zawijania tekstu komunikatu. Odtworzono ucięcie 80-znakowego identyfikatora API: treść miała 822 px w polu 250 px, mimo poprawnej szerokości dokumentu. Po zawijaniu treść mieści się w 250 px. Końcowy test formularza sprawdza taki identyfikator przy każdej z pięciu szerokości. Dla tej korekty powtórzono `verify`, `test:formularz` i `test:integracja` — wszystkie PASS; logika JavaScript jest identyczna z wersją z pełnego zestawu.

Odtworzono także kolizję: timeout biblioteki mapy po odpowiedzi API nadpisywał wynik wysyłki komunikatem o błędzie mapy. Poprawka pozostawia problem mapy w jej panelu, zachowując wynik wysyłki; nowy scenariusz potwierdza to po upływie 12 s zarówno dla przyjęcia, jak i błędu API. Wstępne przebiegi przerwano przy dopracowaniu tego przypadku, po czym ponowiono `verify`, cały test formularza i końcowy pełny zestaw.

Jedna pełna próba zatrzymała się w niezmienionym teście FIBER przy 1440 px: asercja oczekiwała próbki osłony poniżej 0,01 w stanie `CARD_CONNECTOR_APPROACH`; w siedmiu zebranych próbkach minimum wyniosło około 0,02. Podczas `CARD_INSERTING` i `CARD_CONNECTED` minimum wynosiło 0. Zapisano log i pomiary w `test-results/09A/test-browser-proba-fiber.log` oraz `fiber-proba-wyniki.json`. Ponowiono cały zestaw bez zmiany mechaniki, testu i progu asercji. Wynik końcowy wskazuje tabela powyżej; ten pomiar pozostaje ograniczeniem stabilności testu stanów przejściowych.

Wszystkie nowe żądania HTTP są mockowane; publiczny Nominatim nie otrzymał zapytań testowych. Istniejące testy przeglądarkowe używają lokalnego modułu offline z 08B.1 i lokalnych kafelków. Nowy test jest dostępny przez `npm run test:formularz` i dołączony do `test:browser`.

Zachowano istniejące asercje. Historyczny wzorzec w teście HOME otrzymał wyłącznie zatwierdzoną sekcję formularza i jej CSS, aby nadal porównywać całą geometrię. Test strukturalny nadal porównuje pozostałe `main` bajtowo i zamraża nowy formularz, CSS i skrypt stałymi sumami SHA-256. Pozostałe chronione zasoby i kontrola cen pozostały bez zmian. Mock sukcesu V21 uaktualniono do ścisłego kontraktu i dodano kontrolę przekazywania zgody oraz identyfikatora.

Logi i pomiary lokalne: ignorowany `test-results/09A/` oraz `test-results/formularz/wyniki.json`. Nie zawierają prawdziwych danych klientów ani sekretów. Wyniki błędów API i blokowanych zasobów są oczekiwanymi scenariuszami; brak nieobsłużonych wyjątków JS jest osobną asercją.

## Zmienione pliki

- `cennik.html`, `assets/js/dostepnosc.js`, nowy `assets/css/dostepnosc.css` — istniejący formularz i jego lokalne style.
- `package.json`, nowy `tests/formularz.browser.mjs` — uruchamianie testów oraz nowe scenariusze.
- `tests/home.test.mjs`, `tests/home.browser.mjs`, `tests/v21.browser.mjs` — zatwierdzony zakres wzorca formularza i mock ścisłego przyjęcia.
- `api/README.md` — odsyłacz do kontraktu i status backendu.
- `docs/etap-09/09A-formularz.md`, `09A-kontrakt-api.md`, `09A-galeria.html`, `zrzuty/` — raport, kontrakt, galeria i 20 JPG.

Bez zmian HOME, podstron usług, ilustracji 08B, `assets/js/cennik.js`, RACK, mechaniki FIBER, LINK/ACT, cen i nazw pakietów. Bez nowych zależności. Jeden lokalny commit po zielonej walidacji, bez push.

## Ograniczenia i wymagania backendowe

Sprawdzono lokalny Edge/Chromium, emulację dotyku i obsługę klawiatury oraz strukturę opisów dostępności. Nie wykonano testów fizycznego telefonu, NVDA/VoiceOver ani pełnego audytu WCAG. Mapa nie jest geodezyjnym potwierdzeniem adresu ani zasięgu; ręczny punkt ostatecznie weryfikuje operator. Testy nie potwierdzają dostępności publicznych usług mapowych, dostarczania poczty ani zabezpieczeń nieistniejącego serwera.

Szkic i klucz są w pamięci bieżącej strony; odświeżenie może je usunąć. Blokady frontendu nie zastępują walidacji, idempotencji i limitowania na serwerze. Wdrożenie wymaga HTTPS, trwałej obsługi zgłoszeń, konfiguracji poczty poza Git, monitorowania kolejki/błędów i zatwierdzenia informacji o przetwarzaniu danych. Po rzeczywistym uruchomieniu backendu należy uaktualnić komunikat o niedostępnej wysyłce.

## Maksymalnie pięć rekomendacji do 09B

1. Dopasować endpoint do istniejącego hostingu MAD-NET i udostępnić go po HTTPS pod uzgodnioną domeną, zgodnie z kontraktem.
2. Dodać trwałe przyjmowanie zgłoszeń, atomową idempotencję i pełną walidację na serwerze.
3. Skonfigurować pocztę operatora i opcjonalne potwierdzenia klienta; osobno testować przyjęcie, wysłanie przez SMTP i faktyczne dostarczenie.
4. Uruchomić limity, kontrolę honeypota, bezpieczne logi oraz monitoring nieudanych wysyłek i obsługi zgłoszeń.
5. Zatwierdzić zasady przetwarzania danych i wykonać test wdrożeniowy z osobą obsługującą zgłoszenia, w tym kontrolę na telefonie i z czytnikiem ekranu.

Od właściciela potrzebne są: nazwa obecnego hostingu i domeny (lub kontakt do opiekuna), docelowe skrzynki i adres nadawcy, decyzja czy klient ma otrzymywać automatyczne potwierdzenie, osoba odpowiedzialna za obsługę oraz zasady przechowywania danych. Dane dostępowe należy przekazać bezpiecznym kanałem, poza repo i czatem. Nie są potrzebne decyzje właściciela o języku backendu, portach ani szczegółach implementacji.
