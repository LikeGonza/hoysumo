// Desde la raíz: node scripts/frases.mjs [--check]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const app = readFileSync('index.html','utf8');
const keys = JSON.parse(app.match(/^const FRASES=(\[.*\]);/m)[1]);
assert.equal(keys.length,48);
const languages = 'es en fr de it pt no ru ar zh'.split(' ');
const entries = {};
for (const lang of languages) {
  const d = lang==='es' ? {} : JSON.parse(readFileSync('lang/'+lang+'.json','utf8'));
  const get = k => {
    const s = lang==='es' ? k : d[k];
    assert.ok(s && s.includes('{n}')===k.includes('{n}'),lang+' · '+k);
    return s;
  };
  entries[lang]={title:get('Frase del día'),list:keys.map(get)};
}
const source = app.slice(app.indexOf('function phraseName('),app.indexOf('function fraseDelDia('));
const generated = '// Generado con node scripts/frases.mjs. No editar a mano.\n';
function output(name,text){
  const file='supabase/functions/'+name;
  if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),text.replaceAll('\r\n','\n'));
  else writeFileSync(file,text);
}
if (!process.argv.includes('--check')) mkdirSync('supabase/functions/_shared',{recursive:true});
output('_shared/phrase.ts',generated+'export '+source.replace('value)','value: unknown)')+
  'export const validLanguage = (lang: unknown): lang is string => typeof lang === "string" && '+JSON.stringify(languages)+'.includes(lang);\n');
output('push-send/frases.ts',generated+
  'import { phraseName, validLanguage } from "../_shared/phrase.ts";\n'+
  'const quotes: Record<string,{title:string,list:string[]}> = '+JSON.stringify(entries,null,2)+';\n'+
  String.raw`
type Reminder = {kind?: string; title?: string; body?: string; lang?: unknown; name?: unknown};
export function notificationText(r: Reminder, date: string) {
  if (r.kind !== "frase") return {title:r.title, body:r.body || ""};
  const lang = validLanguage(r.lang) ? r.lang : "es";
  const {title,list} = quotes[lang];
  const name = phraseName(r.name);
  // Fecha local de la suscripción, contada en días UTC como en la app.
  const day = Date.parse(date+"T00:00:00Z") / 86400000;
  let hash = 0;
  for (const c of name) hash += c.codePointAt(0)!;
  const template = list[((day*7+hash)%list.length+list.length)%list.length];
  const text = name ? template.replace("{n}",name) : template.replace(/^\{n\}[,،，]\s*|[,،，]\s*\{n\}/gu,"").trim();
  return {title:"💬 "+title,body:text.charAt(0).toLocaleUpperCase(lang)+text.slice(1)};
}
`);
