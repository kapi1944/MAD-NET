# Instrukcje agenta — MAD-NET

Ten plik obowiązuje przy pracach Codexa w repo.

Wszystkie kolejne zadania rozwojowe MAD-NET wykonywane są bezpośrednio na istniejącej gałęzi main. Agent nie tworzy nowych gałęzi ani pull requestów bez wyraźnej zgody właściciela. Przed zmianami sprawdza stan repozytorium i zachowuje niezapisane prace. Każdy etap kończy testami, commitem i synchronizacją origin/main, jeżeli testy zakończyły się powodzeniem.

- To **oficjalny projekt strony firmy MAD-NET**, ale jeszcze NIE wersja do publikacji.
- `docs/archiwum/V18_oryginal.html` jest zatwierdzonym punktem odniesienia — zachowuj kierunek HERO RACK 3D i jego interakcje.
- Zaczynaj od `README.md`, `docs/PLAN_ROZWOJU.md`, `docs/DECYZJE.md` i `docs/ARCHITEKTURA.md`.
- Nie rób refaktoru „dla porządku” kosztem wyglądu. Najpierw odtwórz błąd, potem popraw i sprawdź regresję.
- Utrzymaj 13 pakietów: LAN 5, FIBER 3, AIR 5. Nie zmieniaj cen bez weryfikacji u właściciela.
- LAN czerwony; FIBER `#FF7B19`; AIR niebieski. Światłowód SC/APC SIMPLEX (zielone złącza, polerowanie APC 8°), AIR bez gniazd fizycznych.
- RACK HERO ma trzy urządzenia w jednej szafie, delikatną perspektywę, widoczne mocowania i dynamiczny prawy panel technologii.
- Zapewnij hover, dotyk, klawiaturę, poprawne przewijanie na telefonie i `prefers-reduced-motion`.
- Przewody i kropki muszą omijać inne kafelki, bez kolizji; nie zamykaj zadania bez testów na wielu szerokościach.
- Dobieraj walidację do ryzyka zmiany. Podczas implementacji używaj `npm test` do szybkiej kontroli składni, struktury i błędów JS w przeglądarce albo `npm run test:obszar -- LAN` (podstaw właściwy obszar).
- Po zakończeniu etapu uruchom raz `npm run test:pelny`, jeśli zmiana wymaga pełnej regresji. GitHub Pages zawsze wymaga pełnego zestawu w CI.
- Sprawdź zakres zakończonego polecenia przed kolejnym wywołaniem. Nie powtarzaj jego testów ręcznie i korzystaj z jednego builda na zestaw. `npm run verify` obejmuje część jednostkową i build zawarte także w szybkim i pełnym zestawie.
- Po zaliczeniu walidacji zrób merytoryczny commit. Jeśli skonfigurowano `origin`, wykonaj push.
- Żadnych sekretów SMTP ani danych klientów w Git. Frontendowy formularz nie jest backendem.
- Preferuj rozwiązania lokalne i bez płatnych API per użycie. Nie używaj Electrona.
- Gdy poprawiasz istniejący kod, nie zmieniaj całej architektury bez szczególnego uzasadnienia.
