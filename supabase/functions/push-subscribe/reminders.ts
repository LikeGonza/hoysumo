import { phraseName, validLanguage } from "../_shared/phrase.ts";

const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n);
export function cleanReminders(input: unknown) {
  const reminders = [];
  let phrase = false;
  let fixed = 0;
  for (const r of (Array.isArray(input) ? input : []).slice(0, 100)) {
    if (typeof r?.t !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.t)) continue;
    const id = clean(r.id, 24);
    if (r.kind === "frase") {
      if (phrase || id !== "frase" || !validLanguage(r.lang)) continue;
      reminders.push({ id, t: r.t, kind: "frase", name: phraseName(r.name), lang: r.lang });
      phrase = true;
    } else if (r.kind == null && id && id !== "frase" && fixed < 14) {
      const title = clean(r.title, 80);
      if (!title) continue;
      reminders.push({ id, t: r.t, title, body: clean(r.body, 140) });
      fixed++;
    }
  }
  return reminders;
}
