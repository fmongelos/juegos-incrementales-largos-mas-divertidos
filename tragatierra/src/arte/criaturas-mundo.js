// Peligros, guardianes y corazones.
import { pintaArticulado, ARTICULACIONES } from './articulado.js';
import { imagen, cabe } from './imagenes.js';
import { TAU, mezcla, alfa, sombra, pieza, destello, disco, linea, halo, sombraSuave, sprite, estampa, pCirculo, pElipse, pPoli, pBlando, simetrico, estrella } from './materiales.js';
import { ojo } from './personajes.js';
/** La señal de peligro, igual en los 8 mundos: corona de picos claros con borde oscuro que late. */
export function marcaPeligro(g, x, y, C, t = 0) {
  const r = C * (0.71 + Math.sin(t * 6) * 0.045), n = 8;
  g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + t * 0.6, k = i % 2 ? r * 0.7 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
  g.closePath();
  g.lineJoin = 'miter'; g.lineWidth = Math.max(2.5, C * 0.16); g.strokeStyle = '#24040c'; g.stroke();
  g.fillStyle = '#ffffff'; g.fill(); g.lineJoin = 'round';
  disco(g, x, y, r * 0.68, '#ff2d46'); disco(g, x, y, r * 0.54, '#3a0610');
}
const sen = Math.sin, cos = Math.cos, abs = Math.abs, NADA = {};
const vol = (g, path, color, lin, d, extra = NADA) => pieza(g, path, { color, contorno: lin, grosor: 2.2, d, ...extra });
const miembro = (g, pts, lin, col, a) => { linea(g, pts, lin, a + 4); linea(g, pts, col, a); };
function zzz(g, x, y, k, t) { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, s = k * (0.5 + u); const X = x + u * k * 3 + sen(u * 6) * k * 0.4, Y = y - u * k * 5; g.globalAlpha = 1 - u * u; miembro(g, [X - s / 2, Y - s / 2, X + s / 2, Y - s / 2, X - s / 2, Y + s / 2, X + s / 2, Y + s / 2], '#1d0926', '#fff', s * 0.18); g.globalAlpha = 1; } }

/** Catálogo de enemigos: `dana` indica si lleva la corona de peligro. */
export const ENEMIGOS = [
  { id: 'topo', mundo: 'huerto', dana: false }, { id: 'esquirla', mundo: 'cristal', dana: true },
  { id: 'abeja', mundo: 'panal', dana: true }, { id: 'erizo', mundo: 'mar', dana: true }, { id: 'medusa', mundo: 'mar', dana: true },
  { id: 'brasilla', mundo: 'fragua', dana: true }, { id: 'centinela', mundo: 'reloj', dana: true }, { id: 'prensa', mundo: 'reloj', dana: true },
  { id: 'meteoro', mundo: 'luna', dana: true }, { id: 'sombra', mundo: 'bostezo', dana: true },
];
// En unidades de r (radio), mirando a `ang`.
const ENEMIGO = {
  topo(g, r, t, a) { // ladrón con antifaz y saco
    const lin = '#2a0e14', paso = sen(t * 12);
    g.rotate(a);
    for (const s of [-1, 1]) { miembro(g, [r * 0.2, s * r * 0.6, r * (0.55 + paso * s * 0.15), s * r * 1.02], lin, '#ffb3a0', r * 0.22); for (let k = -1; k <= 1; k++) linea(g, [r * (0.62 + paso * s * 0.15), s * r * 1.05 + k * r * 0.1, r * (0.92 + paso * s * 0.15), s * r * 1.1 + k * r * 0.17], '#fff0e0', r * 0.09); }
    vol(g, pElipse(-r * 1.05, -r * 0.35, r * 0.62, r * 0.56), '#d9a64e', lin, r * 0.25);
    linea(g, [-r * 0.8, -r * 0.55, -r * 0.55, -r * 0.35], '#6a3a10', r * 0.14);
    for (const [x, y, c] of [[-1.3, -0.5, '#4dff8c'], [-1.0, -0.62, '#59f3ff']]) vol(g, pPoli([x * r, (y - 0.2) * r, (x + 0.16) * r, y * r, x * r, (y + 0.2) * r, (x - 0.16) * r, y * r]), c, lin, 2);
    vol(g, pBlando(simetrico([1.25, 0, 0.75, 0.55, 0.05, 0.9, -0.8, 0.72, -1.02, 0]).map((v) => v * r)), '#8a5a78', lin, r * 0.3);
    vol(g, pElipse(r * 0.42, 0, r * 0.34, r * 0.72), '#2c1a34', lin, r * 0.15);
    vol(g, pElipse(r * 1.2, 0, r * 0.26, r * 0.3), '#ff8f9c', lin, r * 0.1); destello(g, r * 1.15, -r * 0.1, r * 0.08);
    for (const s of [-1, 1]) { ojo(g, r * 0.45, s * r * 0.36, r * 0.2, 0.7, 0, '', s, lin); linea(g, [r * 1.05, s * r * 0.3, r * 1.55, s * r * 0.55], lin, r * 0.06); }
  },
  esquirla(g, r, t, a) {
    g.rotate(t * 5); vol(g, estrella(0, 0, r * 1.05, 5, 0.55), '#3a2468', '#0a0418', r * 0.35); g.rotate(-t * 5);
    ojo(g, 0, 0, r * 0.36, cos(a), sen(a), 'furia', 1, '#0a0418', '#ff5fc8');
  },
  abeja(g, r, t, a) {
    const lin = '#2a1004';
    g.rotate(a);
    for (const s of [-1, 1]) { g.save(); g.translate(-r * 0.1, s * r * 0.4); g.rotate(s * (1.9 + sen(t * 40) * 0.25)); g.fillStyle = 'rgba(225,248,255,.8)'; g.strokeStyle = '#3f6b96'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(r * 0.72, 0, r * 0.72, r * 0.36, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    vol(g, pPoli([-r * 0.8, -r * 0.2, -r * 1.5, 0, -r * 0.8, r * 0.2]), '#f4f0ff', lin, 2);
    vol(g, pElipse(-r * 0.12, 0, r * 0.9, r * 0.66), '#ff9a1a', lin, r * 0.24, { textura: (q) => { q.fillStyle = '#2a1004'; for (const x of [-0.72, -0.24]) q.fillRect(x * r, -r, r * 0.24, r * 2); } });
    vol(g, pCirculo(r * 0.62, 0, r * 0.52), '#ffb52e', lin, r * 0.2);
    for (const s of [-1, 1]) { ojo(g, r * 0.78, s * r * 0.24, r * 0.2, 0.8, 0, '', s, lin, '#ff3b4a'); linea(g, [r * 0.55, s * r * 0.52, r * 1.0, s * r * 0.08], lin, r * 0.13); }
  },
  erizo(g, r, t, a) {
    const lin = '#14082a', k = 1 + sen(t * 3) * 0.05;
    vol(g, estrella(0, 0, r * 1.3 * k, 14, 0.62, t * 0.5), '#5b2f8e', lin, r * 0.2);
    vol(g, pCirculo(0, 0, r * 0.74), '#7a3fb0', lin, r * 0.28); destello(g, -r * 0.3, -r * 0.4, r * 0.14);
    for (const s of [-1, 1]) ojo(g, s * r * 0.28, -r * 0.05, r * 0.22, cos(a), sen(a), 'furia', s, lin);
    linea(g, [-r * 0.22, r * 0.4, 0, r * 0.3, r * 0.22, r * 0.4], lin, r * 0.1);
  },
  medusa(g, r, t) {
    const lin = '#4a0a3c', p = 1 + sen(t * 4) * 0.1;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * 0.28, r * 0.2); g.bezierCurveTo(i * r * 0.28 + sen(t * 4 + i) * r * 0.4, r * 0.7, i * r * 0.3 - sen(t * 4 + i) * r * 0.4, r * 1.1, i * r * 0.34, r * (1.45 + sen(t * 3 + i) * 0.15)); g.strokeStyle = lin; g.lineWidth = r * 0.22; g.stroke(); g.strokeStyle = '#ff9ad8'; g.lineWidth = r * 0.1; g.stroke(); }
    const d = new Path2D(); d.moveTo(-r * p, r * 0.25); d.bezierCurveTo(-r * p, -r * 1.25 / p, r * p, -r * 1.25 / p, r * p, r * 0.25); d.quadraticCurveTo(r * 0.5, r * 0.02, r * 0.33, r * 0.28); d.quadraticCurveTo(0, r * 0.04, -r * 0.33, r * 0.28); d.quadraticCurveTo(-r * 0.5, r * 0.02, -r * p, r * 0.25); d.closePath();
    vol(g, d, '#ff6fc4', lin, r * 0.3); destello(g, -r * 0.4, -r * 0.5, r * 0.18);
    for (const s of [-1, 1]) ojo(g, s * r * 0.33, -r * 0.2, r * 0.2, 0, 0.4, '', s, lin);
  },
  brasilla(g, r, t, a) {
    halo(g, 0, 0, r * 2.2, '#ff7a1c', 0.8);
    for (const [k, c] of [[1.15, '#4a0600'], [1, '#ff4a1c'], [0.66, '#ffb31f'], [0.36, '#fff3a0']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-r * k, r * 0.2); g.bezierCurveTo(-r * k, -r * k * 0.6, -r * 0.4 * k, -r * 0.5 * k, -r * 0.3 * k + sen(t * 14) * r * 0.2, -r * 1.55 * k); g.bezierCurveTo(r * 0.1 * k, -r * 0.6 * k, r * k, -r * 0.6 * k, r * k, r * 0.2); g.bezierCurveTo(r * k, r * (0.2 + 0.95 * k), -r * k, r * (0.2 + 0.95 * k), -r * k, r * 0.2); g.fill(); }
    for (const s of [-1, 1]) ojo(g, s * r * 0.34, r * 0.18, r * 0.22, cos(a), sen(a), 'furia', s, '#4a0600');
  },
  centinela(g, r, t, a) {
    vol(g, estrella(0, 0, r * 1.2, 9, 0.78, t * 1.5), '#b98538', '#2a1404', r * 0.2);
    vol(g, pCirculo(0, 0, r * 0.82), '#5a6478', '#0c1018', r * 0.3);
    disco(g, 0, 0, r * 0.5, '#14060a'); halo(g, cos(a) * r * 0.15, sen(a) * r * 0.15, r * 0.8, '#ff3b4a');
    disco(g, cos(a) * r * 0.18, sen(a) * r * 0.18, r * 0.24, '#ff3b4a'); disco(g, cos(a) * r * 0.18 - r * 0.08, sen(a) * r * 0.18 - r * 0.08, r * 0.07, '#fff');
  },
  prensa(g, r, t) {
    const u = (t * 0.7) % 1, y = u < 0.7 ? -r * 0.6 : -r * 0.6 + sen(((u - 0.7) / 0.3) * Math.PI) * r * 0.9;
    miembro(g, [0, -r * 1.6, 0, y], '#10141e', '#aab4cc', r * 0.4);
    const p = new Path2D(); p.roundRect(-r * 1.1, y, r * 2.2, r, r * 0.2);
    vol(g, p, '#7a8298', '#10141e', r * 0.3, { textura: (q) => { q.fillStyle = '#ffcf3a'; for (let i = -4; i < 5; i += 2) q.fill(pPoli([i * r * 0.28, y + r * 0.68, (i + 1) * r * 0.28, y + r * 0.68, i * r * 0.28, y + r, (i - 1) * r * 0.28, y + r])); } });
    for (let i = -2; i <= 2; i++) vol(g, pPoli([i * r * 0.42 - r * 0.2, y + r * 0.98, i * r * 0.42, y + r * 1.4, i * r * 0.42 + r * 0.2, y + r * 0.98]), '#e8ecf8', '#10141e', 2);
    for (const s of [-1, 1]) ojo(g, s * r * 0.34, y + r * 0.36, r * 0.2, 0, 0.8, 'furia', s, '#10141e', '#ff3b4a');
  },
  meteoro(g, r, t, a) {
    g.rotate(a);
    for (const [k, c] of [[1, '#c2320e'], [0.66, '#ff8a2a'], [0.36, '#ffe27a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -r * k); g.quadraticCurveTo(-r * 1.6, -r * 0.3 * k, -r * (2.4 + sen(t * 18) * 0.3) * (1.2 - k * 0.3), 0); g.quadraticCurveTo(-r * 1.6, r * 0.3 * k, 0, r * k); g.fill(); }
    g.rotate(t * 2);
    vol(g, pBlando([r, 0, r * 0.6, r * 0.8, -r * 0.3, r * 0.95, -r, r * 0.2, -r * 0.6, -r * 0.8, r * 0.4, -r * 0.9]), '#8a6474', '#1c0c1a', r * 0.4);
    for (const [x, y, k] of [[-0.3, -0.3, 0.24], [0.4, 0.3, 0.18]]) disco(g, x * r, y * r, k * r, '#4a2e40');
  },
  sombra(g, r, t, a) {
    halo(g, 0, 0, r * 2.2, '#000000', 0.9);
    const p = []; for (let i = 0; i < 14; i++) { const u = (i / 14) * TAU, k = 0.95 + sen(t * 5 + i * 2.1) * 0.2 + (i % 2) * 0.16; p.push(cos(u) * r * k, sen(u) * r * k); }
    const forma = pBlando(p); g.strokeStyle = '#d070ff'; g.lineWidth = 3; g.stroke(forma); g.fillStyle = '#0c0418'; g.fill(forma);
    for (const s of [-1, 1]) { const x = s * r * 0.34 + cos(a) * r * 0.1; halo(g, x, -r * 0.1, r * 0.6, '#c8ff5a'); g.fillStyle = '#eaffb0'; g.beginPath(); g.ellipse(x, -r * 0.1, r * 0.17, r * 0.24, s * 0.3, 0, TAU); g.fill(); disco(g, x + cos(a) * r * 0.06, -r * 0.1 + sen(a) * r * 0.08, r * 0.08, '#14041c'); }
  },
};
// [duración del ciclo (s), pasos] de los cuerpos que solo dependen de su paso y su rumbo
const CICLOS = { topo: [TAU / 12, 10], esquirla: [TAU / 25, 6], abeja: [TAU / 40, 6] };
/** Enemigo centrado en (x,y), tam = diámetro. o: {id, ang?, vx?, botin?} (firma del motor). */
export function enemigo(g, x, y, tam, t = 0, o = NADA) {
  const f = ENEMIGO[o.id]; if (!f) return;
  const r = tam / 2, info = ENEMIGOS.find((e) => e.id === o.id);
  const ang = o.ang ?? (o.vx !== undefined ? (o.vx < 0 ? Math.PI : 0) : 0), ciclo = CICLOS[o.id];
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  sombraSuave(g, r * 0.2, r * 0.3, r * 1.3, r * 1.2, 0.35);
  if (info.dana) marcaPeligro(g, 0, 0, tam * 0.94, t);
  if (!ciclo) f(g, r, t, ang);
  else { // el cuerpo se repite en ciclo: cada paso se dibuja una vez y después solo se estampa
    const [periodo, pasos] = ciclo, k = ((Math.floor((t / periodo) * pasos) % pasos) + pasos) % pasos, d = ((Math.round((ang / TAU) * 32) % 32) + 32) % 32, L = Math.ceil(tam * 2.2);
    estampa(g, sprite(`enemigo|${o.id}|${k}|${d}|${L}`, L, L, (q) => f(q, r, (k / pasos) * periodo, (d / 32) * TAU)), 0, 0);
  }
  g.restore();
  if (o.botin) { // lo robado, a la vista
    g.save(); g.translate(x + r * 0.95, y - r * 0.95); vol(g, pCirculo(0, 0, r * 0.45), '#ffe04a', '#4a2604', r * 0.12);
    g.fillStyle = '#3a1a04'; g.font = `900 ${Math.round(r * 0.6)}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('' + o.botin, 0, 1); g.restore();
  }
}

// ---------- guardianes (caja de 100x100 centrada) ----------
export const GUARDIANES = { huerto: 'Don Nabo', cristal: 'La Geoda', panal: 'La Reina Zángana', mar: 'Capitán Tintero', fragua: 'El Fuelle', reloj: 'Don Péndulo', luna: 'Cangrejo Cráter', bostezo: 'La Gran Boca' };
function caraG(g, e, t, x, y, sep, r, lin, iris) {
  const cara = e === 'duerme' ? 'cerrado' : e === 'herido' || e === 'vencido' ? 'dolor' : (t % 3.6) < 0.14 ? 'cerrado' : 'furia';
  for (const s of [-1, 1]) ojo(g, x + s * sep, y, r, sen(t) * 0.4, 0.4, cara, s, lin, iris);
}
function bocaG(g, e, t, x, y, w, lin, dientes = 4) {
  const h = e === 'duerme' ? 2 + sen(t * 2) * 1.5 : e === 'herido' ? w * 0.7 : e === 'vencido' ? 3 : w * (0.42 + abs(sen(t * 3)) * 0.16);
  const p = new Path2D(); p.moveTo(x - w, y); p.quadraticCurveTo(x, y + h * 0.5, x + w, y); p.bezierCurveTo(x + w * 0.7, y + h * 1.7, x - w * 0.7, y + h * 1.7, x - w, y); p.closePath();
  g.strokeStyle = lin; g.lineWidth = 4; g.stroke(p); g.fillStyle = '#3a0524'; g.fill(p);
  if (h > 4) { g.save(); g.clip(p); disco(g, x, y + h * 1.35, w * 0.55, '#ff5f7e'); g.fillStyle = '#fff6dc'; for (let i = 0; i < dientes; i++) { const cx = x - w * 0.8 + ((i + 0.5) / dientes) * w * 1.6; g.fill(pPoli([cx - (w / dientes) * 0.7, y - 3, cx, y + h * 0.75, cx + (w / dientes) * 0.7, y - 3])); } g.restore(); }
}
// roca tallada en caras planas, iluminada desde arriba a la izquierda
function roca(g, pts, color, lin) {
  const n = pts.length / 2, f = pPoli(pts);
  let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += pts[2 * i] / n; cy += pts[2 * i + 1] / n; }
  g.strokeStyle = lin; g.lineWidth = 4.4; g.stroke(f); g.fillStyle = color; g.fill(f);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, l = -cos(Math.atan2((pts[2 * i + 1] + pts[2 * j + 1]) / 2 - cy, (pts[2 * i] + pts[2 * j]) / 2 - cx) - Math.PI * 1.25);
    g.fillStyle = l < 0 ? `rgba(255,236,255,${-l * 0.42})` : `rgba(40,4,80,${l * 0.38})`;
    g.fill(pPoli([cx - 1, cy - 1.5, pts[2 * i], pts[2 * i + 1], pts[2 * j], pts[2 * j + 1]]));
  }
  g.strokeStyle = 'rgba(255,224,255,.45)'; g.lineWidth = 0.9;
  g.beginPath(); for (let i = 0; i < n; i += 2) { g.moveTo(cx - 1, cy - 1.5); g.lineTo(pts[2 * i], pts[2 * i + 1]); } g.stroke();
}
const GUARDIAN = {
  huerto(g, t, e) { // Don Nabo
    const lin = '#3a0c30', m = e === 'duerme' ? 0 : sen(t * 4) * 4;
    for (const [a, L, k] of [[-0.75, 34, 1], [0, 42, 0], [0.75, 34, 1]]) { g.save(); g.translate(0, -24); g.rotate(a + sen(t * 2 + k) * 0.07 + (e === 'duerme' ? a * 0.6 : 0)); vol(g, pBlando([0, 4, 12, -L * 0.45, 8, -L * 0.85, 0, -L, -8, -L * 0.85, -12, -L * 0.45]), k ? '#3fae3a' : '#6fd044', '#123a10', 6); linea(g, [0, 0, 0, -L * 0.75], '#1f6a1c', 1.8); g.restore(); }
    for (const s of [-1, 1]) miembro(g, [s * 28, 8, s * 42, 14 + s * m, s * 46, 28 + s * m], lin, '#c96aa8', 6);
    const cuerpo = new Path2D(); cuerpo.moveTo(0, -28); cuerpo.bezierCurveTo(46, -28, 44, 24, 14, 34); cuerpo.quadraticCurveTo(4, 38, 2, 50); cuerpo.quadraticCurveTo(-6, 38, -14, 34); cuerpo.bezierCurveTo(-44, 24, -46, -28, 0, -28); cuerpo.closePath();
    vol(g, cuerpo, '#fff0e4', lin, 10, { sombra: '#d9a0b8', textura: (q) => { q.fillStyle = '#c0408c'; q.fill(pBlando([-48, -40, 48, -40, 46, -8, 22, -2, 0, -10, -22, -2, -46, -8])); for (const [x, y] of [[-30, 14], [30, 8], [-6, 34]]) linea(q, [x - 6, y, x + 6, y + 1], '#d9a0b8', 1.6); } });
    destello(g, -20, -17, 7);
    caraG(g, e, t, 0, -3, 13, 8.5, lin);
    bocaG(g, e, t, 0, 17, 14, lin, 3);
    for (const s of [-1, 1]) vol(g, pBlando([s, 13, s * 14, 9, s * 28, 14 - abs(m), s * 22, 20, s * 10, 18]), '#7a3a2a', lin, 2);
  },
  cristal(g, t, e) { // La Geoda: gólem de cristal, como en la pintura
    const lin = '#24083e', d = e === 'duerme', b = d ? 0 : sen(t * 2) * 1.6, V = '#a064dc', C = '#b884ea', O = '#8448c4';
    for (const s of [-1, 1]) for (const [x, y, a, L, w, c] of [[26, -16, 0.35, 34, 8, '#c58cff'], [34, -8, 0.95, 24, 6.5, '#ff9cf0'], [18, -22, 0.05, 22, 5.5, '#8fe8ff']]) {
      g.save(); g.translate(s * x, y + b); g.rotate(s * a); vol(g, pPoli([-w, 4, -w * 0.85, -L * 0.7, 0, -L, w * 0.85, -L * 0.7, w, 4]), c, lin, 5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(pPoli([-w * 0.6, 0, -w * 0.5, -L * 0.68, 0, -L * 0.9, 0, 0])); g.restore(); }
    for (const s of [-1, 1]) { roca(g, [s * 4, 24, s * 20, 22, s * 22, 36, s * 8, 38], O, lin); roca(g, [s * 7, 35, s * 23, 34, s * 28, 47, s * 6, 48], V, lin); }
    roca(g, [-30, -14 + b, 0, -20 + b, 30, -14 + b, 26, 8, 12, 18, -12, 18, -26, 8], C, lin);
    roca(g, [-15, 14, 15, 14, 11, 29, -11, 29], O, lin);
    linea(g, [-24, 4 + b, 0, 9 + b, 24, 4 + b], lin, 2.2); linea(g, [0, -6 + b, 0, 9 + b], lin, 1.8);
    for (const [x, y, c] of [[-14, -3, '#7fe4ff'], [15, 0, '#ff8df0'], [0, 21, '#e8b8ff']]) { halo(g, x, y + b, 9, c, 0.7); vol(g, pPoli([x, y - 6 + b, x + 4.5, y + b, x, y + 6 + b, x - 4.5, y + b]), c, lin, 2); }
    for (const s of [-1, 1]) {
      const m = d ? 3 : sen(t * 2.2 + s) * 2.4;
      roca(g, [s * 24, -18 + b, s * 40, -16 + b, s * 44, 0 + b, s * 30, 4 + b], V, lin);
      roca(g, [s * 33, 0 + m, s * 45, -2 + m, s * 50, 14 + m, s * 36, 16 + m], O, lin);
      roca(g, [s * 32, 12 + m, s * 50, 10 + m, s * 56, 24 + m, s * 50, 37 + m, s * 36, 36 + m, s * 29, 24 + m], C, lin);
      for (const k of [0, 1]) linea(g, [s * (37 + k * 8), 29 + m, s * (36 + k * 8), 36 + m], lin, 1.8);
      vol(g, pPoli([s * 46, 14 + m, s * 49, 2 + m, s * 55, 10 + m, s * 53, 19 + m]), '#d9b0ff', lin, 2);
      vol(g, pBlando([s * 24, -19 + b, s * 33, -23 + b, s * 42, -18 + b, s * 39, -12 + b, s * 34, -15 + b, s * 29, -11 + b]), '#8fa83a', '#22340c', 3); // musgo
    }
    const y = -27 + b;
    roca(g, [-16, y - 9, -7, y - 17, 8, y - 17, 17, y - 8, 18, y + 7, 9, y + 14, -9, y + 14, -18, y + 6], C, lin);
    roca(g, [-13, y + 9, -5, y + 13, 5, y + 13, 13, y + 9, 9, y + 19, -9, y + 19], V, lin);
    linea(g, [-9, y + 11, -6, y + 15, -3, y + 11.5, 0, y + 15.5, 3, y + 11.5, 6, y + 15, 9, y + 11], lin, 1.6);
    for (const s of [-1, 1]) {
      const x = s * 7.5;
      disco(g, x, y, 6, lin);
      if (d) linea(g, [x - 4, y, x, y + 1.8, x + 4, y], '#9fdcff', 1.8);
      else if (e === 'herido' || e === 'vencido') linea(g, [x - s * 3, y - 3, x + s * 2, y, x - s * 3, y + 3], '#dff8ff', 2.2);
      else if ((t % 3.6) < 0.14) linea(g, [x - 4, y, x + 4, y], '#9fdcff', 1.8);
      else { halo(g, x, y, 13, '#7fe4ff', 0.9); disco(g, x, y, 4.6, '#9aeaff'); disco(g, x, y, 2.8, '#f4ffff'); }
    }
  },
  panal(g, t, e) { // La Reina Zángana: cara dulce, cuello de miel y cetro, como en la pintura
    const lin = '#2c1006', d = e === 'duerme', mal = e === 'herido' || e === 'vencido';
    for (const [x, y, rx, ry, a] of [[29, -18, 21, 11, -0.75], [33, 2, 18, 9, -0.1]]) for (const s of [1, -1]) { if (s < 0 && y > 0) continue;
      g.save(); g.translate(s * x, y); g.rotate(s * (a + (d ? 0.5 : sen(t * 26) * 0.14))); g.fillStyle = 'rgba(214,240,244,.82)'; g.strokeStyle = '#4f7690'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.stroke(); linea(g, [-rx * s * 0.8, 1, 0, -1, rx * s * 0.7, -3], 'rgba(79,118,144,.6)', 1); g.restore(); }
    for (const s of [-1, 1]) miembro(g, [s * 12, 34, s * 18, 44, s * 15, 49], lin, '#4a2410', 3.6);
    vol(g, pPoli([20, 34, 37, 40, 25, 25]), '#4a2410', lin, 3);
    vol(g, pElipse(0, 22, 29, 24), '#ffbc24', lin, 9, { textura: (q) => { q.fillStyle = '#44200c'; for (const y of [14, 31]) q.fill(pBlando([-34, y - 2, 0, y + 3, 34, y - 2, 34, y + 6, 0, y + 12, -34, y + 6])); } });
    for (const [x, L] of [[-18, 13], [-5, 8], [14, 16]]) vol(g, pBlando([x - 4, 6, x + 4, 6, x + 2.4, 6 + L * 0.6, x + 3, 6 + L, x, 9 + L, x - 3, 6 + L, x - 2.4, 6 + L * 0.6]), '#ffd23a', '#9a5604', 2);
    const cuello = new Path2D(); for (let i = -4; i <= 4; i++) pCirculo(i * 6.6, 7 - i * i * 0.55, 8.2, cuello); vol(g, cuello, '#ffd860', '#8a4a08', 4);
    vol(g, pElipse(0, -13, 25, 21), '#ffcb34', lin, 8, { textura: (q) => { q.fillStyle = '#4a2410'; q.fill(pBlando([-30, -40, 30, -40, 30, -12, 18, -26, 0, -22, -18, -26, -30, -12])); } });
    for (const s of [-1, 1]) { miembro(g, [s * 9, -31, s * 17, -46, s * 24, -47], lin, '#4a2410', 2.4); disco(g, s * 25, -47, 3.2, lin); }
    vol(g, pPoli([-13, -30, -16, -46, -7, -39, 0, -50, 7, -39, 16, -46, 13, -30]), '#ffd23a', '#7a3c04', 4); vol(g, pPoli([0, -40, 3.4, -35.5, 0, -31, -3.4, -35.5]), '#ff8a1a', '#7a3c04', 1.6);
    for (const s of [-1, 1]) {
      ojo(g, s * 10, -12, 7.6, sen(t) * 0.3, 0.2, d ? 'cerrado' : mal ? 'dolor' : (t % 3.6) < 0.14 ? 'cerrado' : '', s, lin, '#8a4210');
      if (!d && !mal) linea(g, [s * 15, -19, s * 20, -21], lin, 1.8); // pestañas
      disco(g, s * 17, -1.5, 3.6, 'rgba(255,96,80,.45)');
    }
    const boca = new Path2D();
    if (mal) { boca.ellipse(0, 1.5, 3.4, 4, 0, 0, TAU); g.fillStyle = '#5a1420'; g.fill(boca); }
    else linea(g, [-5.5, -0.5, -2.5, 2, 0, 2.6, 2.5, 2, 5.5, -0.5], lin, 1.9);
    const c = d ? 4 : sen(t * 3) * 2.4; // cetro de miel
    miembro(g, [-22, 10, -32, 16, -39, 8 + c], lin, '#4a2410', 3.6);
    linea(g, [-37, 24 + c, -42, -14 + c], '#5a2c0a', 4.6); linea(g, [-37, 24 + c, -42, -14 + c], '#c8883a', 2.2);
    vol(g, pElipse(-43, -22 + c, 8.5, 10.5, -0.12), '#ffb51f', lin, 3); for (const k of [-4.5, 0.5, 5.5]) linea(g, [-50.5, -22 + c + k, -35.5, -23 + c + k], '#8a4a04', 1.8);
    const gota = (t * 0.7) % 1; disco(g, -44, -10 + c + gota * 14, 2.4 * (1 - gota * 0.5), '#ffd23a'); disco(g, -38.5, 9 + c, 3.8, '#4a2410');
  },
  mar(g, t, e) { // Capitán Tintero
    const lin = '#3a0624';
    for (let i = -3; i <= 3; i++) { if (!i) continue; const w = e === 'duerme' ? 0 : sen(t * 3 + i) * 6; g.beginPath(); g.moveTo(i * 7, 12); g.bezierCurveTo(i * 12, 34, i * 14 + w, 44, i * 14 + w * 1.4, 34 + abs(i) * 4); g.strokeStyle = lin; g.lineWidth = 13 - abs(i); g.stroke(); g.strokeStyle = '#ff6f8a'; g.lineWidth = 8 - abs(i); g.stroke(); }
    vol(g, pBlando([0, -34, 24, -30, 34, -6, 28, 18, 0, 24, -28, 18, -34, -6, -24, -30]), '#ff5f7e', lin, 11);
    for (const [x, y, r] of [[-24, 8, 3.6], [-29, -3, 2.6], [25, 6, 3]]) disco(g, x, y, r, '#ffc0c8');
    caraG(g, e, t, 0, -3, 13, 9, lin, '#4ff0d8');
    bocaG(g, e, t, 0, 12, 11, lin, 3);
    vol(g, pBlando([-36, -18, -16, -26, 0, -30, 16, -26, 36, -18, 20, -40, 0, -48, -20, -40]), '#27306a', '#0a0c28', 6); linea(g, [-30, -20, 0, -28, 30, -20], '#ffd23a', 3); disco(g, 0, -38, 4.5, '#fff0e0');
  },
  fragua(g, t, e) { // El Fuelle
    const lin = '#24060a', infla = 1 + (e === 'duerme' ? sen(t * 1.5) : sen(t * 4)) * 0.045;
    for (const s of [-1, 1]) { vol(g, pElipse(s * 36, 28, 13, 10, s * 0.5), '#8a2a20', lin, 5); for (let k = -1; k <= 1; k++) disco(g, s * 40 + k * 6, 37, 3.6, '#ff8a2a'); }
    g.save(); g.scale(infla, 2 - infla);
    for (const [x, y, r] of [[-27, -22, 9], [27, -22, 9]]) vol(g, pCirculo(x, y, r + 4), '#8a2a20', lin, 5);
    vol(g, pBlando([0, -26, 30, -22, 44, 8, 32, 34, 0, 40, -32, 34, -44, 8, -30, -22]), '#8a2a20', lin, 12, { textura: (q) => { for (const p of [[-40, 0, -28, 6, -34, 18], [38, -4, 28, 8, 36, 20], [-10, -24, -2, -16, 8, -24]]) { linea(q, p, 'rgba(255,140,30,.5)', 6); linea(q, p, '#ffcf4a', 2.2); } q.fillStyle = '#ffb02e'; q.fill(pElipse(0, 34, 26, 17)); } });
    caraG(g, e, t, 0, -22, 27, 8, lin, '#ffd23a');
    bocaG(g, e, t, 0, -2, 28, lin, 7);
    g.restore();
  },
  reloj(g, t, e) { // Don Péndulo
    const lin = '#2a1404', p = e === 'duerme' ? 0.08 : sen(t * 3) * 0.5;
    g.save(); g.translate(0, 8); g.rotate(p); miembro(g, [0, 0, 0, 32], lin, '#e8c87a', 4); vol(g, pCirculo(0, 34, 10), '#ffcf3a', lin, 4); destello(g, -3, 31, 3); g.restore();
    for (const s of [-1, 1]) { miembro(g, [s * 24, 2, s * 40, 10, s * 42, -8 + sen(t * 3 + s) * 5], lin, '#b98538', 5); vol(g, pCirculo(s * 42, -10 + sen(t * 3 + s) * 5, 6.5), '#e8ecf8', '#10141e', 3); }
    const caj = new Path2D(); caj.moveTo(-27, 20); caj.lineTo(-27, -18); caj.bezierCurveTo(-27, -50, 27, -50, 27, -18); caj.lineTo(27, 20); caj.quadraticCurveTo(0, 28, -27, 20); caj.closePath();
    vol(g, caj, '#a8682e', lin, 9);
    vol(g, pCirculo(0, -16, 21), '#fff2cc', lin, 5, { sombra: '#d8c090' });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; linea(g, [cos(a) * 17, -16 + sen(a) * 17, cos(a) * 19.5, -16 + sen(a) * 19.5], lin, i % 3 ? 1 : 2.4); }
    caraG(g, e, t, 0, -20, 8, 5, lin, '#3fd0b8');
    for (const s of [-1, 1]) vol(g, pBlando([0, -9, s * 9, -13, s * 18, -8 - sen(t * 2) * 2, s * 9, -6]), '#5a4a6a', lin, 2);
    bocaG(g, e, t, 0, 6, 9, lin, 4);
    vol(g, pPoli([-12, -40, -9, -54, 9, -54, 12, -40]), '#2c2440', lin, 4); linea(g, [-17, -40, 17, -40], lin, 6);
  },
  luna(g, t, e) { // Cangrejo Cráter
    const lin = '#1a1438';
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) miembro(g, [s * 22, 12 + i * 7, s * (38 + i * 2), 14 + i * 10 + sen(t * 6 + i) * 2, s * (36 + i * 3), 26 + i * 10], lin, '#8a80c0', 4.5);
      const a = e === 'duerme' ? 0 : abs(sen(t * 3 + s)) * 0.35;
      miembro(g, [s * 24, 0, s * 38, -8, s * 36, -22], lin, '#8a80c0', 7);
      for (const k of [-1, 1]) { g.save(); g.translate(s * 36, -26); g.rotate(s * k * a); vol(g, pBlando([0, 8, k * 16, -2, k * 9, -22, k, -22, k * 6, -8, 0, -2]), '#c8c2ee', lin, 5); g.restore(); }
    }
    vol(g, pBlando([0, -18, 28, -12, 36, 12, 22, 30, 0, 33, -22, 30, -36, 12, -28, -12]), '#a49cd4', lin, 11, { textura: (q) => { for (const [x, y, r] of [[-20, -4, 7], [22, 14, 6], [4, -12, 4], [-24, 18, 4]]) { disco(q, x, y, r, '#6a62a0'); disco(q, x + 1, y + 1.5, r * 0.7, '#8a82bc'); } } });
    for (const s of [-1, 1]) miembro(g, [s * 9, -12, s * 12, -30], lin, '#a49cd4', 4);
    caraG(g, e, t, 0, -33, 12, 7.5, lin, '#a0e8ff');
    bocaG(g, e, t, 0, 12, 13, lin, 5);
  },
  bostezo(g, t, e) { // La Gran Boca: un bostezo con patas, gorro de dormir y garganta sin fondo
    const lin = '#0e0320', duerme = e === 'duerme', herido = e === 'herido', venc = e === 'vencido';
    const resp = sen(t * (duerme ? 1.6 : 2.6)), abre = duerme ? 0.16 + resp * 0.04 : herido ? 0.55 : venc ? 0.3 : 0.86 + resp * 0.14;
    halo(g, 0, 0, 72, '#8a40c8', 0.55);
    for (const s of [-1, 1]) { miembro(g, [s * 30, 30, s * 40, 44], lin, '#4a2478', 11); vol(g, pElipse(s * 43, 46, 12, 7), '#6a38a0', lin, 4); }
    // cuerpo bulboso con volumen: base, panza clara y bultos
    const cuerpo = pBlando([0, -40, 28, -36, 45, -14, 47, 16, 32, 37, 0, 44, -32, 37, -47, 16, -45, -14, -28, -36]);
    vol(g, cuerpo, '#5a2e92', lin, 17, { claro: '#a870e0', rim: '#c890ff', textura: (q) => { for (const [x, y, r] of [[-36, 6, 5], [-30, 22, 3.4], [38, -4, 4.4], [34, 24, 3], [-20, -30, 2.6]]) { disco(q, x, y, r, '#3a1866'); disco(q, x - 1, y - 1.2, r * 0.6, '#7a48b8'); } } });
    for (const s of [-1, 1]) { miembro(g, [s * 40, 2, s * 52, 14 + resp * 2, s * 44, 26], lin, '#6a38a0', 9); for (const k of [-1, 0, 1]) miembro(g, [s * 44, 26, s * (44 + k * 5 - 3), 33], lin, '#c8ff5a', 2.4); }
    // labios y garganta
    const y0 = 0, h = 6 + abre * 34, w = 30 + abre * 6;
    const boca = new Path2D(); boca.moveTo(-w, y0 + 4); boca.bezierCurveTo(-w * 0.7, y0 - 6 - abre * 4, w * 0.7, y0 - 6 - abre * 4, w, y0 + 4); boca.bezierCurveTo(w * 0.85, y0 + h, -w * 0.85, y0 + h, -w, y0 + 4); boca.closePath();
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = lin; g.stroke(boca); g.lineWidth = 9; g.strokeStyle = '#e060b8'; g.stroke(boca); g.lineWidth = 2.4; g.strokeStyle = '#ffb0e0'; g.save(); g.translate(-0.8, -1.8); g.stroke(boca); g.restore();
    g.fillStyle = '#5a0c38'; g.fill(boca);
    g.save(); g.clip(boca);
    for (const [r, c] of [[0.82, '#3c0628'], [0.6, '#22031a'], [0.38, '#0a000c']]) disco(g, 0, y0 + h * 0.3, w * r, c);
    if (abre > 0.3) { halo(g, 0, y0 + h * 0.3, 9, '#c8ff5a', 0.9); vol(g, pElipse(sen(t * 3) * 3, y0 + h * 0.84, w * 0.52, h * 0.24), '#ff5f8e', '#4a0424', 5); linea(g, [0, y0 + h * 0.7, sen(t * 3) * 3, y0 + h * 0.96], '#b8285a', 2); }
    const colm = (x, y, a, L) => vol(g, pPoli([x - a, y, x + a, y, x + a * 0.15, y + L]), '#fff4dc', '#4a1830', 3);
    for (const [x, L] of [[-24, 9], [-13, 14], [0, 8], [12, 15], [24, 10]]) colm(x, y0 - 4 - abre * 3 + Math.abs(x) * 0.12, 5.2, L * (0.4 + abre * 0.6));
    for (const [x, L] of [[-19, 9], [-6, 6], [8, 10], [20, 7]]) colm(x, y0 + h * 0.86 - Math.abs(x) * 0.22, 4.6, -L * (0.4 + abre * 0.6));
    g.restore();
    if (!venc && abre > 0.4) { const u = (t * 0.6) % 1; g.fillStyle = 'rgba(200,240,255,.9)'; g.fill(pBlando([w * 0.66, y0 + h * 0.6, w * 0.66 + 2.4, y0 + h * 0.75 + u * 8, w * 0.66, y0 + h * 0.8 + u * 10, w * 0.66 - 2.4, y0 + h * 0.75 + u * 8])); }
    // ojos pesados, con párpado
    caraG(g, e, t, 0, -21, 15, 10.5, lin, '#c8ff5a');
    if (!duerme && !herido && !venc) for (const s of [-1, 1]) { const p = new Path2D(); p.moveTo(s * 3, -24); p.quadraticCurveTo(s * 14, -30, s * 27, -24); p.lineTo(s * 28, -34); p.quadraticCurveTo(s * 14, -39, s * 2, -30); p.closePath(); vol(g, p, '#6a38a0', lin, 3); }
    // gorro de dormir
    const gorro = new Path2D(); gorro.moveTo(-24, -34); gorro.bezierCurveTo(-16, -62, 20, -66, 40, -48 + resp * 2); gorro.quadraticCurveTo(28, -52, 22, -34); gorro.quadraticCurveTo(0, -42, -24, -34);
    vol(g, gorro, '#3a78d8', '#0c1448', 7, { textura: (q) => { for (const x of [-14, 4, 22]) linea(q, [x, -66, x + 8, -30], '#e8f0ff', 4); } });
    vol(g, pElipse(-1, -35, 25, 5.5), '#fff4e0', '#0c1448', 3); vol(g, pCirculo(41, -46 + resp * 2, 7), '#fff4e0', '#0c1448', 4);
  },
};
// copias teñidas de una pintura (una vez cada una: nada de ctx.filter por cuadro)
const tintes = new WeakMap();
function tenida(img, color) {
  let m = tintes.get(img); if (!m) tintes.set(img, m = new Map());
  let c = m.get(color);
  if (!c) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
    const q = c.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = color; q.fillRect(0, 0, w, h); m.set(color, c);
  }
  return c;
}
/** Guardián centrado; tam = ancho aproximado en px (~4 celdas). o: {estado:'activo'|'duerme'|'herido'|'furioso'|'vencido'} */
const GESTOS = new Map(); // por mundo: cuándo atacó y cuándo recibió
/** Encogerse antes de atacar (o.aviso 0..1), saltar al soltar el golpe y recular al recibirlo. */
function gestoGuardian(g, t, mundo, e, aviso) {
  let m = GESTOS.get(mundo);
  if (!m || t < m.t || t - m.t > 0.3) m = { t, aviso: 0, ataca: -9, herido: -9, e };
  if (m.aviso > 0.6 && !aviso) m.ataca = t;
  if (e === 'herido' && m.e !== 'herido') m.herido = t;
  m.t = t; m.aviso = aviso || 0; m.e = e; GESTOS.set(mundo, m);
  const h = (t - m.herido) / 0.35, s = (t - m.ataca) / 0.3;
  let ex = 1, ey = 1, dy = 0, giro = 0;
  if (h >= 0 && h < 1) { const k = 1 - h; ex = 1 + 0.22 * k; ey = 1 - 0.2 * k; dy = -10 * sen(h * Math.PI); giro = 0.22 * k * sen(h * 14); }
  else if (s >= 0 && s < 1) { const k = sen(s * Math.PI); ex = 1 - 0.1 * k; ey = 1 + 0.2 * k; dy = -16 * k; }
  else if (aviso) { ex = 1 + 0.14 * aviso; ey = 1 - 0.16 * aviso; giro = sen(t * 40) * 0.03 * aviso; }
  g.translate(0, 46 + dy); g.rotate(giro); g.scale(ex, ey); g.translate(0, -46);
}
export function guardian(g, x, y, tam, t = 0, o = NADA) {
  const f = GUARDIAN[o.mundo] || GUARDIAN.huerto, e = o.estado || (o.herido ? 'herido' : 'activo');
  const pintada = imagen(`guardian_${o.mundo}`);
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100); g.lineJoin = g.lineCap = 'round';
  sombraSuave(g, 6, 12, 58, 52, 0.45);
  if (e !== 'duerme' && e !== 'vencido') { gestoGuardian(g, t, o.mundo, e, o.aviso); if (o.aviso) halo(g, 0, 0, 74, '#ffd23a', 0.75 * o.aviso); }
  if (e === 'herido') { g.translate(sen(t * 55) * 3, 0); halo(g, 0, 0, 66, '#ffffff', (t * 12) % 2 < 1 ? 0.9 : 0.2); }
  if (e === 'vencido') { g.rotate(sen(t * 2) * 0.12); g.scale(1, 0.92); }
  if (pintada) {
    const furia = e === 'furioso', r = e === 'duerme' ? sen(t * 1.6) * 0.025 : sen(t * (furia ? 9 : 3)) * (furia ? 0.05 : 0.035);
    const sacude = e === 'herido' ? sen(t * 50) * 3 : furia ? sen(t * 31) * 1.2 : 0;
    g.save(); g.translate(sacude, 46 - (e === 'activo' ? Math.abs(sen(t * 1.5)) * 2 : 0)); g.scale(1 - r, 1 + r); g.rotate(e === 'vencido' ? 0.18 : e === 'herido' ? sen(t * 24) * 0.07 : sen(t * 1.5) * 0.02);
    const capa = e === 'duerme' || e === 'vencido' ? tenida(pintada, 'rgba(30,14,52,.42)') : e === 'herido' && (t * 12) % 2 < 1 ? tenida(pintada, 'rgba(255,255,255,.75)') : pintada;
    // extremidades articuladas: dormido apenas se mece, furioso bate al doble
    const fuerza = e === 'duerme' ? 0.18 : e === 'vencido' ? 0.12 : furia ? 1.25 : 1;
    const u = (t * (furia ? 1.4 : e === 'herido' ? 2.2 : e === 'duerme' ? 0.3 : 0.75)) % 1;
    const anima = (img) => pintaArticulado(g, img, `guardian_${ARTICULACIONES[`guardian_${o.mundo}`] ? o.mundo : 'huerto'}`, -55, -96, 110, 100, u, fuerza);
    anima(capa);
    if (furia) { const a0 = g.globalAlpha; g.globalAlpha = a0 * (0.6 + sen(t * 9) * 0.4); anima(tenida(pintada, 'rgba(255,40,30,.45)')); g.globalAlpha = a0; }
    g.restore();
    if (furia) { g.save(); g.translate(36, -38); const k = 1 + sen(t * 9) * 0.15; g.scale(k, k); for (const c of [['#2a0616', 6], ['#ff4a3a', 3]]) { g.strokeStyle = c[0]; g.lineWidth = c[1]; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(3, -10); g.quadraticCurveTo(3, -3, 10, -3); g.stroke(); g.rotate(Math.PI / 2); } } g.restore(); }
  } else f(g, t, e === 'furioso' ? 'activo' : e);
  if (e === 'duerme') zzz(g, 30, -30, 8, t);
  if (e === 'vencido') for (let i = 0; i < 3; i++) { const a = t * 4 + (i * TAU) / 3; vol(g, estrella(cos(a) * 24, -44 + sen(a) * 7, 7), '#ffe04a', '#6a3404', 2); }
  // la vida no va sobre el guardián (tapaba al jugador): es la barra fija del marcador
  g.restore();
}

// ---------- corazones de planeta ----------
const CORAZON = { huerto: ['#ff4f6e', '#4fae3a'], cristal: ['#4fd8ff', '#c9a2ff'], panal: ['#ffb51f', '#7a3a0e'], mar: ['#2fd8b8', '#ff7a90'], fragua: ['#ff5a1c', '#5a2430'], reloj: ['#e8a83a', '#4fe0c8'], luna: ['#c8d8ff', '#8a80c0'], bostezo: ['#c060ff', '#c8ff5a'] };
export const pCorazon = (s) => { const p = new Path2D(); p.moveTo(0, s * 0.92); p.bezierCurveTo(-s * 1.55, -s * 0.05, -s * 0.85, -s * 1.18, 0, -s * 0.46); p.bezierCurveTo(s * 0.85, -s * 1.18, s * 1.55, -s * 0.05, 0, s * 0.92); p.closePath(); return p; };
/** Corazón del mundo; tam = ancho en px. o: {mundo, despierto, progreso:0..1, color (planetas generados)} */
export function corazon(g, x, y, tam, t = 0, o = NADA) {
  const mundo = o.mundo;
  let [c, c2] = CORAZON[mundo] || CORAZON.huerto;
  if (o.color) { c = o.color; c2 = o.color2 || c2; }
  const d = !!o.despierto, pr = o.progreso || 0;
  const fase = (t * (d ? 1.5 : 0.45)) % 1, late = d ? Math.exp(-fase * 7) * 0.11 + (fase > 0.25 ? Math.exp(-(fase - 0.25) * 9) * 0.07 : 0) : sen(fase * TAU) * 0.025;
  const col = d ? c : mezcla(c, '#3a3050', 0.62), lin = sombra(col, 0.75);
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100); g.lineJoin = g.lineCap = 'round';
  if (d) {
    halo(g, 0, 0, 105, c, 0.95);
    g.save(); g.rotate(t * 0.35); g.fillStyle = 'rgba(255,246,192,.3)'; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fill(pPoli([0, 0, -7, -92, 7, -92])); } g.restore();
  } else halo(g, 0, 0, 80, col, 0.4 + pr * 0.5);
  for (let i = 0; i < 10; i++) { // nido propio del mundo
    const a = (i / 10) * TAU + 0.3;
    g.save(); g.translate(cos(a) * 47, sen(a) * 43 + 3); g.rotate(a + Math.PI / 2);
    if (mundo === 'cristal' || mundo === 'fragua') vol(g, pPoli([-7, 4, -3, -14 - (i % 3) * 3, 3, -14 - (i % 3) * 3, 7, 4]), c2, lin, 3);
    else if (mundo === 'panal') { const p = []; for (let k = 0; k < 6; k++) p.push(cos((k / 6) * TAU) * 9, sen((k / 6) * TAU) * 9); vol(g, pPoli(p), '#c98a1a', lin, 3); }
    else if (mundo === 'reloj') vol(g, estrella(0, 0, 11, 8, 0.72), '#b98538', lin, 3);
    else if (mundo === 'luna') vol(g, pElipse(0, 0, 10, 7), c2, lin, 3);
    else { g.beginPath(); g.moveTo(-15, 2); g.quadraticCurveTo(0, -12 - (i % 2) * 6, 15, 4); g.strokeStyle = lin; g.lineWidth = 9; g.stroke(); g.strokeStyle = mundo === 'huerto' ? '#9a6a3a' : c2; g.lineWidth = 5; g.stroke(); if (i % 2) vol(g, pElipse(0, -11, 6, 3.6, -0.5), c2, lin, 2); }
    g.restore();
  }
  g.save(); g.scale(1 + late, 1 + late * 0.8);
  vol(g, pCorazon(40), col, lin, 12, { claro: mezcla(col, '#ffffff', 0.35) });
  if (pr > 0) for (let i = 0; i < Math.ceil(pr * 5); i++) { const a = i * 1.9 + 0.5; const p = [cos(a) * 34, sen(a) * 28, cos(a + 0.3) * 20, sen(a + 0.3) * 16, cos(a) * 10, sen(a) * 8]; linea(g, p, 'rgba(255,246,192,.5)', 6); linea(g, p, '#fff', 2); }
  destello(g, -22, -16, 8, d ? 0.95 : 0.4);
  if (d) { for (const s of [-1, 1]) { ojo(g, s * 13, -3, 7.5, 0, 0, 'feliz', s, lin); disco(g, s * 24, 9, 5, 'rgba(255,255,255,.35)'); } bocaG(g, 'activo', 0, 0, 9, 10, lin, 2); }
  else { for (const s of [-1, 1]) ojo(g, s * 13, -2, 7, 0, 0, 'cerrado', s, lin); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 15, 3 + sen(t * TAU * 0.45), 0, TAU); g.stroke(); }
  g.restore();
  if (!d) zzz(g, 24, -30, 8, t);
  else for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; g.globalAlpha = 1 - u; g.save(); g.translate(sen(i * 2.4) * 55, 20 - u * 80); vol(g, pCorazon(5), '#fff0f6', c, 2); g.restore(); g.globalAlpha = 1; }
  g.restore();
}
