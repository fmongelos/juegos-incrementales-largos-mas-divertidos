// Equipo modular: hueco (forma base) x material x motivo x colores x rareza. También sobre el personaje, y los cofres.
import { TAU, TINTA, mezcla, alfa, sombra, luz, hash, pieza, destello, disco, linea, halo, sombraSuave, sprite, estampa, pCirculo, pElipse, pPoli, pBlando, estrella } from './materiales.js';
import { personaje, retrato } from './personajes.js';

const sen = Math.sin, cos = Math.cos, NADA = {};
export const HUECOS = ['dientes', 'coraza', 'linterna', 'amuleto'];
export const NOMBRE_HUECO = { dientes: 'Dientes', coraza: 'Coraza', linterna: 'Linterna', amuleto: 'Amuleto' };
// La rareza se lee por la FORMA del marco y el número de colmillos; el color solo acompaña.
export const RAREZAS = {
  comun: { n: 1, nombre: 'Común', color: '#b9b2c8', marco: 'cuadro' },
  raro: { n: 2, nombre: 'Raro', color: '#4fb4ff', marco: 'ochavo' },
  epico: { n: 3, nombre: 'Épico', color: '#c070ff', marco: 'hexagono' },
  legendario: { n: 4, nombre: 'Legendario', color: '#ffc23d', marco: 'escudo' },
  mitico: { n: 5, nombre: 'Mítico', color: '#ff4f86', marco: 'sol' },
};
export const MATERIALES_EQ = {
  madera: ['#b0723a', '#d9a060'], piedra: ['#8b8794', '#b8b4c4'], hueso: ['#f2e6c8', '#fffaf0'], metal: ['#8ea0c4', '#dfe8ff'], oro: ['#ffc23d', '#fff0a0'],
  cristal: ['#4fd8e8', '#d0fbff'], coral: ['#ff7a80', '#ffc4b8'], sombra: ['#5a3a8a', '#a878e0'], lava: ['#8a2a24', '#ff9a2a'], hielo: ['#a8d8ff', '#f4fbff'],
};
const FORMAS = { dientes: ['colmillos', 'sierra', 'palas', 'agujas'], coraza: ['concha', 'peto', 'escamas', 'puas'], linterna: ['farol', 'candil', 'lupa', 'orbe'], amuleto: ['medallon', 'frasco', 'anillo', 'colgante'] };
export const FORMAS_EQ = FORMAS;

// ---------- motivos (emblemas), en una caja de radio 1 ----------
export const MOTIVOS = {
  hoja: (p) => { p.moveTo(-0.8, 0.8); p.bezierCurveTo(-1, -0.4, 0, -1, 1, -0.9); p.bezierCurveTo(1, 0.3, 0.3, 1, -0.8, 0.8); },
  gota: (p) => { p.moveTo(0, -1.1); p.bezierCurveTo(0.2, -0.5, 0.85, 0, 0.75, 0.4); p.bezierCurveTo(0.65, 1.2, -0.65, 1.2, -0.75, 0.4); p.bezierCurveTo(-0.85, 0, -0.2, -0.5, 0, -1.1); },
  llama: (p) => { p.moveTo(0.1, -1.1); p.bezierCurveTo(0.2, -0.4, 1, -0.2, 0.8, 0.5); p.bezierCurveTo(0.6, 1.2, -0.7, 1.2, -0.8, 0.4); p.bezierCurveTo(-0.85, 0, -0.6, -0.3, -0.45, -0.5); p.quadraticCurveTo(-0.3, 0, -0.1, 0); p.quadraticCurveTo(-0.3, -0.6, 0.1, -1.1); },
  estrella: (p) => estrella(0, 0, 1.1, 5, 0.48, -Math.PI / 2, p),
  ojo: (p) => { p.moveTo(-1.1, 0); p.quadraticCurveTo(0, -1.1, 1.1, 0); p.quadraticCurveTo(0, 1.1, -1.1, 0); p.moveTo(0.38, 0); p.arc(0, 0, 0.38, 0, TAU, true); },
  rayo: (p) => pPoli([0.25, -1.1, -0.7, 0.15, -0.05, 0.15, -0.3, 1.1, 0.75, -0.25, 0.1, -0.25, 0.55, -1.1], p),
  engrane: (p) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 4 < 2 ? 1.05 : 0.72; p[i ? 'lineTo' : 'moveTo'](cos(a) * r, sen(a) * r); } p.closePath(); p.moveTo(0.3, 0); p.arc(0, 0, 0.3, 0, TAU, true); },
  luna: (p) => { p.arc(0, 0, 1, 0.55, TAU - 0.55); p.bezierCurveTo(-0.2, -0.6, -0.2, 0.6, 0.853, 0.523); },
  corazon: (p) => { p.moveTo(0, 0.95); p.bezierCurveTo(-1.5, -0.05, -0.8, -1.15, 0, -0.45); p.bezierCurveTo(0.8, -1.15, 1.5, -0.05, 0, 0.95); },
  hexagono: (p) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p[i ? 'lineTo' : 'moveTo'](cos(a) * 1.05, sen(a) * 1.05); } p.closePath(); p.moveTo(0.45, 0); for (let i = 1; i < 6; i++) { const a = -(i / 6) * TAU; p.lineTo(cos(a) * 0.45, sen(a) * 0.45); } p.closePath(); },
  cristal: (p) => pPoli([0, -1.15, 0.6, -0.45, 0.42, 1, -0.42, 1, -0.6, -0.45], p),
  garra: (p) => { for (const x of [-0.65, 0, 0.65]) { p.moveTo(x - 0.28, -0.8); p.quadraticCurveTo(x + 0.45, -0.1, x - 0.1, 1); p.quadraticCurveTo(x - 0.05, 0, x - 0.28, -0.8); } },
  ola: (p) => { p.moveTo(-1.1, 0.7); p.quadraticCurveTo(-0.8, -1, 0.3, -0.85); p.quadraticCurveTo(1.1, -0.7, 0.85, 0); p.quadraticCurveTo(0.65, -0.45, 0.2, -0.2); p.quadraticCurveTo(0.2, 0.6, 1.1, 0.7); p.closePath(); },
  calavera: (p) => { p.moveTo(-0.5, 0.45); p.bezierCurveTo(-1.5, -0.2, -0.9, -1.1, 0, -1.05); p.bezierCurveTo(0.9, -1.1, 1.5, -0.2, 0.5, 0.45); p.lineTo(0.45, 0.95); p.lineTo(-0.45, 0.95); p.closePath(); for (const x of [-0.4, 0.4]) { p.moveTo(x + 0.26, -0.1); p.arc(x, -0.1, 0.26, 0, TAU, true); } },
  flor: (p) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.moveTo(cos(a) * 0.62 + 0.45, sen(a) * 0.62); p.arc(cos(a) * 0.62, sen(a) * 0.62, 0.45, 0, TAU); } p.moveTo(0.5, 0); p.arc(0, 0, 0.5, 0, TAU); },
  pluma: (p) => { p.moveTo(-0.9, 1.1); p.quadraticCurveTo(-0.9, -0.7, 0.9, -1.1); p.quadraticCurveTo(1, -0.4, 0.5, -0.3); p.lineTo(0.8, -0.1); p.quadraticCurveTo(0.4, 0.7, -0.55, 0.7); p.closePath(); },
  sol: (p) => estrella(0, 0, 1.15, 10, 0.66, 0, p),
  trebol: (p) => { for (const [x, y] of [[0, -0.55], [-0.55, 0.25], [0.55, 0.25]]) { p.moveTo(x + 0.52, y); p.arc(x, y, 0.52, 0, TAU); } p.moveTo(-0.14, 0.2); p.lineTo(0.14, 0.2); p.lineTo(0.3, 1.15); p.lineTo(-0.3, 1.15); p.closePath(); },
  espiral: (p) => { const n = 30; for (let i = 0; i <= n; i++) { const a = i * 0.36, r = 0.12 + (i / n) * 0.98; p[i ? 'lineTo' : 'moveTo'](cos(a) * r, sen(a) * r); } for (let i = n; i >= 0; i--) { const a = i * 0.36, r = Math.max(0, (i / n) * 0.98 - 0.25); p.lineTo(cos(a) * r, sen(a) * r); } p.closePath(); },
  nudo: (p) => { p.arc(-0.45, 0, 0.62, 0, TAU); p.moveTo(1.07, 0); p.arc(0.45, 0, 0.62, 0, TAU); p.moveTo(-0.17, 0); p.arc(-0.45, 0, 0.28, 0, TAU, true); p.moveTo(0.73, 0); p.arc(0.45, 0, 0.28, 0, TAU, true); },
};
export const IDS_MOTIVOS = Object.keys(MOTIVOS);
const motivos = new Map();
function motivo(id) { let p = motivos.get(id); if (!p) { p = new Path2D(); (MOTIVOS[id] || MOTIVOS.estrella)(p); motivos.set(id, p); } return p; }
export function dibujaMotivo(g, id, x, y, r, color, lin = TINTA) {
  g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'round';
  const p = motivo(id); g.strokeStyle = lin; g.lineWidth = 4 / r; g.stroke(p); g.fillStyle = color; g.fill(p); g.restore();
}

// ---------- conjuntos ----------
export const CONJUNTOS = {};
const COLORES = ['#ff4fa8', '#4dff8c', '#59c8ff', '#ffe14d', '#ff8a3d', '#c070ff', '#4ff0d8', '#ff5f6c', '#d6ff4a', '#f4f0ff'];
/** Completa lo que falte de forma determinista: basta {id}; opcionales material, motivo, color, formas. */
export function registraConjuntos(lista) {
  for (const c of lista) {
    let h = 0; for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const elige = (arr, k) => arr[Math.floor(hash(h, k, 5) * arr.length)];
    CONJUNTOS[c.id] = {
      ...c, nombre: c.nombre || c.id,
      material: MATERIALES_EQ[c.material] ? c.material : elige(Object.keys(MATERIALES_EQ), 1),
      motivo: MOTIVOS[c.motivo] ? c.motivo : elige(IDS_MOTIVOS, 2),
      color: c.color || elige(COLORES, 3),
      formas: Object.fromEntries(HUECOS.map((s, i) => [s, c.formas?.[s] || elige(FORMAS[s], 4 + i)])),
    };
  }
}
registraConjuntos([
  { id: 'topo', nombre: 'Topo', material: 'piedra', motivo: 'garra', color: '#ff9a6a', formas: { dientes: 'palas', coraza: 'peto', linterna: 'farol', amuleto: 'medallon' } },
  { id: 'cristal', nombre: 'Cristal', material: 'cristal', motivo: 'cristal', color: '#c070ff', formas: { dientes: 'agujas', coraza: 'escamas', linterna: 'orbe', amuleto: 'colgante' } },
  { id: 'raiz', nombre: 'Raíz', material: 'madera', motivo: 'hoja', color: '#8ae83f', formas: { dientes: 'colmillos', coraza: 'puas', linterna: 'candil', amuleto: 'anillo' } },
  { id: 'brasa', nombre: 'Brasa', material: 'lava', motivo: 'llama', color: '#ffb02e', formas: { dientes: 'sierra', coraza: 'concha', linterna: 'candil', amuleto: 'frasco' } },
  { id: 'marea', nombre: 'Marea', material: 'coral', motivo: 'ola', color: '#4ff0d8', formas: { dientes: 'sierra', coraza: 'concha', linterna: 'orbe', amuleto: 'colgante' } },
  { id: 'sombra', nombre: 'Sombra', material: 'sombra', motivo: 'luna', color: '#d6ff4a', formas: { dientes: 'colmillos', coraza: 'puas', linterna: 'lupa', amuleto: 'medallon' } },
  { id: 'aurora', nombre: 'Aurora', material: 'hielo', motivo: 'sol', color: '#ff8ad8' }, { id: 'relojero', nombre: 'Relojero', material: 'oro', motivo: 'engrane', color: '#4ff0d8' },
]);

// ---------- formas base (caja de 100x100 centrada) ----------
// m = colores de material, c = color del conjunto, lin = contorno, motivo
const vol = (q, path, color, lin, d = 7, extra = NADA) => pieza(q, path, { color, contorno: lin, grosor: 2.4, d, ...extra });
const cuerda = (q, pts, lin, col, a = 4) => { linea(q, pts, lin, a + 4); linea(q, pts, col, a); };
const BASES = {
  colmillos(q, m, c, lin, mo) { for (const s of [-1, 1]) { const p = new Path2D(); p.moveTo(s * 40, -24); p.quadraticCurveTo(s * 40, 26, s * 8, 40); p.quadraticCurveTo(s * 16, 8, s * 5, -22); p.closePath(); vol(q, p, m[1], lin); } const b = new Path2D(); b.roundRect(-44, -38, 88, 22, 9); vol(q, b, m[0], lin, 6); dibujaMotivo(q, mo, 0, -27, 13, c, lin); },
  sierra(q, m, c, lin, mo) { vol(q, pPoli([-44, -14, -36, 30, -25, 2, -14, 34, -2, 4, 2, 4, 14, 34, 25, 2, 36, 30, 44, -14]), m[1], lin); vol(q, pBlando([-48, -30, 0, -44, 48, -30, 46, -8, 0, -2, -46, -8]), m[0], lin); dibujaMotivo(q, mo, 0, -24, 13, c, lin); },
  palas(q, m, c, lin, mo) { for (const s of [-1, 1]) { const p = new Path2D(); p.roundRect(s * 24 - 20, -14, 40, 52, [4, 4, 18, 18]); vol(q, p, m[1], lin, 8); linea(q, [s * 24, 10, s * 24, 34], lin, 2.5); } vol(q, pElipse(0, -24, 46, 17), m[0], lin, 6); dibujaMotivo(q, mo, 0, -24, 13, c, lin); },
  agujas(q, m, c, lin, mo) { for (let i = -2; i <= 2; i++) vol(q, pPoli([i * 18 - 8, -18, i * 18, 44 - Math.abs(i) * 7, i * 18 + 8, -18]), m[1], lin, 3); vol(q, pBlando([-48, -22, -30, -40, 30, -40, 48, -22, 30, -10, -30, -10]), m[0], lin, 6); dibujaMotivo(q, mo, 0, -25, 13, c, lin); },
  concha(q, m, c, lin, mo) { vol(q, pBlando([0, -44, 36, -32, 44, 6, 24, 34, 0, 42, -24, 34, -44, 6, -36, -32]), m[0], lin, 12); for (const s of [-1, 1]) linea(q, [s * 6, -40, s * 24, -18, s * 26, 14, s * 14, 36], alfa(lin, 0.7), 3); destello(q, -22, -22, 8); dibujaMotivo(q, mo, 0, -2, 18, c, lin); },
  peto(q, m, c, lin, mo) { vol(q, pPoli([-40, -34, -16, -40, 0, -28, 16, -40, 40, -34, 34, -10, 30, 26, 0, 44, -30, 26, -34, -10]), m[0], lin, 10); for (const s of [-1, 1]) { vol(q, pElipse(s * 38, -30, 13, 11), m[1], lin, 4); disco(q, s * 22, 20, 3.5, lin); } linea(q, [-30, 14, 0, 30, 30, 14], m[1], 4); dibujaMotivo(q, mo, 0, -4, 17, c, lin); },
  escamas(q, m, c, lin, mo) { for (const [y, n, col] of [[24, 3, 1], [6, 4, 0], [-12, 3, 1], [-28, 4, 0]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 22, p = new Path2D(); p.moveTo(x - 13, y - 12); p.lineTo(x + 13, y - 12); p.bezierCurveTo(x + 13, y + 10, x + 5, y + 17, x, y + 19); p.bezierCurveTo(x - 5, y + 17, x - 13, y + 10, x - 13, y - 12); vol(q, p, m[col], lin, 4); } vol(q, pCirculo(0, -4, 18), m[0], lin, 5); dibujaMotivo(q, mo, 0, -4, 12, c, lin); },
  puas(q, m, c, lin, mo) { for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; vol(q, pPoli([cos(a - 0.2) * 30, sen(a - 0.2) * 30 + 10, cos(a) * 50, sen(a) * 50 + 8, cos(a + 0.2) * 30, sen(a + 0.2) * 30 + 10]), m[1], lin, 3); } vol(q, pBlando([0, -26, 34, -14, 38, 24, 16, 38, -16, 38, -38, 24, -34, -14]), m[0], lin, 11); dibujaMotivo(q, mo, 0, 8, 18, c, lin); },
  farol(q, m, c, lin, mo) { q.strokeStyle = lin; q.lineWidth = 9; q.beginPath(); q.arc(0, -30, 14, Math.PI, 0); q.stroke(); q.strokeStyle = m[1]; q.lineWidth = 4; q.stroke(); halo(q, 0, 6, 48, c, 0.9); const v = new Path2D(); v.roundRect(-23, -20, 46, 50, 8); vol(q, v, mezcla(c, '#ffffff', 0.45), lin, 7); vol(q, pPoli([-32, -18, -18, -34, 18, -34, 32, -18]), m[0], lin, 5); const b = new Path2D(); b.roundRect(-30, 28, 60, 14, 5); vol(q, b, m[0], lin, 4); for (const x of [-13, 13]) linea(q, [x, -18, x, 28], lin, 3); dibujaMotivo(q, mo, 0, 5, 11, c, lin); },
  candil(q, m, c, lin, mo) { halo(q, 22, -18, 36, c, 1); vol(q, pBlando([22, -40, 33, -18, 22, -6, 11, -18]), c, sombra(c, 0.7), 5); disco(q, 22, -15, 5, '#fff'); vol(q, pBlando([-42, 6, -18, -4, 14, -2, 36, -10, 24, 12, 12, 30, -16, 32, -34, 24]), m[0], lin, 9); q.strokeStyle = lin; q.lineWidth = 10; q.beginPath(); q.arc(-38, 8, 11, 1.2, 4.9); q.stroke(); q.strokeStyle = m[1]; q.lineWidth = 4; q.stroke(); vol(q, pElipse(-4, 34, 20, 8), m[1], lin, 3); dibujaMotivo(q, mo, -8, 14, 11, c, lin); },
  lupa(q, m, c, lin, mo) { cuerda(q, [12, 14, 36, 40], lin, m[0], 11); halo(q, -8, -8, 46, c, 0.6); vol(q, pCirculo(-8, -8, 33), m[0], lin, 6); vol(q, pCirculo(-8, -8, 24), mezcla(c, '#ffffff', 0.4), lin, 6); destello(q, -18, -18, 8, 0.95); dibujaMotivo(q, mo, -6, -5, 11, c, lin); },
  orbe(q, m, c, lin, mo) { halo(q, 0, -8, 50, c, 1); vol(q, pCirculo(0, -8, 28), c, sombra(c, 0.7), 10); destello(q, -12, -20, 9, 0.95); for (const s of [-1, 1]) { const p = new Path2D(); p.moveTo(s * 8, 34); p.bezierCurveTo(s * 44, 26, s * 42, -8, s * 30, -20); p.bezierCurveTo(s * 36, 6, s * 22, 20, s * 4, 22); p.closePath(); vol(q, p, m[0], lin, 4); } vol(q, pElipse(0, 34, 22, 10), m[1], lin, 4); dibujaMotivo(q, mo, 0, -6, 12, mezcla(c, '#ffffff', 0.7), lin); },
  medallon(q, m, c, lin, mo) { cuerda(q, [-28, -46, -8, -16, 8, -16, 28, -46], lin, c, 4); vol(q, pCirculo(0, 10, 32), m[0], lin, 8); vol(q, pCirculo(0, 10, 23), m[1], lin, 4); dibujaMotivo(q, mo, 0, 10, 15, c, lin); },
  frasco(q, m, c, lin, mo) { const p = new Path2D(); p.moveTo(-11, -28); p.lineTo(11, -28); p.lineTo(11, -12); p.bezierCurveTo(42, -2, 36, 44, 0, 44); p.bezierCurveTo(-36, 44, -42, -2, -11, -12); p.closePath(); vol(q, p, '#d8f4ff', lin, 8, { textura: (u) => { u.fillStyle = c; u.fill(pBlando([-48, 4, -12, -1, 14, 9, 48, 2, 40, 52, -40, 52])); disco(u, -10, 26, 3.5, '#fff'); disco(u, 8, 17, 2.4, '#fff'); } }); const t = new Path2D(); t.roundRect(-15, -44, 30, 18, 5); vol(q, t, m[0], lin, 4); destello(q, -19, 8, 6); dibujaMotivo(q, mo, 3, 22, 11, m[1], lin); },
  anillo(q, m, c, lin, mo) { q.lineWidth = 23; q.strokeStyle = lin; q.beginPath(); q.arc(0, 12, 26, 0, TAU); q.stroke(); q.lineWidth = 17; q.strokeStyle = m[0]; q.stroke(); q.lineWidth = 5; q.strokeStyle = m[1]; q.beginPath(); q.arc(0, 12, 29, 3.3, 4.7); q.stroke(); vol(q, pPoli([0, -46, 21, -28, 13, -6, -13, -6, -21, -28]), c, sombra(c, 0.7), 8); destello(q, -7, -32, 5, 0.95); dibujaMotivo(q, mo, 0, -24, 9, mezcla(c, '#ffffff', 0.7), lin); },
  colgante(q, m, c, lin, mo) { cuerda(q, [-30, -46, 0, -24, 30, -46], lin, m[1], 3); vol(q, pPoli([0, -30, 24, -6, 0, 46, -24, -6]), c, sombra(c, 0.7), 10); linea(q, [-24, -6, 0, 6, 24, -6, 0, 6, 0, 46], 'rgba(255,255,255,.5)', 2); vol(q, pElipse(0, -26, 17, 10), m[0], lin, 4); destello(q, -8, -10, 6, 0.95); dibujaMotivo(q, mo, 0, 8, 11, m[1], lin); },
};

// ---------- marcos de rareza ----------
function formaMarco(tipo, r) {
  if (tipo === 'cuadro') { const p = new Path2D(); p.roundRect(-r, -r, r * 2, r * 2, r * 0.3); return p; }
  if (tipo === 'ochavo') { const k = r * 0.5; return pPoli([-r + k, -r, r - k, -r, r, -r + k, r, r - k, r - k, r, -r + k, r, -r, r - k, -r, -r + k]); }
  if (tipo === 'hexagono') return pPoli([0, -r * 1.14, r * 1.04, -r * 0.56, r * 1.04, r * 0.56, 0, r * 1.14, -r * 1.04, r * 0.56, -r * 1.04, -r * 0.56]);
  if (tipo === 'escudo') return pPoli([-r * 1.02, -r * 0.82, -r * 0.55, -r, -r * 0.3, -r * 0.82, 0, -r * 1.18, r * 0.3, -r * 0.82, r * 0.55, -r, r * 1.02, -r * 0.82, r, r * 0.45, 0, r * 1.14, -r, r * 0.45]);
  return estrella(0, 0, r * 1.22, 12, 0.84);
}
function pintaMarco(q, rareza) {
  const R = RAREZAS[rareza] || RAREZAS.comun;
  const f = formaMarco(R.marco, 41);
  pieza(q, f, { color: R.color, contorno: TINTA, grosor: 2.5, d: 6 });
  const dentro = formaMarco(R.marco === 'sol' ? 'hexagono' : R.marco, R.marco === 'sol' ? 30 : 33);
  pieza(q, dentro, { color: mezcla(R.color, '#1d0926', 0.72), contorno: TINTA, grosor: 1.5, d: 4, brillo: 0.35 });
}
function colmillos(q, n, color) {
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 12.5; pieza(q, pPoli([x - 6, 36, x + 6, 36, x + 1, 49]), { color: '#fffaf0', contorno: TINTA, grosor: 2, d: 2.5, rim: 0 }); disco(q, x, 37, 2.6, color); }
}
function pintaPieza(q, c, hueco) {
  const m = MATERIALES_EQ[c.material], lin = mezcla(m[0], TINTA, 0.78);
  (BASES[c.formas[hueco]] || BASES[FORMAS[hueco][0]])(q, m, c.color, lin, c.motivo);
}
/**
 * Icono de una pieza. o: {conjunto, hueco, rareza, marco:true, bloqueada, nivel}. tam = lado de la caja.
 */
export function dibujaEquipo(g, x, y, tam, t, o) {
  const c = CONJUNTOS[o.conjunto] || CONJUNTOS.topo, rz = o.rareza || 'comun', marco = o.marco !== false, L = Math.round(tam);
  if (rz === 'mitico' && marco && !o.bloqueada) halo(g, x, y, tam * 0.75, RAREZAS.mitico.color, 0.6 + sen(t * 4) * 0.2);
  const s = sprite(`eq|${c.nombre}|${o.conjunto}|${o.hueco}|${rz}|${L}|${marco}|${!!o.bloqueada}`, L * 1.1, L * 1.1, (q) => {
    q.scale(L / 100, L / 100);
    if (marco) pintaMarco(q, rz);
    q.save(); if (marco) q.scale(0.62, 0.62);
    if (o.bloqueada) { // silueta: se reconoce la forma
      const k = Math.max(1, Math.round(L * (globalThis.devicePixelRatio || 2))), aux = sprite(`eqsil|${o.conjunto}|${o.hueco}|${L}`, k / 2, k / 2, (u) => { u.scale(k / 200, k / 200); pintaPieza(u, c, o.hueco); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#1a0a28'; u.fillRect(-100, -100, 200, 200); });
      q.drawImage(aux.c, -50, -50, 100, 100);
    } else pintaPieza(q, c, o.hueco);
    q.restore();
    if (marco) colmillos(q, RAREZAS[rz].n, RAREZAS[rz].color);
  });
  estampa(g, s, x, y);
  if (o.bloqueada) { g.fillStyle = '#fff4e0'; g.font = `900 ${Math.round(tam * 0.34)}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y - tam * 0.02); }
  else if ((rz === 'legendario' || rz === 'mitico') && (t % 1.8) < 0.3) { g.fillStyle = '#fff'; g.fill(estrella(x + tam * 0.24, y - tam * 0.24, tam * 0.11, 4, 0.2)); }
  if (o.nivel > 1) { g.save(); g.translate(x + tam * 0.33, y + tam * 0.24); disco(g, 0, 0, tam * 0.14, TINTA); disco(g, 0, 0, tam * 0.11, '#fff4e0'); g.fillStyle = TINTA; g.font = `900 ${Math.round(tam * 0.15)}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('' + o.nivel, 0, 1); g.restore(); }
}
/** Solo la pieza, sin marco (para vuelos, cofres y el personaje). */
export function dibujaPieza(g, x, y, tam, conjunto, hueco) {
  const c = CONJUNTOS[conjunto] || CONJUNTOS.topo, L = Math.max(6, Math.round(tam));
  estampa(g, sprite(`eqp|${conjunto}|${hueco}|${L}`, L * 1.15, L * 1.15, (q) => { q.scale(L / 100, L / 100); pintaPieza(q, c, hueco); }), x, y);
}

// ---------- equipo puesto ----------
/**
 * Personaje en juego con su equipo visible. Mismas opciones que `personaje` más
 * o.equipo = {dientes:'idConjunto', coraza, linterna, amuleto} (o {conjunto, rareza}).
 */
export function personajeEquipado(g, x, y, tam, t, o) {
  const eq = o.equipo || NADA, id = (h) => eq[h]?.conjunto || eq[h];
  const a = o.ang || 0, fx = cos(a), fy = sen(a), px = -fy, py = fx, r = tam / 2;
  const am = id('amuleto'), li = id('linterna'), co = id('coraza'), di = id('dientes');
  if (li) { // farolillo que flota a un lado
    const c = CONJUNTOS[li], lx = x - px * r * 1.75 - fx * r * 0.3, ly = y - py * r * 1.75 - fy * r * 0.3 + sen(t * 3) * r * 0.15;
    linea(g, [x - px * r * 0.7, y - py * r * 0.7, lx, ly - r * 0.3], alfa(TINTA, 0.7), r * 0.12);
    halo(g, lx, ly, r * 1.6, c.color, 0.7); dibujaPieza(g, lx, ly, r * 1.15, li, 'linterna');
  }
  personaje(g, x, y, tam, t, o);
  if (co) { // montura sobre el lomo, girada con el cuerpo, detrás de los ojos
    g.save(); g.translate(x - fx * r * 0.72, y - fy * r * 0.72); g.rotate(a + Math.PI / 2); dibujaPieza(g, 0, 0, r * 1.3, co, 'coraza'); g.restore();
  }
  if (am) { const sx = x + px * r * 0.95 - fx * r * 0.45, sy = y + py * r * 0.95 - fy * r * 0.45 + sen(t * 7) * r * 0.08; dibujaPieza(g, sx, sy, r * 0.95, am, 'amuleto'); }
  if (di) { // fundas en los colmillos
    const c = CONJUNTOS[di], m = MATERIALES_EQ[c.material], ap = 0.3 + Math.abs(sen(t * 13)) * (o.estado === 'muerde' ? 0.45 : 0.1);
    for (const s of [-1, 1]) { const u = a + s * ap, R = r * 1.02;
      const p = pPoli([x + cos(u - s * 0.02) * R * 1.22, y + sen(u - s * 0.02) * R * 1.22, x + cos(u + s * 0.26) * R, y + sen(u + s * 0.26) * R, x + cos(u - s * 0.3) * R * 0.86, y + sen(u - s * 0.3) * R * 0.86]);
      pieza(g, p, { color: c.material === 'hueso' ? c.color : m[1], contorno: mezcla(m[0], TINTA, 0.7), grosor: Math.max(1, r * 0.09), d: r * 0.12 }); disco(g, x + cos(u) * R * 0.98, y + sen(u) * R * 0.98, r * 0.09, c.color); }
  }
}
/** Retrato de menú con el equipo puesto alrededor. */
export function retratoEquipado(g, x, y, tam, t, o) {
  retrato(g, x, y, tam, t, o);
  const eq = o.equipo || NADA, k = tam / 100, id = (h) => eq[h]?.conjunto || eq[h];
  const pon = (h, dx, dy, L) => { if (id(h)) dibujaPieza(g, x + dx * k, y + dy * k + sen(t * 2.6 + dx) * k, L * k, id(h), h); };
  if (id('linterna')) halo(g, x + 37 * k, y - 26 * k, 24 * k, CONJUNTOS[id('linterna')].color, 0.8);
  pon('linterna', 37, -26, 27); pon('coraza', -34, 28, 30); pon('dientes', 34, 29, 27); pon('amuleto', 0, 33, 28);
}

// ---------- cofres ----------
export const COFRES = { madera: { cuerpo: '#b0723a', herraje: '#8ea0c4', brillo: '#ffe9a0' }, hierro: { cuerpo: '#6c7894', herraje: '#ffc23d', brillo: '#9fe8ff' }, cristal: { cuerpo: '#4fd8e8', herraje: '#c9a2ff', brillo: '#ff9ae8' }, corazon: { cuerpo: '#ff4f7e', herraje: '#ffd35a', brillo: '#fff0a0' } };
/** tam = ancho. o: {tipo, estado:'cerrado'|'tiembla'|'abriendo'|'abierto', p:0..1 (avance de 'abriendo')} */
export function cofre(g, x, y, tam, t, o = NADA) {
  const tipo = o.tipo || 'madera', C = COFRES[tipo] || COFRES.madera, estado = o.estado || 'cerrado';
  const p = estado === 'abierto' ? 1 : estado === 'abriendo' ? Math.max(0, Math.min(1, o.p ?? (t % 1.2) / 0.9)) : 0;
  const lin = mezcla(C.cuerpo, TINTA, 0.8);
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100); g.lineJoin = 'round';
  sombraSuave(g, 4, 36, 52, 12, 0.5);
  if (estado === 'tiembla') { g.rotate(sen(t * 38) * 0.07 * (0.6 + Math.abs(sen(t * 3)))); g.translate(0, -Math.abs(sen(t * 19)) * 3); }
  if (p > 0.15) { halo(g, 0, -6, 75 * p, C.brillo, 1); g.save(); g.fillStyle = alfa(C.brillo, 0.3 * p); for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.34 + sen(t * 2 + i) * 0.06; g.fill(pPoli([0, -4, cos(a - 0.08) * 90, sen(a - 0.08) * 90, cos(a + 0.08) * 90, sen(a + 0.08) * 90])); } g.restore(); }
  const gema = tipo === 'cristal' || tipo === 'corazon';
  // tapa (detrás si está abierta)
  const tapa = () => {
    g.save(); g.translate(0, -8 - p * 26); if (p > 0) { g.scale(1, 1 - p * 0.45); g.rotate(-p * 0.06); }
    const f = new Path2D();
    if (tipo === 'corazon') { f.moveTo(-42, 2); f.bezierCurveTo(-44, -36, -10, -38, 0, -20); f.bezierCurveTo(10, -38, 44, -36, 42, 2); f.closePath(); }
    else if (tipo === 'cristal') pPoli([-42, 2, -36, -20, -14, -32, 14, -32, 36, -20, 42, 2], f);
    else if (tipo === 'hierro') { f.moveTo(-42, 2); f.lineTo(-42, -18); f.quadraticCurveTo(-40, -28, -28, -28); f.lineTo(28, -28); f.quadraticCurveTo(40, -28, 42, -18); f.lineTo(42, 2); f.closePath(); }
    else { f.moveTo(-42, 2); f.bezierCurveTo(-42, -38, 42, -38, 42, 2); f.closePath(); }
    vol(g, f, C.cuerpo, lin, 9);
    for (const hx of [-27, 27]) { g.save(); g.clip(f); g.fillStyle = C.herraje; g.strokeStyle = lin; g.lineWidth = 3; g.beginPath(); g.rect(hx - 6, -40, 12, 44); g.fill(); g.stroke(); g.restore(); }
    linea(g, [-42, 2, 42, 2], lin, 7); linea(g, [-42, 2, 42, 2], C.herraje, 3);
    if (gema) linea(g, [-28, -18, -10, -26], 'rgba(255,255,255,.8)', 3);
    g.restore();
  };
  if (p > 0) { tapa(); g.fillStyle = mezcla(C.cuerpo, TINTA, 0.7); g.fill(pElipse(0, -8, 40, 10)); g.fillStyle = C.brillo; g.globalAlpha = p; g.fill(pElipse(0, -7, 32, 7)); g.globalAlpha = 1; }
  const caja = new Path2D(); caja.moveTo(-42, -8); caja.lineTo(42, -8); caja.lineTo(38, 30); caja.quadraticCurveTo(37, 37, 30, 37); caja.lineTo(-30, 37); caja.quadraticCurveTo(-37, 37, -38, 30); caja.closePath();
  vol(g, caja, C.cuerpo, lin, 9, { textura: (q) => {
    if (tipo === 'madera') for (const y2 of [7, 22]) linea(q, [-44, y2, 44, y2], alfa(lin, 0.6), 2.5);
    if (tipo === 'hierro') for (const x2 of [-32, -14, 14, 32]) for (const y2 of [0, 28]) disco(q, x2, y2, 3, '#dfe8ff');
    if (gema) { q.fillStyle = 'rgba(255,255,255,.25)'; q.fill(pPoli([-42, -8, -6, -8, -22, 37, -38, 30])); q.fill(pPoli([18, -8, 30, -8, 12, 37, 4, 37])); }
    for (const hx of [-27, 27]) { q.fillStyle = C.herraje; q.fillRect(hx - 5, -10, 10, 50); linea(q, [hx - 5, -10, hx - 5, 40], lin, 2); linea(q, [hx + 5, -10, hx + 5, 40], lin, 2); }
  } });
  if (p === 0) tapa();
  // cerradura
  g.save(); g.translate(0, -2 + p * 6);
  if (tipo === 'corazon') { const h = new Path2D(); h.moveTo(0, 14); h.bezierCurveTo(-20, 2, -11, -14, 0, -5); h.bezierCurveTo(11, -14, 20, 2, 0, 14); vol(g, h, C.herraje, lin, 4); disco(g, 0, 1, 3, lin); }
  else if (tipo === 'cristal') { vol(g, pPoli([0, -12, 11, 0, 0, 14, -11, 0]), C.herraje, lin, 5); destello(g, -3, -4, 3, 1); }
  else { const c = new Path2D(); c.roundRect(-10, -8, 20, 21, 5); vol(g, c, C.herraje, lin, 4); disco(g, 0, 0, 3.4, lin); linea(g, [0, 0, 0, 7], lin, 3); }
  g.restore();
  if (p > 0.6) for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; g.fillStyle = '#fff'; g.globalAlpha = 1 - u; g.fill(estrella(sen(i * 2.7) * 34, -10 - u * 55, 6 * (1 - u) + 2, 4, 0.25)); }
  g.globalAlpha = 1;
  g.restore();
}

export function galeria({ escena, rotulo, M, PJ }) {
  const ids = Object.keys(CONJUNTOS), rz = Object.keys(RAREZAS);
  escena('equipo', 'Equipo · conjuntos x huecos, rarezas (tamaño real)', 390, ids.length * 76, (g, t) => {
    g.fillStyle = '#3b2352'; g.fillRect(0, 0, 390, ids.length * 76);
    ids.forEach((id, i) => { const y = i * 76 + 36; HUECOS.forEach((h, j) => dibujaEquipo(g, 40 + j * 68, y, 62, t, { conjunto: id, hueco: h, rareza: rz[(i + j) % 5] })); dibujaEquipo(g, 40 + 4 * 68, y, 56, t, { conjunto: id, hueco: HUECOS[i % 4], rareza: rz[i % 5], bloqueada: true }); rotulo(g, CONJUNTOS[id].nombre, 355, y + 4); });
  });
  escena('rarezas', 'Rarezas: forma y colmillos (color y gris)', 390, 180, (g, t) => {
    g.fillStyle = '#3b2352'; g.fillRect(0, 0, 390, 180);
    rz.forEach((r, i) => { dibujaEquipo(g, 42 + i * 76, 50, 70, t, { conjunto: 'cristal', hueco: 'amuleto', rareza: r }); rotulo(g, RAREZAS[r].nombre, 42 + i * 76, 94); g.save(); g.filter = 'grayscale(1)'; dibujaEquipo(g, 42 + i * 76, 135, 62, t, { conjunto: 'cristal', hueco: 'amuleto', rareza: r }); g.restore(); });
  });
  escena('puesto', 'Equipo puesto (juego x1 y x2, retrato)', 390, 8 * 130, (g, t) => {
    PJ.IDS_PERSONAJES.forEach((id, i) => {
      const y = i * 130 + 65, c = ids[i % ids.length], equipo = { dientes: c, coraza: c, linterna: c, amuleto: c };
      g.fillStyle = i % 2 ? '#7d452d' : '#4656a8'; g.fillRect(0, y - 65, 390, 130);
      personajeEquipado(g, 55, y, 32, t, { id, ang: 0.2, estado: 'muerde', equipo });
      personajeEquipado(g, 170, y, 64, t, { id, ang: 0, estado: 'reposo', equipo });
      retratoEquipado(g, 310, y, 112, t, { id, fondo: true, equipo });
      rotulo(g, c, 100, y + 56);
    });
  });
  escena('cofres', 'Cofres: cerrado, tiembla, abriendo, abierto', 390, 4 * 120, (g, t) => Object.keys(COFRES).forEach((tipo, i) => {
    g.fillStyle = '#5a3040'; g.fillRect(0, i * 120, 390, 120);
    ['cerrado', 'tiembla', 'abriendo', 'abierto'].forEach((estado, j) => cofre(g, 50 + j * 97, i * 120 + 72, 70, t, { tipo, estado, p: estado === 'abriendo' ? 0.45 : undefined }));
    rotulo(g, tipo, 30, i * 120 + 16);
  }));
}
