const fmt = (d) => d.toLocaleDateString('en-CA');
export const today = () => fmt(new Date());
export const lastDays = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return fmt(d); });
export function streak(days = []) {
  const s = new Set(days);
  const d = new Date();
  if (!s.has(fmt(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (s.has(fmt(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
