# Backend zapytań — lokalny wariant 09B

Node.js 24.17+ obsługuje `POST /api/zapytanie.php` zgodny z kontraktem 09A. Jest to trasa HTTP, nie plik PHP. PHP nie jest dostępne lokalnie; hosting firmy pozostaje nieznany. Produkcyjny endpoint ani firmowa konfiguracja SMTP nie są wdrożone.

Przyjęcie oznacza trwały zapis do SQLite, nie doręczenie e-maila. Oddzielny worker obsługuje pocztę przez Nodemailer. Domyślnie start i SMTP są zablokowane, potwierdzenia klienta wyłączone. Tryb testowy nie kontaktuje się z SMTP.

```powershell
npm ci --prefix api --ignore-scripts
npm run test:backend
npm run test:backend:e2e
```

Testy SMTP używają wyłącznie loopback, tymczasowego certyfikatu i adresów example.invalid. Potrzebny OpenSSL z Git na Windows lub systemowy na Linux; własna ścieżka przez MADNET_OPENSSL. Nie instalują globalnych narzędzi ani nie wysyłają prawdziwych wiadomości.

Konfiguracja: [.env.example](.env.example); prawdziwy plik poza repo i katalogiem publicznym. Nie kopiować api ani bazy do dist. GitHub Pages nie uruchamia Node ani PHP.

[Kontrakt 09A](../docs/etap-09/09A-kontrakt-api.md) · [Architektura, testy i wdrożenie 09B](../docs/etap-09/09B-backend.md) · [Informacje od właściciela](../docs/etap-09/09B-decyzje-wlasciciela.md)
