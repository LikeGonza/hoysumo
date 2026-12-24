// Cuánta IA queda hoy. Los topes son los mismos que aplica coach-ai (mismos secretos y mismos valores por defecto).
export const DEFAULTS={AI_CHAT_LIMIT:40,AI_VISION_LIMIT:15,AI_NEW_CHAT_LIMIT:12,AI_NEW_VISION_LIMIT:4,AI_DAILY_TOKENS:200000};
export type Row={kind:string;n:number;tokens?:number|null};
export function quota(rows:Row[],created:string|undefined,env:(k:string)=>string|undefined,now=Date.now()){
  const num=(k:keyof typeof DEFAULTS)=>{const v=parseInt(env(k)??'',10);return Number.isFinite(v)&&v>0?v:DEFAULTS[k]};
  const born=Date.parse(String(created??'')),isNew=!Number.isFinite(born)||now-born<24*3600*1000;
  const max={chat:num('AI_CHAT_LIMIT'),vision:num('AI_VISION_LIMIT')};
  if(isNew){max.chat=Math.min(max.chat,num('AI_NEW_CHAT_LIMIT'));max.vision=Math.min(max.vision,num('AI_NEW_VISION_LIMIT'))}
  const used=(k:string)=>Math.max(0,Number(rows.find(r=>r.kind===k)?.n)||0);
  const tokens=rows.reduce((a,r)=>a+(Number(r.tokens)||0),0),byTokens=1-tokens/num('AI_DAILY_TOKENS');
  const left=Math.max(0,Math.min(1-used('chat')/max.chat,byTokens));
  const d=new Date(now);
  return{pct:left>0?Math.max(1,Math.floor(left*100)):0,photos:byTokens>0?Math.max(0,max.vision-used('vision')):0,
    reset:new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)).toISOString()}
}
