import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

// 4.5: wstępna kwalifikacja z listy miejscowości per technologia.
// Jedno źródło listy: assets/js/zasieg.js (to samo co HERO i formularz w przeglądarce).
// Plik wykonujemy w pustym kontekście vm (bez require, process i dostępu do plików),
// a wynik kopiujemy do zwykłych obiektów — backend nie utrzymuje drugiej kopii listy.
const TECHNOLOGIE=['LAN','FIBER','AIR'];
export function odczytajZasieg(sciezka=new URL('../assets/js/zasieg.js',import.meta.url)){
 const kontekst=createContext(Object.create(null));
 runInContext(readFileSync(sciezka,'utf8'),kontekst,{filename:'zasieg.js',timeout:1000});
 const {MADNET_ZASIEG:lista,madnetSprawdzZasieg:sprawdz}=kontekst;
 if(!lista||typeof sprawdz!=='function'||!Array.isArray(lista.miejscowosci)||!lista.miejscowosci.length)throw new Error('coverage_unavailable');
 for(const wpis of lista.miejscowosci){
  if(typeof wpis?.nazwa!=='string'||!Array.isArray(wpis.technologie)||!wpis.technologie.every(technologia=>TECHNOLOGIE.includes(technologia)))throw new Error('coverage_unavailable');
 }
 const kopia=JSON.parse(JSON.stringify({wersja:lista.wersja,tymczasowe:lista.tymczasowe===true,miejscowosci:lista.miejscowosci}));
 return Object.freeze({...kopia,sprawdz:nazwa=>JSON.parse(JSON.stringify(sprawdz(String(nazwa??''))))});
}
let domyslny=null;
const zasieg=()=>domyslny??=odczytajZasieg();
// Ta sama reguła co w assets/js/dostepnosc.js: miejscowość z listy i co najmniej jedna
// wybrana technologia dostępna w tej miejscowości → „wstępnie w zasięgu, wymaga potwierdzenia”.
// Sam punkt na mapie (bez miejscowości) zawsze wymaga sprawdzenia.
export function ocenZasieg(dane,lista=zasieg()){
 const wybrane=(dane?.interest||[]).map(wybor=>wybor.tech);
 const podstawa={wersja:lista.wersja,tymczasowe:lista.tymczasowe};
 if(!dane?.town)return {...podstawa,status:'do-sprawdzenia',miejscowosc:null,technologie:[]};
 const wynik=lista.sprawdz(dane.town);
 const technologie=wynik.status==='w-zasiegu'?wynik.technologie.filter(technologia=>wybrane.includes(technologia)):[];
 if(!technologie.length)return {...podstawa,status:'do-sprawdzenia',miejscowosc:wynik.miejscowosc||dane.town,technologie:[]};
 return {...podstawa,status:'w-zasiegu',miejscowosc:wynik.miejscowosc,technologie};
}
