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
  return {...podstawa,to:{address:dane.email},replyTo:{address:smtp.odpowiedz||odbiorca},subject:`MAD-NET — przyjęcie zapytania ${id}`,
   text:['Dzień dobry,','',`dziękujemy za zainteresowanie internetem MAD-NET. Przyjęliśmy Twoje zapytanie o dostępność (numer ${id}).`,'',
    'PODSUMOWANIE',...zainteresowanie(dane),`Okres umowy: ${OKRES[dane.term]}`,`Adres: ${adres}`,`Punkt na mapie: ${dane.position?'wskazany':'nie wskazano'}`,
    `Telefon: ${dane.phone||'nie podano'}`,`E-mail: ${dane.email}`,`Preferowany kontakt: ${preferencje(dane)}`,'',
    'WSTĘPNA OCENA',wynikDlaKlienta(ocena,dane),'',
    'Skontaktujemy się z Tobą w najbliższym czasie. Ta wiadomość potwierdza przyjęcie zapytania, nie zawarcie umowy.','',
    'MAD-NET','tel. 608 144 747 · biuro@mad-net.pl'].join('\n')};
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
