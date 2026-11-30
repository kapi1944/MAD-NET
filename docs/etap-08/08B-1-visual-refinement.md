# Etap 08B.1 — HOME i Internet

Baza porównania to `6a55728` na czystej gałęzi `main`. Poprzedni lokalny commit to `336d237`. Lokalna referencja `origin/main` wskazywała `68ca87d`.

## Ustalenia i poprawki

| Obszar | Przed | Po |
| --- | --- | --- |
| LAN | Płaska bryła wtyku, dominujący kabel i mało czytelny zatrzask. | Wtyk RJ-45 w lekkiej perspektywie. Osiem styków biegnie po powierzchni korpusu do czoła. Widoczne są żebrowana osłona i zatrzask pod wtykiem. |
| FIBER | Przekrój w zielonej obudowie utrudniał odróżnienie wtyku od adaptera. | Dwa osobne elementy SC/APC Simplex na osi połączenia. Widoczna ferrula, klucz prowadzący, pojedyncza komora i kołnierz adaptera. Zielony oznacza sprzęt, pomarańczowy nadal oznacza ofertę FIBER. |
| AIR | Fale, kropki i linie kierunkowe konkurowały z małymi antenami. | Dwie skierowane na siebie anteny z reflektorem, promiennikiem i uchwytem masztowym. Trzy łuki pokazują transmisję radiową. |
| HOME | Ciemny kadr pomijał słońce, a powtórzenia wokół CTA odsuwały zdjęcie na telefonie. | Szerszy, jaśniejszy kadr obejmuje latarnię i zachód słońca. Krótsze wprowadzenie prowadzi do CTA. Nagłówek „Internet. Po sąsiedzku.” pozostaje w HERO. |
| HERO Internet | Numeracja przycisków odciągała uwagę od wyboru. Opis i odsyłacz były rozrzucone pod RACK. | Wybrany przycisk zyskał kolorowe wypełnienie i podkreślenie. Tytuł, opis i link tworzą jedną kartę pod istniejącym RACK. |

## Porównanie w Edge

[Galeria PRZED/PO](08B-1-galeria.html) zawiera 20 pełnych zrzutów HOME i Internetu przy **320, 390, 768, 1366 i 1920 px**. Kontrola kompozycji objęła oba HERO, ilustracje, kolejność CTA, wyrównanie i odstępy. Na obu stronach szerokość dokumentu odpowiadała szerokości okna i nie wykryto kolizji tekstu ani błędów JS. Kontrast tytułów w panelu RACK wynosi **5,57:1–6,87:1**, a opisu **10,22:1**.

Przy 390 px kadr HOME skrócił się z 256 do 223 px. Przy 768 px fotografia jest wyrównana do krawędzi treści i ma 730 px szerokości zamiast 560 px. Wysokość panelu RACK przy 320 i 390 px spadła ze 152 do 133 px. Przełączanie LAN/FIBER/AIR klawiaturą zachowuje wymiary panelu. Obrys szafy i porty zachowują proporcje z bazy.

## Testy

| Polecenie | Wynik |
| --- | --- |
| `npm run verify` | PASS · 18 testów i build 9 stron |
| `npm run test:home` | PASS · 9 szerokości, 45 porównań pikselowych dalszych sekcji, mapa, CTA i regresja cennika |
| `npm run test:oferta` | PASS · 45 układów, dotyk, klawiatura, FAQ i CTA |
| `npm run test:nawigacja` | PASS · 243 odnośniki, menu i 12 przekierowań starych adresów |
| `npm run test:browser` | PASS · pełna regresja, w tym 286 tras bez kolizji, 80 kombinacji tabel i 18 pomiarów portów |

Zrzuty używają lokalnego podkładu mapy HOME i ustawienia ograniczonego ruchu. Standardowy test HOME w osobnym kontekście dotykowym pobrał kafelki online. W pełnej regresji zablokowano publiczne hosty i podano istniejące lokalne kafelki również w tym kontekście. Pierwsza próba z samą blokadą zakończyła się limitem oczekiwania na obrazy mapy. Pliki testów i ich asercje pozostały bez zmian.

Geometrię SC/APC odniesiono do modelu z etapu 05 oraz istniejącej ilustracji sprzętu w repozytorium. SVG przedstawiają ogólną konstrukcję sprzętu, bez wskazania konkretnego modelu operatora. Ruch i dotyk sprawdza regresja przeglądarkowa. Cennik, jego mechanika FIBER oraz cztery pozostałe podstrony ofertowe pozostają poza zmianami. [Model SC/APC](../fiber-etap05/RAPORT.md)

**Następne zadanie do rozważenia.** Sprawdzić HERO na fizycznym telefonie w świetle dziennym i ocenić ostrość zdjęcia na dużym monitorze. Jeśli potrzebny jest lepszy materiał, pozyskać oryginał zdjęcia latarni z potwierdzonymi prawami do publikacji.
