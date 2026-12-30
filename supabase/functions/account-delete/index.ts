// WellMaxxing AI · eliminar la cuenta del usuario que llama (y, por cascada, su copia en la nube).
// Se identifica con el token de sesión del propio usuario; nadie puede borrar a otro.
import { createClient } from 'npm:@supabase/supabase-js@2';

// Vale cualquier origen (web y apps de tienda): manda el token de sesión, no hay cookies.
const ORIGIN = '*';
const cors = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'auth' }, 401);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.auth.getUser(token);
  // Se repite la petición y la cuenta ya no está: el borrado terminó.
  if (error?.code === 'user_not_found') return json({ ok: true });
  if (error || !data?.user) return json({ error: 'auth' }, 401);
  // Una sola operación: la copia (backups.sql, «on delete cascade») se va con la cuenta. Si falla, siguen las dos.
  const res = await admin.auth.admin.deleteUser(data.user.id);
  if (res.error) return json({ error: 'user' }, 500);
  return json({ ok: true });
});
