# Etap 10A — przegląd decyzji rundy 4 (stan po odpowiedziach)

Stan: odpowiedzi rundy 4 zapisane w [decyzje/runda-4.md](decyzje/runda-4.md) (2026-12-03);
przygotowana [ankieta rundy 5](ANKIETA_UI_R5.html) (`dane-ankiety-r5.js`, klucz `madnet_ankieta_ui_r5`).
Wdrożenie decyzji niezależnych od rundy 5 ruszyło 2026-12-11 na polecenie właściciela (T.1, 2.5, 4.7, 5.1,
6.5, 7.4, F8) — szczegóły i to, co czeka (3.7, F12), w [PLAN_ROZWOJU](../PLAN_ROZWOJU.md), Etap 4a.
Źródła: [runda 1](decyzje/runda-1.md), [runda 2](decyzje/runda-2.md), [runda 3](decyzje/runda-3.md),
[runda 4](decyzje/runda-4.md), [runda 5](decyzje/runda-5.md), [runda 6](decyzje/runda-6.md), [WDROŻENIE](WDROZENIE.md).
Runda 5 rozstrzygnięta 2026-12-15 (18/21); pewne decyzje wdrożone tego dnia, reszta wraca w [ankiecie rundy 6](ANKIETA_UI_R6.html)
(`dane-ankiety-r6.js`, klucz `madnet_ankieta_ui_r6`).
Runda 6, część 1 (2026-12-16): [decyzje](decyzje/runda-6.md); prototyp 3.13 w [prototypy/3.13-przewijanie-kart.html](prototypy/3.13-przewijanie-kart.html); dodane pytanie 8.6.

Z 12 tematów rundy 4: **10 rozstrzygnięto**, 1 pominięto (6.4), 1 czeka na Tatę (4.4).
Pięć rozstrzygniętych ma dopisek „do dopracowania” i wraca w rundzie 5 jako pytanie szczegółowe.

| Grupa | Decyzja | Wybór w rundzie 4 | Skutek dla wdrożenia | Runda 5 |
|---|---|---|---|---|
| A — wizualne | T.1 | 2: dwa zdania, czerwona część = fakt | zasada w `STYL_TEKSTOW.md`; brak faktu → zwykły nagłówek | H.1–H.5, 6.6–6.10: hasła HERO każdej strony |
| A — wizualne | 3.7 | własna: nadruk w kolorach logo na blaszce z czernionego, szczotkowanego metalu | wygląd logo na urządzeniach RACK (etap 3) | — (grafika `R4_3.7_wlasna_mx800xt899i.png` do dołączenia) |
| A — wizualne | 4.7 | 3: list + logo + 2 przyciski (wybór Taty) | szablon maila w `api/poczta.mjs` | 4.8: treść maila |
| A — wizualne | 5.1 | 1: zygzak, mniejsze zdjęcia, 3 punkty „co obejmuje” | `uslugi.html` (etap 5) | 5.3: proporcje i punkty |
| A — wizualne | 6.5 | 2: każda podstrona ma jedną sekcję specjalną | etap 6: kamery, schemat sieci, ta strona jako przykład, dobór anteny, RACK | — |
| A — wizualne | 8.3 | 4: mapa wybrzeża + prawdziwe zdjęcie portu/latarni | HERO strony głównej (etap 2 + 8) | 8.4: 4 wizualizacje · 8.5: co na zdjęciu |
| B — funkcjonalne | 2.5 | 1: szersza mapa + chipy pod nią | mapa strony głównej | 2.7: jak pokazać 38 chipów |
| B — funkcjonalne | 3.3 | własna: zostają karty z podłączanymi, migającymi portami | brak „kompaktowej listy”; model karty bez zmian | 3.8: układ kart na telefonie |
| B — funkcjonalne | 6.4 | pominięte | bez zmian | 6.4 (zaktualizowane o 6.5) |
| C — techniczne | 4.4 | do omówienia z Tatą | hosting backendu otwarty | 4.4 (+ F15: SeoHost, F19) |
| D — dane firmy | T.7 | 2: dane firmy w stopce i O firmie | bez realizacji (F12) | 7.6: pasek faktów, opinie Google |
| D — dane firmy | 7.4 | 1: imię, nazwisko, kilka zdań — **bez zdjęcia Taty** | `o-firmie.html` bez wizerunku | 7.5: co zamiast zdjęcia |

## Nowe ograniczenia z faktów rundy 4

- **F12:** żadnych zdjęć realizacji, anten ani nadajników.
- **F14:** żadnych marek sprzętu i urządzeń; najwyżej „certyfikowany, atestowany sprzęt”.
- **F8:** czas odpowiedzi na zapytanie — do 2 dni roboczych (można używać w tekstach).
- **F13:** nowa oferta — 4 pakiety na technologię, LAN do 150, FIBER do 600, AIR do 150 Mbit/s;
  zestaw i ceny wybiera Tata w pytaniu 3.9. Do tego czasu zostaje 13 pakietów z `PLAN_DATA`.
- **F15:** domena i poczta mad-net.pl na SeoHost — kandydat na hosting backendu (4.4).
- **F16:** firma ma wizytówkę Google — potrzebny stały link.
- **Kontakt:** adres jest domowy — bez mapy dojazdu (zmiana `kontakt.html` z 2026-12-03).

## Runda 5 — zakres

21 pytań w 8 działach: Hasła (H.1–H.5), Grafika (8.4, 8.5), Home (2.7), Cennik (3.8, 3.9 — wybór Taty),
Formularz (4.4, 4.8), Katalog (5.3), Podstrony (6.4, 6.6–6.10), O firmie (7.5, 7.6) oraz 19 faktów
(nowe: F18 — co ma logo; F19 — plan SeoHost). Makiety 8.4/8.5/2.7 używają prawdziwych współrzędnych
38 miejscowości z mapy strony; linia brzegu w makietach jest uproszczona.

## Dane potrzebne od Taty

Godziny pracy (F3), kilka zdań o firmie (F7), czas i przebieg podłączenia (F9, F10), technologie
w miejscowościach (F11), czego koniecznie chce na stronie (F17), co ma logo (F18), plan SeoHost (F19),
wybór cennika (3.9), serwer wysyłki (4.4), zgoda na zamiennik zdjęcia (7.5).
