// Los personajes con los píxeles de las ilustraciones (tools/recortar-personajes.py). Si el atlas aún no llegó,
// personajes.js dibuja la versión por código.
import { RECORTES } from './recortes-datos.js';
import { imagen } from './imagenes.js';
import { TAU, TINTA, mezcla, disco, linea, halo, pElipse } from './materiales.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);

const PROPIO = { mordi: '#f57f9d', bolo: '#2f9fdc', hilda: '#9563d8', zumbo: '#ffc52e', perla: '#a9e9dc', brasa: '#f8702c', tictac: '#dda23c', nox: '#7462dc' };
const vestidos = new Map();
/** Atlas del personaje; si `color` no es el suyo (un traje de la sastrería), una copia teñida. */
export function atlas(id, color) {
  const img = RECORTES[id] ? imagen(`pj_${id}`) : null;
  if (!img || !color || color === PROPIO[id]) return img;
  const clave = id + color;
  if (!vestidos.has(clave)) vestidos.set(clave, tine(img, PROPIO[id], color));
  return vestidos.get(clave);
}
const hsl = (r, g, b) => { const M = max(r, g, b), m = min(r, g, b), d = M - m, l = (M + m) / 2; if (!d) return [0, 0, l]; const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - abs(2 * l - 1)), l]; };
const rgb = (h, s, l) => { const a = s * min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * max(-1, min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
const deHex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
/** Gira el tono de los píxeles del color del cuerpo; cuernos, cascos y ojos de otro tono se quedan. */
function tine(img, de, a) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, [h0, s0, l0] = hsl(...deHex(de)), [h1, s1, l1] = hsl(...deHex(a)), ks = entre(s1 / (s0 || 1), 0.4, 1.3), dl = (l1 - l0) * 0.6;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const [h, s, l] = hsl(p[i] / 255, p[i + 1] / 255, p[i + 2] / 255), dh = ((h - h0 + 540) % 360) - 180;
    if (s < 0.2 || abs(dh) > 38 || l > 0.93) continue;
    const q = rgb((h1 + dh + 360) % 360, min(1, s * ks), entre(l + dl * (1 - abs(2 * l - 1)), 0, 1));
    p[i] = q[0] * 255; p[i + 1] = q[1] * 255; p[i + 2] = q[2] * 255;
  }
  g.putImageData(d, 0, 0); return c;
}

/** Estampa una pieza del atlas en su sitio (coordenadas en píxeles de la pintura, origen en el centro). */
function pieza(g, img, d, nombre, dx = 0, dy = 0) {
  const p = d.partes[nombre]; if (!p) return;
  g.drawImage(img, p[0], p[1], p[2], p[3], p[4] + dx, p[5] + dy, p[2], p[3]);
}
/** Deforma alrededor de (px,py) lo que pinte `fn`. */
function en(g, px, py, ang, sx, sy, fn) { g.save(); g.translate(px, py); g.rotate(ang); g.scale(sx, sy); g.translate(-px, -py); fn(); g.restore(); }

// ---------- gestos sobre la pintura ----------
function parpado(g, x, y, rx, ry, piel, lin, como, lado) {
  g.fillStyle = piel; g.fill(pElipse(x, y, rx * 1.08, ry * 1.08));
  g.strokeStyle = lin; g.lineWidth = max(3, rx * 0.24); g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (como === 'feliz') { g.moveTo(x - rx * 0.8, y + ry * 0.2); g.quadraticCurveTo(x, y - ry * 0.75, x + rx * 0.8, y + ry * 0.2); }
  else if (como === 'dolor') { g.moveTo(x - rx * 0.65 * lado, y - ry * 0.55); g.lineTo(x + rx * 0.45 * lado, y); g.lineTo(x - rx * 0.65 * lado, y + ry * 0.55); }
  else { g.moveTo(x - rx * 0.85, y); g.quadraticCurveTo(x, y + ry * 0.55, x + rx * 0.85, y); }
  g.stroke();
}
function cejas(g, ojos, lin) {
  ojos.forEach(([x, y, rx, ry], i) => { const l = i ? -1 : 1; linea(g, [x - rx * l, y - ry * 1.45, x + rx * 0.8 * l, y - ry * 0.95], lin, max(4, rx * 0.34)); });
}
/** Bocado: boca grande con lengua y dientes, a la manera de la pintura. w = medio ancho; el labio queda en y. */
function mordisco(g, x, y, w, ab, lin) {
  if (w <= 0 || ab < 0.2) return;
  const h = w * (0.45 + ab * 1.05), p = new Path2D();
  p.moveTo(x - w, y - h * 0.08); p.bezierCurveTo(x - w * 0.45, y + h * 0.12, x + w * 0.45, y + h * 0.12, x + w, y - h * 0.08);
  p.bezierCurveTo(x + w * 1.02, y + h * 0.62, x + w * 0.5, y + h, x, y + h); p.bezierCurveTo(x - w * 0.5, y + h, x - w * 1.02, y + h * 0.62, x - w, y - h * 0.08); p.closePath();
  g.lineJoin = 'round'; g.strokeStyle = lin; g.lineWidth = w * 0.22; g.stroke(p); g.fillStyle = '#4a0a24'; g.fill(p);
  g.save(); g.clip(p);
  disco(g, x, y + h * 1.12, w * 0.78, '#e0486a'); disco(g, x - w * 0.14, y + h * 1.04, w * 0.42, '#f57488');
  linea(g, [x, y + h * 0.56, x, y + h * 0.92], '#c23658', w * 0.08);
  const diente = (cx, cy, an, al) => { g.beginPath(); g.moveTo(x + cx - an, y + cy); g.quadraticCurveTo(x + cx, y + cy + al * 1.5, x + cx + an, y + cy); g.closePath(); g.fillStyle = '#fff7ea'; g.fill(); g.strokeStyle = 'rgba(74,10,36,.55)'; g.lineWidth = w * 0.05; g.stroke(); };
  for (const l of [-1, 1]) { diente(l * w * 0.55, -h * 0.06, w * 0.2, h * 0.3); diente(l * w * 0.16, h * 0.06, w * 0.15, h * 0.17); diente(l * w * 0.42, h * 0.94, w * 0.14, -h * 0.2); }
  g.restore();
}

// ---------- figura entera (los siete) ----------
/**
 * Pinta a un personaje en píxeles de su pintura. s: {f: 0..5, e: estado, parp: bool, ab: 0..1}
 */
function figura(g, img, id, d, s) {
  if (id === 'mordi') { // quieta, con el cuerpo enroscado hacia arriba como en la portada
    for (const [x, y, r] of [[66, -44, 16], [56, -24, 19], [44, -4, 23], [26, 10, 27]]) { g.save(); g.translate(x / d.escala, y / d.escala); g.scale(1 / d.escala, 1 / d.escala); anilloMordi(g, img, d, r, 0); g.restore(); }
    cabezaMordi(g, img, d, { ...s, gx: 0, gy: 0 }); return;
  }
  const fase = (s.f / 6) * TAU, v = sen(fase), [cx, cy, cw, ch] = d.caja, base = cy + ch;
  const muerde = s.e === 'muerde' || s.e === 'furia' || s.e === 'habilidad', k = muerde ? 0.045 : 0.022;
  en(g, 0, base, 0, 1 - v * k * 0.7, 1 + v * k, () => { // respira y se aplasta apoyado en los pies
    const ar = s.arrastre || 0, va = s.paso ? 1 : 0.35;
    const mueve = (detras) => (d.anim || []).forEach(([n, tipo, px, py, atras], i) => {
      if (!d.partes[n] || !atras === detras) return;
      const par = i % 2 ? -1 : 1;
      if (tipo === 'eco') { const a0 = g.globalAlpha; g.globalAlpha = a0 * 0.55; en(g, px, py, (s.f % 2 ? -0.3 : 0.14), 1, 1, () => pieza(g, img, d, n)); g.globalAlpha = a0; return; }
      if (tipo === 'ala') { en(g, px, py, par * ar * 0.22, 1 - abs(sen(fase)) * 0.2, 1, () => pieza(g, img, d, n)); return; }
      if (tipo === 'llave') { en(g, px, py, 0, max(0.2, abs(cos(fase / 2))), 1, () => pieza(g, img, d, n)); return; }
      if (tipo === 'llama') { en(g, px, py, v * 0.07 - ar * 0.4, 1 - v * 0.06, 1 + sen(fase * 2) * 0.1, () => { if (!s.sinLuz) halo(g, px, py - 70, 80, '#ff9a2a', 0.5); pieza(g, img, d, n); }); return; }
      const giro = tipo === 'cola' ? sen(fase) * 0.13 - ar * 0.3 : sen(fase + (i > 1 ? Math.PI : 0)) * par * (tipo === 'brazo' ? 0.16 : 0.09) * va; // cola, brazos y patas
      en(g, px, py, giro, 1, 1, () => pieza(g, img, d, n));
    });
    mueve(true);
    if (s.paso) en(g, cx + cw / 2, cy + ch * 0.45, sen(fase) * 0.06, 1 + cos(fase * 2) * 0.02, 1 - cos(fase * 2) * 0.02, () => pieza(g, img, d, 'cuerpo'));
    else pieza(g, img, d, 'cuerpo');
    mueve(false);
    const lin = d.linea;
    if (s.parp || s.e === 'feliz' || s.e === 'dolor') d.ojos.forEach(([x, y, rx, ry, piel], i) => parpado(g, x, y, rx, ry, piel, lin, s.e === 'feliz' || s.e === 'dolor' ? s.e : 'cierra', i ? -1 : 1));
    if (s.e === 'furia') cejas(g, d.ojos, lin);
    if (s.ab > 0) {
      const [a, b] = d.ojos, ojoAbajo = (a[1] + a[3] + (b || a)[1] + (b || a)[3]) / 2, w = d.boca[2] * 1.2; // la boca pintada, abierta del todo
      mordisco(g, d.boca[0], max(d.boca[1] - w * 0.3, ojoAbajo - w * 0.1), w, s.ab, lin);
    }
  });
}

// ---------- Mordi ----------
function cabezaMordi(g, img, d, s) {
  const fase = (s.f / 6) * TAU, lin = d.linea, P = d.partes;
  for (const n of [0, 1]) { // antenas de farol: se mecen desde la base
    const t = P[`tallo${n}`], w = sen(fase + n * 2) * 0.06 + (s.e === 'dolor' ? (n ? 0.25 : -0.25) : 0);
    en(g, t[4] + t[2], t[5] + t[3], w, 1, 1, () => {
      const [ox, oy, r] = d.orbes[n];
      if (!s.sinLuz) halo(g, ox, oy, r * 3.2 * (s.e === 'furia' || s.e === 'habilidad' ? 1.3 : 1), '#ffd95a', 0.9);
      pieza(g, img, d, `tallo${n}`); pieza(g, img, d, `orbe${n}`);
    });
  }
  pieza(g, img, d, 'cabeza');
  const [bx, by] = d.boca;
  if (s.e === 'dolor') linea(g, [bx - 42, by + 42, bx - 10, by + 30, bx + 22, by + 44, bx + 52, by + 26], lin, 7);
  else en(g, bx, by + 6, 0, 1, 0.28 + s.ab * 0.78, () => pieza(g, img, d, 'boca'));
  d.ojos.forEach(([x, y, rx, ry], i) => {
    if (s.parp || s.e === 'feliz' || s.e === 'dolor') { parpado(g, x, y, rx, ry, '#f273a6', lin, s.e === 'feliz' || s.e === 'dolor' ? s.e : 'cierra', i ? -1 : 1); return; }
    pieza(g, img, d, `ojo${i}`);
    const [px, py] = d.pupilas[i];
    pieza(g, img, d, `pupila${i}`, s.gx * rx * 0.2 - (s.gx ? px * 0.6 : 0), s.gy * ry * 0.2 - (s.gy ? py * 0.6 : 0));
  });
  if (s.e === 'furia') cejas(g, d.ojos, lin);
}
function anilloMordi(g, img, d, r, paso, pies = true, col = '') { // anillo: la cabeza pintada en pequeño, con barriga clara y dos patitas como en el icono
  const piel = col && col !== PROPIO.mordi ? col : '#ea6496';
  if (pies) for (const l of [-1, 1]) {
    const x = l * r * 0.42, y = r * 0.8 + l * paso * 0.6, pata = pElipse(x, y + r * 0.14, r * 0.19, r * 0.27);
    g.strokeStyle = d.linea; g.lineWidth = r * 0.17; g.stroke(pata); g.fillStyle = piel; g.fill(pata); disco(g, x - r * 0.04, y + r * 0.1, r * 0.08, mezcla(piel, '#ffffff', 0.3));
  }
  g.save(); g.scale(r / d.r, r / d.r); pieza(g, img, d, 'cabeza'); g.restore();
  g.save(); g.clip(pElipse(0, 0, r * 0.88, r * 0.86));
  const panza = pElipse(0, r * 1.1, r * 1.12, r * 0.66); g.fillStyle = mezcla(piel, '#ffd9e0', 0.42); g.fill(panza); g.strokeStyle = mezcla(piel, d.linea, 0.3); g.lineWidth = r * 0.07; g.stroke(panza);
  g.restore();
  const pt = d.partes.punto;
  if (pt) g.drawImage(img, pt[0], pt[1], pt[2], pt[3], r * 0.3, -r * 0.66, r * 0.34, r * 0.34 * (pt[3] / pt[2]));
}
function cuentaMordi(g, img, d, i) {
  const c = d.partes.cuenta, r = 10 - i;
  if (i === 0) halo(g, 0, 0, r * 3.6, '#ffd95a', 0.6);
  g.drawImage(img, c[0], c[1], c[2], c[3], -r, -r, r * 2, r * 2);
}

const tinta = (g, e, t) => { // furia enciende, dolor parpadea en blanco
  const f = e === 'furia' ? ((t * 9) | 0) % 2 : e === 'dolor' ? ((t * 14) | 0) % 2 : 0;
  if (!f) return;
  g.save(); g.globalCompositeOperation = 'source-atop'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = e === 'furia' ? 'rgba(255,90,30,.15)' : 'rgba(255,255,255,.55)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
};
const conTinta = (e, t) => (e === 'furia' ? ((t * 9) | 0) % 2 : e === 'dolor' ? ((t * 14) | 0) % 2 : 0);

/** Caja en unidades del títere de la figura entera, con aire para alas y saltos. */
function cajaDe(d) { if (!d.caja) return [-68, -66, 156, 110]; const [x, y, w, h] = d.caja, e = d.escala, m = max(w, h) * e * 0.09; return [x * e - m, y * e - m, w * e + 2 * m, h * e + 2 * m]; }

/**
 * Personaje en juego. g ya está en unidades del títere con el origen en la cabeza. H: {capa, ruta, punto}.
 * p: pose de personajes.js
 */
export function pintaJuego(g, img, H, p, k) {
  const { id, t, e } = p, d = RECORTES[id], col = p.color || '';
  const boca = Math.round(p.ab * (id === 'mordi' ? 2 : 4)) / (id === 'mordi' ? 2 : 4), parp = (t % 3.4) > 3.24 && e !== 'furia';
  if (id !== 'mordi') {
    // nunca cabeza abajo: se voltea según el rumbo, se inclina hasta 35° y se lanza a cada bocado
    const lado = p.dx > 0.3 ? 1 : p.dx < -0.3 ? -1 : d.mira || 1, volteo = d.mira && lado !== d.mira ? -1 : 1;
    const va = p.vel > 0.15, qx = Math.round(entre(p.dx, -1, 1) * 2) / 2, qy = Math.round(entre(p.dy, -1, 1) * 3) / 3;
    const inclina = va ? lado * (qy * 0.55 + abs(qx) * 0.1) : 0, f = [0, 1, 3, 4][((t * (id === 'zumbo' || id === 'nox' ? 12 : va ? 9 : 4)) | 0) % 4];
    const ab = e === 'muerde' || e === 'furia' || e === 'habilidad' ? (p.ab > 0.66 ? 1 : p.ab > 0.25 ? 0.6 : 0) : 0, lanza = va ? 2 + ab * 9 : ab * 4;
    const rumbo = Math.atan2(qy, qx), estira = va ? 0.06 + ab * 0.06 : 0;
    const [x, y, w, h] = cajaDe(d), R = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [a * cos(inclina) - b * sen(inclina), a * sen(inclina) + b * cos(inclina)]);
    const m = max(...R.map((r) => abs(r[0]))) * (1 + estira), arr = min(...R.map((r) => r[1])) * (1 + estira), aba = max(...R.map((r) => r[1])) * (1 + estira);
    H.capa(g, k, `pj|${id}${col}|${f}|${volteo}|${inclina.toFixed(2)}|${va ? rumbo.toFixed(2) : ''}|${e}|${parp ? 1 : 0}|${ab}|${conTinta(e, t)}`, -m, arr, m * 2, aba - arr, p.dx * lanza, p.dy * lanza, (q) => {
      q.save();
      if (estira) { q.rotate(rumbo); q.scale(1 + estira, 1 - estira * 0.6); q.rotate(-rumbo); }
      q.rotate(inclina); q.scale(volteo * d.escala, d.escala); figura(q, img, id, d, { f, e, parp, ab, paso: va, arrastre: va ? qy * lado * volteo : 0 }); q.restore();
      tinta(q, e, t);
    });
    return;
  }
  // Mordi: cuentas, anillos que ondulan por el recorrido y la cabeza
  H.ruta(p);
  const meneo = 3 + p.vel * 5, R = [28, 25, 22, 19, 16], D = [33, 54, 72, 88, 102];
  for (let i = 3; i >= 0; i--) { const [x, y] = H.punto(116 + i * 11, meneo * 1.6, t); H.capa(g, k, `pjc|${i}${col}`, -30, -30, 60, 60, x, y, (q) => cuentaMordi(q, img, d, i)); }
  const pies = abs(p.dy) < 0.7; // bajando en vertical no se ven
  for (let i = 4; i >= 0; i--) {
    const [x, y] = H.punto(D[i], meneo, t), f = (((t * (p.vel > 0.5 ? 9 : 5)) | 0) + i) % 4, r = R[i];
    H.capa(g, k, `pja|${i}${col}|${pies ? 1 : 0}|${f}|${conTinta(e, t)}`, -36, -36, 72, 80, x, y, (q) => { const paso = sen((f * TAU) / 4) * 3, alto = sen((f * TAU) / 4) * 0.05; q.scale(1 - alto, 1 + alto); anilloMordi(q, img, d, r, paso, pies, col); tinta(q, e, t); });
  }
  const volteo = p.dx > 0.3 ? -1 : 1, inclina = Math.round(entre(p.dx, -1, 1)) * 0.11 + (p.dy < -0.6 ? -0.08 : 0);
  const gx = entre(Math.round(p.mx * 1.4), -1, 1), gy = entre(Math.round(p.my * 1.4), -1, 1), f = (((t * 3) | 0) % 4) * 1.5;
  H.capa(g, k, `pjm|${col}${f}|${volteo}|${inclina}|${e}|${parp ? 1 : 0}|${boca}|${gx}|${gy}|${conTinta(e, t)}`, -80, -84, 160, 140, 0, 0, (q) => {
    q.save(); q.rotate(inclina); q.scale(volteo * d.escala, d.escala); cabezaMordi(q, img, d, { f, e, parp, ab: e === 'habilidad' ? 1.2 : boca, gx: gx * volteo, gy }); q.restore();
    tinta(q, e, t);
  });
}

/** Cómo colocar la figura en una caja de retrato de 100x100: [escala del títere, x, y]. */
export function encuadre(id) {
  if (id === 'mordi') return [0.53, -8, 17];
  const [x, y, w, h] = cajaDe(RECORTES[id]), s = min(94 / w, 94 / h) * 1.08;
  return [s, -(x + w / 2) * s, -(y + h / 2) * s];
}

/** Silueta de bloqueado: el mismo dibujo, en sombra y con canto de luz para fondos oscuros. */
export function pintaSilueta(g, img, H, id, k, claro) {
  const d = RECORTES[id], [x, y, w, h] = cajaDe(d);
  H.capa(g, k, `pjs|${id}${img.width}`, x, y, w, h, 0, 0, (q) => {
    const c = q.canvas, forma = (color) => {
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
      const u = o.getContext('2d'); u.setTransform(q.getTransform()); u.scale(d.escala, d.escala); figura(u, img, id, d, { f: 0, e: 'reposo', parp: false, ab: 0, sinLuz: true });
      u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'source-atop'; u.fillStyle = color; u.fillRect(0, 0, o.width, o.height); return o;
    };
    const luz = forma(claro), sombra = forma('rgba(34,14,48,.88)'), a = max(1.5, c.width / 90);
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 8; i++) q.drawImage(luz, cos((i / 8) * TAU) * a, sen((i / 8) * TAU) * a);
    q.drawImage(sombra, 0, 0); q.restore();
  });
}

/** Anclas para el equipo, en unidades del títere (relativas a la cabeza). */
export function anclasPintadas(id, dx) {
  const d = RECORTES[id], e = d.escala, volteo = id === 'mordi' ? (dx > 0.3 ? -1 : 1) : (d.mira && (dx > 0.3 ? 1 : dx < -0.3 ? -1 : d.mira) !== d.mira ? -1 : 1);
  const b = id === 'mordi' ? [d.boca[0], d.boca[1] + 10, 62] : d.boca;
  return { boca: [b[0] * e * volteo, b[1] * e, (b[2] || 14) * e], cuello: [b[0] * e * volteo * 0.6, b[1] * e + 20], cabeza: id === 'mordi' ? -38 : d.caja[1] * e + 8, costado: id === 'mordi' ? 50 : (d.caja[2] * e) / 2 + 6 };
}
