export const localNow = (tz: string, instant = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(instant).map((x) => [x.type, x.value]));
  const h = +p.hour % 24;
  return { date: `${p.year}-${p.month}-${p.day}`, min: h * 60 + +p.minute };
};

export function matchesDay(date: string, days?: number[]) {
  return days === undefined || (Array.isArray(days) && days.includes(new Date(date + "T12:00Z").getUTCDay()));
}

// La marca lleva la hora: si se cambia la hora de un aviso ya enviado hoy, vuelve a salir a la nueva.
export const sentMark = (date: string, t: string) => `${date} ${t}`;
// `from`: antes de esa fecha (hora local de la persona) el aviso espera.
export function isDue(r: { id: string; t: string; days?: number[]; from?: string }, now: { date: string; min: number }, sent: Record<string, string>) {
  const [h, m] = String(r.t).split(":").map(Number);
  const late = now.min - (h * 60 + m);               // hasta 5 min de margen por si el cron se retrasa
  return (r.from === undefined || now.date >= r.from) && matchesDay(now.date, r.days) && late >= 0 && late < 5 && ![now.date, sentMark(now.date, r.t)].includes(sent[r.id]);
}
