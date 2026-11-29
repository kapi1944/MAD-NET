# Instrukcje Claude Code — MAD-NET

Stosuj [AGENTS.md](AGENTS.md), w tym pracę w głównym katalogu na istniejącej gałęzi `main`.

- Dobieraj zakres do ryzyka zmiany. W trakcie implementacji używaj `npm test` do szybkiej walidacji albo `npm run test:obszar -- LAN`, podstawiając właściwy obszar.
- Uruchom `npm run test:pelny` raz po zakończeniu etapu wymagającego pełnej regresji. Publikacja GitHub Pages zależy od pełnej walidacji w CI.
- Sprawdź zakres wcześniej uruchomionych poleceń. Pomiń ręczne powtórki zawartych w nich testów i osobne buildy, gdy zestaw już przygotowuje `dist`.
