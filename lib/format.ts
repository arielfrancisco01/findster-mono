const DATE = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Luanda',
});
const TIME = new Intl.DateTimeFormat('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Luanda' });

/** dd/mm/aaaa. Uma data sem hora (aaaa-mm-dd) não sofre conversão de fuso. */
export function formatDatePt(value: string): string {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) return `${day[3]}/${day[2]}/${day[1]}`;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : DATE.format(d);
}

export function formatZone(municipality: string | null, neighbourhood: string | null): string {
  return [municipality, neighbourhood].filter(Boolean).join(', ') || 'não indicada';
}

export function formatDateTimePt(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return `${formatDatePt(value)} às ${TIME.format(d)}`;
}

export function relativeTimePt(value: string): string {
  const d = new Date(value).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - d);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 60) return `há ${Math.max(1, minutes)} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `há ${days} d`;
  return formatDatePt(value);
}
