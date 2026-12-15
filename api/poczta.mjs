import {poprawnyEmail} from './walidacja.mjs';
import {ocenZasieg} from './zasieg.mjs';

// U8: jedna nazwa i kolejność okresów, jak w RACK i w formularzu.
const OKRES={24:'24 miesiące',12:'12 miesięcy',none:'bez okresu umowy (cena do uzgodnienia)'};
const SPOSOB={phone:'telefon',sms:'SMS',email:'e-mail'};
const PORA={morning:'rano',afternoon:'po południu',evening:'wieczorem'};
// Starsze rekordy w kolejce (sprzed etapu 4) nie mają preferencji — traktujemy je jak brak wyboru.
function preferencje(dane){
 const sposoby=(dane.contactMethods||[]).map(sposob=>SPOSOB[sposob]).filter(Boolean);
 const pory=(dane.contactTimes||[]).map(pora=>PORA[pora]).filter(Boolean);
 return (sposoby.length?sposoby.join(', '):'bez preferencji')+(pory.length?` · pora: ${pory.join(', ')}`:'');
}
const zainteresowanie=dane=>dane.interest.map(wybor=>`${wybor.tech}: ${wybor.packages.join(', ')||'dowolny pakiet'}`);
function kwalifikacja(dane){
 try{return ocenZasieg(dane);}catch{return null;}
}
// Treść dla klienta: bez nazw technologii przy miejscowości (lista technologii jest tymczasowa, F11).
function wynikDlaKlienta(ocena,dane){
 if(ocena?.status==='w-zasiegu')return `${ocena.miejscowosc}: wstępnie w zasięgu, wymaga potwierdzenia.`;
 return dane.town?'Tę lokalizację musimy sprawdzić. Zweryfikujemy ją i odpowiemy.':'Lokalizację wskazaną na mapie musimy sprawdzić. Zweryfikujemy ją i odpowiemy.';
}
function wynikDlaFirmy(ocena){
 if(!ocena)return 'brak — lista zasięgu niedostępna, sprawdź adres ręcznie';
 const lista=`lista ${ocena.tymczasowe?'tymczasowa':'zatwierdzona'} ${ocena.wersja}`;
 if(ocena.status==='w-zasiegu')return `wstępnie w zasięgu, wymaga potwierdzenia — ${ocena.miejscowosc} (${ocena.technologie.join(', ')}; ${lista})`;
 return `do sprawdzenia — ${ocena.miejscowosc?`„${ocena.miejscowosc}” poza listą lub bez wybranej technologii`:'podano tylko punkt na mapie'} (${lista})`;
}
// 4.7 (runda 4, wybór Taty): mail do klienta jako list z małym logo u góry i dwoma przyciskami.
// Logo jako napis (bez obrazka): klienty poczty często blokują obrazy, a transport ma wyłączony dostęp do plików i URL.
const ucieczka=tekst=>String(tekst).replace(/[&<>"']/g,znak=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[znak]));
function listHTML({wstep,sekcje,przypis,adresCennika}){
 const akapit='margin:0 0 14px;font:15px/1.6 Arial,sans-serif;color:#1d232a';
 const przycisk=(href,tekst,glowny)=>`<a href="${ucieczka(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border-radius:8px;font:700 15px Arial,sans-serif;text-decoration:none;${glowny?'background:#e3002b;color:#ffffff':'border:2px solid #e3002b;color:#b8001f'}">${ucieczka(tekst)}</a>`;
 const tabela=wiersze=>`<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 18px;border-collapse:collapse">${wiersze.map(([etykieta,wartosc])=>
  `<tr><td style="padding:6px 12px 6px 0;font:13px Arial,sans-serif;color:#5b6570;vertical-align:top;white-space:nowrap">${ucieczka(etykieta)}</td><td style="padding:6px 0;font:600 14px Arial,sans-serif;color:#1d232a">${ucieczka(wartosc)}</td></tr>`).join('')}</table>`;
 const lista=({lista:punkty,numerowana})=>{const znacznik=numerowana?'ol':'ul';return `<${znacznik} style="margin:0 0 18px;padding-left:22px">${punkty.map(punkt=>`<li style="margin:0 0 8px;font:15px/1.6 Arial,sans-serif;color:#1d232a">${ucieczka(punkt)}</li>`).join('')}</${znacznik}>`;};
 return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>`+
  `<body style="margin:0;padding:24px 12px;background:#f1f3f5"><div style="max-width:560px;margin:0 auto;padding:28px 26px;background:#ffffff;border-radius:12px;border-top:4px solid #e3002b">`+
  `<p style="margin:0 0 22px;font:800 22px Arial,sans-serif;letter-spacing:.02em;color:#111820">MAD<span style="color:#e3002b">-</span>NET</p>`+
  wstep.map(linia=>`<p style="${akapit}">${ucieczka(linia)}</p>`).join('')+
  sekcje.map(([tytul,tresc])=>`<p style="margin:20px 0 8px;font:700 12px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5b6570">${ucieczka(tytul)}</p>`+
   (Array.isArray(tresc)?tabela(tresc):tresc&&tresc.lista?lista(tresc):`<p style="${akapit}">${ucieczka(tresc)}</p>`)).join('')+
  `<p style="${akapit}">${ucieczka(przypis)}</p>`+
  `<div style="margin:22px 0 6px">${przycisk('tel:+48608144747','Zadzwoń 608 144 747',true)}${przycisk(adresCennika,'Zobacz cennik',false)}</div>`+
  `<p style="margin:18px 0 0;font:13px/1.6 Arial,sans-serif;color:#5b6570">MAD-NET · ul. Kamieniecka 19B/7, 72-320 Trzebiatów<br>tel. <a href="tel:+48608144747" style="color:#b8001f">608 144 747</a> · <a href="mailto:biuro@mad-net.pl" style="color:#b8001f">biuro@mad-net.pl</a></p>`+
  `</div></body></html>`;
}
export function przygotujWiadomosc(zadanie,konfiguracja){
 const {dane,id,rodzaj}=zadanie,smtp=konfiguracja.smtp;
 const nadawca=konfiguracja.tryb==='test'?'nadawca@example.invalid':smtp.nadawca;
 const odbiorca=konfiguracja.tryb==='test'?'biuro@example.invalid':smtp.odbiorca;
 const podstawa={from:{name:'MAD-NET',address:nadawca},date:new Date(zadanie.utworzono),messageId:`<${id}.${rodzaj}@${nadawca.split('@')[1]}>`,disableFileAccess:true,disableUrlAccess:true,encoding:'utf-8'};
 const ocena=kwalifikacja(dane);
 const adres=[dane.street,dane.town].filter(Boolean).join(', ')||'nie podano';
 if(rodzaj==='klient'){
  // Podsumowanie (4.3) bez imienia i wolnego komentarza: potwierdzenie trafia na adres podany
  // w formularzu, więc nie powtarzamy dowolnego tekstu wpisanego przez nadawcę.
  const wstep=['Dzień dobry,',`dziękujemy za zainteresowanie internetem MAD-NET. Przyjęliśmy Twoje zapytanie o dostępność (numer ${id}).`];
  const podsumowanie=[...dane.interest.map(wybor=>[wybor.tech,wybor.packages.join(', ')||'dowolny pakiet']),['Okres umowy',OKRES[dane.term]],['Adres',adres],
   ['Punkt na mapie',dane.position?'wskazany':'nie wskazano'],['Telefon',dane.phone||'nie podano'],['E-mail',dane.email],['Preferowany kontakt',preferencje(dane)]];
  const ocenaKlienta=wynikDlaKlienta(ocena,dane);
  // 4.8 (runda 5): pełne podsumowanie + „Co dalej” w 3 krokach + „Jak przygotować się do rozmowy”.
  // F8: czas odpowiedzi potwierdzony przez właściciela (runda 4). Porady nie podają faktów o firmie.
  const coDalej=['Sprawdzimy, które łącze możemy doprowadzić pod podany adres.','Odpowiemy w ciągu 2 dni roboczych, w wybrany przez Ciebie sposób.','Jeśli podłączenie jest możliwe, ustalimy z Tobą termin wizyty.'];
  const przygotowanie=['Pomyśl, gdzie ma stać router i w których pomieszczeniach internet jest najbardziej potrzebny.','Policz urządzenia, które będą korzystać z internetu: telefony, komputery, telewizory.','Jeśli masz internet u innego dostawcy, sprawdź, kiedy kończy się umowa.','W budynku wynajmowanym lub wielorodzinnym zapytaj właściciela albo zarządcę o zgodę na montaż.'];
  const przypis='Ta wiadomość potwierdza przyjęcie zapytania, nie zawarcie umowy.';
  const adresCennika=`${konfiguracja.origin||'https://www.mad-net.pl'}/cennik.html#cennik`;
  return {...podstawa,to:{address:dane.email},replyTo:{address:smtp.odpowiedz||odbiorca},subject:`MAD-NET — przyjęcie zapytania ${id}`,
   text:[wstep[0],'',wstep[1],'',
    'PODSUMOWANIE',...podsumowanie.map(([etykieta,wartosc])=>`${etykieta}: ${wartosc}`),'',
    'WSTĘPNA OCENA',ocenaKlienta,'',
    'CO DALEJ',...coDalej.map((krok,i)=>`${i+1}. ${krok}`),'',
    'JAK PRZYGOTOWAĆ SIĘ DO ROZMOWY',...przygotowanie.map(porada=>`- ${porada}`),'',przypis,'',
    'Zadzwoń: 608 144 747',`Zobacz cennik: ${adresCennika}`,'',
    'MAD-NET','tel. 608 144 747 · biuro@mad-net.pl'].join('\n'),
   html:listHTML({wstep,sekcje:[['Podsumowanie',podsumowanie],['Wstępna ocena',ocenaKlienta],['Co dalej',{lista:coDalej,numerowana:true}],['Jak przygotować się do rozmowy',{lista:przygotowanie}]],przypis,adresCennika})};
 }
 const punkt=dane.position?`${dane.position.lat}, ${dane.position.lng} (${dane.mapSource})\nhttps://www.openstreetmap.org/?mlat=${dane.position.lat}&mlon=${dane.position.lng}`:'nie wskazano';
 return {...podstawa,to:{address:odbiorca},...(poprawnyEmail(dane.email)?{replyTo:{address:dane.email}}:smtp.odpowiedz?{replyTo:{address:smtp.odpowiedz}}:{}),
  subject:`MAD-NET — zapytanie o dostępność ${id}`,
  text:[`ZAPYTANIE O DOSTĘPNOŚĆ — ${id}`,`Przyjęto (UTC): ${new Date(zadanie.utworzono).toISOString()}`,'',
   'KONTAKT',`Imię: ${dane.name||'nie podano'}`,`Telefon: ${dane.phone||'nie podano'}`,`E-mail: ${dane.email||'nie podano'}`,`Preferowany kontakt: ${preferencje(dane)}`,'',
   'MIEJSCE INSTALACJI',`Miejscowość: ${dane.town||'nie podano'}`,`Adres: ${dane.street||'nie podano'}`,`Punkt: ${punkt}`,`Wstępna kwalifikacja: ${wynikDlaFirmy(ocena)}`,'',
   'ZAINTERESOWANIE',...zainteresowanie(dane),`Okres umowy: ${OKRES[dane.term]}`,'',
   'WIADOMOŚĆ KLIENTA',dane.comment||'brak','', 'Prośba o kontakt: potwierdzona w formularzu. Cena i dostępność wymagają weryfikacji.'].join('\n')};
}
export async function utworzTransportSMTP(konfiguracja,fabrykaTransportu){
 if(konfiguracja.tryb!=='smtp'||!konfiguracja.smtpWlaczone)throw new Error('smtp_disabled');
 if(!fabrykaTransportu){const {default:poczta}=await import('nodemailer');fabrykaTransportu=opcje=>poczta.createTransport(opcje);}
 const smtp=konfiguracja.smtp;
 const transport=fabrykaTransportu({host:smtp.host,port:smtp.port,secure:smtp.szyfrowanie==='tls',requireTLS:true,
  auth:{user:smtp.uzytkownik,pass:smtp.haslo},tls:{rejectUnauthorized:true,minVersion:'TLSv1.2'},
  connectionTimeout:10000,greetingTimeout:10000,socketTimeout:10000,dnsTimeout:10000,
  logger:false,debug:false,transactionLog:false,disableFileAccess:true,disableUrlAccess:true});
 return {async wyslij(wiadomosc){
  const wynik=await transport.sendMail({...wiadomosc,signal:AbortSignal.timeout(30000)});
  if(!wynik.accepted?.length||wynik.rejected?.length)throw new Error('transport_not_accepted');
 }};
}
export async function obsluzKolejke(magazyn,transport,konfiguracja,log=()=>{}){
 const zadanie=magazyn.pobierzZadanie();if(!zadanie)return false;
 try{
  await transport.wyslij(przygotujWiadomosc(zadanie,konfiguracja));
  magazyn.zakoncz(zadanie.id,zadanie.rodzaj,'smtp_accepted');
  log({zdarzenie:'transport_accepted',id:zadanie.id,rodzaj:zadanie.rodzaj});
 }catch(blad){
  // Wynik SMTP może być nieznany po zerwaniu połączenia. Bez automatycznej ponownej wysyłki.
  const stan=Number.isInteger(blad?.responseCode)&&blad.responseCode>=400&&blad.responseCode<=599?'failed':'uncertain';
  magazyn.zakoncz(zadanie.id,zadanie.rodzaj,stan);
  log({zdarzenie:stan==='failed'?'transport_failed':'transport_uncertain',id:zadanie.id,rodzaj:zadanie.rodzaj});
 }
 return true;
}
