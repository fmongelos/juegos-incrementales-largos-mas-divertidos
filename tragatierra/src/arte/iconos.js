// Iconos: recursos, ramas del árbol, tipos de misión, mutaciones, sellos y estados. Cada uno en caja 100x100.
import { TAU, TINTA, mezcla, alfa, pieza, destello, disco, linea, halo, sprite, estampa, pCirculo, pElipse, pPoli, pBlando, estrella } from './materiales.js';

const sen = Math.sin, cos = Math.cos, NADA = {};
const v = (q, p, c, d = 8, extra = NADA) => pieza(q, p, { color: c, contorno: mezcla(c, TINTA, 0.8), grosor: 4, d, ...extra });
const trazo = (q, pts, c, a = 8) => { linea(q, pts, TINTA, a + 7); linea(q, pts, c, a); };
const caja = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const gema = (q, x, y, r, c = '#4fd8ff') => { v(q, pPoli([x, y - r, x + r * 0.85, y - r * 0.2, x, y + r, x - r * 0.85, y - r * 0.2]), c, r * 0.3); linea(q, [x - r * 0.85, y - r * 0.2, x + r * 0.85, y - r * 0.2], 'rgba(255,255,255,.7)', 3); destello(q, x - r * 0.3, y - r * 0.45, r * 0.18, 1); };
const corazon = (q, x, y, r, c = '#ff3b78') => { const p = new Path2D(); p.moveTo(x, y + r); p.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.45); p.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.6, y - r * 0.1, x, y + r); v(q, p, c, r * 0.25); destello(q, x - r * 0.5, y - r * 0.4, r * 0.18); };
const rayo = (q, x, y, k, c = '#fff04a') => v(q, pPoli([x + 8 * k, y - 36 * k, x - 22 * k, y + 5 * k, x - 3 * k, y + 5 * k, x - 10 * k, y + 36 * k, x + 24 * k, y - 9 * k, x + 4 * k, y - 9 * k, x + 18 * k, y - 36 * k]), c, 5);
const roca = (q, x, y, r) => { v(q, pPoli([x - r, y + r * 0.2, x - r * 0.55, y - r * 0.8, x + r * 0.4, y - r, x + r, y - r * 0.1, x + r * 0.6, y + r * 0.85, x - r * 0.45, y + r * 0.8]), '#8b8794', r * 0.3, { brillo: 0 }); };
const colmillo = (q, x, y, w, h) => v(q, pPoli([x - w, y, x + w, y, x + w * 0.15, y + h]), '#fff4e0', w * 0.4);
const flecha = (q, x1, y1, x2, y2, c, a = 9) => { const g = Math.atan2(y2 - y1, x2 - x1); trazo(q, [x1, y1, x2 - cos(g) * 12, y2 - sen(g) * 12], c, a); v(q, pPoli([x2 + cos(g) * 4, y2 + sen(g) * 4, x2 - cos(g - 0.65) * 24, y2 - sen(g - 0.65) * 24, x2 - cos(g + 0.65) * 24, y2 - sen(g + 0.65) * 24]), c, 4); };
const boca = (q, x, y, r, c = '#ff4fa8') => { v(q, pCirculo(x, y, r), c, r * 0.25); q.fillStyle = '#4a0730'; const p = new Path2D(); p.moveTo(x - r * 0.62, y - r * 0.02); p.quadraticCurveTo(x, y + r * 1.2, x + r * 0.62, y - r * 0.02); p.closePath(); q.fill(p); colmillo(q, x - r * 0.3, y, r * 0.16, r * 0.34); colmillo(q, x + r * 0.3, y, r * 0.16, r * 0.34); for (const s of [-1, 1]) { disco(q, x + s * r * 0.34, y - r * 0.4, r * 0.2, '#fff'); disco(q, x + s * r * 0.34, y - r * 0.37, r * 0.11, TINTA); } };
const ojoG = (q, x, y, r, iris) => { v(q, pElipse(x, y, r, r * 0.72), '#ffffff', 5); disco(q, x, y, r * 0.45, iris); disco(q, x, y, r * 0.24, TINTA); destello(q, x - r * 0.15, y - r * 0.17, r * 0.12, 1); };
const cofreM = (q, x, y, k, c = '#b0723a') => { v(q, caja(x - 30 * k, y - 6 * k, 60 * k, 32 * k, 6 * k), c, 6); const t = new Path2D(); t.moveTo(x - 31 * k, y - 6 * k); t.bezierCurveTo(x - 30 * k, y - 34 * k, x + 30 * k, y - 34 * k, x + 31 * k, y - 6 * k); t.closePath(); v(q, t, mezcla(c, '#ffffff', 0.18), 6); v(q, caja(x - 7 * k, y - 12 * k, 14 * k, 18 * k, 3), '#ffc23d', 3); };
const huevoM = (q, x, y, r) => { const p = new Path2D(); p.moveTo(x, y - r); p.bezierCurveTo(x + r * 0.85, y - r, x + r, y + r, x, y + r); p.bezierCurveTo(x - r, y + r, x - r * 0.85, y - r, x, y - r); v(q, p, '#fff1d0', r * 0.3, { textura: (u) => { disco(u, x - r * 0.25, y - r * 0.2, r * 0.22, '#7ed43f'); disco(u, x + r * 0.3, y + r * 0.35, r * 0.28, '#7ed43f'); } }); };

export const ICONOS = {
  // ----- recursos -----
  gema: (q) => gema(q, 0, 0, 40), // ficha de feria: rodaja de madera tallada con la cara del topo y un cordel
  ficha: (q) => { trazo(q, [-4, -34, -16, -46, 2, -48, 4, -34], '#c84a3a', 5); v(q, pBlando([0, -38, 28, -30, 40, -2, 32, 30, 2, 41, -30, 32, -40, 2, -28, -30]), '#b0723a', 9); q.strokeStyle = 'rgba(70,30,5,.6)'; q.lineWidth = 3; q.stroke(pCirculo(0, 2, 29)); v(q, pElipse(0, 7, 21, 19), '#8a5a3a', 5); for (const x of [-8, 8]) { disco(q, x, 0, 4, TINTA); disco(q, x - 1, -1, 1.4, '#fff'); } v(q, pElipse(0, 12, 9, 7), '#ff9a90', 3); disco(q, 0, -31, 3.5, TINTA); },
  chatarra: (q) => { v(q, (() => { const p = new Path2D(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 4 < 2 ? 32 : 24; p[i ? 'lineTo' : 'moveTo'](-9 + cos(a) * r, 7 + sen(a) * r); } p.closePath(); return p; })(), '#8ea0c4', 7); disco(q, -9, 7, 9, TINTA); v(q, pPoli([6, -40, 40, -24, 30, -6, 20, -14, 12, -2, 2, -18]), '#c98a4a', 6); },
  energia: (q) => rayo(q, 0, 0, 1.15), huevo: (q) => huevoM(q, 0, 0, 40), estrellaPremio: (q) => { v(q, estrella(0, 3, 44, 5, 0.5), '#ffd23a', 10); destello(q, -10, -10, 7); },
  hallazgo: (q) => { v(q, caja(-34, -28, 68, 58, 8), '#c98a4a', 8); v(q, caja(-40, -38, 80, 16, 5), '#e8b06a', 5); q.fillStyle = TINTA; q.font = '900 40px system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff4e0'; q.strokeStyle = TINTA; q.lineWidth = 8; q.strokeText('?', 0, 5); q.fillText('?', 0, 5); },
  // minerales: formas distintas, no solo color
  ambar: (q) => { v(q, pBlando([0, -40, 30, -18, 28, 24, 0, 40, -30, 22, -28, -20]), '#ffa41f', 12, { claro: '#ffe08a' }); disco(q, 5, 8, 7, '#7a3a04'); trazo(q, [-4, 2, 14, 14], '#7a3a04', 2); destello(q, -11, -17, 8); },
  cuarzo: (q) => { v(q, pPoli([-30, 30, -38, -6, -24, -20, -12, 0, -10, 30]), '#8ac8ff', 6); v(q, pPoli([-14, 32, -16, -26, 2, -44, 18, -24, 16, 32]), '#c8ecff', 9); v(q, pPoli([14, 32, 16, -2, 30, -16, 40, 4, 30, 32]), '#8ac8ff', 6); },
  cera: (q) => { v(q, pPoli([-22, -36, 22, -36, 42, 0, 22, 36, -22, 36, -42, 0]), '#ff7ad0', 10); v(q, pPoli([-11, -18, 11, -18, 21, 0, 11, 18, -11, 18, -21, 0]), '#ffb0e4', 5); },
  perla: (q) => { v(q, pBlando([-42, 6, -26, 34, 26, 34, 42, 6, 0, 16]), '#4ff0d8', 7); v(q, pCirculo(0, -6, 27), '#f4fbff', 11); destello(q, -10, -17, 8, 1); },
  lingote: (q) => { v(q, pPoli([-42, 24, -28, -10, 28, -10, 42, 24]), '#ff6a3a', 9); v(q, pPoli([-28, -10, -20, -28, 20, -28, 28, -10]), '#ffb08a', 5); linea(q, [-22, 8, 22, 8], '#fff0a0', 5); },
  muelle: (q) => { for (let i = 0; i < 4; i++) { q.lineWidth = 15; q.strokeStyle = TINTA; q.beginPath(); q.ellipse(0, -27 + i * 18, 28, 10, -0.16, 0, TAU); q.stroke(); q.lineWidth = 8; q.strokeStyle = '#e5c23a'; q.stroke(); } },
  polvo: (q) => { v(q, (() => { const p = new Path2D(); p.arc(-4, 2, 36, 0.7, TAU - 0.7); p.bezierCurveTo(-14, -18, -14, 20, 24, 25); p.closePath(); return p; })(), '#d8d0ff', 9); for (const [x, y, r] of [[24, -20, 10], [36, 2, 6], [14, 2, 5]]) v(q, estrella(x, y, r, 4, 0.3), '#fff4a0', 2); },
  sueno: (q) => { v(q, pBlando([-40, 14, -30, -12, -8, -12, 0, -30, 26, -22, 26, -2, 42, 6, 34, 26, -26, 28]), '#c8ff5a', 10); trazo(q, [-14, 2, 6, 2, -14, 18, 6, 18], '#fff', 5); },
  // ----- ramas del árbol -----
  rama_boca: (q) => boca(q, 0, 0, 40), rama_cuerpo: (q) => corazon(q, 0, 0, 38, '#ff7a3a'), rama_ojo: (q) => ojoG(q, 0, 0, 43, '#2fa6e0'),
  rama_manada: (q) => { boca(q, -20, 12, 22, '#8ae83f'); boca(q, 22, 14, 19, '#4fd8ff'); boca(q, 2, -18, 25); },
  rama_suerte: (q) => { trazo(q, [2, 8, 12, 42], '#3aae4a', 7); for (let i = 0; i < 4; i++) { q.save(); q.rotate((i / 4) * TAU + 0.78); corazon(q, 0, -23, 17, '#6ae04a'); q.restore(); } disco(q, 0, 0, 7, '#ffe45c'); },
  // ----- tipos de misión -----
  mision_llevar: (q) => { v(q, pPoli([-26, -12, 26, -12, 38, 36, -38, 36]), '#c98a4a', 9); trazo(q, [-14, -12, -10, -24, 10, -24, 14, -12], '#e8b06a', 6); gema(q, 0, 12, 17); },
  mision_romper: (q) => { roca(q, 0, 10, 34); linea(q, [-4, -20, 8, 0, -6, 14, 6, 34], TINTA, 5); v(q, estrella(22, -22, 22, 8, 0.45), '#ffe45c', 3); },
  mision_bajar: (q) => { for (const [y, c] of [[14, '#b06c1c'], [30, '#8a3f2c']]) v(q, caja(-40, y, 80, 16, 5), c, 4); flecha(q, 0, -40, 0, 24, '#8dffb0', 14); },
  mision_cazar: (q) => { q.lineWidth = 14; q.strokeStyle = TINTA; q.beginPath(); q.arc(0, 0, 30, 0, TAU); q.stroke(); q.lineWidth = 7; q.strokeStyle = '#ff4f5e'; q.stroke(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; trazo(q, [cos(a) * 20, sen(a) * 20, cos(a) * 43, sen(a) * 43], '#ff4f5e', 6); } disco(q, 0, 0, 8, '#fff'); },
  mision_cofre: (q) => cofreM(q, 0, 6, 1.3), mision_huevo: (q) => { huevoM(q, 0, -2, 36); trazo(q, [-34, 30, -12, 40, 12, 40, 34, 30], '#c98a2a', 9); },
  mision_guardian: (q) => { v(q, pPoli([-36, -10, -40, -40, -20, -24, 0, -44, 20, -24, 40, -40, 36, -10]), '#ffd23a', 6); v(q, pBlando([-34, -8, 34, -8, 28, 28, 0, 40, -28, 28]), '#8a5ad0', 9); for (const s of [-1, 1]) { disco(q, s * 13, 10, 8, '#fff27a'); disco(q, s * 13, 11, 4, TINTA); linea(q, [s * 24, -3, s * 6, 3], TINTA, 6); } },
  mision_tiempo: (q) => { v(q, caja(-7, -46, 14, 14, 4), '#8ea0c4', 3); v(q, pCirculo(0, 6, 36), '#ff8a3d', 9); v(q, pCirculo(0, 6, 25), '#fff4e0', 4); trazo(q, [0, 6, 0, -12], TINTA, 3); trazo(q, [0, 6, 14, 12], TINTA, 3); },
  mision_racha: (q) => { v(q, pBlando([2, -44, 14, -18, 32, -6, 28, 26, 0, 40, -30, 26, -30, -2, -18, -18, -14, -2, -6, -10]), '#ff6a24', 10); v(q, pBlando([2, -6, 16, 18, 4, 32, -14, 22, -8, 8]), '#ffe45c', 4); },
  mision_escoltar: (q) => { v(q, pBlando([0, -42, 34, -30, 30, 14, 0, 42, -30, 14, -34, -30]), '#4f8aff', 10); corazon(q, 0, -2, 18, '#fff0a0'); },
  // ----- estados -----
  est_candado: (q) => { trazo(q, [-18, -4, -18, -22, -8, -35, 8, -35, 18, -22, 18, -4], '#dfe8ff', 9); v(q, caja(-32, -8, 64, 48, 10), '#ffc23d', 10); disco(q, 0, 10, 8, TINTA); linea(q, [0, 12, 0, 26], TINTA, 7); },
  est_hecho: (q) => { v(q, pCirculo(0, 0, 40), '#3fd05a', 10); linea(q, [-19, 1, -5, 16, 21, -14], TINTA, 17); linea(q, [-19, 1, -5, 16, 21, -14], '#fff', 9); },
  est_nuevo: (q) => { v(q, estrella(0, 0, 45, 12, 0.76), '#ff4f86', 9); trazo(q, [0, -18, 0, 4], '#fff', 9); disco(q, 0, 19, 7, '#fff'); },
  est_subir: (q) => { v(q, pCirculo(0, 0, 40), '#ffc23d', 10); flecha(q, 0, 22, 0, -28, '#fff', 11); },
  est_cerrar: (q) => { v(q, pCirculo(0, 0, 40), '#ff5f6c', 10); trazo(q, [-15, -15, 15, 15], '#fff', 9); trazo(q, [15, -15, -15, 15], '#fff', 9); },
  est_vida: (q) => corazon(q, 0, 0, 39), est_escudo: (q) => { v(q, pBlando([0, -42, 36, -30, 30, 14, 0, 44, -30, 14, -36, -30]), '#8df2ff', 11); destello(q, -14, -18, 8); },
  est_peligro: (q) => { v(q, pPoli([0, -42, 44, 34, -44, 34]), '#ffffff', 6); v(q, pPoli([0, -24, 28, 26, -28, 26]), '#ff2f4e', 4); trazo(q, [0, -6, 0, 8], '#fff', 6); disco(q, 0, 19, 4.5, '#fff'); },
  // ----- mutaciones (ids de datos/mutaciones.js primero) -----
  mandibula: (q) => { v(q, pBlando([-42, -18, 0, -40, 42, -18, 26, -12, 0, -18, -26, -12]), '#ff4fa8', 6); v(q, pBlando([-42, 16, 0, 40, 42, 16, 26, 10, 0, 16, -26, 10]), '#ff4fa8', 6); for (const x of [-22, 0, 22]) { colmillo(q, x, -17, 7, 18); colmillo(q, x, 17, 7, -18); } },
  olfato: (q) => { v(q, pElipse(-10, 8, 26, 22), '#ff9a90', 8); disco(q, -20, 10, 6, TINTA); disco(q, -1, 10, 6, TINTA); for (const y of [-14, -30]) trazo(q, [-4, y, 10, y - 6, 22, y + 2], '#8df2ff', 4); gema(q, 30, -18, 16); },
  patas: (q) => { for (const [x, y] of [[-6, -20], [6, 20]]) { v(q, pElipse(x + 12, y + 3, 17, 13), '#d6ff4a', 5); for (const k of [-1, 0, 1]) disco(q, x + 31, y + 3 + k * 9, 5.5, TINTA); } for (const [y, l] of [[-22, 22], [0, 30], [22, 22]]) trazo(q, [-44, y, -44 + l, y], '#fff', 5); },
  estomago: (q) => { v(q, pBlando([-12, -40, 8, -40, 8, -18, 34, -10, 38, 20, 14, 40, -26, 36, -36, 10, -12, -10]), '#8dffb0', 11); rayo(q, 2, 12, 0.55); },
  caparazon: (q) => { const p = new Path2D(); p.moveTo(-42, 20); p.bezierCurveTo(-44, -44, 44, -44, 42, 20); p.closePath(); v(q, p, '#bdb8c9', 11); for (const x of [-18, 18]) linea(q, [x, -18, x * 1.5, 18], TINTA, 4); linea(q, [-40, 2, 40, 2], TINTA, 4); v(q, caja(-44, 18, 88, 14, 6), '#8b8794', 4); },
  ritmo: (q) => { trazo(q, [-20, 24, -20, -28, 24, -38, 24, 14], '#fff27a', 8); for (const [x, y] of [[-30, 26], [14, 16]]) v(q, pElipse(x, y, 14, 11, -0.3), '#fff27a', 4); },
  dientes: (q) => { roca(q, 4, 18, 30); colmillo(q, -18, -42, 14, 46); colmillo(q, 16, -42, 14, 40); v(q, caja(-36, -46, 72, 14, 6), '#dfe9ff', 4); },
  eco: (q) => { for (const r of [42, 30]) { q.lineWidth = 11; q.strokeStyle = TINTA; q.beginPath(); q.arc(-14, 0, r, -0.85, 0.85); q.stroke(); q.lineWidth = 5; q.strokeStyle = '#ff8df0'; q.stroke(); } gema(q, -16, 0, 26, '#ff8df0'); },
  trituradora: (q) => { v(q, estrella(0, -6, 40, 12, 0.72), '#dfe8ff', 8); v(q, pCirculo(0, -6, 18), '#ffa13d', 5); disco(q, 0, -6, 5, TINTA); roca(q, -22, 30, 13); roca(q, 8, 34, 11); roca(q, 31, 28, 10); },
  doble_boca: (q) => { boca(q, -19, -8, 25); boca(q, 19, 14, 25, '#c070ff'); },
  taladro: (q) => { v(q, pPoli([-26, -20, 26, -20, 0, 44]), '#dfe9ff', 9); for (const y of [-6, 9, 22]) { const w = 22 * (1 - (y + 20) / 64); linea(q, [-w, y + 5, w, y - 5], '#6f7fb8', 6); } v(q, caja(-30, -42, 60, 22, 7), '#ff8a3d', 6); },
  iman: (q) => { const p = new Path2D(); p.moveTo(-36, 30); p.lineTo(-36, -4); p.bezierCurveTo(-36, -48, 36, -48, 36, -4); p.lineTo(36, 30); p.lineTo(13, 30); p.lineTo(13, 0); p.bezierCurveTo(13, -16, -13, -16, -13, 0); p.lineTo(-13, 30); p.closePath(); v(q, p, '#ff4a5a', 9); for (const s of [-1, 1]) v(q, caja(s * 24.5 - 11.5, 22, 23, 17, 3), '#eef2ff', 4); },
  explosivo: (q) => { v(q, pCirculo(-4, 8, 32), '#5a5480', 11, { claro: '#a8a0d0' }); trazo(q, [12, -20, 20, -32, 30, -30], '#d8a86a', 5); v(q, estrella(32, -30, 17, 7, 0.45), '#ffa51f', 3); destello(q, -16, -4, 7); },
  fantasma: (q) => { const p = new Path2D(); p.moveTo(-30, 40); p.lineTo(-30, -6); p.bezierCurveTo(-32, -54, 32, -54, 30, -6); p.lineTo(30, 40); p.lineTo(16, 28); p.lineTo(4, 40); p.lineTo(-10, 28); p.closePath(); v(q, p, '#c9b8ff', 10, { claro: '#fff' }); for (const s of [-1, 1]) disco(q, s * 12, -6, 7, TINTA); },
  lava: (q) => { v(q, pBlando([0, -42, 20, -10, 32, 14, 18, 38, -18, 38, -32, 14, -20, -10]), '#ff6a24', 10); v(q, pCirculo(0, 18, 13), '#ffe45c', 4); },
  hielo: (q) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + Math.PI / 2; trazo(q, [-cos(a) * 40, -sen(a) * 40, cos(a) * 40, sen(a) * 40], '#bfefff', 7); } v(q, pPoli([0, -15, 13, -7, 13, 7, 0, 15, -13, 7, -13, -7]), '#e8fbff', 4); },
  rayo: (q) => { rayo(q, -10, 2, 1.1); rayo(q, 22, 8, 0.7, '#8df2ff'); },
  vampiro: (q) => { v(q, pBlando([-40, -26, 0, -40, 40, -26, 24, -14, 0, -20, -24, -14]), '#c0204a', 6); colmillo(q, -18, -18, 9, 40); colmillo(q, 18, -18, 9, 40); v(q, pBlando([0, 14, 10, 30, 0, 42, -10, 30]), '#ff2f4e', 4); },
  joyero: (q) => { gema(q, -20, 10, 22, '#ff4fa8'); gema(q, 22, 12, 20, '#8dffb0'); gema(q, 2, -16, 28); },
  gigante: (q) => { flecha(q, -6, -6, -40, -40, '#fff27a', 7); flecha(q, 6, 6, 40, 40, '#fff27a', 7); flecha(q, 6, -6, 40, -40, '#fff27a', 7); flecha(q, -6, 6, -40, 40, '#fff27a', 7); boca(q, 0, 0, 22); },
  mini: (q) => { boca(q, 0, 0, 18); flecha(q, -44, -44, -20, -20, '#8df2ff', 7); flecha(q, 44, 44, 20, 20, '#8df2ff', 7); flecha(q, 44, -44, 20, -20, '#8df2ff', 7); flecha(q, -44, 44, -20, 20, '#8df2ff', 7); },
  rebote: (q) => { v(q, caja(28, -42, 14, 84, 5), '#8b8794', 4); trazo(q, [-40, -30, 22, 0, -28, 28], '#d6ff4a', 9); boca(q, -26, 28, 15); },
  reloj_arena: (q) => { v(q, pPoli([-26, -30, 26, -30, 6, 0, 26, 30, -26, 30, -6, 0]), '#d8f4ff', 7); v(q, pPoli([-16, 28, 16, 28, 0, 12]), '#ffc23d', 3); v(q, caja(-33, -42, 66, 12, 5), '#b0723a', 4); v(q, caja(-33, 30, 66, 12, 5), '#b0723a', 4); },
  nido: (q) => { huevoM(q, -15, -2, 22); huevoM(q, 17, 0, 20); v(q, pBlando([-44, 12, 0, 22, 44, 12, 30, 38, 0, 44, -30, 38]), '#c98a2a', 7); },
  brujula: (q) => { v(q, pCirculo(0, 0, 40), '#f2e6c8', 10); v(q, pPoli([0, -28, 10, 0, -10, 0]), '#ff4f5e', 3); v(q, pPoli([0, 28, 10, 0, -10, 0]), '#8ea0c4', 3); disco(q, 0, 0, 5, TINTA); },
  cuchara: (q) => { trazo(q, [-30, 34, 6, -2], '#8ea0c4', 11); v(q, pElipse(18, -18, 25, 19, -0.78), '#dfe8ff', 8); },
  estrellafugaz: (q) => { for (const [a, b] of [[-42, 36], [-30, 44], [-44, 18]]) trazo(q, [a, b, 2, 0], '#8df2ff', 5); v(q, estrella(13, -12, 31, 5, 0.5), '#fff27a', 7); },
  cofre_iman: (q) => { cofreM(q, 0, 14, 1); q.save(); q.translate(0, -28); q.scale(0.45, 0.45); ICONOS.iman(q); q.restore(); },
  petreo: (q) => { roca(q, 0, 2, 40); for (const s of [-1, 1]) { disco(q, s * 14, -4, 8, '#fff'); disco(q, s * 14, -3, 4.5, TINTA); } },
};
export const IDS_ICONOS = Object.keys(ICONOS);
export const MINERAL_DE = { huerto: 'ambar', cristal: 'cuarzo', panal: 'cera', mar: 'perla', fragua: 'lingote', reloj: 'muelle', luna: 'polvo', bostezo: 'sueno' };
export const RAMA_DE = { Boca: 'rama_boca', Cuerpo: 'rama_cuerpo', Ojo: 'rama_ojo', Manada: 'rama_manada', Suerte: 'rama_suerte' };
/** Icono centrado en (x,y). tam = lado. o: {gris, brillo} */
export function icono(g, id, x, y, tam, o = NADA) {
  const L = Math.max(8, Math.round(tam)), f = ICONOS[id] || ICONOS.hallazgo;
  if (o.brillo) halo(g, x, y, L * 0.75, '#fff27a', 0.8);
  if (o.gris) { g.save(); g.filter = 'grayscale(1) brightness(.6)'; }
  estampa(g, sprite(`ico|${id}|${L}`, L * 1.1, L * 1.1, (q) => { q.scale(L / 100, L / 100); q.lineJoin = q.lineCap = 'round'; f(q); }), x, y);
  if (o.gris) g.restore();
}
export function galeria({ escena, rotulo }) {
  const n = IDS_ICONOS.length, filas = Math.ceil(n / 5);
  escena('iconos', 'Iconos (48 px)', 390, filas * 76, (g) => { g.fillStyle = '#3b2352'; g.fillRect(0, 0, 390, filas * 76); IDS_ICONOS.forEach((id, i) => { const x = 39 + (i % 5) * 78, y = Math.floor(i / 5) * 76 + 32; icono(g, id, x, y, 48); rotulo(g, id, x, y + 37, '#fff4e0', 9); }); });
  escena('iconosmin', 'Iconos a 24 px (barra superior)', 390, Math.ceil(n / 11) * 34, (g) => { g.fillStyle = '#6a4080'; g.fillRect(0, 0, 390, 400); IDS_ICONOS.forEach((id, i) => icono(g, id, 20 + (i % 11) * 35, Math.floor(i / 11) * 34 + 17, 24)); });
}
