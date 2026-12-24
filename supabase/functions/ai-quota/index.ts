// WellMaxxing AI · dice a cada persona cuánta IA le queda hoy. Solo lee su propio contador (ai_usage); no llama a la IA ni gasta uso.
// La cuenta la lleva el servidor por persona, así que todos sus aparatos ven lo mismo.
import {createClient} from 'npm:@supabase/supabase-js@2';
import {quota} from './quota.ts';

const ORIGINS=['https://likegonza.github.io','http://127.0.0.1:8123','http://localhost:8123'];
const cors=(req:Request)=>{const o=req.headers.get('origin')??'';return{'Access-Control-Allow-Origin':ORIGINS.includes(o)?o:ORIGINS[0],
  'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'}};
const json=(req:Request,body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors(req),'Content-Type':'application/json','Cache-Control':'no-store'}});

Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(req)});
  if(req.method!=='POST')return json(req,{error:'metodo'},405);
  const token=(req.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'').trim();
  if(!token)return json(req,{error:'auth'},401);
  const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:u,error}=await admin.auth.getUser(token);
  if(error||!u?.user)return json(req,{error:'auth'},401);
  const day=new Date().toISOString().slice(0,10),read=(cols:string)=>admin.from('ai_usage').select(cols).eq('user_id',u.user.id).eq('day',day);
  let r=await read('kind,n,tokens');
  if(r.error)r=await read('kind,n'); // sin ai-budget.sql aplicado no hay columna tokens
  if(r.error)return json(req,{error:'no_disponible'},503);
  return json(req,quota(r.data as any,u.user.created_at,k=>Deno.env.get(k)));
});
