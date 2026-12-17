# MAD-NET — decyzje UI, runda 6 (część 1)

Plik ankiety: `ANKIETA_UI_R6.html` · odpowiedzi w części 1: 5/14 · reszta (3.10, 5.4, 6.4, 6.7–6.10, 7.5, 7.6) po powrocie właściciela.
Eksport: `MAD-NET_decyzje_UI_runda6.md` (Pobrane, 2026-12-16). Poniżej decyzje i uwagi dosłownie; skutki dla wdrożenia na końcu.

## Decyzje

### 3 — Cennik i pakiety

- **3.10** BRAK — drabinka cen czeka (Tata).
- **3.11** 1 — każdy pakiet w dwóch wersjach: Standard i Z opieką; przełącznik nad kartami, na fakturze jedna pozycja. **Uwagi:** „teraz wymyśliłem że można by w przypadku wyboru kilku pakietów usług zaoferować "wariant opieki" już bez dodatkowych dopłat (np gdy klient wybierze umowę na internet i/lub telewizję oraz którąś z innych usług jak założenie monitoringu itp).”
- **3.12** 1 + 2 + 3 + 4 (połączenie) — bezpłatne przyjazdy do awarii, priorytet obsługi, wymiana routera bez opłat, raz w roku zmiana ustawienia lub miejsca sieci. **Uwagi do 4:** „powyższy zakres zaproponowany powinien być oferowany w niższych cenach niz dla klientów bez opieki, aby nie narażać Taty na dodatkowe koszta, a np wymiana routera na lepszy/mocniejszy również może wiązać sie z rabatem”.
  Wniosek: zakres opieki to raczej **rabaty i pierwszeństwo** niż „wszystko za darmo” — do potwierdzenia z Tatą razem z F20 (dopłata) i 3.10.
- **3.13** 4 — najpierw prototyp A i B na telefonie → zrobiony: `prototypy/3.13-przewijanie-kart.html`.

### 8 — Grafika HERO

- **8.4** 1 + 2 (połączenie) — przejście mapa → zdjęcie oraz snop światła latarni nad mapą. **Uwagi do 2:** „początkowo myślałem aby snop powinien być skierowany w lewo, skoro latarnia ma być po prawej stronie, ale teraz zastanawiam się, czy skoro pole do wpisania miejscowości jest po lewej, to latarnia mogłaby też być po lewej i rzucać snop w prawo. przygotuj nowe 4 wizualizacje” → nowe pytanie **8.6** w tej samej ankiecie (4 wizualizacje: latarnia z lewej / z prawej / w Niechorzu na mapie / snop odsłania wybrzeże).
- **8.5** własna — „zastanawiam się nad 1 i 2” (latarnia Niechorze albo port w Mrzeżynie) → rozstrzygnie się razem z 8.6: snop w prawo pasuje do Niechorza (zachód obszaru), snop w lewo do Mrzeżyna.

### Pozostałe (5.4, 6.4, 6.7–6.10, 7.5, 7.6)

Bez odpowiedzi w części 1 — właściciel odpowie później w tej samej ankiecie.

## Fakty od Taty

Bez zmian względem rundy 5. Nadal brak: F3, F7, F9, F10, F11, F17–F21; F5 do potwierdzenia.

## Skutki dla wdrożenia (2026-12-16)

- Strona produkcyjna bez zmian: decyzje 3.11–3.12 czekają na ceny (3.10, F20), a 8.4 na wybór w 8.6.
- `prototypy/3.13-przewijanie-kart.html` — samodzielny prototyp do sprawdzenia palcem: wersja A (stuknięcie portu) i B (karta na środku), FIBER/LAN/AIR, ceny z obecnego cennika.
- `ANKIETA_UI_R6.html` — dodane pytanie 8.6. Odpowiedzi zapisane wcześniej zostają, jeśli ankieta jest otwierana z tego samego miejsca; gdy ankieta była otwarta z podglądu (adres `data:`), przeglądarka nic nie zapisuje — wtedy w Podsumowaniu „Wczytaj odpowiedzi z pliku .json” i plik `decyzje/runda-6-czesc1.json` (odpowiedzi i fakty z części 1, sprawdzone: 5/15 decyzji, 11/21 faktów).
- Silnik ankiety (skill): eksport nie wkleja już całej treści pliku, gdy ankieta jest otwarta z podglądu (wcześniej linia „Plik ankiety” miała ~215 KB).

## Uzupełnienie (2026-12-17)

Właściciel: „nie mam żadnych zdjęć, skorzystaj z darmowych zdjęć z banków zdjęć online lub wygeneruj je”. Wybrano grafiki generowane (SVG, bez licencji zewnętrznych i bez zdjęć anten — F12):

- **F12** — na stronie głównej i w katalogu usług zdjęcie anten zastąpione ilustracją `assets/img/uslugi/tv-sat.svg`.
- **3.7** — blaszka z logo w oryginalnych kolorach na czernionym, szczotkowanym metalu: `assets/img/rack-blaszka-logo.svg`, nałożona na urządzenia LAN, FIBER i AIR w `cennik.html` i `internet.html`.
- **7.5** — wariant A (rekomendowany): tabliczka z logo `assets/img/o-firmie-tabliczka.svg` w „O firmie” w miejscu znacznika. Pytanie 7.5 w ankiecie pozostaje — inny wybór Taty zastąpi grafikę.
