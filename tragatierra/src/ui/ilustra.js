// El dibujo de cada tarjeta: el efecto en color, con la criatura pintada haciendo eso mismo.
import { pintaCriatura } from './criatura.js';
import { aliado } from '../arte/aliados.js';
import { retrato } from '../arte/personajes.js';
import { icono } from '../arte/iconos.js';

const TAU = Math.PI * 2, TINTA = '#1d0926';
const disco = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
function fondo(g, w, h, arriba, abajo) {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, arriba); f.addColorStop(1, abajo);
  g.fillStyle = f; g.fillRect(0, 0, w, h);
}
function motas(g, w, h, c, n = 14) { for (let i = 0; i < n; i++) disco(g, ((i * 67) % 97) / 97 * w, ((i * 41) % 89) / 89 * h, h * (0.025 + (i % 3) * 0.012), c); }
function roca(g, x, y, r, giro = 0) {
  g.save(); g.translate(x, y); g.rotate(giro); g.fillStyle = '#b9aec9'; g.strokeStyle = TINTA; g.lineWidth = Math.max(2, r * 0.18); g.lineJoin = 'round';
  g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, q = r * (k % 2 ? 0.82 : 1); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); g.fill();
  g.fillStyle = '#e4dcef'; g.beginPath(); g.moveTo(-r * 0.6, -r * 0.3); g.lineTo(-r * 0.1, -r * 0.7); g.lineTo(r * 0.3, -r * 0.3); g.closePath(); g.fill(); g.restore();
}
function rayo(g, x, y, s) {
  g.beginPath(); [[4, -13], [-8, 3], [-1, 3], [-4, 13], [8, -3], [1, -3]].forEach(([a, b]) => g.lineTo(x + a * s, y + b * s)); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = s * 4; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#fff27a'; g.fill();
}
// cara grande de la criatura, comiendo o contenta
const cara = (g, x, y, tam, id, estado = 'muerde') => retrato(g, x, y, tam, 0.3, { id, estado, sombra: false });
const cuerpo = (g, x, y, w, h, id, estado = 'feliz') => pintaCriatura(g, x, y, w, h, 0.6, { id, estado, sinPeana: true });

const ESCENAS = {
  bocaza(g, w, h, id) {
    fondo(g, w, h, '#e08a46', '#b75f2c'); motas(g, w, h, '#8d431f55');
    g.fillStyle = '#4a1f1a'; g.beginPath(); g.roundRect(-h, h * 0.1, w * 0.62 + h, h * 0.8, h * 0.4); g.fill();
    cara(g, w * 0.6, h * 0.52, h * 1.05, id);
    for (let i = 0; i < 3; i++) icono(g, 'gema', w * (0.86 + (i % 2) * 0.07), h * (0.2 + i * 0.3), h * 0.22);
  },
  iman(g, w, h, id) {
    fondo(g, w, h, '#2bd0c2', '#0d8f98');
    cara(g, w * 0.28, h * 0.55, h * 0.85, id, 'feliz');
    g.strokeStyle = '#ffffffcc'; g.lineCap = 'round';
    for (let i = 1; i <= 3; i++) { g.lineWidth = h * 0.045; g.beginPath(); g.arc(w * 0.3, h * 0.55, h * (0.36 + i * 0.17), -0.6, 0.6); g.stroke(); }
    [[0.84, 0.24, 0.34], [0.72, 0.56, 0.26], [0.89, 0.74, 0.28]].forEach(([x, y, s]) => icono(g, 'gema', w * x, h * y, h * s));
  },
  patas(g, w, h, id) {
    fondo(g, w, h, '#57d977', '#1b9c6a');
    g.strokeStyle = '#ffffffdd'; g.lineCap = 'round'; g.lineWidth = h * 0.06;
    [[0.06, 0.26, 0.26], [0.02, 0.52, 0.34], [0.1, 0.78, 0.22]].forEach(([x, y, l]) => { g.beginPath(); g.moveTo(w * x, h * y); g.lineTo(w * (x + l), h * y); g.stroke(); });
    cuerpo(g, w * 0.62, h * 0.5, w * 0.74, h * 0.92, id);
  },
  panza(g, w, h, id) {
    fondo(g, w, h, '#ffc43d', '#e2741f');
    g.fillStyle = '#ffffff30'; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(w * 0.7, h * 0.5); g.arc(w * 0.7, h * 0.5, w, k * TAU / 9, k * TAU / 9 + 0.28); g.fill(); }
    cara(g, w * 0.34, h * 0.55, h * 0.95, id, 'feliz'); rayo(g, w * 0.74, h * 0.5, h * 0.032);
  },
  mordisco(g, w, h, id) {
    fondo(g, w, h, '#8f79d8', '#5a43a0');
    cara(g, w * 0.34, h * 0.54, h * 0.98, id, 'furia');
    roca(g, w * 0.72, h * 0.34, h * 0.2, 0.4); roca(g, w * 0.84, h * 0.66, h * 0.16, 1.2); roca(g, w * 0.66, h * 0.76, h * 0.1, 2);
    g.strokeStyle = '#fff27a'; g.lineWidth = h * 0.05; g.lineCap = 'round';
    for (const a of [-0.8, -0.2, 0.5]) { g.beginPath(); g.moveTo(w * 0.6 + Math.cos(a) * h * 0.1, h * 0.52 + Math.sin(a) * h * 0.1); g.lineTo(w * 0.6 + Math.cos(a) * h * 0.26, h * 0.52 + Math.sin(a) * h * 0.26); g.stroke(); }
  },
  brillo(g, w, h) {
    fondo(g, w, h, '#4f6fe8', '#2c2f9a'); motas(g, w, h, '#ffffff77', 18);
    icono(g, 'gema', w * 0.5, h * 0.52, h * 0.85, { brillo: true }); icono(g, 'gema', w * 0.2, h * 0.68, h * 0.42); icono(g, 'gema', w * 0.8, h * 0.32, h * 0.46);
  },
};
const rayos = (g, w, h, x, y) => { g.fillStyle = '#ffffff30'; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, w, k * TAU / 9, k * TAU / 9 + 0.28); g.fill(); } };
const ondas = (g, x, y, h, n, c) => { g.strokeStyle = c; for (let i = 1; i <= n; i++) { g.lineWidth = h * 0.06; g.beginPath(); g.arc(x, y, h * (0.2 + i * 0.2), 0, TAU); g.stroke(); } };
function estrella(g, x, y, r, c) { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16, q = k % 2 ? r * 0.55 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * 0.14; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = c; g.fill(); }
const gemas = (g, w, h, l) => l.forEach(([x, y, s]) => icono(g, 'gema', w * x, h * y, h * s));

Object.assign(ESCENAS, {
  canon(g, w, h, id) {
    fondo(g, w, h, '#6fd0ff', '#d9824a');
    g.save(); g.translate(w * 0.22, h * 0.72); g.rotate(-0.45); g.fillStyle = '#4a4261'; g.strokeStyle = TINTA; g.lineWidth = h * 0.05; g.beginPath(); g.roundRect(-h * 0.1, -h * 0.22, h * 0.75, h * 0.44, h * 0.14); g.fill(); g.stroke(); g.restore();
    disco(g, w * 0.2, h * 0.84, h * 0.18, TINTA); disco(g, w * 0.2, h * 0.84, h * 0.07, '#ffc21f');
    estrella(g, w * 0.5, h * 0.42, h * 0.3, '#ffe45a'); cara(g, w * 0.74, h * 0.34, h * 0.68, id);
  },
  furia(g, w, h, id) { fondo(g, w, h, '#ff6a3d', '#b3204f'); rayos(g, w, h, w / 2, h * 0.55); estrella(g, w / 2, h * 0.54, h * 0.52, '#ffd23a'); cara(g, w / 2, h * 0.55, h * 0.82, id, 'furia'); },
  eco(g, w, h) { fondo(g, w, h, '#3ec6e8', '#38409a'); ondas(g, w * 0.5, h * 0.54, h, 3, '#ffffff88'); gemas(g, w, h, [[0.5, 0.54, 0.6], [0.14, 0.3, 0.28], [0.86, 0.76, 0.28]]); },
  onda(g, w, h, id) { fondo(g, w, h, '#22c7c0', '#1a5f8f'); ondas(g, w * 0.5, h * 0.55, h, 3, '#d6fffb'); cara(g, w * 0.5, h * 0.55, h * 0.62, id, 'furia'); roca(g, w * 0.1, h * 0.25, h * 0.12, 1); roca(g, w * 0.9, h * 0.8, h * 0.14, 2); },
  escudo(g, w, h, id) {
    fondo(g, w, h, '#7aa5ff', '#3b4bb0'); cara(g, w * 0.5, h * 0.56, h * 0.74, id, 'feliz');
    disco(g, w * 0.5, h * 0.54, h * 0.47, '#aef2ff44'); g.strokeStyle = '#d9fbff'; g.lineWidth = h * 0.06; g.beginPath(); g.arc(w * 0.5, h * 0.54, h * 0.47, 0, TAU); g.stroke();
    roca(g, w * 0.13, h * 0.3, h * 0.14, 0.5); roca(g, w * 0.88, h * 0.66, h * 0.11, 2);
  },
  turbo(g, w, h, id) {
    fondo(g, w, h, '#5a2a8a', '#1d0f45'); motas(g, w, h, '#ffffff55', 10);
    for (const [c, l, a] of [['#ff3b4f', 0.62, 0.34], ['#ff9d2e', 0.48, 0.25], ['#fff27a', 0.32, 0.15]]) { g.fillStyle = c; g.beginPath(); g.moveTo(w * 0.66, h * (0.55 - a)); g.quadraticCurveTo(w * (0.66 - l * 0.6), h * 0.5, w * (0.66 - l), h * 0.55); g.quadraticCurveTo(w * (0.66 - l * 0.6), h * 0.62, w * 0.66, h * (0.55 + a)); g.fill(); }
    cara(g, w * 0.7, h * 0.55, h * 0.82, id, 'furia');
  },
  farol(g, w, h) {
    fondo(g, w, h, '#3a2a6e', '#171032');
    for (let i = 4; i > 0; i--) disco(g, w * 0.5, h * 0.56, h * 0.14 * i, `rgba(255,214,90,${0.1 + (4 - i) * 0.05})`);
    g.strokeStyle = TINTA; g.lineWidth = h * 0.06; g.beginPath(); g.arc(w * 0.5, h * 0.3, h * 0.14, Math.PI, TAU); g.stroke();
    g.fillStyle = '#ffe45a'; g.beginPath(); g.roundRect(w * 0.5 - h * 0.18, h * 0.34, h * 0.36, h * 0.44, h * 0.1); g.fill(); g.stroke(); disco(g, w * 0.5, h * 0.56, h * 0.09, '#fff');
  },
  llave(g, w, h) {
    fondo(g, w, h, '#c98a3a', '#7a4a1f'); rayos(g, w, h, w * 0.62, h * 0.6);
    icono(g, 'mision_cofre', w * 0.62, h * 0.58, h * 0.82);
    g.save(); g.translate(w * 0.22, h * 0.4); g.rotate(0.7); g.lineCap = 'round';
    for (const [lw, c] of [[h * 0.17, TINTA], [h * 0.08, '#ffe45a']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(0, -h * 0.14, h * 0.13, 0, TAU); g.moveTo(0, 0); g.lineTo(0, h * 0.34); g.lineTo(h * 0.13, h * 0.34); g.moveTo(0, h * 0.2); g.lineTo(h * 0.11, h * 0.2); g.stroke(); }
    g.restore();
  },
  veta(g, w, h) { fondo(g, w, h, '#b06a3a', '#6a3420'); motas(g, w, h, '#00000030'); for (let i = 0; i < 5; i++) icono(g, 'gema', w * (0.14 + i * 0.18), h * (0.22 + i * 0.14), h * 0.32, { brillo: i === 2 }); },
  gigante(g, w, h, id) { fondo(g, w, h, '#a763e0', '#4c2486'); rayos(g, w, h, w / 2, h * 0.6); cara(g, w * 0.56, h * 0.66, h * 1.35, id); cara(g, w * 0.12, h * 0.8, h * 0.34, id, 'feliz'); },
  ariete(g, w, h, id) {
    fondo(g, w, h, '#d9577a', '#7c2450');
    cara(g, w * 0.38, h * 0.62, h * 0.82, id, 'furia');
    g.fillStyle = '#fff4d6'; g.strokeStyle = TINTA; g.lineWidth = h * 0.045; g.lineJoin = 'round';
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.38 + d * h * 0.1, h * 0.34); g.quadraticCurveTo(w * 0.38 + d * h * 0.46, h * 0.26, w * 0.38 + d * h * 0.4, h * 0.04); g.quadraticCurveTo(w * 0.38 + d * h * 0.24, h * 0.18, w * 0.38 + d * h * 0.02, h * 0.24); g.closePath(); g.stroke(); g.fill(); }
    roca(g, w * 0.82, h * 0.46, h * 0.24, 0.7);
  },
  alas(g, w, h, id) {
    fondo(g, w, h, '#8fdcff', '#4a7fd0');
    g.fillStyle = '#ffffffee'; g.strokeStyle = TINTA; g.lineWidth = h * 0.04;
    for (const d of [-1, 1]) for (const [a, l] of [[-0.55, 0.52], [-0.1, 0.46], [0.35, 0.36]]) { g.save(); g.translate(w * 0.5 + d * h * 0.2, h * 0.52); g.scale(d, 1); g.rotate(a); g.beginPath(); g.ellipse(h * l * 0.6, 0, h * l * 0.62, h * 0.11, 0, 0, TAU); g.stroke(); g.fill(); g.restore(); }
    cara(g, w * 0.5, h * 0.55, h * 0.76, id, 'feliz');
  },
  racha(g, w, h) {
    fondo(g, w, h, '#ff5fa2', '#8a2a86'); rayos(g, w, h, w / 2, h / 2);
    [[0.18, 0.72, 0.2], [0.4, 0.55, 0.27], [0.7, 0.44, 0.36]].forEach(([x, y, s]) => { estrella(g, w * x, h * y, h * s, '#ffe45a'); icono(g, 'gema', w * x, h * y, h * s); });
  },
  brote(g, w, h, id) {
    fondo(g, w, h, '#6fdc6a', '#1f8a5a'); cara(g, w * 0.5, h * 0.68, h * 0.78, id, 'feliz');
    g.strokeStyle = TINTA; g.lineWidth = h * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.5, h * 0.36); g.lineTo(w * 0.5, h * 0.18); g.stroke();
    g.fillStyle = '#b6ff6a'; g.lineWidth = h * 0.04; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + d * h * 0.18, h * 0.16, h * 0.18, h * 0.1, d * -0.4, 0, TAU); g.stroke(); g.fill(); }
  },
});
Object.assign(ESCENAS, {
  aguijon(g, w, h, id) {
    fondo(g, w, h, '#ffb03a', '#b8471f'); cara(g, w * 0.5, h * 0.34, h * 0.62, id, 'furia');
    g.fillStyle = '#fff4d6'; g.strokeStyle = TINTA; g.lineWidth = h * 0.04; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(w * 0.5 - h * 0.14, h * 0.58); g.lineTo(w * 0.5, h * 0.98); g.lineTo(w * 0.5 + h * 0.14, h * 0.58); g.closePath(); g.stroke(); g.fill();
    roca(g, w * 0.18, h * 0.76, h * 0.13, 1); roca(g, w * 0.82, h * 0.78, h * 0.11, 2);
  },
  surco(g, w, h, id) {
    fondo(g, w, h, '#c87a44', '#70361c');
    g.strokeStyle = '#2a1036'; g.lineCap = 'round'; g.lineWidth = h * 0.16;
    for (const x of [0.2, 0.8]) { g.beginPath(); g.moveTo(w * x, h * 0.06); g.lineTo(w * x, h * 0.9); g.stroke(); }
    cara(g, w * 0.5, h * 0.56, h * 0.66, id); gemas(g, w, h, [[0.2, 0.9, 0.24], [0.8, 0.9, 0.24]]);
  },
  flor(g, w, h, id) {
    fondo(g, w, h, '#e064b0', '#6d2f97');
    for (let i = 0; i < 6; i++) disco(g, w * 0.5 + Math.cos(i * TAU / 6) * h * 0.34, h * 0.5 + Math.sin(i * TAU / 6) * h * 0.34, h * 0.15, '#ffe45a');
    cara(g, w * 0.5, h * 0.52, h * 0.5, id, 'feliz');
  },
  sorbo(g, w, h, id) {
    fondo(g, w, h, '#ffd23a', '#c97a12'); motas(g, w, h, '#ffffff55');
    for (const [x, y, r] of [[0.76, 0.34, 0.18], [0.86, 0.66, 0.12], [0.68, 0.72, 0.09]]) disco(g, w * x, h * y, h * r, '#ff9d1f');
    cara(g, w * 0.36, h * 0.56, h * 0.9, id, 'feliz'); rayo(g, w * 0.76, h * 0.34, h * 0.018);
  },
});
const COMO = { boca: 'bocaza', motor: 'patas', cuerno: 'mordisco' };

/** Pinta en w×h la tarjeta t: {id, dibujo, nombre}. `quien` es el personaje puesto. */
export function ilustra(g, w, h, t, quien, datos) {
  const id = t.dibujo || t.id;
  if (datos.ALIADOS.some((a) => a.id === id)) {
    fondo(g, w, h, '#ff8ac0', '#c33d86'); motas(g, w, h, '#ffffff55');
    return aliado(g, w / 2, h * 0.56, Math.min(w, h * 1.3) * 0.74, 0.6, { id, ang: Math.PI / 2, estado: 'feliz' });
  }
  const e = ESCENAS[id] || ESCENAS[COMO[id]];
  if (e) return e(g, w, h, quien);
  fondo(g, w, h, '#b86ad6', '#6d2f97'); motas(g, w, h, '#ffffff44');
  cara(g, w * 0.36, h * 0.54, h * 0.92, quien, 'feliz'); icono(g, 'estrellaPremio', w * 0.76, h * 0.5, h * 0.55, { brillo: true });
}
