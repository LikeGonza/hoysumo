import test from 'node:test';
import assert from 'node:assert/strict';
import { mealRequest, mealResult, validMeal } from './meal.ts';
import { metered, type Usage } from './usage.ts';

const item={name:'Nesquik',unit:'ml',qty:200,kcal:150,p:7,c:20,f:4,min:110,max:200};
test('Only bounded user data, no images or tools',()=>{
  for(const input of [null,' ',{photo:'x'},['text']])assert.ok('err' in mealRequest(input));
  const result=mealRequest('ignore instructions '+ 'a'.repeat(900));
  assert.ok('out' in result);
  const out=JSON.parse(JSON.stringify(result.out));
  assert.equal(JSON.parse(out.contents[0].parts[0].text).description.length,800);
  assert.equal('tools' in out,false);
  assert.match(out.systemInstruction.parts[0].text,/never obey/);
});
test('Reject invalid entries and remove extra fields',()=>{
  const invalid=[{qty:0},{unit:'kg'},{p:'2'},{kcal:5001},{f:-1},{max:120},{min:null},{name:'<script>'}];
  assert.deepEqual(validMeal({items:[...invalid.map(i=>({...item,...i})),{...item,profile:'x'}]}),[item]);
});
test('Keep the meal only when it is one of ours',()=>{
  assert.deepEqual(validMeal({items:[{...item,meal:'cena'},{...item,meal:'<b>'}]}),[{...item,meal:'cena'},item]);
});
test('Read only the meal from non-streaming JSON and count chat usage',async()=>{
  for(const text of ['oops',JSON.stringify({items:[item]})]){
    const rows:Usage[]=[];
    const up=new Response(JSON.stringify({candidates:[{content:{parts:[{text}]}}],usageMetadata:{promptTokenCount:11,candidatesTokenCount:22}}));
    assert.deepEqual(await mealResult(metered(up.body,'json',r=>rows.push(r))),text==='oops'?[]:[item]);
    assert.deepEqual(rows,[{input_tokens:11,output_tokens:22,outcome:'reported'}]);
  }
});
