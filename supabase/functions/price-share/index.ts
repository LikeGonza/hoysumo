// WellMaxxing AI · precios de la comunidad. Solo atiende a personas con sesión.
// 'put' guarda un precio (producto, tienda, precio) con límite diario por persona; 'get' devuelve la mediana por tienda de los últimos 60 días.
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
const median = (a: number[]) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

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
  const keys = [...new Set([keyOf(name), code].filter(Boolean))];

  if (b.action === 'put') {
    const store = clean(b.store, 30);
    const price = Math.round(Number(b.price) * 100) / 100;
    if (store.length < 2 || !Number.isFinite(price) || price < 0.05 || price > 500) return json(req, { error: 'peticion' }, 400);
    const since = new Date(Date.now() - 864e5).toISOString();
    const c = await admin.from('shared_prices').select('id', { count: 'exact', head: true }).eq('user_id', uid).gte('created_at', since);
    if (c.error) return json(req, { error: 'no_disponible' }, 503);
    if ((c.count ?? 0) >= DAY_LIMIT) return json(req, { error: 'limite_usuario' }, 429);
    // Solo cuenta el último precio de cada persona para ese producto y tienda.
    await admin.from('shared_prices').delete().eq('user_id', uid).eq('key', keys[keys.length - 1]).ilike('store', store);
    const ins = await admin.from('shared_prices').insert({ user_id: uid, key: keys[keys.length - 1], name, store, price });
    if (ins.error) return json(req, { error: 'no_disponible' }, 503);
    return json(req, { ok: true });
  }

  if (b.action === 'get') {
    const since = new Date(Date.now() - 60 * 864e5).toISOString();
    const q = await admin.from('shared_prices').select('store, price, created_at, user_id').in('key', keys).gte('created_at', since).limit(500);
    if (q.error) return json(req, { error: 'no_disponible' }, 503);
    const by = new Map<string, { store: string; p: number[]; users: Set<string>; d: string }>();
    for (const r of q.data ?? []) {
      const k = String(r.store).toLowerCase();
      const g = by.get(k) ?? { store: String(r.store), p: [], users: new Set<string>(), d: '' };
      g.p.push(Number(r.price)); g.users.add(r.user_id); if (String(r.created_at) > g.d) g.d = String(r.created_at);
      by.set(k, g);
    }
    const prices = [...by.values()].map((g) => ({ store: g.store, price: Math.round(median(g.p) * 100) / 100, n: g.users.size, date: g.d.slice(0, 10) }))
      .sort((x, y) => x.price - y.price).slice(0, 8);
    return json(req, { prices });
  }
  return json(req, { error: 'peticion' }, 400);
});
