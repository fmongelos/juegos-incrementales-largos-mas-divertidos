// Los 8 personajes. Vista de juego (cenital, mirando a `ang`), retrato de frente y silueta bloqueada.
import { imagen, cabe } from './imagenes.js';
import { TAU, TINTA, mezcla, alfa, sombra, luz, pieza, destello, disco, linea, sombraSuave, halo, sprite, estampa, pCirculo, pElipse, pPoli, pBlando, simetrico, girado, estrella } from './materiales.js';

const PASOS = 32; // ángulos cacheados
const cuantiza = (a) => { const k = ((Math.round((a / TAU) * PASOS) % PASOS) + PASOS) % PASOS; return k; };
const sen = Math.sin, cos = Math.cos, abs = Math.abs;
const NADA = {};

export const PERSONAJES = {
  mordi: { nombre: 'Mordi', color: '#ff4fa8', claro: '#ffd0ea', fondo: '#7a1d72', linea: '#3d0640', furia: '#ffb23d' },
  bolo: { nombre: 'Bolo', color: '#2fa6e0', claro: '#bdf0ff', fondo: '#10497a', linea: '#08213f', furia: '#ff8a3d' },
  hilda: { nombre: 'Hilda', color: '#8d5ad6', claro: '#dcc3ff', fondo: '#3c2170', linea: '#21093f', furia: '#ff5d6c' },
  zumbo: { nombre: 'Zumbo', color: '#ffc928', claro: '#fff2a8', fondo: '#8a4a0c', linea: '#3a1a08', furia: '#ff7a2a' },
  perla: { nombre: 'Perla', color: '#c4f4ea', claro: '#ffffff', fondo: '#12707f', linea: '#0c3c52', furia: '#ffd1e0' },
  brasa: { nombre: 'Brasa', color: '#ff6a24', claro: '#ffd25a', fondo: '#7c1426', linea: '#3c0712', furia: '#ffdf3a' },
  tictac: { nombre: 'Tictac', color: '#e5a93a', claro: '#ffe9a6', fondo: '#155e63', linea: '#3b1e06', furia: '#ff6b4a' },
  nox: { nombre: 'Nox', color: '#6a5ae0', claro: '#c9bcff', fondo: '#1c1454', linea: '#130a38', furia: '#c34fe8' },
};
export const IDS_PERSONAJES = Object.keys(PERSONAJES);

// ---------- ojos y bocas ----------
/** Ojo vivo. (mx,my): hacia dónde mira, -1..1. cara: '', 'feliz', 'dolor', 'furia', 'cerrado' */
export function ojo(g, x, y, r, mx, my, cara, lado = 1, linea_ = TINTA, iris) {
  disco(g, x, y, r * 1.18, linea_);
  if (cara === 'dolor' || cara === 'feliz' || cara === 'cerrado') {
    disco(g, x, y, r, '#fff'); g.strokeStyle = linea_; g.lineWidth = Math.max(1.2, r * 0.34); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (cara === 'dolor') { g.moveTo(x - lado * r * 0.6, y - r * 0.5); g.lineTo(x + lado * r * 0.35, y); g.lineTo(x - lado * r * 0.6, y + r * 0.5); }
    else if (cara === 'feliz') g.arc(x, y + r * 0.28, r * 0.58, Math.PI * 1.1, Math.PI * 1.9);
    else g.arc(x, y - r * 0.3, r * 0.6, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke(); return;
  }
  disco(g, x, y, r, '#fff');
  const px = x + mx * r * 0.34, py = y + my * r * 0.34;
  if (iris) disco(g, px, py, r * 0.66, iris);
  disco(g, px, py, r * (cara === 'furia' ? 0.36 : 0.52), '#1f0530');
  disco(g, px - r * 0.2, py - r * 0.22, r * 0.21, '#fff');
  if (r > 5) disco(g, px + r * 0.2, py + r * 0.2, r * 0.09, '#fff');
  if (cara === 'furia') { // ceño
    g.fillStyle = linea_; g.beginPath(); g.moveTo(x - r * 1.3, y - r * (lado < 0 ? 1.45 : 0.55)); g.lineTo(x + r * 1.3, y - r * (lado < 0 ? 0.55 : 1.45)); g.lineTo(x + r * 1.1, y - r * 1.6); g.lineTo(x - r * 1.1, y - r * 1.6); g.fill();
  }
}
/** Cuña de boca hacia +x, con colmillos. m: apertura en radianes. */
function bocaCuna(g, r, m, lin, o = NADA) {
  const R = r * (o.radio || 1.02), x0 = r * (o.fondo ?? 0.02);
  g.fillStyle = '#4a0730'; g.beginPath(); g.moveTo(x0, 0); g.arc(0, 0, R, -m, m); g.closePath(); g.fill();
  g.fillStyle = '#ff5f7e'; g.beginPath(); g.ellipse(r * 0.45, 0, r * 0.22, r * 0.2 * Math.min(1, m * 1.6), 0, 0, TAU); g.fill();
  g.strokeStyle = lin; g.lineWidth = Math.max(1.2, r * 0.13); g.beginPath(); g.moveTo(Math.cos(-m) * R, Math.sin(-m) * R); g.lineTo(x0, 0); g.lineTo(Math.cos(m) * R, Math.sin(m) * R); g.stroke();
  const n = o.dientes ?? 2;
  g.fillStyle = o.diente || '#fff';
  for (let s = -1; s <= 1; s += 2) {
    g.save(); g.rotate(s * m);
    for (let i = 0; i < n; i++) {
      const a = R * (0.96 - i * (0.86 / Math.max(2, n + 0.4)) * 1.15), w = R * (n > 2 ? 0.2 : 0.3), h = r * (i ? 0.2 : 0.34);
      g.beginPath(); g.moveTo(a, 0); g.quadraticCurveTo(a - w * 0.4, -s * h, a - w * 0.55, -s * h); g.lineTo(a - w, 0); g.closePath(); g.fill();
    }
    g.restore();
  }
}
const apertura = (estado, t, base = 0.26, amp = 0.55) => {
  const k = abs(sen(t * 13));
  if (estado === 'muerde') return base + k * amp;
  if (estado === 'furia') return base + 0.2 + k * amp * 0.9;
  if (estado === 'habilidad') return 0.7 + k * 0.2;
  if (estado === 'dolor') return 0.5;
  if (estado === 'feliz') return base + 0.3;
  return base + abs(sen(t * 2.2)) * 0.1;
};
const caraDe = (estado, t) => (estado === 'dolor' ? 'dolor' : estado === 'feliz' ? 'feliz' : estado === 'furia' ? 'furia' : (t % 3.3) < 0.12 ? 'cerrado' : '');

// cuerpo cacheado: `formas(q, rot, c)` pinta con la luz fija en pantalla
function cuerpo(g, id, r, ang, clave, c, formas) {
  const k = cuantiza(ang), lado = Math.ceil(r * 4.2);
  const s = sprite(`pj|${id}|${r}|${k}|${clave}`, lado, lado, (q) => formas(q, (k / PASOS) * TAU, c));
  estampa(g, s, 0, 0);
}
const vol = (q, path, rot, color, lin, r, extra = NADA) => pieza(q, girado(path, rot), { color, contorno: lin, grosor: Math.max(1.2, r * 0.12), d: Math.max(1.5, r * 0.26), ...extra });
/** puntos (x,y) en unidades de r, del espacio local al rotado */
function local(q, rot, fn) { q.save(); q.rotate(rot); fn(); q.restore(); }
/** Cadena blanda (colas): contorno primero y relleno después, sin juntas. */
function cadena(g, pts, lin, col, brillo, gr) {
  for (let i = 0; i < pts.length; i += 3) disco(g, pts[i], pts[i + 1], pts[i + 2] + gr, lin);
  for (let i = pts.length - 3; i >= 0; i -= 3) disco(g, pts[i], pts[i + 1], pts[i + 2], col);
  if (brillo) for (let i = pts.length - 3; i >= 0; i -= 3) disco(g, pts[i] - pts[i + 2] * 0.3, pts[i + 1] - pts[i + 2] * 0.35, pts[i + 2] * 0.34, brillo);
}
const TMP = new Array(36).fill(0);

// ---------- vista de juego ----------
// Cada una recibe: g ya trasladado al centro; r, ang, t, estado, color de cuerpo, (mx,my) mirada, o
const JUEGO = {
  mordi(g, r, ang, t, e, col, P, mx, my, o) {
    const fx = cos(ang), fy = sen(ang);
    if (o.cola) for (let i = o.cola.length - 1; i >= 0; i--) { const k = r * (0.6 - i * 0.12); cadenaUno(g, o.cola[i].x, o.cola[i].y, k, P.linea, i % 2 ? '#ff86c6' : col, P.claro, r); }
    else {
      for (let i = 0; i < 3; i++) { const d = r * (1.05 + i * 0.52), w = sen(t * (4 + (o.vel || 0) * 6) - i * 1.1) * r * 0.16 * (i + 1); TMP[i * 3] = -fx * d - fy * (w + (o.giro || 0) * r * i * 0.3); TMP[i * 3 + 1] = -fy * d + fx * (w + (o.giro || 0) * r * i * 0.3); TMP[i * 3 + 2] = r * (0.56 - i * 0.12); }
      for (let i = 2; i >= 0; i--) cadenaUno(g, TMP[i * 3], TMP[i * 3 + 1], TMP[i * 3 + 2], P.linea, i % 2 ? '#ff86c6' : col, P.claro, r);
    }
    // antenas con farolillo
    for (let s = -1; s <= 1; s += 2) {
      const a = ang + Math.PI + s * (e === 'dolor' ? 1.25 : 0.74) + sen(t * (e === 'feliz' ? 14 : 6) + s) * 0.13;
      const ex = cos(a) * r * 1.8, ey = sen(a) * r * 1.8, cx = cos(a + s * 0.55) * r * 1.4, cy = sen(a + s * 0.55) * r * 1.4;
      for (let paso = 0; paso < 2; paso++) { g.strokeStyle = paso ? mezcla(col, '#ffffff', 0.15) : P.linea; g.lineWidth = r * (paso ? 0.12 : 0.28); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke(); }
      halo(g, ex, ey, r * (e === 'furia' || e === 'habilidad' ? 1 : 0.75), '#ffe45c');
      disco(g, ex, ey, r * 0.3, '#8a3a10'); disco(g, ex, ey, r * 0.23, '#ffe45c'); disco(g, ex - r * 0.07, ey - r * 0.08, r * 0.09, '#fff');
    }
    const grande = e === 'habilidad' ? 1.32 : 1;
    g.save(); g.scale(grande, grande);
    cuerpo(g, 'mordi', r, ang, col, col, (q, rot) => {
      vol(q, pCirculo(0, 0, r), rot, col, P.linea, r, { textura: (u) => local(u, rot, () => { for (const [x, y, k] of [[-0.62, -0.05, 0.17], [-0.42, 0.42, 0.1], [-0.4, -0.5, 0.12]]) disco(u, x * r, y * r, k * r, alfa(sombra(col, 0.28), 0.7)); }) });
      destello(q, -r * 0.44, -r * 0.5, r * 0.22, 0.85);
    });
    g.rotate(ang); bocaCuna(g, r, apertura(e, t, 0.28, 0.5), P.linea, { dientes: e === 'habilidad' || e === 'furia' ? 4 : 2 });
    g.restore();
    const px = -fy, py = fx, ab = apertura(e, t) > 0.55 ? 0.5 : 0.47;
    for (let s = -1; s <= 1; s += 2) ojo(g, (px * s * ab - fx * 0.06) * r * grande, (py * s * ab - fy * 0.06) * r * grande, r * 0.33, mx, my, caraDe(e, t), (px * s) < 0 ? -1 : 1, P.linea);
  },

  bolo(g, r, ang, t, e, col, P, mx, my, o) {
    const rueda = e === 'habilidad';
    if (!rueda) {
      g.save(); g.rotate(ang);
      const paso = t * (6 + (o.vel ?? (e === 'muerde' ? 1 : 0.3)) * 12);
      for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) {
        const x = (-0.75 + i * 0.6) * r, mov = sen(paso + i * 2.1 + (s > 0 ? Math.PI : 0)) * r * 0.2;
        const pts = [x, s * r * 0.6, x + (i - 1) * r * 0.25 + mov, s * r * 1.3, x + (i - 1) * r * 0.55 + mov, s * r * 1.48];
        linea(g, pts, P.linea, r * 0.34); linea(g, pts, '#3c5c8c', r * 0.14);
      }
      g.restore();
    }
    cuerpo(g, 'bolo', r, ang, col + rueda, col, (q, rot) => {
      if (rueda) {
        vol(q, pCirculo(0, 0, r * 1.15), rot, col, P.linea, r);
        local(q, rot, () => { q.strokeStyle = P.linea; q.lineWidth = r * 0.11; for (const k of [-0.6, 0, 0.6]) { q.beginPath(); q.ellipse(k * r, 0, r * 0.22, r * 1.1 * Math.sqrt(1 - k * k * 0.5), 0, -Math.PI / 2, Math.PI / 2); q.stroke(); } });
        destello(q, -r * 0.45, -r * 0.55, r * 0.28); return;
      }
      // cuerno ahorquillado, lo que más se reconoce
      const horq = pPoli([0.5, -0.3, 1.45, -0.26, 1.72, -0.82, 2.22, -0.8, 1.98, -0.3, 1.72, 0, 1.98, 0.3, 2.22, 0.8, 1.72, 0.82, 1.45, 0.26, 0.5, 0.3].map((v) => v * r));
      vol(q, horq, rot, '#ffd97a', P.linea, r * 0.8);
      // cabeza oscura
      vol(q, pElipse(r * 0.55, 0, r * 0.56, r * 0.72), rot, '#27497a', P.linea, r);
      // caparazón con dos élitros
      vol(q, pBlando(simetrico([0.55, 0.4, 0.3, 1.14, -0.55, 1.2, -1.15, 0.7, -1.32, 0.02]).map((v) => v * r)), rot, col, P.linea, r, {
        brillo: 0.7, textura: (u) => local(u, rot, () => {
          u.strokeStyle = P.linea; u.lineWidth = r * 0.12; u.beginPath(); u.moveTo(r * 0.5, 0); u.lineTo(-r * 1.35, 0); u.stroke();
          u.strokeStyle = 'rgba(160,240,255,.55)'; u.lineWidth = r * 0.1;
          for (let s = -1; s <= 1; s += 2) { u.beginPath(); u.moveTo(r * 0.1, s * r * 0.66); u.quadraticCurveTo(-r * 0.55, s * r * 0.86, -r * 0.95, s * r * 0.4); u.stroke(); }
          disco(u, -r * 0.45, -r * 0.45, r * 0.14, '#ffe0a0'); disco(u, -r * 0.45, r * 0.45, r * 0.14, '#ffe0a0');
        }),
      });
      destello(q, -r * 0.42, -r * 0.52, r * 0.24);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    if (rueda) { // estela de velocidad y rayas girando
      g.save(); g.rotate(ang);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * 0.14; g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { const u = (t * 3 + i * 0.37) % 1; g.beginPath(); g.moveTo(-r * (1.3 + u), i * r * 0.45); g.lineTo(-r * (2.1 + u), i * r * 0.45); g.stroke(); }
      g.restore();
    } else {
      g.save(); g.rotate(ang);
      const m = apertura(e, t, 0.1, 0.45);
      for (let k = -1; k <= 1; k += 2) { const pts = [r * 0.82, k * r * 0.56, r * 1.14, k * r * (0.5 + m * 0.5), r * 1.3, k * r * (0.3 + m * 0.4)]; linea(g, pts, P.linea, r * 0.24); linea(g, pts, '#fff0cf', r * 0.1); }
      g.restore();
    }
    const d = rueda ? 0.5 : 0.62;
    for (let s = -1; s <= 1; s += 2) ojo(g, (fx * d + px * s * 0.42) * r, (fy * d + py * s * 0.42) * r, r * 0.29, mx, my, rueda ? 'furia' : caraDe(e, t), px * s < 0 ? -1 : 1, P.linea);
  },

  hilda(g, r, ang, t, e, col, P, mx, my, o) {
    g.save(); g.rotate(ang);
    const paso = t * (5 + (o.vel ?? (e === 'muerde' ? 1 : 0.25)) * 11);
    if (e === 'habilidad') { // red
      g.strokeStyle = 'rgba(235,245,255,.85)'; g.lineWidth = Math.max(1, r * 0.07);
      const R = r * (2.3 + sen(t * 8) * 0.1);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * R, sen(a) * R); g.stroke(); }
      for (const k of [0.62, 0.86, 1]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * TAU, a0 = a - TAU / 16; if (!i) g.moveTo(R * k, 0); else g.quadraticCurveTo(cos(a0) * R * k * 0.82, sen(a0) * R * k * 0.82, cos(a) * R * k, sen(a) * R * k); } g.stroke(); }
    }
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) {
      const base = [0.45, 0.18, -0.12, -0.35][i] * r, mov = sen(paso + i * 1.7 + (s > 0 ? Math.PI : 0)) * r * 0.16;
      const rx = [1.2, 0.55, -0.35, -1.15][i] * r, fx2 = [1.85, 0.9, -0.8, -1.85][i] * r;
      const pts = [base, s * r * 0.35, rx + mov, s * r * [1.25, 1.55, 1.55, 1.2][i], fx2 + mov * 1.6, s * r * [1.55, 1.95, 1.95, 1.45][i]];
      linea(g, pts, P.linea, r * 0.3); linea(g, pts, i % 2 ? '#b98cf5' : '#a474ea', r * 0.14);
      disco(g, pts[2], pts[3], r * 0.11, '#e8d6ff');
    }
    g.restore();
    cuerpo(g, 'hilda', r, ang, col, col, (q, rot) => {
      vol(q, pElipse(-r * 0.9, 0, r * 0.92, r * 0.86), rot, col, P.linea, r, { textura: (u) => local(u, rot, () => {
        u.fillStyle = '#ffb52e'; u.fill(pPoli([-0.4, 0, -0.9, -0.34, -1.5, 0, -0.9, 0.34].map((v) => v * r)));
        u.strokeStyle = alfa(P.claro, 0.6); u.lineWidth = r * 0.08; for (const k of [0.62, 0.82]) { u.beginPath(); u.arc(-r * 0.9, 0, r * k, 2, 4.28); u.stroke(); }
      }) });
      vol(q, pElipse(r * 0.28, 0, r * 0.72, r * 0.78), rot, mezcla(col, '#ffffff', 0.08), P.linea, r);
      // casco minero
      vol(q, pElipse(-r * 0.05, 0, r * 0.52, r * 0.66), rot, '#ffa51f', '#4a1c06', r);
      local(q, rot, () => { q.strokeStyle = '#4a1c06'; q.lineWidth = r * 0.1; q.beginPath(); q.moveTo(-r * 0.55, 0); q.lineTo(r * 0.3, 0); q.stroke(); });
      vol(q, pElipse(r * 0.36, 0, r * 0.2, r * 0.27), rot, '#fff6b0', '#4a1c06', r * 0.6);
      destello(q, -r * 0.2, -r * 0.3, r * 0.16);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    halo(g, fx * r * 1.7, fy * r * 1.7, r * 1.5, '#fff0a0', 0.55);
    g.save(); g.rotate(ang);
    const m = apertura(e, t, 0.08, 0.35);
    for (let s = -1; s <= 1; s += 2) { const pts = [r * 0.9, s * r * 0.24, r * 1.14, s * r * (0.2 + m * 0.5), r * 1.3, s * r * m * 0.2]; linea(g, pts, P.linea, r * 0.24); linea(g, pts, '#fff', r * 0.09); }
    g.restore();
    for (let s = -1; s <= 1; s += 2) {
      ojo(g, (fx * 0.72 + px * s * 0.32) * r, (fy * 0.72 + py * s * 0.32) * r, r * 0.28, mx, my, caraDe(e, t), px * s < 0 ? -1 : 1, P.linea);
      disco(g, (fx * 0.62 + px * s * 0.68) * r, (fy * 0.62 + py * s * 0.68) * r, r * 0.1, '#fff');
    }
  },

  zumbo(g, r, ang, t, e, col, P, mx, my, o) {
    const hab = e === 'habilidad';
    if (hab) for (let i = 0; i < 6; i++) { // obreras
      const a = t * 4 + (i / 6) * TAU, d = r * (2.1 + sen(t * 7 + i) * 0.2), x = cos(a) * d, y = sen(a) * d;
      disco(g, x - 3, y - 2, r * 0.18, 'rgba(220,250,255,.8)'); disco(g, x + 3, y - 2, r * 0.18, 'rgba(220,250,255,.8)');
      disco(g, x, y, r * 0.3, P.linea); disco(g, x, y, r * 0.22, col); linea(g, [x, y - r * 0.2, x, y + r * 0.2], P.linea, r * 0.09);
    }
    g.save(); g.rotate(ang);
    const bat = sen(t * (hab || e === 'muerde' ? 46 : 30)) * 0.22;
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 2; k++) {
      g.save(); g.translate(-r * 0.05 - k * r * 0.3, s * r * 0.45); g.rotate(s * (1.75 + k * 0.62 + bat * (k ? 0.7 : 1)));
      g.beginPath(); g.ellipse(r * (k ? 0.68 : 0.92), 0, r * (k ? 0.68 : 0.95), r * (k ? 0.32 : 0.47), 0, 0, TAU);
      g.fillStyle = 'rgba(214,248,255,.72)'; g.fill(); g.lineWidth = Math.max(1, r * 0.09); g.strokeStyle = '#3f6b96'; g.stroke();
      g.strokeStyle = 'rgba(63,107,150,.55)'; g.lineWidth = Math.max(0.8, r * 0.05); g.beginPath(); g.moveTo(r * 0.1, 0); g.lineTo(r * (k ? 1.1 : 1.55), -r * 0.08); g.stroke();
      g.restore();
    }
    for (let s = -1; s <= 1; s += 2) { const w = sen(t * 8 + s) * 0.12; const pts = [r * 0.8, s * r * 0.3, r * 1.45, s * r * (0.42 + w), r * 1.62, s * r * (0.82 + w)]; linea(g, pts, P.linea, r * 0.16); disco(g, pts[4], pts[5], r * 0.19, P.linea); disco(g, pts[4] - r * 0.05, pts[5] - r * 0.05, r * 0.06, '#fff2a8'); }
    g.restore();
    cuerpo(g, 'zumbo', r, ang, col, col, (q, rot) => {
      vol(q, pPoli([-1.05, -0.24, -1.68, 0, -1.05, 0.24].map((v) => v * r)), rot, '#4a2a3a', P.linea, r * 0.6);
      vol(q, pElipse(-r * 0.12, 0, r * 1.14, r * 0.94), rot, col, P.linea, r, { textura: (u) => local(u, rot, () => {
        u.fillStyle = '#3a1c1e'; for (const x of [-0.98, -0.42]) { u.beginPath(); u.moveTo(x * r, -r); u.quadraticCurveTo((x - 0.24) * r, 0, x * r, r); u.lineTo((x + 0.3) * r, r); u.quadraticCurveTo((x + 0.04) * r, 0, (x + 0.3) * r, -r); u.fill(); }
      }) });
      // cuello peludo
      const pelo = new Path2D(); for (let i = -3; i <= 3; i++) pCirculo(r * (0.2 - abs(i) * 0.035), r * i * 0.24, r * 0.22, pelo);
      vol(q, pelo, rot, '#fff3d0', P.linea, r * 0.7);
      vol(q, pElipse(r * 0.6, 0, r * 0.5, r * 0.68), rot, mezcla(col, '#ffffff', 0.12), P.linea, r);
      destello(q, -r * 0.3, -r * 0.55, r * 0.2);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    g.save(); g.rotate(ang); g.translate(r * 0.6, 0); bocaCuna(g, r * 0.56, apertura(e, t, 0.12, 0.5), P.linea, { dientes: 1 }); g.restore();
    for (let s = -1; s <= 1; s += 2) ojo(g, (fx * 0.55 + px * s * 0.4) * r, (fy * 0.55 + py * s * 0.4) * r, r * 0.31, mx, my, caraDe(e, t), px * s < 0 ? -1 : 1, P.linea);
  },

  perla(g, r, ang, t, e, col, P, mx, my, o) {
    if (e === 'habilidad') for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; g.strokeStyle = `rgba(120,235,255,${(1 - u) * 0.9})`; g.lineWidth = r * 0.22 * (1 - u) + 1; g.beginPath(); g.arc(0, 0, r * (1.3 + u * 2), 0, TAU); g.stroke(); }
    g.save(); g.rotate(ang);
    const v = 5 + (o.vel ?? (e === 'muerde' ? 1 : 0.2)) * 9, giro = (o.giro || 0) * r;
    for (let i = 0; i < 10; i++) { TMP[i * 3] = -r * (0.4 + i * 0.17); TMP[i * 3 + 1] = sen(t * v - i * 0.6) * r * 0.035 * i + giro * i * i * 0.006; TMP[i * 3 + 2] = r * (0.56 - i * 0.046); }
    // aleta de la cola
    g.beginPath(); for (let i = 2; i < 10; i++) g[i > 2 ? 'lineTo' : 'moveTo'](TMP[i * 3], TMP[i * 3 + 1] - TMP[i * 3 + 2] - r * 0.24);
    g.lineTo(-r * 2.3, TMP[28]); for (let i = 9; i >= 2; i--) g.lineTo(TMP[i * 3], TMP[i * 3 + 1] + TMP[i * 3 + 2] + r * 0.24);
    g.closePath(); g.fillStyle = '#ff9a8c'; g.fill(); g.lineWidth = r * 0.11; g.strokeStyle = P.linea; g.stroke();
    for (let s = -1; s <= 1; s += 2) for (const [x, k] of [[0.15, 1], [-0.85, -1]]) { const mov = sen(t * v + x * 4 + s) * r * 0.14; const pts = [x * r, s * r * 0.45, x * r + mov, s * r * 0.98]; linea(g, pts, P.linea, r * 0.4); linea(g, pts, col, r * 0.2); disco(g, pts[2] + k * r * 0.06, pts[3], r * 0.2, P.linea); disco(g, pts[2] + k * r * 0.06, pts[3], r * 0.12, col); }
    cadena(g, TMP.slice(0, 30), P.linea, col, null, r * 0.11);
    // branquias plumosas
    const ab = e === 'feliz' || e === 'habilidad' ? 0.2 : e === 'dolor' ? -0.3 : 0;
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) {
      const a = s * (1.35 + i * 0.48 - ab) + sen(t * 4 + i) * 0.09 * s, L = r * [1.62, 1.75, 1.6][i];
      const bx = r * 0.15, by = s * r * 0.4, ex = bx + cos(a) * L, ey = by + sen(a) * L, cx = bx + cos(a - s * 0.45) * L * 0.6, cy = by + sen(a - s * 0.45) * L * 0.6;
      g.lineCap = 'round';
      for (let paso = 0; paso < 2; paso++) { g.strokeStyle = paso ? '#ff6f73' : P.linea; g.lineWidth = r * (paso ? 0.24 : 0.44); g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke(); }
      for (const u of [0.55, 0.78, 1]) { const qx = (1 - u) * (1 - u) * bx + 2 * u * (1 - u) * cx + u * u * ex, qy = (1 - u) * (1 - u) * by + 2 * u * (1 - u) * cy + u * u * ey; disco(g, qx, qy, r * 0.15, '#ffb0a6'); }
    }
    g.restore();
    cuerpo(g, 'perla', r, ang, col, col, (q, rot) => {
      vol(q, pElipse(r * 0.22, 0, r * 0.86, r * 1.02), rot, col, P.linea, r, { sombra: '#7fc4d6' });
      local(q, rot, () => { for (const [x, y] of [[-0.3, -0.2], [-0.4, 0.15], [-0.18, 0.42]]) disco(q, x * r, y * r, r * 0.08, '#ff9fae'); });
      destello(q, -r * 0.2, -r * 0.55, r * 0.2, 1);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    g.save(); g.rotate(ang); g.translate(r * 0.22, 0); bocaCuna(g, r * 0.86, apertura(e, t, 0.17, 0.5), P.linea, { dientes: 1 }); g.restore();
    for (let s = -1; s <= 1; s += 2) {
      ojo(g, (fx * 0.36 + px * s * 0.58) * r, (fy * 0.36 + py * s * 0.58) * r, r * 0.27, mx, my, caraDe(e, t), px * s < 0 ? -1 : 1, P.linea);
      disco(g, (fx * 0.02 + px * s * 0.74) * r, (fy * 0.02 + py * s * 0.74) * r, r * 0.13, 'rgba(255,120,140,.6)');
    }
  },

  brasa(g, r, ang, t, e, col, P, mx, my, o) {
    const hab = e === 'habilidad', fur = e === 'furia';
    g.save(); g.rotate(ang);
    const v = 5 + (o.vel ?? (e === 'muerde' ? 1 : 0.25)) * 9, giro = (o.giro || 0) * r;
    for (let i = 0; i < 12; i++) { TMP[i * 3] = -r * (0.3 + i * 0.19); TMP[i * 3 + 1] = sen(t * v - i * 0.55) * r * 0.05 * i + giro * i * i * 0.005; TMP[i * 3 + 2] = r * (0.54 - i * 0.038); }
    if (hab) for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i / 6) % 1; llama(g, -r * (2 + u * 2.4), sen(i * 2.3) * r * 0.5, r * (0.8 - u * 0.5), t + i, Math.PI); }
    for (let s = -1; s <= 1; s += 2) for (const [x, k] of [[0.1, 1], [-1.05, -1]]) {
      const mov = sen(t * v + x * 3 + (s > 0 ? Math.PI : 0)) * r * 0.2;
      const px2 = x * r + k * r * 0.25 + mov, py2 = s * r * 1.12, pts = [x * r, s * r * 0.35, x * r - k * r * 0.1, s * r * 0.85, px2, py2];
      linea(g, pts, P.linea, r * 0.46); linea(g, pts, col, r * 0.26);
      for (let d = -1; d <= 1; d++) { disco(g, px2 + k * r * 0.15 + d * r * 0.12, py2 + s * r * (0.14 - abs(d) * 0.07), r * 0.13, P.linea); disco(g, px2 + k * r * 0.15 + d * r * 0.12, py2 + s * r * (0.14 - abs(d) * 0.07), r * 0.07, '#ffd25a'); }
    }
    llama(g, TMP[33], TMP[34], r * (fur || hab ? 1.05 : 0.72), t, Math.PI);
    cadena(g, TMP.slice(0, 36), P.linea, col, null, r * 0.11);
    for (let i = 1; i < 11; i += 2) disco(g, TMP[i * 3], TMP[i * 3 + 1], TMP[i * 3 + 2] * 0.42, '#ffd25a');
    g.restore();
    cuerpo(g, 'brasa', r, ang, col, col, (q, rot) => {
      vol(q, pBlando(simetrico([1.34, 0, 1.18, 0.56, 0.5, 0.92, -0.2, 0.8, -0.55, 0.2]).map((v2) => v2 * r)), rot, col, P.linea, r, { textura: (u) => local(u, rot, () => {
        for (const [x, y, k] of [[-0.05, 0, 0.24], [-0.3, -0.48, 0.15], [-0.3, 0.48, 0.15]]) { disco(u, x * r, y * r, k * r, '#ffd25a'); }
        disco(u, r * 1.1, -r * 0.18, r * 0.07, P.linea); disco(u, r * 1.1, r * 0.18, r * 0.07, P.linea);
      }) });
      destello(q, -r * 0.05, -r * 0.55, r * 0.2);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    g.save(); g.rotate(ang); g.translate(r * 0.5, 0); bocaCuna(g, r * 0.86, apertura(e, t, 0.08, 0.45), P.linea, { dientes: 3 }); g.restore();
    for (let s = -1; s <= 1; s += 2) ojo(g, (fx * 0.38 + px * s * 0.56) * r, (fy * 0.38 + py * s * 0.56) * r, r * 0.3, mx, my, caraDe(e, t), px * s < 0 ? -1 : 1, P.linea, '#ffd83a');
  },

  tictac(g, r, ang, t, e, col, P, mx, my, o) {
    const hab = e === 'habilidad', fx = cos(ang), fy = sen(ang);
    if (hab) {
      for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.16; disco(g, -fx * r * i * 0.9, -fy * r * i * 0.9, r, '#59f3ff'); g.globalAlpha = 1; }
      g.strokeStyle = 'rgba(120,245,255,.9)'; g.lineWidth = r * 0.14; g.beginPath(); g.arc(0, 0, r * 2, -t * 5, -t * 5 + 4.6); g.stroke();
      const a = -t * 5 + 4.6; g.fillStyle = '#8ffaff'; g.beginPath(); g.moveTo(cos(a) * r * 1.65, sen(a) * r * 1.65); g.lineTo(cos(a) * r * 2.35, sen(a) * r * 2.35); g.lineTo(cos(a + 0.35) * r * 2, sen(a + 0.35) * r * 2); g.fill();
    }
    g.save(); g.rotate(ang);
    // llave de cuerda
    g.save(); g.translate(-r * 1.25, 0); const giro = sen(t * (e === 'muerde' ? 14 : 4));
    linea(g, [r * 0.4, 0, -r * 0.25, 0], P.linea, r * 0.32); linea(g, [r * 0.4, 0, -r * 0.25, 0], '#dfe6ff', r * 0.13);
    for (let s = -1; s <= 1; s += 2) { g.beginPath(); g.ellipse(-r * 0.42, s * r * 0.4 * (0.35 + abs(giro) * 0.65), r * 0.3, r * 0.3 * (0.4 + abs(giro) * 0.6), 0, 0, TAU); g.lineWidth = r * 0.34; g.strokeStyle = P.linea; g.stroke(); g.lineWidth = r * 0.15; g.strokeStyle = '#ffd35a'; g.stroke(); }
    g.restore();
    // orugas
    const rod = (t * (e === 'muerde' ? 5 : 1.5)) % 1;
    for (let s = -1; s <= 1; s += 2) {
      g.beginPath(); g.roundRect(-r * 1.02, s * r * 0.98 - r * 0.3, r * 1.98, r * 0.6, r * 0.28); g.fillStyle = '#39415f'; g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = P.linea; g.stroke();
      for (let i = 0; i < 5; i++) { const x = -r * 0.92 + ((i + rod) / 5) * r * 1.75; linea(g, [x, s * r * 0.82, x, s * r * 1.14], '#a9b4d8', r * 0.1); }
    }
    g.restore();
    cuerpo(g, 'tictac', r, ang, col, col, (q, rot) => {
      const caja = new Path2D(); caja.roundRect(-r, -r * 0.92, r * 2.02, r * 1.84, r * 0.46);
      vol(q, caja, rot, col, P.linea, r, { brillo: 0.75 });
      local(q, rot, () => { for (const [x, y] of [[-0.72, -0.64], [-0.72, 0.64], [0.68, -0.66], [0.68, 0.66]]) { disco(q, x * r, y * r, r * 0.12, P.linea); disco(q, x * r - 0.5, y * r - 0.5, r * 0.07, '#fff0b8'); } });
      vol(q, pCirculo(r * 0.12, 0, r * 0.64), rot, '#157a82', P.linea, r * 0.8);
      destello(q, -r * 0.45, -r * 0.55, r * 0.2);
    });
    // mandíbula
    g.save(); g.rotate(ang);
    const m = apertura(e, t, 0.05, 0.4) * r * 0.62;
    for (let s = -1; s <= 1; s += 2) {
      g.beginPath(); g.moveTo(r * 0.85, s * r * 0.72); g.lineTo(r * 1.45, s * (r * 0.62 + m * 0.3)); g.lineTo(r * 1.5, s * m * 0.35);
      for (let i = 0; i < 2; i++) { g.lineTo(r * 1.25, s * (m * 0.35 + r * (0.06 + i * 0.22))); g.lineTo(r * 1.46, s * (m * 0.35 + r * (0.18 + i * 0.22))); }
      g.lineTo(r * 1.1, s * r * 0.45); g.lineTo(r * 0.85, s * r * 0.45); g.closePath();
      g.fillStyle = '#e6ecff'; g.lineWidth = r * 0.2; g.strokeStyle = P.linea; g.lineJoin = 'round'; g.stroke(); g.fill();
    }
    g.restore();
    // lente única: es su ojo
    const ex = fx * r * 0.14, ey = fy * r * 0.14, c = caraDe(e, t);
    disco(g, ex, ey, r * 0.48, '#062b3a');
    if (c === 'dolor') { linea(g, [ex - r * 0.25, ey - r * 0.25, ex + r * 0.25, ey + r * 0.25], '#ff6b7a', r * 0.14); linea(g, [ex + r * 0.25, ey - r * 0.25, ex - r * 0.25, ey + r * 0.25], '#ff6b7a', r * 0.14); }
    else if (c === 'feliz') { g.strokeStyle = '#8ffaff'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(ex, ey + r * 0.14, r * 0.27, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (c !== 'cerrado') {
      const x = ex + mx * r * 0.16, y = ey + my * r * 0.16, luzc = c === 'furia' ? '#ff6b4a' : '#59f3ff';
      halo(g, x, y, r * 0.7, luzc, 0.8); disco(g, x, y, r * 0.26, luzc); disco(g, x, y, r * 0.12, '#062b3a'); disco(g, x - r * 0.09, y - r * 0.1, r * 0.09, '#fff');
    } else linea(g, [ex - r * 0.28, ey, ex + r * 0.28, ey], '#59f3ff', r * 0.12);
  },

  nox(g, r, ang, t, e, col, P, mx, my, o) {
    const hab = e === 'habilidad';
    if (hab) { halo(g, 0, 0, r * 3.6, '#12002e', 1); g.strokeStyle = '#d6c8ff'; g.lineWidth = r * 0.1; g.setLineDash([r * 0.5, r * 0.45]); g.lineDashOffset = -t * r * 6; g.beginPath(); g.arc(0, 0, r * 2.35, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.72; }
    g.save(); g.rotate(ang);
    const bat = 1 - abs(sen(t * (e === 'muerde' ? 12 : 5))) * 0.2;
    for (let s = -1; s <= 1; s += 2) {
      g.save(); g.scale(1, s * bat);
      for (const [pts, c1] of [[[-0.15, 0.3, -1.5, 0.5, -1.95, 1.45, -1.55, 2.1, -0.35, 1.05], '#4a3bb5'], [[0.45, 0.35, 1.35, 1.8, 0.45, 2.3, -0.9, 2.15, -0.45, 0.6], col]]) {
        g.beginPath(); g.moveTo(pts[0] * r, pts[1] * r); g.quadraticCurveTo(pts[2] * r, pts[3] * r, pts[4] * r, pts[5] * r); g.quadraticCurveTo(pts[6] * r, pts[7] * r, pts[8] * r, pts[9] * r); g.closePath();
        g.fillStyle = c1; g.fill(); g.lineWidth = r * 0.13; g.strokeStyle = P.linea; g.lineJoin = 'round'; g.stroke();
      }
      // lunas de las alas
      disco(g, r * 0.2, r * 1.42, r * 0.36, P.linea); disco(g, r * 0.2, r * 1.42, r * 0.27, '#ffe98a'); disco(g, r * 0.3, r * 1.36, r * 0.21, col);
      disco(g, -r * 1.12, r * 1.12, r * 0.17, '#9ff4ff'); disco(g, -r * 0.45, r * 1.82, r * 0.09, '#fff');
      g.restore();
    }
    for (let s = -1; s <= 1; s += 2) { // antenas plumosas
      const pts = [r * 0.7, s * r * 0.25, r * 1.45, s * r * 0.5, r * 1.85, s * r * (0.95 + sen(t * 3) * 0.08)];
      linea(g, pts, P.linea, r * 0.15); for (const [x, y] of [[1.2, 0.42], [1.5, 0.55], [1.72, 0.75]]) linea(g, [x * r, s * y * r, (x - 0.12) * r, s * (y + 0.32) * r], '#c9bcff', r * 0.11);
    }
    g.restore();
    cuerpo(g, 'nox', r, ang, col, col, (q, rot) => {
      vol(q, pElipse(-r * 0.65, 0, r * 0.68, r * 0.46), rot, '#3b2f96', P.linea, r, { textura: (u) => local(u, rot, () => { u.strokeStyle = '#c9bcff'; u.lineWidth = r * 0.09; for (const x of [-0.95, -0.65]) { u.beginPath(); u.moveTo(x * r, -r * 0.6); u.quadraticCurveTo((x - 0.15) * r, 0, x * r, r * 0.6); u.stroke(); } }) });
      const collar = new Path2D(); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; pCirculo(r * (0.05 + cos(a) * 0.36), r * sen(a) * 0.5, r * 0.22, collar); }
      vol(q, collar, rot, '#e8e0ff', P.linea, r * 0.7);
      vol(q, pElipse(r * 0.45, 0, r * 0.62, r * 0.68), rot, col, P.linea, r);
      destello(q, r * 0.2, -r * 0.35, r * 0.14);
    });
    const fx = cos(ang), fy = sen(ang), px = -fy, py = fx;
    g.save(); g.rotate(ang); g.translate(r * 0.45, 0); bocaCuna(g, r * 0.62, apertura(e, t, 0.07, 0.45), P.linea, { dientes: 1 }); g.restore();
    for (let s = -1; s <= 1; s += 2) { const x = (fx * 0.56 + px * s * 0.38) * r, y = (fy * 0.56 + py * s * 0.38) * r; halo(g, x, y, r * 0.6, '#ffe98a', 0.6); ojo(g, x, y, r * 0.32, mx, my, caraDe(e, t), px * s < 0 ? -1 : 1, P.linea, '#ffc83a'); }
    g.globalAlpha = 1;
  },
};

function cadenaUno(g, x, y, k, lin, col, brillo, r) { disco(g, x, y, k + Math.max(1.2, r * 0.12), lin); disco(g, x, y, k, col); disco(g, x - k * 0.28, y - k * 0.3, k * 0.3, brillo); }
export function llama(g, x, y, r, t, ang = -Math.PI / 2) {
  g.save(); g.translate(x, y); g.rotate(ang);
  halo(g, r * 0.3, 0, r * 2.2, '#ff8a1e', 0.7);
  for (const [k, c] of [[1.12, '#8a1420'], [0.95, '#ff5a1c'], [0.68, '#ffb31f'], [0.38, '#fff3a0']]) {
    const L = r * k * (1.5 + sen(t * 17 + k * 9) * 0.25), w = r * k * 0.62;
    g.fillStyle = c; g.beginPath(); g.moveTo(-w * 0.5, 0); g.bezierCurveTo(-w * 0.5, -w * 1.3, w, -w, L, sen(t * 11 + k * 5) * w * 0.5); g.bezierCurveTo(w, w, -w * 0.5, w * 1.3, -w * 0.5, 0); g.fill();
  }
  g.restore();
}

/**
 * Personaje en juego. x,y centro; tam = diámetro del cuerpo (las patas y alas sobresalen hasta ~2x).
 * o: {id:'mordi', ang:rad, estado:'reposo'|'muerde'|'furia'|'dolor'|'feliz'|'habilidad',
 *     mira:{x,y} (punto en pantalla) | rad, vel:0..1, giro:-1..1, cola:[{x,y}] relativos al centro (solo Mordi), sombra:false}
 */
export function personaje(g, x, y, tam, t, o = NADA) {
  const id = o.id || 'mordi', P = PERSONAJES[id] || PERSONAJES.mordi, r = Math.max(4, Math.round(tam / 2));
  const ang = o.ang || 0, e = o.estado || 'reposo';
  let mx = cos(ang), my = sen(ang);
  if (typeof o.mira === 'number') { mx = cos(o.mira); my = sen(o.mira); }
  else if (o.mira) { const dx = o.mira.x - x, dy = o.mira.y - y, d = Math.hypot(dx, dy) || 1; mx = dx / d; my = dy / d; }
  const col = e === 'furia' ? (((t * 11) | 0) % 2 ? P.furia : mezcla(P.color, P.furia, 0.55)) : e === 'dolor' && ((t * 14) | 0) % 2 ? mezcla(P.color, '#ffffff', 0.6) : P.color;
  g.save(); g.translate(x, y);
  if (o.sombra !== false) sombraSuave(g, r * 0.22, r * 0.34, r * 1.45, r * 1.3, 0.35);
  if (e === 'furia') halo(g, 0, 0, r * 3, '#ffd23a', 0.7);
  if (e === 'dolor') g.translate(sen(t * 60) * r * 0.1, 0);
  if (e === 'feliz') { const b = 1 + sen(t * 12) * 0.05; g.scale(b, 2 - b); }
  (JUEGO[id] || JUEGO.mordi)(g, r, ang, t, e, col, P, mx, my, o);
  g.restore();
}

// ---------- retratos de frente ----------
// Coordenadas en unidades: caja de 100x100 centrada; se pintan en directo (menús) o cacheados (silueta).
const vf = (g, path, color, lin, d = 7, extra = NADA) => pieza(g, path, { color, contorno: lin, grosor: 2.6, d, ...extra });
const el = (x, y, rx, ry, a) => pElipse(x, y, rx, ry, a);
function ojosFrente(g, t, e, mx, my, lin, x, y, r, iris) { const c = caraDe(e, t); for (let s = -1; s <= 1; s += 2) ojo(g, s * x, y, r, mx, my, c, s, lin, iris); }
function sonrisa(g, x, y, w, h, lin, e, t, dientes = 2) {
  const a = h * (e === 'muerde' || e === 'furia' ? 0.6 + abs(sen(t * 12)) * 0.6 : e === 'feliz' ? 1.15 : e === 'dolor' ? 0.7 : 1);
  const p = new Path2D(); p.moveTo(x - w, y); p.quadraticCurveTo(x, y + a * 0.35, x + w, y); p.bezierCurveTo(x + w * 0.8, y + a * 1.5, x - w * 0.8, y + a * 1.5, x - w, y); p.closePath();
  g.strokeStyle = lin; g.lineWidth = 4.4; g.stroke(p); g.fillStyle = '#4a0730'; g.fill(p);
  g.save(); g.clip(p); disco(g, x, y + a * 1.2, w * 0.55, '#ff5f7e'); g.fillStyle = '#fff';
  for (let i = 0; i < dientes; i++) { const cx = x + (dientes === 1 ? 0 : (i / (dientes - 1) - 0.5) * w * 1.25); g.beginPath(); g.moveTo(cx - w * 0.19, y - 2); g.lineTo(cx, y + a * 0.62); g.lineTo(cx + w * 0.19, y - 2); g.fill(); }
  g.restore();
}
const mejillas = (g, x, y, r, c = 'rgba(255,90,150,.5)') => { for (let s = -1; s <= 1; s += 2) { g.fillStyle = c; g.beginPath(); g.ellipse(s * x, y, r, r * 0.62, 0, 0, TAU); g.fill(); } };

const RETRATO = {
  mordi(g, t, e, mx, my, col, P) {
    for (let s = -1; s <= 1; s += 2) {
      const w = sen(t * 2 + s) * 3, pts = [s * 14, -20, s * 24, -48, s * 37 + w, -34];
      for (let k = 0; k < 2; k++) { g.strokeStyle = k ? col : P.linea; g.lineWidth = k ? 3.6 : 8.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); }
      halo(g, pts[4], pts[5], 20, '#ffe45c'); vf(g, pCirculo(pts[4], pts[5], 6.5), '#ffe45c', '#8a3a10', 2.5); destello(g, pts[4] - 2, pts[5] - 2, 2);
    }
    for (const [x, y, k] of [[35, 28, 9], [43, 19, 6]]) vf(g, pCirculo(x, y + sen(t * 3 + x) * 2, k), col, P.linea, 3);
    for (let s = -1; s <= 1; s += 2) vf(g, el(s * 17, 37, 10, 6.5, s * 0.25), sombra(col, 0.15), P.linea, 3);
    vf(g, el(0, 4, 36, 34), col, P.linea, 10, { textura: (q) => { q.fillStyle = alfa('#ffd0ea', 0.55); q.fill(el(0, 34, 24, 17)); for (const [x, y, k] of [[20, -20, 4], [28, -10, 2.6], [11, -26, 2.4]]) disco(q, x, y, k, alfa(sombra(col, 0.3), 0.75)); } });
    destello(g, -19, -18, 8);
    ojosFrente(g, t, e, mx, my, P.linea, 14, -7, 11.5);
    mejillas(g, 27, 7, 6);
    sonrisa(g, 0, 8, 22, 15, P.linea, e, t, 3);
  },
  bolo(g, t, e, mx, my, col, P) {
    // cuerno
    vf(g, pPoli([-6, -14, -7, -30, -22, -38, -22, -49, -8, -45, 0, -37, 8, -45, 22, -49, 22, -38, 7, -30, 6, -14]), '#ffe0a0', P.linea, 4);
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) { const pts = [s * 25, 6 + i * 12, s * (43 - i * 2), 6 + i * 14, s * (45 - i * 4), 16 + i * 13]; linea(g, pts, P.linea, 8); linea(g, pts, '#3c5c8c', 3); }
    vf(g, el(0, 8, 36, 34), col, P.linea, 10, { brillo: 0.7, textura: (q) => { linea(q, [0, -28, 0, -6], P.linea, 3); for (let s = -1; s <= 1; s += 2) disco(q, s * 27, -2, 4, '#ffe0a0'); } });
    destello(g, -23, -14, 7);
    vf(g, el(0, 14, 27, 24), '#2c5388', P.linea, 7);
    ojosFrente(g, t, e, mx, my, P.linea, 12, 6, 10);
    for (let s = -1; s <= 1; s += 2) { linea(g, [s * 4, -6, s * 22, -10 + (e === 'furia' ? -5 : 0)], P.linea, 4.5); const pts = [s * 14, 28, s * 17, 40, s * 6, 42]; linea(g, pts, P.linea, 8); linea(g, pts, '#fff0cf', 3.6); }
    sonrisa(g, 0, 24, 11, 8, P.linea, e, t, 2);
  },
  hilda(g, t, e, mx, my, col, P) {
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) {
      const w = sen(t * 2.5 + i + s) * 2, pts = [s * 14, 14, s * [34, 43, 45, 34][i], [-34, -14, 10, 32][i] + w, s * [46, 49, 48, 40][i], [-14, 12, 34, 46][i]];
      linea(g, pts, P.linea, 8); linea(g, pts, '#a474ea', 3.4); disco(g, pts[2], pts[3], 3, '#e8d6ff');
    }
    vf(g, el(0, -10, 30, 27), sombra(col, 0.18), P.linea, 8);
    vf(g, el(0, 13, 30, 27), col, P.linea, 9);
    ojosFrente(g, t, e, mx, my, P.linea, 11.5, 12, 10.5);
    for (let s = -1; s <= 1; s += 2) { disco(g, s * 24, 6, 3.6, P.linea); disco(g, s * 24, 6, 2.4, '#fff'); }
    mejillas(g, 20, 25, 5);
    sonrisa(g, 0, 25, 10, 8, P.linea, e, t, 2);
    // casco con farol
    const casco = new Path2D(); casco.moveTo(-31, -2); casco.bezierCurveTo(-33, -44, 33, -44, 31, -2); casco.quadraticCurveTo(0, -12, -31, -2); casco.closePath();
    vf(g, casco, '#ffa51f', '#4a1c06', 7); vf(g, pBlando([-37, -3, 0, -17, 37, -3, 0, -8]), '#ffc247', '#4a1c06', 3);
    halo(g, 0, -22, 30, '#fff0a0', 0.9); vf(g, pCirculo(0, -22, 9), '#fff6b0', '#4a1c06', 3); destello(g, -3, -25, 3.5);
  },
  zumbo(g, t, e, mx, my, col, P) {
    const bat = sen(t * 18) * 0.12;
    for (let s = -1; s <= 1; s += 2) {
      for (const [x, y, rx, ry, a] of [[29, -17, 23, 13, -0.6], [33, 6, 16, 9, 0.1]]) { g.save(); g.translate(s * x, y); g.rotate(s * (a + bat)); g.fillStyle = 'rgba(214,248,255,.82)'; g.strokeStyle = '#3f6b96'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
      const pts = [s * 9, -26, s * 13, -44, s * 25, -44]; linea(g, pts, P.linea, 4); disco(g, pts[4], pts[5], 5.5, P.linea); destello(g, pts[4] - 1, pts[5] - 2, 1.8);
      for (let i = 0; i < 2; i++) { linea(g, [s * 13, 28 + i * 2, s * (19 + i * 6), 42 - i * 3], P.linea, 7); }
    }
    vf(g, pPoli([-7, 36, 0, 49, 7, 36]), '#4a2a3a', P.linea, 2);
    vf(g, el(0, 14, 29, 27), col, P.linea, 8, { textura: (q) => { q.fillStyle = '#3a1c1e'; q.fill(pBlando([-34, 18, 0, 27, 34, 18, 34, 27, 0, 36, -34, 27])); q.fill(pBlando([-30, 37, 0, 43, 30, 37, 0, 52])); } });
    const pelo = new Path2D(); for (let i = -4; i <= 4; i++) pCirculo(i * 5.8, 17 - i * i * 0.55, 6.6, pelo);
    vf(g, pelo, '#fff3d0', P.linea, 4);
    vf(g, el(0, -7, 28, 25), col, P.linea, 8);
    destello(g, -15, -20, 6);
    ojosFrente(g, t, e, mx, my, P.linea, 11.5, -10, 10);
    mejillas(g, 20, 2, 5);
    sonrisa(g, 0, 2, 9, 8, P.linea, e, t, 2);
  },
  perla(g, t, e, mx, my, col, P) {
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) {
      const a = -0.85 + i * 0.55 + sen(t * 2.4 + i) * 0.06, bx = s * 25, by = -2 + i * 3, ex = s * (25 + cos(a) * 24), ey = by + sen(a) * 27;
      for (let k = 0; k < 2; k++) { g.strokeStyle = k ? '#ff6f73' : P.linea; g.lineWidth = k ? 6 : 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(s * 40, by + sen(a) * 8 - 6, ex, ey); g.stroke(); }
      disco(g, ex, ey, 3.6, '#ffc4bc'); disco(g, ex - s * 6, ey + 1, 2.6, '#ffc4bc');
    }
    vf(g, pBlando([14, 30, 44, 20, 49, 34, 34, 46, 12, 42]), '#ff9a8c', P.linea, 4);
    vf(g, el(0, 26, 22, 18), col, P.linea, 6, { sombra: '#7fc4d6' });
    for (let s = -1; s <= 1; s += 2) vf(g, el(s * 15, 40, 8, 5.5), col, P.linea, 2);
    vf(g, el(0, 0, 35, 27), col, P.linea, 8, { sombra: '#7fc4d6', textura: (q) => { for (const [x, y] of [[-5, -18], [3, -21], [9, -16]]) disco(q, x, y, 2.4, '#ff9fae'); } });
    destello(g, -20, -13, 7, 1);
    ojosFrente(g, t, e, mx, my, P.linea, 19, -3, 8.6);
    mejillas(g, 24, 10, 6.5, 'rgba(255,100,130,.55)');
    sonrisa(g, 0, 7, 14, 9, P.linea, e, t, 1);
  },
  brasa(g, t, e, mx, my, col, P) {
    llama(g, 30, 10, 14, t, -Math.PI / 2 + 0.15);
    const cola = [12, 30, 13, 24, 34, 11, 34, 30, 8, 37, 22, 6, 34, 15, 4.5];
    cadena(g, cola, P.linea, col, null, 2.6);
    for (let s = -1; s <= 1; s += 2) { vf(g, el(s * 17, 40, 11, 7, s * 0.3), col, P.linea, 3); for (let d = -1; d <= 1; d++) disco(g, s * 19 + d * 5, 45, 2.6, '#ffd25a'); }
    vf(g, el(0, 24, 22, 21), col, P.linea, 6, { textura: (q) => { q.fillStyle = '#ffd25a'; q.fill(el(0, 33, 13, 16)); } });
    for (let s = -1; s <= 1; s += 2) vf(g, el(s * 17, -17, 13, 13), col, P.linea, 4);
    vf(g, pBlando([-38, 2, -26, -18, 0, -21, 26, -18, 38, 2, 24, 20, 0, 23, -24, 20]), col, P.linea, 8, { textura: (q) => { for (const [x, y, k] of [[0, -15, 5], [-28, 2, 3.5], [28, 2, 3.5]]) disco(q, x, y, k, '#ffd25a'); disco(q, -5, -2, 1.8, P.linea); disco(q, 5, -2, 1.8, P.linea); } });
    destello(g, -26, -9, 5.5);
    ojosFrente(g, t, e, mx, my, P.linea, 17, -16, 9.5, '#ffd83a');
    sonrisa(g, 0, 4, 24, 11, P.linea, e, t, 4);
  },
  tictac(g, t, e, mx, my, col, P) {
    linea(g, [0, -26, 0, -40], P.linea, 6); linea(g, [0, -26, 0, -40], '#dfe6ff', 2);
    const on = e === 'habilidad' || (t % 1.4) < 0.9; if (on) halo(g, 0, -42, 16, '#59f3ff'); vf(g, pCirculo(0, -42, 5.5), on ? '#8ffaff' : '#2a7c8a', P.linea, 2);
    const gi = abs(sen(t * 3)) * 0.6 + 0.4;
    linea(g, [28, 4, 42, 4], P.linea, 7); for (let s = -1; s <= 1; s += 2) { g.beginPath(); g.ellipse(43, 4 + s * 8 * gi, 6, 6.5 * gi, 0, 0, TAU); g.lineWidth = 7.5; g.strokeStyle = P.linea; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#ffd35a'; g.stroke(); }
    for (let s = -1; s <= 1; s += 2) { const oruga = new Path2D(); oruga.roundRect(s * 20 - 11, 29, 22, 17, 8); vf(g, oruga, '#4a5378', P.linea, 3); for (let i = -1; i <= 1; i++) disco(g, s * 20 + i * 6.5, 37.5, 2.2, '#a9b4d8'); }
    const caja = new Path2D(); caja.roundRect(-31, -28, 62, 62, 17);
    vf(g, caja, col, P.linea, 8, { brillo: 0.75 });
    for (const [x, y] of [[-23, -20], [23, -20], [-23, 26], [23, 26]]) { disco(g, x, y, 3.2, P.linea); disco(g, x - 0.7, y - 0.7, 1.8, '#fff0b8'); }
    vf(g, pCirculo(0, -4, 21), '#157a82', P.linea, 5); disco(g, 0, -4, 15, '#062b3a');
    const c = caraDe(e, t);
    if (c === 'feliz') { g.strokeStyle = '#8ffaff'; g.lineWidth = 4.5; g.beginPath(); g.arc(0, 1, 8.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (c === 'dolor') { linea(g, [-7, -11, 7, 3], '#ff6b7a', 4); linea(g, [7, -11, -7, 3], '#ff6b7a', 4); }
    else if (c === 'cerrado') linea(g, [-9, -4, 9, -4], '#59f3ff', 3.5);
    else { const x = mx * 5, y = -4 + my * 5, k = c === 'furia' ? '#ff6b4a' : '#59f3ff'; halo(g, x, y, 22, k, 0.85); disco(g, x, y, 8.5, k); disco(g, x, y, 3.8, '#062b3a'); disco(g, x - 3, y - 3.4, 2.7, '#fff'); }
    const boca = new Path2D(); boca.roundRect(-15, 20, 30, 10, 3); g.lineWidth = 4; g.strokeStyle = P.linea; g.stroke(boca); g.fillStyle = '#e6ecff'; g.fill(boca); for (let i = -2; i <= 2; i++) linea(g, [i * 5.6, 20, i * 5.6, 30], P.linea, 1.6); linea(g, [-15, 25, 15, 25], P.linea, 1.6);
    destello(g, -20, -18, 6);
  },
  nox(g, t, e, mx, my, col, P) {
    const bat = 1 - abs(sen(t * 2.4)) * 0.08;
    for (let s = -1; s <= 1; s += 2) {
      g.save(); g.scale(s * bat, 1);
      vf(g, pBlando([4, 8, 40, 12, 44, 34, 30, 46, 8, 28]), '#4a3bb5', P.linea, 5);
      vf(g, pBlando([4, -4, 22, -38, 52, -42, 49, -8, 34, 14, 8, 14]), col, P.linea, 7);
      disco(g, 34, -18, 9.5, P.linea); disco(g, 34, -18, 7.2, '#ffe98a'); disco(g, 37, -20, 5.6, col);
      disco(g, 31, 31, 4.6, '#9ff4ff'); disco(g, 42, -31, 2.2, '#fff'); disco(g, 20, -27, 1.6, '#fff');
      g.restore();
      const pts = [s * 8, -24, s * 9, -42, s * 24, -47]; linea(g, pts, P.linea, 3.2);
      for (const [x, y] of [[9, -35], [13, -42], [19, -46]]) linea(g, [s * x, y, s * (x + 8), y + 1], '#c9bcff', 2.6);
    }
    vf(g, el(0, 26, 17, 21), '#3b2f96', P.linea, 5, { textura: (q) => { for (const y of [28, 38]) linea(q, [-20, y - 3, 0, y, 20, y - 3], '#c9bcff', 2.4); } });
    const collar = new Path2D(); for (let i = -3; i <= 3; i++) pCirculo(i * 6.6, 15 - i * i * 0.5, 7.4, collar); vf(g, collar, '#e8e0ff', P.linea, 4);
    vf(g, el(0, -8, 26, 23), col, P.linea, 8); destello(g, -13, -21, 5);
    for (let s = -1; s <= 1; s += 2) halo(g, s * 11, -9, 18, '#ffe98a', 0.55);
    ojosFrente(g, t, e, mx, my, P.linea, 11.5, -9, 10.5, '#ffc83a');
    sonrisa(g, 0, 4, 7, 6, P.linea, e, t, 2);
  },
};

function pintaRetrato(g, id, t, o) {
  const P = PERSONAJES[id] || PERSONAJES.mordi, e = o.estado || 'reposo';
  const mx = o.mx ?? sen(t * 0.7) * 0.45, my = o.my ?? 0.15;
  g.lineJoin = 'round'; g.lineCap = 'round';
  RETRATO[id](g, t, e, mx, my, P.color, P);
}
/** Retrato de frente para menús. tam = lado de la caja. o: {id, estado, mx, my, fondo:true, sombra} */
export function retrato(g, x, y, tam, t, o = NADA) {
  const id = o.id || 'mordi', P = PERSONAJES[id];
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100);
  if (o.fondo) {
    const s = sprite('retfondo' + id + Math.round(tam), tam, tam, (q) => {
      q.scale(tam / 100, tam / 100);
      pieza(q, pCirculo(0, 0, 47), { color: P.fondo, contorno: TINTA, grosor: 2.5, d: 9, textura: (u) => { u.fillStyle = alfa(P.claro, 0.11); for (let i = 0; i < 12; i += 2) { u.beginPath(); u.moveTo(0, 8); u.arc(0, 8, 80, (i / 12) * TAU, ((i + 1) / 12) * TAU); u.fill(); } } });
    });
    g.drawImage(s.c, -50, -50, 100, 100); g.scale(0.84, 0.84);
  }
  if (o.sombra !== false) sombraSuave(g, 2, 44, 34, 8, 0.4);
  const bote = sen(t * 2.6) * 1.2 - (o.estado === 'feliz' ? abs(sen(t * 6)) * 7 : 0);
  g.translate(0, bote);
  pintaRetrato(g, id, t, o);
  g.restore();
}
// Siluetas propias (caja 100x100): cada una exagera el rasgo que la delata, legible a 64 px.
const oval = (q, x, y, rx, ry, a = 0) => { q.beginPath(); q.ellipse(x, y, rx, ry, a, 0, TAU); q.fill(); };
const hueco = (q, pinta) => { q.save(); q.globalCompositeOperation = 'destination-out'; pinta(); q.restore(); };
const trazoS = (q, pts, a) => { q.lineWidth = a; q.beginPath(); q.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]); q.stroke(); };
const lados = (f) => { f(-1); f(1); };
const SILUETAS = {
  mordi: { ojos: [[4, -16], [22, -10]], pinta(q) { // boca abierta en cuña y cola de bolitas
    oval(q, 12, -4, 30, 30); for (const [x, y, r] of [[-17, 12, 15], [-31, 26, 11], [-40, 39, 7]]) oval(q, x, y, r, r);
    for (const [x, y] of [[-12, -38], [20, -44]]) { trazoS(q, [6, -28, x, y], 4); oval(q, x, y, 7, 7); }
    hueco(q, () => { q.beginPath(); q.moveTo(8, 4); q.lineTo(50, -6); q.lineTo(48, 30); q.closePath(); q.fill(); });
    for (const [x, y, d] of [[24, 2, 1], [34, -1, 1], [24, 12, -1], [33, 19, -1]]) { q.beginPath(); q.moveTo(x - 4, y); q.lineTo(x + 5, y - 1); q.lineTo(x + 1, y + 9 * d); q.closePath(); q.fill(); } } },
  bolo: { ojos: [[-9, 14], [9, 14]], pinta(q) { // cúpula baja y cuerno en Y enorme
    q.beginPath(); q.moveTo(-42, 34); q.bezierCurveTo(-44, -10, 44, -10, 42, 34); q.closePath(); q.fill();
    lados((s) => { for (const x of [18, 34]) trazoS(q, [s * x, 30, s * (x + 8), 45], 7); });
    trazoS(q, [0, 6, 0, -22], 13); lados((s) => trazoS(q, [0, -20, s * 24, -42, s * 24, -48], 11)); } },
  hilda: { ojos: [[-7, 2], [7, 2]], pinta(q) { // ocho patas quebradas y casco con foco
    oval(q, 0, 8, 17, 18);
    lados((s) => { for (const [a, b, c, d] of [[-10, -28, 34, -8], [-1, -42, 14, 6], [12, -43, 28, 22], [22, -30, 46, 36]]) trazoS(q, [s * 10, a * 0.4 + 6, s * -b, a, s * (c > 20 ? 45 : 44), d + 8], 5.5); });
    q.beginPath(); q.arc(0, -8, 20, Math.PI, 0); q.fill(); q.fillRect(-24, -10, 48, 5); oval(q, 0, -32, 8, 8); } },
  zumbo: { ojos: [[-7, -10], [7, -10]], pinta(q) { // gota vertical, alas en cruz y aguijón
    oval(q, 0, 4, 18, 30); lados((s) => { oval(q, s * 31, -14, 20, 11, s * -0.45); oval(q, s * 27, 7, 14, 8, s * 0.35); trazoS(q, [s * 6, -22, s * 14, -40], 3.5); oval(q, s * 14, -41, 5, 5); });
    q.beginPath(); q.moveTo(-8, 30); q.lineTo(0, 49); q.lineTo(8, 30); q.closePath(); q.fill();
    hueco(q, () => { for (const y of [8, 20]) trazoS(q, [-24, y, 24, y], 4); }); } },
  perla: { ojos: [[-12, -8], [12, -8]], pinta(q) { // cabeza ancha, branquias en abanico y cola plana
    oval(q, 0, -6, 29, 22); lados((s) => { for (const [x, y, x2, y2] of [[22, -18, 44, -42], [27, -7, 48, -12], [24, 5, 43, 17]]) { trazoS(q, [s * x, y, s * x2, y2], 7); oval(q, s * x2, y2, 6.5, 6.5); } });
    oval(q, 0, 24, 14, 16); lados((s) => trazoS(q, [s * 8, 22, s * 22, 32], 7));
    q.beginPath(); q.moveTo(-5, 32); q.quadraticCurveTo(-4, 50, 30, 46); q.quadraticCurveTo(20, 36, 8, 34); q.closePath(); q.fill(); } },
  brasa: { ojos: [[18, -10], [33, -12]], pinta(q) { // lagartija de perfil en S con cola de llama
    oval(q, 25, -8, 21, 15, -0.15); q.lineWidth = 17; q.beginPath(); q.moveTo(22, -2); q.bezierCurveTo(4, 30, -16, -2, -28, 18); q.stroke();
    for (const [x, y, x2, y2] of [[12, 8, 20, 34], [0, 8, -4, 36], [-18, 10, -10, 34], [-28, 16, -38, 36]]) { trazoS(q, [x, y, x2, y2], 7); trazoS(q, [x2 - 5, y2 + 2, x2 + 7, y2 + 2], 4); }
    q.beginPath(); q.moveTo(-27, 24); q.bezierCurveTo(-52, 14, -46, -10, -38, -20); q.quadraticCurveTo(-37, -8, -32, -8); q.quadraticCurveTo(-34, -30, -16, -46); q.quadraticCurveTo(-24, -22, -14, -10); q.bezierCurveTo(-8, 4, -16, 18, -27, 24); q.fill(); } },
  tictac: { ojos: [[-10, -4]], pinta(q) { // caja cuadrada, llave de cuerda al costado y antena
    q.beginPath(); q.roundRect(-36, -24, 52, 56, 6); q.fill(); for (const x of [-26, 6]) q.fillRect(x - 7, 30, 14, 14);
    q.fillRect(14, -3, 14, 9); for (const y of [-12, 15]) { oval(q, 36, y, 13, 13); hueco(q, () => oval(q, 36, y, 5, 5)); }
    trazoS(q, [-10, -24, -10, -38], 5); q.lineWidth = 5; q.beginPath(); q.arc(-10, -43, 6, 0, TAU); q.stroke(); } },
  nox: { ojos: [[-6, -8], [6, -8]], pinta(q) { // alas enormes con lunas recortadas y antenas de pluma
    lados((s) => { q.beginPath(); q.moveTo(s * 5, -6); q.bezierCurveTo(s * 24, -46, s * 54, -40, s * 46, -8); q.quadraticCurveTo(s * 44, 2, s * 24, 4); q.bezierCurveTo(s * 50, 12, s * 40, 48, s * 22, 42); q.quadraticCurveTo(s * 8, 34, s * 5, 10); q.closePath(); q.fill();
      trazoS(q, [s * 3, -18, s * 12, -40, s * 20, -46], 3); for (let i = 0; i < 4; i++) trazoS(q, [s * (5 + i * 3.6), -23 - i * 6, s * (12 + i * 3.6), -23 - i * 6], 2.5); });
    oval(q, 0, 4, 8, 28); oval(q, 0, -10, 12, 11);
    lados((s) => hueco(q, () => { oval(q, s * 30, -19, 9, 9); }));
    lados((s) => oval(q, s * 33, -22, 8, 8)); } },
};
/** Silueta de personaje bloqueado: forma inconfundible, borde de su color y ojos que asoman. */
export function silueta(g, x, y, tam, t, o = NADA) {
  const id = SILUETAS[o.id] ? o.id : 'mordi', P = PERSONAJES[id], L = Math.round(tam), S = SILUETAS[id];
  const pintada = imagen(`silueta_${id}`);
  if (pintada) { cabe(g, pintada, x, y, tam, tam); return; }
  const s = sprite(`sil|${id}|${L}`, L, L, (q) => {
    const capa = (color) => sprite(`sil-${color}|${id}|${L}`, L, L, (u) => { u.scale(L / 104, L / 104); u.fillStyle = u.strokeStyle = color; u.lineCap = u.lineJoin = 'round'; S.pinta(u); });
    const k = L / 100, borde = capa(mezcla(P.color, '#ffffff', 0.35));
    for (let i = 0; i < 8; i++) q.drawImage(borde.c, -L / 2 + cos((i / 8) * TAU) * 2.2 * k, -L / 2 + sen((i / 8) * TAU) * 2.2 * k, L, L);
    q.drawImage(capa(mezcla(P.fondo, '#12031c', 0.62)).c, -L / 2, -L / 2, L, L);
  });
  estampa(g, s, x, y);
  if ((t % 4) > 0.18) for (const [ox, oy] of S.ojos) {
    const ex = x + (ox / 104) * tam + sen(t * 0.8) * tam * 0.012, ey = y + (oy / 104) * tam;
    halo(g, ex, ey, tam * 0.09, P.claro, 0.8); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, tam * 0.028, tam * 0.042, 0, 0, TAU); g.fill();
  }
}
