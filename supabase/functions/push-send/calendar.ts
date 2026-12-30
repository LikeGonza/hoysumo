type Now = { date: string; min: number };
const formats = new Map<string, Intl.DateTimeFormat>();
const format = (tz: string) => {
  let f = formats.get(tz);
  if (!f) formats.set(tz, f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }));
  return f;
};
export const localNow = (tz: string, instant = new Date()): Now => {
  const p = Object.fromEntries(format(tz).formatToParts(instant).map((x) => [x.type, x.value]));
  const h = +p.hour % 24;
  return { date: `${p.year}-${p.month}-${p.day}`, min: h * 60 + +p.minute };
};
// Los últimos 5 minutos de reloj de la persona (margen por si el cron se retrasa), del más nuevo al más viejo, y uno más para ver los saltos.
export const localWindow = (tz: string, instant = new Date()): Now[] =>
  Array.from({ length: 6 }, (_, i) => localNow(tz, new Date(+instant - i * 60_000)));

export function matchesDay(date: string, days?: number[]) {
  return days === undefined || (Array.isArray(days) && days.includes(new Date(date + "T12:00Z").getUTCDay()));
}

// La marca lleva la hora: si se cambia la hora de un aviso ya enviado hoy, vuelve a salir a la nueva.
export const sentMark = (date: string, t: string) => `${date} ${t}`;
// Día al que corresponde el aviso si toca ahora; vacío si no toca. `from` y `until`: solo entre esas fechas de la persona.
// Una hora que no existe al adelantar el reloj sale al terminar el salto. La que se repite al atrasarlo sale una vez, por la marca.
export function dueDate(r: { id: string; t: string; days?: number[]; from?: string; until?: string }, win: Now[], sent: Record<string, string>) {
  const [h, m] = String(r.t).split(":").map(Number), t = h * 60 + m;
  for (let i = 0; i < win.length - 1; i++) {
    const { date, min } = win[i], prev = win[i + 1];
    if (t > min || !(t === min || (prev.date === date ? t > prev.min : min > 0))) continue;
    if ((r.from === undefined || date >= r.from) && (r.until === undefined || date <= r.until) && matchesDay(date, r.days) && ![date, sentMark(date, r.t)].includes(sent[r.id])) return date;
  }
  return "";
}
