/**
 * "30h ago" style label, counted from `now`. The caller passes the server's render time for the first render
 * (reading the clock during hydration would let it disagree with the HTML) and the real time after mount.
 */
export function formatRelative(iso: string | null, now: number): string {
  if (!iso) return "—";
  const mins = Math.max(Math.round((now - new Date(iso).getTime()) / 60_000), 0);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 36) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 14) return `${days}d ago`;
  return `${Math.round(days / 7)}w ago`;
}
