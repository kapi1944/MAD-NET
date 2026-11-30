# Etap 10A — przegląd decyzji rundy 4

Stan: ankieta przygotowana do odpowiedzi; żaden nowy wariant nie został zatwierdzony ani wdrożony.
Źródła: [runda 1](decyzje/runda-1.md), [runda 2](decyzje/runda-2.md),
[runda 3](decyzje/runda-3.md), [WDROŻENIE](WDROZENIE.md) i aktualny kod po etapie 09C.

Z 12 wskazanych tematów **0 zamknięto w całości, 12 pozostaje otwartych lub wymaga doprecyzowania**.
Nie oznacza to, że wszystkie ich części są niezdecydowane:

- **3.7:** logo ma pozostać na szafie i każdym urządzeniu; otwarte jest wykończenie
  ([runda 2, R4](decyzje/runda-2.md)).
- **4.7:** wiadomość z podsumowaniem przy podanym e-mailu jest ustalona; otwarta jest
  forma wiadomości ([runda 1, 4.3](decyzje/runda-1.md), [WDROŻENIE](WDROZENIE.md)).
- **2.5:** potencjalne obszary na mapie są tylko orientacyjne, a weryfikacja opiera się
  na liście miejscowości ([runda 3, 4.5](decyzje/runda-3.md)).
- **6.5:** wspólny szablon podstron został wybrany, ale zakres indywidualnych sekcji nie
  został jednoznacznie wybrany ([runda 3, 6.1](decyzje/runda-3.md)).
- **T.1:** wskazano połączenie haseł i konkretów; dokładna zasada pozostaje otwarta
  ([runda 1, T.1](decyzje/runda-1.md)).

| Grupa | Decyzja | Rekomendacja w ankiecie |
|---|---|---|
| A — wizualne | T.1 | B: połączyć rytm dwuczłonowego nagłówka z konkretem |
| A — wizualne | 3.7 | C: kolor na szafie, białe oznaczenia urządzeń |
| A — wizualne | 4.7 | C: prosty list, logo i dwa odnośniki; do omówienia z Tatą |
| A — wizualne | 5.1 | A: obecny układ naprzemienny, mniejsze ilustracje i konkrety |
| A — wizualne | 6.5 | B: indywidualny wyróżnik dla każdej usługi |
| A — wizualne | 8.3 | D: wybrzeże i prawdziwe zdjęcie, po dostarczeniu materiałów |
| B — funkcjonalne | 2.5 | A: mapa oraz lista miejscowości pod nią |
| B — funkcjonalne | 3.3 | B: zwarta lista; porty i trasy wymagają osobnej kontroli |
| B — funkcjonalne | 6.4 | A: RACK i schemat, bez powielających kart |
| C — techniczne | 4.4 | A: istniejący serwer firmy lub VPS po weryfikacji wymagań |
| D — informacje firmy | T.7 | B: potwierdzone dane teraz, realizacje po dostarczeniu |
| D — informacje firmy | 7.4 | A: osoba i zdjęcie po zgodzie oraz otrzymaniu materiałów |

Warianty są rekomendacjami, nie decyzjami. Kształtu zasięgu, realizacji, oferty i czasu
instalacji nie ustalano na podstawie makiet. Warianty mapy nie przedstawiają wymyślonych
granic zasięgu.

## Dane i zależności po akceptacji

Od Taty potrzebne są: potwierdzenie lokalizacji i możliwości serwera oraz SMTP, odbiorcy
zapytań i kształtu maila; ewentualne orientacyjne dane zasięgu; fakty i zgody dotyczące
realizacji i opinii; zgoda na przedstawienie osoby oraz dostępne zdjęcia; godziny, czas
odpowiedzi i montażu, jeśli mają pojawić się na stronie. Szczegóły są w zakładce
„Fakty od Taty” w ankiecie.

Po wyborze właściciela: najpierw zapisać odpowiedzi i uzgodnić kolejność, następnie
wdrażać niezależne zmiany wizualne oraz układ usług. Mobilne pakiety i Internet wymagają
kontroli interakcji RACK i przewodów; mapa zależy od potwierdzonych danych; zdjęcia,
opinie i realizacje od materiałów i zgód. Zmiany oferty, hosting backendu oraz ewentualna
zmiana architektury RACK pozostają osobnymi przyszłymi etapami.

Ankieta zachowuje klucz `madnet_ankieta_ui_r4`, identyfikatory pytań oraz litery opcji.
Zrzuty w `aktualny-widok/` pochodzą z aktualnego stanu po 09C, a makiety są jedynie
porównaniem wariantów.
