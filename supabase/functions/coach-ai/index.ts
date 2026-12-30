import '../../../ai-policy.js';
import {callProvider, modelFor, provider, reserveTokens} from './provider.ts';
// WellMaxxing AI · IA del Coach en el servidor. La clave de Google vive aquí (secreto GEMINI_API_KEY) y nunca llega a la app.
// Solo atiende a personas con sesión y correo confirmado, con límite diario por persona (más bajo el primer día) y otro global.
// Reconstruye la petición campo a campo: solo pasa texto, UNA foto JPEG (en vision), instrucciones del Coach y sus funciones.
import { mealRequest, mealResult } from './meal.ts';
import { metered, type Usage } from './usage.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://likegonza.github.io', 'capacitor://localhost', 'https://localhost', 'http://127.0.0.1:8123', 'http://localhost:8123'];
const cors = (req: Request) => {
  const o = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
};
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

const num = (k: string, d: number) => { const v = parseInt(Deno.env.get(k) ?? '', 10); return Number.isFinite(v) && v > 0 ? v : d; };
const LIMITS = { chat: num('AI_CHAT_LIMIT', 40), vision: num('AI_VISION_LIMIT', 15) };
// Cuentas de menos de 24 h: tope más bajo, para que cuentas desechables no agoten el límite global.
const NEW_LIMITS = { chat: num('AI_NEW_CHAT_LIMIT', 12), vision: num('AI_NEW_VISION_LIMIT', 4) };
const NEW_MS = 24 * 3600 * 1000;
const GLOBAL = num('AI_GLOBAL_LIMIT', 900);
const P=provider(Deno.env.get('AI_PROVIDER'));
const MODEL = modelFor(P, (Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.5-flash-lite').replace(/[^a-zA-Z0-9._-]/g, ''));
const DAILY=num('AI_DAILY_TOKENS',200000);

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const onlyKeys = (o: any, n: number) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === n;

// Devuelve los contenidos limpios o un código de error. Solo admite {text} y {inline_data} (1 imagen JPEG, solo en vision).
function cleanContents(raw: unknown, kind: 'chat' | 'vision'): { c: any[]; chars: number } | string {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 41) return 'peticion';
  let images = 0, chars = 0;
  const out: any[] = [];
  for (const c of raw) {
    if (!c || typeof c !== 'object') return 'peticion';
    const role = c.role === 'model' ? 'model' : c.role === 'user' ? 'user' : '';
    if (!role || !Array.isArray(c.parts) || c.parts.length < 1 || c.parts.length > 3) return 'peticion';
    const parts: any[] = [];
    for (const p of c.parts) {
      if (typeof p?.text === 'string' && onlyKeys(p, 1)) {
        if (p.text.length > 20_000) return 'grande';
        chars += p.text.length; parts.push({ text: p.text });
      } else if (p?.inline_data && onlyKeys(p, 1)) {
        const d = p.inline_data;
        if (kind !== 'vision' || role !== 'user' || !onlyKeys(d, 2) || d.mime_type !== 'image/jpeg' ||
            typeof d.data !== 'string' || d.data.length < 100 || d.data.length > 2_200_000 || !B64.test(d.data) || ++images > 1) return 'peticion';
        parts.push({ inline_data: { mime_type: 'image/jpeg', data: d.data } });
      } else return 'peticion';
    }
    out.push({ role, parts });
  }
  if (kind === 'vision' && images !== 1) return 'peticion';
  return { c: out, chars };
}

function cleanSystem(s: any): { s?: any; chars: number } | string {
  if (s == null) return { chars: 0 };
  if (typeof s !== 'object' || !Array.isArray(s.parts) || s.parts.length < 1 || s.parts.length > 2) return 'peticion';
  let chars = 0; const parts: any[] = [];
  for (const p of s.parts) {
    if (typeof p?.text !== 'string' || !onlyKeys(p, 1)) return 'peticion';
    chars += p.text.length; parts.push({ text: p.text });
  }
  return chars <= 40_000 ? { s: { parts }, chars } : 'grande';
}

// Reconstruye la petición campo a campo. Pura (sin red) para poder probarla con las peticiones reales de la app.
function sanitize(kind: 'chat' | 'vision', r: any): { out: any } | { err: string } {
  const cc = cleanContents(r.contents, kind);
  if (typeof cc === 'string') return { err: cc };
  let sys: any = undefined, sysChars = 0;
  if (kind === 'chat') { // la foto no lleva instrucciones propias: el servidor no deja que el cliente las ponga
    const cs = cleanSystem(r.systemInstruction);
    if (typeof cs === 'string') return { err: cs };
    sys = cs.s; sysChars = cs.chars;
  }
  if (cc.chars + sysChars > 60_000) return { err: 'grande' };

  const out: any = { contents: cc.c };
  if (sys) out.systemInstruction = sys;
  const gc = (r.generationConfig && typeof r.generationConfig === 'object') ? r.generationConfig : {};
  const cfg: any = { maxOutputTokens: Math.min(Math.max(Number(gc.maxOutputTokens) || 1000, 1), 1500) };
  if (typeof gc.temperature === 'number' && gc.temperature >= 0 && gc.temperature <= 1) cfg.temperature = gc.temperature;
  if (kind === 'vision' && gc.responseMimeType === 'application/json') {
    cfg.responseMimeType = 'application/json';
    if (gc.responseSchema && typeof gc.responseSchema === 'object' && JSON.stringify(gc.responseSchema).length <= 8000) cfg.responseSchema = gc.responseSchema;
  }
  out.generationConfig = cfg;
  if (kind === 'chat' && Array.isArray(r.tools)) {
    const decls: any[] = [];
    for (const t of r.tools.slice(0, 2)) for (const f of (Array.isArray(t?.functionDeclarations) ? t.functionDeclarations : []).slice(0, 8))
      if (typeof f?.name === 'string' && /^[a-z_]{1,40}$/.test(f.name)) decls.push(f);
    if (decls.length && JSON.stringify(decls).length <= 20_000) out.tools = [{ functionDeclarations: decls }];
  }
  return { out };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'metodo' }, 405);
  if (!ORIGINS.includes(req.headers.get('origin') ?? '')) return json(req, { error: 'origen' }, 403);
  // Impide un cambio de proveedor sin actualizar el aviso público.
  const label=(globalThis as typeof globalThis & {WM_PROVIDER?:string}).WM_PROVIDER;
  if (!label || (P==='anthropic')!==label.startsWith('Anthropic')) return json(req,{error:'no_disponible'},503);
  const key = Deno.env.get(P==='anthropic'?'ANTHROPIC_API_KEY':'GEMINI_API_KEY');
  if (!key) return json(req, { error: 'no_disponible' }, 503);

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json(req, { error: 'auth' }, 401);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await admin.auth.getUser(token);
  if (ue || !u?.user) return json(req, { error: 'auth' }, 401);
  // TODO verificar el plan del usuario autenticado antes de habilitar pagos.
  const activePlan = false;
  if ((globalThis as typeof globalThis & {AI_PAID_ONLY?: boolean}).AI_PAID_ONLY && !activePlan)
    return json(req, { error: 'plan_requerido' }, 403);
  // Sin correo confirmado no hay Coach (frena cuentas inventadas).
  if (!(u.user.email_confirmed_at || (u.user as any).confirmed_at)) return json(req, { error: 'auth' }, 401);

  let b: any;
  try { const t = await req.text(); if (t.length > 2_600_000) return json(req, { error: 'grande' }, 413); b = JSON.parse(t); } catch { return json(req, { error: 'json' }, 400); }
  const meal = b?.kind === 'meal';
  const kind: 'chat' | 'vision' | '' = b?.kind === 'vision' ? 'vision' : meal || b?.kind === 'chat' ? 'chat' : '';
  const r = b?.req;
  if (!kind || !r || (meal ? typeof r !== 'string' || Object.keys(b).length !== 2 : typeof r !== 'object')) return json(req, { error: 'peticion' }, 400);

  const s = meal ? mealRequest(r) : sanitize(kind, r);
  if ('err' in s) return json(req, { error: s.err }, s.err === 'grande' ? 413 : 400);
  const out = s.out;

  const created = Date.parse(String(u.user.created_at ?? ''));
  const isNew = !Number.isFinite(created) || Date.now() - created < NEW_MS;
  const userLimit = isNew ? Math.min(NEW_LIMITS[kind], LIMITS[kind]) : LIMITS[kind];
  // Límites y reserva en una sola operación (ai-budget.sql). La reserva se cierra una vez, al acabar.
  const hold = await admin.rpc('ai_take', { p_user: u.user.id, p_kind: kind, p_user_limit: userLimit, p_global_limit: GLOBAL, p_tokens: reserveTokens(out), p_token_limit: DAILY });
  if (hold.error || !hold.data) return json(req, { error: 'no_disponible' }, 503);
  if (hold.data.r !== 'ok') return json(req, { error: hold.data.r === 'global' ? 'limite_global' : 'limite_usuario' }, 429);

  // Solo datos técnicos. Un fallo de telemetría no altera la respuesta del Coach.
  const save = (row: Usage, refund = false) => {
    const work = (async () => {
      try {
        // Saturado: se devuelve el uso. Petición rechazada: cuenta el uso, sin tokens. Con la cifra final se ajusta. Sin cifra se conserva la reserva.
        const end = await admin.rpc('ai_settle', { p_id: hold.data.id, p_refund: refund,
          p_tokens: row.outcome === 'reported' || row.outcome === 'upstream_error' ? row.total_tokens ?? null : null });
        if (end.error) console.warn('ai_settle: failed');
        const result = await admin.from('ai_token_usage').insert({ model: MODEL, kind, ...row })
          .abortSignal(AbortSignal.timeout(3000));
        if (result.error) console.warn('ai_token_usage: insert failed');
      } catch { console.warn('ai_token_usage: unavailable'); }
    })();
    const runtime = (globalThis as typeof globalThis & {
      EdgeRuntime?: { waitUntil: (p: Promise<void>) => void }
    }).EdgeRuntime;
    runtime?.waitUntil(work);
  };
  let up: Response;
  try {
    up=await callProvider({p:P,key,model:MODEL,out,stream:kind==='chat'&&!meal});
  // «final»: aquí ya se ha insistido lo suficiente; la app no debe repetir.
  } catch { save({ outcome: 'upstream_error' }); return json(req, { error: 'no_disponible', final: true }, 502); }
  if (!up.ok) { save({ outcome: 'upstream_error', total_tokens: 0 }, up.status !== 502); await up.body?.cancel(); return json(req, { error: up.status === 429 ? 'limite_global' : 'no_disponible', final: true }, up.status === 429 ? 429 : 502); }
  if (meal) {
    // Same chat quota and token row. Only the transport is non-streaming.
    const items = await mealResult(metered(up.body, 'json', save));
    return items.length ? json(req, { items }) : json(req, { error: 'estimacion' }, 422);
  }
  return new Response(metered(up.body, kind, save), { status: 200, headers: { ...cors(req), 'Content-Type': kind === 'chat' ? 'text/event-stream' : 'application/json', 'Cache-Control': 'no-store' } });
});
