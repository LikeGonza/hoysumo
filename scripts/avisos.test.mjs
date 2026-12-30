import assert from "node:assert/strict";
import { matchesDay, localNow, localWindow, dueDate, sentMark } from "../supabase/functions/push-send/calendar.ts";
import { cleanReminders } from "../supabase/functions/push-subscribe/reminders.ts";
const at = new Date("2026-03-29T01:30Z");
const es = localNow("Europe/Madrid",at), us = localNow("America/New_York",at);
assert.equal(es.min,210);
assert.ok(matchesDay(es.date,[0]) && !matchesDay(us.date,[0]) && matchesDay(us.date,[6]));
assert.ok(matchesDay(us.date));
for(const h of ["00","01"])assert.equal(localNow("Europe/Madrid",new Date("2026-10-25T"+h+":30Z")).min,150);
const r={id:"u-1",kind:"custom",title:"a".repeat(45),t:"15:30",body:"b".repeat(140),days:[1,6]};
for(const bad of [{days:[7]},{days:[]},{id:"bad"},{t:"24:00"}]) assert.equal(cleanReminders([{...r,...bad}]).length,0);
const rows=cleanReminders(Array.from({length:15},(_,i)=>({...r,id:"u-"+i})));
assert.equal(rows.length,10);
assert.equal(rows[0].title.length,40);
assert.equal(rows[0].body.length,120);
// Un minuto suelto: la ventana de los cinco anteriores del mismo día.
const isDue=(r,now,sent)=>dueDate(r,Array.from({length:6},(_,i)=>({date:now.date,min:now.min-i})),sent);
const now={date:"2026-12-23",min:21*60+31},av={id:"h-comida",t:"21:30"};
assert.ok(isDue(av,now,{}));
assert.ok(!isDue(av,now,{"h-comida":sentMark(now.date,"21:30")}));
assert.ok(!isDue(av,now,{"h-comida":now.date}));
assert.ok(isDue(av,now,{"h-comida":sentMark(now.date,"20:00")}),"si cambia la hora, vuelve a salir");
assert.ok(!isDue({...av,t:"21:25"},now,{}) && !isDue({...av,t:"21:32"},now,{}));
// Aviso con fecha: espera hasta ese día y luego sale cada semana. 2026-12-23 es miércoles.
const f={id:"u-chequeo",t:"21:30",days:[3]};
assert.ok(isDue({...f,from:"2026-12-23"},now,{}) && isDue({...f,from:"2026-12-16"},now,{}) && !isDue({...f,from:"2026-12-30"},now,{}));
assert.equal(cleanReminders([{...r,from:"2027-01-25"}])[0].from,"2027-01-25");
assert.ok(!("from" in cleanReminders([r])[0]));
for(const from of ["2027-13-01","<b>",5,null]) assert.equal(cleanReminders([{...r,from}]).length,0);
const hit=(t,iso,tz="Europe/Madrid",x={},sent={})=>dueDate({id:"a",t,...x},localWindow(tz,new Date(iso)),sent);
// 23:59 con retraso: cuenta para el día anterior, también en días de la semana y fechas.
assert.equal(hit("23:59","2026-12-23T23:00Z"),"2026-12-23");
assert.equal(hit("23:59","2026-12-23T23:03Z","Europe/Madrid",{days:[3],until:"2026-12-23"}),"2026-12-23");
assert.equal(hit("23:59","2026-12-23T23:04Z"),"");
assert.equal(hit("23:59","2026-12-23T23:01Z","Europe/Madrid",{},{a:"2026-12-23 23:59"}),"");
assert.equal(hit("00:00","2026-12-23T23:00Z"),"2026-12-24");
// Una cita: solo su día.
assert.equal(hit("10:00","2026-12-30T09:00Z","Europe/Madrid",{from:"2026-12-23",until:"2026-12-23"}),"");
// Marzo: las 02:30 no existen y sale a las 03:00. Octubre: las 02:30 pasan dos veces y sale una.
assert.equal(hit("02:30","2026-03-29T00:59Z"),"");
assert.equal(hit("02:30","2026-03-29T01:00Z"),"2026-03-29");
assert.equal(hit("03:00","2026-03-29T01:00Z"),"2026-03-29");
assert.equal(hit("02:30","2026-10-25T00:30Z"),"2026-10-25");
assert.equal(hit("02:30","2026-10-25T01:30Z","Europe/Madrid",{},{a:"2026-10-25 02:30"}),"");
assert.equal(hit("00:30","2026-04-23T22:00Z","Africa/Cairo"),"2026-04-24");
// Un día entero minuto a minuto: cada hora sale exactamente una vez.
for(const [tz,day] of [["Europe/Madrid","2026-03-29"],["Europe/Madrid","2026-10-25"],["Africa/Cairo","2026-04-24"],["Asia/Kolkata","2026-06-01"]])for(const t of ["00:00","00:30","02:30","03:00","12:00","23:59"]){
  const sent={},out=[];for(let i=0;i<60*40;i++){const w=localWindow(tz,new Date(Date.parse(day+"T00:00Z")-14*36e5+i*6e4)),d=dueDate({id:"a",t},w,sent);if(d){sent.a=sentMark(d,t);out.push(d)}}
  assert.equal(out.filter(d=>d===day).length,out.includes(day)?1:0,tz+day+t);assert.equal(new Set(out).size,out.length,tz+day+t);assert.ok(out.includes(day),tz+" "+day+" "+t);
}
// Muchos suplementos no echan a los hábitos.
const many=cleanReminders([...Array.from({length:30},(_,i)=>({id:"s-manana-"+i,t:"08:00",title:"S"})),...["peso","agua1","comida"].map(k=>({id:"h-"+k,t:"09:00",title:"H"}))]);
assert.equal(many.length,15);
assert.equal(cleanReminders([{...r,until:"2027-01-25"}])[0].until,"2027-01-25");
assert.ok(!("until" in cleanReminders([{...r,until:"x"}])[0]));
console.log("Calendario y límites OK");
