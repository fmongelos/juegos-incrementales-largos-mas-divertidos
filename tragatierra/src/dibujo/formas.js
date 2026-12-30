// Formas compartidas, portadas tal cual del prototipo. `criatura` es el dibujo de reserva si falta src/arte.
export const TAU = Math.PI * 2, OSCURO = '#1d0926';
export const TIT = "'Dela Gothic One','Arial Black',system-ui,sans-serif";
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mezcla = (c, d, t) => { const a = hex(c), b = hex(d); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`; };
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
export const azar = (a, b) => a + Math.random() * (b - a);
export const limite = (v, a, b) => (v < a ? a : v > b ? b : v);
export function circulo(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
export function poli(g, pts, fill, stroke, lw) {
  g.beginPath(); for (let i = 0; i < pts.length; i += 2) g[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}

export function gema(g, x, y, r, color, gorda) {
  const n = gorda ? 6 : 4;
  g.save(); g.translate(x, y);
  g.globalAlpha = 0.28; circulo(g, 0, 0, r * 1.45, color); g.globalAlpha = 1;
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i * TAU) / n, rr = gorda || i % 2 === 0 ? r : r * 0.78; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath();
  g.fillStyle = color; g.fill();
  g.lineWidth = Math.max(1, r * 0.2); g.strokeStyle = '#1a0b2a'; g.stroke();
  g.fillStyle = '#fff'; g.globalAlpha = 0.75;
  g.beginPath(); g.moveTo(0, -r * 0.75); g.lineTo(-r * 0.55, -r * 0.05); g.lineTo(0, r * 0.05); g.closePath(); g.fill();
  g.fillStyle = '#000'; g.globalAlpha = 0.18;
  g.beginPath(); g.moveTo(0, r * 0.8); g.lineTo(r * 0.6, 0); g.lineTo(0, r * 0.05); g.closePath(); g.fill();
  g.restore();
}

// La glotona: cabeza redonda, boca enorme, dos antenas con farolillo y cola de bolitas.
// o: mordiendo, furia, cuerno, cola, mira (ángulo de la mirada), cara: 'feliz' | 'dolor'
export function criatura(g, x, y, r, ang, t, o = {}) {
  const cola = o.cola;
  if (cola) for (let i = cola.length - 1; i >= 0; i--) {
    const k = r * (0.72 - i * 0.14);
    circulo(g, cola[i].x, cola[i].y, k + 2, '#2a0a35');
    circulo(g, cola[i].x, cola[i].y, k, i % 2 ? '#ff7ac0' : '#ff4fa8');
    circulo(g, cola[i].x - k * 0.25, cola[i].y - k * 0.3, k * 0.28, '#ffd0ea');
  }
  g.save(); g.translate(x, y);
  g.lineCap = 'round';
  for (let s = -1; s <= 1; s += 2) {
    const a = ang + Math.PI + s * 0.62 + Math.sin(t * 9 + s) * 0.14;
    const ex = Math.cos(a) * r * 1.75, ey = Math.sin(a) * r * 1.75;
    g.strokeStyle = '#2a0a35'; g.lineWidth = r * 0.2;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + s * 0.5) * r * 1.3, Math.sin(a + s * 0.5) * r * 1.3, ex, ey); g.stroke();
    g.globalAlpha = 0.3; circulo(g, ex, ey, r * 0.48, '#fff27a'); g.globalAlpha = 1;
    circulo(g, ex, ey, r * 0.24, '#fff27a');
  }
  g.rotate(ang);
  if (o.cuerno) {
    const L = r * (1.55 + 0.25 * o.cuerno);
    poli(g, [r * 0.55, -r * 0.55, L, 0, r * 0.55, r * 0.55], '#dfe9ff', '#2a0a35', 2);
    g.strokeStyle = '#6f7fb8';
    for (let i = 0; i < 3; i++) { const u = (i + ((t * 5) % 1)) / 3, xx = r * 0.8 + u * (L - r * 0.8), h = r * 0.45 * (1 - u); g.beginPath(); g.moveTo(xx - h * 0.4, -h); g.lineTo(xx + h * 0.4, h); g.stroke(); }
  }
  circulo(g, 0, 0, r + 2.5, '#2a0a35');
  circulo(g, 0, 0, r, o.furia ? (((t * 12) | 0) % 2 ? '#fff27a' : '#ffa13d') : '#ff4fa8');
  circulo(g, -r * 0.05, -r * 0.18, r * 0.7, o.furia ? '#ffd84a' : '#ff6fba');
  const m = 0.28 + Math.abs(Math.sin(t * 13)) * (o.mordiendo ? 0.5 : 0.18);
  g.fillStyle = '#3a0730';
  g.beginPath(); g.moveTo(r * 0.05, 0); g.arc(0, 0, r * 0.98, -m, m); g.closePath(); g.fill();
  for (let s = -1; s <= 1; s += 2) {
    g.save(); g.rotate(s * m);
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(r * 0.96, 0); g.lineTo(r * 0.72, -s * r * 0.27); g.lineTo(r * 0.52, 0); g.closePath(); g.fill();
    g.restore();
  }
  g.restore();
  // ojos siempre derechos; la pupila sigue a la mirada
  const cx = Math.cos(ang), cy = Math.sin(ang), px = -cy, py = cx, parp = (t % 3.1) < 0.12;
  const mx = o.mira === undefined ? cx : Math.cos(o.mira), my = o.mira === undefined ? cy : Math.sin(o.mira);
  for (let s = -1; s <= 1; s += 2) {
    const ex = x + px * s * r * 0.43 - cx * r * 0.05, ey = y + py * s * r * 0.43 - cy * r * 0.05;
    circulo(g, ex, ey, r * 0.36, '#2a0a35');
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, r * 0.12); g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.cara === 'dolor') { g.beginPath(); g.moveTo(ex - s * r * 0.2, ey - r * 0.17); g.lineTo(ex + s * r * 0.14, ey); g.lineTo(ex - s * r * 0.2, ey + r * 0.17); g.stroke(); continue; }
    if (o.cara === 'feliz') { g.beginPath(); g.arc(ex, ey + r * 0.08, r * 0.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (parp) continue;
    circulo(g, ex, ey, r * 0.3, '#fff');
    circulo(g, ex + mx * r * 0.11, ey + my * r * 0.11, r * 0.17, '#22062e');
    circulo(g, ex + mx * r * 0.11 - r * 0.06, ey + my * r * 0.11 - r * 0.07, r * 0.065, '#fff');
  }
}

export function corazon(g, x, y, s) {
  g.beginPath(); g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.75, y - s * 1.25, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.75, y - s * 1.25, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  g.fill();
}

// Losa tallada en piedra o cristal, como imagen de fondo.
export function losa(w, h, base, o = {}) {
  const c = lienzo(w * 2, h * 2), g = c.getContext('2d'); g.scale(2, 2);
  let s = o.semilla || 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const k = Math.min(12, h * 0.28), j = () => rnd() * 3, prof = o.prof ?? 6;
  const borde = [k + j(), 1.5, w * 0.5, 1.5 + j(), w - k - j(), 1.5, w - 1.5, k + j(), w - 1.5 - j(), h * 0.55, w - 1.5, h - k - j(), w - k, h - 1.5, w * 0.45, h - 1.5 - j(), k + j(), h - 1.5, 1.5, h - k, 1.5 + j(), h * 0.45, 1.5, k + j()];
  poli(g, borde, OSCURO, OSCURO, 3);
  g.save(); poli(g, borde); g.clip();
  g.fillStyle = mezcla(base, '#000000', 0.4); g.fillRect(0, 0, w, h);
  const cara = [k, 4, w - k, 4, w - 4, k, w - 4, h - prof - k, w - k, h - prof - 2, k, h - prof - 2, 4, h - prof - k, 4, k];
  // biseles: la luz viene de arriba a la izquierda
  poli(g, [0, 0, w, 0, w - 4, k, w - k, 4, k, 4, 4, k], mezcla(base, '#ffffff', 0.5));
  poli(g, [0, 0, 4, k, 4, h - prof - k, 0, h], mezcla(base, '#ffffff', 0.25));
  const gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, mezcla(base, '#ffffff', 0.14)); gr.addColorStop(1, mezcla(base, '#000000', 0.14));
  poli(g, cara, gr);
  g.save(); poli(g, cara); g.clip();
  if (o.cristal) {
    g.globalAlpha = 0.16; poli(g, [w * 0.05, 0, w * 0.32, 0, w * 0.1, h, -w * 0.2, h], '#fff'); poli(g, [w * 0.62, 0, w * 0.72, 0, w * 0.5, h, w * 0.42, h], '#fff'); g.globalAlpha = 1;
  } else {
    for (let i = 0; i < (w * h) / 260; i++) { g.globalAlpha = 0.14; circulo(g, rnd() * w, rnd() * h, 0.8 + rnd() * 2.2, rnd() < 0.5 ? '#fff' : '#000'); }
    g.globalAlpha = 0.35; g.strokeStyle = '#000'; g.lineWidth = 1.2; let x = w * (0.65 + rnd() * 0.3), y = 0; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 4; i++) g.lineTo((x += azarS(rnd) * 10), (y += 5 + rnd() * 6)); g.stroke();
    g.globalAlpha = 1;
  }
  g.restore(); g.restore();
  return c.toDataURL();
}
const azarS = (rnd) => rnd() * 2 - 1;

