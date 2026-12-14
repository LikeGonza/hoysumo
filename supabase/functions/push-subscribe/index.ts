// Guarda o borra la suscripción push de un móvil. Sin cuenta: la propia suscripción es el identificador.
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://likegonza.github.io", "http://127.0.0.1:8123", "http://localhost:8123"];
const PUSH_HOSTS = [/(^|\.)push\.apple\.com$/, /(^|\.)googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];

const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

const okTz = (tz: unknown) => { try { new Intl.DateTimeFormat("es", { timeZone: String(tz) }); return typeof tz === "string" && tz.length < 60; } catch { return false; } };
const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "método no permitido" }, 405);
  if (!ORIGINS.includes(req.headers.get("origin") ?? "")) return json(req, { error: "origen no permitido" }, 403);
  let b: any;
  try { const t = await req.text(); if (t.length > 8000) return json(req, { error: "demasiado grande" }, 413); b = JSON.parse(t); } catch { return json(req, { error: "json no válido" }, 400); }

  const endpoint = String(b?.endpoint ?? "");
  let host = "";
  try { const u = new URL(endpoint); if (u.protocol !== "https:") throw 0; host = u.hostname; } catch { return json(req, { error: "endpoint no válido" }, 400); }
  if (!PUSH_HOSTS.some((r) => r.test(host)) || endpoint.length > 600) return json(req, { error: "servicio push no admitido" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  if (b.action === "unsubscribe") {
    await db.from("push_subs").delete().eq("endpoint", endpoint);
    return json(req, { ok: true });
  }
  if (b.action !== "subscribe") return json(req, { error: "acción no válida" }, 400);

  const p256dh = String(b.p256dh ?? ""), auth = String(b.auth ?? "");
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,32}$/.test(auth) || !okTz(b.tz)) return json(req, { error: "datos incompletos" }, 400);
  // Tope de filas: no se aceptan suscripciones nuevas si la tabla ya es enorme (las existentes se pueden actualizar).
  const { data: ya } = await db.from("push_subs").select("endpoint").eq("endpoint", endpoint).maybeSingle();
  if (!ya) {
    const { count } = await db.from("push_subs").select("endpoint", { count: "exact", head: true });
    if ((count ?? 0) >= 50000) return json(req, { error: "no disponible" }, 503);
  }
  const reminders = (Array.isArray(b.reminders) ? b.reminders : []).slice(0, 14).map((r: any) => ({
    id: clean(r?.id, 24), t: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(r?.t)) ? String(r.t) : "", title: clean(r?.title, 80), body: clean(r?.body, 140),
  })).filter((r: any) => r.id && r.t && r.title);

  const { error } = await db.from("push_subs").upsert({ endpoint, p256dh, auth, tz: b.tz, reminders, updated_at: new Date().toISOString() }, { onConflict: "endpoint" });
  if (error) return json(req, { error: "no se pudo guardar" }, 500);
  return json(req, { ok: true, avisos: reminders.length });
});
