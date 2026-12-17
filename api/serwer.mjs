import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {utworzAPI} from './aplikacja.mjs';
import {MagazynZapytan} from './magazyn.mjs';
import {konfiguracjaZeSrodowiska,sprawdzKonfiguracje} from './konfiguracja.mjs';
import {obsluzKolejke,utworzTransportSMTP} from './poczta.mjs';

export function utworzSerwer(konfiguracja,magazyn,log=()=>{}){
 const api=utworzAPI(konfiguracja,magazyn,log);
 const typy={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
 const serwer=createServer(async(wejscie,wyjscie)=>{
  if(wejscie.url?.split('?')[0]==='/api/zapytanie.php'||konfiguracja.tryb!=='test')return api(wejscie,wyjscie);
  if(!['GET','HEAD'].includes(wejscie.method)){wyjscie.writeHead(405,{Allow:'GET, HEAD'});wyjscie.end();return;}
  try{
   const sciezka=decodeURIComponent(wejscie.url.split('?')[0]);
   const plik=resolve(konfiguracja.publiczny,'.'+(sciezka==='/'?'/index.html':sciezka));
   if(!plik.startsWith(konfiguracja.publiczny+sep)||sciezka.includes('\\')||sciezka.split('/').some(czesc=>czesc.startsWith('.'))||!typy[extname(plik)])throw new Error();
   if(!(await stat(plik)).isFile())throw new Error();
   const dane=await readFile(plik);
   wyjscie.writeHead(200,{'Content-Type':typy[extname(plik)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});wyjscie.end(wejscie.method==='HEAD'?undefined:dane);
  }catch{wyjscie.writeHead(404);wyjscie.end();}
 });
 serwer.requestTimeout=10000;serwer.headersTimeout=10000;serwer.timeout=10000;serwer.maxHeadersCount=40;
 return serwer;
}
async function uruchom(){
 const log=zdarzenie=>console.log(JSON.stringify(zdarzenie));
 let magazyn,pozostawOtwarty=false;
 try{
  const konfiguracja=sprawdzKonfiguracje(konfiguracjaZeSrodowiska());
  // Sprawdza dostępność biblioteki i ustawienia, bez łączenia z serwerem SMTP.
  if(konfiguracja.tryb==='smtp')await utworzTransportSMTP(konfiguracja);
  magazyn=new MagazynZapytan(konfiguracja);
  const porzadkuj=()=>{const liczba=magazyn.porzadkuj();if(liczba)log({zdarzenie:'expired_unhandled_requests',liczba});};
  const polecenie=process.argv[2]||'serve';
  if(polecenie==='status'){console.log(JSON.stringify({grupy:magazyn.statystyki(),najstarszeOczekujaceMinuty:magazyn.najstarszeOczekujace()}));return;}
  if(polecenie==='kopia'){magazyn.kopia(process.argv[3]);log({zdarzenie:'backup_completed'});return;}
  if(polecenie==='cleanup'){porzadkuj();log({zdarzenie:'cleanup_completed'});return;}
  if(polecenie==='retry'){
   if(!process.argv.includes('--akceptuje-ryzyko-duplikatu')||!/^MN_[a-f0-9]{32}$/.test(process.argv[3]||''))throw new Error();
   if(!magazyn.ponow(process.argv[3]))throw new Error();log({zdarzenie:'retry_queued',id:process.argv[3]});return;
  }
  if(polecenie==='worker'){
   if(konfiguracja.tryb==='test')throw new Error('use_controlled_test_runner');
   const transport=await utworzTransportSMTP(konfiguracja);
   while(await obsluzKolejke(magazyn,transport,konfiguracja,log)){}
   porzadkuj();
   if(magazyn.statystyki().some(grupa=>['uncertain','failed','sending','pending'].includes(grupa.stan)||['uncertain','failed','sending','pending'].includes(grupa.potwierdzenie))){log({zdarzenie:'queue_requires_attention',najstarszeMinuty:magazyn.najstarszeOczekujace()});process.exitCode=2;}
   return;
  }
  if(polecenie!=='serve')throw new Error();
  porzadkuj();
  const serwer=utworzSerwer(konfiguracja,magazyn,log);
  const zegar=setInterval(()=>{try{porzadkuj();}catch{log({zdarzenie:'cleanup_failed'});}},60000);zegar.unref();
  serwer.once('error',()=>{clearInterval(zegar);log({zdarzenie:'api_listen_failed'});magazyn.zamknij();process.exitCode=1;});
  serwer.listen(konfiguracja.port,konfiguracja.host,()=>log({zdarzenie:'api_listening',tryb:konfiguracja.tryb,port:serwer.address().port}));
  for(const sygnal of ['SIGINT','SIGTERM'])process.on(sygnal,()=>{clearInterval(zegar);serwer.close(()=>{magazyn.zamknij();process.exit(0);});});
  pozostawOtwarty=true;
 }catch{console.error(JSON.stringify({zdarzenie:'configuration_or_storage_unavailable'}));process.exitCode=1;}
 finally{if(!pozostawOtwarty)magazyn?.zamknij();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await uruchom();
