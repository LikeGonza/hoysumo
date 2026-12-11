// Se ejecuta cada minuto (pg_cron). Manda los avisos que toquen y no se hayan mandado hoy. Es idempotente.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);

const localNow = (tz: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const h = +p.hour % 24;
  return { date: `${p.year}-${p.month}-${p.day}`, min: h * 60 + +p.minute };
};

Deno.serve(async () => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: subs, error } = await db.from("push_subs").select("*").limit(5000);
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  let enviados = 0, borrados = 0;

  await Promise.all((subs ?? []).map(async (s: any) => {
    let now; try { now = localNow(s.tz); } catch { return; }
    const sent = s.last_sent ?? {};
    const due = (s.reminders ?? []).filter((r: any) => {
      const [h, m] = String(r.t).split(":").map(Number);
      const late = now.min - (h * 60 + m);               // hasta 5 min de margen por si el cron se retrasa
      return late >= 0 && late < 5 && sent[r.id] !== now.date;
    });
    if (!due.length) return;
    const nuevo = { ...sent };
    for (const r of due) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ title: r.title, body: r.body || "", tag: r.id, url: "./" }), { TTL: 3600, urgency: "high" });
        nuevo[r.id] = now.date; enviados++;
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) { await db.from("push_subs").delete().eq("endpoint", s.endpoint); borrados++; return; }
        nuevo[r.id] = now.date;                           // otro error: no reintentar en bucle
      }
    }
    // limpiar marcas de días antiguos
    for (const k of Object.keys(nuevo)) if (nuevo[k] !== now.date) delete nuevo[k];
    await db.from("push_subs").update({ last_sent: nuevo }).eq("endpoint", s.endpoint);
  }));
  return new Response(JSON.stringify({ ok: true, suscripciones: subs?.length ?? 0, enviados, borrados }), { headers: { "Content-Type": "application/json" } });
});
