import {zwaliduj,odczytajKatalog} from './walidacja.mjs';
import {isIP} from 'node:net';

function odpowiedz(wyjscie,status,tresc,naglowki={}){
 if(wyjscie.destroyed)return;
 wyjscie.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",...naglowki});
 wyjscie.end(JSON.stringify(tresc));
}
async function odczytajBody(wejscie){
 const bufor=[];let rozmiar=0;
 for await(const czesc of wejscie){rozmiar+=czesc.length;if(rozmiar>16384)throw new Error('body_too_large');bufor.push(czesc);}
 return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(bufor));
}
export function utworzAPI(konfiguracja,magazyn,log=()=>{}){
 const katalog=odczytajKatalog();
 return async function obsluzZapytanie(wejscie,wyjscie){
  if(wejscie.url?.split('?')[0]!=='/api/zapytanie.php'){odpowiedz(wyjscie,404,{ok:false,code:'not_found'});return;}
  if(wejscie.method!=='POST'){odpowiedz(wyjscie,405,{ok:false,code:'method_not_allowed'},{Allow:'POST'});return;}
  if(!konfiguracja||!magazyn){odpowiedz(wyjscie,503,{ok:false,code:'not_configured'});return;}
  try{
   // Nagłówek od proxy jest zaufany wyłącznie po jawnym włączeniu i połączeniu lokalnym.
   let ip=wejscie.socket.remoteAddress||'unknown';
   if(konfiguracja.proxyLokalne){
    const rzeczywisty=wejscie.headers['x-real-ip'];
    if(!['127.0.0.1','::ffff:127.0.0.1'].includes(ip)||typeof rzeczywisty!=='string'||!isIP(rzeczywisty))throw new Error('proxy_configuration');
    ip=rzeczywisty;
   }
   const odrzuc=(status,kod)=>{
    const przerwa=magazyn.ogranicz(ip);
    odpowiedz(wyjscie,przerwa?429:status,{ok:false,code:przerwa?'rate_limit':kod},przerwa?{'Retry-After':String(przerwa)}:{});
   };
   if(wejscie.headers.origin!==konfiguracja.origin||wejscie.headers['sec-fetch-site']==='cross-site'){
    odrzuc(403,'origin_not_allowed');return;
   }
   if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(wejscie.headers['content-type']||'')){
    odrzuc(415,'unsupported_media_type');return;
   }
   if(Number(wejscie.headers['content-length'])>16384){odrzuc(413,'body_too_large');return;}
   const klucz=wejscie.headers['idempotency-key'];
   if(typeof klucz!=='string'||!/^\b[a-f0-9]{32}\b$/.test(klucz)){odrzuc(400,'invalid_idempotency_key');return;}
   let dane,walidacja;
   try{dane=JSON.parse(await odczytajBody(wejscie));walidacja=zwaliduj(dane,katalog);}catch(blad){
    const przerwa=magazyn.ogranicz(ip);
    odpowiedz(wyjscie,przerwa?429:blad.message==='body_too_large'?413:400,{ok:false,code:przerwa?'rate_limit':blad.message==='body_too_large'?'body_too_large':'invalid_json'},przerwa?{'Retry-After':String(przerwa)}:{});return;
   }
   if(walidacja.dane){const poprzednie=magazyn.poprzednie(klucz,walidacja.dane);if(poprzednie){odpowiedz(wyjscie,poprzednie.status,poprzednie.tresc);return;}}
   const przerwa=magazyn.ogranicz(ip);
   if(przerwa){odpowiedz(wyjscie,429,{ok:false,code:'rate_limit'},{'Retry-After':String(przerwa)});return;}
   if(!walidacja.dane){odpowiedz(wyjscie,400,{ok:false,code:walidacja.kod,errors:walidacja.bledy});return;}
   const wynik=magazyn.przyjmij(klucz,walidacja.dane);
   odpowiedz(wyjscie,wynik.status,wynik.tresc);
   if(wynik.status===202)log({zdarzenie:'request_accepted',id:wynik.tresc.requestId});
  }catch{
   log({zdarzenie:'storage_unavailable'});
   odpowiedz(wyjscie,503,{ok:false,code:'temporarily_unavailable'});
  }
 };
}
