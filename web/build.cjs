// Regenerar desde la raíz con node web/build.cjs. Publicar también los HTML resultantes.
const fs=require('node:fs')
const app='https://likegonza.github.io/hoysumo/'
const site=app+'web/'
const plans=require('./planes.json')
const write=(file,data)=>fs.writeFileSync('web/'+file,data+'\n')
const qr=require('./vendor/qrcode.cjs')(0,'M')
qr.addData(app);qr.make()
write('media/app-qr.svg',qr.createSvgTag({cellSize:4,margin:16,scalable:true}))
const pages=[]
const render=(en)=>{
const t=(a,b)=>en?b:a,lang=t('es','en'),root=t('../','../../'),w=t('','../'),url=site+t('','en/'),legal=t('privacidad.html','privacy.html');
const title=t('WellMaxxing AI: Coach de IA, comida, entreno y sueño','WellMaxxing AI: AI coach, food, workouts and sleep'),desc=t('Registra comida con foto o escáner, entrena y vigila tu sueño. Un Coach de IA ajusta tus números. Gratis, con datos en tu móvil.','Log meals by photo or barcode, track workouts and sleep. An AI coach adjusts your numbers. Free, with your data on your phone.')
const logo='<svg class="logo" role="img" aria-label="WellMaxxing AI" viewBox="0 0 980 240"><use href="'+root+'logo-wellmaxxing.svg#marca"/></svg>';
const theme=`<button class="theme" type="button" aria-label="${t('Modo noche','Dark mode')}" aria-pressed="false" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g></svg></button>`;
const cta=`<a class="cta" href="${app}">${t('Empieza gratis en tu móvil','Start free on your phone')} <span aria-hidden="true">↗</span></a>`;
const sample=t('Pantalla de ejemplo con datos ficticios','Example screen with fictional data');
function phone(id,alt){
 const base=w+'media/'+lang+'-'+id+'-';
 return `<figure><div class="phone"><picture>
 <source class="night" media="not all" type="image/webp" srcset="${base}dark.webp">
 <source class="night" media="not all" srcset="${base}dark.jpg">
 <source type="image/webp" srcset="${base}light.webp">
 <img src="${base}light.jpg" width="780" height="1608" loading="lazy" decoding="async" alt="${alt}. ${sample}.">
 </picture></div><figcaption>${sample}</figcaption></figure>`
}
const areas=[
 ['coach','Coach de IA','AI coach','Un Coach que ajusta tus números','A coach that adjusts your targets',
 'Pregúntale por tus registros. Si propone cambiar tus objetivos, tú revisas y confirmas antes de guardar.|Ask about your logs. If your coach suggests new targets, you review and confirm them before saving.',
 'El Coach te orienta. Puede equivocarse y no sustituye a un médico.|Your coach offers guidance. It can make mistakes and cannot replace a doctor.'],
 ['scanner','Escáner','Barcode scanner','Escanea productos en el súper','Scan products as you shop',
 'Compara antes de comprar. El Índice natural resume los ingredientes, los aditivos y los nutrientes en una nota de 0 a 10.|Compare before you buy. The Natural Index sums up ingredients, additives and nutrients in a score from 0 to 10.',
 'Los avisos de alérgenos son orientativos. Revisa siempre la etiqueta.|Allergen alerts are a guide. Always check the label.'],
 ['comida','Comida','Food','Registra lo que comes','Log meals your way',
 'Haz una foto, describe el plato o escanea el código de barras. Revisa las cantidades y ajústalas antes de guardar.|Take a photo, describe your meal or scan a barcode. Check the portions and adjust them before saving.'],
 ['entreno','Entreno','Workouts','Entrena con guía','Follow a guided workout',
 'Crea tu rutina, consulta los movimientos animados y sigue tus récords. También puedes importar entrenos de Hevy o Strong.|Build a routine, watch animated exercises and track personal bests. You can also import workouts from Hevy or Strong.'],
 ['salud','Cuerpo y descanso','Body and rest','Sigue tu sueño, tu peso y tu ciclo','Track sleep, weight and your cycle',
 'Anota cómo duermes, consulta la evolución de tu peso y usa el calendario del ciclo si lo necesitas.|Log your sleep, follow your weight trend and use the cycle calendar if you need it.',
 'Puedes programar avisos de suplementos. Las cantidades sugeridas son orientativas y solo para mayores de 18 años.|Set supplement reminders. Suggested amounts are for guidance only and for adults aged 18 and over.']]
const local=s=>s.split('|')[+en]
const scanner=`<div class="scan-art" aria-hidden="true"><svg viewBox="0 0 300 210" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
 <path d="M25 62V25H62 M238 25H275V62 M25 148V185H62 M238 185H275V148"/>
 ${[2,5,4,8,2,6,3,7,2,5,8,3,5,2,7,4,2,6,5].map((n,i)=>`<path d="M${51+11*i} 58v94" stroke-width="${n}"/>`).join('')}
 <path stroke="var(--link)" d="M14 105H286"/></svg></div>`

const motion='<div class="moves">'+[0,3,5].map((id,i)=>`<img loading="lazy" width="160" height="142" src="${w}media/ex${id}.svg" alt="${(en?['Squat','Pull-up','Push-up']:['Sentadilla','Dominada','Flexión'])[i]}">`).join('')+'</div>'
const control=t('Tus registros se guardan en tu móvil. La copia en la nube es opcional y se cifra en tu dispositivo. Tú decides si usas el Coach, que envía un resumen a Google Gemini para responderte.','Your logs are stored on your phone. Cloud backup is optional and encrypted on your device. You choose whether to use the coach, which sends a summary to Google Gemini to answer your questions.')
const account=t('Puedes empezar sin cuenta desde el navegador.','Start in your browser without an account.')
const login=`<a href="${app}">${t('Abrir la app','Open app')}</a>`
const guide=t('instalacion.html','install.html'),support=t('soporte.html','support.html')
const badges=`<!-- Al publicar, sustituir por enlaces a las fichas y las insignias oficiales localizadas sin modificar. -->
<div class="stores">${['App Store','Google Play'].map(x=>`<button disabled aria-disabled="true"><span>${t('Próximamente','Coming soon')}</span>${x}</button>`).join('')}</div>`
const faq=[
 ['¿Es gratis?','Is it free?', 'Sí, hoy es gratis y no necesitas tarjeta. El Coach será de pago en el futuro. Te avisaremos antes.', 'Yes, it’s free today with no card required. The coach will become a paid feature. We’ll let you know in advance.'],
 ['¿Qué hace el Coach?','What does the coach do?', 'Responde a partir de tus registros y propone cambios que tú confirmas. Puede equivocarse y no sustituye a un médico.', 'It uses your logs to answer questions and suggests changes for you to confirm. It can make mistakes and cannot replace a doctor.'],
 ['¿Mis datos están seguros?','How is my data protected?', 'Desde Ajustes puedes exportar o borrar los registros del móvil. La copia opcional en la nube está cifrada. Para borrar esa copia, elimina tu cuenta por separado.', 'In Settings you can export or delete local records. The optional cloud backup is encrypted. Delete your account separately to remove that backup.'],
 ['¿Cómo la instalo?','How do I install it?', 'Abre la app en Safari en iPhone o Chrome en Android. Toca Compartir o el menú y elige «Añadir a pantalla de inicio». Las tiendas llegarán después.', 'Open the app in Safari on iPhone or Chrome on Android. Tap Share or the menu and choose Add to Home Screen. Store listings will follow.'],
 ['¿Cómo se calculan las notas del escáner?','How are scanner scores calculated?', 'El Índice natural tiene en cuenta el procesamiento, los ingredientes, los aditivos y los nutrientes. Abre «¿Cómo se calcula?» para ver el desglose. La nota es orientativa y no mide la seguridad del producto.', 'The Natural Index considers processing, ingredients, additives and nutrients. Expand the calculation details to see the breakdown. The score is a guide and does not measure product safety.']
].map(([q,Q,r,R])=>[t(q,Q),t(r,R)])
const head=`<link rel="preload" as="font" href="${w}media/montserrat.woff2" type="font/woff2" crossorigin>
<script src="${w}tema.js"></script>
<link rel="stylesheet" href="${w}estilo.css">`;
const plan=plans[lang]
const offers={'@type':'Offer',price:0,priceCurrency:'EUR'}
const social=`<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="${t('es_ES','en_US')}">
<meta property="og:site_name" content="WellMaxxing AI">
<meta property="og:image:alt" content="${t('WellMaxxing AI · Comida, entreno y sueño','WellMaxxing AI · Food, workouts and sleep')}">`

const foot=`<footer class="wrap"><a href="./">${logo}</a>${login}<a href="${guide}">${t('Instalación','Install')}</a><a href="${support}">${t('Soporte','Support')}</a>
<!-- Tras #100 cambiar estos dos enlaces a los documentos independientes. -->
<a href="${legal}#privacy">${t('Privacidad','Privacy')}</a><a href="${legal}#terms">${t('Términos','Terms')}</a></footer>`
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
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:'WellMaxxing AI',applicationCategory:'HealthApplication',operatingSystem:'iOS, Android, Web',description:desc,url,offers,image:site+'media/og-'+lang+'.png',inLanguage:lang,screenshot:['hoy','comida','entreno','coach'].map(id=>site+'media/'+lang+'-'+id+'-light.webp')})}</script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})}</script>
${head}
</head>
<body>
<a href="#main" class="skip">${t('Ir al contenido','Skip to content')}</a>
<header class="wrap top">
 <a href="./">${logo}</a>
 <nav id="menu"><a href="#features">${t('Funciones','Features')}</a><a href="#coach">Coach</a><a href="#faq">${t('Preguntas','FAQ')}</a><a href="#plans">${plan.title}</a>${login}</nav>
 <div class="tools"><a class="language" lang="${t('en','es')}" hreflang="${t('en','es')}" href="${t('en/','../')}" aria-label="${t('EN · English','ES · Español')}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>${t('EN','ES')}</a>${theme}<button class="burger" aria-controls="menu" aria-expanded="false" aria-label="${t("Menú","Menu")}">☰</button></div>
</header>
<main id="main">
<section class="hero wrap">
 <div class="lead">
  <h1>${t('Tu comida, tu entreno','Your meals, workouts')}<br><em>${t('y tu sueño.','and sleep.')}<svg aria-hidden="true" viewBox="0 0 360 23" preserveAspectRatio="none"><path fill="currentColor" d="M2 19Q104 -11 347 8Q370 13 349 14Q146 7 6 23Z"/></svg></em></h1>
  <p>${t('Registra tu día y pregúntale al Coach de IA qué hacer hoy. Tú decides qué ajustes guardar. Gratis, sin anuncios.','Log your day and ask your AI coach what to do next. You decide which changes to save. Free, with no ads.')}</p>
  <div class="launch"><div>${cta}<a class="browser-link" href="${app}">${t('Abrir en el navegador','Open in browser')} ↗</a></div>
  <figure><img src="${w}media/app-qr.svg" width="116" height="116" alt="${t('Código QR para abrir la app','QR code to open the app')}"><figcaption>${t('Escanéalo con tu móvil','Scan with your phone')}</figcaption></figure></div>
  ${badges}
  <a class="guide" href="${guide}">${t('Ver cómo se instala','See how to install')} →</a>
 </div>
 <div class="stage"><figure><div class="phone">
 <video controls muted loop playsinline preload="none" poster="${w}media/${lang}-hoy-light.webp" width="390" height="804" data-base="${w}media/${lang}-" aria-label="${t('Demo de Hoy, Comida, Entreno y Sueño','Demo of Today, Food, Training and Sleep')}"><source src="${w}media/${lang}-light.webm" type="video/webm"><source src="${w}media/${lang}-light.mp4" type="video/mp4"></video></div>
 <figcaption>${sample}<br><button class="play" disabled>${t('Pausar vídeo','Pause video')}</button></figcaption></figure></div>
</section>
<div class="wrap" id="features">${areas.map(([id,es,enLabel,h,hEn,...items])=>`
<section class="feature" id="${id}"><div><strong>${t(es,enLabel)}</strong><h2>${t(h,hEn)}</h2>
${items.map(x=>'<p>'+local(x)+'</p>').join('')}
${id==='entreno'?motion:''}
</div>
<div class="preview">${id==='scanner'?scanner:phone(id,t(es,enLabel))}</div></section>`).join('')}</div>
<section class="wrap block"><h2>${t('En tu idioma','In your language')}</h2><p>${t('10 idiomas, incluido el árabe con lectura de derecha a izquierda.','10 languages, including Arabic with right-to-left support.')}</p></section>
<section class="languages"><div class="wrap"><h2>${t('Tus datos, tu control','Your data, your control')}</h2><p>${control}</p></div></section>
<section class="wrap block" id="plans">
<h2>${plan.title}</h2><p>${t('Hoy todo es gratis. Cuando la IA tenga coste, estas serán las opciones.','Everything is free today. These are the options we plan to offer when AI has a cost.')}</p>
<div class="plans">${['free','monthly','quarterly','annual'].map((id,i)=>{
 if(i&&!plans[id].enabled)return ''
 return `<article data-plan="${id}">
 ${i===3?`<strong>${t('Mejor valor','Best value')}</strong>`:''}
 <h3>${i?plan.labels[i]:t('Gratis','Free')}</h3>
 <div class="price">${i?t('Precio próximamente','Price coming soon'):plan.off}</div><small></small>
 <p>${i?t('Todo lo gratis, más el Coach de IA y la estimación de comidas por foto o texto.','Everything in Free, plus the AI coach and meal estimates from photos or text.'):t('Comida, entreno, sueño, cuerpo, ciclo, suplementos y escáner con Índice natural. 10 idiomas y copia opcional.','Food, workouts, sleep, body, cycle, supplements and the Natural Index scanner. 10 languages and optional backup.')}</p>
 ${i?`<button disabled>${plan.choose} · ${t('Próximamente','Coming soon')}</button>`:login}</article>`
}).join('')}</div></section>
<section class="faq wrap" id="faq"><h2>${t('Preguntas frecuentes','Frequently asked questions')}</h2><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="closing"><h2>${t('Empieza por hoy.','Start with today.')}</h2><p>${account}</p>${cta}</section>
</main>
${foot}<div class="dock" hidden>${cta}</div>
</body></html>`
return {social,html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}
}
for(const en of [false,true]){
 const {social,html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}=render(en)
 const prefix=en?'en/':''
 pages.push(prefix)
 write(prefix+'index.html',html)
 for(const [es,eng,title,body] of [
 ['soporte.html','support.html',t('Soporte','Support'),`<p>${t('Para contactar, abre Ajustes → Sugerencias en la app.','To contact us, open Settings → Suggestions in the app.')}</p>
 <p class="sub">${t('Correo de contacto pendiente de confirmar.','Contact email pending confirmation.')}</p><h2>${t('Iniciar sesión','Sign in')}</h2>
 <p>${t('Abre la app, pulsa Iniciar sesión en la bienvenida o entra en Ajustes. Usa el código que recibas por correo.','Open the app and choose Sign in on the welcome screen or go to Settings. Use the code sent to your email.')}</p>
 <a class="guide" href="${guide}">${t('Guía de instalación','Installation guide')}</a>`],
 ['instalacion.html','install.html',t('Guía de instalación','Installation guide'),['iPhone','Android'].map((device,i)=>`<section class="feature"><div><h2>${device}</h2><ol>
 <li>${i?t('Abre la app en Chrome.','Open the app in Chrome.'):t('Abre la app en Safari.','Open the app in Safari.')}</li>
 <li>${i?t('Toca el menú de tres puntos.','Tap the three-dot menu.'):t('Toca Compartir.','Tap Share.')}</li>
 <li>${t('Elige «Añadir a pantalla de inicio» y confirma.','Select Add to Home Screen and confirm.')}</li></ol></div>
 <figure><img loading="lazy" width="${i?360:390}" height="${i?800:844}" src="${w}media/${lang}-${device}.webp" alt="${t('Pantalla de ejemplo en','Example screen on')} ${device}"><figcaption>${device} · ${t('Simulación con datos ficticios','Simulation with fictional data')}</figcaption></figure></section>`).join('')],
 ['privacidad.html','privacy.html',t('Términos y privacidad','Terms and privacy'),null]
 ]){
 const file=prefix+t(es,eng)
 pages.push(file)
 const description=es==='soporte.html'?t('Consulta cómo enviar sugerencias, iniciar sesión y encontrar ayuda para instalar la app.','Learn how to send feedback, sign in and find installation help.'):body===null?t('Consulta las condiciones de uso y cómo se tratan tus registros, copias cifradas y consultas al Coach.','Read the terms of use and how your logs, encrypted backups and coach questions are handled.'):t('Añade WellMaxxing AI a la pantalla de inicio desde Safari en iPhone o Chrome en Android, paso a paso.','Add WellMaxxing AI to your home screen using Safari on iPhone or Chrome on Android, step by step.')

 const main=body===null?fs.readFileSync('web/'+file,'utf8').match(/<main[\s\S]*?<\/main>/)[0]:`<main class="doc"><h1>${title}</h1>${body}${cta}</main>`
 write(file,`<!doctype html><html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · WellMaxxing AI</title><meta name="description" content="${description}">
<link rel="canonical" href="${site+file}">
<link rel="alternate" hreflang="es" href="${site+es}">
<link rel="alternate" hreflang="en" href="${site}en/${eng}">
<meta property="og:url" content="${site+file}"><meta property="og:title" content="${title} · WellMaxxing AI"><meta property="og:image" content="${site}media/og-${lang}.png">
${social}
<link rel="icon" href="${w}../icon-192.png"><link rel="apple-touch-icon" href="${w}../icon-180.png">
${head}</head><body>
<div class="wrap"><header class="top"><a href="./">${logo}</a><nav>${login}<a href="${t('en/'+eng,'../'+es)}">${t('English','Español')}</a>${theme}</nav></header>
${main}</div>${foot}</body></html>`)
 }
}
write('404.html',`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · WellMaxxing AI</title>
<link rel="stylesheet" href="${site}estilo.css"><script src="${site}tema.js"></script><link rel="icon" href="${app}icon-192.png"><link rel="apple-touch-icon" href="${app}icon-180.png"></head>
<body><main class="wrap doc">WellMaxxing AI · 404 ${render(false).theme}<h1>Página no encontrada</h1><a class="guide" href="${site}">Volver a inicio</a><div lang="en"><h2>Page not found</h2><a class="guide" href="${site}en/">Back home</a></div></main></body></html>`)
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml')
const lastmod='2026-12-17'
const sources=pages.slice(0,pages.length/2)
const entries=pages.map((page,i)=>{
 const j=i%sources.length
 const links=['es','en'].map((lang,k)=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${site+pages[j+k*sources.length]}"/>`).join('')
 return `<url><loc>${site+page}</loc><lastmod>${lastmod}</lastmod>${links}</url>`
})
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`)
