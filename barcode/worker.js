// zxing-wasm 3.1.9 reader (MIT), ZXing-C++ (Apache-2.0). Solo recursos locales.
importScripts('reader.js');
ZXingWASM.prepareZXingModule({overrides:{locateFile:()=>new URL('zxing_reader.wasm',self.location.href).href}});
const options={formats:['EAN-13','EAN-8','UPC-A','UPC-E','Code128'],tryHarder:true,tryRotate:true,tryDownscale:true,maxNumberOfSymbols:1};
function enhance(img){
 const {width:w,height:h,data:p}=img,out=new ImageData(w,h),d=out.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x);let total=0;
  for(let row=Math.max(0,y-2);row<=Math.min(h-1,y+2);row++)total+=p[4*(row*w+x)];
  d[i]=d[i+1]=d[i+2]=total/(Math.min(h-1,y+2)-Math.max(0,y-2)+1)<128?0:255;d[i+3]=255
 }
 return out
}
self.onmessage=async({data:img})=>{
 try{
  const p=img.data;
  for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;
  let [r]=await ZXingWASM.readBarcodes(img,options);
  if(!r?.isValid)[r]=await ZXingWASM.readBarcodes(enhance(img),options);
  if(!r?.isValid)return postMessage(null);
  let {format,text}=r;
  if(format==='UPCE')text=JSON.parse(r.extra||'{}').UPCE||text;
  if(format==='EAN13'&&text.startsWith('0')){format='UPCA';text=text.slice(1)}
  postMessage({format,text})
 }catch{postMessage({error:true})}
};
