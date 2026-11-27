import {MagazynZapytan} from '../api/magazyn.mjs';
import {przykladoweDane} from './backend-pomoc.mjs';
process.on('message',({konfiguracja,klucz,rodzaj})=>{
 const magazyn=new MagazynZapytan(konfiguracja);
 try{process.send(rodzaj==='limit'?magazyn.ogranicz('127.0.0.1'):magazyn.przyjmij(klucz,przykladoweDane()));}
 finally{magazyn.zamknij();process.disconnect();}
});
