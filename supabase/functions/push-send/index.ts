// Se ejecuta cada minuto (pg_cron). Manda los avisos que toquen. Cada uno se reserva antes (push-claim.sql), así que no sale dos veces.
import { createClient } from "npm:@supabase/supabase-js@2";
import { notificationText } from "./frases.ts";
import webpush from "npm:web-push@3.6.7";

webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);

import { dueDate, localWindow, sentMark } from "./calendar.ts";
let cronKey = "";   // clave interna (tabla push_key): solo el cron puede poner en marcha el envío
let lastRun = 0;   // el cron llama cada minuto: si alguien lo llama más rápido, no se repite el trabajo
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "método no permitido" }), { status: 405 });
  const no = () => new Response(JSON.stringify({ error: "auth" }), { status: 401, headers: { "Content-Type": "application/json" } });
  const key = req.headers.get("x-cron-key") ?? "";
  if (!/^[0-9a-f]{64}$/.test(key)) return no();
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  if (!cronKey) {
    const { data, error } = await db.from("push_key").select("key").eq("id", 1).single();
    if (error) return new Response(JSON.stringify({ error: "clave no disponible" }), { status: 500 });
    cronKey = data.key;
  }
  if (key !== cronKey) return no();
  if (Date.now() - lastRun < 20_000) return new Response(JSON.stringify({ ok: true, omitido: true }), { headers: { "Content-Type": "application/json" } });
  lastRun = Date.now();
  // Por páginas de 1000 (hasta 50 000, el tope de la tabla), y de 50 en 50 para no abrir miles de conexiones a la vez.
  const subs: any[] = [];
  for (let page = 0; page < 51; page++) {
    const { data, error } = await db.from("push_subs").select("*").order("endpoint").range(page * 1000, page * 1000 + 999);
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    subs.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  let enviados = 0, borrados = 0, fallos = 0;

  const at = new Date(), wins = new Map<string, ReturnType<typeof localWindow>>();
  const work = async (s: any) => {
    let win = wins.get(s.tz);
    if (!win) { try { wins.set(s.tz, win = localWindow(s.tz, at)); } catch { return; } }
    for (const r of s.reminders ?? []) {
      const date = dueDate(r, win, s.last_sent ?? {});
      if (!date) continue;
      const own = { p_endpoint: s.endpoint, p_id: r.id, p_mark: sentMark(date, r.t) };
      // Primero se reserva en la base de datos. Si otro envío ya lo tiene, o no se puede apuntar, no se manda.
      const claim = await db.rpc("push_claim", { ...own, p_keep: win[win.length - 1].date });
      if (claim.error) { fallos++; console.error("aviso sin reservar"); continue; }
      if (!claim.data) continue;
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ ...notificationText(r, date), tag: r.id, url: "./" }), { TTL: 3600, urgency: "high" });
        enviados++;
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) { await db.from("push_subs").delete().eq("endpoint", s.endpoint); borrados++; return; }
        fallos++;
        console.error("aviso no enviado", e?.statusCode ?? e?.message, String(e?.body ?? "").slice(0, 200));
        // Rechazo pasajero y confirmado: se suelta para repetirlo en los minutos de margen.
        // Sin respuesta no se sabe si llegó: no se repite.
        if (e?.statusCode === 429 || e?.statusCode >= 500) await db.rpc("push_release", own);
      }
    }
  };
  for (let i = 0; i < subs.length; i += 50) await Promise.all(subs.slice(i, i + 50).map(work));
  return new Response(JSON.stringify({ ok: true, suscripciones: subs?.length ?? 0, enviados, borrados, fallos }), { headers: { "Content-Type": "application/json" } });
});
