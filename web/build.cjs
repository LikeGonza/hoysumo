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
const write=(file,data)=>{
 fs.mkdirSync(('web/'+file).replace(/[^/]+$/,''),{recursive:true})
 // «email_off» evita que Cloudflare esconda el correo a quien no tiene JavaScript.
 if(file.endsWith('.html'))data=data.replace(/<a href="mailto:[^"]+">[^<]+<\/a>/g,'<!--email_off-->$&<!--/email_off-->')
 fs.writeFileSync('web/'+file,data+'\n')
}
// Español en la raíz; los demás idiomas en su carpeta, con los nombres de archivo en inglés.
const idiomas={es:['Español','es_ES'],en:['English','en_US'],fr:['Français','fr_FR'],de:['Deutsch','de_DE'],it:['Italiano','it_IT'],pt:['Português','pt_PT'],no:['Norsk','nb_NO'],ru:['Русский','ru_RU'],zh:['中文','zh_CN'],ar:['العربية','ar_AR']}
const codigos=Object.keys(idiomas),paginas=[['index.html','index.html'],['soporte.html','support.html'],['instalacion.html','install.html'],['privacidad.html','privacy.html']]
const ruta=(lang,[es,en])=>lang==='es'?es:lang+'/'+en
const alternas=pagina=>[...codigos.map(l=>`<link rel="alternate" hreflang="${l}" href="${site+limpia(ruta(l,pagina))}">`),`<link rel="alternate" hreflang="x-default" href="${site+limpia(pagina[0])}">`].join('\n')
// Las traducciones van en idiomas/<código>.json, con el texto en español como clave.
const textos={},faltan={},usados=new Set()
for(const l of codigos.slice(2))textos[l]=fs.existsSync('web/idiomas/'+l+'.json')?JSON.parse(fs.readFileSync('web/idiomas/'+l+'.json','utf8')):{}
const traduce=(lang,es)=>{usados.add(es);if(textos[lang][es])return textos[lang][es];(faltan[lang]??=new Set()).add(es);return es}
// El aviso legal sale del español, párrafo a párrafo.
const legalEs=fs.readFileSync('web/privacidad.html','utf8').match(/<main[\s\S]*?<\/main>/)[0].replace(/<!--\/?email_off-->/g,'')
const qr=require('./vendor/qrcode.cjs')(0,'M')
qr.addData(app);qr.make()
write('media/app-qr.svg',qr.createSvgTag({cellSize:4,margin:16,scalable:true}))
const render=lang=>{
const t=(a,b)=>lang==='es'?a:lang==='en'?b:traduce(lang,a)
const archivo=i=>paginas[i][lang==='es'?0:1],w=lang==='es'?'':'../',root=w,url=site+limpia(ruta(lang,paginas[0])),legal=archivo(3)
const html0=`<html lang="${lang}"${lang==='ar'?' dir="rtl"':''}>`
const title=t('WellMaxxing AI: app gratis de comida, entreno y sueño','WellMaxxing AI: free food, workout and sleep app'),desc=t('Cuenta calorías, escanea productos, crea tu menú de la semana y sigue tus entrenos y tu sueño. Gratis, sin anuncios y sin cuenta para empezar.','Count calories, scan products, plan your week of meals and follow your workouts and sleep. Free, with no ads and no account needed to start.')
const logo='<svg class="logo" role="img" aria-label="WellMaxxing AI" viewBox="78 0 902 240"><use href="'+root+'logo-wellmaxxing.svg#marca"/></svg>';
const theme=`<button class="theme" type="button" aria-label="${t('Modo noche','Dark mode')}" aria-pressed="false" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g></svg></button>`;
const cta=`<a class="cta" href="${app}">${t('Empieza gratis','Start free')} <span aria-hidden="true">→</span></a>`;
const shot=(id,alt,lazy=true)=>{
 const base=w+'media/'+lang+'-'+id+'-';
 return `<picture><source class="night" media="not all" srcset="${base}dark.webp"><img src="${base}light.webp" width="780" height="1608"${lazy?' loading="lazy"':' fetchpriority="high"'} decoding="async" alt="${alt}"></picture>`
}
const phone=(id,alt)=>`<div class="phone">${shot(id,alt)}</div>`
const demo=[['hoy',t('Hoy','Today'),t('Pantalla Hoy: calorías y proteína que te quedan','Today screen: calories and protein left')],['comida',t('Comida','Food'),t('Pantalla Comida: lo que llevas comido','Food screen: what you have eaten so far')],['entreno',t('Entreno','Workouts'),t('Pantalla Entreno: días entrenados por semana','Workout screen: training days per week')],['cuerpo',t('Cuerpo','Body'),t('Pantalla Cuerpo: evolución del peso','Body screen: weight trend')]]
const areas=[
 ['anadir',t('Comida','Food'),t('Apunta lo que comes en segundos','Log a meal in seconds'),
 t('Busca el alimento o escanea el envase. Con cuenta y el Coach activado, también puedes hacer una foto o describirlo.','Search for a food or scan the package. With an account and the Coach turned on, you can also take a photo or describe it.')],
 ['menu',t('Menú y compra','Meal plan and shopping'),t('Tu semana de comidas, con lo que cuesta','Your week of meals, with what it costs'),
 t('Di cuánto quieres gastar, cuánto tiempo tienes y qué te gusta. Sale el menú y la lista de la compra, con precios reales de 3 supermercados de España.','Say how much you want to spend, how much time you have and what you like. You get the menu and the shopping list, with real prices from 3 supermarkets in Spain.'),
 t('Los precios son de Madrid. En tu zona pueden cambiar.','Prices are from Madrid. They may differ in your area.')],
 ['escaner',t('Escáner','Scanner'),t('Mira qué hay en cada producto','See what is in each product'),
 t('El Índice natural da una nota de 0 a 10 según el procesado, los ingredientes, los aditivos y los nutrientes.','The Natural Index gives a score from 0 to 10 based on processing, ingredients, additives and nutrients.'),
 t('La nota y los avisos de alérgenos son orientativos. Revisa siempre la etiqueta.','Scores and allergen alerts are a guide. Always check the label.')],
 ['entreno',t('Entreno','Workouts'),t('Entrena y ve si mejoras','Train and see your progress'),
 t('Crea tu rutina, mira cómo se hace cada ejercicio y sigue tus récords. Si vienes de Hevy o Strong, puedes traer tus entrenos.','Build your routine, see how each exercise is done and follow your personal bests. Coming from Hevy or Strong? Bring your workouts with you.')],
 ['sueno',t('Cuerpo y descanso','Body and rest'),t('Tu peso, tu sueño y tu ciclo','Your weight, sleep and cycle'),
 t('Di si quieres perder peso, mantenerlo o ganar músculo y te sale un plan con tus calorías al día. Cuenta la media de varios días, no el número de una mañana.','Say if you want to lose weight, maintain it or gain muscle and you get a plan with your daily calories. What counts is the average over several days, not one morning’s number.')],
 ['coach',t('Coach de IA','AI Coach'),t('Pregunta y recibe un plan claro','Ask and get a clear plan'),
 t('El Coach conoce tus registros y responde sin rodeos. Si propone cambiar tus objetivos, decides tú.','The Coach knows your logs and gets to the point. If it suggests new targets, you decide.'),
 t('Orienta, pero puede equivocarse y no sustituye a un médico.','It offers guidance, but it can be wrong and does not replace a doctor.')]]
const motion='<div class="moves">'+[[0,t('Sentadilla','Squat')],[3,t('Dominada','Pull-up')],[5,t('Flexión','Push-up')]].map(([id,alt])=>`<img loading="lazy" width="160" height="142" src="${w}media/ex${id}.svg" alt="${alt}">`).join('')+'</div>'
const extras=[
 ['<rect x="3" y="5" width="12" height="14" rx="2"/><path d="M18 9h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1M8 16h2"/>',t('En todos tus aparatos','On all your devices'),t('Con tu cuenta, el móvil y la tableta van a la par.','With your account, your phone and tablet stay in step.')],
 ['<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="m9.500 9 5 6"/>',t('Suplementos','Supplements'),t('Qué tomas, cuánto y a qué hora, con avisos.','What you take, how much and when, with reminders.')],
 ['<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8"/>',t('Retos con amigos','Challenges with friends'),t('Mandas un enlace y empezáis a la vez.','Send a link and start together.')],
 ['<path d="M14 3H6v18h12V7ZM14 3v4h4M9 12h6M9 16h6"/>',t('Historial en PDF','History as a PDF'),t('Descárgalo para guardarlo o compartirlo.','Download it to keep or to share.')]]
const privacy=[
 [t('En tu móvil','On your phone'),t('Tus registros se guardan en tu dispositivo. Puedes exportarlos o borrarlos cuando quieras.','Your logs are stored on your device. You can export or delete them at any time.')],
 [t('Copia cifrada','Encrypted backup'),t('Si creas una cuenta, la copia se cifra en tu móvil antes de subir. Nosotros no podemos leerla.','If you create an account, your backup is encrypted on your phone before upload. We cannot read it.')],
 [t('El Coach es opcional','The Coach is optional'),(x=>x[+claude])([t('Si lo activas, envía un resumen de tus datos y las fotos de comida que analices a Google Gemini. En su servicio gratuito, Google puede usarlos para mejorar sus productos.','If you turn it on, it sends a summary of your data and the food photos you analyse to Google Gemini. On its free service, Google may use them to improve its products.'),t('Si lo activas, envía un resumen de tus datos y las fotos de comida que analices a Anthropic (Claude) para responderte.','If you turn it on, it sends a summary of your data and the food photos you analyse to Anthropic (Claude) to answer you.')])]]
const login=`<a href="${app}">${t('Abrir la app','Open app')}</a>`
const guide=archivo(2),support=archivo(1)
const badges=`<!-- Al publicar, sustituir por enlaces a las fichas y las insignias oficiales localizadas sin modificar. -->
<p class="soon">${t('Se abre en el navegador, sin descargar nada. Pronto en App Store y Google Play.','It opens in your browser, nothing to download. Coming soon to the App Store and Google Play.')}</p>`
const faq=[
 [t('¿Es gratis?','Is it free?'),t('Sí. Hoy todo es gratis, sin anuncios y sin tarjeta. El Coach tiene un límite de uso al día. Más adelante será de pago y te avisaremos antes.','Yes. Everything is free today, with no ads and no card. The Coach has a daily usage limit. Later on it will be a paid feature, and we will tell you beforehand.')],
 [t('¿Necesito una cuenta?','Do I need an account?'),t('No para empezar. La necesitas para la copia cifrada, usar varios aparatos, el Coach y apuntar comida con una foto.','Not to start. You need one for the encrypted backup, several devices, the Coach and logging food with a photo.')],
 [t('¿Funciona sin internet?','Does it work offline?'),t('Sí, puedes apuntar comidas, entrenos, peso y sueño. Para el Coach, las fotos de comida y buscar productos nuevos hace falta conexión.','Yes, you can log meals, workouts, weight and sleep. The Coach, meal photos and new product searches need a connection.')],
 [t('¿Cómo la instalo?','How do I install it?'),t('Ábrela en Safari en el iPhone o en Chrome en Android y elige «Añadir a pantalla de inicio». Hazlo antes de apuntar nada y usa siempre ese icono.','Open it in Safari on iPhone or Chrome on Android and choose Add to Home Screen. Do it before you log anything, and always use that icon.')],
 [t('¿Puedo borrar mis datos?','Can I delete my data?'),t('Sí, desde Ajustes. Ahí borras lo que hay en el móvil y también tu cuenta con su copia en la nube.','Yes, from Settings. You can delete what is on your phone and also your account with its cloud backup.')]]
const head=`<link rel="preload" as="font" href="${w}media/montserrat.woff2" type="font/woff2" crossorigin>
<script src="${w}tema.js"></script>
<link rel="stylesheet" href="${w}estilo.css">`;
const offers={'@type':'Offer',price:plans.plans.free.cents/100,priceCurrency:'EUR'}
const social=`<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="${idiomas[lang][1]}">
<meta property="og:site_name" content="WellMaxxing AI">
<meta property="og:image:alt" content="${title}">
<meta name="theme-color" content="#ffffff">`

const foot=`<footer class="wrap"><a href="./">${logo}</a>${login}<a href="${guide}">${t('Instalación','Install')}</a><a href="${support}">${t('Soporte','Support')}</a>
<a href="${legal}#privacy">${t('Privacidad','Privacy')}</a><a href="${legal}#terms">${t('Términos','Terms')}</a>
<small><span>© 2026 ${empresa}</span><a href="mailto:${correo}">${correo}</a></small></footer>`
const header=(pagina,home='')=>`<header class="wrap top">
 <a href="./">${logo}</a>
 <nav id="nav"><a href="${home}#features">${t('Funciones','Features')}</a><a href="${home}#privacidad">${t('Tus datos','Your data')}</a><a href="${home}#faq">${t('Preguntas','FAQ')}</a>${login}</nav>
 <div class="tools"><details class="langs"><summary aria-label="${t('Idioma','Language')}: ${idiomas[lang][0]}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>${lang.toUpperCase()}</summary><div>${codigos.map(l=>`<a lang="${l}" hreflang="${l}"${l===lang?' aria-current="true"':''} href="${w+ruta(l,pagina).replace(/index\.html$/,'')||'./'}">${idiomas[l][0]}</a>`).join('')}</div></details>${theme}<button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="${t("Menú","Menu")}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</header>`
const html=`<!doctype html>
${html0}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${site}media/og-${lang}.jpg">
${social}
<link rel="apple-touch-icon" href="${root}icon-180.png">
<link rel="icon" href="${root}icon-192.png">
<link rel="canonical" href="${url}">
${alternas(paginas[0])}
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:'WellMaxxing AI',applicationCategory:'HealthApplication',operatingSystem:'iOS, Android, Web',description:desc,url,offers,image:site+'media/og-'+lang+'.jpg',inLanguage:lang,screenshot:['hoy','menu','comida','entreno','cuerpo','coach'].map(id=>site+'media/'+lang+'-'+id+'-light.webp')})}</script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})}</script>
${head}
</head>
<body>
<a href="#main" class="skip">${t('Ir al contenido','Skip to content')}</a>
${header(paginas[0])}
<main id="main">
<section class="hero wrap">
 <div class="lead">
  <h1>${t('Comida, entreno y sueño','Food, workouts and sleep')} <em>${t('en una sola app','in one app')}</em></h1>
  <p>${t('Apunta lo que comes, planea tu menú con precios del súper y sigue tus entrenos. Gratis, sin anuncios y sin cuenta para empezar.','Log what you eat, plan your meals with real supermarket prices from Spain and follow your workouts. Free, with no ads and no account needed to start.')}</p>
  <div class="launch">${cta}<a class="guide" href="${guide}">${t('Cómo se instala','How to install')}</a></div>
  ${badges}
  <figure class="qr"><img src="${w}media/app-qr.svg" width="104" height="104" alt="${t('Código QR para abrir la app','QR code to open the app')}"><figcaption>${t('¿Estás en el ordenador? Escanéalo con el móvil.','On a computer? Scan it with your phone.')}</figcaption></figure>
 </div>
 <div class="stage" role="group" aria-label="${t('Pantallas de la app con datos de ejemplo','App screens with sample data')}">
  <div class="phone">${demo.map(([id,,alt],i)=>`<div class="slide${i?'':' on'}">${shot(id,alt,!!i)}</div>`).join('')}</div>
  <div class="dots">${demo.map(([,label],i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join('')}</div>
 </div>
</section>
<div class="wrap" id="features">${areas.map(([id,label,h,...items])=>`
<section class="feature" id="${id}"><div><strong>${label}</strong><h2>${h}</h2>
${items.map(x=>'<p>'+x+'</p>').join('')}
${id==='entreno'?motion:''}</div>
<div class="preview">${phone(id,label+'. '+t('Pantalla con datos de ejemplo','Screen with sample data'))}</div></section>`).join('')}</div>
<section class="wrap block"><h2>${t('Y también','Plus')}</h2><ul class="grid">${extras.map(([icon,h,x])=>`<li><svg aria-hidden="true" viewBox="0 0 24 24">${icon}</svg><h3>${h}</h3><p>${x}</p></li>`).join('')}</ul></section>
<section class="band" id="privacidad"><div class="wrap"><h2>${t('Tus datos son tuyos','Your data is yours')}</h2><ul class="grid three">${privacy.map(([h,x])=>`<li><h3>${h}</h3><p>${x}</p></li>`).join('')}</ul><a class="guide" href="${legal}#privacy">${t('Leer la privacidad','Read the privacy policy')}</a></div></section>
<section class="faq wrap" id="faq"><h2>${t('Preguntas frecuentes','Frequently asked questions')}</h2><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="closing"><h2>${t('Empieza hoy','Start today')}</h2><p>${t('Empiezas sin cuenta y sin tarjeta.','Start without an account or a card.')}</p>${cta}</section>
</main>
${foot}<div class="dock" hidden>${cta}</div>
</body></html>`
return {header,social,html,html0,foot,head,t,w,guide,cta}
}
for(const lang of codigos){
 const {header,social,html,html0,foot,head,t,w,guide,cta}=render(lang)
 write(ruta(lang,paginas[0]),html)
 const enlace=x=>x.replace('{',`<a href="${app}">`).replace('}','</a>')
 for(const [es,eng,title,body] of [
 ['soporte.html','support.html',t('Soporte','Support'),[
  [t('No encuentro mis datos','I can’t find my data'),t('Si tenías cuenta, abre Ajustes, entra con tu correo y tu contraseña y se recuperan. Sin cuenta, los datos solo están en el móvil y en el navegador donde los apuntaste.','If you had an account, open Settings and sign in with your email and password to get them back. Without an account, your data is only on the phone and browser where you logged it.')],
  [t('He olvidado mi contraseña','I forgot my password'),t('En la pantalla de entrar, toca «He olvidado mi contraseña». Ten a mano tu clave de recuperación: sin ella no podemos abrir la copia cifrada.','On the sign-in screen, tap “I forgot my password”. Keep your recovery key at hand: without it we cannot open the encrypted backup.')],
  [t('No me llegan los avisos','I don’t get reminders'),t('En el iPhone, la app tiene que estar en la pantalla de inicio. Ábrela desde ahí, ve a Ajustes, activa los avisos y envía uno de prueba.','On iPhone, the app must be on your home screen. Open it from there, go to Settings, turn on reminders and send a test one.')],
  [t('El escáner no lee el código','The scanner won’t read the barcode'),t('Acerca el código, busca buena luz y mantén el móvil quieto. También puedes escribir los números o buscar el producto por su nombre.','Move closer, find good light and hold your phone still. You can also type the numbers or search for the product by name.')],
  [t('Quiero borrar mi cuenta','I want to delete my account'),t('Entra en la app o en su versión web con tu correo y tu contraseña. Abre Ajustes, ve a tu cuenta y elige «Eliminar mi cuenta y todo lo de la nube». Se borran al momento tu correo, tu copia, tus puntos del ranking y los precios que compartiste. También se apagan los avisos de ese móvil; en otros aparatos, apágalos en cada uno. En el móvil desde el que la borras se quitan también tus fotos de progreso, tus hábitos y los productos escaneados. Lo demás se queda ahí: bórralo en Ajustes con «Borrar todo».','Sign in to the app or its web version with your email and password. Open Settings, go to your account and choose “Delete my account and everything in the cloud”. Your email, backup, ranking points and shared prices are deleted right away. Reminders on that phone are turned off too; on other devices, turn them off on each one. On the phone you delete it from, your progress photos, habits and scanned products are removed too. Everything else stays there: remove it in Settings with “Delete everything”.'),'borrar']
 ].map(([q,a,id])=>`<div class="c"${id?` id="${id}"`:''}><h2>${q}</h2><p>${a}</p></div>`).join('')+`<div class="c"><h2>${t('Escríbenos','Write to us')}</h2><p>${t('Cuéntanos qué ha pasado y en qué móvil.','Tell us what happened and which phone you use.')}</p><p><a href="mailto:${correo}">${correo}</a></p><a class="guide" href="${guide}">${t('Cómo se instala','How to install')}</a></div>`],
 ['instalacion.html','install.html',t('Guía de instalación','Installation guide'),`<p class="sub">${t('Tarda menos de un minuto. Hazlo antes de apuntar nada y usa siempre ese icono.','It takes less than a minute. Do it before you log anything, and always use that icon.')}</p>`+['iPhone','Android'].map((device,i)=>`<section class="install"><div><h2>${device}</h2><ol>
 <li>${i?enlace(t('{Abre la app} en Chrome.','{Open the app} in Chrome.')):enlace(t('{Abre la app} en Safari.','{Open the app} in Safari.'))}</li>
 <li>${i?t('Toca el menú de tres puntos, arriba a la derecha.','Tap the three-dot menu at the top right.'):t('Toca Compartir, el cuadrado con la flecha hacia arriba.','Tap Share, the square with an arrow pointing up.')}</li>
 <li>${i?t('Elige «Añadir a pantalla de inicio» o «Instalar aplicación» y confirma.','Choose Add to Home screen or Install app and confirm.'):t('Baja, elige «Añadir a pantalla de inicio» y confirma.','Scroll down, choose Add to Home Screen and confirm.')}</li></ol></div>
 <svg aria-hidden="true" viewBox="0 0 24 24">${i?'<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>':'<path d="M12 15V3m0 0L8 7m4-4 4 4M8 10H5v11h14V10h-3"/>'}</svg></section>`).join('')],
 ['privacidad.html','privacy.html',t('Términos y privacidad','Terms and privacy'),null]
 ]){
 const file=ruta(lang,[es,eng])
 const description=es==='soporte.html'?t('Ayuda con tus datos, la contraseña, los avisos, el escáner y tu cuenta en WellMaxxing AI.','Help with your data, password, reminders, scanner and account in WellMaxxing AI.'):body===null?t('Consulta las condiciones de uso y cómo se tratan tus registros, copias cifradas y consultas al Coach.','Read the terms of use and how your logs, encrypted backups and coach questions are handled.'):t('Añade WellMaxxing AI a la pantalla de inicio desde Safari en iPhone o Chrome en Android, paso a paso.','Add WellMaxxing AI to your home screen using Safari on iPhone or Chrome on Android, step by step.')

 const main=body===null?lang==='es'?legalEs:lang==='en'?fs.readFileSync('web/'+file,'utf8').match(/<main[\s\S]*?<\/main>/)[0].replace(/<!--\/?email_off-->/g,''):legalEs.replace(/<(h1|h2|p|li)([^>]*)>([\s\S]*?)<\/\1>/g,(_,tag,attrs,x)=>`<${tag}${attrs}>${traduce(lang,x)}</${tag}>`):`<main class="wrap doc" id="main"><h1>${title}</h1>${body}${cta}</main>`
 write(file,`<!doctype html>${html0}<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · WellMaxxing AI</title><meta name="description" content="${description}">
<link rel="canonical" href="${site+limpia(file)}">
${alternas([es,eng])}
<meta property="og:type" content="website"><meta property="og:description" content="${description}">
<meta property="og:url" content="${site+limpia(file)}"><meta property="og:title" content="${title} · WellMaxxing AI"><meta property="og:image" content="${site}media/og-${lang}.jpg">
${social}
<link rel="icon" href="${w}icon-192.png"><link rel="apple-touch-icon" href="${w}icon-180.png">
${head}${body===null?`<script src="${w}ai-policy.js"></script><script defer src="${w}proveedor.js"></script>`:''}</head><body>
<a href="#main" class="skip">${t('Ir al contenido','Skip to content')}</a>
${header([es,eng],'./')}
${main}
${foot}</body></html>`)
 }
}
write('404.html',`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · WellMaxxing AI</title>
<script src="/tema.js"></script><link rel="stylesheet" href="/estilo.css"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-180.png"></head>
<body><main class="wrap lost"><a href="/"><svg class="logo" role="img" aria-label="WellMaxxing AI" viewBox="78 0 902 240"><use href="/logo-wellmaxxing.svg#marca"/></svg></a><h1>Página no encontrada</h1><a class="cta" href="/">Volver a inicio</a><p lang="en">Page not found. <a href="/en/">Back home</a></p></main></body></html>`)
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml')
const lastmod=new Date().toISOString().slice(0,10)
const entries=paginas.flatMap(p=>codigos.map(l=>`<url><loc>${site+limpia(ruta(l,p))}</loc><lastmod>${lastmod}</lastmod>${codigos.map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${site+limpia(ruta(x,p))}"/>`).join('')}</url>`))
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`)
// Avisa si falta o sobra alguna traducción.
for(const l in faltan)console.error('Faltan '+faltan[l].size+' textos en '+l)
for(const l in textos)for(const k in textos[l])if(!usados.has(k))console.error('Sobra en '+l+': '+k.slice(0,60))
if(process.env.TEXTOS)fs.writeFileSync(process.env.TEXTOS,JSON.stringify([...usados],null,1))
if(Object.keys(faltan).length)process.exitCode=1
