// HOYsumo · IA del Coach en el servidor. La clave de Google vive aquí (secreto GEMINI_API_KEY) y nunca llega a la app.
// Solo atiende a personas con sesión, con límite diario por persona y otro global, y solo deja pasar lo que usa la app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://likegonza.github.io', 'http://127.0.0.1:8123', 'http://localhost:8123'];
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
const GLOBAL = num('AI_GLOBAL_LIMIT', 900);
const MODEL = (Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.5-flash-lite').replace(/[^a-zA-Z0-9._-]/g, '');
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

const textLen = (x: unknown): number => typeof x === 'string' ? x.length : Array.isArray(x) ? x.reduce((a, y) => a + textLen(y), 0) : x && typeof x === 'object' ? Object.entries(x).reduce((a, [k, v]) => a + (k === 'data' ? 0 : textLen(v)), 0) : 0;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'metodo' }, 405);
  if (!ORIGINS.includes(req.headers.get('origin') ?? '')) return json(req, { error: 'origen' }, 403);
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json(req, { error: 'no_disponible' }, 503);

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json(req, { error: 'auth' }, 401);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await admin.auth.getUser(token);
  if (ue || !u?.user) return json(req, { error: 'auth' }, 401);

  let b: any;
  try { const t = await req.text(); if (t.length > 2_600_000) return json(req, { error: 'grande' }, 413); b = JSON.parse(t); } catch { return json(req, { error: 'json' }, 400); }
  const kind = b?.kind === 'vision' ? 'vision' : b?.kind === 'chat' ? 'chat' : '';
  const r = b?.req;
  if (!kind || !r || typeof r !== 'object') return json(req, { error: 'peticion' }, 400);

  // Solo pasa lo que la app usa: contenido, instrucciones, ajustes de generación y funciones del Coach.
  const contents = r.contents;
  if (!Array.isArray(contents) || !contents.length || contents.length > 41) return json(req, { error: 'peticion' }, 400);
  if (textLen(r.systemInstruction) + textLen(contents) > 60_000) return json(req, { error: 'grande' }, 413);
  for (const c of contents) for (const p of (c?.parts ?? [])) {
    if (p?.inline_data) {
      if (kind !== 'vision' || p.inline_data.mime_type !== 'image/jpeg' || typeof p.inline_data.data !== 'string' || p.inline_data.data.length > 2_200_000) return json(req, { error: 'peticion' }, 400);
    }
  }
  const out: any = { contents };
  if (r.systemInstruction) out.systemInstruction = r.systemInstruction;
  const gc = (r.generationConfig && typeof r.generationConfig === 'object') ? r.generationConfig : {};
  out.generationConfig = { ...gc, maxOutputTokens: Math.min(Number(gc.maxOutputTokens) || 1000, 1500) };
  if (Array.isArray(r.tools)) {
    out.tools = r.tools.map((t: any) => ({ functionDeclarations: Array.isArray(t?.functionDeclarations) ? t.functionDeclarations.slice(0, 8) : [] })).filter((t: any) => t.functionDeclarations.length);
    if (!out.tools.length) delete out.tools;
  }

  const hit = await admin.rpc('ai_hit', { p_user: u.user.id, p_kind: kind, p_user_limit: LIMITS[kind], p_global_limit: GLOBAL });
  if (hit.error) return json(req, { error: 'no_disponible' }, 503);
  if (hit.data === 'user') return json(req, { error: 'limite_usuario' }, 429);
  if (hit.data === 'global') return json(req, { error: 'limite_global' }, 429);

  const url = BASE + MODEL + (kind === 'chat' ? ':streamGenerateContent?alt=sse' : ':generateContent');
  let up: Response;
  try {
    up = await fetch(url, { method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(out), signal: AbortSignal.timeout(55_000) });
  } catch { return json(req, { error: 'no_disponible' }, 502); }
  if (!up.ok) { await up.body?.cancel(); return json(req, { error: up.status === 429 ? 'limite_global' : 'no_disponible' }, up.status === 429 ? 429 : 502); }
  return new Response(up.body, { status: 200, headers: { ...cors(req), 'Content-Type': kind === 'chat' ? 'text/event-stream' : 'application/json', 'Cache-Control': 'no-store' } });
});
