# MAD-NET — decyzje: poprawki UI i tekstów

Odpowiedzi: 30/44 · do omówienia z Tatą: 0 · usterki do poprawy: 16/16

## 0 — Fundament wizualny (ui/00-fundament)

### 0.1. Jakim krojem pisma ma mówić strona?
**Wybór: B** — Barlow + Inter — techniczny, telekomunikacyjny (zgodnie z rekomendacją)
> Lekko „DIN-owy” krój jak na tabliczkach sprzętu i etykietach RACK; węższe nagłówki mieszczą się lepiej na telefonie.

### 0.2. Jak mocne mają być nagłówki?
**Wybór: A** — Mocne (800), normalny odstęp liter (zgodnie z rekomendacją)
> Zachowuje charakter „mocnego” serwisu, ale litery przestają na siebie nachodzić.

### 0.3. Co zrobić z drobnym, szarym tekstem?
**Wybór: A** — Min. 14 px dla opisów, 12 px tylko dla etykiet; jaśniejszy szary (zgodnie z rekomendacją)
> Kontrast co najmniej 4,5:1 (norma WCAG AA). Etykiety WIELKIMI LITERAMI mogą zostać małe.

### 0.4. Jeden styl etykiet nad nagłówkami sekcji — który?
**Wybór: A** — Czerwona kreska + numer + nazwa sekcji (zgodnie z rekomendacją)
> Np. „▌ 02 · ZABEZPIECZENIA”. Spójne ze stroną główną, które już ma kreskę.

### 0.5. Jeden system przycisków — jaki kształt?
**Wybór: C** — własny wariant
**Wariant C:** A z zaokrągleniem 10 px

### 0.6. Ile dekoracyjnych linii „płytki drukowanej” w tle?
**Wybór: BRAK**

## T — Teksty i autentyczność (zasady w etapie 0, wdrożenie w etapach 2–7)

### T.1. Co z nagłówkami w stylu „Krótko. Na czerwono.”?
**Wybór: C** — własny wariant
**Wariant C:** Wolałbym jakoś to połączyć

### T.2. Ile razy strona ma się zastrzegać?
**Wybór: A** — Jedno zdanie tam, gdzie klient podejmuje decyzję (zgodnie z rekomendacją)
> Przy cenniku i formularzu: „Dostępność sprawdzamy pod Twoim adresem” — z realnym czasem odpowiedzi od Taty. Pozostałe dopiski znikają.

### T.3. Jakim językiem ma mówić strona?
**Wybór: BRAK**

### T.4. Jakie ikony na stronie?
**Wybór: BRAK**

### T.5. Co z poświatami, gradientami i „technicznymi” odznakami?
**Wybór: A** — Usunąć ozdobniki; świecą tylko diody urządzeń (zgodnie z rekomendacją)
> Płaskie tła, cienkie obramowania. Mapa bez współrzędnych i odznak, cennik bez legendy kolorów. Poświata zostaje tylko tam, gdzie świeci prawdziwy sprzęt (diody, porty).

### T.6. Czy strona ma tłumaczyć, jak jej używać?
**Wybór: A** — Bez instrukcji; jedna krótka podpowiedź przy RACK (zgodnie z rekomendacją)
> „Wskaż port, żeby zobaczyć pakiet” — raz, przy szafie. Kafelki i tabele tłumaczą się same.

### T.7. Czym pokazać, że za stroną stoi prawdziwa firma?
**Wybór: BRAK**

## 1 — Nagłówek, menu i stopka (ui/01-nawigacja)

### 1.1. Co ma robić czerwony przycisk w nagłówku na telefonie?
**Wybór: BRAK**

### 1.2. Jak ma wyglądać rozwijana lista „Usługi”?
**Wybór: A** — Lista z ikonami i jednozdaniowym opisem (zgodnie z rekomendacją)
> Panel ~360 px: ikona, nazwa, krótki opis; na dole „Wszystkie usługi →”.

### 1.3. Jak nagłówek ma się zachowywać przy przewijaniu?
**Wybór: BRAK**

### 1.4. Jaka stopka na wszystkich stronach?
**Wybór: A** — Rozbudowana: 4 kolumny (zgodnie z rekomendacją)
> Firma (logo + 1 zdanie) · Kontakt (tel., e-mail, adres, godziny) · Usługi · Informacje (prywatność, cennik, mapa strony).

## 2 — Strona główna (ui/02-home)

### 2.1. Jaki układ HERO strony głównej?
**Wybór: BRAK**

### 2.2. Co z sekcjami, które mówią to samo?
**Wybór: A** — Scalić: krótki pasek + jedna sekcja „Dlaczego MAD-NET”; usunąć karty-cytaty (zgodnie z rekomendacją)
> Strona krótsza o ~1 ekran. Proces „Od zapytania do działania” zostaje.

### 2.3. Jak ułożyć karty usług na stronie głównej?
**Wybór: A** — Bento: duża karta Internet wypełniona treścią (zgodnie z rekomendacją)
> W karcie Internet: chipy LAN / FIBER / AIR z prędkościami i przycisk „Sprawdź dostępność”. Pozostałe 4 karty bez zmian układu.

### 2.4. Jakie konkrety pokazać w kartach LAN / FIBER / AIR?
**Wybór: A** — Tylko maksymalna prędkość: „do 300 Mbit/s” (zgodnie z rekomendacją)
> Liczba w kolorze technologii pod nazwą. Ceny zostają wyłącznie w cenniku.

### 2.5. Jak połączyć mapę z listą miejscowości?
**Wybór: BRAK**

## 3 — Cennik (ui/03-cennik)

### 3.1. Jak uporządkować HERO cennika (RACK zostaje bez zmian)?
**Wybór: A** — RACK bez zmian, porządek dookoła (zgodnie z rekomendacją)
> Krótka etykieta w jednej linii, przyciski z systemu z etapu 0, statystyki jako czytelne chipy.

### 3.2. Co ma być najważniejsze w karcie pakietu?
**Wybór: C** — własny wariant
**Wariant C:** A, ale nie zmieniaj "nazw marketingowych" pakietów czyliFIBER-100, LAN-80, AIR-60 itp.
"▣ 1 × SC/APC SIMPLEX" jest niepotrzebne

### 3.3. Jak pokazać pakiety na telefonie?
**Wybór: BRAK**

### 3.4. Czy wyróżniać jeden pakiet w każdej technologii?
**Wybór: C** — własny wariant
**Wariant C:** chcę etykiety.
oferta docelowo zmieni się na 4 pakiety dla każdej z technologii - rozmawiałem już o tym z Tatą

### 3.5. Jak pokazać opłaty jednorazowe i dodatkowe?
**Wybór: A** — Od razu widoczna, czytelna tabela (zgodnie z rekomendacją)
> Dwie kolumny (pozycja · kwota), pogrupowane: aktywacja / sprzęt / serwis.

## 4 — Formularz dostępności (ui/04-formularz)

### 4.1. Jaki układ formularza dostępności?
**Wybór: A** — Jedna strona, dwie kolumny: mapa przyklejona przy przewijaniu (zgodnie z rekomendacją)
> Prawa kolumna (mapa + wybrany adres) „jedzie” razem z formularzem. Wszystko widać naraz.

### 4.2. Czy mapa w formularzu ma być widoczna od razu?
**Wybór: B** — Widoczna od razu (ładuje się po wejściu w sekcję) (rekomendowane było A)
> Mapa zawsze na miejscu; pinezka ustawia się po wpisaniu adresu.

### 4.3. Co ma robić główny przycisk, dopóki wysyłka nie działa?
**Wybór: C** — własny wariant
**Wariant C:** Wyślij zapytanie i Zadzwoń
nie każdy ma program pocztowy na urządzeniu  lub ma nieskonfigurowany, więc preferowałbym wysyłkę formularza z zapytaniem prosto na skrzynkę Taty, na stronie ma się pojawić potwierdzenie wysłania zapytania, a na maila klienta ma przyjść podziękowanie za zainteresowanie z podsumowaniem info przekazanego w formularzu z informacją o skontaktowaniu się z nim w najbliższym czasie. W formularzu do zaznaczenia preferowana forma kontaktu.
W zależności od wybranej lokalizacji przyłączenia internetu - funkcja może przeprowadzić "wstępną analizę zapytania"  - przede wszystkim jeżeli podany adres zawiera się w zatwierdzonym obszarze to klient mógłby  w tym mailu otrzymać informację o wstępnym zakwalifikowaniu ale wymaga ostatecznego potwierdzenia.

## 5 — Katalog usług (ui/05-katalog)

### 5.1. Jak ułożyć katalog usług?
**Wybór: BRAK**

### 5.2. Czy dodać pasek skrótów na górze katalogu?
**Wybór: BRAK**

## 6 — Podstrony usług (ui/06-podstrony)

### 6.1. Jaki układ sekcji na podstronach usług?
**Wybór: BRAK**

### 6.2. Jak mają wyglądać pytania i odpowiedzi (FAQ)?
**Wybór: A** — Karty z „+”, jak opłaty w cenniku (zgodnie z rekomendacją)
> Każde pytanie w karcie; po kliknięciu rozwija się odpowiedź, „+” zmienia się w „−”.

### 6.3. Jak zakończyć każdą podstronę?
**Wybór: A** — Wyraźny pasek: telefon, e-mail, przycisk — taki sam wszędzie (zgodnie z rekomendacją)
> Ciemnoczerwone tło, trzy duże „kafle” akcji. Spójny z sekcją kontaktu na stronie głównej.
**Uwaga:** Zachowaj pod nagłówkiem krótki opis typu "Opisz wskazówki odnośnie budynku, dojazdu czy innych infrormacji."

### 6.4. Co z powtórzeniami na stronie Internet?
**Wybór: BRAK**

## 7 — Kontakt i O firmie (ui/07-kontakt-o-firmie)

### 7.1. Jaka ma być strona Kontakt?
**Wybór: A** — Pełna: karty kontaktowe, godziny, mapa dojazdu, link do formularza (zgodnie z rekomendacją)
> Telefon(y), e-mail, adres biura, godziny otwarcia, mapa z pinezką biura i przycisk „Sprawdź dostępność internetu”.

### 7.2. Gdzie opowiedzieć o firmie?
**Wybór: A** — Osobna strona „O firmie” (zgodnie z rekomendacją)
> Historia (od kiedy działa), kto prowadzi firmę, obszar działania, wartości, zdjęcia z pracy. Najbardziej osobista część serwisu.

### 7.3. Który numer telefonu pokazywać?
**Wybór: B** — Jeden numer wszędzie
> Wpisz w uwagach, który. Prostsze dla klienta.
**Uwaga:** 608 144 747 jest właściwy; "91 387 45 00" to był numer "przykładowy"

## 8 — Grafika i zdjęcia (ui/08-grafika)

### 8.1. Jak naprawić logo z czarnym prostokątem?
**Wybór: A** — Wierne odtworzenie znaku w SVG (zgodnie z rekomendacją)
> Ostre na każdym ekranie (także 4K i telefonach), przezroczyste tło, lekki plik. Kształt 1:1 do akceptacji Taty.

### 8.2. Jakie obrazy dla pięciu usług?
**Wybór: A** — Prawdziwe zdjęcia z realizacji MAD-NET (zgodnie z rekomendacją)
> Zrobione przez Ciebie / Tatę (sprzęt, montaż, szafa, antena), obrobione w jednym ciemnym stylu z czerwonym akcentem. Do czasu dostarczenia — obecne zdjęcia bez wtopionych ikon.
**Uwaga:** narazie nie mam żadnych zdjeć prawdziwych, zatem podmień grafiki usług na nowe lepsze

### 8.3. Jakie zdjęcie w HERO strony głównej?
**Wybór: BRAK**

## 9 — Scalenie, testy i publikacja (ui/09-scalenie-qa)

### 9.1. Jak chcesz akceptować zmiany przed scaleniem?
**Wybór: A** — Każdy etap osobno — galeria PRZED/PO przed scaleniem (zgodnie z rekomendacją)
> Widzisz efekt każdej gałęzi (390 / 768 / 1440 px) i możesz poprosić o poprawki, zanim trafi do main.

### 9.2. Czy przed publikacją sprawdzasz stronę na swoim telefonie?
**Wybór: A** — Tak — podgląd w sieci domowej na telefonie (zgodnie z rekomendacją)
> Uruchomię podgląd dostępny w Twojej sieci Wi-Fi; otwierasz link na telefonie i zgłaszasz uwagi.

## Usterki

- **U1** [POPRAWIĆ] Cennik · Opłaty jednorazowe, przypis pod tabelą (etap 3): Klient widzi notatkę dla programisty: „W razie zmian warunków handlowych należy zaktualizować dane w prototypie przed publikacją.” → Usunąć ze strony (informacja zostaje w dokumentacji repo).
- **U2** [POPRAWIĆ] Internet · FAQ „Czy każda technologia jest dostępna…” (etap 6): „Formularz w obecnej wersji demonstracyjnej nie wysyła wiadomości.” — klient czyta, że strona jest wersją demo. → Usunąć. O stanie wysyłki informuje tylko sam formularz (pytanie 4.3).
- **U3** [POPRAWIĆ] Kontakt · Cała strona (etap 7): Ramka „Strona tymczasowa… Samo otwarcie tej strony nie wysyła wiadomości.” → Zastąpić pełną stroną Kontakt (pytanie 7.1).
- **U4** [POPRAWIĆ] Wszystkie · Numer telefonu (etap 1–7): Dwa numery i trzy zapisy: „91 387 45 00”, „+48 91 387 45 00”, „☎ 608 144 747”. → Jeden zapis w tekście (91 387 45 00) i link tel:+48…; role numerów według pytania 7.3. — uwaga: ma zostać tylko numer 608 144 747, numer 91 387 45 00 ma zniknąć wszędzie
- **U5** [POPRAWIĆ] Cennik · Formularz dostępności (etap 4): Nazwa firmy zapisana jako „Mad-Net” — wszędzie indziej „MAD-NET”. → Ujednolicić na MAD-NET.
- **U6** [POPRAWIĆ] Wszystkie · Linki i przyciski (etap 0 + właściciele stron): Strzałka ↗ (zwyczajowo „otwiera inny serwis”) stoi przy ok. 50 linkach wewnętrznych, np. „Sprawdź dostępność ↗”, „Zobacz cennik ↗”, a ↘ przy „Przeglądaj pakiety”. → → dla linków wewnątrz strony, ↗ tylko dla zewnętrznych (pytanie 0.5). — uwaga: można zmienić strzałki na cos innego jesli bedzie tak lepiej
- **U7** [POPRAWIĆ] Katalog i 5 podstron · Etykiety nad nagłówkami (etap 5, 6): „01 / MAD-NET”, „02 / MAD-NET”, „03 / MAD-NET” — etykieta powtarza nazwę firmy zamiast mówić, co jest w sekcji. → Etykieta z nazwą sekcji albo bez etykiety (pytanie 0.4).
- **U8** [POPRAWIĆ] Cennik · Czas umowy (etap 3, 4): Przy szafie RACK: „1 rok / 2 lata / Bezterminowo”, w formularzu: „24 miesiące / 12 miesięcy / Bezterminowo — Cena ustalana indywidualnie”. Ta sama rzecz nazwana na dwa sposoby i w innej kolejności. → Jedno nazewnictwo i kolejność w obu miejscach, np. „24 miesiące · 12 miesięcy · bez okresu umowy”.
- **U9** [POPRAWIĆ] Cennik · Numeracja sekcji (etap 3): Sekcje numerowane „01 / 01A / 02 / 03” — „01A” wygląda na pozostałość po wersji roboczej. → Numeracja ciągła albo bez numerów (pytanie 0.4). — uwaga: numeracja bez 0 na początku, czyli 1, 2, 3...
- **U10** [POPRAWIĆ] Sieci IT, Monitoring · Zdjęcia (etap 6, 8): Podpis „Fotografia ilustracyjna istniejącego katalogu usług.” jest zrozumiały tylko dla autora strony. Monitoring używa zdjęcia serwerowni z działu IT. → Usunąć podpis; na monitoringu zdjęcie kamery lub alarmu (etap 8).
- **U11** [POPRAWIĆ] Strona główna · „Zaufanie budowane na lokalnych relacjach” (etap 2): Karty z dużym cudzysłowem „ wyglądają jak opinie klientów, a to hasła firmy bez autora. → Usunąć albo zastąpić prawdziwymi opiniami (pytanie 2.2).
- **U12** [POPRAWIĆ] Strona główna · Pasek pod HERO, „Dlaczego MAD-NET”, karty z cudzysłowem, mapa (etap 2): Te same atuty („lokalnie”, „bez zbędnych procedur”, „bezpośredni kontakt”) powtórzone w czterech sekcjach. → Każdy atut raz, w jednej sekcji (pytanie 2.2).
- **U13** [POPRAWIĆ] Sieci IT, Internet · Teksty (etap 6): „Internet” raz wielką, raz małą literą w środku zdania. → „internet” małą literą (zgodnie z zasadami pisowni), poza początkiem zdania i nazwami.
- **U14** [POPRAWIĆ] Strony WWW · Makieta na trzech urządzeniach (etap 6): Fikcyjna „pracownia.example” i dwa osobne zastrzeżenia, że to nie jest portfolio MAD-NET. → Pokazać prawdziwy przykład — tę stronę MAD-NET, którą właśnie robicie — i usunąć zastrzeżenia.
- **U15** [POPRAWIĆ] Formularz · Komunikaty (etap 4): Teksty dla klienta brzmią jak dokumentacja: „To potwierdzenie przyjęcia do obsługi, nie doręczenia wiadomości e-mail.”, „Pozostaw puste”, „Wymagana jest przynajmniej jedna technologia. Wybór pakietu w cenniku dodaje go do zapytania…”. → Przepisać na krótkie, zwykłe zdania („Dziękujemy, odezwiemy się w [czas].”).
- **U16** [POPRAWIĆ] Strona główna · Sekcja „Jak to działa?” (etap 2): Kroki „Ustalamy potrzeby — Dobieramy najlepsze rozwiązania” i „Realizacja i montaż — Sprawna instalacja w dogodnym terminie” można wkleić na stronę dowolnej firmy. → Opisać prawdziwy przebieg: kto dzwoni, kiedy jest wizyta, ile trwa podłączenie (fakty od Taty).

## Uwagi ogólne
RACK musi zostać, ale wymaga poprawek. kolor czerwony to przewodni, nowe logo tacie się podoba, przetwórz je tylko do svg. na pytania bez udzielonej odpowiedzi odpowiem po tym jak przeanalizujesz udzielone odpowiedzi i przygotujesz kolejny html decyzyjny który będzie je zawierać w formie dostosowanej pod poznane informacje oraz inne kolejne nowe pytania które powstaną

Na podstawie tych decyzji rozpisz szczegółowo etapy w docs/ui-redesign/PLAN.md, przygotuj STYL_TEKSTOW.md i uruchom etapy: najpierw 0, potem 1–8 równolegle na osobnych gałęziach, na końcu scalenie do main i push do origin. Nie zmieniaj cen, pakietów, RACK ani trasowania przewodów.