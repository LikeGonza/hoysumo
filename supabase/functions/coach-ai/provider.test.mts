import test from 'node:test';
import assert from 'node:assert/strict';
import {provider,callProvider,messages,reserveTokens} from './provider.ts';
import {mealRequest,mealResult} from './meal.ts';
const out=(mealRequest('arroz') as any).out;
const a={key:'mock',p:'anthropic',stream:true,model:'fake',out};
const stream=async(events:any[])=>{
 const r=await callProvider(a,async()=>new Response([...events,{type:'message_stop'}].map(e=>'data: '+JSON.stringify(e)+'\n\n').join('')));
 return r.text()
};
test('default',()=>assert.equal(provider('unknown'),'gemini'));
test('missing key',()=>assert.rejects(callProvider({...a,key:''},async()=>assert.fail())));
test('budget before send',()=>assert.ok(reserveTokens(out)>4500));
test('no prefill',()=>assert.throws(()=>messages({...out,contents:[{role:'model',parts:[]}]},true)));
test('chat sin razonamiento con techo de 700',()=>{
 const b=messages(out,true);
 assert.equal(b.max_tokens,700);
 assert.deepEqual(b.thinking,{type:'disabled'});
 assert.ok(!b.system.includes('arroz'));
 for(const k of ['temperature','top_p','top_k'])assert.ok(!(k in b));
});
test('Descríbelo sin razonamiento conserva su límite JSON',()=>{
 const b=messages(out,false);
 assert.equal(b.max_tokens,out.generationConfig.maxOutputTokens);
 assert.deepEqual(b.thinking,{type:'disabled'});
 for(const k of ['temperature','top_p','top_k'])assert.ok(!(k in b));
});
test('stream',async()=>assert.match(await stream([{delta:{type:'text_delta',text:'Hola'}},{type:'message_delta',usage:{input_tokens:12,output_tokens:2}}]),/totalTokenCount":14/));
test('tool',async()=>assert.match(await stream([{type:'content_block_start',content_block:{type:'tool_use',name:'log'}},{type:'content_block_stop'}]),/functionCall/));
test('refusal',async()=>assert.match(await stream([{type:'message_delta',delta:{stop_reason:'refusal'}}]),/No puedo/));
for(const status of [429,529])test('retry '+status,async()=>{let n=0;const r=await callProvider(a,async()=>{n++;return new Response('private',{status})});assert.equal(n,2);assert.equal(r.status,429);assert.equal(await r.text(),'')});
test('meal',async()=>{const r=await callProvider({...a,stream:false},async()=>Response.json({content:[{type:'text',text:JSON.stringify({items:[{name:'arroz',qty:1,unit:'g',kcal:2,p:0,c:0,f:0}]})}]}));assert.equal((await mealResult(r.body)).length,1)});
test('image',()=>assert.match(JSON.stringify(messages({...out,contents:[{role:'user',parts:[{inline_data:{data:'fake'}}]}]},false)),/image\/jpeg/));
test('foto: mantiene 1000 tokens de margen total y pensamiento por defecto',()=>{
 const image={contents:[{role:'user',parts:[{inline_data:{data:'fake'}}]}],
   generationConfig:{maxOutputTokens:1000,responseMimeType:'application/json'}};
 const b=messages(image,false);
 assert.equal(b.max_tokens,1000);
 assert.ok(b.max_tokens>messages(out,true).max_tokens);
 assert.ok(!('thinking' in b));
});
