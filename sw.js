const C='vitalis-v2';
const FILES=['./ai-policy.js','./web/planes.js','./web/planes.json','./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./logo-icono.svg','./logo-wellmaxxing.svg','./barcode/worker.js','./barcode/reader.js','./barcode/zxing_reader.wasm'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // Solo recursos propios: nada de Ollama ni Open Food Facts en la caché.
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const r=await fetch(e.request,{cache:'no-cache'});
      if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}
      return r;
    }catch(_){
      return (await caches.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error());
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
    for(const c of all){if('focus' in c)return c.focus()}
    return clients.openWindow('./');
  })());
});
