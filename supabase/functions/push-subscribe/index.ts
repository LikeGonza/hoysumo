// Guarda o borra la suscripción push de un móvil. Sin cuenta: la propia suscripción es el identificador.
import { cleanReminders } from "./reminders.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const ORIGINS = ["https://likegonza.github.io", "http://127.0.0.1:8123", "http://localhost:8123"];
const PUSH_HOSTS = [/^([a-z0-9-]+\.)?push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)?push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)+notify\.windows\.com$/];
// Altas nuevas por conexión y hora. Solo en memoria: la dirección no se guarda en ningún sitio.
const PER_HOUR = 30, altas = new Map<string, number[]>();
function demasiadas(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?", t = Date.now();
  if (altas.size > 5000) altas.clear();
  const rec = (altas.get(ip) ?? []).filter((x) => t - x < 3600_000);
  if (rec.length >= PER_HOUR) return true;
  altas.set(ip, [...rec, t]);
  return false;
}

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


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "método no permitido" }, 405);
  if (!ORIGINS.includes(req.headers.get("origin") ?? "")) return json(req, { error: "origen no permitido" }, 403);
  let b: any;
  try { const t = await req.text(); if (t.length > 20000) return json(req, { error: "demasiado grande" }, 413); b = JSON.parse(t); } catch { return json(req, { error: "json no válido" }, 400); }

  const endpoint = String(b?.endpoint ?? "");
  let host = "";
  try { const u = new URL(endpoint); if (u.protocol !== "https:") throw 0; host = u.hostname; } catch { return json(req, { error: "endpoint no válido" }, 400); }
  if (!PUSH_HOSTS.some((r) => r.test(host)) || endpoint.length > 600) return json(req, { error: "servicio push no admitido" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  if (b.action === "unsubscribe") {
    const { error } = await db.from("push_subs").delete().eq("endpoint", endpoint);
    return error ? json(req, { error: "no se pudo borrar" }, 503) : json(req, { ok: true });
  }
  // Aviso de prueba: solo al propio móvil (hace falta su clave) y uno cada 20 segundos.
  if (b.action === "test") {
    const { data: s } = await db.from("push_subs").select("endpoint,p256dh,auth").eq("endpoint", endpoint).maybeSingle();
    if (!s || s.auth !== String(b.auth ?? "")) return json(req, { error: "sin alta" }, 404);
    const turno = await db.rpc("push_test", { p_endpoint: endpoint });
    if (turno.error) return json(req, { error: "no disponible" }, 503);
    if (!turno.data) return json(req, { error: "espera" }, 429);
    const text = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n);
    try {
      webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
      const r = await webpush.sendNotification({ endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title: text(b.title, 80) || "WellMaxxing AI", body: text(b.body, 140), tag: "test", url: "./" }), { TTL: 300, urgency: "high" });
      console.log("prueba enviada", r.statusCode);
      return json(req, { ok: true });
    } catch (e: any) {
      const gone = e?.statusCode === 404 || e?.statusCode === 410;
      console.error("prueba no enviada", e?.statusCode ?? e?.message, String(e?.body ?? "").slice(0, 200));
      if (gone) await db.from("push_subs").delete().eq("endpoint", endpoint);
      return json(req, { error: "no enviado" }, gone ? 410 : 502);
    }
  }
  if (b.action !== "subscribe") return json(req, { error: "acción no válida" }, 400);

  const p256dh = String(b.p256dh ?? ""), auth = String(b.auth ?? "");
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,32}$/.test(auth) || !okTz(b.tz)) return json(req, { error: "datos incompletos" }, 400);
  const reminders = cleanReminders(b.reminders);
  // Sin avisos que mandar no se guarda nada (y se borra lo que hubiera).
  if (!reminders.length) {
    const { error } = await db.from("push_subs").delete().eq("endpoint", endpoint).eq("auth", auth);
    return error ? json(req, { error: "no se pudo borrar" }, 503) : json(req, { ok: true, avisos: 0 });
  }
  // Tope de filas: no se aceptan suscripciones nuevas si la tabla ya es enorme (las existentes se pueden actualizar).
  const { data: ya } = await db.from("push_subs").select("endpoint").eq("endpoint", endpoint).maybeSingle();
  if (!ya) {
    if (demasiadas(req)) return json(req, { error: "espera" }, 429);
    const { count } = await db.from("push_subs").select("endpoint", { count: "exact", head: true });
    if ((count ?? 0) >= 50000) return json(req, { error: "no disponible" }, 503);
  }
  const { error } = await db.from("push_subs").upsert({ endpoint, p256dh, auth, tz: b.tz, reminders, updated_at: new Date().toISOString() }, { onConflict: "endpoint" });
  if (error) return json(req, { error: "no se pudo guardar" }, 500);
  return json(req, { ok: true, avisos: reminders.length });
});
