import {readFileSync} from 'node:fs';

// Katalog odczytujemy z istniejącego źródła prawdy; cen API nie przyjmuje.
export function odczytajKatalog(){
 const zrodlo=readFileSync(new URL('../assets/js/cennik.js',import.meta.url),'utf8');
 const blok=zrodlo.match(/const PLAN_DATA = Object\.freeze\(\{([\s\S]*?)\n\}\);/)?.[1];
 if(!blok)throw new Error('catalog_unavailable');
 const katalog={};
 for(const [,technologia,pakiety] of blok.matchAll(/\b(AIR|LAN|FIBER):\[([\s\S]*?)\]/g)){
  katalog[technologia]=[...pakiety.matchAll(/\bid:'([^']+)'/g)].map(wynik=>wynik[1]);
 }
 if(Object.keys(katalog).length!==3||katalog.AIR?.length!==5||katalog.LAN?.length!==5||katalog.FIBER?.length!==3)throw new Error('catalog_unavailable');
 return katalog;
}
export function poprawnyEmail(wartosc){
 return typeof wartosc==='string'&&wartosc.length<=150&&/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*$/.test(wartosc)&&!wartosc.includes('..');
}
const obiekt=wartosc=>wartosc!==null&&typeof wartosc==='object'&&!Array.isArray(wartosc);
const tylkoPola=(wartosc,pola,opcjonalne=[])=>obiekt(wartosc)&&pola.every(pole=>Object.hasOwn(wartosc,pole))&&Object.keys(wartosc).every(pole=>pola.includes(pole)||opcjonalne.includes(pole));
// 4.3 / 4.6: preferowany kontakt (wielokrotny wybór) i opcjonalna pora. Kolejność kanoniczna.
export const SPOSOBY_KONTAKTU=Object.freeze(['phone','sms','email']);
export const PORY_KONTAKTU=Object.freeze(['morning','afternoon','evening']);
// Pola opcjonalne: starszy formularz (bez preferencji) nadal jest przyjmowany; brak = pusta lista.
function zwalidujListe(wartosc,dozwolone){
 if(wartosc===undefined)return [];
 if(!Array.isArray(wartosc)||wartosc.length>dozwolone.length||wartosc.some(element=>typeof element!=='string'||!dozwolone.includes(element))||new Set(wartosc).size!==wartosc.length)return null;
 return dozwolone.filter(element=>wartosc.includes(element));
}
export function zwaliduj(dane,katalog=odczytajKatalog()){
 const bledy={};
 const limity={name:100,town:90,street:130,phone:25,email:150,comment:600,website:200};
 const pola=[...Object.keys(limity),'term','interest','position','mapSource','consent'];
 if(!tylkoPola(dane,pola,['contactMethods','contactTimes']))return {bledy:{},kod:'invalid_structure'};
 const sposoby=zwalidujListe(dane.contactMethods,SPOSOBY_KONTAKTU),pory=zwalidujListe(dane.contactTimes,PORY_KONTAKTU);
 if(!sposoby||!pory)return {bledy:{},kod:'invalid_contact_preferences'};
 const wynik={};
 for(const [pole,limit] of Object.entries(limity)){
  if(typeof dane[pole]!=='string')return {bledy:{},kod:'invalid_type'};
  const wartosc=dane[pole].trim();
  if(wartosc.length>limit||/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(wartosc)||
    (pole==='comment'?/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/:/[\x00-\x1F\x7F-\x9F]/).test(dane[pole])){
   if(pole==='website')return {bledy:{},kod:'invalid_honeypot'};
   bledy[pole]=`Sprawdź znaki i długość pola (maksymalnie ${limit}).`;
  }
  wynik[pole]=wartosc;
 }
 if(dane.website!=='')return {bledy:{},kod:'invalid_honeypot'};
 if(!['24','12','none'].includes(dane.term))return {bledy:{},kod:'invalid_term'};
 if(!Array.isArray(dane.interest)||dane.interest.length<1||dane.interest.length>3){bledy.interest='Wybierz przynajmniej jedną technologię.';}
 else{
  const technologie=new Set();
  for(const wybor of dane.interest){
   if(!tylkoPola(wybor,['tech','packages'])||typeof wybor.tech!=='string'||!Object.hasOwn(katalog,wybor.tech)||technologie.has(wybor.tech)||!Array.isArray(wybor.packages)||wybor.packages.length>5||
     wybor.packages.some(id=>typeof id!=='string'||!katalog[wybor.tech].includes(id))||new Set(wybor.packages).size!==wybor.packages.length){bledy.interest='Sprawdź wybrane technologie i pakiety.';break;}
   technologie.add(wybor.tech);
  }
 }
 if(dane.position!==null&&(!tylkoPola(dane.position,['lat','lng'])||!Number.isFinite(dane.position.lat)||!Number.isFinite(dane.position.lng)||Math.abs(dane.position.lat)>90||Math.abs(dane.position.lng)>180))return {bledy:{},kod:'invalid_position'};
 if(!['none','geocode','manual'].includes(dane.mapSource)||(dane.position===null)!==(dane.mapSource==='none'))return {bledy:{},kod:'invalid_map_source'};
 if(dane.position===null){
  if(wynik.town.length<2)bledy.town='Podaj miejscowość albo wskaż punkt na mapie.';
  if(!/\d/.test(wynik.street))bledy.street='Podaj ulicę i numer albo sam numer budynku.';
 }
 if(!wynik.phone&&!wynik.email){bledy.phone='Podaj telefon lub e-mail.';bledy.email='Podaj e-mail lub telefon.';}
 else{
  if(!wynik.phone&&sposoby.some(sposob=>sposob==='phone'||sposob==='sms'))bledy.phone='Podaj telefon, żebyśmy mogli zadzwonić lub wysłać SMS.';
  if(!wynik.email&&sposoby.includes('email'))bledy.email='Podaj e-mail, żebyśmy mogli odpisać.';
 }
 if(wynik.phone&&(!/^\+?[\d\s().-]+$/.test(wynik.phone)||wynik.phone.replace(/\D/g,'').length<7||wynik.phone.replace(/\D/g,'').length>15))bledy.phone='Podaj prawidłowy numer telefonu (7–15 cyfr).';
 if(wynik.email&&!poprawnyEmail(wynik.email))bledy.email='Podaj poprawny adres e-mail.';
 if(dane.consent!==true)bledy.consent='Potwierdź prośbę o kontakt.';
 if(Object.keys(bledy).length)return {bledy,kod:'validation_error'};
 return {dane:{...wynik,term:dane.term,interest:dane.interest.map(wybor=>({tech:wybor.tech,packages:[...wybor.packages].sort()})).sort((a,b)=>a.tech.localeCompare(b.tech)),position:dane.position?{lat:dane.position.lat,lng:dane.position.lng}:null,mapSource:dane.mapSource,contactMethods:sposoby,contactTimes:pory,consent:true}};
}
