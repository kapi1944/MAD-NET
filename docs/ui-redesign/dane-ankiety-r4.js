/* MAD-NET · dane ankiety UI, runda 4 — format skilla generuj-ankiete-abcd (FORMAT_DANYCH.md).
   Wygenerowane z rundy 3 + nowe pytania. Budowanie:
   node ~/.claude/skills/generuj-ankiete-abcd/zbuduj.mjs docs/ui-redesign/dane-ankiety-r4.js docs/ui-redesign/ANKIETA_UI_R4.html */
const ANKIETA={
 "projekt": "MAD-NET",
 "podtytul": "arkusz decyzji · runda 4",
 "runda": 4,
 "klucz": "madnet_ankieta_ui_r4",
 "logo": "../../assets/img/mad-net-logo.png",
 "logoTryb": "czarne-tlo",
 "akcent": "#d21f3a",
 "konsultacja": {
  "etykieta": "Do omówienia z Tatą",
  "krotko": "Tata",
  "pytaj": "zapytam Tatę"
 },
 "przedKatalog": "./przed/",
 "stopka": [
  "Rundy 1–3: docs/ui-redesign/decyzje/ · plan: docs/ui-redesign/PLAN.md",
  "Odpowiedzi zapisują się tylko w tej przeglądarce"
 ],
 "wstep": {
  "tytul": "Runda 4: ostatnie otwarte decyzje przed startem etapów.",
  "tekst": "Zostało 12 pytań: 11 bez odpowiedzi z poprzednich rund i jedno nowe (6.5, sekcje specjalne podstron) z Twojej uwagi. Pytania zależne od Taty (4.4 serwer, 4.7 mail, 7.4 zdjęcie) najlepiej oznaczyć <b>T</b> i pokazać mu ekran. Jeśli przy którymś pytaniu nie masz zdania, w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Klawisze: <b>1–5</b> wybór, <b>0</b> pomija, <b>T</b> Tata, <b>+</b> uwagi; do własnej odpowiedzi i uwag można dodać grafiki."
 },
 "ustalone": {
  "tytul": "Ustalone w rundach 1–3",
  "zrodlo": "docs/ui-redesign/decyzje/ i PLAN.md",
  "lista": [
   [
    "0.1–0.3",
    "Barlow + Inter, nagłówki 800, min. 14/12 px"
   ],
   [
    "0.4/0.8",
    "Etykieta z kreską; numery tylko przy krokach"
   ],
   [
    "0.5",
    "Przyciski z zaokrągleniem 10 px"
   ],
   [
    "0.6/0.9",
    "PCB zostaje: bardzo delikatne rozmycie, ~70% jasności, cień pod szafą + winieta"
   ],
   [
    "0.7",
    "Ikony znaczące zamiast strzałek; hover +5% i lekka poświata"
   ],
   [
    "T.2–T.6",
    "Jedno zastrzeżenie, „my”, własne ikony do akceptacji, bez ozdobników, jedna podpowiedź przy RACK"
   ],
   [
    "1.x",
    "Menu usług z ikonami, stopka 4 kolumny, „Zadzwoń”, niższy nagłówek, animacje w stopce"
   ],
   [
    "2.x",
    "Bez powtórzeń, bento, „do X Mbit/s”, pole miejscowości + zielony/pomarańczowy komunikat"
   ],
   [
    "3.x",
    "Etykiety „dla kogo”, gotowość na 4 pakiety, tabela opłat, poprawki RACK R1–R9 (bez zmniejszania szafy)"
   ],
   [
    "4.x",
    "Dwie kolumny, mapa od razu, prawdziwa wysyłka, kontakt wielokrotnego wyboru, lista miejscowości; mapa orientacyjna"
   ],
   [
    "5–9",
    "Skróty w katalogu, FAQ w kartach, wspólny pasek kontaktu, wspólny szablon podstron, Kontakt + O firmie, jeden numer 608 144 747, logo SVG, własne ilustracje, akceptacja PRZED/PO"
   ]
  ]
 },
 "bezZmian": "<b>Bez zmian, dopóki nie zdecydujesz inaczej:</b> ceny i obecne 13 pakietów (nowa oferta po danych od Taty), kolory technologii, szafa RACK poza ustalonymi poprawkami, trasy przewodów.",
 "czesci": [
  {
   "n": "T",
   "tytul": "Teksty i autentyczność",
   "krotko": "Teksty",
   "opis": "Nagłówki i sposób pokazania prawdziwej firmy.",
   "meta": "STYL_TEKSTOW.md, wdrożenie w etapach 2–7"
  },
  {
   "n": "2",
   "tytul": "Strona główna",
   "krotko": "Home",
   "opis": "Mapa regionu z orientacyjnymi obszarami.",
   "meta": "ui/02-home"
  },
  {
   "n": "3",
   "tytul": "Cennik i RACK",
   "krotko": "Cennik",
   "opis": "Pakiety na telefonie i wygląd logo na urządzeniach.",
   "meta": "ui/03-cennik"
  },
  {
   "n": "4",
   "tytul": "Formularz i wysyłka",
   "krotko": "Formularz",
   "opis": "Serwer wysyłki i mail do klienta — oba zależą od Taty.",
   "meta": "ui/04-formularz, api/"
  },
  {
   "n": "5",
   "tytul": "Katalog usług",
   "krotko": "Katalog",
   "opis": "Układ katalogu.",
   "meta": "ui/05-katalog"
  },
  {
   "n": "6",
   "tytul": "Podstrony usług",
   "krotko": "Podstrony",
   "opis": "Strona Internet i sekcje specjalne.",
   "meta": "ui/06-podstrony"
  },
  {
   "n": "7",
   "tytul": "O firmie",
   "krotko": "O firmie",
   "opis": "Czy pokazać Tatę.",
   "meta": "ui/07-kontakt-o-firmie"
  },
  {
   "n": "8",
   "tytul": "Grafika",
   "krotko": "Grafika",
   "opis": "HERO strony głównej.",
   "meta": "ui/08-grafika"
  }
 ],
 "pytania": [
  {
   "id": "T.1",
   "cz": "T",
   "nav": "Nagłówki — połączenie",
   "tytul": "Jak połączyć hasłowe i rzeczowe nagłówki?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Przypomnienie: chciałeś połączyć hasłowe nagłówki z rzeczowymi. Bez tej decyzji nie da się napisać STYL_TEKSTOW.md, od którego zależą etapy 2–7.",
   "przed": "home-powody.jpg",
   "przedPodpis": "tak wygląda to dziś · ekran 1440 px",
   "A": [
    "Hasło tylko na otwarcie, dalej rzeczowo z czerwonym słowem",
    "Dwuczęściowe hasło zostaje w 3 miejscach (HERO strony głównej, HERO cennika, pasek kontaktu). W pozostałych sekcjach zwykły nagłówek, a na czerwono jedno słowo, które niesie treść.",
    "<div class=\"mk\" style=\"display:grid;gap:9px;align-content:center\"><p class=\"mk-h2\" style=\"font-size:16px\">Internet. <span class=\"r\">Po sąsiedzku.</span></p><span class=\"g\" style=\"font-size:9px\">— dalej na stronie —</span><p class=\"mk-h2\" style=\"font-size:13px\">Internet <span class=\"r\">kablem, światłowodem</span> lub radiem</p><p class=\"mk-h2\" style=\"font-size:13px\">Gdzie <span class=\"r\">działamy</span></p><p class=\"mk-h2\" style=\"font-size:13px\">Opłaty <span class=\"r\">jednorazowe</span></p></div>"
   ],
   "B": [
    "Forma dwóch zdań zostaje, ale czerwona część zawsze podaje fakt",
    "„Pakiety LAN. 10–80 Mbit/s.”, „Gdzie działamy. Trzebiatów, Rewal i okolice.” Najwyżej jeden taki nagłówek w sekcji; krótkie sekcje dostają zwykły nagłówek.",
    "<div class=\"mk\" style=\"display:grid;gap:9px;align-content:center\"><p class=\"mk-h2\" style=\"font-size:16px\">Internet. <span class=\"r\">Po sąsiedzku.</span></p><span class=\"g\" style=\"font-size:9px\">— dalej na stronie —</span><p class=\"mk-h2\" style=\"font-size:13px\">Pakiety LAN. <span class=\"r\">10–80 Mbit/s.</span></p><p class=\"mk-h2\" style=\"font-size:13px\">Gdzie działamy. <span class=\"r\">Trzebiatów, Rewal i okolice.</span></p><p class=\"mk-h2\" style=\"font-size:13px\">Podłączenie. <span class=\"r\">Zwykle w [X] dni.</span></p></div>"
   ],
   "C": [
    "Wszystkie nagłówki rzeczowe, bez formułek",
    "Także w HERO: „Internet w Trzebiatowie i okolicy”. Najprościej i najbardziej „po ludzku”, ale strona traci charakterystyczny rytm.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><p class=\"mk-h2\" style=\"font-size:15px\">Internet w Trzebiatowie i okolicy</p><p class=\"mk-h2\" style=\"font-size:13px\">Pakiety i ceny</p><p class=\"mk-h2\" style=\"font-size:13px\">Gdzie działamy</p><p class=\"mk-h2\" style=\"font-size:13px\">Opłaty jednorazowe</p></div>"
   ],
   "D": [
    "Formułki wszędzie, ale każda napisana od nowa",
    "Rytm „Krótko. Na czerwono.” w każdej sekcji, z nowymi, lokalnymi hasłami. Trudne do utrzymania przy ok. 20 sekcjach — łatwo wrócić do szablonu.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><p class=\"mk-h2\" style=\"font-size:14px\">Od Mrzeżyna. <span class=\"r\">Po Pobierowo.</span></p><p class=\"mk-h2\" style=\"font-size:14px\">Kabel, światło, radio. <span class=\"r\">Ty wybierasz.</span></p><p class=\"mk-h2\" style=\"font-size:14px\">Montaż. <span class=\"r\">I spokój.</span></p></div>"
   ],
   "pc": {
    "A": [
     "+ rytm haseł zostaje tam, gdzie robi wrażenie",
     "+ reszta strony czyta się szybko",
     "- pojedyncze czerwone słowo źle dobrane wygląda przypadkowo"
    ],
    "B": [
     "+ zostaje styl, który Ci się podoba",
     "+ każda czerwona część niesie fakt (od 2013, 10–80 Mbit/s)",
     "- część faktów musi podać Tata (czasy, zasięg)",
     "- nadal ok. 8 nagłówków dwuczęściowych"
    ],
    "C": [
     "+ najbardziej naturalne",
     "+ najłatwiejsze w utrzymaniu",
     "- strona traci charakter",
     "- HERO słabiej zapada w pamięć"
    ],
    "D": [
     "+ mocny, spójny styl marki",
     "- ok. 20 haseł do napisania",
     "- największe ryzyko brzmienia „jak z generatora”"
    ]
   },
   "rec": "B",
   "uzasadnienie": "Zachowuje rozpoznawalny rytm, który Ci się podoba, ale każde czerwone zdanie coś mówi: liczbę, miejsce, czas. Szablon pisze „Bez zgadywania.”, człowiek pisze „10–80 Mbit/s.”. Fakty w [nawiasach] uzupełni Tata."
  },
  {
   "id": "T.7",
   "cz": "T",
   "nav": "Prawdziwe dowody",
   "tytul": "Czym pokazać prawdziwą firmę, skoro na razie nie ma zdjęć?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Znane fakty: firma od 18.10.2013, ul. Kamieniecka 19B/7, NIP i REGON. Realizacje (1) i opinie (4) wymagają danych od Taty (F12, F16) — wtedy najlepiej oznaczyć T.",
   "A": [
    "Realizacje w formie krótkich wpisów na mapie regionu",
    "3–6 wpisów: miejscowość · co zrobiliśmy · rok, np. „Pogorzelica · światłowód do 12 domków · 2025”. Pinezki na mapie, którą i tak pokazujemy. Zdjęcia dojdą później.",
    "<div class=\"mk\" style=\"display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center\"><div class=\"mk-img\" style=\"height:130px;background:linear-gradient(160deg,#0c1a24,#16242c 60%,#1b2a26)\"><span style=\"position:absolute;left:30%;top:40%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:62%;top:28%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:48%;top:66%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span></div><div style=\"display:grid;gap:6px\"><div class=\"mk-card\" style=\"padding:6px 8px\"><b style=\"font-size:9.5px\">[miejscowość] · 2025</b><div class=\"g\" style=\"font-size:9px\">światłowód do 12 domków</div></div><div class=\"mk-card\" style=\"padding:6px 8px\"><b style=\"font-size:9.5px\">[miejscowość] · 2024</b><div class=\"g\" style=\"font-size:9px\">monitoring hali, 8 kamer</div></div><div class=\"mk-card\" style=\"padding:6px 8px\"><b style=\"font-size:9.5px\">[miejscowość] · 2024</b><div class=\"g\" style=\"font-size:9px\">Wi-Fi w pensjonacie</div></div></div></div>"
   ],
   "B": [
    "Na razie tylko dane firmy: od 2013, adres, NIP",
    "„MAD-NET od 2013 · ul. Kamieniecka 19B/7, Trzebiatów · NIP 671-103-67-80”. W stopce i w „O firmie”. Realizacje dodamy później.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><b style=\"font-size:13px\">MAD-NET od 2013</b><span style=\"font-size:11px\">ul. Kamieniecka 19B/7, 72-320 Trzebiatów</span><span style=\"font-size:11px\">NIP 671-103-67-80 · REGON 321437754</span><span style=\"font-size:11px\">608 144 747</span></div>"
   ],
   "C": [
    "Liczby, które da się sprawdzić",
    "„[X] lat w regionie · [Y] miejscowości · [Z] podłączonych domów”. Tylko prawdziwe liczby od Taty — bez nich sekcja nie powstaje.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\" style=\"grid-template-columns:repeat(3,1fr);text-align:center\"><div><b style=\"font-size:20px\" class=\"r\">[X]</b><div class=\"g\" style=\"font-size:9px\">lat w regionie</div></div><div><b style=\"font-size:20px\" class=\"r\">[Y]</b><div class=\"g\" style=\"font-size:9px\">miejscowości</div></div><div><b style=\"font-size:20px\" class=\"r\">[Z]</b><div class=\"g\" style=\"font-size:9px\">domów w sieci</div></div></div></div>"
   ],
   "D": [
    "Opinie klientów z Google",
    "Prawdziwe cytaty z wizytówki Google: imię, miejscowość, ocena — za zgodą. Działa tylko, jeśli wizytówka ma opinie.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-card\" style=\"padding:7px 9px\"><span style=\"color:#ffc23d;font-size:9px\">★★★★★</span><div style=\"font-size:10px\">„Szybko podłączyli, polecam.”</div><div class=\"g\" style=\"font-size:8.5px\">Anna, Mrzeżyno · Google</div></div><div class=\"mk-card\" style=\"padding:7px 9px\"><span style=\"color:#ffc23d;font-size:9px\">★★★★★</span><div style=\"font-size:10px\">„Pomoc nawet w sobotę.”</div><div class=\"g\" style=\"font-size:8.5px\">Marek, Rogowo · Google</div></div><span class=\"g\" style=\"font-size:8.5px\">przykładowe — na stronie tylko prawdziwe opinie</span></div>"
   ],
   "pc": {
    "A": [
     "+ konkretne, lokalne i niepodrabialne",
     "+ wykorzystuje mapę, która i tak jest na stronie",
     "- potrzeba 3–6 realizacji od Taty (F12)",
     "- przy rozpoznawalnych obiektach — zgoda klienta"
    ],
    "B": [
     "+ dane już są — zero pracy dla Taty",
     "+ „od 2013” to mocny, prawdziwy fakt",
     "- mało „żywe”, to standard na każdej stronie firmy"
    ],
    "C": [
     "+ „ponad 13 lat w regionie” już znamy",
     "- pozostałe liczby trzeba policzyć",
     "- liczniki łatwo wyglądają jak ozdobnik (T.5)"
    ],
    "D": [
     "+ głos klientów przekonuje najmocniej",
     "- zależy od tego, czy wizytówka Google ma opinie (F16)",
     "- opinie trzeba co jakiś czas aktualizować"
    ]
   },
   "rec": "A",
   "uzasadnienie": "Nazwa sąsiedniej miejscowości i konkretna liczba to dla klienta najmocniejszy dowód, a generator ich nie wymyśli. Dane firmy z wariantu B i tak trafią do stopki (1.4) i na stronę Kontakt (7.1), więc A ich nie zastępuje, tylko dokłada."
  },
  {
   "id": "2.5",
   "cz": "2",
   "nav": "Mapa regionu",
   "tytul": "Jak połączyć mapę z listą miejscowości?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Nowe: w 4.5 ustaliłeś, że obszary na mapie mają być tylko orientacyjne — dlatego doszła propozycja 4 z przybliżonymi obszarami działania.",
   "przed": "home-mapa.jpg",
   "przedPodpis": "tak wygląda to dziś · ekran 1440 px",
   "A": [
    "Mapa szersza, miejscowości jako „chipy” pod mapą",
    "Kliknięcie chipa przybliża miejscowość; widać wszystko w jednym bloku, także na telefonie.",
    "<div class=\"mk\"><div class=\"mk-img\" style=\"height:105px;background:linear-gradient(160deg,#0c1a24,#1f3326 60%,#2a3a2a)\"><span style=\"position:absolute;left:30%;top:45%;width:8px;height:8px;border-radius:50%;border:2px solid #fff;background:var(--red)\"></span><span style=\"position:absolute;left:55%;top:30%;width:7px;height:7px;border-radius:50%;border:2px solid #fff\"></span><span style=\"position:absolute;left:68%;top:52%;width:7px;height:7px;border-radius:50%;border:2px solid #fff\"></span></div><div class=\"mk-row\" style=\"flex-wrap:wrap;gap:4px;margin-top:8px\"><span class=\"mk-chip\" style=\"border-color:#ff2848;color:#fff;background:#2a141c\">● Trzebiatów</span><span class=\"mk-chip\" style=\"\">Mrzeżyno</span><span class=\"mk-chip\" style=\"\">Rogowo</span><span class=\"mk-chip\" style=\"\">Rewal</span><span class=\"mk-chip\" style=\"\">Niechorze</span><span class=\"mk-chip\" style=\"\">Pogorzelica</span><span class=\"mk-chip\" style=\"\">Pobierowo</span></div></div>"
   ],
   "B": [
    "Lista jako panel nałożony na mapę",
    "Mapa tej samej szerokości co teraz, lista w półprzezroczystym panelu w jej prawym górnym rogu.",
    "<div class=\"mk\"><div class=\"mk-img\" style=\"height:150px;background:linear-gradient(160deg,#0c1a24,#1f3326 60%,#2a3a2a)\"><span style=\"position:absolute;left:25%;top:50%;width:8px;height:8px;border-radius:50%;border:2px solid #fff;background:var(--red)\"></span><span style=\"position:absolute;left:45%;top:35%;width:7px;height:7px;border-radius:50%;border:2px solid #fff\"></span><div class=\"mk-card\" style=\"position:absolute;right:8px;top:8px;background:#0e151ee6;width:38%;font-size:9.5px;line-height:1.7\"><b>Działamy w regionie</b><br><span class=\"r\">●</span> Trzebiatów<br>○ Mrzeżyno<br>○ Rewal<br>○ Niechorze<br>…</div></div></div>"
   ],
   "C": [
    "Bez mapy na stronie głównej — lista miejscowości z technologiami",
    "Prosta tabela „miejscowość · LAN / FIBER / AIR”. Mapa zostaje w formularzu (4.2). Lżejsza strona, mniej efektowna.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><table class=\"mk-table\"><tr><th>Miejscowość</th><th>Technologie</th></tr><tr><td>Trzebiatów</td><td><span class=\"r\">LAN</span> · <span class=\"o\">FIBER</span> · <span class=\"b\">AIR</span></td></tr><tr><td>Mrzeżyno</td><td><span class=\"r\">LAN</span> · <span class=\"b\">AIR</span></td></tr><tr><td>Pogorzelica</td><td><span class=\"o\">FIBER</span> · <span class=\"b\">AIR</span></td></tr></table></div>"
   ],
   "D": [
    "Mapa z orientacyjnymi obszarami działania + chipy miejscowości (z Twojej uwagi do 4.5)",
    "Półprzezroczyste, miękkie plamy w kolorach technologii pokazują w przybliżeniu, gdzie działacie. Pod mapą chipy miejscowości z listy; podpis „obszary orientacyjne — dokładnie sprawdzimy adres”.",
    "<div class=\"mk\" style=\"display:grid;gap:8px\"><div class=\"mk-img\" style=\"height:120px;background:linear-gradient(160deg,#0c1a24,#16242c 60%,#1b2a26)\"><span style=\"position:absolute;left:18%;top:20%;width:34%;height:55%;border-radius:50%;background:#3aa0ff33;filter:blur(6px)\"></span><span style=\"position:absolute;left:44%;top:30%;width:30%;height:45%;border-radius:50%;background:#ff7b1933;filter:blur(6px)\"></span><span style=\"position:absolute;left:30%;top:40%;width:22%;height:35%;border-radius:50%;background:#ff284833;filter:blur(6px)\"></span><span style=\"position:absolute;left:34%;top:50%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:58%;top:42%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:46%;top:62%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span class=\"mk-cap\">obszary orientacyjne</span></div><div class=\"mk-row\" style=\"flex-wrap:wrap\"><span class=\"mk-chip\" style=\"border-color:#ff2848;background:#2a141c;color:#fff\">Trzebiatów</span><span class=\"mk-chip\" style=\"\">Mrzeżyno</span><span class=\"mk-chip\" style=\"\">Rogowo</span><span class=\"mk-chip\" style=\"\">Pogorzelica</span></div></div>"
   ],
   "pc": {
    "A": [
     "+ mapa i lista w jednym bloku",
     "+ chipy wygodne na dotyk",
     "+ ta sama lista co w HERO (2.6)",
     "- mapa zajmuje więcej miejsca na stronie"
    ],
    "B": [
     "+ mapa nie rośnie",
     "- panel zasłania część mapy",
     "- trudny w obsłudze na telefonie"
    ],
    "C": [
     "+ najlżejsza strona",
     "+ tabela od razu mówi, która technologia gdzie",
     "- bez mapy mniej lokalnego obrazu",
     "- tabela zależy od danych F11"
    ],
    "D": [
     "+ od razu widać przybliżony zasięg każdej technologii",
     "+ zgodne z Twoją uwagą do 4.5 (tylko orientacyjnie)",
     "+ chipy z tej samej listy co HERO i formularz",
     "- obszary trzeba narysować i aktualizować razem z listą",
     "- ryzyko, że ktoś uzna plamę za gwarancję — potrzebny podpis"
    ]
   },
   "rec": "D",
   "uzasadnienie": "Łączy chipy z propozycji 1 z Twoją uwagą do 4.5: mapa pokazuje orientacyjny obszar działania, a dokładną odpowiedź daje lista miejscowości i formularz."
  },
  {
   "id": "3.3",
   "cz": "3",
   "nav": "Pakiety na telefonie",
   "tytul": "Jak pokazać pakiety na telefonie?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Po 3.6 strona będzie gotowa na 4 pakiety w technologii, a po R6 panel technologii będzie widoczny razem z szafą — wariant 4 dobrze to łączy.",
   "przed": "m-cennik-karty.jpg",
   "waski": true,
   "przedPodpis": "tak wygląda to dziś · telefon 390 px",
   "A": [
    "Poziome przewijanie kart (swipe) z kropkami",
    "Jedna pełna karta na ekranie, następna wystaje z boku; kropki pokazują pozycję.",
    "<div class=\"mk\"><div class=\"mk-phone\" style=\"overflow:hidden\"><div class=\"mk-hdr\"><span class=\"mk-logo\">MAD-<span>NET</span></span><span class=\"mk-row\" style=\"gap:4px\"><span class=\"mk-burger\">☰</span></span></div><b style=\"font-size:11px\">Kablowy / LAN</b><div class=\"mk-row\" style=\"gap:6px;margin-top:6px;width:190%\"><div class=\"mk-card\" style=\"flex:0 0 105px;padding:8px\"><b class=\"r\" style=\"font-size:12px\">LAN 10</b><div style=\"font-size:9px\">Mbit/s</div><b style=\"font-size:16px;display:block;margin-top:5px\">49 zł</b><span class=\"mk-btn\" style=\"padding:3px 6px;font-size:8.5px;margin-top:5px\">Zapytaj</span></div><div class=\"mk-card\" style=\"flex:0 0 105px;padding:8px\"><b class=\"r\" style=\"font-size:12px\">LAN 20</b><div style=\"font-size:9px\">Mbit/s</div><b style=\"font-size:16px;display:block;margin-top:5px\">59 zł</b><span class=\"mk-btn\" style=\"padding:3px 6px;font-size:8.5px;margin-top:5px\">Zapytaj</span></div><div class=\"mk-card\" style=\"flex:0 0 105px;padding:8px\"><b class=\"r\" style=\"font-size:12px\">LAN 40</b><div style=\"font-size:9px\">Mbit/s</div><b style=\"font-size:16px;display:block;margin-top:5px\">64 zł</b><span class=\"mk-btn\" style=\"padding:3px 6px;font-size:8.5px;margin-top:5px\">Zapytaj</span></div></div><div class=\"mk-row\" style=\"justify-content:center;gap:4px;margin-top:8px\"><span style=\"width:6px;height:6px;border-radius:50%;background:var(--red)\"></span><span style=\"width:6px;height:6px;border-radius:50%;background:#46515c\"></span><span style=\"width:6px;height:6px;border-radius:50%;background:#46515c\"></span><span style=\"width:6px;height:6px;border-radius:50%;background:#46515c\"></span><span style=\"width:6px;height:6px;border-radius:50%;background:#46515c\"></span></div><div class=\"mk-hand\">← przesuń palcem →</div></div></div>"
   ],
   "B": [
    "Kompaktowa lista: jeden wiersz = jeden pakiet",
    "Nazwa, prędkość, cena i przycisk w wierszu; wszystkie 5 pakietów widać na jednym ekranie. Dotknięcie wiersza rozwija szczegóły.",
    "<div class=\"mk\"><div class=\"mk-phone\"><div class=\"mk-hdr\"><span class=\"mk-logo\">MAD-<span>NET</span></span><span class=\"mk-row\" style=\"gap:4px\"><span class=\"mk-burger\">☰</span></span></div><b style=\"font-size:11px\">Kablowy / LAN</b><div style=\"display:grid;gap:4px;margin-top:6px\"><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between;\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN 10</b> <span class=\"g\">Mbit/s</span></span><b style=\"font-size:10.5px\">49 zł</b><span class=\"mk-btn\" style=\"padding:2px 5px;font-size:8px\">›</span></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between;\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN 20</b> <span class=\"g\">Mbit/s</span></span><b style=\"font-size:10.5px\">59 zł</b><span class=\"mk-btn\" style=\"padding:2px 5px;font-size:8px\">›</span></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between;border-color:#ff2848\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN 40</b> <span class=\"g\">Mbit/s</span></span><b style=\"font-size:10.5px\">64 zł</b><span class=\"mk-btn\" style=\"padding:2px 5px;font-size:8px\">›</span></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between;\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN 60</b> <span class=\"g\">Mbit/s</span></span><b style=\"font-size:10.5px\">69 zł</b><span class=\"mk-btn\" style=\"padding:2px 5px;font-size:8px\">›</span></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between;\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN 80</b> <span class=\"g\">Mbit/s</span></span><b style=\"font-size:10.5px\">74 zł</b><span class=\"mk-btn\" style=\"padding:2px 5px;font-size:8px\">›</span></div></div><div class=\"mk-hand\">wszystkie pakiety na jednym ekranie</div></div></div>"
   ],
   "C": [
    "Tabela porównawcza przesuwana w bok",
    "Wiersze: prędkość, cena, okres umowy; kolumny: pakiety. Dobra do porównań, ale przesuwanie w bok na telefonie bywa niewygodne.",
    "<div class=\"mk\"><div class=\"mk-phone\"><div class=\"mk-hdr\"><span class=\"mk-logo\">MAD-<span>NET</span></span><span class=\"mk-row\" style=\"gap:4px\"><span class=\"mk-burger\">☰</span></span></div><table class=\"mk-table\" style=\"font-size:8.5px\"><tr><th></th><th>LAN-10</th><th>LAN-40</th><th>LAN-80 →</th></tr><tr><td>Mbit/s</td><td>10</td><td>40</td><td>80</td></tr><tr><td>zł</td><td>49</td><td>64</td><td>74</td></tr></table></div></div>"
   ],
   "D": [
    "Przełącznik technologii + lista tylko wybranej",
    "Na górze trzy zakładki LAN / FIBER / AIR; pod spodem 4 wiersze tylko tej technologii. Najkrótsza strona na telefonie.",
    "<div class=\"mk\"><div class=\"mk-phone\"><div class=\"mk-hdr\"><span class=\"mk-logo\">MAD-<span>NET</span></span><span class=\"mk-row\" style=\"gap:4px\"><span class=\"mk-burger\">☰</span></span></div><div class=\"mk-row\" style=\"flex-wrap:wrap\"><span class=\"mk-chip\" style=\"border-color:#ff2848;background:#2a141c;color:#fff\">LAN</span><span class=\"mk-chip\" style=\"\">FIBER</span><span class=\"mk-chip\" style=\"\">AIR</span></div><div style=\"display:grid;gap:4px;margin-top:6px\"><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN-10</b></span><b style=\"font-size:10px\">49 zł</b></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN-40</b></span><b style=\"font-size:10px\">64 zł</b></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN-60</b></span><b style=\"font-size:10px\">69 zł</b></div><div class=\"mk-card mk-row\" style=\"padding:5px 6px;justify-content:space-between\"><span style=\"font-size:9.5px\"><b class=\"r\">LAN-80</b></span><b style=\"font-size:10px\">74 zł</b></div></div></div></div>"
   ],
   "pc": {
    "A": [
     "+ duże, efektowne karty",
     "- widać jedną kartę naraz, trudno porównać",
     "- przewód z szafy do karty poza ekranem"
    ],
    "B": [
     "+ 4 pakiety na jednym ekranie",
     "+ łatwe porównanie cen i prędkości",
     "- szczegóły dopiero po rozwinięciu wiersza"
    ],
    "C": [
     "+ porównanie wszystkich parametrów naraz",
     "- przewijanie w bok na telefonie",
     "- drobny tekst w komórkach"
    ],
    "D": [
     "+ najkrótsza strona na telefonie",
     "+ jedna technologia naraz = mniej szumu",
     "+ zakładka może się przełączać razem z szafą RACK",
     "- pozostałe technologie ukryte za zakładką"
    ]
   },
   "rec": "B",
   "uzasadnienie": "Klient porównuje pakiety — lista pokazuje wszystkie naraz, karuzela chowa większość. Przewód od urządzenia w szafie poprowadzę do wiersza listy; trasy sprawdzą testy kolizji na kilku szerokościach."
  },
  {
   "id": "3.7",
   "cz": "3",
   "nav": "Logo na urządzeniach",
   "tytul": "Jak poprawić wygląd logo na urządzeniach w szafie?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Logo zostaje na górze szafy i na każdym urządzeniu (Twoja decyzja przy R4) — pytanie dotyczy tylko jego wyglądu.",
   "przed": "cennik-hero.jpg",
   "przedPodpis": "tak wygląda to dziś · ekran 1440 px",
   "A": [
    "Tłoczone, jednokolorowe logo — jak fabryczne oznaczenie",
    "Na urządzeniach logo w jednym kolorze (jasny metal), lekko „wytłoczone”. Kolorowe logo tylko na górze szafy.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center;background:#0c0f13\"><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a1020,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:grayscale(1) brightness(1.6) contrast(.8);opacity:.75;mix-blend-mode:screen\"><b style=\"font-size:11px;letter-spacing:.04em\">LAN</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a3c0c,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:grayscale(1) brightness(1.6) contrast(.8);opacity:.75;mix-blend-mode:screen\"><b style=\"font-size:11px;letter-spacing:.04em\">FIBER</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#0d3d6e,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:grayscale(1) brightness(1.6) contrast(.8);opacity:.75;mix-blend-mode:screen\"><b style=\"font-size:11px;letter-spacing:.04em\">AIR</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div></div>"
   ],
   "B": [
    "Ostra, mniejsza tabliczka z kolorowym logo",
    "Logo w wektorze (ostre), mniejsze, równo wyrównane do lewej krawędzi, bez czarnego prostokąta.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center;background:#0c0f13\"><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a1020,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni)\"><b style=\"font-size:11px;letter-spacing:.04em\">LAN</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a3c0c,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni)\"><b style=\"font-size:11px;letter-spacing:.04em\">FIBER</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#0d3d6e,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni)\"><b style=\"font-size:11px;letter-spacing:.04em\">AIR</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div></div>"
   ],
   "C": [
    "Kolor na szafie, białe logo na urządzeniach",
    "Hierarchia: szafa = marka w kolorze, urządzenia = białe logo i nazwa technologii.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center;background:#0c0f13\"><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a1020,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) grayscale(1) brightness(2)\"><b style=\"font-size:11px;letter-spacing:.04em\">LAN</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a3c0c,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) grayscale(1) brightness(2)\"><b style=\"font-size:11px;letter-spacing:.04em\">FIBER</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#0d3d6e,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) grayscale(1) brightness(2)\"><b style=\"font-size:11px;letter-spacing:.04em\">AIR</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div></div>"
   ],
   "D": [
    "Podświetlane logo, jak dioda",
    "Logo na urządzeniach delikatnie świeci, jak podświetlany panel sprzętu.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center;background:#0c0f13\"><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a1020,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) drop-shadow(0 0 4px #ff2848)\"><b style=\"font-size:11px;letter-spacing:.04em\">LAN</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#7a3c0c,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) drop-shadow(0 0 4px #ff2848)\"><b style=\"font-size:11px;letter-spacing:.04em\">FIBER</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div><div style=\"display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#0d3d6e,#111);border:1px solid #2a2f36;border-radius:4px;padding:6px 9px\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:20px;filter:url(#bez-czerni) drop-shadow(0 0 4px #ff2848)\"><b style=\"font-size:11px;letter-spacing:.04em\">AIR</b><span style=\"margin-left:auto;display:flex;gap:4px\"><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i><i style=\"width:14px;height:10px;border:1px solid #9aa4ae;border-radius:2px;display:block\"></i></span></div></div>"
   ],
   "pc": {
    "A": [
     "+ wygląda jak prawdziwy sprzęt z fabryki",
     "+ nie konkuruje z diodami portów",
     "- na urządzeniach mniej czerwieni MAD-NET"
    ],
    "B": [
     "+ logo w barwach firmy wszędzie",
     "+ ostre na każdym ekranie, bez czarnego tła",
     "- cztery kolorowe logo obok siebie to nadal dużo"
    ],
    "C": [
     "+ czytelna hierarchia: marka na szafie, technologie na urządzeniach",
     "+ spokojniejszy front urządzeń",
     "- dwie wersje logo (kolor i biała) do utrzymania"
    ],
    "D": [
     "+ efektowne",
     "- kolejny świecący element obok diod portów",
     "- kłóci się z zasadą „świecą tylko diody” (T.5)"
    ]
   },
   "rec": "C",
   "uzasadnienie": "Logo zostaje wszędzie, jak chcesz, ale nie powtarza się czterokrotnie w kolorze. Kolor na szafie buduje markę, a białe logo na urządzeniach wygląda jak nadruk na prawdziwym sprzęcie."
  },
  {
   "id": "4.4",
   "cz": "4",
   "nav": "Gdzie działa wysyłka",
   "tytul": "Gdzie ma działać serwer, który wysyła zapytania?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. To zależy od Taty: czy firma ma serwer albo hosting z Node.js (fakt F15). Najlepiej oznacz T i zapytaj go o hosting domeny mad-net.pl.",
   "A": [
    "Serwer firmy MAD-NET albo mały serwer VPS",
    "Gotowy backend (Node.js) uruchamiany bez zmian. Stały miesięczny koszt, bez opłat za każdą wiadomość. Tata jako operator może mieć już taki serwer.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Formularz na stronie</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;border-color:#0c9a6a\">Serwer MAD-NET / VPS · Node.js <span class=\"g\">(gotowe w repo)</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Skrzynka Taty + mail do klienta</div></div></div>"
   ],
   "B": [
    "Zwykły hosting stron z PHP",
    "Popularny i tani, ale backend trzeba przepisać na PHP (te same zasady i testy). Więcej pracy przed startem.",
    "<div class=\"mk\" style=\"display:grid;gap:7px;align-content:center\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Formularz na stronie</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Hosting z PHP · <span class=\"r\">backend do przepisania</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Skrzynka Taty + mail do klienta</div></div></div>"
   ],
   "C": [
    "Zewnętrzna usługa formularzy",
    "Gotowy serwis przyjmuje formularz i wysyła maile. Szybki start, ale zwykle limit lub opłata, a dane klientów trafiają do obcej firmy.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Formularz na stronie</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Usługa zewnętrzna <span class=\"r\">(limit / opłata, dane poza firmą)</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Skrzynka Taty</div></div></div>"
   ],
   "D": [
    "Na razie bez serwera: telefon i SMS z gotowym tekstem",
    "Formularz zbiera dane i otwiera SMS lub połączenie do 608 144 747 z podsumowaniem. Działa od razu; maila do klienta nie ma.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Formularz na stronie</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">„Wyślij SMS” → aplikacja SMS z gotowym tekstem</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Telefon Taty</div></div></div>"
   ],
   "pc": {
    "A": [
     "+ backend gotowy i przetestowany w repo",
     "+ stały koszt, bez opłat za wiadomość",
     "+ dane klientów zostają w MAD-NET",
     "- ktoś musi dbać o aktualizacje serwera"
    ],
    "B": [
     "+ tani, popularny hosting",
     "- backend do przepisania na PHP",
     "- więcej pracy i testów przed startem"
    ],
    "C": [
     "+ najszybszy start",
     "- limity albo opłaty",
     "- dane klientów u obcej firmy (RODO)"
    ],
    "D": [
     "+ działa od razu, bez serwera",
     "- brak maila z podsumowaniem do klienta",
     "- klient sam musi wysłać SMS"
    ]
   },
   "rec": "A",
   "uzasadnienie": "Backend już istnieje i ma testy — uruchomienie go bez przepisywania jest najszybsze i najpewniejsze. Jeśli nie wiesz, czym dysponuje Tata, zaznacz „Do omówienia z Tatą” i wpisz, co wiesz, w zakładce „Fakty od Taty”."
  },
  {
   "id": "4.7",
   "cz": "4",
   "nav": "Mail do klienta",
   "tytul": "Jak ma wyglądać mail z potwierdzeniem? (wybór Taty)",
   "dlaczego": "Wybór Taty — oznacz T i pokaż mu ten ekran. Napisałeś, że podoba Ci się wersja graficzna, ale zwykły tekst wygląda organiczniej; propozycje 3 i 4 to dwa sposoby połączenia.",
   "A": [
    "Zwykły tekst, jak list",
    "Podziękowanie, podsumowanie, wynik wstępny, numer telefonu, podpis. Bez grafik.",
    "<div class=\"mk\" style=\"background:#f7f7f5;color:#222;border-color:#d8d8d2;font-family:'Segoe UI',sans-serif;display:grid;gap:5px;align-content:start\"><b style=\"font-size:10.5px\">Dziękujemy za zapytanie — MAD-NET</b><span style=\"font-size:9.5px;line-height:1.55\">Dzień dobry,<br>dziękujemy za zainteresowanie. Mrzeżyno jest w obszarze, w którym działamy (LAN, AIR) — ostatecznie potwierdzimy po sprawdzeniu adresu. Zadzwonimy [kiedy], po południu, zgodnie z Twoim wyborem.<br><br>Twoje zgłoszenie: ul. [adres], LAN-40, 24 miesiące.<br>W razie pytań: 608 144 747.<br><br>[imię], MAD-NET</span></div>"
   ],
   "B": [
    "Mail graficzny jak newsletter",
    "Logo, kolory, duże przyciski.",
    "<div class=\"mk\" style=\"background:#0b1016;display:grid;gap:6px;align-content:start\"><div style=\"background:#ff2848;border-radius:5px;padding:6px 8px;font-weight:900;font-style:italic\">MAD-NET</div><b style=\"font-size:12px\">Dziękujemy! 🎉</b><div class=\"mk-line\"></div><div class=\"mk-line s\"></div><span class=\"mk-btn\" style=\"justify-self:start\">Zobacz ofertę</span></div>"
   ],
   "C": [
    "Połączenie: list + logo + dwa przyciski",
    "Treść jak list, u góry małe logo, pod treścią przyciski „Zadzwoń 608 144 747” i „Zobacz cennik”, linki w tekście.",
    "<div class=\"mk\" style=\"background:#f7f7f5;color:#222;border-color:#d8d8d2;font-family:'Segoe UI',sans-serif;display:grid;gap:6px;align-content:start\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:18px;width:auto;justify-self:start;background:#000;border-radius:3px\"><span style=\"font-size:9.5px;line-height:1.55\">Dzień dobry,<br>dziękujemy za zapytanie. Mrzeżyno jest w obszarze, w którym działamy — potwierdzimy po sprawdzeniu adresu. Zobacz też <u style=\"color:#c4122f\">cennik</u>.</span><div style=\"display:flex;gap:6px\"><span style=\"background:#d21f3a;color:#fff;border-radius:6px;padding:4px 8px;font-size:9px;font-weight:700\">Zadzwoń 608 144 747</span><span style=\"border:1px solid #999;border-radius:6px;padding:4px 8px;font-size:9px;font-weight:700\">Zobacz cennik</span></div><span style=\"font-size:9px;color:#666\">Grzegorz Madej, MAD-NET</span></div>"
   ],
   "D": [
    "List + firmowa stopka z danymi",
    "Treść jak zwykły list, a pod podpisem stopka: logo, adres, NIP, telefon i linki. Bez przycisków.",
    "<div class=\"mk\" style=\"background:#f7f7f5;color:#222;border-color:#d8d8d2;font-family:'Segoe UI',sans-serif;display:grid;gap:6px;align-content:start\"><span style=\"font-size:9.5px;line-height:1.55\">Dzień dobry,<br>dziękujemy za zapytanie. Mrzeżyno jest w obszarze, w którym działamy — potwierdzimy po sprawdzeniu adresu.<br><br>Grzegorz Madej</span><div style=\"border-top:2px solid #d21f3a;padding-top:6px;display:flex;gap:8px;align-items:center\"><img src=\"../../assets/img/mad-net-logo.png\" alt=\"\" style=\"height:16px;background:#000;border-radius:3px\"><span style=\"font-size:8.5px;color:#555;line-height:1.4\">ul. Kamieniecka 19B/7, Trzebiatów · 608 144 747<br><u>mad-net.pl</u> · NIP 671-103-67-80</span></div></div>"
   ],
   "pc": {
    "A": [
     "+ najpewniej trafia do skrzynki odbiorczej",
     "+ wygląda jak od człowieka",
     "- suchy, bez klikalnych akcji (poza numerem)"
    ],
    "B": [
     "+ efektowny, wyraźna marka",
     "- częściej ląduje w „Ofertach” lub w spamie",
     "- wygląda jak masowa wysyłka"
    ],
    "C": [
     "+ osobisty ton i wygodne przyciski",
     "+ dobrze działa na telefonie",
     "- trzeba przetestować w kilku programach pocztowych"
    ],
    "D": [
     "+ bardzo naturalny, jak mail od firmy z sąsiedztwa",
     "+ stopka buduje zaufanie (adres, NIP)",
     "- brak wyraźnego przycisku „Zadzwoń”"
    ]
   },
   "rec": "C",
   "uzasadnienie": "To wyważone połączenie, o które prosiłeś: ton listu, rozpoznawalne logo i dwa najważniejsze przyciski. Mail zostaje lekki, więc dobrze trafia do skrzynki odbiorczej. Ostatnie słowo należy do Taty."
  },
  {
   "id": "5.1",
   "cz": "5",
   "nav": "Układ katalogu",
   "tytul": "Jak ułożyć katalog usług?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Pasek skrótów (5.2) i własne ilustracje (8.2) są ustalone; chodzi o układ samych usług.",
   "przed": "katalog.jpg",
   "przedPodpis": "tak wygląda to dziś · ekran 1440 px",
   "A": [
    "Zygzak zostaje, zdjęcia mniejsze, przy usłudze 3 punkty „co obejmuje”",
    "Np. Monitoring: kamery · alarmy · kontrola dostępu. Więcej treści, mniej pustego miejsca.",
    "<div class=\"mk\"><div class=\"mk-grid\" style=\"grid-template-columns:.8fr 1.2fr;align-items:center\"><div class=\"mk-img photo\" style=\"height:62px\"></div><div><b style=\"font-size:12px\">Monitoring i alarmy</b><div class=\"mk-t\">✓ Kamery i podgląd<br>✓ Systemy alarmowe<br>✓ Kontrola dostępu</div><span class=\"mk-link\">Przejdź do usługi →</span></div></div><div class=\"mk-grid\" style=\"grid-template-columns:1.2fr .8fr;align-items:center;margin-top:10px\"><div><b style=\"font-size:12px\">Sieci LAN i IT</b><div class=\"mk-t\">✓ Sieci i Wi-Fi<br>✓ Serwis komputerów</div></div><div class=\"mk-img photo\" style=\"height:52px\"></div></div></div>"
   ],
   "B": [
    "Siatka kart (2 + 3) — cały katalog na jednym ekranie",
    "Karty jak na stronie głównej, ale większe i z 3 punktami.",
    "<div class=\"mk\"><div class=\"mk-grid\" style=\"grid-template-columns:repeat(6,1fr)\"><div class=\"mk-card\" style=\"grid-column:span 3\"><div class=\"mk-img photo\" style=\"height:28px\"></div><b style=\"font-size:10px\">Internet</b><div class=\"g\" style=\"font-size:8.5px\">✓ … ✓ … ✓ …</div></div><div class=\"mk-card\" style=\"grid-column:span 3\"><div class=\"mk-img photo\" style=\"height:28px\"></div><b style=\"font-size:10px\">Monitoring</b><div class=\"g\" style=\"font-size:8.5px\">✓ … ✓ … ✓ …</div></div><div class=\"mk-card\" style=\"grid-column:span 2\"><div class=\"mk-img photo\" style=\"height:28px\"></div><b style=\"font-size:10px\">Sieci i IT</b><div class=\"g\" style=\"font-size:8.5px\">✓ … ✓ … ✓ …</div></div><div class=\"mk-card\" style=\"grid-column:span 2\"><div class=\"mk-img photo\" style=\"height:28px\"></div><b style=\"font-size:10px\">Strony WWW</b><div class=\"g\" style=\"font-size:8.5px\">✓ … ✓ … ✓ …</div></div><div class=\"mk-card\" style=\"grid-column:span 2\"><div class=\"mk-img photo\" style=\"height:28px\"></div><b style=\"font-size:10px\">Anteny</b><div class=\"g\" style=\"font-size:8.5px\">✓ … ✓ … ✓ …</div></div></div></div>"
   ],
   "C": [
    "Lista z ikonami i 3 punktami, bez obrazków",
    "Każda usługa to wiersz: ikona, nazwa, 3 punkty „co obejmuje”, przycisk. Cały katalog na ok. 1,5 ekranu.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-row\" style=\"gap:10px;border-bottom:1px solid #233140;padding-bottom:6px\"><svg viewBox=\"0 0 24 24\" width=\"28\" height=\"28\" fill=\"none\" stroke=\"#ff2848\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M3 9.5 14 6l2 5-11 3.5z\"/><path d=\"M16 11l3-1v4M5 14l1 4h3\"/><circle cx=\"17.6\" cy=\"15.6\" r=\".9\" fill=\"#ff2848\"/></svg><div><b style=\"font-size:11px\">Monitoring i alarmy</b><div class=\"g\" style=\"font-size:9px\">kamery · alarmy · kontrola dostępu</div></div></div><div class=\"mk-row\" style=\"gap:10px;border-bottom:1px solid #233140;padding-bottom:6px\"><svg viewBox=\"0 0 24 24\" width=\"28\" height=\"28\" fill=\"none\" stroke=\"#ff2848\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"1\"/><path d=\"M8 7h8M8 11h8M8 15h8\"/><circle cx=\"15.5\" cy=\"7\" r=\".6\" fill=\"#80e5b2\" stroke=\"none\"/></svg><div><b style=\"font-size:11px\">Sieci i IT</b><div class=\"g\" style=\"font-size:9px\">okablowanie · Wi-Fi · serwis</div></div></div><div class=\"mk-row\" style=\"gap:10px;border-bottom:1px solid #233140;padding-bottom:6px\"><svg viewBox=\"0 0 24 24\" width=\"28\" height=\"28\" fill=\"none\" stroke=\"#ff2848\" stroke-width=\"1.6\" stroke-linecap=\"round\"><path d=\"M5 6a10 10 0 0 0 13 13z\"/><path d=\"M11.5 12.5 16 8M16 8l1.5-1.5M8 20l2-4\"/></svg><div><b style=\"font-size:11px\">Anteny TV/SAT</b><div class=\"g\" style=\"font-size:9px\">montaż · ustawienie · naprawy</div></div></div></div>"
   ],
   "D": [
    "Zakładki: wybierasz usługę, opis zmienia się obok",
    "Po lewej lista 5 usług, po prawej opis wybranej. Na telefonie lista nad opisem. Kompaktowe, ale część treści jest ukryta.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div style=\"display:grid;grid-template-columns:.8fr 1.2fr;gap:8px\"><div style=\"display:grid;gap:4px\"><span class=\"mk-card\" style=\"padding:4px 7px;font-size:9.5px;\">Internet</span><span class=\"mk-card\" style=\"padding:4px 7px;font-size:9.5px;border-color:#ff2848\">Monitoring</span><span class=\"mk-card\" style=\"padding:4px 7px;font-size:9.5px;\">Sieci i IT</span><span class=\"mk-card\" style=\"padding:4px 7px;font-size:9.5px;\">Strony WWW</span><span class=\"mk-card\" style=\"padding:4px 7px;font-size:9.5px;\">TV/SAT</span></div><div class=\"mk-card\"><b style=\"font-size:11px\">Monitoring i alarmy</b><div class=\"mk-line\"></div><div class=\"mk-line\"></div><div class=\"mk-line s\"></div></div></div></div>"
   ],
   "pc": {
    "A": [
     "+ każda usługa ma miejsce na konkrety",
     "+ dobre miejsce na nowe ilustracje z 8.2",
     "- dłuższe przewijanie"
    ],
    "B": [
     "+ cały katalog na jednym ekranie",
     "- powtarza karty ze strony głównej"
    ],
    "C": [
     "+ najkrótszy katalog",
     "+ ikony z T.4 w roli obrazków",
     "- bez ilustracji mniej atrakcyjny"
    ],
    "D": [
     "+ bardzo zwarty",
     "- część treści ukryta za zakładkami",
     "- gorzej na telefonie i dla wyszukiwarek"
    ]
   },
   "rec": "A",
   "uzasadnienie": "Katalog jest osobną stroną — powinien dawać więcej niż karty ze strony głównej. Zygzak z konkretami opowiada o każdej usłudze, a siatka powtarzałaby to, co klient już widział."
  },
  {
   "id": "6.4",
   "cz": "6",
   "nav": "Strona Internet",
   "tytul": "Co z powtórzeniami na stronie Internet?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Wspólny szablon podstron (6.1) jest ustalony; to pytanie dotyczy wyłącznie strony Internet, gdzie RACK, schemat i karty LAN/FIBER/AIR mówią to samo.",
   "przed": "internet-karty.jpg",
   "przedPodpis": "tak wygląda to dziś · ekran 1440 px",
   "A": [
    "RACK + schemat; karty LAN/FIBER/AIR usunąć",
    "Linki „Pakiety LAN / FIBER / AIR” przenieść pod schemat każdej technologii.",
    "<div class=\"mk\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">RACK + przełącznik LAN / FIBER / AIR</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Schemat: od sieci do domu <span class=\"mk-link\">Pakiety →</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\"><span class=\"mk-strike\">3 karty LAN / FIBER / AIR</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Jak korzystasz z internetu?</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Pasek kontaktu</div></div></div>"
   ],
   "B": [
    "Zostawić wszystkie trzy elementy",
    "Karty dają dłuższy opis, schemat — obraz, RACK — interakcję.",
    "<div class=\"mk\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">RACK + przełącznik LAN / FIBER / AIR</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Schemat: od sieci do domu</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">3 karty LAN / FIBER / AIR</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Jak korzystasz z internetu?</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Kontakt</div></div></div>"
   ],
   "C": [
    "Tylko schemat; RACK zostaje wyłącznie w cenniku",
    "Strona Internet opowiada „od sieci do domu”, a przycisk prowadzi do szafy RACK w cenniku. Szafa w jednym miejscu.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Schemat: sieć → dom (LAN / FIBER / AIR)</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Przycisk: „Zobacz pakiety w cenniku”</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">FAQ · pasek kontaktu</div></div></div>"
   ],
   "pc": {
    "A": [
     "+ krótsza strona, interakcja zostaje",
     "+ opisy z kart trafiają do podpisów schematu",
     "- szafa w dwóch miejscach (Internet i cennik)"
    ],
    "B": [
     "+ najwięcej informacji",
     "- trzy razy ta sama treść"
    ],
    "C": [
     "+ szafa tylko w jednym miejscu",
     "+ najprostsza strona",
     "- strona Internet traci najbardziej efektowny element"
    ]
   },
   "rec": "A",
   "uzasadnienie": "Krótsza strona z tą samą wiedzą. Opisy z kart (np. SC/APC, RJ-45) można wpleść w podpisy schematu."
  },
  {
   "id": "6.5",
   "cz": "6",
   "nav": "Sekcje specjalne",
   "tytul": "Czy podstrony dostają sekcję specjalną, i które?",
   "dlaczego": "W 6.1 wybrałeś wspólny szablon, a do uwag skopiowałeś plus propozycji 3: „spójnie, a każda usługa ma swój wyróżnik”. Doprecyzujmy, czy i gdzie dodać jedną sekcję tylko dla danej usługi.",
   "A": [
    "Bez sekcji specjalnych — sam wspólny szablon",
    "Wszystkie 5 podstron ma identyczny układ: HERO + schemat → Co robimy → Jak współpracujemy → FAQ → kontakt.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">HERO + schemat</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Co robimy</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Jak współpracujemy</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">FAQ · kontakt</div></div></div>"
   ],
   "B": [
    "Każda podstrona ma jedną sekcję specjalną",
    "Monitoring: „ile kamer potrzebujesz” · Sieci IT: schemat sieci domowej/firmowej · WWW: ta strona MAD-NET jako przykład (U14) · TV/SAT: dobór anteny · Internet: szafa RACK.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">HERO + schemat</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Co robimy</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;border-color:#ff2848\"><span class=\"r\">Sekcja specjalna usługi</span></div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Jak współpracujemy · FAQ · kontakt</div></div></div>"
   ],
   "C": [
    "Sekcje specjalne tylko tam, gdzie najwięcej dają",
    "Na start: Monitoring (dobór kamer) i Strony WWW (przykład tej strony). Pozostałe podstrony — sam szablon; kolejne sekcje można dodać później.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\" style=\"grid-template-columns:repeat(5,1fr);gap:5px;text-align:center;font-size:9px\"><div class=\"mk-card\" style=\"padding:6px 3px;\">Internet<div class=\"g\" style=\"margin-top:3px\">szablon</div></div><div class=\"mk-card\" style=\"padding:6px 3px;border-color:#ff2848\">Monitoring<div class=\"r\" style=\"margin-top:3px\">★ sekcja</div></div><div class=\"mk-card\" style=\"padding:6px 3px;\">Sieci IT<div class=\"g\" style=\"margin-top:3px\">szablon</div></div><div class=\"mk-card\" style=\"padding:6px 3px;border-color:#ff2848\">WWW<div class=\"r\" style=\"margin-top:3px\">★ sekcja</div></div><div class=\"mk-card\" style=\"padding:6px 3px;\">TV/SAT<div class=\"g\" style=\"margin-top:3px\">szablon</div></div></div></div>"
   ],
   "D": [
    "Najpierw szablon, sekcje specjalne jako osobny etap później",
    "Etap 6 wdraża sam szablon; sekcje specjalne rozpisujemy w kolejnej ankiecie, gdy będą fakty od Taty (sprzęt, realizacje).",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div class=\"mk-grid\"><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">Etap 6: wspólny szablon</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">później: ankieta o sekcjach specjalnych</div><div class=\"mk-card\" style=\"padding:6px 9px;font-size:10px;\">wdrożenie sekcji po faktach od Taty</div></div></div>"
   ],
   "pc": {
    "A": [
     "+ najmniej pracy i testów",
     "+ maksymalna spójność",
     "- podstrony mało się od siebie różnią"
    ],
    "B": [
     "+ każda usługa ma wyróżnik — Twoja uwaga do 6.1",
     "+ konkretna pomoc dla klienta (dobór kamer, anteny)",
     "- najwięcej pracy: 5 różnych sekcji",
     "- część sekcji wymaga faktów od Taty (sprzęt)"
    ],
    "C": [
     "+ wyróżniki tam, gdzie klient najczęściej ma pytania",
     "+ WWW od razu pokazuje prawdziwy przykład (U14)",
     "- trzy podstrony bez wyróżnika"
    ],
    "D": [
     "+ etap 6 szybciej gotowy",
     "+ sekcje oparte na prawdziwych danych",
     "- wyróżniki dopiero w kolejnej iteracji"
    ]
   },
   "rec": "B",
   "uzasadnienie": "Wynika z Twojej uwagi do 6.1: spójny szablon i jeden wyróżnik na usługę. Sekcje wymagające faktów (np. sprzęt) dostaną [miejsca do uzupełnienia], więc nie blokują etapu."
  },
  {
   "id": "7.4",
   "cz": "7",
   "nav": "Tata na stronie",
   "tytul": "Czy w „O firmie” pokazać Grzegorza Madeja z imienia i ze zdjęcia?",
   "dlaczego": "Decyzja osobista — oznacz T i zapytaj Tatę. Imię i nazwisko (Grzegorz Madej) już znamy; zdjęcie i kilka zdań wymagają jego zgody.",
   "A": [
    "Tak: imię i nazwisko, zdjęcie, kilka zdań od Taty",
    "Zdjęcie zrobione przez Ciebie (może być przy pracy albo przy samochodzie firmowym), 3–4 zdania własnymi słowami: od kiedy, dlaczego, co lubi w tej pracy.",
    "<div class=\"mk\" style=\"display:grid;grid-template-columns:.8fr 1.2fr;gap:10px;align-items:center\"><div class=\"mk-img photo\" style=\"height:110px;display:grid;place-items:center;font-size:9px\">zdjęcie Taty</div><div style=\"font-size:10px;line-height:1.6\"><b style=\"font-size:12px\">[Imię Nazwisko]</b><br><span class=\"g\">założyciel MAD-NET, od [rok]</span><br>„[Kilka zdań Taty o tym, jak zaczynał i dlaczego robi to lokalnie.]”</div></div>"
   ],
   "B": [
    "Nie: „Zespół MAD-NET”, bez osób",
    "Historia firmy i dane, bez nazwisk i zdjęć ludzi.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:6px\"><b style=\"font-size:13px\">O MAD-NET</b><div class=\"mk-line\"></div><div class=\"mk-line\"></div><div class=\"mk-line s\"></div><span class=\"g\" style=\"font-size:10px\">Zespół MAD-NET</span></div>"
   ],
   "C": [
    "Imię i zdjęcie przy pracy, bez portretu",
    "„Tata” jest obecny przez imię i zdjęcie rąk przy szafie albo na dachu przy antenie. Osobiście, ale dyskretnie.",
    "<div class=\"mk\" style=\"display:grid;align-content:center;gap:9px;\"><div style=\"display:grid;grid-template-columns:.8fr 1.2fr;gap:10px;align-items:center\"><div class=\"mk-img\" style=\"height:100px;display:grid;place-items:center;font-size:9px\">dłonie przy szafie</div><div style=\"font-size:10px;line-height:1.6\"><b>[Imię] z MAD-NET</b><br>„[Kilka zdań o pracy w regionie.]”</div></div></div>"
   ],
   "pc": {
    "A": [
     "+ najmocniejszy dowód, że firma jest prawdziwa",
     "+ najbardziej osobista część strony",
     "- wymaga zgody i zdjęcia Taty"
    ],
    "B": [
     "+ zero ekspozycji prywatnej",
     "- strona bez twarzy, jak każda inna"
    ],
    "C": [
     "+ osobiście, ale dyskretnie",
     "- zdjęcie „przy pracy” trzeba zrobić"
    ]
   },
   "rec": "A",
   "uzasadnienie": "Twarz i nazwisko to coś, czego żaden szablon ani generator nie podrobi — i najlepsza część niespodzianki. Jeśli Tata woli zostać w cieniu, B nadal da dobrą stronę."
  },
  {
   "id": "8.3",
   "cz": "8",
   "nav": "Zdjęcie HERO",
   "tytul": "Co w HERO strony głównej zamiast obecnej latarni?",
   "dlaczego": "Bez odpowiedzi w rundach 2 i 3. Jeśli nie masz zdania — oznacz T (Tata) albo w podsumowaniu kliknij „Uzupełnij puste rekomendacjami”. Twój pomysł z rundy 2 (mapa wybrzeża przechodząca w zdjęcie portu lub latarni) to propozycja 4. Grafiki „fotorealistycznej” z generatora nie polecam — zamiast niej własne zdjęcie.",
   "A": [
    "Własne zdjęcie okolicznej latarni (telefon, o zachodzie)",
    "Do czasu zrobienia zdjęcia zostaje obecny obrazek, lepiej przycięty i przyciemniony pod tekst. Zdjęcie z okolicy to też dowód, że firma jest stąd.",
    "<div class=\"mk\" style=\"padding:0;min-height:170px\"><div class=\"mk-img photo\" style=\"position:absolute;inset:0;border-radius:0\"></div><div style=\"position:absolute;left:12px;bottom:12px\"><p class=\"mk-h\" style=\"font-size:16px\">Internet.<br><span class=\"r\">Po sąsiedzku.</span></p></div><span class=\"mk-cap\" style=\"color:#e9eef3\">fot. [Ty], Niechorze</span></div>"
   ],
   "B": [
    "HERO bez zdjęcia: ilustracja wybrzeża z miejscowościami",
    "Rysowana mapa linii brzegowej z pinezkami Trzebiatów–Pobierowo. Spójna z mapą (2.5), ale bez „okna na świat”.",
    "<div class=\"mk\" style=\"min-height:170px;background:#0d1218\"><svg style=\"position:absolute;inset:0;width:100%;height:100%\" viewBox=\"0 0 300 170\" preserveAspectRatio=\"none\"><path d=\"M0 70C60 60 120 75 170 62S260 40 300 48\" fill=\"none\" stroke=\"#3aa0ff\" stroke-width=\"1.5\"/></svg><span style=\"position:absolute;left:18%;top:46%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:40%;top:48%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:60%;top:42%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:80%;top:35%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><div style=\"position:absolute;left:12px;bottom:12px\"><p class=\"mk-h\" style=\"font-size:16px\">Internet.<br><span class=\"r\">Po sąsiedzku.</span></p></div></div>"
   ],
   "C": [
    "Zdjęcie latarni z Wikimedia Commons do czasu własnego",
    "Darmowa licencja, wymaga podpisu autora (np. „fot. Jan Kowalski / CC BY-SA”). Ładne od razu; podpis autora na stronie firmy.",
    "<div class=\"mk\" style=\"padding:0;min-height:170px\"><div class=\"mk-img photo\" style=\"position:absolute;inset:0;border-radius:0\"></div><div style=\"position:absolute;left:12px;bottom:12px\"><p class=\"mk-h\" style=\"font-size:16px\">Internet.<br><span class=\"r\">Po sąsiedzku.</span></p></div><span class=\"mk-cap\" style=\"color:#e9eef3\">fot. [autor] / CC BY-SA</span></div>"
   ],
   "D": [
    "Mapa wybrzeża + prawdziwe zdjęcie portu lub latarni (Twój pomysł)",
    "Po lewej rysowana linia brzegu z pinezkami miejscowości, która po prawej przechodzi w zdjęcie: port w Mrzeżynie albo latarnia. Zdjęcie własne; do tego czasu obecne, przycięte.",
    "<div class=\"mk\" style=\"padding:0;min-height:180px;background:#0d1218\"><div class=\"mk-img photo\" style=\"position:absolute;inset:0 0 0 42%;border-radius:0;-webkit-mask:linear-gradient(90deg,transparent,#000 35%);mask:linear-gradient(90deg,transparent,#000 35%)\"></div><svg style=\"position:absolute;inset:0;width:100%;height:100%\" viewBox=\"0 0 300 180\" preserveAspectRatio=\"none\"><path d=\"M0 70C50 60 90 75 140 62S220 40 300 46\" fill=\"none\" stroke=\"#3aa0ff\" stroke-width=\"1.5\"/></svg><span style=\"position:absolute;left:12%;top:36%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:26%;top:40%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><span style=\"position:absolute;left:40%;top:34%;width:9px;height:9px;border-radius:50%;border:2px solid #fff;background:#ff2848\"></span><div style=\"position:absolute;left:12px;bottom:14px\"><p class=\"mk-h\" style=\"font-size:16px\">Internet.<br><span class=\"r\">Po sąsiedzku.</span></p></div><span class=\"mk-cap\" style=\"color:#e9eef3\">fot. port w Mrzeżynie</span></div>"
   ],
   "pc": {
    "A": [
     "+ prawdziwe i lokalne",
     "+ sam robisz zdjęcie — pełne prawa",
     "- trzeba trafić z pogodą i porą dnia"
    ],
    "B": [
     "+ spójne z mapą, bez zdjęć",
     "- mniej emocji niż zdjęcie"
    ],
    "C": [
     "+ ładne zdjęcie od razu",
     "- podpis autora na stronie",
     "- zdjęcie nie jest „nasze”"
    ],
    "D": [
     "+ łączy lokalne zdjęcie z mapą zasięgu",
     "+ unikalne — nikt inny tego nie ma",
     "- wymaga dobrego, własnego zdjęcia portu lub latarni",
     "- trudniejsze przejście mapy w zdjęcie na telefonie"
    ]
   },
   "rec": "D",
   "uzasadnienie": "Twój pomysł łączy dwie mocne rzeczy: mapę, która mówi „działamy tu”, i prawdziwe miejsce z okolicy. Warunek — zdjęcie własne, nie wygenerowane."
  }
 ],
 "poprawki": null,
 "fakty": {
  "zakladka": "Fakty od Taty",
  "tytul": "Fakty od Taty",
  "wstep": "Z tych odpowiedzi powstaną teksty bez ogólników: nagłówki z faktem, realizacje, strona O firmie, mail do klienta. Znane fakty są już wpisane.",
  "lista": [
   {
    "id": "F1",
    "grupa": "Firma",
    "t": "Rok założenia firmy",
    "ph": "np. 2009",
    "uzycie": "O firmie, stopka, nagłówki z faktem (T.1)",
    "def": "18 października 2013"
   },
   {
    "id": "F2",
    "grupa": "Firma",
    "t": "Adres biura / siedziby",
    "ph": "ulica, kod, miejscowość",
    "uzycie": "Kontakt, stopka, mapa dojazdu",
    "def": "ul. Kamieniecka 19B/7, 72-320 Trzebiatów"
   },
   {
    "id": "F3",
    "grupa": "Firma",
    "t": "Godziny pracy biura i telefonu",
    "ph": "np. pon.–pt. 8–16, sob. 9–12",
    "uzycie": "Kontakt, stopka"
   },
   {
    "id": "F4",
    "grupa": "Firma",
    "t": "NIP (i REGON, jeśli ma być widoczny)",
    "ph": "",
    "uzycie": "stopka, O firmie",
    "def": "NIP 671-103-67-80 · REGON 321437754"
   },
   {
    "id": "F5",
    "grupa": "Firma",
    "t": "Adres e-mail do zapytań",
    "ph": "np. biuro@mad-net.pl — tylko adres, bez haseł",
    "uzycie": "formularz (odbiorca), Kontakt",
    "def": "propozycja: zapytania@mad-net.pl (do potwierdzenia z Tatą)"
   },
   {
    "id": "F6",
    "grupa": "Ludzie",
    "t": "Imię i nazwisko osoby prowadzącej firmę",
    "ph": "jeśli w 7.4 wybierasz A",
    "uzycie": "O firmie, podpis maila (4.7)",
    "def": "Grzegorz Madej"
   },
   {
    "id": "F7",
    "grupa": "Ludzie",
    "t": "Kilka zdań Taty o firmie",
    "ph": "jak zaczynał, dlaczego lokalnie, co lubi w tej pracy",
    "uzycie": "O firmie"
   },
   {
    "id": "F8",
    "grupa": "Obsługa",
    "t": "Czas odpowiedzi na zapytanie",
    "ph": "np. tego samego dnia roboczego",
    "uzycie": "formularz, mail do klienta, T.2"
   },
   {
    "id": "F9",
    "grupa": "Obsługa",
    "t": "Typowy czas od zgłoszenia do podłączenia",
    "ph": "np. LAN 3–5 dni, AIR 1–2 dni, FIBER 2 tygodnie",
    "uzycie": "„Jak wygląda podłączenie” (U16), nagłówki z faktem"
   },
   {
    "id": "F10",
    "grupa": "Obsługa",
    "t": "Jak wygląda podłączenie krok po kroku",
    "ph": "kto dzwoni, kiedy jest wizyta, ile trwa montaż, co klient musi przygotować",
    "uzycie": "sekcja „Jak to działa” (U16)"
   },
   {
    "id": "F11",
    "grupa": "Zasięg",
    "t": "Miejscowości w zasięgu — osobno dla LAN, FIBER, AIR",
    "ph": "np. Trzebiatów: LAN, FIBER, AIR; Mrzeżyno: LAN, AIR…",
    "uzycie": "wstępna kwalifikacja (4.5), HERO (2.1), mapa (2.5)"
   },
   {
    "id": "F12",
    "grupa": "Zasięg",
    "t": "3–6 realizacji: miejscowość · co zrobiliście · rok",
    "ph": "bez nazwisk klientów, np. „Pogorzelica · światłowód do 12 domków · 2025”",
    "uzycie": "realizacje (T.7)"
   },
   {
    "id": "F13",
    "grupa": "Oferta",
    "t": "Nowa oferta: 4 pakiety w każdej technologii",
    "ph": "nazwa · prędkość · cena — tylko potwierdzone przez Tatę",
    "uzycie": "cennik (3.6) — bez tego zostaje 13 obecnych pakietów"
   },
   {
    "id": "F14",
    "grupa": "Oferta",
    "t": "Sprzęt, który montujecie",
    "ph": "np. marki routerów, anten, kamer",
    "uzycie": "podstrony usług, ton tekstów (T.3)"
   },
   {
    "id": "F15",
    "grupa": "Technika",
    "t": "Hosting domeny i poczty, własny serwer",
    "ph": "gdzie jest strona i poczta mad-net.pl, czy firma ma serwer — bez haseł",
    "uzycie": "wysyłka formularza (4.4)"
   },
   {
    "id": "F16",
    "grupa": "Technika",
    "t": "Wizytówka Google / opinie",
    "ph": "czy jest i jak się nazywa — bez wklejania danych klientów",
    "uzycie": "O firmie, stopka"
   },
   {
    "id": "F17",
    "grupa": "Inne",
    "t": "Co Tata koniecznie chce mieć na stronie",
    "ph": "",
    "uzycie": "—"
   }
  ]
 },
 "eksport": {
  "plik": "MAD-NET_decyzje_UI_runda4",
  "prefiksGrafik": "R4_"
 }
};

/* Aktualizacja 10A: litery odpowiedzi i klucz zapisu pozostają bez zmian. */
ANKIETA.wstep.tytul = 'Runda 4: dokończmy otwarte decyzje';
ANKIETA.wstep.tekst = '12 tematów wymaga jeszcze wyboru lub doprecyzowania. Ustalenia z rund 1–3 pozostają w mocy. Makiety to propozycje, nie wdrożone zmiany. Wybierz wariant, wpisz własny lub oznacz pytanie „Do omówienia z Tatą”. Odpowiedzi zapisują się w tej przeglądarce; możesz je wyeksportować i później wczytać.';
ANKIETA.przedKatalog = './aktualny-widok/';
ANKIETA.podpisMakiet = 'porównanie propozycji · bez zmiany działającej strony';
ANKIETA.czesci = [
 {n:'A',tytul:'Decyzje wizualne',krotko:'Wygląd',opis:'Nagłówki, oznaczenia, katalog, sekcje, HERO i wiadomość.',meta:'A · wygląd'},
 {n:'B',tytul:'Decyzje funkcjonalne',krotko:'Działanie',opis:'Mapa, mobilne pakiety i powtórzenia.',meta:'B · działanie'},
 {n:'C',tytul:'Decyzje techniczne',krotko:'Technika',opis:'Środowisko backendu i poczty.',meta:'C · technika'},
 {n:'D',tytul:'Dane i decyzje firmy',krotko:'Firma',opis:'Dowody jakości i sposób przedstawienia właściciela.',meta:'D · z Tatą'}
];
const dzialy10 = {'T.1':'A','T.7':'D','2.5':'B','3.3':'B','3.7':'A','4.4':'C','4.7':'A','5.1':'A','6.4':'B','6.5':'A','7.4':'D','8.3':'A'};
const obecny10 = {'T.1':'home.jpg','T.7':'firma.jpg','2.5':'mapa.jpg','3.3':'pakiety-mobile.jpg','3.7':'rack.jpg','5.1':'katalog.jpg','6.4':'internet.jpg','6.5':'internet.jpg','7.4':'firma.jpg','8.3':'home.jpg'};
for (const pytanie of ANKIETA.pytania) {
 pytanie.cz = dzialy10[pytanie.id];
 pytanie.przed = obecny10[pytanie.id];
 pytanie.przedPodpis = pytanie.id === '3.3' ? 'obecny widok po etapie 09C · telefon 390 px' : 'obecny widok po etapie 09C · 1920 px';
 pytanie.waski = pytanie.id === '3.3';
}
const pytanie10 = id => ANKIETA.pytania.find(pytanie => pytanie.id === id);
pytanie10('T.1').dlaczego = 'Ustaliłeś połączenie haseł i konkretów; krój i siła pisma są już ustalone. Wybierz proporcję tych dwóch sposobów pisania. Wdrożenie zależy od potwierdzonych faktów.';
pytanie10('T.7').dlaczego = 'Data założenia, adres i dane firmy są znane. Realizacje, ich zdjęcia i opinie wymagają potwierdzenia. Forma dowodów jakości pozostaje otwarta; nie publikujemy wymyślonych przykładów.';
pytanie10('T.7').A[1] = 'Potwierdzone przez firmę realizacje: miejscowość · wykonana praca · rok. Szczegóły i zgodę na publikację trzeba uzyskać przed użyciem.';
pytanie10('T.7').rec = 'B';
pytanie10('T.7').uzasadnienie = 'Znane dane firmy można pokazać bez czekania na materiały. Autentyczne realizacje dojdą po potwierdzeniu i uzyskaniu zgód.';
pytanie10('2.5').dlaczego = 'Na stronie jest mapa i połączona z nią lista miejscowości. W rundzie 3 ustalono, że ewentualne obszary są orientacyjne, a weryfikacja korzysta z listy. Kształt obszarów wymaga danych od firmy.';
pytanie10('3.3').dlaczego = 'Obecnie karty pakietów przewijają się pionowo. Nadal obowiązuje 13 obecnych pakietów; cztery na technologię są jedynie planem na przyszłość. Wariant musi zachować wybór pakietu i animacje przewodów.';
pytanie10('3.3').B[1] = 'Zwięzłe wiersze pokazują nazwę, prędkość i cenę, a szczegóły można rozwinąć. Konieczne jest sprawdzenie miejsca dla portów i animacji.';
pytanie10('3.3').D[1] = 'Trzy zakładki LAN / FIBER / AIR i lista pakietów wybranej technologii. Liczba wierszy wynika z aktualnej oferty.';
pytanie10('3.3').pc.B[0] = '+ bardziej zwarta lista pakietów';
pytanie10('3.3').uzasadnienie = 'Łatwiej porównać prędkość i cenę. Układ portów i trasy przewodów wymagałyby sprawdzenia przed wdrożeniem.';
pytanie10('3.7').dlaczego = 'W rundzie 2 zdecydowano: logo zostaje na górze szafy i na każdym urządzeniu. Otwarty jest tylko sposób jego wykończenia, bez przebudowy szafy.';
pytanie10('4.4').dlaczego = 'Backend Node.js i kolejka SQLite działają lokalnie, ale hosting produkcyjny i SMTP nie są ustalone. Tata może wskazać obecny serwer i możliwości poczty; nie przekazuj haseł w ankiecie.';
pytanie10('4.4').A[1] = 'Serwer firmy lub VPS z obsługą Node.js i trwałego dysku. Potrzebne są konfiguracja, kopie, SMTP i sprawdzenie kosztów oraz warunków u operatora.';
pytanie10('4.4').uzasadnienie = 'Istniejący backend Node.js można wykorzystać po sprawdzeniu środowiska, trwałości danych i poczty. Decyzja o serwerze należy do osobnego etapu.';
pytanie10('4.7').dlaczego = 'Wysyłka podziękowania i podsumowania została już ustalona w 4.3. Lokalny backend przygotowuje dziś wiadomość tekstową z podsumowaniem i wstępną oceną. Wygląd pozostaje do wyboru z Tatą; wiadomość powstaje tylko, gdy klient poda e-mail.';
pytanie10('5.1').dlaczego = 'Obecnie katalog jest listą naprzemiennych sekcji z obrazami. Pasek pięciu skrótów pozostaje; wybieramy układ prezentacji usług.';
pytanie10('6.4').dlaczego = 'Internet ma RACK, schemat trzech mediów oraz trzy karty opisujące technologie. Szafa pozostaje na stronie zgodnie z obecnym kierunkiem; decyzja dotyczy powtórzeń.';
pytanie10('6.4').C[1] = 'Schemat na stronie Internet, a RACK wyłącznie w cenniku. Ten wariant wymaga osobnej zgody na zmianę wcześniejszego kierunku z szafą na stronie Internet.';
pytanie10('6.5').dlaczego = 'Wspólny szablon został wybrany w 6.1. W uwadze wskazano zaletę indywidualnego wyróżnika, ale liczby i treści sekcji nie zatwierdzono. Wybór dotyczy zakresu, bez zmiany szablonu.';
pytanie10('7.4').dlaczego = 'W dokumentacji znane jest imię i nazwisko właściciela. Publikacja wizerunku i osobistego opisu wymaga jego decyzji oraz materiałów.';
pytanie10('8.3').dlaczego = 'Obecne HERO pokazuje latarnię i pole miejscowości. W rundzie 2 zaproponowałeś połączenie wybrzeża z prawdziwym zdjęciem portu albo latarni; materiał i prawa do zdjęcia wymagają potwierdzenia.';
pytanie10('8.3').C[1] = 'Zdjęcie zewnętrzne po osobnym sprawdzeniu konkretnej licencji, autora i zasad wykorzystania komercyjnego.';

/* Podglądy HTML wykorzystują fotografie, logo i ilustracje z projektu. */
const ekran10 = (tresc, styl='') => `<div class="mk" style="background:#0b1119;color:#f5f6f8;min-height:170px;padding:14px;font-size:13px;line-height:1.4;${styl}">${tresc}</div>`;
const karta10 = (tytul, opis) => `<div style="background:#141d27;border:1px solid #344250;border-radius:7px;padding:10px"><b style="color:#fff">${tytul}</b><div style="color:#b8c5d0;margin-top:4px">${opis}</div></div>`;
const foto10 = (plik, alt, styl='') => `<img src="${plik}" alt="${alt}" style="display:block;max-width:100%;${styl}">`;
const przycisk10 = tekst => `<span style="display:inline-block;background:#e9002d;color:white;border-radius:6px;padding:7px 10px;font-weight:700">${tekst}</span>`;
const miejscowosci10 = '<span style="color:#dce6ef">Trzebiatów · Mrzeżyno · Rogowo · Rewal · Niechorze · Pogorzelica · Pobierowo</span>';
const mapka10 = foto10('./aktualny-widok/podklad-mapy.jpg','Obecna mapa miejscowości','width:100%;border-radius:5px');
const logo10 = (styl='') => foto10('../../assets/img/mad-net-logo.png','Logo MAD-NET',`width:100px;${styl}`);
const fotouslugi10 = (nazwa) => foto10('../../assets/img/home/usluga-'+nazwa+'.jpg','Ilustracja usługi','width:100%;height:64px;object-fit:cover;border-radius:4px');
const naglowki10 = [
 ['Internet. <span style="color:#ff203e">Po sąsiedzku.</span>','Internet kablem, światłowodem lub radiem','Gdzie działamy'],
 ['Internet. <span style="color:#ff203e">Po sąsiedzku.</span>','Pakiety LAN. <span style="color:#ff203e">10–80 Mbit/s.</span>','Działamy w Trzebiatowie i okolicy'],
 ['Internet w Trzebiatowie i okolicy','Pakiety internetu','Gdzie działamy'],
 ['Internet. <span style="color:#ff203e">Po sąsiedzku.</span>','Łącze do domu. <span style="color:#ff203e">Kontakt na miejscu.</span>','Kabel, światło i radio.']
];
pytanie10('T.1').A[2]=ekran10(naglowki10[0].map((x,i)=>`<div style="font-weight:800;font-size:${i?14:19}px;margin:9px 0">${x}</div>`).join(''));
for(const [indeks,litera] of ['B','C','D'].entries()) pytanie10('T.1')[litera][2]=ekran10(naglowki10[indeks+1].map((x,i)=>`<div style="font-weight:800;font-size:${i?14:19}px;margin:9px 0">${x}</div>`).join(''));
const propozycjeMapy10 = [
 `${mapka10}<div style="margin-top:8px">${miejscowosci10}</div>`,
 `<div style="position:relative">${mapka10}<div style="position:absolute;right:4%;top:7%;width:38%;background:#101923eb;border:1px solid #52606b;padding:7px;border-radius:5px"><b>Miejscowości</b><br>${miejscowosci10}</div></div>`,
 `${karta10('Miejscowości',miejscowosci10)}<p>Technologie: do potwierdzenia dla adresu.</p>${przycisk10('Sprawdź dostępność')}`,
 `${mapka10}<p>Obszar orientacyjny — granice po potwierdzeniu danych firmy.</p><div>${miejscowosci10}</div>`
];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('2.5')[litera][2]=ekran10(propozycjeMapy10[indeks]);
const pakiet10 = (nazwa,cena) => karta10(nazwa,`↓ ${nazwa.split('-')[1]} Mbit/s · <b style="color:white">${cena} zł / mies.</b><br>24 miesiące`);
const pakiety10 = [pakiet10('FIBER-50','45'),pakiet10('FIBER-100','55'),pakiet10('FIBER-300','65')];
const mobilne10 = [
 `<div style="display:flex;gap:8px;overflow:hidden"><div style="min-width:78%">${pakiety10[0]}</div><div style="min-width:78%">${pakiety10[1]}</div></div><p>● ○ ○</p>`,
 `${pakiety10.join('<div style="height:5px"></div>')}`,
 `<table style="color:#eee;width:100%;border-collapse:collapse;text-align:left"><tr><th>Pakiet</th><th>FIBER-50</th><th>FIBER-100</th></tr><tr><td>Pobieranie</td><td>50 Mbit/s</td><td>100 Mbit/s</td></tr><tr><td>24 mies.</td><td>45 zł</td><td>55 zł</td></tr></table><p>Przesuń tabelę w bok</p>`,
 `<div style="display:flex;gap:5px;margin-bottom:8px"><b>LAN</b> <b style="color:#ff7b19">FIBER</b> <b>AIR</b></div>${pakiety10.join('<div style="height:5px"></div>')}`
];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('3.3')[litera][2]=ekran10(`<div style="max-width:240px;margin:auto">${mobilne10[indeks]}</div>`);
const styleLogo10 = ['filter:grayscale(1);opacity:.75','', 'filter:grayscale(1) brightness(1.7)', 'filter:drop-shadow(0 0 4px #ff203e)'];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('3.7')[litera][2]=ekran10(`${foto10('./aktualny-widok/rack.jpg','Obecna szafa RACK','width:100%;max-height:150px;object-fit:cover;object-position:center')}<div style="background:#202a33;border:1px solid #59636d;padding:9px;margin-top:6px">${logo10(styleLogo10[indeks])}<small>Podgląd wykończenia oznaczenia</small></div>`);
const uslugi10=[['internet','Internet'],['monitoring','Monitoring i alarmy'],['it','Sieci i IT'],['www','Strony WWW'],['anteny','TV/SAT']];
const elemUslugi10 = ([plik,nazwa]) => `<div style="background:#151e28;border:1px solid #344250;border-radius:6px;padding:7px">${fotouslugi10(plik)}<b>${nazwa}</b><div style="color:#aab7c4">Poznaj zakres usługi</div></div>`;
const katalog10 = [
 `${uslugi10.slice(0,2).map((x,i)=>`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0">${i?'<span>Monitoring i alarmy<br>Kamery · alarmy</span>':fotouslugi10(x[0])}${i?fotouslugi10(x[0]):'<span>Internet<br>LAN · FIBER · AIR</span>'}</div>`).join('')}`,
 `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">${uslugi10.map(elemUslugi10).join('')}</div>`,
 uslugi10.map(x=>`<div style="border-bottom:1px solid #344250;padding:7px"><b>${x[1]}</b> · Poznaj usługę</div>`).join(''),
 `<div style="display:grid;grid-template-columns:1fr 1.2fr;gap:7px"><div>${uslugi10.map(x=>`<div style="padding:4px">${x[1]}</div>`).join('')}</div>${elemUslugi10(uslugi10[0])}</div>`
];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('5.1')[litera][2]=ekran10(katalog10[indeks]);
const rack10=foto10('./aktualny-widok/rack.jpg','Obecna szafa RACK','width:100%;max-height:120px;object-fit:cover');
const schemat10=foto10('../../assets/img/uslugi/internet.svg','Ilustracja usługi Internet','width:100%;height:90px;object-fit:contain');
const techniki10=`<div style="display:flex;gap:5px">${['LAN','FIBER','AIR'].map(x=>karta10(x,'Zobacz pakiety')).join('')}</div>`;
const wariantyInternet10=[rack10+schemat10, rack10+schemat10+techniki10, schemat10+przycisk10('Zobacz cennik')];
for(const [indeks,litera] of ['A','B','C'].entries())pytanie10('6.4')[litera][2]=ekran10(wariantyInternet10[indeks]);
const specjalne10=[
 karta10('Wspólny układ','HERO · zakres · współpraca · FAQ · kontakt'),
 `${karta10('Monitoring','Kamery · alarmy · kontrola dostępu')}${fotouslugi10('monitoring')}${karta10('WWW','Przykład: strona MAD-NET')}`,
 `${karta10('Monitoring','Dobór kamer do obiektu')}${karta10('WWW','Strona MAD-NET jako przykład')}`,
 `${karta10('Teraz','Wspólny szablon')}${karta10('Później','Wyróżnik po zebraniu materiałów')}`
];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('6.5')[litera][2]=ekran10(specjalne10[indeks]);
const heroFoto10=foto10('../../assets/img/home/latarnia-hero.jpg','Obecny obraz HERO','width:100%;height:130px;object-fit:cover;border-radius:6px');
const hero10=[
 heroFoto10,
 `${mapka10}<small>Obecna mapa miejscowości jako punkt wyjścia do ilustracji.</small>`,
 `${heroFoto10}<small>Przykładowe miejsce na zdjęcie zewnętrzne; autor i licencja do sprawdzenia.</small>`,
 `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${mapka10}${heroFoto10}</div><small>Układ poglądowy; zdjęcie własne po dostarczeniu.</small>`
];
for(const [indeks,litera] of ['A','B','C','D'].entries())pytanie10('8.3')[litera][2]=ekran10(hero10[indeks]);
const trescMaila10 = '<b>Dzień dobry,</b><p>Dziękujemy za zapytanie. Sprawdzimy dostępność pod podanym adresem.</p><p>Podsumowanie: [wybrane pakiety i adres]<br>Wstępna ocena: [wynik do potwierdzenia]</p><p>Skontaktujemy się z Tobą w najbliższym czasie.</p>';
const mail10 = (tresc) => `<div class="mk" style="background:#fafafa;color:#20242a;border:1px solid #ddd;padding:16px;font:13px/1.5 Arial,sans-serif;min-height:170px">${tresc}</div>`;
pytanie10('4.7').A[2] = mail10(trescMaila10+'<p>MAD-NET · 608 144 747</p>');
pytanie10('4.7').B[2] = mail10(`<div style="background:#111a23;padding:8px">${logo10()}</div><h3>Dziękujemy za zapytanie</h3>${trescMaila10}${przycisk10('Zadzwoń')}`);
pytanie10('4.7').C[2] = mail10(`<div style="background:#111a23;padding:6px;display:inline-block">${logo10()}</div>${trescMaila10}${przycisk10('Zadzwoń')} <span style="padding:6px;border:1px solid #777;border-radius:5px">Zobacz cennik</span>`);
pytanie10('4.7').D[2] = mail10(`${trescMaila10}<hr><div style="background:#111a23;display:inline-block;padding:5px">${logo10()}</div><p>MAD-NET · 608 144 747<br>ul. Kamieniecka 19B/7, Trzebiatów</p>`);
pytanie10('4.7').pc.A = ['+ prosty do odczytania w programach pocztowych','+ treść podobna do obecnej','- bez graficznego wyróżnienia marki'];
pytanie10('4.7').pc.B = ['+ wyraźna identyfikacja wizualna','+ dobrze widoczna akcja','- wymaga testów w różnych programach pocztowych'];
pytanie10('4.7').uzasadnienie = 'Łączy prosty tekst z logo i dwoma czytelnymi odnośnikami. Ostateczny wygląd i treść wymagają decyzji Taty oraz testów poczty.';
pytanie10('T.7').A[2] = ekran10(karta10('Realizacja po potwierdzeniu','[miejscowość] · [zakres] · [rok]'));
pytanie10('T.7').C[2] = ekran10(karta10('Dane po potwierdzeniu','[liczba] · [opis]'));
pytanie10('2.5').rec = 'A';
pytanie10('2.5').uzasadnienie = 'Mapa i lista pozostają czytelne bez wyznaczania niepotwierdzonych obszarów. Ewentualne obszary można dodać po otrzymaniu danych.';
ANKIETA.fakty.lista.find(fakt => fakt.id === 'F12').ph = 'bez danych klientów: [miejscowość] · [zakres] · [rok], po potwierdzeniu';
ANKIETA.pytania.sort((pierwsze, drugie) => ['A','B','C','D'].indexOf(pierwsze.cz) - ['A','B','C','D'].indexOf(drugie.cz));
