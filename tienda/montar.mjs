// Copia la app web a www/ y le añade nativo.js. La app web no se toca: es el mismo index.html.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..'),www=path.join(here,'www');
fs.rmSync(www,{recursive:true,force:true});fs.mkdirSync(www,{recursive:true});
// La lista sale del service worker: lo que la app necesita sin conexión es lo que va dentro.
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),lista=k=>JSON.parse(sw.match(new RegExp('const '+k+'=(\\[.*?\\])'))[1].replaceAll("'",'"'));
const files=[...new Set([...lista('CORE'),...lista('FILES')])].map(f=>f.replace(/^\.\//,'')).filter(Boolean);
for(const f of [...files,'lang','scan-samples.js','precios/precios.json']){const a=path.join(root,f);if(!fs.existsSync(a))throw Error('Falta '+f);fs.mkdirSync(path.dirname(path.join(www,f)),{recursive:true});fs.cpSync(a,path.join(www,f),{recursive:true})}
fs.copyFileSync(path.join(here,'node_modules/@capacitor/core/dist/capacitor.js'),path.join(www,'capacitor.js'));
fs.copyFileSync(path.join(here,'nativo.js'),path.join(www,'nativo.js'));
const {notificationText}=await import('../supabase/functions/push-send/frases.ts');
const langs=['es',...fs.readdirSync(path.join(root,'lang')).map(f=>f.slice(0,2))];
// Una frase por día y por idioma durante 366 días cabe en la lista: se guarda la lista ordenada por día.
const src=fs.readFileSync(path.join(root,'supabase/functions/push-send/frases.ts'),'utf8');
const quotes=JSON.parse(src.slice(src.indexOf('{',src.indexOf('quotes:')+src.slice(src.indexOf('quotes:')).indexOf('=')),src.indexOf('\n};')+2));
for(const l of langs)if(!quotes[l]?.list?.length||!notificationText({kind:'frase',lang:l,name:''},'2026-12-25').body)throw Error('faltan frases en '+l);
fs.writeFileSync(path.join(www,'frases.json'),JSON.stringify(quotes));
const p=path.join(www,'index.html');let h=fs.readFileSync(p,'utf8');
if(!h.includes('<script src="./web/planes.js">'))throw Error('No encuentro dónde añadir nativo.js');
h=h.replace('<script src="./web/planes.js">','<script src="./capacitor.js"></script><script src="./nativo.js"></script><script src="./web/planes.js">').replace('<link rel="manifest" href="manifest.webmanifest">','');
if(!h.includes("default-src 'self';"))throw Error('Falta la política de seguridad en index.html');
h=h.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)/,(_,a,b)=>a+b.replaceAll("'self'","'self' capacitor://localhost"));
fs.writeFileSync(p,h);
console.log('www listo:',fs.readdirSync(www,{recursive:true}).length,'archivos');
