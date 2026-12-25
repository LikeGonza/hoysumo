// Lo que el navegador da y una app de tienda no: avisos, compartir, guardar archivos y el botón Atrás.
// Se carga antes que la app y le ofrece las mismas funciones del navegador, así index.html no cambia.
(()=>{
const C=window.capacitorExports,P=n=>C.registerPlugin(n);
const LN=P('LocalNotifications'),Share=P('Share'),FS=P('Filesystem'),Haptics=P('Haptics'),App=P('App');
const def=(o,k,v)=>{try{Object.defineProperty(o,k,{value:v,configurable:true,writable:true})}catch(_){}};
window.WM_NATIVE=C.Capacitor.getPlatform();
window.WM_APP_URL='https://likegonza.github.io/hoysumo/';
def(navigator,'standalone',true);

/* Compartir y guardar: el archivo pasa por la caché de la app y se abre la hoja del sistema. */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(b)});
const toUri=async(blob,name)=>(await FS.writeFile({path:'compartir/'+String(name||'wellmaxxing').replace(/[\\/:*?"<>|]/g,'-'),data:await b64(blob),directory:'CACHE',recursive:true})).uri;
const abort=e=>/cancel|abort/i.test(e?.message||'')?new DOMException('Cancelado','AbortError'):e;
async function share(o={}){try{
  const files=[];for(const f of o.files||[])files.push(await toUri(f,f.name));
  // Con archivos no se manda texto: varias apps descartan la imagen si van juntos.
  await Share.share(files.length?{title:o.title,files}:{title:o.title,text:o.text,url:o.url})}catch(e){throw abort(e)}}
def(navigator,'share',share);def(navigator,'canShare',o=>!o?.files||o.files.every(f=>f instanceof Blob));
const click=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
  if(!this.download||!/^(blob|data):/.test(this.href))return click.call(this);
  const name=this.download;fetch(this.href).then(r=>r.blob()).then(b=>share({files:[new File([b],name,{type:b.type})]})).catch(()=>{})};
if(typeof navigator.vibrate!=='function')def(navigator,'vibrate',p=>{const n=[].concat(p),max=Math.max(...n);(max>100?Haptics.vibrate({duration:300}):Haptics.impact({style:max>20?'MEDIUM':'LIGHT'})).catch(()=>{});return true});

/* Avisos: los programa el propio móvil. No hace falta servidor ni conexión. */
let perm='default';const KEY='wm_avisos_nativos';
const map=x=>x==='granted'?'granted':x==='denied'?'denied':'default';
class N{static get permission(){return perm}static async requestPermission(){perm=map((await LN.requestPermissions()).display);return perm}}
def(window,'Notification',N);def(window,'PushManager',class{});
const sub={endpoint:'https://nativo.invalid/movil',toJSON:()=>({keys:{p256dh:'',auth:''}}),unsubscribe:async()=>{localStorage.removeItem(KEY);await clear();return true}};
const pm={getSubscription:async()=>localStorage.getItem(KEY)&&perm==='granted'?sub:null,subscribe:async()=>{localStorage.setItem(KEY,'1');return sub}};
const first=LN.checkPermissions().then(r=>{perm=map(r.display)}).catch(()=>{});
def(navigator,'serviceWorker',{ready:first.then(()=>({pushManager:pm})),register:async()=>({}),addEventListener(){}});
const clear=async()=>{const {notifications:n}=await LN.getPending();if(n.length)await LN.cancel({notifications:n.map(x=>({id:x.id}))})};
let quotes;const hhmm=t=>{const m=/^(\d\d):(\d\d)$/.exec(t);return m&&{hour:+m[1],minute:+m[2]}};
const phrase=(r,at)=>{const q=quotes[r.lang]||quotes.es,name=r.name||'',day=Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())/864e5;let h=0;for(const c of name)h+=c.codePointAt(0);
  const t=q.list[(day*7+h)%q.list.length],x=name?t.replace('{n}',name):t.replace(/^\{n\}[,،，]\s*|[,،，]\s*\{n\}/gu,'').trim();return{title:'💬 '+q.title,body:x.charAt(0).toLocaleUpperCase(r.lang)+x.slice(1)}};
// iOS guarda como mucho 64 avisos: primero los que se repiten y, con lo que quede, las frases de los próximos días.
async function plan(list){const out=[],late=[];
  for(const r of list||[]){const on=hhmm(r.t);if(!on)continue;
    if(r.kind==='frase'){quotes??=await(await fetch('frases.json')).json();for(let i=0;i<14;i++){const at=new Date();at.setDate(at.getDate()+i);at.setHours(on.hour,on.minute,0,0);if(at>new Date())late.push({...phrase(r,at),schedule:{at,allowWhileIdle:true}})}continue}
    const base={title:r.title,body:r.body||''},days=Array.isArray(r.days)&&r.days.length<7?r.days:null;
    if(days)for(const d of days)out.push({...base,schedule:{on:{weekday:d+1,...on},allowWhileIdle:true}});else out.push({...base,schedule:{on,allowWhileIdle:true}})}
  return[...out,...late].slice(0,60).map((n,i)=>({id:i+1,...n}))}
let queue=Promise.resolve();
const act=async b=>{if(b.action==='unsubscribe')return clear();
  if(b.action==='test')return LN.schedule({notifications:[{id:9001,title:b.title,body:b.body,schedule:{at:new Date(Date.now()+3000),allowWhileIdle:true}}]});
  const n=await plan(b.reminders);await clear();if(n.length)await LN.schedule({notifications:n})};
const net=window.fetch.bind(window);
window.fetch=(u,o)=>{if(!/\/functions\/v1\/push-subscribe$/.test(typeof u==='string'?u:u?.url||''))return net(u,o);
  const b=JSON.parse(o.body);queue=queue.catch(()=>{}).then(()=>act(b));return queue.then(()=>new Response('{"ok":true}',{status:200}))};
window.WM_NATIVO={plan,phrase};

/* Botón Atrás de Android: cierra lo que esté abierto, vuelve a Hoy y, si ya está en Hoy, sale. */
App.addListener('backButton',()=>{
  const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return}
  const s=document.getElementById('scx');if(s)return s.click();
  const back=document.querySelector('#app [data-act=obback],#app [data-act=back]');if(back)return back.click();
  const h=document.querySelector('#nav [data-t=hoy]');if(h&&!document.getElementById('nav').hidden&&!h.classList.contains('on'))return h.click();
  App.minimizeApp()});
// Un reto abierto desde un enlace llega aquí y se pasa a la app como si fuera su dirección.
App.addListener('appUrlOpen',({url})=>{const h=/#reto=.*/.exec(url||'')?.[0];if(h){location.hash=h;dispatchEvent(new HashChangeEvent('hashchange'))}});
})();
