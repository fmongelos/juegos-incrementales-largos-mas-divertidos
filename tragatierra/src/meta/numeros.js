// Números legibles y cortos para cualquier tamaño: 9999 · 12,3 k · 4,5 M · 1,2 B · 7,8 T · 3 aa · 5 ab...
const SUF = ['', 'k', 'M', 'B', 'T'], L = 'abcdefghijklmnopqrstuvwxyz';
export function fmt(n) {
  if (!Number.isFinite(n)) return '∞';
  const s = n < 0 ? '-' : '';
  let v = Math.floor(Math.abs(n));
  if (v < 10000) return s + v;
  let i = 0;
  while (v >= 1000) { v /= 1000; i++; }
  if (v >= 999.5) { v /= 1000; i++; }
  const suf = SUF[i] ?? L[Math.floor((i - 5) / 26) % 26] + L[(i - 5) % 26];
  return s + (v < 100 ? (Math.floor(v * 10) / 10).toString().replace('.', ',') : Math.floor(v)) + ' ' + suf;
}
