// Pruebas de «varios aparatos»: varios móviles de mentira comparten una copia cifrada en memoria.
// Se ejecuta dentro de la app desde tests.html. Devuelve [nombre, bien].
(async()=>{const keep={cToken,cApi,pushResync,cEnc,confirm:window.confirm,ob,tab,S,mem:syMem,raw:lastRaw,ls:Object.entries(localStorage)};
try{
const out=[],fail=[];let row=null,offline=false,lose=false,puts=0;
const ok=(n,x)=>{(x?out:fail).push(n)};
const dek=cb64(crypto.getRandomValues(new Uint8Array(32)));window.confirm=()=>true;ob=null;tab='hoy';document.querySelectorAll('dialog').forEach(x=>{x.close();x.remove()});render();
cToken=async()=>'t';pushResync=()=>{};
cApi=async(p,o={})=>{if(offline)throw Error('Failed to fetch');const m=o.method||'GET';
 if(m==='GET')return row?[p.includes('select=iv,rev')?{iv:row.iv,rev:row.rev}:{...row}]:[];
 if(m==='POST'){if(row)throw Object.assign(Error('dup'),{status:409});row={...o.body};puts++;return[{...row}]}
 if(m==='PATCH'){const rev=+p.match(/rev=eq\.(\d+)/)[1],iv=p.match(/iv=eq\.([^&]+)/);if(!row||row.rev!==rev||iv&&decodeURIComponent(iv[1])!==row.iv)return[];row={...row,...o.body};puts++;if(lose){lose=false;throw Error('Failed to fetch')}return[{...row}]}};
const KS=[KEY,CK,CK+'_m',CK+'_d',PV];let dev={},cur='';
const on=n=>{if(cur)dev[cur]={s:S,k:KS.map(k=>localStorage.getItem(k)),mem:syMem};cur=n;const d=dev[n]||{s:norm({}),k:[]};S=d.s;KS.forEach((k,i)=>d.k[i]==null?localStorage.removeItem(k):localStorage.setItem(k,d.k[i]));syMem=d.mem||null;lastRaw=localStorage.getItem(KEY);cl.pending=null;cl.step='';clearTimeout(cTimer);syTouch=0};
const keep=()=>{save();clearTimeout(cTimer)};
const sync=async()=>{clearTimeout(cTimer);syTouch=0;await cloudSync();clearTimeout(cTimer)};
const D=today(),Y=addDays(D,-1);
const W=(id,o={})=>({id,date:D,type:'gym',sport:'gym',name:id,dur:30,exercises:[],...o}),F=(id,kcal=100)=>({id,date:D,time:'10:00',meal:'comida',items:[{name:id,g:100,kcal,p:1,c:1,f:1}]});
const start=async(seed={},names=['m','i'])=>{dev={};cur='';KS.forEach(k=>localStorage.removeItem(k));syMem=null;row=null;offline=false;
 on(names[0]);S=norm({workouts:[W('w0')],food:[F('f0')],...seed});keep();cloudSet({at:'t',exp:9e15,uid:'u',dek,vault:{v:2}});await cloudUpload();clearTimeout(cTimer);
 for(const n of names.slice(1)){on(n);S=norm({});cloudSet({at:'t',exp:9e15,uid:'u',dek,vault:{v:2}});const d=await syncRead(row,cunb64(dek));clApply(d,row,dek);clearTimeout(cTimer)}};
const settle=async(names=['m','i'])=>{for(let r=0;r<3;r++)for(const n of names){on(n);await sync()}};
const sig=()=>JSON.stringify(Object.entries(syncSig(syncUnits(S))).sort());
const same=(names=['m','i'])=>new Set(names.map(n=>{on(n);return sig()})).size===1;
const ids=a=>S[a].map(x=>x.id).sort().join();
const T=async(n,f)=>{try{await f()}catch(e){fail.push(n+' EXC '+e.stack.slice(0,300))}};
await T('b1',async()=>{await start();on('m');S.food.push(F('fm'));keep();on('i');S.workouts.push(W('wi'));keep();await settle();ok('comida en uno y entreno en otro: en los dos',same()&&ids('food')==='f0,fm'&&ids('workouts')==='w0,wi');const n=puts;await settle();ok('sin cambios no se sube nada mas',puts===n)});
await T('b2',async()=>{await start();on('m');S.workouts[0].dur=40;keep();syncMark();await new Promise(r=>setTimeout(r,5));on('i');S.workouts[0].dur=50;keep();syncMark();on('m');await sync();on('i');await sync();await settle();on('m');ok('mismo entreno en los dos: gana el ultimo (ipad)',same()&&(on('m'),S.workouts[0].dur===50))
 ;await start();on('i');S.workouts[0].dur=50;keep();syncMark();await new Promise(r=>setTimeout(r,5));on('m');S.workouts[0].dur=40;keep();syncMark();on('m');await sync();on('i');await sync();await settle();on('i');ok('gana el ultimo aunque suba primero (movil)',S.workouts[0].dur===40&&same())});
await T('b3',async()=>{await start();on('m');S.food=[];keep();await settle();on('i');ok('borrado en uno, borrado en el otro',!S.food.length&&same())});
await T('b4',async()=>{await start();on('m');S.food=[];keep();syncMark();await new Promise(r=>setTimeout(r,5));on('i');S.food[0].items[0].kcal=300;keep();syncMark();await settle();on('m');ok('borrado y luego editado en otro: se queda la edicion',S.food[0]?.items[0].kcal===300&&same())
 ;await start();on('i');S.food[0].items[0].kcal=300;keep();syncMark();await new Promise(r=>setTimeout(r,5));on('m');S.food=[];keep();syncMark();await settle();on('i');ok('editado y luego borrado en otro: borrado',!S.food.length&&same())});
await T('b5',async()=>{await start({water:{[D]:500}});on('m');S.water[D]+=250;keep();on('i');S.water[D]+=500;keep();await settle();on('m');ok('agua en los dos: se suma 1250, sale '+S.water[D],S.water[D]===1250&&same());
 on('m');S.water[D]+=250;keep();lose=true;await sync();S.water[D]+=250;keep();await sync();ok('agua con respuesta perdida no se cuenta doble '+S.water[D],S.water[D]===1750);
 S.water[D]+=100;keep();lose=true;await sync();on('i');await sync();S.water[D]+=100;keep();await sync();on('m');S.water[D]+=50;keep();await sync();await settle();on('i');ok('agua: respuesta perdida y el otro encima '+S.water[D],S.water[D]===2000&&same())});
await T('b6',async()=>{await start({supps:[{id:'s1',name:'Creatina',slot:'manana'},{id:'s2',name:'Zinc',slot:'noche'}],habits:[{id:Object.keys(habitList())[0],start:Y,days:[]},{id:Object.keys(habitList()).find(k=>!['weight','bed','water','dinner'].includes(k)),start:Y,days:[]}]});
 on('m');S.suppLog[D]={s1:true};S.habits[1].days.push(D);keep();on('i');S.suppLog[D]={s2:true};S.habits[1].days.push(Y);S.checkins.push({id:'a',date:D,mood:4});keep();on('m');S.checkins.push({id:'b',date:D,energy:3});keep();await settle();on('m');
 ok('suplementos y habitos del mismo dia juntos',S.suppLog[D].s1&&S.suppLog[D].s2&&S.habits[1].days.length===2&&same());on('m');ok('chequeo del mismo dia: energia y animo juntos',S.checkins.length===1&&S.checkins[0].mood===4&&S.checkins[0].energy===3);
 on('m');S.supps.push({id:'x1',name:'Magnesio',slot:'noche',dose:'',form:'',unit:'',amt:null});S.suppLog[D].x1=true;keep();on('i');S.supps.push({id:'x2',name:'magnesio',slot:'noche',dose:'',form:'',unit:'',amt:null});keep();await settle();on('i');ok('mismo suplemento creado en los dos: uno solo y marcado',S.supps.filter(s=>pKey(s.name)==='magnesio').length===1&&S.suppLog[D][S.supps.find(s=>pKey(s.name)==='magnesio').id]&&same())});
await T('b7',async()=>{await start({weights:[{id:'p1',date:Y,kg:80}]});on('m');S.weights.push({id:'a1',date:D,kg:79});keep();syncMark();await new Promise(r=>setTimeout(r,5));on('i');S.weights.push({id:'a2',date:D,kg:78});keep();syncMark();await settle();on('m');ok('peso del mismo dia en los dos: uno, el ultimo',S.weights.length===2&&S.weights.find(x=>x.date===D).kg===78&&same())});
await T('b8',async()=>{await start();on('m');offline=true;for(let k=0;k<20;k++){S.food.push(F('off'+k));keep();await sync()}offline=false;on('i');S.workouts.push(W('on1'));S.goals.kcal=2200;keep();await sync();on('m');S.goals.protein=180;keep();await settle();on('i');ok('dias sin conexion: no se pierde nada',S.food.length===21&&S.workouts.length===2&&S.goals.kcal===2200&&S.goals.protein===180&&same())});
await T('b9',async()=>{await start();on('m');row=null;S.food.push(F('z'));keep();await sync();await sync();ok('copia borrada en otro: no se recrea sola',row===null&&cloudLoad().gone&&S.food.length===2&&!!cloudNotice());await A.clreup();ok('volver a subirla',!!row&&!cloudLoad().conflict)});
await T('b10',async()=>{await start();on('i');S=norm({});keep();cloudSet({initial:false});const v=row.iv;await sync();ok('aparato vacio no toca la nube',row.iv===v)});
await T('b11',async()=>{await start();const o=cb64(crypto.getRandomValues(new Uint8Array(32)));const e=await cEnc(JSON.stringify({weights:[],workouts:[]}),cunb64(o));row={...row,...e,rev:row.rev+1};const v=row.iv;on('m');S.food.push(F('q'));keep();await sync();ok('otra clave: no pisa y avisa',row.iv===v&&syncPaused(cloudLoad())&&!!cloudNotice()&&cloudCard().includes('acshowlogin')&&S.food.length===2)});
await T('b12',async()=>{await start();on('m');S.food.push(F('nuevo'));keep();await sync();on('i');S.workouts.push(W('viejo'));keep();cloudSet({conflict:true});localStorage.removeItem(CK+'_m');syMem=null;localStorage.setItem(CK+'_d','1');await sync();await settle();on('i');ok('pausa antigua se arregla sola uniendo',ids('food')==='f0,nuevo'&&ids('workouts')==='viejo,w0'&&!cloudLoad().conflict&&same())});
await T('b13',async()=>{await start();on('m');S.food=[];S.workouts.push(W('n'));keep();await sync();on('i');localStorage.removeItem(CK+'_m');syMem=null;await sync();ok('recien actualizado y sin cambios: toma la nube con sus borrados',!S.food.length&&S.workouts.length===2)});
await T('b14',async()=>{await start();on('i');S.food.push(F('mia'));keep();await sync();on('m');const old=norm({workouts:[W('restaurado')]});S=old;keep();await A.clforce(null,true);await settle();on('i');ok('restaurar una copia y reemplazar la nube llega a todos',ids('workouts')==='restaurado'&&!S.food.length&&same())});
await T('b15',async()=>{await start();on('n');S=norm({workouts:[W('propio')],food:[F('fp')],created:'2020-01-01T00:00:00Z'});keep();const d=await syncRead(row,cunb64(dek));cloudSet({at:'t',exp:9e15,uid:'u',stage:'login'});cl.pending={d,row,dek};cl.step='restore';ok('tarjeta ofrece juntar',cloudCard().includes('clmerge'));A.clmerge();await new Promise(r=>setTimeout(r,300));await settle(['n','m','i']);on('i');ok('juntar al entrar: todo en los tres',ids('workouts')==='propio,w0'&&ids('food')==='f0,fp'&&same(['n','m','i']))});
await T('b16',async()=>{await start();on('m');S.food.push(F('a'));keep();const ce=cEnc;cEnc=async(...a)=>{cEnc=ce;const r=await ce(...a);S.food.push(F('b'));keep();return r};await cloudUpload();clearTimeout(cTimer);ok('apuntar mientras sube: queda pendiente',!!localStorage.getItem(CK+'_d'));await settle();on('i');ok('y llega',S.food.length===3)});
await T('b17',async()=>{await start();on('m');S.food.push(F('a'));keep();await sync();on('i');const i=document.createElement('dialog');i.setAttribute('open','');document.body.append(i);await sync();const a=S.food.length;i.remove();await sync();ok('con una ventana abierta no se toca; al cerrarla llega',a===1&&S.food.length===2)});
await T('b18',async()=>{await start({shop:{items:[{name:'Pan'}]},cycle:{on:true,periods:[{start:Y}],days:{}}});on('m');S.shop.items[0].done=true;S.shop.items.push({id:'l1',name:'Leche',qty:1,done:false,code:null,n100:null});S.cycle.days[D]={pain:2};keep();on('i');S.shop.items.push({id:'l2',name:'leche',qty:2,done:false,code:null,n100:null});S.cycle.days[D]={flow:1};S.routine=normRoutine([{day:2,name:'Pierna',exercises:[{name:'Sentadilla'}]}]);keep();await settle();on('m');ok('lista de la compra, ciclo y rutina',S.shop.items.length===2&&S.shop.items[0].done&&S.cycle.days[D].pain===2&&S.cycle.days[D].flow===1&&S.routine.length===1&&same())});
await T('b19',async()=>{await start();on('m');row={...row,rev:row.rev+1,vault:{v:2,x:1}};S.food.push(F('a'));keep();await sync();ok('cambio de contrasena en otro: sigue subiendo',!cloudLoad().conflict&&cloudLoad().vault.x===1&&!localStorage.getItem(CK+'_d'))});
await T('b20',async()=>{const org=Storage.prototype.setItem;try{await start();on('m');const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===CK+'_m')throw Error('quota');return set.call(this,k,v)};S.food.push(F('a'));keep();await sync();const r1=!localStorage.getItem(CK+'_d');Storage.prototype.setItem=set;on('i');S.food.push(F('b'));keep();await sync();const before=S.food.length;Storage.prototype.setItem=function(k,v){if(k===KEY)throw Error('quota');return set.call(this,k,v)};Storage.prototype.setItem=set;ok('sin espacio para la marca: sigue sincronizando '+before,r1&&before===3)}finally{Storage.prototype.setItem=org}});
// azar: 3 aparatos, 60 rondas, comparado con un modelo
await T('azar',async()=>{for(let seed=1;seed<=8;seed++){let z=seed*7919;const rnd=n=>{z=(z*1103515245+12345)&0x7fffffff;return(z>>8)%n};const N=['m','i','p'];await start({water:{[D]:0},supps:[{id:'s1',name:'A',slot:'manana'}]},N);let water=0,add=new Set(['f0']),del=new Set(),n=0;
 for(let r=0;r<50;r++){on(N[rnd(3)]);const a=rnd(9);
  if(a<3){const id='q'+seed+'_'+n++;S.food.push(F(id));add.add(id);keep()}
  else if(a===3&&S.food.length){const g=S.food.splice(rnd(S.food.length),1)[0];del.add(g.id);keep()}
  else if(a===4){const v=100*(1+rnd(5));S.water[D]=(S.water[D]||0)+v;water+=v;keep()}
  else if(a===5){S.suppLog[D]={...(S.suppLog[D]||{}),s1:!!rnd(2)};S.goals.kcal=2000+rnd(500);keep()}
  else{if(rnd(6)===0)lose=true;if(rnd(6)===0)offline=true;await sync();offline=false;lose=false}
 }
 await settle(N);on('m');const want=[...add].filter(x=>!del.has(x)).sort().join();
 if(!same(N)){const q=N.map(n=>{on(n);return syncSig(syncUnits(S))});const K=[...new Set(q.flatMap(Object.keys))].filter(k=>new Set(q.map(x=>x[k])).size>1);const nm=[...syncUnits(S)].filter(x=>K.includes(x[1].k)).map(x=>x[0]);fail.push('azar '+seed+': no convergen '+K+' '+nm)}on('m');if(ids('food')!==want)fail.push('azar '+seed+' comida: '+ids('food')+' / '+want);if(S.water[D]!==water)fail.push('azar '+seed+' agua '+S.water[D]+'/'+water);const p=puts;await settle(N);if(puts!==p)fail.push('azar '+seed+' ping-pong')}
 out.push('azar: tres aparatos, 400 pasos')});
{const {D,f,b,can}=(()=>{const D=today(),Y=addDays(D,-1),ex=[{name:'Press',sets:[{kg:50,reps:8}]}],hid=Object.keys(habitList()).slice(0,3);
const full=()=>norm({created:'2026-01-01T00:00:00Z',userName:'Ana',coachName:'Leo',planVisited:true,planSeen:D,photoNo:Y,easy:{date:D,on:true},plan:{at:D,seed:7},showPhrase:false,haptics:false,burnAdd:true,showWater:true,nuevoCampo:{a:1},
 weights:[{id:'p1',date:Y,kg:80,waist:85},{id:'p2',date:D,kg:79.5},{id:'p3',date:D,kg:79}],workouts:[{id:'w1',date:D,type:'gym',sport:'gym',name:'Torso',dur:40,exercises:ex},{id:'w2',date:D,type:'gym',sport:'running',dist:5}],
 sleep:[{id:'s1',date:D,bed:'23:00',wake:'07:00',q:4}],food:[{id:'f1',date:D,time:'10:00',meal:'comida',items:[{name:'Arroz',g:100,kcal:130,p:2,c:28,f:0}]}],checkins:[{id:'c1',date:D,energy:4,mood:3},{id:'c2',date:Y,stress:2}],
 supps:[{id:'z1',name:'Zinc',slot:'noche'},{id:'z2',name:'Creatina',slot:'manana',added:Y}],suppLog:{[D]:{z1:true,z2:false},[Y]:{z2:true}},habits:hid.map((id,i)=>({id,start:Y,at:'22:00',days:i?[Y,D]:[]})),ownAlerts:[{id:'u-abc',title:'Pastilla',t:'09:00',days:[1,2],on:true}],
 remind:{manana:'08:10',noche:'off'},goals:{kcal:2100,protein:140,water:2500},profile:{name:'Ana',sex:'f',height:170,weight:80,birthYear:1990,sports:['gym'],trainDays:[1,3],diet:'x'},routine:[{day:1,name:'A',exercises:[{name:'Press'}]},{day:3,name:'B',exercises:[{name:'Remo'}]}],
 skips:[Y],badgesSeen:['a','hw:1'],allergies:['gluten'],extraAllergies:['Kiwi'],cycle:{on:true,coach:true,set:{len:29,plen:4},periods:[{id:'c',start:addDays(D,-30),end:addDays(D,-26)}],days:{[D]:{flow:1,sym:['acne'],note:'x|y'}}},
 chat:[{role:'user',content:'hola'},{role:'assistant',content:'qué tal'}],tpl:[{id:'t1',name:'P',sport:'gym',exercises:ex}],rank:{on:true,nick:'Ana_1',since:'2026-12-01',uid:'u'},retos:[{id:'reto1',k:'water',goal:5,days:7,start:D,me:'aaaa',fr:{bbbb:{n:'Leo',c:2}}}],
 supNo:{zinc:D},naps:{[D]:20},water:{[D]:750,[Y]:0},exerciseBook:[{key:'mi press',name:'Mi press',sport:'gym'}],shop:{stores:['Mercadona','El | raro'],store:'El | raro',share:true,items:[{id:'i1',name:'Pan',qty:2,done:true},{id:'i2',name:'Leche'}],history:[{name:'Pan',count:3,own:true}],prices:{'pan|x':{'El | raro':{p:1.2,d:D}}}},prod:{'8410000000001':{name:'Galleta',kcal:400}}});
const can=s=>{const c=JSON.parse(JSON.stringify(cloudPayload(s)));for(const k of ['checkins'])c[k].sort((a,b)=>a.date<b.date?-1:1);return syTxt(c)};
const f=full(),u=syncUnits(f),b=syncBuild([...u].map(([k,x])=>[k,x.v]),norm({badgesSeen:null}));
return{D,f,b,can}})();
 ok('trocear y recomponer no pierde ningún tipo de dato',can(f)===can(b));
 ok('leer dos veces no cambia nada',can(norm(JSON.parse(JSON.stringify(f))))===can(f))}
return[...out.map(n=>[n,true]),...fail.map(n=>[n,false])]
}finally{clearTimeout(cTimer);cToken=keep.cToken;cApi=keep.cApi;pushResync=keep.pushResync;cEnc=keep.cEnc;window.confirm=keep.confirm;localStorage.clear();for(const [k,v] of keep.ls)localStorage.setItem(k,v);
 document.querySelectorAll('dialog').forEach(x=>{x.close();x.remove()});cl.pending=null;cl.step='';cl.err='';syMem=keep.mem;lastRaw=keep.raw;S=keep.S;ob=keep.ob;tab=keep.tab;render()}
})()
