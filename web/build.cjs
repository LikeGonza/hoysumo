// Regenerar desde la raíz con node web/build.cjs. Publicar también los HTML resultantes.
const fs=require('node:fs')
const app='https://likegonza.github.io/hoysumo/'
// La web vive en su dominio (Cloudflare Pages sirve esta carpeta como raíz). La app sigue en `app`.
const site='https://wellmaxxing.app/'
const empresa='Natural Refresh LLC',correo='info@wellmaxxing.app'
// Cloudflare quita «.html» de las direcciones: las canónicas van ya sin él.
const limpia=file=>file.replace(/\.html$/,'').replace(/index$/,'')
// La carpeta tiene que valerse sola: copia lo que usa de la raíz.
for(const file of ['logo-wellmaxxing.svg','icon-180.png','icon-192.png','ai-policy.js'])fs.copyFileSync(file,'web/'+file)
const plans=require('./planes.json')
// El aviso de privacidad de la web sigue al proveedor activo en ai-policy.js.
const claude=/WM_PROVIDER\s*=\s*'Anthropic/.test(fs.readFileSync('ai-policy.js','utf8'))
const write=(file,data)=>fs.writeFileSync('web/'+file,data+'\n')
const qr=require('./vendor/qrcode.cjs')(0,'M')
qr.addData(app);qr.make()
write('media/app-qr.svg',qr.createSvgTag({cellSize:4,margin:16,scalable:true}))
const pages=[]
const render=(en)=>{
const t=(a,b)=>en?b:a,lang=t('es','en'),w=t('','../'),root=w,url=site+t('','en/'),legal=t('privacidad.html','privacy.html');
const title=t('WellMaxxing AI: comida, entreno y sueño en una sola app','WellMaxxing AI: food, workouts and sleep in one app'),desc=t('Apunta lo que comes, entrena, vigila tu sueño y ve cómo evoluciona tu peso. Gratis, sin anuncios y sin cuenta para empezar.','Log your meals, train, track your sleep and see how your weight changes. Free, with no ads and no account needed to start.')
const logo='<svg class="logo" role="img" aria-label="WellMaxxing AI" viewBox="0 0 980 240"><use href="'+root+'logo-wellmaxxing.svg#marca"/></svg>';
const theme=`<button class="theme" type="button" aria-label="${t('Modo noche','Dark mode')}" aria-pressed="false" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g></svg></button>`;
const cta=`<a class="cta" href="${app}">${t('Empieza gratis','Start free')} <span aria-hidden="true">→</span></a>`;
const shot=(id,alt,lazy=true)=>{
 const base=w+'media/'+lang+'-'+id+'-';
 return `<picture><source class="night" media="not all" srcset="${base}dark.webp"><img src="${base}light.webp" width="780" height="1608"${lazy?' loading="lazy"':' fetchpriority="high"'} decoding="async" alt="${alt}"></picture>`
}
const phone=(id,alt)=>`<div class="phone">${shot(id,alt)}</div>`
const demo=[['hoy',t('Hoy','Today'),t('Pantalla Hoy: calorías y proteína que te quedan','Today screen: calories and protein left')],['comida',t('Comida','Food'),t('Pantalla Comida: lo que llevas comido','Food screen: what you have eaten so far')],['entreno',t('Entreno','Workouts'),t('Pantalla Entreno: días entrenados por semana','Workout screen: training days per week')],['cuerpo',t('Cuerpo','Body'),t('Pantalla Cuerpo: evolución del peso','Body screen: weight trend')]]
const areas=[
 ['comida','Comida','Food','Apunta lo que comes en segundos','Log a meal in seconds',
 'Busca el alimento, escanea el envase, haz una foto o descríbelo. Tú revisas las cantidades antes de guardar.|Search for a food, scan the package, take a photo or describe it. You check the amounts before saving.'],
 ['escaner','Escáner','Scanner','Mira qué hay en cada producto','See what is in each product',
 'El Índice natural da una nota de 0 a 10 según el procesado, los ingredientes, los aditivos y los nutrientes.|The Natural Index gives a score from 0 to 10 based on processing, ingredients, additives and nutrients.',
 'La nota y los avisos de alérgenos son orientativos. Revisa siempre la etiqueta.|Scores and allergen alerts are a guide. Always check the label.'],
 ['entreno','Entreno','Workouts','Entrena y ve si mejoras','Train and see your progress',
 'Crea tu rutina, mira cómo se hace cada ejercicio y sigue tus récords. Si vienes de Hevy o Strong, puedes traer tus entrenos.|Build your routine, see how each exercise is done and follow your personal bests. Coming from Hevy or Strong? Bring your workouts with you.'],
 ['cuerpo','Cuerpo y descanso','Body and rest','Tu peso, tu sueño y tu ciclo','Your weight, sleep and cycle',
 'La app mira la media de varios días, no el número de una mañana. Así ves si vas por buen camino.|The app looks at the average over several days, not one morning’s number. That shows whether you are on track.'],
 ['coach','Coach de IA','AI Coach','Pregunta y recibe un plan claro','Ask and get a clear plan',
 'El Coach conoce tus registros y responde sin rodeos. Si propone cambiar tus objetivos, decides tú.|The Coach knows your logs and gets to the point. If it suggests new targets, you decide.',
 'Orienta, pero puede equivocarse y no sustituye a un médico.|It offers guidance, but it can be wrong and does not replace a doctor.']]
const local=s=>s.split('|')[+en]
const motion='<div class="moves">'+[0,3,5].map((id,i)=>`<img loading="lazy" width="160" height="142" src="${w}media/ex${id}.svg" alt="${(en?['Squat','Pull-up','Push-up']:['Sentadilla','Dominada','Flexión'])[i]}">`).join('')+'</div>'
const extras=[
 ['🔄','En todos tus aparatos','On all your devices','Con tu cuenta, el móvil y la tableta van a la par.','With your account, your phone and tablet stay in step.'],
 ['🛒','Menú y compra','Meal plan and shopping','Una semana de comidas y su lista de la compra.','A week of meals and the shopping list to match.'],
 ['💊','Suplementos','Supplements','Qué tomas, cuánto y a qué hora, con avisos.','What you take, how much and when, with reminders.'],
 ['🏅','Retos con amigos','Challenges with friends','Mandas un enlace y empezáis a la vez.','Send a link and start together.'],
 ['📄','Historial en PDF','History as a PDF','Descárgalo para guardarlo o enseñárselo a tu médico.','Download it to keep or to show your doctor.'],
 ['🌍','En 10 idiomas','In 10 languages','También en árabe, de derecha a izquierda.','Including Arabic, from right to left.']]
const privacy=[
 [t('En tu móvil','On your phone'),t('Tus registros se guardan en tu dispositivo. Puedes exportarlos o borrarlos cuando quieras.','Your logs are stored on your device. You can export or delete them at any time.')],
 [t('Copia cifrada','Encrypted backup'),t('Si creas una cuenta, la copia se cifra en tu móvil antes de subir. Nosotros no podemos leerla.','If you create an account, your backup is encrypted on your phone before upload. We cannot read it.')],
 [t('El Coach es opcional','The Coach is optional'),claude?t('Si lo activas, envía un resumen de tus datos a Anthropic (Claude) para responderte.','If you turn it on, it sends a summary of your data to Anthropic (Claude) to answer you.'):t('Si lo activas, envía un resumen de tus datos a Google Gemini para responderte. En su servicio gratuito, Google puede usarlo para mejorar sus productos.','If you turn it on, it sends a summary of your data to Google Gemini to answer you. On its free service, Google may use it to improve its products.')]]
const login=`<a href="${app}">${t('Abrir la app','Open app')}</a>`
const guide=t('instalacion.html','install.html'),support=t('soporte.html','support.html')
const badges=`<!-- Al publicar, sustituir por enlaces a las fichas y las insignias oficiales localizadas sin modificar. -->
<p class="soon">${t('Pronto en App Store y Google Play','Coming soon to the App Store and Google Play')}</p>`
const faq=[
 ['¿Es gratis?','Is it free?', 'Sí. Hoy es gratis, sin anuncios y sin tarjeta. El Coach será de pago en el futuro y te avisaremos antes.', 'Yes. It is free today, with no ads and no card. The Coach will become a paid feature and we will tell you beforehand.'],
 ['¿Necesito una cuenta?','Do I need an account?', 'No para empezar. La cuenta sirve para la copia cifrada, usar varios aparatos, los avisos y el Coach.', 'Not to start. An account gives you the encrypted backup, several devices, reminders and the Coach.'],
 ['¿Funciona sin internet?','Does it work offline?', 'Sí, puedes apuntar comidas, entrenos, peso y sueño. Para el Coach, las fotos de comida y buscar productos nuevos hace falta conexión.', 'Yes, you can log meals, workouts, weight and sleep. The Coach, meal photos and new product searches need a connection.'],
 ['¿Cómo la instalo?','How do I install it?', 'Ábrela en Safari en el iPhone o en Chrome en Android y elige «Añadir a pantalla de inicio». No ocupa casi nada.', 'Open it in Safari on iPhone or Chrome on Android and choose Add to Home Screen. It takes up very little space.'],
 ['¿Puedo borrar mis datos?','Can I delete my data?', 'Sí, desde Ajustes. Ahí borras lo que hay en el móvil y también tu cuenta con su copia en la nube.', 'Yes, from Settings. You can delete what is on your phone and also your account with its cloud backup.']
].map(([q,Q,r,R])=>[t(q,Q),t(r,R)])
const head=`<link rel="preload" as="font" href="${w}media/montserrat.woff2" type="font/woff2" crossorigin>
<script src="${w}tema.js"></script>
<link rel="stylesheet" href="${w}estilo.css">`;
const plan=plans[lang]
const offers={'@type':'Offer',price:plans.plans.free.cents/100,priceCurrency:'EUR'}
const social=`<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="${t('es_ES','en_US')}">
<meta property="og:site_name" content="WellMaxxing AI">
<meta property="og:image:alt" content="${t('WellMaxxing AI · Comida, entreno y sueño','WellMaxxing AI · Food, workouts and sleep')}">
<meta name="theme-color" content="#ffffff">`

const foot=`<footer class="wrap"><a href="./">${logo}</a>${login}<a href="${guide}">${t('Instalación','Install')}</a><a href="${support}">${t('Soporte','Support')}</a>
<a href="${legal}#privacy">${t('Privacidad','Privacy')}</a><a href="${legal}#terms">${t('Términos','Terms')}</a>
<small><span>© 2026 ${empresa}</span><a href="mailto:${correo}">${correo}</a></small></footer>`
const header=(other,home='')=>`<header class="wrap top">
 <a href="./">${logo}</a>
 <nav id="menu"><a href="${home}#features">${t('Funciones','Features')}</a><a href="${home}#privacidad">${t('Tus datos','Your data')}</a><a href="${home}#plans">${plan.title}</a><a href="${home}#faq">${t('Preguntas','FAQ')}</a>${login}</nav>
 <div class="tools"><a class="language" lang="${t('en','es')}" hreflang="${t('en','es')}" href="${other}" aria-label="${t('EN · English','ES · Español')}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>${t('EN','ES')}</a>${theme}<button class="burger" type="button" aria-controls="menu" aria-expanded="false" aria-label="${t("Menú","Menu")}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</header>`
const html=`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${site}media/og-${lang}.png">
${social}
<link rel="apple-touch-icon" href="${root}icon-180.png">
<link rel="icon" href="${root}icon-192.png">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${site}">
<link rel="alternate" hreflang="en" href="${site}en/">
<link rel="alternate" hreflang="x-default" href="${site}">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:'WellMaxxing AI',applicationCategory:'HealthApplication',operatingSystem:'iOS, Android, Web',description:desc,url,offers,image:site+'media/og-'+lang+'.png',inLanguage:lang,screenshot:['hoy','comida','entreno','cuerpo','coach'].map(id=>site+'media/'+lang+'-'+id+'-light.webp')})}</script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})}</script>
${head}
</head>
<body>
<a href="#main" class="skip">${t('Ir al contenido','Skip to content')}</a>
${header(t('en/','../'))}
<main id="main">
<section class="hero wrap">
 <div class="lead">
  <h1>${t('Comida, entreno y sueño','Food, workouts and sleep')} <em>${t('en una sola app','in one app')}</em></h1>
  <p>${t('Apunta tu día en un minuto y ve si vas por buen camino. Gratis, sin anuncios y sin cuenta para empezar.','Log your day in a minute and see if you are on track. Free, with no ads and no account needed to start.')}</p>
  <div class="launch">${cta}<a class="guide" href="${guide}">${t('Cómo se instala','How to install')}</a></div>
  ${badges}
  <figure class="qr"><img src="${w}media/app-qr.svg" width="104" height="104" alt="${t('Código QR para abrir la app','QR code to open the app')}"><figcaption>${t('¿Estás en el ordenador? Escanéalo con el móvil.','On a computer? Scan it with your phone.')}</figcaption></figure>
 </div>
 <div class="stage" role="group" aria-label="${t('Pantallas de la app con datos de ejemplo','App screens with sample data')}">
  <div class="phone">${demo.map(([id,,alt],i)=>`<div class="slide${i?'':' on'}">${shot(id,alt,!!i)}</div>`).join('')}</div>
  <div class="dots">${demo.map(([,label],i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join('')}</div>
 </div>
</section>
<div class="wrap" id="features">${areas.map(([id,es,enLabel,h,hEn,...items])=>`
<section class="feature" id="${id}"><div><strong>${t(es,enLabel)}</strong><h2>${t(h,hEn)}</h2>
${items.map(x=>'<p>'+local(x)+'</p>').join('')}
${id==='entreno'?motion:''}</div>
<div class="preview">${phone(id==='comida'?'anadir':id,t(es,enLabel)+'. '+t('Pantalla con datos de ejemplo','Screen with sample data'))}</div></section>`).join('')}</div>
<section class="wrap block"><h2>${t('Y también','Plus')}</h2><ul class="grid">${extras.map(([icon,a,b,c,d])=>`<li><span aria-hidden="true">${icon}</span><h3>${t(a,b)}</h3><p>${t(c,d)}</p></li>`).join('')}</ul></section>
<section class="band" id="privacidad"><div class="wrap"><h2>${t('Tus datos son tuyos','Your data is yours')}</h2><ul class="grid three">${privacy.map(([h,x])=>`<li><h3>${h}</h3><p>${x}</p></li>`).join('')}</ul><a class="guide" href="${legal}#privacy">${t('Leer la privacidad','Read the privacy policy')}</a></div></section>
<section class="wrap block" id="plans">
<h2>${plan.title}</h2>
${require('./planes.js')(plans,lang,key=>plan[Object.keys(plans.es).find(k=>plans.es[k]===key)])}
</section>
<section class="faq wrap" id="faq"><h2>${t('Preguntas frecuentes','Frequently asked questions')}</h2><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="closing"><h2>${t('Empieza hoy','Start today')}</h2><p>${t('Se abre en el navegador, sin cuenta.','It opens in your browser, without an account.')}</p>${cta}</section>
</main>
${foot}<div class="dock" hidden>${cta}</div>
</body></html>`
return {header,social,html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}
}
for(const en of [false,true]){
 const {header,social,html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}=render(en)
 const prefix=en?'en/':''
 pages.push(prefix)
 write(prefix+'index.html',html)
 for(const [es,eng,title,body] of [
 ['soporte.html','support.html',t('Soporte','Support'),[
  [t('No encuentro mis datos','I can’t find my data'),t('Si tenías cuenta, abre Ajustes, entra con tu correo y tu contraseña y se recuperan. Sin cuenta, los datos solo están en el móvil y en el navegador donde los apuntaste.','If you had an account, open Settings and sign in with your email and password to get them back. Without an account, your data is only on the phone and browser where you logged it.')],
  [t('He olvidado mi contraseña','I forgot my password'),t('En la pantalla de entrar, toca «He olvidado mi contraseña». Ten a mano tu clave de recuperación: sin ella no podemos abrir la copia cifrada.','On the sign-in screen, tap “I forgot my password”. Keep your recovery key at hand: without it we cannot open the encrypted backup.')],
  [t('No me llegan los avisos','I don’t get reminders'),t('En el iPhone, la app tiene que estar en la pantalla de inicio. Ábrela desde ahí, ve a Ajustes, activa los avisos y envía uno de prueba.','On iPhone, the app must be on your home screen. Open it from there, go to Settings, turn on reminders and send a test one.')],
  [t('El escáner no lee el código','The scanner won’t read the barcode'),t('Acerca el código, busca buena luz y mantén el móvil quieto. También puedes escribir los números o buscar el producto por su nombre.','Move closer, find good light and hold your phone still. You can also type the numbers or search for the product by name.')],
  [t('Quiero borrar mi cuenta','I want to delete my account'),t('Entra en la app o en su versión web con tu correo y tu contraseña. Abre Ajustes, ve a tu cuenta y elige «Eliminar mi cuenta y todo lo de la nube». Se borran al momento tu correo, tu copia, tus puntos del ranking y los precios que compartiste. Lo que hay en tu móvil se queda: bórralo en Ajustes con «Borrar todo».','Sign in to the app or its web version with your email and password. Open Settings, go to your account and choose “Delete my account and everything in the cloud”. Your email, backup, ranking points and shared prices are deleted right away. What is on your phone stays there: remove it in Settings with “Delete everything”.'),'borrar']
 ].map(([q,a,id])=>`<div class="c"${id?` id="${id}"`:''}><h2>${q}</h2><p>${a}</p></div>`).join('')+`<div class="c"><h2>${t('Escríbenos','Write to us')}</h2><p>${t('Cuéntanos qué ha pasado y en qué móvil.','Tell us what happened and which phone you use.')}</p><p><a href="mailto:${correo}">${correo}</a></p><a class="guide" href="${guide}">${t('Cómo se instala','How to install')}</a></div>`],
 ['instalacion.html','install.html',t('Guía de instalación','Installation guide'),`<p class="sub">${t('Tarda menos de un minuto. Después se abre como cualquier otra app.','It takes less than a minute. After that it opens like any other app.')}</p>`+['iPhone','Android'].map((device,i)=>`<section class="install"><div><h2>${device}</h2><ol>
 <li>${i?t('<a href="https://likegonza.github.io/hoysumo/">Abre la app</a> en Chrome.','<a href="https://likegonza.github.io/hoysumo/">Open the app</a> in Chrome.'):t('<a href="https://likegonza.github.io/hoysumo/">Abre la app</a> en Safari.','<a href="https://likegonza.github.io/hoysumo/">Open the app</a> in Safari.')}</li>
 <li>${i?t('Toca el menú de tres puntos, arriba a la derecha.','Tap the three-dot menu at the top right.'):t('Toca Compartir, el cuadrado con la flecha hacia arriba.','Tap Share, the square with an arrow pointing up.')}</li>
 <li>${i?t('Elige «Añadir a pantalla de inicio» o «Instalar aplicación» y confirma.','Choose Add to Home screen or Install app and confirm.'):t('Baja, elige «Añadir a pantalla de inicio» y confirma.','Scroll down, choose Add to Home Screen and confirm.')}</li></ol></div>
 <svg aria-hidden="true" viewBox="0 0 24 24">${i?'<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>':'<path d="M12 15V3m0 0L8 7m4-4 4 4M8 10H5v11h14V10h-3"/>'}</svg></section>`).join('')],
 ['privacidad.html','privacy.html',t('Términos y privacidad','Terms and privacy'),null]
 ]){
 const file=prefix+t(es,eng)
 pages.push(file)
 const description=es==='soporte.html'?t('Ayuda con tus datos, la contraseña, los avisos, el escáner y tu cuenta en WellMaxxing AI.','Help with your data, password, reminders, scanner and account in WellMaxxing AI.'):body===null?t('Consulta las condiciones de uso y cómo se tratan tus registros, copias cifradas y consultas al Coach.','Read the terms of use and how your logs, encrypted backups and coach questions are handled.'):t('Añade WellMaxxing AI a la pantalla de inicio desde Safari en iPhone o Chrome en Android, paso a paso.','Add WellMaxxing AI to your home screen using Safari on iPhone or Chrome on Android, step by step.')

 const main=body===null?fs.readFileSync('web/'+file,'utf8').match(/<main[\s\S]*?<\/main>/)[0]:`<main class="wrap doc" id="main"><h1>${title}</h1>${body}${cta}</main>`
 write(file,`<!doctype html><html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · WellMaxxing AI</title><meta name="description" content="${description}">
<link rel="canonical" href="${site+limpia(file)}">
<link rel="alternate" hreflang="es" href="${site+limpia(es)}">
<link rel="alternate" hreflang="en" href="${site}en/${limpia(eng)}">
<meta property="og:url" content="${site+limpia(file)}"><meta property="og:title" content="${title} · WellMaxxing AI"><meta property="og:image" content="${site}media/og-${lang}.png">
${social}
<link rel="icon" href="${w}icon-192.png"><link rel="apple-touch-icon" href="${w}icon-180.png">
${head}${body===null?`<script src="${w}ai-policy.js"></script><script defer src="${w}proveedor.js"></script>`:''}</head><body>
<a href="#main" class="skip">${t('Ir al contenido','Skip to content')}</a>
${header(t('en/'+eng,'../'+es),'./')}
${main}
${foot}</body></html>`)
 }
}
write('404.html',`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · WellMaxxing AI</title>
<link rel="stylesheet" href="${site}estilo.css"><script src="${site}tema.js"></script><link rel="icon" href="${site}icon-192.png"><link rel="apple-touch-icon" href="${site}icon-180.png"></head>
<body><main class="wrap doc"><h1>Página no encontrada</h1><a class="guide" href="${site}">Volver a inicio</a><div lang="en"><h2>Page not found</h2><a class="guide" href="${site}en/">Back home</a></div></main></body></html>`)
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml')
const lastmod=new Date().toISOString().slice(0,10)
const sources=pages.slice(0,pages.length/2)
const entries=pages.map((page,i)=>{
 const j=i%sources.length
 const links=['es','en'].map((lang,k)=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${site+limpia(pages[j+k*sources.length])}"/>`).join('')
 return `<url><loc>${site+limpia(page)}</loc><lastmod>${lastmod}</lastmod>${links}</url>`
})
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`)
