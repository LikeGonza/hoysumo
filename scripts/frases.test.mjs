// Desde la raíz: node scripts/frases.test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {notificationText} from '../supabase/functions/push-send/frases.ts';
import {cleanReminders} from '../supabase/functions/push-subscribe/reminders.ts';

execFileSync(process.execPath,['scripts/frases.mjs','--check']);
const html=readFileSync('index.html','utf8');
const src=html.slice(html.indexOf('const FRASES='),html.indexOf('const fraseCard='));
const loader=html.slice(html.indexOf('const escRe='),html.indexOf('function trStr('));
const getApp=new Function('LANG','dict','let DICT=null,PATS,SUBRE;const TC=new Map(),LOC=()=>LANG;'+loader+src+'\nif(dict)setDict(Object.fromEntries(dict));return fraseDelDia;');
const base={kind:'frase',id:'frase',t:'09:00'};
const fixed={id:'h-peso',t:'07:30',title:'Aviso',body:'Texto'};
assert.deepEqual(cleanReminders([fixed]),[fixed]);
assert.deepEqual(notificationText(fixed,'2026-01-01'),{title:fixed.title,body:fixed.body});
assert.deepEqual(cleanReminders([null,{...base,lang:'constructor'},{...base,lang:'en',t:'24:00'}]),[]);
assert.equal(cleanReminders([...Array(20).fill(fixed),{...base,lang:'en'},{...base,lang:'en'}]).length,15);
assert.equal(cleanReminders([{...base,lang:'es',name:'Ana🌿 Segundo'}])[0].name,'Ana');
let total=0;
for(const lang of 'es en fr de it pt no ru ar zh'.split(' ')){
  const dict=lang==='es'?null:new Map(Object.entries(JSON.parse(readFileSync('lang/'+lang+'.json','utf8'))));
  const app=getApp(lang,dict);
  for(const name of ['','Luz','Luz 🌙','🌙','Á'.repeat(60),'نور','雨']){
    const [r]=cleanReminders([{...base,name,lang}]);
    assert.ok([...r.name].length<=30);
    for(let i=0;i<48;i++){
      const date=new Date(Date.UTC(2026,2,10+i)).toISOString().slice(0,10);
      const msg=notificationText(r,date);
      assert.equal(msg.title,'💬 '+(dict?.get('Frase del día')||'Frase del día'));
      assert.equal(msg.body,app(date,name));
      assert.doesNotMatch(msg.body,/[{}]|^[,،，]/u);
      total++;
    }
  }
}
console.log(total,'comparaciones correctas, 10 idiomas');
