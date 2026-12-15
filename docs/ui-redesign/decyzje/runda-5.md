# MAD-NET — decyzje UI, runda 5

Plik ankiety: `ANKIETA_UI_R5.html` · odpowiedzi: 18/21 (z tego 11 „własna odpowiedź”) · bez odpowiedzi: 3 (8.4, 8.5, 7.5) · fakty: 11/19
Eksport: `MAD-NET_decyzje_UI_runda5.md` (Pobrane, 2026-12-15). Poniżej decyzje i uwagi dosłownie; skutki dla wdrożenia na końcu.

## Decyzje

### H — Hasła HERO

- **H.1** 1 — „Internet po sąsiedzku. 38 miejscowości w zasięgu.” **Uwagi:** „połączmy z opcją 3 czyli Internet pod sąsiedzku / Od 2013 roku.” → wdrożone: **„Internet po sąsiedzku. Od 2013 roku.”**
- **H.2** 2 — „Wybierz łącze. LAN, FIBER albo AIR.” (rekomendowane było 1). **Uwagi do 4:** „wydaje mi sie że opis ten mniejszą czcionką brzmi bardziej ludzko i zrozumiale dla nietechnicznych osób.” → wdrożone hasło z 2; opis pod hasłem bez zmian.
- **H.3** własna — „moze połączmy 4 z 2 czyli Technologia blisko Ciebie. / Od internetu i TV po alarmy i monitoring. / Coś w tym stylu” → wdrożone: **„Technologia blisko Ciebie. Od internetu i TV po alarmy i monitoring.”**
- **H.4** 1 — „Zadzwoń albo napisz. Odpowiemy w ciągu 2 dni roboczych.” **Uwagi:** „Myslę ze możnaby skrócić nagłówek dolny do Odpowiemy w ciągu 2 dni” → wdrożone: **„Zadzwoń albo napisz. Odpowiemy w ciągu 2 dni.”**
- **H.5** 3 — „Od 2013 roku. W Trzebiatowie i okolicy.” → wdrożone.

### 8 — Grafika HERO

- **8.4** BRAK → runda 6 (bez zmian).
- **8.5** BRAK → runda 6 (bez zmian).

### 2 — Strona główna

- **2.7** 2 — 9 głównych chipów + „pokaż wszystkie 38” → wdrożone (Trzebiatów, Rewal, Pobierowo, Niechorze, Pogorzelica, Mrzeżyno, Rogowo, Dźwirzyno, Kołobrzeg; wybrana miejscowość spoza dziewiątki też jest widoczna).

### 3 — Cennik i pakiety

- **3.8** własna — „1 wygląda fajnie i sprawiłoby że strona na urądzeniach mobilnych byłaby krótsza, tylko trzebaby sprawdzic jak współfunkcjonował0oby to z podłączaniem kabli/światłowodów/sygnałów” → runda 6, pytanie 3.13.
- **3.9** własna — „uważam że między wariantem A najtańszym a B kolejnym powinna być większa różnica w cenie, niż miedzy Ba kolejnym C, a D dla njabardziej wymagajacych. Dodatkowo myślałem nad czymś w stylu dodatkowego "pakietu premium/vip" z dodatkowymi benefitami jak bezpłatne przyjazdy do awarii, priorytetowa obsługa, itp który zapewni klientowi większy spokój i poczucie bezpieczeństwa za dodatkową dopłatę miesięczną wliczoną już w koszt pakietu jako cełościowo obejmujący wraz z z kosaztem samego internetu aby na fakturze nie wyszczególniać dodatkowych kosztów które mogą w oczach klienta wyglądać jako potencjalnie niepotrzebny koszt” → runda 6, pytania 3.10–3.12 (dla Taty). Ceny na stronie bez zmian.

### 4 — Formularz i mail

- **4.4** 1 — SeoHost, tam gdzie domena i poczta (zgodnie z rekomendacją). Node.js albo wersja PHP — zależy od F19.
- **4.8** własna — „ale docelowo jak w wersji 3 czyli wraz z krótkim instrruktażem dla klienta jak się przygotować lub co dobrze byłoby sprawdzic przed rozmowa.” → wdrożone: podsumowanie + „Co dalej” w 3 krokach + „Jak przygotować się do rozmowy” (porady bez faktów o firmie).

### 5 — Katalog usług

- **5.3** własna — „żadne propozycja nie podoba mi się do końća” → runda 6, pytanie 5.4 (nowe układy).

### 6 — Podstrony usług

- **6.4** własna — „pprzygotuj proszę lepsze dokłądniejsze wizualizacje” → runda 6, pytanie 6.4 (makiety całej strony).
- **6.6** 1 — „Internet w domu i firmie. LAN, FIBER albo AIR.” → wdrożone.
- **6.7** własna — „zaproponuj inne opcje” → runda 6.
- **6.8** własna — „myślę nad czymś pomiędzy 1 i 2, zaproponuj inne opcje” → runda 6.
- **6.9** własna — „zaproponuj lepsze hasła” → runda 6.
- **6.10** własna — „zaproponuj lepsze hasła, coś miedzy 1 a 2” → runda 6.

### 7 — O firmie

- **7.5** BRAK → runda 6 (bez zmian).
- **7.6** własna — „zaproponuj inne opcje i dopracuj wizualizacje” → runda 6 (nowe opcje; można łączyć).

## Fakty od Taty

Bez zmian względem rundy 4 (F1, F2, F4, F6, F8, F12–F16 znane; F5 do potwierdzenia). Nadal brak: F3, F7, F9, F10, F11, F17, F18, F19.

## Skutki dla wdrożenia (2026-12-15)

- Hasła H1: `index.html`, `cennik.html`, `uslugi.html`, `kontakt.html`, `o-firmie.html`, `internet.html`. Na stronie głównej nagłówek sekcji „Na miejscu.” dostał inny fakt („Biuro w Trzebiatowie.”), żeby nie powtarzać „Od 2013 roku.” z HERO.
- 2.7: `index.html` (`data-glowna`, przycisk `.miejscowosci-wiecej`), `assets/js/home.js`, `assets/css/home.css`.
- 4.8: `api/poczta.mjs` (sekcje listowe w HTML i w tekście), test w `tests/backend.test.mjs`.
- Runda 6: `ANKIETA_UI_R6.html` / `dane-ankiety-r6.js` — 14 pytań; silnik ankiety pozwala łączyć propozycje (Shift + cyfra) i ma widok zwarty.
