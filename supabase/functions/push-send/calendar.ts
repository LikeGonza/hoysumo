export const localNow = (tz: string, instant = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(instant).map((x) => [x.type, x.value]));
  const h = +p.hour % 24;
  return { date: `${p.year}-${p.month}-${p.day}`, min: h * 60 + +p.minute };
};

export function matchesDay(date: string, days?: number[]) {
  return days === undefined || (Array.isArray(days) && days.includes(new Date(date + "T12:00Z").getUTCDay()));
}
