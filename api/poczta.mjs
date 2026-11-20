import {poprawnyEmail} from './walidacja.mjs';

export function przygotujWiadomosc(zadanie,konfiguracja){
 const {dane,id,rodzaj}=zadanie,smtp=konfiguracja.smtp;
 const nadawca=konfiguracja.tryb==='test'?'nadawca@example.invalid':smtp.nadawca;
 const odbiorca=konfiguracja.tryb==='test'?'biuro@example.invalid':smtp.odbiorca;
 const podstawa={from:{name:'MAD-NET',address:nadawca},date:new Date(zadanie.utworzono),messageId:`<${id}.${rodzaj}@${nadawca.split('@')[1]}>`,disableFileAccess:true,disableUrlAccess:true,encoding:'utf-8'};
 if(rodzaj==='klient')return {...podstawa,to:{address:dane.email},replyTo:{address:smtp.odpowiedz||odbiorca},subject:`MAD-NET — przyjęcie zapytania ${id}`,text:`Przyjęliśmy Twoje zapytanie o dostępność.\nNumer zgłoszenia: ${id}.\nSprawdzimy możliwość podłączenia i skontaktujemy się z Tobą.\nTo potwierdzenie przyjęcia zapytania, nie zawarcia umowy ani wykonania usługi.\nMAD-NET`};
 const okres={24:'24 miesiące',12:'12 miesięcy',none:'Bezterminowo — do uzgodnienia'};
 const punkt=dane.position?`${dane.position.lat}, ${dane.position.lng} (${dane.mapSource})\nhttps://www.openstreetmap.org/?mlat=${dane.position.lat}&mlon=${dane.position.lng}`:'nie wskazano';
 return {...podstawa,to:{address:odbiorca},...(poprawnyEmail(dane.email)?{replyTo:{address:dane.email}}:smtp.odpowiedz?{replyTo:{address:smtp.odpowiedz}}:{}),
  subject:`MAD-NET — zapytanie o dostępność ${id}`,
  text:[`ZAPYTANIE O DOSTĘPNOŚĆ — ${id}`,`Przyjęto (UTC): ${new Date(zadanie.utworzono).toISOString()}`,'',
   'KONTAKT',`Imię: ${dane.name||'nie podano'}`,`Telefon: ${dane.phone||'nie podano'}`,`E-mail: ${dane.email||'nie podano'}`,'',
   'MIEJSCE INSTALACJI',`Miejscowość: ${dane.town||'nie podano'}`,`Adres: ${dane.street||'nie podano'}`,`Punkt: ${punkt}`,'',
   'ZAINTERESOWANIE',...dane.interest.map(wybor=>`${wybor.tech}: ${wybor.packages.join(', ')||'dowolny pakiet'}`),`Preferowany okres: ${okres[dane.term]}`,'',
   'WIADOMOŚĆ KLIENTA',dane.comment||'brak','', 'Prośba o kontakt: potwierdzona (treść formularza 09A). Cena i dostępność wymagają weryfikacji.'].join('\n')};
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
