import {DatabaseSync} from 'node:sqlite';
import {createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {chmodSync,existsSync,realpathSync} from 'node:fs';
import {dirname,isAbsolute,relative,sep} from 'node:path';

export class MagazynZapytan{
 constructor(konfiguracja){
  this.konfiguracja=konfiguracja;
  const plik=join(konfiguracja.magazyn,'zapytania.sqlite');
  this.baza=new DatabaseSync(plik);
  if(process.platform!=='win32')chmodSync(plik,0o600);
  this.baza.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;
   CREATE TABLE IF NOT EXISTS zapytania (
    id TEXT PRIMARY KEY, klucz TEXT NOT NULL UNIQUE, skrot TEXT NOT NULL, dane TEXT,
    utworzono INTEGER NOT NULL, wygasa INTEGER NOT NULL, deduplikacja_do INTEGER NOT NULL,
    stan TEXT NOT NULL, potwierdzenie TEXT NOT NULL, zmieniono INTEGER NOT NULL, odpowiedz TEXT NOT NULL, zgoda_wersja TEXT NOT NULL DEFAULT '09A');
   CREATE TABLE IF NOT EXISTS limity (klucz TEXT PRIMARY KEY, liczba INTEGER NOT NULL, wygasa INTEGER NOT NULL);`);
 }
 skrot(tekst){return createHmac('sha256',this.konfiguracja.sekret).update(tekst).digest('hex');}
 transakcja(czynnosc){
  this.baza.exec('BEGIN IMMEDIATE');
  try{const wynik=czynnosc();this.baza.exec('COMMIT');return wynik;}catch(blad){this.baza.exec('ROLLBACK');throw blad;}
 }
 poprzednie(klucz,dane){
  const rekord=this.baza.prepare('SELECT skrot, odpowiedz FROM zapytania WHERE klucz=? AND deduplikacja_do>?').get(this.skrot(klucz),Date.now());
  if(!rekord)return null;
  return rekord.skrot===this.skrot(JSON.stringify(dane))?{status:200,tresc:JSON.parse(rekord.odpowiedz)}:{status:409,tresc:{ok:false,code:'idempotency_conflict'}};
 }
 ogranicz(ip){
  return this.transakcja(()=>{
   const teraz=Date.now(),okno=this.konfiguracja.oknoLimitu,koniec=(Math.floor(teraz/okno)+1)*okno;
   this.baza.prepare('DELETE FROM limity WHERE wygasa<=?').run(teraz);
   const kluczIP=this.skrot(`ip:${ip}:${koniec}`),przerwa=Math.max(1,Math.ceil((koniec-teraz)/1000));
   const licznik=klucz=>this.baza.prepare('SELECT liczba FROM limity WHERE klucz=?').get(klucz)?.liczba||0;
   // Próba ponad limit IP nie zużywa limitu globalnego: jeden adres nie zablokuje formularza innym.
   // Limit globalny ogranicza też liczbę przechowywanych pseudonimów IP.
   if(licznik(kluczIP)>=this.konfiguracja.limitIP||licznik('globalny')>=this.konfiguracja.limitGlobalny)return przerwa;
   for(const klucz of [kluczIP,'globalny'])this.baza.prepare('INSERT INTO limity VALUES (?,1,?) ON CONFLICT(klucz) DO UPDATE SET liczba=min(liczba+1,1000000)').run(klucz,koniec);
   return 0;
  });
 }
 przyjmij(klucz,dane){
  return this.transakcja(()=>{
   const poprzednie=this.poprzednie(klucz,dane);if(poprzednie)return poprzednie;
   const teraz=Date.now();
   this.baza.prepare('DELETE FROM zapytania WHERE deduplikacja_do<=? AND dane IS NULL').run(teraz);
   if(this.baza.prepare('SELECT count(*) AS liczba FROM zapytania WHERE dane IS NOT NULL').get().liczba>=this.konfiguracja.limitKolejki)return {status:503,tresc:{ok:false,code:'queue_full'}};
   // Nie zastępujemy nieobsłużonego zgłoszenia po upływie okna idempotencji.
   if(this.baza.prepare('SELECT id FROM zapytania WHERE klucz=?').get(this.skrot(klucz)))return {status:409,tresc:{ok:false,code:'idempotency_expired'}};
   const id='MN_'+randomBytes(16).toString('hex');
   const potwierdzenie=!dane.email?'not_requested':this.konfiguracja.potwierdzenia?'pending':'disabled';
   const odpowiedz={ok:true,status:'accepted',requestId:id,confirmationStatus:potwierdzenie==='pending'?'queued':potwierdzenie};
   this.baza.prepare('INSERT INTO zapytania (id,klucz,skrot,dane,utworzono,wygasa,deduplikacja_do,stan,potwierdzenie,zmieniono,odpowiedz) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(id,this.skrot(klucz),this.skrot(JSON.stringify(dane)),JSON.stringify(dane),teraz,teraz+this.konfiguracja.retencjaGodziny*3600000,teraz+86400000,'pending',potwierdzenie,teraz,JSON.stringify(odpowiedz));
   return {status:202,tresc:odpowiedz};
  });
 }
 pobierzZadanie(){
  return this.transakcja(()=>{
   const teraz=Date.now();
   for(const pole of ['stan','potwierdzenie'])this.baza.prepare(`UPDATE zapytania SET ${pole}='uncertain' WHERE ${pole}='sending' AND zmieniono<?`).run(teraz-120000);
   const rekord=this.baza.prepare("SELECT * FROM zapytania WHERE dane IS NOT NULL AND wygasa>? AND (stan='pending' OR (stan='smtp_accepted' AND potwierdzenie='pending')) ORDER BY utworzono LIMIT 1").get(teraz);
   if(!rekord)return null;
   const rodzaj=rekord.stan==='pending'?'firma':'klient',pole=rodzaj==='firma'?'stan':'potwierdzenie';
   this.baza.prepare(`UPDATE zapytania SET ${pole}='sending',zmieniono=? WHERE id=?`).run(teraz,rekord.id);
   return {...rekord,rodzaj,dane:JSON.parse(rekord.dane)};
  });
 }
 zakoncz(id,rodzaj,stan){
  const pole=rodzaj==='firma'?'stan':'potwierdzenie';
  this.baza.prepare(`UPDATE zapytania SET ${pole}=?,zmieniono=? WHERE id=? AND ${pole}='sending'`).run(stan,Date.now(),id);
  // Po obsłudze nie utrzymujemy treści, tylko czasowy rejestr deduplikacji.
  this.baza.prepare("UPDATE zapytania SET dane=NULL WHERE id=? AND stan='smtp_accepted' AND potwierdzenie IN ('disabled','not_requested','smtp_accepted')").run(id);
 }
 ponow(id){
  return this.transakcja(()=>{
   const rekord=this.baza.prepare('SELECT * FROM zapytania WHERE id=? AND dane IS NOT NULL AND wygasa>?').get(id,Date.now());
   if(!rekord)return false;
   const pole=['failed','uncertain'].includes(rekord.stan)?'stan':rekord.stan==='smtp_accepted'&&['failed','uncertain'].includes(rekord.potwierdzenie)?'potwierdzenie':null;
   if(!pole)return false;
   this.baza.prepare(`UPDATE zapytania SET ${pole}='pending',zmieniono=? WHERE id=?`).run(Date.now(),id);return true;
  });
 }
 porzadkuj(){
  const teraz=Date.now();
  const nieobsluzone=this.baza.prepare("SELECT count(*) AS liczba FROM zapytania WHERE dane IS NOT NULL AND wygasa<=? AND (stan!='smtp_accepted' OR potwierdzenie IN ('pending','sending','uncertain','failed'))").get(teraz).liczba;
  this.baza.prepare('UPDATE zapytania SET dane=NULL WHERE wygasa<=?').run(teraz);
  this.baza.prepare('DELETE FROM zapytania WHERE dane IS NULL AND deduplikacja_do<=?').run(teraz);
  this.baza.prepare('DELETE FROM limity WHERE wygasa<=?').run(teraz);
  this.baza.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  return nieobsluzone;
 }
 // Wiek (minuty) najstarszego zgłoszenia, które wciąż czeka na wysyłkę lub decyzję operatora — do alarmu.
 najstarszeOczekujace(){
  const rekord=this.baza.prepare("SELECT min(utworzono) AS od FROM zapytania WHERE dane IS NOT NULL AND (stan!='smtp_accepted' OR potwierdzenie IN ('pending','sending','uncertain','failed'))").get();
  return rekord?.od?Math.floor((Date.now()-rekord.od)/60000):null;
 }
 // Spójna kopia działającej bazy (VACUUM INTO, bezpieczne przy WAL). Cel: nowy plik poza katalogiem publicznym.
 kopia(cel){
  if(typeof cel!=='string'||!isAbsolute(cel)||!cel.endsWith('.sqlite')||existsSync(cel))throw new Error('backup_target_invalid');
  const katalog=realpathSync(dirname(cel)),odleglosc=relative(this.konfiguracja.publiczny,katalog);
  if(!odleglosc||(!odleglosc.startsWith('..'+sep)&&odleglosc!=='..'&&!isAbsolute(odleglosc)))throw new Error('backup_target_invalid');
  this.baza.prepare('VACUUM INTO ?').run(cel);
  if(process.platform!=='win32')chmodSync(cel,0o600);
 }
 statystyki(){return this.baza.prepare('SELECT stan,potwierdzenie,count(*) AS liczba FROM zapytania GROUP BY stan,potwierdzenie').all();}
 zamknij(){this.baza.close();}
}
