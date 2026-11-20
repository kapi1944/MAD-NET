import {isAbsolute,relative,resolve,sep} from 'node:path';
import {mkdirSync,realpathSync,chmodSync} from 'node:fs';
import {poprawnyEmail} from './walidacja.mjs';

export function konfiguracjaZeSrodowiska(srodowisko=process.env){
 const liczba=(nazwa,domyslna)=>Number(srodowisko[nazwa]||domyslna);
 return {
  tryb:srodowisko.MADNET_TRYB||'disabled',host:srodowisko.MADNET_HOST||'127.0.0.1',port:liczba('MADNET_PORT',4180),
  publiczny:resolve(srodowisko.MADNET_PUBLICZNY||'dist'),magazyn:srodowisko.MADNET_MAGAZYN||'',sekret:srodowisko.MADNET_SEKRET||'',
  origin:srodowisko.MADNET_ORIGIN||'',smtpWlaczone:srodowisko.MADNET_WLACZ_SMTP==='true',proxyLokalne:srodowisko.MADNET_PROXY_LOKALNE==='true',
  potwierdzenia:srodowisko.MADNET_POTWIERDZENIA==='true',retencjaZatwierdzona:srodowisko.MADNET_RETENCJA_ZATWIERDZONA==='true',
  retencjaGodziny:liczba('MADNET_RETENCJA_GODZINY',0),limitIP:5,limitGlobalny:100,oknoLimitu:900000,limitKolejki:1000,
  smtp:{host:srodowisko.MADNET_SMTP_HOST||'',port:liczba('MADNET_SMTP_PORT',465),szyfrowanie:srodowisko.MADNET_SMTP_TLS||'tls',
   uzytkownik:srodowisko.MADNET_SMTP_USER||'',haslo:srodowisko.MADNET_SMTP_PASSWORD||'',
   nadawca:srodowisko.MADNET_MAIL_FROM||'',odbiorca:srodowisko.MADNET_MAIL_TO||'',odpowiedz:srodowisko.MADNET_MAIL_REPLY_TO||''}
 };
}
export function sprawdzKonfiguracje(konfiguracja){
 const blad=()=>{throw new Error('configuration_unavailable');};
 if(!['test','smtp'].includes(konfiguracja.tryb)||!konfiguracja.origin||!isAbsolute(konfiguracja.magazyn)||konfiguracja.sekret.length<32||
   !Number.isInteger(konfiguracja.port)||konfiguracja.port<0||konfiguracja.port>65535||(konfiguracja.proxyLokalne&&konfiguracja.host!=='127.0.0.1')||
   !Number.isInteger(konfiguracja.retencjaGodziny)||konfiguracja.retencjaGodziny<1||konfiguracja.retencjaGodziny>720)blad();
 let adres;try{adres=new URL(konfiguracja.origin);}catch{blad();}
 if(adres.origin!==konfiguracja.origin||adres.username||adres.password)blad();
 if(konfiguracja.tryb==='test'){
  if(konfiguracja.smtpWlaczone||konfiguracja.host!=='127.0.0.1'||adres.protocol!=='http:'||adres.hostname!=='127.0.0.1')blad();
 }else{
  const smtp=konfiguracja.smtp;
  if(!konfiguracja.smtpWlaczone||!konfiguracja.retencjaZatwierdzona||adres.protocol!=='https:'||!smtp.host||/[\s\x00-\x1F]/.test(smtp.host)||
   !['tls','starttls'].includes(smtp.szyfrowanie)||!Number.isInteger(smtp.port)||smtp.port<1||smtp.port>65535||!smtp.uzytkownik||!smtp.haslo||
   !poprawnyEmail(smtp.nadawca)||!poprawnyEmail(smtp.odbiorca)||(smtp.odpowiedz&&!poprawnyEmail(smtp.odpowiedz)))blad();
 }
 mkdirSync(konfiguracja.magazyn,{recursive:true,mode:0o700});
 const magazyn=realpathSync(konfiguracja.magazyn),publiczny=realpathSync(konfiguracja.publiczny);
 const odleglosc=relative(publiczny,magazyn);
 if(!odleglosc||(!odleglosc.startsWith('..'+sep)&&odleglosc!=='..'&&!isAbsolute(odleglosc)))blad();
 if(process.platform!=='win32')chmodSync(magazyn,0o700);
 konfiguracja.magazyn=magazyn;konfiguracja.publiczny=publiczny;
 return konfiguracja;
}
