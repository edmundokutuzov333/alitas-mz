const pad = (h) => `${h}h`;

/** Current Maputo time (UTC+2, no DST) as { day: 0-6 (Sunday = 0), mins: minutes since midnight }. */
export function maputoNow(date = new Date()) {
  const t = new Date(date.getTime() + 2 * 3600 * 1000);
  return { day: t.getUTCDay(), mins: t.getUTCHours() * 60 + t.getUTCMinutes() };
}

/** Open/closed state of a store for a Maputo-local { day, mins }. */
export function storeStatus(store, now) {
  if (!store.week || !now) return { state: "unknown", label: "Horário a confirmar" };
  const today = store.week[now.day];
  if (today) {
    const [open, close] = today;
    if (now.mins >= open * 60 && now.mins < close * 60) return { state: "open", label: `Aberta · fecha às ${pad(close)}` };
    if (now.mins < open * 60) return { state: "closed", label: `Fechada · abre às ${pad(open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const next = store.week[(now.day + i) % 7];
    if (next) return { state: "closed", label: i === 1 ? `Fechada · abre amanhã ${pad(next[0])}` : `Fechada · abre às ${pad(next[0])}` };
  }
  return { state: "closed", label: "Fechada" };
}
