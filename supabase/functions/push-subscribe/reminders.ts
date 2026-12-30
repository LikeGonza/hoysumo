import { phraseName, validLanguage } from "../_shared/phrase.ts";

const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n);
export function cleanReminders(input: unknown) {
  const reminders = [];
  let phrase = false;
  const fixed: Record<string, number> = { h: 0, s: 0 };   // hábitos y suplementos tienen sus plazas: unos no echan a los otros
  const day = (v: unknown) => typeof v === "string" && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
  const custom = new Set<string>();
  for (const r of (Array.isArray(input) ? input : []).slice(0, 100)) {
    if (typeof r?.t !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.t)) continue;
    const id = clean(r.id, 24);
    if (r.kind === "custom") {
      if (custom.size >= 10 || id !== r.id || !/^u-[a-z0-9]{1,20}$/.test(id) || custom.has(id)) continue;
      if (!Array.isArray(r.days) || !r.days.length || r.days.length > 7 ||
          !r.days.every((n: number) => Number.isInteger(n) && n >= 0 && n <= 6)) continue;
      const title = typeof r.title === "string" ? clean(r.title, 40).trim() : "";
      if (!title) continue;
      if (r.from !== undefined && !day(r.from)) continue;
      custom.add(id);
      reminders.push({ id, t:r.t, title, body:clean(r.body,120), days:[...new Set(r.days)], ...(r.from ? { from:r.from } : {}), ...(day(r.until) ? { until:r.until } : {}) });
    } else if (r.kind === "frase") {
      if (phrase || id !== "frase" || !validLanguage(r.lang)) continue;
      reminders.push({ id, t: r.t, kind: "frase", name: phraseName(r.name), lang: r.lang });
      phrase = true;
    } else if (r.kind == null && /^[hs]-[a-z0-9-]+$/i.test(id) && r.id === id && fixed[id[0].toLowerCase()] < 12) {
      const title = clean(r.title, 80);
      if (!title) continue;
      reminders.push({ id, t: r.t, title, body: clean(r.body, 140) });
      fixed[id[0].toLowerCase()]++;
    }
  }
  return reminders;
}
