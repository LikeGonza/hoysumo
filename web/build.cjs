// Regenerar desde la raíz con node web/build.cjs. Publicar también los HTML resultantes.
const fs=require('node:fs')
const app='https://likegonza.github.io/hoysumo/'
const site=app+'web/'
const plans=require('./planes.json')
const write=(file,data)=>fs.writeFileSync('web/'+file,data+'\n')
const pages=[]
const render=(en)=>{
const t=(a,b)=>en?b:a,lang=t('es','en'),root=t('../','../../'),w=t('','../'),url=site+t('','en/'),legal=t('privacidad.html','privacy.html');
const title=t('WellMaxxing AI · Comida, entreno y sueño','WellMaxxing AI · Food, workouts and sleep'),desc=t('Registra tus comidas, sigue tu rutina y consulta a tu Coach de IA. Usa WellMaxxing AI gratis desde el navegador de tu móvil.','Log meals, follow your workout routine and ask your AI Coach. Use WellMaxxing AI for free in your mobile browser.');
const logo='<svg class="logo" role="img" aria-label="WellMaxxing AI" viewBox="0 0 980 240"><use href="'+root+'logo-wellmaxxing.svg#marca"/></svg>';
const theme=`<button class="theme" type="button" aria-label="${t('Modo noche','Dark mode')}" aria-pressed="false" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g></svg></button>`;
const cta=`<a class="cta" href="${app}">${t('Empezar gratis','Get started for free')} <span aria-hidden="true">↗</span></a>`;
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
['comida','Comida','Food','¿Qué hay en tu plato?','What’s on your plate?',
'📷 Estima una comida con una foto|Estimate a meal from a photo',
'✍️ Describe el plato y ajusta la cantidad|Describe your dish and adjust portions',
'🔎 Escanea el código o busca por nombre|Scan barcodes or search by name',
'🍲 Consulta las recetas del plan semanal|See recipes in your weekly plan',
'🛒 Lleva la lista de la compra con precios|Keep a shopping list with prices'],
['entreno','Entreno','Training','De la primera serie a tu récord','From first set to personal best',
'🏋️ Crea tu rutina y marca cada ejercicio|Build a routine and tick off exercises',
'🎬 Consulta movimientos animados en la guía|See animated movements in the guide',
'📈 Revisa tu progreso y tus récords|Track progress and personal bests',
'🔥 Consulta el gasto estimado del entreno|See estimated workout calories',
'📥 Importa registros de Hevy o Strong|Import logs from Hevy or Strong'],
['cuerpo','Cuerpo','Body','Mira la tendencia','See the trend',
'⚖️ Desliza para registrar tu peso|Slide to record your weight',
'📏 Añade cintura y porcentaje de grasa|Add waist size and body fat percentage',
'📐 Elige kg o lb y cm o pies|Choose kg or lb and cm or feet'],
['salud','Sueño y ciclo','Sleep and cycle','¿Cómo has dormido?','How did you sleep?',
'🌙 Anota a qué hora dormiste y despertaste|Log bedtime and wake-up time',
'🛏️ Registra despertares nocturnos|Track night awakenings',
'📅 Lleva un calendario del ciclo si quieres|Keep an optional cycle calendar',
'💊 Anota suplementos, dosis y avisos|Log supplements, doses and reminders'],
['coach','Coach','Coach','Pregúntale al Coach','Ask your Coach',
'💬 Pregunta por tus registros|Ask about your logs',
'📝 Revisa lo que propone anotar antes de confirmar|Review proposed entries before confirming',
'🥜 Los avisos de alérgenos son orientativos. Revisa siempre la etiqueta.|Allergen alerts are a guide. Always check the label.'],
['hoy','Tu día','Your day','Todo a la vista','Your day at a glance',
'🥣 Repite comidas recientes o frecuentes|Repeat recent or frequent meals',
'💧 Registra el agua que bebes|Track your water intake',
'🏅 Consulta logros y la frase del día|See achievements and a daily quote',
'🗓️ Repasa tu semana|Review your week',
'🔔 Elige avisos por tipo y hora|Set reminders by type and time']]
const extras=['🌍 10 idiomas|10 languages','👥 Perfiles en el móvil|On-device profiles','🔐 Copia cifrada en la nube|Encrypted cloud backup','📂 Exportar y restaurar copias|Export and restore backups','🌘 Modo noche|Dark mode','📳 Destellos y vibración en móviles compatibles|Flashes and vibration on supported phones']
const local=s=>s.split('|')[+en]
const chat=en?[
['I have 20 minutes.','Would you prefer a walk or a short routine?'],
['What can I cook with rice and eggs?','How about fried rice? What vegetables do you have?'],
['Can you log my weight?','Tell me the number and unit. You can check the entry before saving.']
]:[
['Tengo 20 minutos.','¿Prefieres un paseo o una rutina corta?'],
['¿Qué hago con arroz y huevos?','¿Un arroz salteado? ¿Qué verduras tienes?'],
['¿Me apuntas el peso?','Dime la cifra y la unidad. Podrás revisarlo antes de guardar.']]
const motion='<div class="moves">'+[0,3,5].map((id,i)=>`<img loading="lazy" width="160" height="142" src="${w}media/ex${id}.svg" alt="${(en?['Squat','Pull-up','Push-up']:['Sentadilla','Dominada','Flexión'])[i]}">`).join('')+'</div>'
const control=t('Tus registros se guardan en el móvil. La copia en la nube es opcional y se cifra en tu dispositivo. El Coach envía un resumen a Google Gemini. Puedes exportar una copia, borrar los datos locales y eliminar tu cuenta por separado.','Your logs stay on your phone. Optional cloud backups are encrypted on your device. The Coach sends a summary to Google Gemini. You can export a backup, clear local data and separately delete your account.')
const account=t('También funciona en el navegador: ábrela desde cualquier dispositivo. Puedes empezar sin cuenta; la cuenta sirve para el Coach, la copia en la nube y los avisos.','It also works in your browser on any device. Start without an account. Use an account for the Coach, cloud backup and reminders.')
const login=`<a href="${app}">${t('Abrir la app','Open app')}</a>`
const guide=t('instalacion.html','install.html'),support=t('soporte.html','support.html')
const badges=`<!-- Al publicar, sustituir por enlaces a las fichas y las insignias oficiales localizadas sin modificar. -->
<div class="stores">${['App Store','Google Play'].map(x=>`<button disabled aria-disabled="true"><span>${t('Próximamente','Coming soon')}</span>${x}</button>`).join('')}</div>`
const faq=en?[
['Is it free?','Yes, it’s free today. No card required.'],
['Do I need an account?','You can start without one. For the AI Coach, cloud backup and notifications, sign in with a code sent to your email.'],
['How do I install it?','Open the app in Safari on iPhone or Chrome on Android. Use Share or the browser menu, then choose Add to Home Screen.'],
['Can it replace a doctor?','No. The Coach can make mistakes. Ask a qualified professional about health concerns.'],
['Where does my data go?','Your logs stay on your phone. Optional cloud backups are encrypted on your device. The Coach sends a summary to Google Gemini to respond. AI meal estimates send the photo or description you provide.'],
['Does it work offline?','Once loaded, you can log entries offline. The Coach, AI estimates, notifications and cloud backup need an internet connection.']
]:[
['¿Es gratis?','Sí, hoy es gratis. No necesitas tarjeta.'],
['¿Necesito una cuenta?','Puedes empezar sin cuenta. Para usar el Coach, la copia en la nube y los avisos, entra con un código que recibirás por correo.'],
['¿Cómo la instalo?','Abre la app en Safari en iPhone o en Chrome en Android. Pulsa Compartir o el menú del navegador y elige «Añadir a pantalla de inicio».'],
['¿Sustituye a un médico?','No. El Coach puede equivocarse. Si tienes dudas sobre tu salud, consulta a un profesional.'],
['¿Dónde se guardan mis datos?','Tus registros se guardan en el móvil. La copia opcional en la nube se cifra en tu dispositivo. El Coach envía un resumen a Google Gemini para responderte. Para estimar una comida con IA se envía la foto o la descripción que aportes.'],
['¿Funciona sin internet?','Después de abrir la app por primera vez, puedes hacer registros sin conexión. El Coach, las estimaciones con IA, los avisos y la copia en la nube necesitan internet.']];
const steps=en?[['Pick a habit','Start with a meal, a workout or last night’s sleep.'],['Log it your way','Use a photo, a description or the manual controls.'],['Look back','Check Today to see what you’ve logged and ask the Coach what to try next.']]:[['Elige un hábito','Empieza por una comida, un entreno o el sueño de anoche.'],['Regístralo a tu manera','Usa una foto, describe lo que has comido o apúntalo a mano.'],['Revisa tu día','Abre Hoy para ver tus registros y pregunta al Coach cómo seguir.']];
const head=`<link rel="preload" as="font" href="${w}media/montserrat.woff2" type="font/woff2" crossorigin>
<script src="${w}tema.js"></script>
<link rel="stylesheet" href="${w}estilo.css">`;

faq.push(...(en?[
['How do I erase my data?','In Settings, choose Delete all to clear local records. Delete your account separately to remove your cloud backup.'],
['Is there an age limit?','Supplement quantity suggestions are for adults aged 18 and over.'],
['Will it catch every allergy?','No. Add your own allergens in Settings and always check the label.'],
['Which languages are available?','Spanish, English, French, German, Italian, Portuguese, Norwegian, Russian, Chinese and Arabic.']
]:[
['¿Cómo borro mis datos?','En Ajustes, «Borrar todo» elimina los registros locales. Elimina tu cuenta por separado para borrar la copia en la nube.'],
['¿Hay una edad mínima?','Las sugerencias de cantidad de suplementos son para mayores de edad, desde los 18 años.'],
['¿Detecta todas las alergias?','No. Añade las tuyas en Ajustes y revisa siempre la etiqueta.'],
['¿Qué idiomas hay?','Español, inglés, francés, alemán, italiano, portugués, noruego, ruso, chino y árabe.']
]))
const plan=plans[lang]
const offers=plans.enabled?plans.prices.map((cents,i)=>({'@type':'Offer',name:plan.labels[i+1],price:(cents/100).toFixed(2),priceCurrency:'EUR'})):undefined
const cards=plans.enabled?plan.labels.map((name,i)=>{
 const saving=i>1?Math.round(100*(1-plans.prices[i-1]/(plans.prices[0]*[0,1,3,12][i]))):0
 return `<article><h3>${name}</h3>${i?Number(offers[i-1].price).toLocaleString(lang,{style:'currency',currency:'EUR'}):''}
 ${saving?`<p>${saving}% ${plan.save}</p>`:''}<button disabled aria-disabled="true">${plan.choose}</button></article>`
}).join(''):plan.off
const foot=`<footer class="wrap"><a href="./">${logo}</a>${login}<a href="${guide}">${t('Instalación','Install')}</a><a href="${support}">${t('Soporte','Support')}</a>
<!-- Tras #100 cambiar estos dos enlaces a los documentos independientes. -->
<a href="${legal}#privacy">${t('Privacidad','Privacy')}</a><a href="${legal}#terms">${t('Términos','Terms')}</a>${badges}</footer>`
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
<link rel="apple-touch-icon" href="${root}icon-180.png">
<link rel="icon" href="${root}icon-192.png">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${site}">
<link rel="alternate" hreflang="en" href="${site}en/">
<link rel="alternate" hreflang="x-default" href="${site}">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:'WellMaxxing AI',applicationCategory:'HealthApplication',operatingSystem:'iOS, Android, Web',description:desc,url:app,offers,image:site+'media/og-'+lang+'.png',inLanguage:['es','en','fr','it','pt','no','ru','zh','de','ar']})}</script>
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
  <h1>${t('Tus hábitos,','Your habits,')}<br><em>${t('en un sitio.','one place.')}<svg aria-hidden="true" viewBox="0 0 360 23" preserveAspectRatio="none"><path fill="currentColor" d="M2 19Q104 -11 347 8Q370 13 349 14Q146 7 6 23Z"/></svg></em></h1>
  <p>${t('Registra tus comidas, entrenos y sueño desde el móvil. En Hoy lo ves todo junto. Puedes empezar sin cuenta.','Log meals, workouts and sleep on your phone. See them together in Today. Start without an account.')}</p>
  ${cta}
  ${badges}
  <a class="guide" href="${guide}">${t('Cómo instalar en iPhone o Android','How to install on iPhone or Android')} →</a>
 </div>
 <div class="stage"><figure><div class="phone">
 <video muted loop playsinline preload="none" poster="${w}media/${lang}-hoy-light.webp" width="390" height="804" data-base="${w}media/${lang}-" aria-label="${t('Demo de Hoy, Comida, Entreno y Sueño','Demo of Today, Food, Training and Sleep')}"></video></div>
 <figcaption>${sample}<br><button class="play" hidden></button></figcaption></figure></div>
</section>
<section class="how"><div class="wrap"><h2>${t('Cómo funciona','How it works')}</h2><ol>${steps.map(([h,p],i)=>`<li><span aria-hidden="true">0${i+1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
<div class="wrap" id="features">${areas.map(([id,es,enLabel,h,hEn,...items])=>`
<section class="feature" id="${id}"><div><strong>${t(es,enLabel)}</strong><h2>${t(h,hEn)}</h2>
<ul>${items.map(x=>'<li>'+local(x)+'</li>').join('')}</ul>
${id==='entreno'?motion:''}
${id==='coach'?`<p>${t('Como un amigo que sabe de salud, no un médico. Puede equivocarse.','Like a friend who knows about health, not a doctor. It can make mistakes.')}</p>
<h3>${t('Ejemplos de conversación','Sample conversations')}</h3>${chat.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`:''}</div>
<div class="preview">${phone(id,t(es,enLabel))}</div></section>`).join('')}</div>
<section class="wrap block"><h2>${t('También en la app','More in the app')}</h2>
<div class="grid">${extras.map(x=>'<article>'+local(x)+'</article>').join('')}</div></section>
<section class="languages"><div class="wrap"><h2>${t('Tus datos, tu control','Your data, your control')}</h2><p>${control}</p></div></section>
<section class="wrap block" id="plans"><h2>${plan.title}</h2><div class="${plans.enabled?'grid':''}">${cards}</div></section>
<section class="faq wrap" id="faq"><h2>${t('Preguntas frecuentes','Frequently asked questions')}</h2><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="closing"><h2>${t('Empieza por hoy.','Start with today.')}</h2><p>${account}</p>${cta}</section>
</main>
${foot}<div class="dock" hidden>${cta}</div>
</body></html>`
return {html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}
}
for(const en of [false,true]){
 const {html,foot,head,lang,t,w,theme,logo,guide,support,login,cta}=render(en)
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
 const main=body===null?fs.readFileSync('web/'+file,'utf8').match(/<main[\s\S]*?<\/main>/)[0]:`<main class="doc"><h1>${title}</h1>${body}${cta}</main>`
 write(file,`<!doctype html><html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · WellMaxxing AI</title><meta name="description" content="${title} · WellMaxxing AI">
<link rel="canonical" href="${site+file}">
<link rel="alternate" hreflang="es" href="${site+es}">
<link rel="alternate" hreflang="en" href="${site}en/${eng}">
<meta property="og:url" content="${site+file}"><meta property="og:title" content="${title} · WellMaxxing AI"><meta property="og:image" content="${site}media/og-${lang}.png">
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
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'<url><loc>'+site+p+'</loc></url>').join('\n')+'\n</urlset>')
