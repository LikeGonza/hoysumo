const C='vitalis-v2';
// Sin estos la app no abre: si falla uno, no se instala y sigue la versión anterior.
const CORE=['./','./index.html','./ai-policy.js','./web/planes.js'];
const FILES=['./web/planes.json','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./logo-icono.svg','./logo-wellmaxxing.svg','./barcode/worker.js','./barcode/reader.js','./barcode/zxing_reader.wasm'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).then(()=>Promise.allSettled(FILES.map(f=>c.add(f))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&/^vitalis-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // Solo recursos propios: nada de Ollama ni Open Food Facts en la caché.
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const saved=async()=>{const c=await caches.open(C);return await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./index.html'):undefined)};
  e.respondWith((async()=>{
    try{
      const r=await fetch(e.request,{cache:'no-cache'});
      if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}
      // Servidor caído: mejor la copia guardada que una página de error.
      return r.status>=500&&await saved()||r;
    }catch(_){
      return await saved()||Response.error();
    }
  })());
});

// Avisos push: el servidor manda {title, body, tag, url} y aquí se enseñan como notificación.
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:e.data?e.data.text():''}}
  const title=String(d.title||'WellMaxxing AI').slice(0,80);
  e.waitUntil(self.registration.showNotification(title,{body:String(d.body||'').slice(0,140),tag:String(d.tag||'wellmaxxing'),icon:'./icon-192.png',badge:'./icon-192.png',data:{url:'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const all=await clients.matchAll({type:'window',includeUncontrolled:true});
    // Solo la ventana de la app: en la misma dirección puede haber otras páginas.
    const home=new URL(self.registration.scope).pathname;
    for(const c of all){const p=new URL(c.url).pathname;if((p===home||p===home+'index.html')&&'focus' in c)return c.focus()}
    return clients.openWindow('./');
  })());
});
