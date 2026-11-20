import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {konfiguracjaZeSrodowiska,sprawdzKonfiguracje} from '../api/konfiguracja.mjs';
import {MagazynZapytan} from '../api/magazyn.mjs';
import {utworzSerwer} from '../api/serwer.mjs';

export const przykladoweDane=()=>({name:'Osoba testowa',town:'Miejscowość testowa',street:'Testowa 12',phone:'+48 000 000 000',email:'',comment:'Wyłącznie dane syntetyczne.',term:'24',interest:[{tech:'LAN',packages:['LAN-10M']}],position:null,mapSource:'none',consent:true,website:''});
export async function srodowiskoTestowe(test,zmiany={}){
 const katalog=await mkdtemp(join(tmpdir(),'madnet-backend-'));
 await mkdir(join(katalog,'public'));
 const konfiguracja=sprawdzKonfiguracje({...konfiguracjaZeSrodowiska({}),tryb:'test',port:0,origin:'http://127.0.0.1:4180',publiczny:join(katalog,'public'),magazyn:join(katalog,'private'),sekret:randomBytes(32).toString('hex'),retencjaGodziny:1,limitIP:1000,limitGlobalny:2000,...zmiany});
 const magazyn=new MagazynZapytan(konfiguracja),logi=[];
 const serwer=utworzSerwer(konfiguracja,magazyn,zdarzenie=>logi.push(zdarzenie));
 await new Promise(rozwiaz=>serwer.listen(0,'127.0.0.1',rozwiaz));
 const adres=`http://127.0.0.1:${serwer.address().port}`;
 const wyslij=(dane=przykladoweDane(),klucz=randomBytes(16).toString('hex'),opcje={})=>fetch(adres+'/api/zapytanie.php',{method:'POST',headers:{Origin:konfiguracja.origin,'Content-Type':'application/json','Idempotency-Key':klucz,...opcje.headers},body:typeof dane==='string'?dane:JSON.stringify(dane),...opcje});
 test.after(async()=>{await new Promise(rozwiaz=>serwer.close(rozwiaz));magazyn.zamknij();await rm(katalog,{recursive:true,force:true});});
 return {katalog,konfiguracja,magazyn,serwer,adres,wyslij,logi};
}
