// La Ruleta del Topo: rueda de feria de madriguera (madera, bombillas y el topo feriante).
import { TAU, TINTA, mezcla, pieza, disco, linea, halo, sombraSuave, sprite, estampa, estampaGirada, pCirculo, pElipse, pPoli, pBlando, estrella, destello } from './materiales.js';
import { ojo } from './personajes.js';

const sen = Math.sin, cos = Math.cos, NADA = {};
export const PREMIOS = {
  gemas: { color: '#4fd8ff', nombre: 'Gemas' }, mineral: { color: '#ffa53d', nombre: 'Mineral' },
  mutacion: { color: '#b86aff', nombre: 'Mutación' }, especial: { color: '#ff4f86', nombre: 'Especial' },
};
/** Reparto por defecto de los 10 sectores (el tamaño NO indica probabilidad: se enseña aparte). */
export const SECTORES = ['gemas', 'mineral', 'gemas', 'mutacion', 'mineral', 'gemas', 'especial', 'mineral', 'gemas', 'mutacion'];
function icono(q, tipo) {
  const v = (p, c, l, d = 4) => pieza(q, p, { color: c, contorno: l, grosor: 2.5, d });
  if (tipo === 'gemas') { v(pPoli([0, -13, 12, -3, 0, 14, -12, -3]), '#e8fcff', '#06324a'); linea(q, [-12, -3, 12, -3], '#06324a', 1.5); }
  else if (tipo === 'mineral') { v(pPoli([-12, 8, -8, -8, 2, -13, 12, -4, 11, 10, -2, 13]), '#ffe4a0', '#5a2a04'); destello(q, -3, -5, 3, 1); }
  else if (tipo === 'mutacion') { v(pBlando([0, -13, 11, -6, 12, 6, 0, 13, -12, 6, -11, -6]), '#f0d8ff', '#2a0650'); disco(q, -4, -2, 3.5, '#8a3ae0'); disco(q, 5, 4, 2.6, '#8a3ae0'); }
  else v(estrella(0, 0, 15, 5, 0.48), '#fff2a0', '#5a2a04');
}
/**
 * o: {ang (giro en radianes), sectores, encendido (bombillas rápidas), gana (índice resaltado)}.
 * El sector i queda bajo el puntero cuando ang = anguloDe(i, n).
 */
export const anguloDe = (i, n = SECTORES.length) => -((i + 0.5) / n) * TAU;
export function ruleta(g, x, y, radio, t, o = NADA) {
  const S = o.sectores || SECTORES, n = S.length, R = Math.round(radio), a = TAU / n, ang = o.ang || 0;
  sombraSuave(g, x + R * 0.08, y + R * 0.14, R * 1.2, R * 1.2, 0.45);
  const aro = sprite(`rul|aro|${R}`, R * 2.5, R * 2.5, (q) => { pieza(q, pCirculo(0, 0, R * 1.15), { color: '#b0723a', contorno: TINTA, grosor: 3, d: R * 0.09 }); pieza(q, pCirculo(0, 0, R * 1.01), { color: '#ffc23d', contorno: TINTA, grosor: 2, d: R * 0.05 }); });
  estampa(g, aro, x, y);
  const disc = sprite(`rul|disco|${R}|${S.join()}`, R * 2.05, R * 2.05, (q) => {
    S.forEach((tipo, i) => {
      const a0 = -Math.PI / 2 + i * a, p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, R * 0.95, a0, a0 + a); p.closePath();
      q.fillStyle = i % 2 ? mezcla(PREMIOS[tipo].color, '#1d0926', 0.18) : PREMIOS[tipo].color; q.fill(p); q.strokeStyle = TINTA; q.lineWidth = 2.5; q.stroke(p);
      q.save(); q.rotate(i * a + a / 2); q.translate(0, -R * 0.68); q.scale(R / 110, R / 110); icono(q, tipo); q.restore();
      disco(q, cos(a0) * R * 0.91, sen(a0) * R * 0.91, R * 0.035, '#fff4e0');
    });
  });
  estampaGirada(g, disc, x, y, ang);
  if (o.gana !== undefined) { const a0 = -Math.PI / 2 + o.gana * a + ang; g.save(); g.globalAlpha = 0.35 + 0.3 * sen(t * 9); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.95, a0, a0 + a); g.fill(); g.restore(); }
  const vel = o.encendido ? 12 : 2;
  for (let i = 0; i < 16; i++) { const u = (i / 16) * TAU, bx = x + cos(u) * R * 1.08, by = y + sen(u) * R * 1.08, on = ((i + Math.floor(t * vel)) % 2) === 0; if (on) halo(g, bx, by, R * 0.14, '#fff27a', 0.9); disco(g, bx, by, R * 0.055, TINTA); disco(g, bx, by, R * 0.04, on ? '#fff6b0' : '#c87a2a'); }
  // eje: el topo feriante
  const eje = sprite(`rul|eje|${R}`, R * 0.9, R * 0.9, (q) => {
    q.scale(R / 100, R / 100); pieza(q, pCirculo(0, 0, 30), { color: '#8a5a44', contorno: TINTA, grosor: 3, d: 9 });
    for (const s of [-1, 1]) ojo(q, s * 10, -6, 7, 0, 0.2, '', s, '#2a0f08');
    pieza(q, pElipse(0, 7, 10, 7), { color: '#ff9a90', contorno: '#2a0f08', grosor: 2, d: 3 });
    pieza(q, pElipse(0, -22, 26, 6), { color: '#ff4f6a', contorno: TINTA, grosor: 2.5, d: 3 }); pieza(q, pBlando([-14, -24, -10, -41, 10, -41, 14, -24]), { color: '#ff4f6a', contorno: TINTA, grosor: 2.5, d: 4 }); linea(q, [-13, -28, 13, -28], '#fff4e0', 4);
  });
  estampa(g, eje, x, y);
  // puntero: colmillo que rebota en los clavos
  const toque = o.encendido ? Math.abs(sen(ang * n * 0.5)) * 0.35 : 0;
  g.save(); g.translate(x, y - R * 1.17); g.rotate(-toque); pieza(g, pPoli([-R * 0.14, -R * 0.08, R * 0.14, -R * 0.08, 0, R * 0.31]), { color: '#fffaf0', contorno: TINTA, grosor: 3, d: R * 0.06 }); disco(g, 0, -R * 0.04, R * 0.045, '#ff4f86'); g.restore();
}
export function galeria({ escena }) {
  escena('ruleta', 'Ruleta del Topo · parada y girando', 390, 620, (g, t) => {
    g.fillStyle = '#4a2a5a'; g.fillRect(0, 0, 390, 620);
    ruleta(g, 195, 170, 130, t, { ang: anguloDe(6), gana: 6 });
    ruleta(g, 195, 470, 110, t, { ang: t * 5, encendido: true });
  });
}
