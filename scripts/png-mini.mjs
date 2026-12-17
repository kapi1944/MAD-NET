// Minimalny dekoder PNG (8 bitów, RGB/RGBA, bez przeplotu) do audytu kontrastu — bez zależności.
import {inflateSync} from 'node:zlib';
export const PNG={
 dekoduj(bufor){
  let p=8,szer=0,wys=0,typ=0,glebia=0;const idat=[];
  while(p<bufor.length){
   const dl=bufor.readUInt32BE(p),nazwa=bufor.toString('ascii',p+4,p+8),dane=bufor.subarray(p+8,p+8+dl);
   if(nazwa==='IHDR'){szer=dane.readUInt32BE(0);wys=dane.readUInt32BE(4);glebia=dane[8];typ=dane[9];if(dane[12])throw new Error('PNG z przeplotem nieobsługiwany');}
   else if(nazwa==='IDAT')idat.push(dane);else if(nazwa==='IEND')break;
   p+=12+dl;
  }
  if(glebia!==8||(typ!==2&&typ!==6))throw new Error(`PNG typ ${typ}/${glebia} nieobsługiwany`);
  const bpp=typ===6?4:3,wiersz=szer*bpp,surowe=inflateSync(Buffer.concat(idat)),wyj=new Uint8Array(szer*wys*4);
  let poprz=new Uint8Array(wiersz),biez=new Uint8Array(wiersz);
  for(let y=0;y<wys;y++){
   const f=surowe[y*(wiersz+1)],src=surowe.subarray(y*(wiersz+1)+1,(y+1)*(wiersz+1));
   for(let i=0;i<wiersz;i++){
    const a=i>=bpp?biez[i-bpp]:0,b=poprz[i],c=i>=bpp?poprz[i-bpp]:0;let v=src[i];
    if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?b:c);}
    biez[i]=v&255;
   }
   for(let x=0;x<szer;x++){const o=(y*szer+x)*4;wyj[o]=biez[x*bpp];wyj[o+1]=biez[x*bpp+1];wyj[o+2]=biez[x*bpp+2];wyj[o+3]=bpp===4?biez[x*bpp+3]:255;}
   [poprz,biez]=[biez,poprz];
  }
  return {szer,wys,dane:wyj};
 }
};
