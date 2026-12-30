// Lo que el navegador da y una app de tienda no: avisos, compartir, guardar archivos y el botón Atrás.
// Se carga antes que la app y le ofrece las mismas funciones del navegador, así index.html no cambia.
(()=>{
const C=window.capacitorExports,P=n=>C.registerPlugin(n);
const LN=P('LocalNotifications'),Share=P('Share'),FS=P('Filesystem'),Haptics=P('Haptics'),App=P('App'),Health=P('Health');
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
const pm={getSubscription:async()=>{await look();return localStorage.getItem(KEY)?sub:null},subscribe:async()=>{localStorage.setItem(KEY,'1');return sub}};
// Se puede quitar en los ajustes del móvil con la app abierta: se mira cada vez que la app pregunta.
const look=()=>LN.checkPermissions().then(r=>{perm=map(r.display)}).catch(()=>{}),first=look();
const reg={pushManager:pm};
def(navigator,'serviceWorker',{ready:first.then(()=>reg),register:async()=>reg,getRegistration:async()=>reg,addEventListener(){}});
const clear=async(keep=0)=>{const n=(await LN.getPending()).notifications.filter(x=>x.id>keep);if(n.length)await LN.cancel({notifications:n.map(x=>({id:x.id}))})};
let quotes;const hhmm=t=>{const m=/^(\d\d):(\d\d)$/.exec(t);return m&&{hour:+m[1],minute:+m[2]}};
const phrase=(r,at)=>{const q=quotes[r.lang]||quotes.es,name=r.name||'',day=Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())/864e5;let h=0;for(const c of name)h+=c.codePointAt(0);
  const t=q.list[(day*7+h)%q.list.length],x=name?t.replace('{n}',name):t.replace(/^\{n\}[,،，]\s*|[,،，]\s*\{n\}/gu,'').trim();return{title:'💬 '+q.title,body:x.charAt(0).toLocaleUpperCase(r.lang)+x.slice(1)}};
// iOS guarda como mucho 64 avisos: los que se repiten van primero (gastan uno por hora, o uno por día de la semana).
// Los que no caben y los que empiezan otro día van con fecha, por turnos: antes el próximo de cada uno que el segundo de otro. Las frases ceden el sitio.
// Los de fecha se renuevan cada día que se abre la app.
// Sin esto, Android abriría sus ajustes de «Alarmas y recordatorios» cada vez que se programan. Pueden llegar unos minutos tarde.
const EXACT={isExactNotification:false};
const MAX=window.WM_NATIVE==='ios'?60:200,DATED=14;
async function plan(list,max=MAX){const now=new Date(),rep=[],late=[],iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const dated=(r,on,make,n=DATED,turn=0)=>{const at=new Date(now);let k=0;
    if(r.from&&r.from>iso(at)){const [y,m,d]=r.from.split('-');at.setFullYear(+y,m-1,+d)}
    for(let i=0;i<(n>7?n:n*7)&&k<n;i++,at.setDate(at.getDate()+1)){const x=new Date(at);x.setHours(on.hour,on.minute,0,0);
      if(r.until&&iso(x)>r.until)break;if(x<=now||r.days&&!r.days.includes(x.getDay()))continue;
      late.push({k:turn+k++,n:{...make(x),schedule:{at:x,allowWhileIdle:true}}})}};
  const many=[];
  for(const r of list||[]){const on=hhmm(r.t);if(!on)continue;
    if(r.kind==='frase'){quotes??=await(await fetch('frases.json')).json();dated(r,on,x=>phrase(r,x),DATED,DATED);continue}
    const base={title:r.title,body:r.body||''},days=Array.isArray(r.days)&&r.days.length<7?r.days:null;
    if(r.until||r.from&&r.from>iso(now))dated(r,on,()=>base,4);
    else many.push({r,on,base,when:days?days.map(d=>({weekday:d+1,...on})):[on]})}
  // Primero los que gastan menos. A cada uno que no quepa se le guardan 3 fechas (o 1 si son muchísimos), y una a cada cita.
  many.sort((a,b)=>a.when.length-b.when.length);
  const apart=late.filter(x=>!x.k).length,sum=n=>apart+many.reduce((a,x)=>a+Math.min(n,x.when.length),0),per=sum(3)>max?1:3,need=x=>Math.min(per,x.when.length);let hold=sum(per);
  for(const x of many){
    if(rep.length+hold-need(x)+x.when.length<=max){hold-=need(x);for(const on of x.when)rep.push({...x.base,schedule:{on,allowWhileIdle:true}})}
    else dated(x.r,x.on,()=>x.base)}
  late.sort((a,b)=>a.k-b.k||a.n.schedule.at-b.n.schedule.at);
  return[...rep,...late.map(x=>x.n)].slice(0,max).map((n,i)=>({id:i+1,...EXACT,...n}))}
let queue=Promise.resolve();
const act=async b=>{if(b.action==='unsubscribe')return clear();
  if(b.action==='test')return LN.schedule({notifications:[{id:9001,...EXACT,title:b.title,body:b.body,schedule:{at:new Date(Date.now()+3000),allowWhileIdle:true}}]});
  // Los nuevos sustituyen a los viejos por número y después se quitan los que sobran: si algo falla, nunca te quedas sin avisos.
  const n=await plan(b.reminders);if(n.length)await LN.schedule({notifications:n});await clear(n.length)};
const net=window.fetch.bind(window);
window.fetch=(u,o)=>{if(!/\/functions\/v1\/push-subscribe$/.test(typeof u==='string'?u:u?.url||''))return net(u,o);
  const b=JSON.parse(o.body);queue=queue.catch(()=>{}).then(()=>act(b));return queue.then(()=>new Response('{"ok":true}',{status:200}))};
window.WM_NATIVO={plan,phrase};

/* Pasos: los cuenta el móvil (Salud en iPhone, Health Connect en Android). Solo se leen; no se guardan ni se envían. */
const STEPS={read:['steps'],write:[]};
window.WM_PASOS={
  // «ok», «no» si no das permiso, o «falta» si el móvil no tiene Health Connect.
  // iPhone no dice si lo has denegado: ahí siempre es «ok» y, sin permiso, no llegan pasos.
  ask:async()=>{if(!(await Health.isAvailable()).available)return'falta';const r=await Health.requestAuthorization(STEPS);return window.WM_NATIVE==='ios'||r.readAuthorized?.includes('steps')?'ok':'no'},
  // Pasos por día {AAAA-MM-DD: n}, sin contar dos veces móvil y reloj. null si ya no hay permiso.
  read:async(n=7)=>{if(window.WM_NATIVE!=='ios'&&!(await Health.checkAuthorization(STEPS)).readAuthorized?.includes('steps'))return null;
    // Android corta por bloques de 24 h, no por días: se piden por horas y se suman por fecha.
    const ios=window.WM_NATIVE==='ios',a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-n+1);const o={};
    for(const s of(await Health.queryAggregated({dataType:'steps',startDate:a.toISOString(),endDate:new Date().toISOString(),bucket:ios?'day':'hour',aggregation:'sum'})).samples||[]){
      const d=new Date(s.startDate),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(s.value>0)o[k]=(o[k]||0)+Math.round(s.value)}
    return o},
  // Sin Health Connect no hay ajustes que abrir: se va a su ficha de Google Play.
  settings:async()=>{try{if(!(await Health.isAvailable()).available)throw 0;await Health.openHealthConnectSettings()}catch(_){window.open('https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata','_blank')}}};
// Los iPad antiguos no tienen Salud: ahí no se ofrecen los pasos.
if(window.WM_NATIVE==='ios')Health.isAvailable().then(r=>{if(!r.available){delete window.WM_PASOS;document.getElementById('stepsCard')?.remove()}}).catch(()=>{});

/* Botón Atrás de Android: cierra lo que esté abierto, vuelve a Hoy y, si ya está en Hoy, sale. */
App.addListener('backButton',()=>{
  const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return}
  const s=document.getElementById('scx');if(s)return s.click();
  const np=document.getElementById('newprod');if(np)return np.querySelector('#npno').click();
  const back=document.querySelector('#app .exsh [data-act=exclose],#app [data-act=legalback]')||document.querySelector('#app [data-act=obback]');if(back)return back.click();
  const h=document.querySelector('#nav [data-t=hoy]');if(h&&!document.getElementById('nav').hidden&&!h.classList.contains('on'))return h.click();
  App.minimizeApp()});
// Un reto abierto desde un enlace llega aquí y se pasa a la app como si fuera su dirección.
App.addListener('appUrlOpen',({url})=>{const h=/#reto=.*/.exec(url||'')?.[0];if(h){location.hash=h;dispatchEvent(new HashChangeEvent('hashchange'))}});
})();
