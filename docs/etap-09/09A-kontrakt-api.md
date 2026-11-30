# 09A — kontrakt API zapytań o dostępność, wersja 1

**Stan:** specyfikacja przyszłego backendu. Produkcyjny endpoint i SMTP nie są wdrożone. Testy używają wyłącznie kontrolowanych odpowiedzi HTTP i danych syntetycznych.

## Żądanie

`POST api/zapytanie.php`, względem adresu strony. Na stronie pod `/MAD-NET/` oznacza to `/MAD-NET/api/zapytanie.php`.

Nagłówki:

```http
Content-Type: application/json
Accept: application/json
Idempotency-Key: 00112233445566778899aabbccddeeff
```

Wartość nagłówka powyżej jest przykładem. Frontend generuje losowy klucz z 32 znaków szesnastkowych. Używa `credentials: same-origin`, `cache: no-store` i limitu oczekiwania 15 sekund. Klucz nie zawiera danych klienta. Kolejna próba z identycznym szkicem zachowuje klucz; zmiana danych lub świadome przygotowanie nowego zapytania tworzy nowy klucz. Stan istnieje tylko w pamięci otwartej strony. Odświeżenie strony go usuwa — to nie jest trwały system deduplikacji po stronie klienta.

Przykład wyłącznie syntetyczny:

```json
{
  "name": "Osoba testowa",
  "town": "Miejscowość testowa",
  "street": "Testowa 12",
  "phone": "+48 000 000 000",
  "email": "",
  "comment": "Przykład testowy, nie wysyłać wiadomości.",
  "term": "24",
  "interest": [
    {"tech": "LAN", "packages": ["LAN-10M", "LAN-20M"]},
    {"tech": "FIBER", "packages": []}
  ],
  "position": null,
  "mapSource": "none",
  "consent": true,
  "website": ""
}
```

| Pole | Typ i ograniczenia | Wymagalność / znaczenie |
| --- | --- | --- |
| `name` | String, po trim do 100 znaków | Opcjonalne, pusty string dozwolony. |
| `town` | String, po trim do 90 znaków | Bez punktu: przynajmniej 2 znaki. Przy punkcie opcjonalne. |
| `street` | String, po trim do 130 znaków | Bez punktu: ulica i numer albo sam numer budynku w miejscowości bez ulic; co najmniej jedna cyfra. Przy punkcie opcjonalne. Numer działki można doprecyzować w uwagach. |
| `phone` | String, po trim do 25 znaków; 7–15 cyfr, opcjonalny początkowy `+`, spacje, nawiasy, kropki i myślniki | Telefon **lub** e-mail. Format nie dowodzi, że numer istnieje. Pusty string dozwolony, jeśli jest e-mail. |
| `email` | String, po trim do 150 znaków; poprawny adres e-mail | E-mail **lub** telefon. Walidować również na serwerze; walidacja przeglądarki nie potwierdza własności skrzynki. |
| `comment` | String do 600 znaków po trim; dopuszczone zwykłe nowe linie | Opcjonalne. Traktować jako tekst, nigdy jako HTML ani nagłówki pocztowe. |
| `term` | String: `24`, `12`, `none` | Wymagane; preferencja, nie zawarta umowa ani gwarancja ceny. |
| `interest` | Tablica 1–3 obiektów `{tech, packages}` | Wymagana co najmniej jedna technologia, bez powtórzeń technologii. |
| `interest[].packages` | Tablica 0–5 dozwolonych ID właściwej technologii | Bez duplikatów. Pusta tablica oznacza „Dowolny pakiet”, nie brak zainteresowania. |
| `position` | `null` lub obiekt `{lat, lng}` z liczbami skończonymi; szerokość −90…90, długość −180…180 | Opcjonalne przy wystarczającym adresie. Przy braku adresu wymagane obie współrzędne. Nie przyjmować stringów, `NaN` ani nieskończoności. |
| `mapSource` | String: `none`, `geocode`, `manual` | `none` tylko z `position: null`; pozostałe tylko z punktem. |
| `consent` | Boolean, wyłącznie `true` | Wymagana prośba o kontakt i potwierdzenie wykorzystania danych do obsługi zapytania. Wersję treści i czas przyjęcia rejestruje serwer. Nie traktować tego pola jako zgody marketingowej. |
| `website` | String, do 200 znaków, wymagany pusty | Pułapka antyspamowa poza widocznym interfejsem i kolejnością klawiatury. Serwer sam sprawdza jej wartość. |

Opcjonalne pola tekstowe frontend wysyła jako `""`, nie `null`. Pozostałe pola JSON mają stałe typy. Limit całego body po stronie serwera: proponowane 16 KiB, z kontrolą przed parsowaniem. Serwer odrzuca nieznane pola, błędne typy, zbyt długie wartości i niedozwolone znaki sterujące. Długość tekstów liczyć zgodnie z frontendem (jednostki UTF-16) albo przyjąć równie restrykcyjne, opisane ograniczenie. Nie obcinać danych po cichu.

## Technologie i pakiety

Źródłem prawdy jest istniejące `PLAN_DATA` w `assets/js/cennik.js`. Formularz korzysta z niego bez drugiej kopii cen. Wdrożenie backendu musi sprawdzać ID według zatwierdzonego katalogu i uzgadniać jego wersję z frontendem. Żądanie nie zawiera cen; klient nie może ich narzucić.

| Technologia | Dozwolone ID |
| --- | --- |
| LAN | `LAN-10M`, `LAN-20M`, `LAN-40M`, `LAN-60M`, `LAN-80M` |
| FIBER | `FIBER-50M`, `FIBER-100M`, `FIBER-300M` |
| AIR | `AIR-10M`, `AIR-20M`, `AIR-40M`, `AIR-60M`, `AIR-80M` |

Wybór wielu technologii i wielu pakietów to jedno zapytanie, nie kilka zamówień. Dla FIBER nie opublikowano ceny rocznej: `term: "12"` może być prośbą o indywidualne ustalenie, bez wymyślania ceny. `none` również wymaga indywidualnej wyceny. Wyłączenie technologii usuwa jej pakiety ze szkicu. Podgląd jednego przewodu w cenniku pozostaje niezależny od listy zainteresowań; wybór karty lub portu dodaje pakiet do zapytania.

## Przyjęcie i odpowiedzi

Nowe przyjęcie: **202 Accepted**. Odtworzenie wcześniejszego wyniku dla tego samego klucza i danych: **200 OK** lub ten sam 202. W obu przypadkach:

```json
{"ok": true, "status": "accepted", "requestId": "MADNET_TEST_001"}
```

`requestId`: niepusty, nieprzewidywalny identyfikator referencyjny, do 80 znaków ASCII: litery, cyfry, `_` i `-`. Nie może zawierać adresu, telefonu ani e-maila. Sam identyfikator nie uprawnia do odczytu zgłoszenia.

Serwer odpowiada `accepted` dopiero po trwałym zapisaniu zgłoszenia lub niezawodnym przyjęciu do trwałej kolejki. Jeżeli nie może zapewnić obsługi i trwałości, zwraca błąd, a nie pozorny sukces. Samo uruchomienie wysyłki SMTP nie wystarcza do potwierdzenia przyjęcia bez zabezpieczenia przed utratą danych.

**Przyjęcie zapytania nie oznacza doręczenia e-maila.** Zapis w bazie, przyjęcie przez SMTP, dostarczenie do skrzynki i odpowiedź pracownika są odrębnymi zdarzeniami. Frontend nie pokazuje informacji „wysłano do biuro@…” ani „potwierdzenie dotarło” na podstawie `accepted`. Dotychczasowe `{ok:true, confirmationSent:false}` jest niepełnym potwierdzeniem i nie uruchamia ekranu sukcesu.

Błąd danych:

```json
{
  "ok": false,
  "code": "validation_error",
  "errors": {"phone": "Podaj prawidłowy numer telefonu."}
}
```

`errors` jest obiektem krótkich komunikatów tekstowych (do 200 znaków) dla znanych pól: `interest`, `town`, `street`, `name`, `phone`, `email`, `comment`, `consent`. Frontend wiąże je z polem, oznacza `aria-invalid`, ustawia fokus na pierwszym błędzie i używa `textContent`. Nieznane pola nie są wstrzykiwane do DOM. Nie zwracać treści zapytania, sekretów, śladów stosu ani szczegółów SMTP.

| Kod / awaria | Znaczenie i zachowanie frontendu |
| --- | --- |
| 400 | Błędne dane: komunikaty pól, zachowany szkic, możliwość poprawienia i ponowienia. |
| 404 / 405 | Endpoint nie istnieje lub hosting statyczny nie obsługuje POST. Bez sukcesu, dostępne kopiowanie i kontakt bezpośredni. |
| 409 | Klucz idempotencji użyty z innymi danymi. Bez przyjęcia; frontend tworzy inny klucz po zmianie szkicu. |
| 413 / 415 | Zbyt duże body / niewłaściwy typ treści. Bez sukcesu; serwer nie przetwarza żądania. |
| 429 | Zbyt wiele prób. Wymagany `Retry-After` (sekundy lub data HTTP). Frontend odczekuje wskazany czas, do godziny; przy braku poprawnego nagłówka 60 s. Backend niezależnie egzekwuje własny limit. |
| 500 / 503 | Błąd serwera / czasowa niedostępność. Szkic pozostaje, użytkownik może ponowić. |
| Timeout 15 s / błąd sieci | Nie wiadomo, czy serwer zdążył przyjąć zapytanie. Brak ekranu sukcesu; ponowienie niezmienionego szkicu zachowuje klucz. Anulowanie `fetch` nie jest anulowaniem obsługi na serwerze. |
| Brak internetu | Czytelny komunikat, bez automatycznej wysyłki po odzyskaniu sieci. Wymagane świadome ponowienie. |
| Niepoprawny JSON / brak ścisłego potwierdzenia | Bez sukcesu, zachowane wszystkie dane. `ok: "true"`, samo `ok:true`, pusty identyfikator i status inny niż `accepted` są odrzucane. |

Odpowiedzi JSON: `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`. Żądanie niezmienionego szkicu po błędzie pozostawia dane i klucz, a aktywna próba blokuje drugie równoległe wysłanie. Po potwierdzonym przyjęciu identyczne dane nie są ponownie wysyłane; przycisk nowego zapytania rozpoczyna nowy szkic.

## Ochrona serwera i antyspam

- Pełna walidacja niezależna od JavaScriptu: dozwolone technologie i ID, długości, typy, kontakt, adres lub punkt, zgoda i honeypot. Nie ufać cenom, współrzędnym ani komunikatom przesłanym z klienta.
- Idempotencja atomowa: klucz + skrót znormalizowanych danych + wynik. Dwie równoległe próby nie tworzą dwóch zgłoszeń ani dwóch wysyłek. Proponowana retencja kluczy: 24 h; ograniczyć rozmiar i dostęp do rejestru. Ten sam klucz z innym szkicem: 409. Odrzucenia przed przyjęciem, np. walidacja i 429, nie mogą blokować prawidłowego ponowienia tym samym kluczem.
- Limitowanie po stronie serwera i reverse proxy, z uwzględnieniem wspólnych adresów IP. Punkt startowy do strojenia: 5 prób / 15 min / IP oraz osobny limit globalny. To propozycja konfiguracji do sprawdzenia na docelowym hostingu, nie gwarancja istniejącej ochrony.
- Kontrola `Origin` dla przeglądarkowych POST, poprawnego `Content-Type` i metody; nie traktować samego CORS ani honeypota jako uwierzytelnienia lub kompletnej ochrony antyspamowej. Nie wprowadzać zależności od sesji/cookies, jeżeli nie są potrzebne.
- HTTPS. Sekrety SMTP wyłącznie po stronie serwera, poza repo i katalogiem publicznym. Stały nadawca i odbiorca ustaleni przez MAD-NET; dane klienta nie mogą sterować nagłówkami SMTP. Poprawnie walidowany e-mail klienta może być `Reply-To`.
- Logi techniczne bez treści formularza, pełnych adresów i kontaktów; identyfikator zgłoszenia i kod zdarzenia wystarczają do podstawowej diagnostyki. Dostęp do zgłoszeń wyłącznie dla upoważnionych osób, kopie i kolejka z kontrolą dostępu.

## Dane osobowe i mapa

Nie zapisujemy szkicu w `localStorage`, analityce ani logach frontendowych. Po nieudanej próbie pozostaje on w otwartej stronie. Odświeżenie lub zamknięcie strony może go usunąć. Kopiowanie jest świadomą czynnością użytkownika, dostępną także dla niepełnego szkicu, bez wysłania do API.

MAD-NET przed wdrożeniem powinien zatwierdzić informację o przetwarzaniu danych, zakres dostępu, okres przechowywania, zasady usuwania i dostawców obsługujących zgłoszenia. Nie zbierać dodatkowych danych na zapas. Dokument nie rozstrzyga podstaw prawnych ani docelowej treści polityki prywatności.

Mapa i geokodowanie są opcjonalne. Przy wystarczającym adresie `position: null` jest poprawne. Zmiana miejscowości lub ulicy usuwa poprzedni punkt i unieważnia oczekującą odpowiedź geokodowania. Ręczny punkt nie jest dowodem zasięgu. Backend nie wywołuje Nominatim automatycznie przy każdym POST i nie odrzuca poprawnego adresu tylko z powodu awarii mapy.

Frontend wyszukuje ukończony adres, bez autocomplete, z pamięcią wyników i przerwą co najmniej 1,1 s między żądaniami jednej strony. Limit oczekiwania: 10 s. Do usługi adresowej nie wysyła danych kontaktowych ani odsyłacza strony. Publiczny dostawca mapy/adresów otrzymuje żądania dotyczące lokalizacji; należy uwzględnić to w informacji dla użytkownika. Wszystkie testy mają kontrolowane odpowiedzi, bez zapytań do publicznego Nominatim.

## Możliwe warianty wdrożenia — decyzja po poznaniu hostingu

GitHub Pages jest hostingiem statycznym. Dodanie `api/zapytanie.php` do repo nie uruchomi PHP ani SMTP.

1. Hosting MAD-NET z obsługą PHP: endpoint i konfiguracja poza katalogiem publicznym, pod tą samą domeną. Statyczny frontend i backend mogą wtedy zachować obecny względny adres API.
2. Istniejący serwer aplikacyjny MAD-NET: obsługa zapytań na tym serwerze, a reverse proxy udostępnia `/api/zapytanie.php` przy domenie witryny. Rozszerzenie URL nie wymusza języka implementacji.
3. Frontend statyczny i osobna usługa backendowa na dostępnej infrastrukturze MAD-NET: potrzebne HTTPS, jawna konfiguracja adresu endpointu i wąski CORS z dopuszczeniem `Content-Type` oraz `Idempotency-Key`. Aktualny frontend nie ma jeszcze takiego adresu ani konfiguracji.

Nie wybrano infrastruktury ani płatnej usługi. Do 09B potrzebne są informacje o obecnym hostingu/domenie i dostępnej poczcie, docelowe skrzynki, oczekiwany sposób obsługi zapytań oraz zatwierdzone zasady przetwarzania danych. Szczegóły języka, portów i konfiguracji przygotowuje wdrażający na podstawie dokumentacji dostawcy.
