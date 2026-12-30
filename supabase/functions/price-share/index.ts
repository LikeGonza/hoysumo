// WellMaxxing AI · precios de la comunidad. Solo atiende a personas con sesión.
// 'put' guarda un precio (producto, tienda, precio) con límite diario de productos por persona; 'get' devuelve la mediana por tienda de los últimos 60 días.
// Nunca devuelve quién aportó cada precio.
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

const DAY_LIMIT = 40;
const clean = (s: unknown, max: number) => typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
const keyOf = (s: string) => s.toLowerCase().trim().replace(/\s+/g, ' ').slice(0, 80);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'metodo' }, 405);
  if (!ORIGINS.includes(req.headers.get('origin') ?? '')) return json(req, { error: 'origen' }, 403);

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json(req, { error: 'auth' }, 401);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: ue } = await admin.auth.getUser(token);
  if (ue || !u?.user) return json(req, { error: 'auth' }, 401);
  const uid = u.user.id;

  let b: any;
  try { const t = await req.text(); if (t.length > 2000) return json(req, { error: 'grande' }, 413); b = JSON.parse(t); } catch { return json(req, { error: 'json' }, 400); }
  const name = clean(b?.name, 80);
  const code = typeof b?.code === 'string' && /^\d{6,14}$/.test(b.code) ? b.code : '';
  if (name.length < 2) return json(req, { error: 'peticion' }, 400);

  if (b.action === 'put') {
    const store = clean(b.store, 30);
    const price = Math.round(Number(b.price) * 100) / 100;
    if (store.length < 2 || !Number.isFinite(price) || price < 0.05 || price > 500) return json(req, { error: 'peticion' }, 400);
    const r = await admin.rpc('price_put', { p_user: uid, p_key: code || keyOf(name), p_name: name, p_store: store, p_price: price, p_limit: DAY_LIMIT });
    if (r.error) return json(req, { error: 'no_disponible' }, 503);
    if (r.data !== 'ok') return json(req, { error: 'limite_usuario' }, 429);
    return json(req, { ok: true });
  }

  if (b.action === 'get') {
    const r = await admin.rpc('price_get', { p_name: keyOf(name), p_code: code });
    if (r.error) return json(req, { error: 'no_disponible' }, 503);
    return json(req, { prices: r.data ?? [] });
  }
  return json(req, { error: 'peticion' }, 400);
});
