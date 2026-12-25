// Patrones conocidos, independientes de los decodificadores.
const scanSamples=[
 ['EAN-13','8410000810004'],['EAN-8','96385074'],['UPC-A','036000291452'],['UPC-E','04252614'],['Code128','12345678']
];
function scanBars([format,code]){
 if(format==='Code128'){ // Start C, 12 34 56 78, control 47, stop
  return [...'2112321122321311233311212411121331212331112'].map((w,i)=>String(1-i%2).repeat(+w)).join('')
 }
 const L='0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' ');
 const inv=s=>s.replace(/[01]/g,x=>x==='0'?'1':'0');
 const left=(s,parity)=>[...s].map((x,i)=>parity[i]==='G'?inv([...L[x]].reverse().join('')):L[x]).join('');
 if(format==='UPC-E')return '101'+left('425261','GLGGLL')+'010101';
 const s=format==='UPC-A'?'0'+code:code,n=s.length===8?4:6;
 return '101'+left(s.slice(-2*n,-n),format==='EAN-13'?'LGLGGL':'')+'01010'+inv(left(s.slice(-n),''))+'101'
}
const scanCases=[
 ['limpio 3'],['limpio 2',2],['marco 3',3,0,0,0,0,true],['marco 4',4,0,0,0,0,true],
 ['barras bajas',3,0,0,0,0,false,32],['6°',3,0,6],['15°',3,0,15],
 ['blur 1 / 2',2,1],['blur 1 / 3',3,1],['blur 1 / 4',4,1],['ruido',3,0,0,90],
 ['contraste',3,1,0,0,88],['mixto',3,1,10,60],['blur 2',4,2],['blur 3',4,3]
];
function scanCanvas(sample,[label,m=3,blur=0,angle=0,noise=0,gray=0,wide=false,h=120]){
 const make=()=>{const c=document.createElement('canvas');c.width=wide?1280:560;c.height=wide?720:300;return c.getContext('2d',{willReadFrequently:true})};
 const ctx=make(),out=make(),bars=scanBars(sample),{width:w,height:y}=ctx.canvas;
 ctx.fillStyle='rgb('+[255-gray,255-gray,255-gray]+')';ctx.fillRect(0,0,w,y);
 ctx.translate(w/2,y/2);ctx.rotate(angle*Math.PI/180);ctx.fillStyle='rgb('+[gray,gray,gray]+')';
 for(let i=0;i<bars.length;i++)if(bars[i]==='1')ctx.fillRect(Math.round(-bars.length*m/2)+i*m,-h/2,m,h);
 out.filter='blur('+blur+'px)';out.drawImage(ctx.canvas,0,0);
 if(noise){let seed=17;const img=out.getImageData(0,0,w,y),d=img.data;
  for(let i=0;i<d.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=d[i+1]=d[i+2]=d[i]+noise*(seed/2147483648-1)}
  out.putImageData(img,0,0)
 }
 return out.canvas
}