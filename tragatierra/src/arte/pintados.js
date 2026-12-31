// Los personajes con los píxeles de las ilustraciones (tools/recortar-personajes.py). Si el atlas aún no llegó,
// personajes.js dibuja la versión por código.
import { RECORTES } from './recortes-datos.js';
import { imagen } from './imagenes.js';
import { ESQUELETOS, hojaEsqueleto, pintaEsqueleto, golpe, rebote, chispazo } from './esqueleto.js';
import { HAY_PRIMO, hojaPrimo } from './primos.js';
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
/** El mismo giro de tono que el traje, para un color suelto (los anillos de los primos). */
export function tono(c, de, a) {
  const [h0, s0, l0] = hsl(...deHex(de)), [h1, s1, l1] = hsl(...deHex(a)), [h, s, l] = hsl(...deHex(c)), dh = ((h - h0 + 540) % 360) - 180;
  if (s < 0.2 || abs(dh) > 38) return c;
  return '#' + rgb((h1 + dh + 360) % 360, min(1, s * entre(s1 / (s0 || 1), 0.4, 1.3)), entre(l + (l1 - l0) * 0.6 * (1 - abs(2 * l - 1)), 0, 1)).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}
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
export function parpado(g, x, y, rx, ry, piel, lin, como, lado) {
  g.fillStyle = piel; g.fill(pElipse(x, y, rx * 1.08, ry * 1.08));
  g.strokeStyle = lin; g.lineWidth = max(3, rx * 0.24); g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (como === 'feliz') { g.moveTo(x - rx * 0.8, y + ry * 0.2); g.quadraticCurveTo(x, y - ry * 0.75, x + rx * 0.8, y + ry * 0.2); }
  else if (como === 'dolor') { g.moveTo(x - rx * 0.65 * lado, y - ry * 0.55); g.lineTo(x + rx * 0.45 * lado, y); g.lineTo(x - rx * 0.65 * lado, y + ry * 0.55); }
  else { g.moveTo(x - rx * 0.85, y); g.quadraticCurveTo(x, y + ry * 0.55, x + rx * 0.85, y); }
  g.stroke();
}
export function cejas(g, ojos, lin) {
  ojos.forEach(([x, y, rx, ry], i) => { const l = i ? -1 : 1; linea(g, [x - rx * l, y - ry * 1.45, x + rx * 0.8 * l, y - ry * 0.95], lin, max(4, rx * 0.34)); });
}
/** Bocado: boca grande con lengua y dientes, a la manera de la pintura. w = medio ancho; el labio queda en y. */
export function mordisco(g, x, y, w, ab, lin) {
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
  if (HAY_PRIMO[id]) { // en unidades de la pintura de Mordi, como él
    const h = hojaDePrimo(img, RECORTES[id], id, atlas('mordi'), 2.5, ''), u = 1 / d.escala, [bx, by] = h.d.boca;
    for (let i = 3; i >= 0; i--) { const [x, y] = ENROSCADO[3 - i]; g.save(); g.scale(u, u); g.translate(x, y); pon(g, h.anillo[3 - i][1][0]); g.restore(); }
    pon(g, h.base[0]); g.save(); g.translate(bx, by + 6); g.scale(1, 0.7); g.translate(-bx, -by - 6); pon(g, h.boca); g.restore(); pon(g, h.gesto('0,0')); return;
  }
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
  else en(g, bx + (s.gx || 0) * 13, by + 6 + (s.gy || 0) * 7, 0, 1, 0.28 + s.ab * 0.78, () => pieza(g, img, d, 'boca'));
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

/** Caja en unidades del títere de la figura entera, con aire para alas y saltos. */
function cajaDe(d) { if (!d.caja) return [-68, -66, 156, 110]; const [x, y, w, h] = d.caja, e = d.escala, m = max(w, h) * e * 0.09; return [x * e - m, y * e - m, w * e + 2 * m, h * e + 2 * m]; }

// ---------- hojas: todo lo que se repite se hornea una vez por personaje; en partida solo se estampa ----------
const HOJAS = new Map(); // id|color -> {q, …}; las menos usadas salen primero
function lienzo(w, h) { const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; }
/** Sprite de lo que pinte `fn` en la caja (x,y,w,h), a q píxeles por unidad. */
export function hornea(q, x, y, w, h, fn) {
  const c = lienzo(max(1, Math.ceil(w * q)), max(1, Math.ceil(h * q))), g = c.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.scale(q, q); g.translate(-x, -y); fn(g);
  return { c, x, y, w: c.width / q, h: c.height / q };
}
export const pon = (g, s, dx = 0, dy = 0) => g.drawImage(s.c, s.x + dx, s.y + dy, s.w, s.h);
export function tenir(g, color) { g.save(); g.globalCompositeOperation = 'source-atop'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = color; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }

/** El iris pintado, corrido dentro de su ojo (gx, gy de -1 a 1): la mirada va hacia donde va el dedo. */
function mirar(g, img, d, gx, gy) {
  const p = d.partes.cuerpo;
  d.ojos.forEach(([x, y, rx, ry]) => {
    g.save(); g.clip(pElipse(x, y, rx * 0.93, ry * 0.93));
    g.fillStyle = '#f7f4ff'; g.fill(pElipse(x, y, rx * 0.8, ry * 0.8));
    g.translate(gx * rx * 0.17, gy * ry * 0.15); g.clip(pElipse(x, y, rx * 0.78, ry * 0.78));
    g.drawImage(img, p[0], p[1], p[2], p[3], p[4], p[5], p[2], p[3]); g.restore();
  });
}
const OJOS_FIJOS = { tictac: 0.6 }; // una lente: el iris apenas se mueve
const GESTOS = ['n', 'f', 'u', 'd', 'parp', 'feliz', 'dolor', 'blanco', 'furia'];
function cuerpoCon(q, img, d, id, gesto, mira) {
  const [x, y, w, h] = d.partes.cuerpo.slice(4, 6).concat(d.partes.cuerpo.slice(2, 4));
  return hornea(q, x, y, w, h, (g) => {
    pieza(g, img, d, 'cuerpo');
    const k = OJOS_FIJOS[id] || 1, lin = d.linea;
    if (gesto === 'f' || gesto === 'furia') mirar(g, img, d, (mira || 1) * k, 0);
    if (gesto === 'u') mirar(g, img, d, mira * 0.4 * k, -k);
    if (gesto === 'd') mirar(g, img, d, mira * 0.4 * k, k);
    if (gesto === 'parp' || gesto === 'feliz' || gesto === 'dolor' || gesto === 'blanco') d.ojos.forEach(([ox, oy, rx, ry, piel], i) => parpado(g, ox, oy, rx, ry, piel, lin, gesto === 'parp' ? 'cierra' : gesto === 'blanco' ? 'dolor' : gesto, i ? -1 : 1));
    if (gesto === 'furia') { cejas(g, d.ojos, lin); tenir(g, 'rgba(255,80,30,.2)'); }
    if (gesto === 'blanco') tenir(g, 'rgba(255,255,255,.6)');
  });
}
function hojaFigura(img, d, id, q) {
  const H = { q, partes: {}, cuerpo: {} };
  for (const [n] of d.anim || []) { const p = d.partes[n]; if (p) H.partes[n] = hornea(q, p[4], p[5], p[2], p[3], (g) => pieza(g, img, d, n)); }
  H.gesto = (g) => (H.cuerpo[g] ||= cuerpoCon(q, img, d, id, g, d.mira));
  for (const g of GESTOS) H.gesto(g);
  return H;
}
const ANILLOS = [27.5, 24, 20.5, 16.5];
function hojaMordi(img, d, q, col) { // q: píxeles por unidad del títere
  const H = { q, anillo: [], ojos: {} }, a = q * d.escala;
  H.anillo = ANILLOS.map((r) => [false, true].map((pies) => [-3, 3].map((paso) => hornea(q, -r * 1.25, -r * 1.25, r * 2.5, r * 2.75, (g) => anilloMordi(g, img, d, r, paso, pies, col)))));
  H.bola = hornea(q, -28, -28, 56, 56, (g) => cuentaMordi(g, img, d, 1));
  H.base = [-1, 1].map((v) => hornea(a, -82 / d.escala, -84 / d.escala, 160 / d.escala, 136 / d.escala, (g) => {
    for (const n of [0, 1]) {
      const t = d.partes[`tallo${n}`], [ox, oy, r] = d.orbes[n];
      en(g, t[4] + t[2], t[5] + t[3], v * (n ? -0.07 : 0.07), 1, 1, () => { halo(g, ox, oy, r * 3.2, '#ffd95a', 0.9); pieza(g, img, d, `tallo${n}`); pieza(g, img, d, `orbe${n}`); });
    }
    pieza(g, img, d, 'cabeza');
  }));
  const b = d.partes.boca;
  H.boca = hornea(a, b[4], b[5], b[2], b[3], (g) => pieza(g, img, d, 'boca'));
  const xs = d.ojos.flatMap(([x, , rx]) => [x - rx * 1.5, x + rx * 1.5]), ys = d.ojos.flatMap(([, y, , ry]) => [y - ry * 1.9, y + ry * 1.4]);
  const caja = [min(...xs), min(...ys), max(...xs) - min(...xs), max(...ys) - min(...ys)];
  H.gesto = (clave) => (H.ojos[clave] ||= hornea(a, ...caja, (g) => {
    const cerrado = clave === 'parp' || clave === 'feliz' || clave === 'dolor', [gx, gy] = clave === 'furia' ? [0, 0] : cerrado ? [0, 0] : clave.split(',').map(Number);
    d.ojos.forEach(([x, y, rx, ry], i) => {
      if (cerrado) { parpado(g, x, y, rx, ry, '#f273a6', d.linea, clave === 'parp' ? 'cierra' : clave, i ? -1 : 1); return; }
      pieza(g, img, d, `ojo${i}`);
      const [px, py] = d.pupilas[i];
      pieza(g, img, d, `pupila${i}`, gx * rx * 0.22 - (gx ? px * 0.6 : 0), gy * ry * 0.22 - (gy ? py * 0.6 : 0));
    });
    if (clave === 'furia') cejas(g, d.ojos, d.linea);
  }));
  for (const c of ['-1,-1', '-1,0', '-1,1', '0,-1', '0,0', '0,1', '1,-1', '1,0', '1,1', 'parp', 'feliz', 'dolor', 'furia']) H.gesto(c);
  return H;
}
/** La hoja del personaje a la resolución pedida (se rehace solo si hace falta bastante más). */
function hoja(img, d, id, col, q, retrato) {
  const rig = ESQUELETOS[id] && !retrato, clave = id + col + (rig ? '' : '|p');
  let H = HOJAS.get(clave);
  if (!H || H.img !== img || H.q * 1.05 < min(q, rig ? 1 : id === 'mordi' ? 1 / d.escala : 1)) {
    const tam = id === 'mordi' ? min(q * 1.6, 1 / d.escala) : min(q * 1.6, 1);
    H = id === 'mordi' ? hojaMordi(img, d, tam, col) : rig ? hojaEsqueleto(img, d, id, min(q * 1.6, 1)) : hojaFigura(img, d, id, tam);
    H.img = img; HOJAS.delete(clave); HOJAS.set(clave, H);
    if (HOJAS.size > 4) HOJAS.delete(HOJAS.keys().next().value);
  }
  return H;
}

const MAXIMA = [42, 33, 29, 25, 20]; // entre cabeza, anillos y cola: por debajo de la suma de radios
const SITIO = new Float64Array(20); // x, y y dirección de los cuatro anillos y la cola
const PRIMOS_HECHOS = new Map();
// en el retrato el cuerpo se enrosca como el de Mordi
const ENROSCADO = [[66, -44], [56, -24], [44, -4], [26, 10]];
function hojaDePrimo(img, d, id, mordi, k, col) {
  const dm = RECORTES.mordi, q = min(k * 1.6, 1 / dm.escala), clave = id + col;
  let H = PRIMOS_HECHOS.get(clave);
  if (!H || H.img !== img || H.q * 1.05 < min(q, k)) { H = hojaPrimo(img, d, id, { img: mordi, d: dm }, q, col); H.img = img; PRIMOS_HECHOS.set(clave, H); }
  return H;
}

// ---------- dirección: suavizada en el tiempo, para que ni el giro ni la vuelta den saltos a 30 cuadros ----------
const MEMORIA = new WeakMap(); // por objeto de opciones: en partida es siempre el mismo
function direccion(p, mira) {
  let m = MEMORIA.get(p.o);
  const dt = m ? p.t - m.t : -1, quiere = p.dx > 0.3 ? 1 : p.dx < -0.3 ? -1 : 0;
  if (!m || dt < 0 || dt > 0.3) { m = { t: p.t, dx: p.dx, dy: p.dy, lado: quiere || mira, s: quiere || mira, vuelta: -9, dolor: -9, antes: p.e }; MEMORIA.set(p.o, m); return m; }
  const k = 1 - Math.exp(-dt * 16);
  let dx = m.dx + (p.dx - m.dx) * k, dy = m.dy + (p.dy - m.dy) * k;
  const l = Math.hypot(dx, dy);
  if (l < 0.3) { dx = p.dx; dy = p.dy; } else { dx /= l; dy /= l; } // media vuelta: no pasar por cero
  m.dx = dx; m.dy = dy; m.t = p.t;
  if (quiere && quiere !== m.lado) { m.lado = quiere; m.vuelta = p.t; }
  m.s = m.lado; // cambia de lado de golpe: nunca se aplasta como una carta
  if (p.e === 'dolor' && m.antes !== 'dolor') m.dolor = p.t;
  m.antes = p.e;
  return m;
}
const aplana = (s) => (s < 0 ? -1 : 1);
const MORDIDA = { brasa: 0.62, perla: 0.85 }; // ancho del bocado según lo grande que ya es su boca
/** Rastro que deja el cuerpo por donde ha pasado (discos, sin estampas). */
function estela(g, p, d, v) {
  const c = p.o.cola; if (!c || p.vel <= 0.15) return;
  const S = p.S || 1, a0 = g.globalAlpha; g.fillStyle = PROPIO[p.id];
  for (let i = 0; i < 3; i++) {
    const x = c[i].x / S, y = c[i].y / S, l = Math.hypot(x, y); if (l < 8) continue;
    const lejos = 30 + i * 17;
    g.globalAlpha = a0 * (0.34 - i * 0.09); g.beginPath(); g.arc((x / l) * lejos, (y / l) * lejos + 4, 15 - i * 3.5, 0, TAU); g.fill();
  }
  g.globalAlpha = a0;
}

// ---------- el movimiento de Mordi: lo comparten él y sus primos (primos.js) ----------
export const CABECEO = [-0.22, 0.12, 0.24, 0], BOCADO = [0.5, 1.2, 0.12, 0.35]; // por tramo del compás
/** ¡FRENESÍ! de Mordi: la mandíbula se le agranda (su misma piel) con un labio de oro fino; los ojos quedan encima. */
function bocaGigante(g, hx, hy, lin, t) {
  const h = 38 + 22 * Math.abs(sen(t * 10)), w = 112;
  g.save(); g.translate(hx - 8, hy + 66); g.rotate(-0.12); g.lineJoin = 'round';
  g.beginPath(); g.ellipse(0, 6, w + 20, h + 34, 0, 0.02 * TAU, 0.48 * TAU); g.bezierCurveTo(-w - 16, -34, -w * 0.5, -22, 0, -24); g.bezierCurveTo(w * 0.5, -22, w + 16, -34, w + 20, 10); g.closePath();
  g.fillStyle = '#ea6496'; g.fill(); g.beginPath(); g.ellipse(0, 6, w + 20, h + 34, 0, 0, 0.5 * TAU); g.lineWidth = 9; g.strokeStyle = lin; g.stroke();
  const boca = () => { g.beginPath(); g.moveTo(-w, -8); g.quadraticCurveTo(0, 14, w, -8); g.bezierCurveTo(w * 0.85, h * 1.3, -w * 0.85, h * 1.3, -w, -8); g.closePath(); };
  boca(); g.lineWidth = 20; g.strokeStyle = lin; g.stroke(); g.lineWidth = 11; g.strokeStyle = '#ffc21f'; g.stroke(); g.fillStyle = '#4a0a24'; g.fill();
  g.save(); g.clip(); g.beginPath(); g.ellipse(0, h, w * 0.5, h * 0.5, 0, 0, TAU); g.fillStyle = '#f0587a'; g.fill(); g.restore();
  g.beginPath();
  for (let k = -2; k <= 2; k++) { const cx = k * w * 0.3, y = 2 - k * k * 2.2; g.moveTo(cx - 14, y); g.lineTo(cx, y + h * 0.42); g.lineTo(cx + 14, y); }
  for (let k = -1.5; k <= 1.5; k++) { const cx = k * w * 0.34, y = h * 0.93 - k * k * h * 0.09; g.moveTo(cx - 13, y); g.lineTo(cx, y - h * 0.36); g.lineTo(cx + 13, y); }
  g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 3; g.strokeStyle = lin; g.stroke();
  g.restore();
}

/** El compás de un fotograma: golpe de la cabeza, ondas que lo pasan atrás anillo a anillo y culebreo del rastro. */
export function compas(p, muerde) {
  const { t, e } = p, va = p.vel > 0.15, cava = muerde && !p.retrato, paso = e === 'furia' ? 0.4 : 0.5, b = golpe(t, paso), atras = (i) => golpe(t - i / 24, paso);
  const onda = (i) => (p.retrato ? 0 : cava ? (atras(i).s - 1) * 1.2 : (va ? 0.12 : 0.05) * sen(t * (va ? 1.7 : 0.5) * TAU - i * 1.5));
  return { cava, b, atras, onda, meneo: 3 + p.vel * 5 + (cava ? 6 : 0) };
}
/** El cabezazo: la cabeza se echa atrás, se estira y se aplasta a lo largo del rumbo (hacia arriba, más marcado). */
export function cabezazo(g, b, dx, dy) {
  const sube = 1 + max(0, -dy) * 0.6, est = 1 + (b.s - 1) * sube, rumbo = Math.atan2(dy, dx);
  g.translate(dx * b.d * sube, dy * b.d * sube); g.rotate(rumbo); g.scale(est, 1 / Math.sqrt(est)); g.rotate(-rumbo);
}

/** Los terrones del bocado (tramos 7 a 13 del compás): saltan por los lados del rumbo, sin pasar sobre la cara. */
export function terronesLados(g, dx, dy, f) {
  if (f < 7 || f >= 13) return;
  const v = (f - 7) / 6;
  g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = TINTA;
  for (const [l, mas, r] of [[1, 0, 6.5], [-1, 4, 6], [1, 12, 4], [-1, 14, 3.6]]) {
    const lado = l * (43 + v * 18 + mas * 0.4), del = 26 - v * 18 - mas, x = dx * del - dy * lado, y = dy * del + dx * lado, rr = r * (1 - v * 0.45);
    g.fillStyle = r > 4 ? '#8a5634' : '#d39a5c'; g.beginPath();
    for (let i = 0; i < 5; i++) { const an = v * 5 + mas + (i / 5) * TAU, q = rr * (i % 2 ? 0.7 : 1.15); g[i ? 'lineTo' : 'moveTo'](x + cos(an) * q, y + sen(an) * q); }
    g.closePath(); g.stroke(); g.fill();
  }
}

/**
 * Personaje en juego. g ya está en unidades del títere con el origen en la cabeza. H: {ruta, punto}.
 * p: pose de personajes.js; k: píxeles por unidad. Como mucho 14 drawImage y ningún lienzo nuevo tras la primera vez.
 */
export function pintaJuego(g, img, H, p, k) {
  const { id, t, e } = p, d = RECORTES[id], col = p.color || '';
  const va = p.vel > 0.15, m = direccion(p, d.mira || 1), parp = (t % 3.4) > 3.34 && e !== 'furia'; // dos cuadros
  const muerde = e === 'muerde' || e === 'furia' || e === 'habilidad', ab = entre(p.ab, 0, 1.2);
  // Bolo, Hilda y Zumbo son primos de Mordi: mismo dibujo en partida y en los menús, con su piel
  const primo = HAY_PRIMO[id] ? hojaDePrimo(img, d, id, atlas('mordi'), k, col) : null;
  if (!primo && ESQUELETOS[id] && !p.retrato) { estela(g, p, d, va); pintaEsqueleto(g, hoja(img, d, id, col, k * d.escala), d, id, p, m); return; }
  if (!primo && id !== 'mordi') {
    const h = hoja(img, d, id, col, k * d.escala, p.retrato), s = d.mira ? aplana(m.s) : 1, volteo = d.mira ? s / d.mira : 1;
    // nunca cabeza abajo: se inclina hacia el rumbo (hasta ~55°) y se lanza hacia él
    const inclina = !va ? 0 : d.mira ? m.s * Math.atan2(m.dy, abs(m.dx) + 0.12) * 0.62 + m.dx * 0.12 : m.dx * 0.5 * (m.dy > 0.3 ? 0.85 : 1);
    const lanza = va ? 3 + ab * (muerde ? 9 : 3) : 0, estira = va ? 0.05 + (muerde ? ab * 0.07 : 0) : 0, rumbo = Math.atan2(m.dy, m.dx);
    // cuánto tira el rastro real respecto al rumbo: es lo que mueve cola, llama, patas y alas
    const c = p.o.cola?.[1], giro = c && Math.hypot(c.x, c.y) > 4 ? entre(Math.atan2(m.dx * c.y - m.dy * c.x, -(m.dx * c.x + m.dy * c.y)), -0.9, 0.9) : 0;
    const arrastre = va ? m.dy * m.lado * 0.45 * (d.mira ? m.lado * d.mira : 1) - giro * 0.6 * volteo : 0;
    estela(g, p, d, va);
    const gesto = e === 'dolor' ? (((t * 14) | 0) % 2 ? 'blanco' : 'dolor') : e === 'feliz' ? 'feliz' : parp ? 'parp' : e === 'furia' ? 'furia' : m.dy < -0.55 ? 'u' : m.dy > 0.55 ? 'd' : va ? 'f' : 'n';
    const fase = t * (id === 'zumbo' || id === 'nox' ? 19 : va ? 13 : 4), v = sen(fase), pieCaja = d.caja[1] + d.caja[3], paso = va ? 1 : 0.35, cuerpo = h.gesto(gesto);
    g.save();
    if (muerde && !p.retrato) { const b = golpe(t, e === 'furia' ? 0.4 : 0.5), a = Math.atan2(m.dy, m.dx); g.translate(m.dx * b.d, m.dy * b.d); g.rotate(a); g.scale(b.s, 1 / Math.sqrt(b.s)); g.rotate(-a); }
    g.translate(p.dx * lanza, p.dy * lanza);
    if (estira) { g.rotate(rumbo); g.scale(1 + estira, 1 - estira * 0.6); g.rotate(-rumbo); }
    g.rotate(inclina); g.scale(volteo * d.escala, d.escala);
    const respira = v * (muerde ? 0.03 : 0.018);
    g.translate(0, pieCaja); g.scale(1 - respira * 0.7, 1 + respira); g.translate(0, -pieCaja);
    const piezas = (detras) => (d.anim || []).forEach(([n, tipo, px, py, atras], i) => {
      const sp = h.partes[n]; if (!sp || !atras === detras) return;
      const par = i % 2 ? -1 : 1;
      let ang = 0, sx = 1, sy = 1;
      if (tipo === 'eco') ang = sen(t * 40) * 0.22 - 0.06 - arrastre * 0.3;
      else if (tipo === 'ala') { ang = par * arrastre * 0.25; sx = 1 - abs(v) * 0.22; }
      else if (tipo === 'llave') sx = max(0.2, abs(cos(t * (va ? 7 : 3))));
      else if (tipo === 'llama') { ang = v * 0.07 - arrastre * 0.55; sx = 1 - v * 0.06; sy = 1 + sen(fase * 2) * 0.1; }
      else ang = tipo === 'cola' ? sen(fase) * 0.13 - arrastre * 0.6 : sen(fase + (i > 1 ? Math.PI : 0)) * par * (tipo === 'brazo' ? 0.16 : 0.1) * paso - arrastre * 0.18;
      g.save(); g.translate(px, py); g.rotate(ang); g.scale(sx, sy); g.translate(-px, -py); pon(g, sp); g.restore();
    });
    piezas(true);
    pon(g, cuerpo);
    piezas(false);
    if (muerde && ab > 0.2) {
      // el bocado se abre hacia el rumbo
      const [a, b] = d.ojos, ojoAbajo = (a[1] + a[3] + (b || a)[1] + (b || a)[3]) / 2, w = d.boca[2] * 1.05 * (MORDIDA[id] || 1);
      const hacia = d.boca[2] * 0.3;
      mordisco(g, d.boca[0] + (d.mira ? d.mira * abs(m.dx) : m.dx) * hacia, max(d.boca[1] - w * 0.3, ojoAbajo - w * 0.1) + m.dy * hacia * 0.6, w, min(1, ab) * 0.9, d.linea);
    }
    g.restore();
    return;
  }
  // Mordi: 1 cuenta, 4 anillos sobre el recorrido real y la cabeza (base + boca + ojos) = 8 estampas como mucho
  const h = primo || hoja(img, d, id, col, k), dm = h.d || d; // dm: escala, boca y línea de la piel puesta
  H.ruta(p);
  const casa = !p.retrato && !p.o.cola && p.o.vel === undefined && e === 'reposo', vez = (t / 3.6 + 0.6) % 1, G = casa && vez < 0.34 ? sen((vez / 0.34) * Math.PI) : 0; // bosteza
  const roca = p.o.choque && muerde ? rebote(t) : null;
  // cavando: estira el cuello, clava el bocado y traga; el cuerpo lo empuja en ondas, anillo a anillo
  const { cava, b, atras, onda, meneo } = compas(p, muerde), D = [33, 55, 74, 91], pies = abs(m.dy) < 0.75;
  // cada anillo entre una separación mínima (no se apelotona en las medias vueltas) y una máxima (siempre se solapan);
  // yendo normal no actúa ninguna de las dos
  const lanzado = va && muerde ? ab * 5 : 0, sube = 1 + max(0, -m.dy) * 0.6, golpea = cava ? b.d * sube : 0;
  for (let i = 0, ax = m.dx * (golpea + lanzado), ay = m.dy * (golpea + lanzado); i < 5; i++) {
    let [x, y, ux, uy] = i < 4 ? H.punto(D[i], meneo, t) : H.punto(108, meneo * 1.6, t);
    if (cava && i < 4) { const e_ = atras(i + 1).d * (0.85 - i * 0.13); x += m.dx * e_; y += m.dy * e_; }
    const menos = i === 4 ? 8 : i ? 11 : 20, mas = MAXIMA[i];
    let l = Math.hypot(x - ax, y - ay);
    if (l < menos) { const w = 1 - l / menos, ox = x - ax - m.dy * w * menos, oy = y - ay + m.dx * w * menos, n = Math.hypot(ox, oy) || 1; x = ax + (ox / n) * menos; y = ay + (oy / n) * menos; }
    else if (l > mas) { x = ax + ((x - ax) / l) * mas; y = ay + ((y - ay) / l) * mas; }
    SITIO[i * 4] = x; SITIO[i * 4 + 1] = y; SITIO[i * 4 + 2] = ux; SITIO[i * 4 + 3] = uy; ax = x; ay = y;
  }
  {
    const x = SITIO[16], y = SITIO[17];
    if (h.punta) { g.save(); g.translate(x, y); g.rotate(Math.atan2(SITIO[19], SITIO[18])); pon(g, h.bola); g.restore(); }
    else g.drawImage(h.bola.c, x - 28, y - 28, h.bola.w, h.bola.h);
  }
  for (let i = 3; i >= 0; i--) {
    const x = SITIO[i * 4], y = SITIO[i * 4 + 1], f = (((t * (p.vel > 0.5 ? 9 : 5)) | 0) + i) % 2;
    const sp = h.anillo[i][pies ? 1 : 0][f], an = 1 - onda(i + 1) * 0.6, lg = 1 + onda(i + 1);
    g.save(); g.translate(x, y); g.rotate(Math.atan2(m.dy, m.dx)); g.scale(lg, an); g.rotate(-Math.atan2(m.dy, m.dx)); pon(g, sp); g.restore();
  }
  const s = aplana(m.s), volteo = -s; // la portada mira a la izquierda
  const inclina = va ? m.s * Math.atan2(m.dy, abs(m.dx) + 0.12) * 0.34 * min(1, abs(m.dx) * 1.6) + m.dx * 0.16 : 0, lanza = lanzado; // recto abajo o arriba: la cara, derecha
  const gx = entre(Math.round(p.mx * 1.4), -1, 1), gy = entre(Math.round(p.my * 1.4), -1, 1);
  const ojos = e === 'dolor' || roca?.duele ? 'dolor' : e === 'feliz' ? 'feliz' : parp ? 'parp' : e === 'furia' ? 'furia' : casa ? `${Math.round(sen(t * 0.9))},${G > 0.5 ? -1 : 0}` : `${volteo < 0 ? -gx : gx},${gy}`;
  // el giro de la cabeza y el sitio de la cara llegan en unos 4 cuadros, sin saltos (el golpe del bocado, entero)
  let giroCara = inclina + (cava ? CABECEO[b.k] * s : 0), carax = m.dx * 9, caray = m.dy * (m.dy > 0 ? 14 : 12);
  if (!p.retrato) {
    const paso_ = m.tc === undefined ? -1 : t - m.tc;
    if (paso_ >= 0 && paso_ < 0.3) { const q = 1 - Math.exp(-paso_ * 17); giroCara = m.gc + (giroCara - m.gc) * q; carax = m.cx + (carax - m.cx) * q; caray = m.cy + (caray - m.cy) * q; }
    m.tc = t; m.gc = giroCara; m.cx = carax; m.cy = caray;
  }
  if (roca) { g.save(); g.translate(m.dx * roca.d, m.dy * roca.d); }
  if (casa) { g.save(); g.translate(0, sen(t * 2.4) * 2.5 - G * 9); g.rotate(sen(t * 0.55) * 0.16); }
  const rumbo = Math.atan2(m.dy, m.dx), vuelta = t - m.vuelta < 0.07 && t >= m.vuelta, edad = t - m.dolor;
  if (cava && !roca) terronesLados(g, m.dx, m.dy, b.f); // debajo de la cabeza y a los lados: nunca sobre la cara
  g.save();
  if (cava) cabezazo(g, b, m.dx, m.dy);
  if (e === 'dolor') { const r = max(0, 1 - edad / 0.3); g.translate(-m.dx * 16 * r, -m.dy * 16 * r); }
  if (vuelta) g.scale(0.92, 1.12);
  g.translate(m.dx * lanza, m.dy * lanza); g.rotate(giroCara); g.scale(volteo * dm.escala, dm.escala); // la cabeza cabecea con el compás
  pon(g, e === 'furia' && h.oro && p.o.cola && !p.retrato ? h.oro : h.base[(((t * 4) | 0) % 2)]);
  const [bx, by] = dm.boca, hx = volteo < 0 ? -carax : carax, hy = caray; // la cara entera mira por donde va
  if (e === 'dolor') linea(g, [bx - 42, by + 42, bx - 10, by + 30, bx + 22, by + 44, bx + 52, by + 26], dm.linea, 7);
  else if (id === 'mordi' && e === 'furia') bocaGigante(g, hx, hy, dm.linea, t);
  else { g.save(); g.translate(bx + hx, by + 6 + hy); g.scale(1, 0.28 + (e === 'habilidad' ? 1.2 : casa ? 0.1 + G * 1.3 : cava ? BOCADO[b.k] : ab) * 0.72); g.translate(-bx, -by - 6); pon(g, h.boca); g.restore(); }
  pon(g, h.gesto(ojos), hx * 0.7, hy * 0.8);
  g.restore();
  if (casa) g.restore();
  if (roca) { g.restore(); chispazo(g, m.dx * 50, m.dy * 50 + 6, m.dx, m.dy, roca.chispa); }
  if (e === 'dolor' && edad >= 0 && edad < 0.07) { g.save(); g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.beginPath(); g.arc(-m.dx * 16, -m.dy * 16, 44, 0, TAU); g.fill(); g.restore(); }
}

/** Cómo colocar la figura en una caja de retrato de 100x100: [escala del títere, x, y]. */
export function encuadre(id) {
  if (id === 'mordi' || HAY_PRIMO[id]) return [0.63, -9, 12];
  const [x, y, w, h] = cajaDe(RECORTES[id]), s = min(94 / w, 94 / h) * 1.08;
  return [s, -(x + w / 2) * s, -(y + h / 2) * s];
}

/** Silueta de bloqueado: el mismo dibujo, en sombra y con canto de luz para fondos oscuros. */
export function pintaSilueta(g, img, H, id, k, claro) {
  const d = RECORTES[HAY_PRIMO[id] ? 'mordi' : id], [x, y, w, h] = HAY_PRIMO[id] ? [-80, -100, 192, 156] : cajaDe(d);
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
  if (HAY_PRIMO[id]) id = 'mordi';
  const d = RECORTES[id], e = d.escala, volteo = id === 'mordi' ? (dx > 0.3 ? -1 : 1) : (d.mira && (dx > 0.3 ? 1 : dx < -0.3 ? -1 : d.mira) !== d.mira ? -1 : 1);
  const b = id === 'mordi' ? [d.boca[0], d.boca[1] + 10, 62] : d.boca;
  return { boca: [b[0] * e * volteo, b[1] * e, (b[2] || 14) * e], cuello: [b[0] * e * volteo * 0.6, b[1] * e + (id === 'mordi' ? 31 : 20)], cabeza: id === 'mordi' ? -38 : d.caja[1] * e + 8, costado: id === 'mordi' ? 50 : (d.caja[2] * e) / 2 + 6 };
}
