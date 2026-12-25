// Fichas y capturas de las tiendas. Desde tienda/fichas: node generar.mjs carpeta-salida [idiomas]
// Necesita la app servida en 127.0.0.1:8141 y Chrome con --remote-debugging-port=9333.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(process.argv[2]||'salida'),T=JSON.parse(fs.readFileSync(path.join(here,'textos.json'),'utf8'));
const langs=(process.argv[3]||Object.keys(T).join(' ')).split(' ');
const css=fs.readFileSync(path.join(here,'../../web/estilo.css'),'utf8').match(/@font-face[^}]*}/g)?.join('')||'';
const v=await(await fetch('http://127.0.0.1:9333/json/version')).json();const ws=new WebSocket(v.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const p=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)p.get(m.id)?.(m)};
const send=(method,params,s)=>new Promise(r=>{p.set(++id,r);ws.send(JSON.stringify({id,method,params:params||{},...(s?{sessionId:s}:{})}))}),z=ms=>new Promise(r=>setTimeout(r,ms));
async function tab(){const ctx=(await send('Target.createBrowserContext',{disposeOnDetach:true})).result.browserContextId,t=(await send('Target.createTarget',{url:'about:blank',browserContextId:ctx})).result.targetId,s=(await send('Target.attachToTarget',{targetId:t,flatten:true})).result.sessionId;
  for(const x of['Page','Runtime','Network'])await send(x+'.enable',{},s);await send('Network.setBlockedURLs',{urls:['*supabase*','*googleapis*','*openfoodfacts*']},s);return(m,q)=>send(m,q,s)}
const LOC={es:'es-ES',en:'en-GB',ar:'ar',no:'nb-NO',ru:'ru-RU',zh:'zh-CN',fr:'fr-FR',de:'de-DE',it:'it-IT',pt:'pt-PT'};
const top=`scrollTo(0,0)`,PANT=[`tab='hoy';render();${top}`,
 `tab='comida';fTab='registro';render();await W(300);const c=[...document.querySelectorAll('.card')].find(x=>x.querySelector('[data-act=foodguide],[data-act=guide]'))||[...document.querySelectorAll('.card')][1];scrollTo(0,c.getBoundingClientRect().top+scrollY-SAFE-14)`,
 `tab='hoy';render();showProduct(demoProducto(LANG));await W(300)`,
 `tab='comida';fTab='plan';planTab='plan';if(!S.plan)A.plangen();render();await W(300);const c=document.querySelector('#app .plan-jumps')||document.querySelectorAll('#app .card')[1];scrollTo(0,c.getBoundingClientRect().top+scrollY-SAFE-14)`,
 `tab='entreno';eTab='ana';render();${top}`,
 `tab='cuerpo';render();await W(300);const h=[...document.querySelectorAll('.card')].find(x=>[...x.querySelectorAll('svg')].some(s=>s.clientHeight>80));scrollTo(0,h.getBoundingClientRect().top+scrollY-SAFE-14)`];
const DISP={iphone:{w:390,h:844,safe:50,radio:'13%',out:[1206,2622],movil:.80},ipad:{w:820,h:1093,safe:24,radio:'4%',out:[2064,2752],movil:.80}};
const app=await tab(),lona=await tab();
await lona('Page.navigate',{url:'http://127.0.0.1:8141/web/404.html'});await z(900);const frame=(await lona('Page.getFrameTree')).result.frameTree.frame.id;
async function pinta(html,w,h,file){await lona('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await lona('Page.setDocumentContent',{frameId:frame,html});await lona('Runtime.evaluate',{expression:'document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode()))).then(()=>{const h=document.querySelector("h1"),r=h.querySelector("span")||h;let f=parseFloat(getComputedStyle(h).fontSize);while(r.getClientRects&&r.getBoundingClientRect().height>f*2.6&&f>20){f*=.96;h.style.fontSize=f+"px"}})',awaitPromise:true});await z(60);
  const s=await lona('Page.captureScreenshot',{format:'jpeg',quality:90});fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(s.result.data,'base64'))}
const cab=(l,c)=>`<!doctype html><html lang="${l}" dir="${l==='ar'?'rtl':'ltr'}"><base href="http://127.0.0.1:8141/web/"><style>${css}*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%;overflow:hidden}body{font-family:Montserrat,'Segoe UI',sans-serif;--tx:#081426;--brand:#047857;--accent:#00E5B0;color:#081426}${c}</style>`;
const lam=(l,t,img,i,w,h,d)=>{const osc=i===2,fs1=Math.round(w*(d===DISP.ipad?.058:.078));return cab(l,`body{background:${osc?'#081426':['#E0F9F3','#F4F8F9','','#F4F8F9','#E0F9F3','#F4F8F9'][i]};color:${osc?'#F5F9FA':'#081426'};text-align:center}
 h1{position:absolute;top:${h*.045}px;left:4%;right:4%;height:${h*.13}px;display:flex;align-items:center;justify-content:center;font-size:${fs1}px;line-height:1.16;letter-spacing:${/ar|zh/.test(l)?0:-.02}em;font-weight:800}
 .m{position:absolute;top:${h*.2}px;left:50%;translate:-50% 0;width:${d.movil*100}%;border:${w*.016}px solid #081426;${osc?'border-color:#33465f;':''}border-radius:${d.radio}/${d===DISP.ipad?'3%':'6%'};overflow:hidden;background:#fff;box-shadow:0 ${w*.03}px ${w*.08}px rgba(8,20,38,.18)}
 .m img{display:block;width:100%}`)+`<h1><span>${t}</span></h1><div class="m"><img src="data:image/jpeg;base64,${img}"></div>`};
for(const l of langs){const x=T[l],dir=path.join(out,l);fs.mkdirSync(dir,{recursive:true});
  const desc=[x.short,...x.h.map((h,i)=>h+'\n'+x.b[i].map(b=>'• '+b).join('\n')),x.end].join('\n\n');if(desc.length>4000)throw Error('descripción larga '+l);
  fs.writeFileSync(path.join(dir,'textos.txt'),[['NOMBRE','WellMaxxing AI'],['SUBTÍTULO (App Store)',x.sub],['DESCRIPCIÓN BREVE (Google Play)',x.short],['TEXTO PROMOCIONAL (App Store)',x.promo],['PALABRAS CLAVE (App Store)',x.kw],['DESCRIPCIÓN',desc]].map(([a,b])=>`=== ${a} ===\n${b}\n`).join('\n'));
  for(const [n,d] of Object.entries(DISP)){
    await app('Emulation.setDeviceMetricsOverride',{width:d.w,height:d.h,deviceScaleFactor:2,mobile:true});await app('Emulation.setSafeAreaInsetsOverride',{insets:{top:d.safe,bottom:n==='iphone'?20:12}});await app('Emulation.setLocaleOverride',{locale:LOC[l]});
    await app('Page.navigate',{url:'http://127.0.0.1:8141/index.html?v='+Math.random()});await z(2200);await app('Runtime.evaluate',{expression:fs.readFileSync(path.join(here,'../../scripts/demo-datos.js'),'utf8')+';globalThis.W=ms=>new Promise(r=>setTimeout(r,ms));globalThis.SAFE='+d.safe});
    const ev=async js=>{const r=await app('Runtime.evaluate',{expression:'(async()=>{'+js+'\n})()',awaitPromise:true});if(r.result.exceptionDetails)console.log(l,n,r.result.exceptionDetails.exception.description.slice(0,200))};
    await ev(`document.head.insertAdjacentHTML('beforeend','<style>::-webkit-scrollbar{display:none}*{scrollbar-width:none!important}</style>');cloudSync=async()=>{};if('${l}'!==LANG)await setLang('${l}');S=norm(demoDatos('${l}'));tab='hoy';ob=null;localStorage.setItem('vitalis_noinst','1');render()`);
    for(let i=0;i<PANT.length;i++){await ev(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.documentElement.dataset.theme='light';`+PANT[i]);await z(1100);
      const s=(await app('Page.captureScreenshot',{format:'jpeg',quality:92})).result.data;
      await pinta(lam(l,x.t[i],s,i,...d.out,d),...d.out,path.join(dir,n,`${i+1}.jpg`));
      if(n==='iphone')await pinta(lam(l,x.t[i],s,i,1080,1920,d),1080,1920,path.join(dir,'android',`${i+1}.jpg`));
      if(n==='iphone'&&i===0)await pinta(cab(l,`body{background:#E0F9F3}.l{position:absolute;inset-inline-start:56px;top:0;bottom:0;width:540px;display:flex;flex-direction:column;justify-content:center;gap:26px}.l svg{width:300px;height:74px}h1{font-size:46px;line-height:1.15;font-weight:800}.m{position:absolute;inset-inline-end:84px;top:48px;width:270px;border:7px solid #081426;border-radius:38px;overflow:hidden;box-shadow:0 14px 40px rgba(8,20,38,.2)}.m img{display:block;width:100%}`)+`<div class="l"><svg viewBox="0 0 980 240"><use href="../logo-wellmaxxing.svg#marca"/></svg><h1>${x.t[0]}</h1></div><div class="m"><img src="data:image/jpeg;base64,${s}"></div>`,1024,500,path.join(dir,'android','grafico.jpg'))}}
  console.log(l,'listo')}
process.exit();
