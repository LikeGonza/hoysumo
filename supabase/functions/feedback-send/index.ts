// Guarda una sugerencia. No recibe ningún dato de salud ni de la cuenta: solo el texto, la plataforma y, si la persona quiere, su nombre.
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://likegonza.github.io", "capacitor://localhost", "https://localhost", "http://127.0.0.1:8123", "http://localhost:8123"];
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "método no permitido" }, 405);
  if (!ORIGINS.includes(req.headers.get("origin") ?? "")) return json(req, { error: "origen no permitido" }, 403);
  let b: any;
  try { const t = await req.text(); if (t.length > 4000) return json(req, { error: "demasiado grande" }, 413); b = JSON.parse(t); } catch { return json(req, { error: "json no válido" }, 400); }

  const msg = String(b?.msg ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "").replace(/\s+\n/g, "\n").trim().slice(0, 500);
  if (msg.length < 5) return json(req, { error: "mensaje demasiado corto" }, 400);
  const name = String(b?.name ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  const plat = ["ios", "android", "otro"].includes(String(b?.plat)) ? String(b.plat) : "otro";

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // Tope global contra abusos: 40 sugerencias por hora.
  const { count } = await db.from("feedback").select("id", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= 40) return json(req, { error: "demasiadas sugerencias ahora mismo, prueba más tarde" }, 429);
  const { error } = await db.from("feedback").insert({ msg, plat, name: name || null });
  if (error) return json(req, { error: "no se pudo guardar" }, 500);
  return json(req, { ok: true });
});
