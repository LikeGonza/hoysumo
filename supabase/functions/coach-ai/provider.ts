import {mealSchema} from './meal.ts';
export const provider=(v?:string)=>v==='anthropic'?'anthropic':'gemini';
export const modelFor=(p:string,g:string)=>p==='anthropic'?'claude-haiku-5-5':g;
export function reserveTokens(out:any){
  // Reserve UTF-8 bytes, schema overhead, output and image before starting concurrent requests.
  let image=false;
  const json=JSON.stringify(out,(k,v)=>{if(k==='inline_data'){image=true;return null}return v});
  return new TextEncoder().encode(json).length+2048+(image?4096:0)+Math.max(Math.ceil(out.generationConfig.maxOutputTokens),image?2000:0)
}
export function schema(o:any):any{
 if(Array.isArray(o))return o.map(schema);
 if(!o||typeof o!=='object')return o;
 return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='type'&&typeof v==='string'?v.toLowerCase():schema(v)]))
}
// Los formatos JSON exigen cerrar cada objeto a propiedades desconocidas.
const closed=(o:any):any=>Array.isArray(o)?o.map(closed):!o||typeof o!=='object'?o:
 {...Object.fromEntries(Object.entries(o).map(([k,v])=>[k,closed(v)])),...(o.type==='object'?{additionalProperties:false}:{})};
export function messages(out:any,stream:boolean){
 const messages=out.contents.map((c:any)=>({role:c.role==='model'?'assistant':'user',content:c.parts.map((p:any)=>p.inline_data?
 {type:'image',source:{type:'base64',media_type:'image/jpeg',data:p.inline_data.data}}:{type:'text',text:p.text})}));
 if(messages.at(-1)?.role!=='user')throw Error('peticion');
 const tools=out.tools?.[0]?.functionDeclarations?.map((t:any)=>({name:t.name,description:t.description,input_schema:schema(t.parameters||{type:'object',properties:{}})}));
 const system=(out.systemInstruction?.parts||[]).map((p:any)=>p.text).join('\n');
 const g=out.generationConfig,image=out.contents.some((c:any)=>c.parts.some((p:any)=>p.inline_data));
 const format=!stream&&g.responseMimeType==='application/json'?{type:'json_schema',schema:closed(schema(g.responseSchema||mealSchema))}:null;
 const max=Math.ceil(g.maxOutputTokens);
 // Foto: razona poco y con margen. Una rutina semanal no cabe en 700 tokens, así que el chat con funciones llega a 1500.
 return {model:modelFor('anthropic',''),stream,...(system?{system}:{}),messages,...(tools?.length?{tools}:{}),
  ...(image&&!stream?{thinking:{type:'adaptive'}}:{thinking:{type:'disabled'}}),
  ...(format||image?{output_config:{...(image?{effort:'low'}:{}),...(format?{format}:{})}}:{}),
  max_tokens:stream?(tools?.length?Math.min(max,1500):700):image?Math.max(max,2000):max}
}
const envelope=(parts:any[],u?:any)=>({candidates:[{content:{parts}}],...(u?{usageMetadata:{
 promptTokenCount:u.input_tokens,candidatesTokenCount:u.output_tokens,thoughtsTokenCount:0,
 totalTokenCount:u.input_tokens+u.output_tokens}}:{})});
const refusal='No puedo ayudar con esa petición. Podemos hablar de hábitos generales.';
const cut='No me ha cabido la respuesta. Pídemelo en dos partes.';
function events(body:ReadableStream<Uint8Array>){
 let pending='',usage:any={},tool:any=null,done=false;
 const enc=new TextEncoder();
 return body.pipeThrough(new TextDecoderStream()).pipeThrough(new TransformStream<string,Uint8Array>({
 transform(chunk,c){
  const emit=(parts:any[],u?:any)=>c.enqueue(enc.encode('data: '+JSON.stringify(envelope(parts,u))+'\n\n'));
  const lines=(pending+chunk).split(/\r?\n/);pending=lines.pop()!;
  for(const l of lines){
   if(!l.startsWith('data:'))continue;
   const e=JSON.parse(l.slice(5));
   if(e.type==='error')throw Error('no_disponible');
   if(e.type==='message_start')usage=e.message.usage||{};
   if(e.type==='content_block_start'&&e.content_block.type==='tool_use')tool={name:e.content_block.name,raw:''};
   if(e.delta?.type==='input_json_delta'&&tool)tool.raw+=e.delta.partial_json;
   if(e.delta?.type==='text_delta')emit([{text:e.delta.text}]);
   if(e.type==='content_block_stop'&&tool){
    // Una acción cortada por el límite no se ejecuta a medias.
    try{emit([{functionCall:{name:tool.name,args:JSON.parse(tool.raw||'{}')}}])}catch{emit([{text:cut}])}
    tool=null
   }
   if(e.type==='message_delta'){
    usage={...usage,...e.usage};
    if(e.delta?.stop_reason==='refusal')emit([{text:refusal}])
   }
   if(e.type==='message_stop'){emit([],usage);done=true}
  }
 },flush(){if(!done)throw Error('no_disponible')}
 }))
}
type Call={p:string,key:string,model:string,out:any,stream:boolean};
const adapters={
 gemini:({key,model,out,stream}:Call)=>({
 url:'https://generativelanguage.googleapis.com/v1beta/models/'+model+(stream?':streamGenerateContent?alt=sse':':generateContent'),
 headers:{'x-goog-api-key':key},body:out}),
 anthropic:({key,out,stream}:Call)=>({
 url:'https://api.anthropic.com/v1/messages',headers:{'anthropic-version':'2023-06-01','x-api-key':key},body:messages(out,stream)})
};
// Único sitio donde se insiste: cinco intentos como mucho por petición de la app.
export const WAITS=[600,1500,3000,5000];
export async function callProvider(a:Call,send=fetch){
 if(!a.key)throw Error('no_disponible');
 const q=adapters[provider(a.p)](a),signal=AbortSignal.timeout(40000);
 for(let i=0;;i++){
 const up=await send(q.url,{method:'POST',redirect:'error',headers:{...q.headers,'Content-Type':'application/json'},body:JSON.stringify(q.body),signal});
 if(!up.ok){
  await up.body?.cancel();
  const busy=[429,529].includes(up.status),down=[500,503].includes(up.status);
  // Saturado: se reintenta aquí, sin gastar otro uso de la persona.
  if((busy||down)&&i<WAITS.length){await new Promise(r=>setTimeout(r,WAITS[i]));continue}
  return new Response(null,{status:busy?429:down?503:502})
 }
 if(a.p!=='anthropic')return up;
 if(a.stream)return new Response(events(up.body!));
 const data=await up.json();
 const text=data.stop_reason==='refusal'?refusal:data.content.filter((x:any)=>x.type==='text').map((x:any)=>x.text).join('');
 return Response.json(envelope([{text}],data.usage))
 }
}