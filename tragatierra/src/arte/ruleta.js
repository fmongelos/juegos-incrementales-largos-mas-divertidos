// La Ruleta del Topo: rueda de feria de madriguera (madera, bombillas y el topo feriante).
import { TAU, TINTA, mezcla, pieza, disco, linea, halo, sombraSuave, sprite, estampa, estampaGirada, pCirculo, pElipse, pPoli, pBlando, estrella, destello } from './materiales.js';
import { ojo } from './personajes.js';
import { imagen } from './imagenes.js';

const sen = Math.sin, cos = Math.cos, NADA = {};
export const PREMIOS = {
  gemas: { color: '#4fd8ff', nombre: 'Gemas' }, mineral: { color: '#ffa53d', nombre: 'Mineral' },
  mutacion: { color: '#b86aff', nombre: 'Mutación' }, especial: { color: '#ff4f86', nombre: 'Especial' },
};
/** Reparto por defecto (diseño v1.4). La partida pasa el suyo en o.sectores: [{tipo, p}]. */
export const SECTORES = [{ tipo: 'gemas', p: 40 }, { tipo: 'mineral', p: 35 }, { tipo: 'mutacion', p: 17 }, { tipo: 'especial', p: 8 }];
/** Normaliza y reparte el círculo en proporción a la probabilidad real. */
function cortes(S) {
  const l = S.map((s) => (typeof s === 'string' ? { tipo: s, p: 1 } : { tipo: s.tipo || s.id, p: s.p ?? s.prob ?? s.peso ?? 1 }));
  const total = l.reduce((a, s) => a + s.p, 0) || 1;
  let a = 0;
  for (const s of l) { s.a0 = a; a += (s.p / total) * TAU; s.a1 = a; if (!PREMIOS[s.tipo]) s.tipo = 'especial'; }
  return l;
}
function icono(q, tipo) {
  const v = (p, c, l, d = 4) => pieza(q, p, { color: c, contorno: l, grosor: 2.5, d });
  if (tipo === 'gemas') { v(pPoli([0, -13, 12, -3, 0, 14, -12, -3]), '#e8fcff', '#06324a'); linea(q, [-12, -3, 12, -3], '#06324a', 1.5); }
  else if (tipo === 'mineral') { v(pPoli([-12, 8, -8, -8, 2, -13, 12, -4, 11, 10, -2, 13]), '#ffe4a0', '#5a2a04'); destello(q, -3, -5, 3, 1); }
  else if (tipo === 'mutacion') { v(pBlando([0, -13, 11, -6, 12, 6, 0, 13, -12, 6, -11, -6]), '#f0d8ff', '#2a0650'); disco(q, -4, -2, 3.5, '#8a3ae0'); disco(q, 5, 4, 2.6, '#8a3ae0'); }
  else v(estrella(0, 0, 15, 5, 0.48), '#fff2a0', '#5a2a04');
}
/** Giro que deja el centro del sector i bajo el puntero. */
export const anguloDe = (i, sectores = SECTORES) => { const c = cortes(sectores)[i]; return -(c.a0 + c.a1) / 2; };
const farolillo = (g, x, y, r, on) => {
  if (on) halo(g, x, y, r * 2.6, '#ffc24a', 0.75);
  linea(g, [x, y - r * 1.5, x, y - r], TINTA, 2);
  pieza(g, pElipse(x, y, r * 0.85, r), { color: on ? '#ffb02e' : '#c85a2a', contorno: TINTA, grosor: 1.8, d: r * 0.35, rim: 0 });
  linea(g, [x - r * 0.6, y - r, x + r * 0.6, y - r], '#6a3a1a', r * 0.4); linea(g, [x - r * 0.5, y + r, x + r * 0.5, y + r], '#6a3a1a', r * 0.35);
};
/**
 * o: {ang (giro en radianes), sectores:[{tipo,p}], encendido (farolillos rápidos), gana (índice resaltado)}.
 */
export function ruleta(g, x, y, radio, t, o = NADA) {
  const S = cortes(o.sectores || SECTORES), R = Math.round(radio), ang = o.ang || 0, clave = S.map((s) => s.tipo + Math.round(s.p * 100)).join();
  sombraSuave(g, x + R * 0.08, y + R * 0.14, R * 1.2, R * 1.2, 0.45);
  const aro = sprite(`rul|aro|${R}`, R * 2.7, R * 2.7, (q) => {
    pieza(q, pCirculo(0, 0, R * 1.14), { color: '#9a5f30', contorno: TINTA, grosor: 3, d: R * 0.09 });
    for (let i = 0; i < 9; i++) { const u = (i / 9) * TAU + 0.3, p = []; for (let k = 0; k <= 6; k++) { const w = u + k * 0.14, rr = R * (1.08 + sen(k * 2.1 + i) * 0.09); p.push(cos(w) * rr, sen(w) * rr); } linea(q, p, TINTA, R * 0.085); linea(q, p, '#6e4222', R * 0.05); pieza(q, pElipse(p[12] + cos(u) * R * 0.04, p[13] + sen(u) * R * 0.04, R * 0.06, R * 0.032, u + 1.4), { color: '#6ab83a', contorno: TINTA, grosor: 1.5, d: 2, rim: 0 }); }
    pieza(q, pCirculo(0, 0, R), { color: '#d8a05a', contorno: TINTA, grosor: 2, d: R * 0.05 });
  });
  estampa(g, aro, x, y);
  const disc = sprite(`rul|disco|${R}|${clave}`, R * 2.05, R * 2.05, (q) => {
    S.forEach((s, i) => {
      const a0 = -Math.PI / 2 + s.a0, a1 = -Math.PI / 2 + s.a1, medio = (s.a0 + s.a1) / 2, p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, R * 0.94, a0, a1); p.closePath();
      q.fillStyle = i % 2 ? mezcla(PREMIOS[s.tipo].color, '#1d0926', 0.18) : PREMIOS[s.tipo].color; q.fill(p); q.strokeStyle = TINTA; q.lineWidth = 2.5; q.stroke(p);
      const k = (R / 110) * Math.min(1, (s.a1 - s.a0) * 1.7);
      q.save(); q.rotate(medio); q.translate(0, -R * 0.68); q.scale(k, k); icono(q, s.tipo); q.restore();
      disco(q, cos(a0) * R * 0.9, sen(a0) * R * 0.9, R * 0.035, '#fff4e0');
    });
  });
  estampaGirada(g, disc, x, y, ang);
  const gana = o.gana !== undefined && S[o.gana];
  if (gana) { g.save(); g.globalAlpha = 0.35 + 0.3 * sen(t * 9); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.94, -Math.PI / 2 + gana.a0 + ang, -Math.PI / 2 + gana.a1 + ang); g.fill(); g.restore(); }
  const vel = o.encendido ? 9 : 1.5;
  for (let i = 0; i < 8; i++) { const u = ((i + 0.5) / 8) * TAU; farolillo(g, x + cos(u) * R * 1.13, y + sen(u) * R * 1.13 + sen(t * 2 + i) * 1.5, R * 0.075, (i + Math.floor(t * vel)) % 2 === 0); }
  // eje: el topo feriante
  const cara = imagen('tend_feria'); // la cara pintada del topo feriante
  const eje = sprite(`rul|eje|${R}|${cara ? 'p' : ''}`, R * 0.9, R * 0.9, (q) => {
    q.scale(R / 100, R / 100); pieza(q, pCirculo(0, 0, 28), { color: cara ? '#ffe9b0' : '#8a5a44', contorno: TINTA, grosor: 3, d: 9 });
    if (cara) { const w = cara.naturalWidth, h = cara.naturalHeight; q.drawImage(cara, w * 0.17, 0, w * 0.83, h * 0.56, -32, -35, 64, (64 * h * 0.56) / (w * 0.83)); return; }
    for (const s of [-1, 1]) ojo(q, s * 10, -6, 7, 0, 0.2, '', s, '#2a0f08');
    pieza(q, pElipse(0, 7, 10, 7), { color: '#ff9a90', contorno: '#2a0f08', grosor: 2, d: 3 });
    pieza(q, pElipse(0, -20, 28, 7), { color: '#e8c060', contorno: TINTA, grosor: 2.5, d: 3 }); pieza(q, pBlando([-14, -22, -10, -38, 10, -38, 14, -22]), { color: '#e8c060', contorno: TINTA, grosor: 2.5, d: 4 }); linea(q, [-13, -26, 13, -26], '#4a9a3a', 4);
  });
  estampa(g, eje, x, y);
  // puntero: colmillo tallado que rebota en los clavos
  const toque = o.encendido ? Math.abs(sen(ang * 7)) * 0.3 : 0;
  g.save(); g.translate(x, y - R * 1.17); g.rotate(-toque); pieza(g, pPoli([-R * 0.14, -R * 0.08, R * 0.14, -R * 0.08, 0, R * 0.31]), { color: '#fffaf0', contorno: TINTA, grosor: 3, d: R * 0.06 }); disco(g, 0, -R * 0.04, R * 0.045, '#8a5a3a'); g.restore();
}
export function galeria({ escena }) {
  escena('ruleta', 'Ruleta del Topo · parada y girando', 390, 620, (g, t) => {
    g.fillStyle = '#4a2a5a'; g.fillRect(0, 0, 390, 620);
    ruleta(g, 195, 170, 126, t, { ang: anguloDe(3), gana: 3 });
    ruleta(g, 195, 470, 108, t, { ang: t * 5, encendido: true });
  });
}
