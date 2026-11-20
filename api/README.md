# Backend zapytań — jeszcze niewdrożony

Frontend z `assets/js/dostepnosc.js` wysyła `POST` na `api/zapytanie.php`.
W tym repozytorium **nie istnieje jeszcze produkcyjny endpoint** ani konfiguracja SMTP.

Przed uruchomieniem publicznym należy dostarczyć backend z:
- walidacją danych oraz dozwolonych technologii/pakietów;
- bezpiecznym wysyłaniem na `biuro@mad-net.pl` przez SMTP lub zaakceptowaną usługę serwerową;
- potwierdzeniem na adres e-mail klienta (jeżeli go podał);
- ochroną przed spamem, rate limitingiem i obsługą błędów;
- zgodną z RODO obsługą/retencją danych.

Nie umieszczaj haseł i kluczy pocztowych w repo. Nie myl formularza demonstracyjnego z działającą wysyłką.

Etap 09A określa [kontrakt API](../docs/etap-09/09A-kontrakt-api.md), w tym przyjęcie do obsługi, idempotencję, walidację i błędy. Samo `{ok:true}` nie potwierdza doręczenia wiadomości. GitHub Pages nie uruchamia PHP; wybór backendu wymaga informacji o docelowym hostingu MAD-NET. Ten etap nie dodaje endpointu ani SMTP.
