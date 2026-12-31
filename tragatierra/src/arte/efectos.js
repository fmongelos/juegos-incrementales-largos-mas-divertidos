// Lo que se ve al jugar: cada compra (imán, rapidez, taladro) y el ¡FRENESÍ! de cada personaje. Sin texto y sin
// reservar memoria por cuadro. Coordenadas de pantalla; como mucho 12 piezas sueltas a la vez.
import { TAU, TINTA } from './materiales.js';

const sen = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, hyp = Math.hypot;
const forma = (g, color, borde, ancho) => { g.fillStyle = color; g.fill(); if (borde) { g.lineWidth = ancho; g.strokeStyle = borde; g.stroke(); } };

// ---------- camino andado: puntos en pantalla por detrás de la cabeza ----------
const CX = new Float64Array(24), CY = new Float64Array(24); let nC = 0;
/** Recoge el rastro entre las distancias d0 y d1 (píxeles) desde la cabeza (x,y). huellas: en casillas, la más nueva primero. */
export function camino(huellas, X, Y, x, y, d0, d1, n = 12) {
  nC = 0;
  let px = x, py = y, i = 0, andado = 0, meta = d0;
  const paso = (d1 - d0) / (n - 1);
  while (nC < n && i < huellas.length) {
    const hx = X(huellas[i].x), hy = Y(huellas[i].y), d = hyp(hx - px, hy - py);
    if (andado + d < meta) { andado += d; px = hx; py = hy; i++; continue; }
    const k = (meta - andado) / (d || 1); px += (hx - px) * k; py += (hy - py) * k; andado = meta;
    CX[nC] = px; CY[nC] = py; nC++; meta += paso;
  }
  return nC;
}
/** Cinta que se afina por el camino recogido, corrida `lado` píxeles hacia un costado. */
function cinta(g, ancho, color, lado = 0) {
  if (nC < 2) return;
  g.fillStyle = color; g.beginPath();
  for (let pasada = 0; pasada < 2; pasada++) for (let j = 0; j < nC; j++) {
    const i = pasada ? nC - 1 - j : j, a = max(0, i - 1), b = min(nC - 1, i + 1);
    const tx = CX[b] - CX[a], ty = CY[b] - CY[a], l = hyp(tx, ty) || 1, w = (ancho / 2) * (1 - i / nC), s = pasada ? -1 : 1;
    g.lineTo(CX[i] - (ty / l) * (lado + w * s), CY[i] + (tx / l) * (lado + w * s));
  }
  g.closePath(); g.fill();
}

// ---------- compras ----------
/** Rapidez: tres rayas de aire detrás de la cola, más largas con cada nivel. */
export function estelaRapidez(g, huellas, X, Y, x, y, tam, C, nivel) {
  if (nivel < 1 || !camino(huellas, X, Y, x, y, tam * 1.3, tam * 1.3 + C * (0.35 + 0.5 * nivel))) return;
  const w = C * 0.2;
  cinta(g, w * 1.5, 'rgba(255,255,255,.6)'); cinta(g, w, 'rgba(255,255,255,.45)', tam * 0.3); cinta(g, w, 'rgba(255,255,255,.45)', -tam * 0.3);
}
/** Imán: un aro suave en su radio de verdad, solo mientras atrae (pulso de 1 a 0). */
export function anilloIman(g, x, y, R, pulso) {
  if (R <= 0 || pulso <= 0) return;
  g.save(); g.globalAlpha = pulso * 0.55;
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.lineWidth = 7; g.strokeStyle = 'rgba(120,230,255,.35)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#d8fbff'; g.stroke();
  g.globalAlpha = pulso * 0.3; g.beginPath(); g.arc(x, y, R * (0.45 + 0.55 * pulso), 0, TAU); g.stroke(); // la onda que se cierra hacia la boca
  g.restore();
}

/** Taladro: los trozos de roca que saltan; con más nivel, más grandes. */
export function creaTrozos() {
  const T = Array.from({ length: 6 }, () => ({ v: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, c: '' })); let i = 0;
  return {
    limpia() { for (const p of T) p.v = 0; },
    vivos() { let n = 0; for (const p of T) if (p.v > 0) n++; return n; },
    salta(x, y, nivel, color) {
      for (let k = 0, n = 3 + min(2, nivel >> 1); k < n; k++) {
        const p = T[(i = (i + 1) % T.length)], a = -Math.PI * (0.1 + 0.8 * ((k + Math.random() * 0.6) / n));
        p.v = 0.55; p.x = x; p.y = y; p.vx = cos(a) * (3 + Math.random() * 3); p.vy = sen(a) * 6; p.r = 0.14 + 0.042 * min(9, nivel); p.a = Math.random() * TAU; p.c = color;
      }
    },
    actualiza(dt) { for (const p of T) if (p.v > 0) { p.v -= dt; p.vy += 24 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.vx * dt * 2; } },
    dibuja(g, X, Y, C) {
      for (const p of T) {
        if (p.v <= 0) continue;
        const x = X(p.x), y = Y(p.y), r = p.r * C * min(1, p.v * 4);
        g.beginPath(); for (let k = 0; k < 5; k++) { const a = p.a + (k / 5) * TAU, q = r * (k % 2 ? 0.75 : 1.15); g.lineTo(x + cos(a) * q, y + sen(a) * q); } g.closePath();
        g.lineJoin = 'round'; forma(g, p.c, TINTA, 2);
        g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.28, 0, TAU); forma(g, 'rgba(255,255,255,.45)');
      }
    },
  };
}

// ---------- ¡FRENESÍ!: uno por personaje, reconocible de un vistazo ----------
/** Tres trazos que se afinan y se apagan por el camino andado (el mismo lenguaje que la estela de rapidez). */
function estelaColor(g, huellas, X, Y, x, y, tam, C, t, rgb) {
  if (!camino(huellas, X, Y, x, y, tam * 0.5, tam * 0.5 + C * 7, 20)) return;
  const tinta = (a) => {
    const s = g.createLinearGradient(CX[0], CY[0], CX[nC - 1], CY[nC - 1]);
    s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(0.6, `rgba(${rgb},${a * 0.55})`); s.addColorStop(1, `rgba(${rgb},0)`); return s;
  };
  for (let i = 1; i < nC; i++) { const w = sen(i * 0.75 - t * 14) * tam * 0.07 * min(1, i / 5), tx = CX[min(nC - 1, i + 1)] - CX[i - 1], ty = CY[min(nC - 1, i + 1)] - CY[i - 1], l = hyp(tx, ty) || 1; CX[i] -= (ty / l) * w; CY[i] += (tx / l) * w; }
  for (const [lado, ancho] of [[0, 0.42], [0.58, 0.24], [-0.58, 0.24]]) { cinta(g, tam * ancho * 1.8, tinta(0.28), tam * lado); cinta(g, tam * ancho, tinta(0.85), tam * lado); }
}
/** Lo que va por detrás del personaje. */
export function frenesiDetras(g, id, huellas, X, Y, x, y, tam, C, t, ang) {
  if (id === 'bolo') { estelaColor(g, huellas, X, Y, x, y, tam, C, t, '110,205,255'); }
  else if (id === 'zumbo') estelaColor(g, huellas, X, Y, x, y, tam, C, t, '255,214,50');
}
/** Alas rápidas de Zumbo: dos posturas que se alternan y dejan el borrón. */
function alas(g, x, y, ang, tam, t) {
  const px = x - cos(ang) * tam * 0.7, py = y - sen(ang) * tam * 0.7, bate = ((t * 24) | 0) % 2;
  for (const l of [-1, 1]) for (let k = 0; k < 2; k++) {
    const a = ang + l * (1.35 + (k ? 0.75 : 0.1) + (bate ? 0.18 : -0.1)), L = tam * 0.82;
    g.globalAlpha = k === bate ? 0.85 : 0.35;
    g.beginPath(); g.ellipse(px + cos(a) * L * 0.55, py + sen(a) * L * 0.55, L * 0.55, L * 0.24, a, 0, TAU); forma(g, '#eaf8ff', '#3a2a50', 2);
  }
  g.globalAlpha = 1;
}
/** Hilos morados de Hilda hasta las gemas que arrastra. puntos: [x0,y0,x1,y1,…], n de ellos (hasta 12). */
export function hilos(g, x, y, puntos, n, t) {
  if (!n) return;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const hx = puntos[2 * i], hy = puntos[2 * i + 1], dx = hx - x, dy = hy - y, s = sen(t * 9 + i * 1.7) * 0.12;
    g.moveTo(x, y); g.quadraticCurveTo((x + hx) / 2 - dy * s, (y + hy) / 2 + dx * s, hx, hy);
  }
  g.lineCap = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(150,50,230,.85)'; g.stroke(); g.lineWidth = 0.9; g.strokeStyle = '#f4dcff'; g.stroke();
  g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(puntos[2 * i] + 3, puntos[2 * i + 1]); g.arc(puntos[2 * i], puntos[2 * i + 1], 3, 0, TAU); }
  forma(g, '#c77bff', '#2a0f36', 1.5);
}
/** Lo que va por delante. Las alas de Zumbo también van aquí: por detrás no se verían. */
export function frenesiDelante(g, id, x, y, ang, tam, t) {
  if (id === 'zumbo') alas(g, x, y, ang, tam, t);
}
