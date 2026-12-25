"""Desde la raíz, python docs/medir-escaner.py. Solo archivos locales."""
import mimetypes
import subprocess
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

legacy = subprocess.check_output(["git", "show", "0361b44:html5-qrcode.min.js"]).decode("utf8")

def route(request):
    u = urlsplit(request.request.url)
    path = Path(u.path.lstrip("/"))
    if u.hostname == "localhost" and path.is_file() and Path.cwd() in path.resolve().parents:
        request.fulfill(path=path, content_type=mimetypes.guess_type(str(path))[0] or "application/octet-stream")
    else:
        request.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":340,"height":750}, service_workers="block")
    page.route("**/*",route)
    page.goto("http://localhost/index.html")
    page.wait_for_function("langReady")
    page.evaluate("""()=>{document.body.insertAdjacentHTML('beforeend','<div id="old" style="width:1280px"></div>')}""")
    page.add_script_tag(content=legacy)
    page.add_script_tag(path="barcode/reader.js")
    page.add_script_tag(path="scan-samples.js")
    rows = page.evaluate("""async()=>{
 const F=Html5QrcodeSupportedFormats,old=new Html5Qrcode('old',{formatsToSupport:[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E,F.CODE_128],verbose:false});
 ZXingWASM.prepareZXingModule({overrides:{locateFile:()=>'/barcode/zxing_reader.wasm'}});
 const stats=[];
 for(const sample of scanSamples){
  const row=[sample[0],[],[],[]];stats.push(row);
  for(const test of scanCases){
   const canvas=scanCanvas(sample,test),img=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
   const file=new File([await new Promise(r=>canvas.toBlob(r))],'test.png',{type:'image/png'});
   try{row[1].push(await old.scanFile(file,false))}catch{row[1].push('')}
   for(const [i,options] of [[2,{}],[3,{binarizer:'GlobalHistogram'}]]){
    const [r]=await ZXingWASM.readBarcodes(img,{formats:scanSamples.map(a=>a[0]),tryHarder:true,tryRotate:true,tryDownscale:true,maxNumberOfSymbols:1,...options});
    let text=r?.text||'';
    if(r?.format==='UPCE')text=JSON.parse(r.extra).UPCE;
    if(r?.format==='EAN13'&&text.startsWith('0'))text=text.slice(1);
    row[i].push(text)
   }
  }
 }
 return stats.map(([name,...cols],i)=>[name,...cols.map(col=>col.map(x=>!x?'-':x===scanSamples[i][1]?'+':'X').join(''))])
}""")
    final = dict(page.evaluate("""async()=>{
 const reader=scanReader(),stats=[];
 for(const sample of scanSamples){
  let out='';
  for(const test of scanCases){
   const c=scanCanvas(sample,test),frame=()=>c.getContext('2d').getImageData(0,0,c.width,c.height);
   const r=await reader.read(frame());
   const valid=scanAccept(r)||r?.format==='Code128'&&scanAccept(await reader.read(frame()),r);
   out+=valid?(r.text===sample[1]?'+':'X'):'-'
  }
  stats.push([sample[0],out])
 }
 reader.close();return stats
}"""))
    print("Formato / anterior / WASM / histograma / app (+ correcto, - sin lectura, X error)")
    for name,*cols in rows:
        print(name,*cols,final[name])
    browser.close()
