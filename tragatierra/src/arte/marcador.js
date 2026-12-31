// Piezas del marcador dibujadas por Arte: la barra fija del guardián y el botón de habilidad con su carga.
// Se pintan en un lienzo propio (origen arriba a la izquierda); contrato en docs/tragatierra/10-reparto-entrega-1.md.
import { TAU, TINTA, disco } from './materiales.js';
import { icono } from './iconos.js';

const HABILIDAD = { mordi: 'mandibula', bolo: 'trituradora', hilda: 'patas', zumbo: 'rayo', perla: 'joyero', brasa: 'energia', tictac: 'ritmo', nox: 'olfato' };

function caja(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** Barra del guardián en w×h (p. ej. 300×44). o: {nombre, vida, vidaMax, golpe: 0..1 destello del último golpe} */
export function barraGuardian(g, w, h, o) {
  const max = Math.max(1, o.vidaMax || 3), y = h * 0.52, alto = h - y - 3, x = 8, an = w - 16, hueco = 3, t = (an - hueco * (max - 1)) / max;
  g.save();
  g.fillStyle = TINTA; caja(g, 0, 0, w, h, h * 0.28); g.fill();
  g.fillStyle = '#fff3d6'; g.font = `900 ${Math.round(h * 0.34)}px Rubik,system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.nombre || 'Guardián', w / 2, h * 0.29, an);
  for (let i = 0; i < max; i++) {
    const px = x + i * (t + hueco);
    g.fillStyle = i < o.vida ? (o.vida === 1 ? '#ff5a2a' : '#ff3b78') : '#3a2440'; caja(g, px, y, t, alto, Math.min(5, t / 2)); g.fill();
    if (i < o.vida) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px + 2, y + 2, Math.max(0, t - 4), alto * 0.28); }
  }
  if (o.golpe > 0) { g.globalAlpha = Math.min(1, o.golpe) * 0.7; g.fillStyle = '#fff'; caja(g, 0, 0, w, h, h * 0.28); g.fill(); }
  g.restore();
}

/** Botón de habilidad de lado `tam`. o: {id (personaje), carga: 0..1, t}. Icono en color; el anillo se llena. */
export function botonHabilidad(g, tam, o) {
  const c = tam / 2, carga = Math.max(0, Math.min(1, o.carga || 0)), lista = carga >= 1, late = lista ? 1 + Math.sin((o.t || 0) * 7) * 0.05 : 1, r = c * 0.86;
  g.save(); g.translate(c, c); g.scale(late, late);
  disco(g, 0, 0, r + c * 0.1, TINTA);
  disco(g, 0, 0, r - c * 0.12, lista ? '#e6368c' : '#3d2a66');
  g.lineWidth = c * 0.16; g.lineCap = 'round';
  g.strokeStyle = '#5a4488'; g.beginPath(); g.arc(0, 0, r - c * 0.04, 0, TAU); g.stroke();
  if (carga > 0) { g.strokeStyle = lista ? '#fff27a' : '#ffb02a'; g.beginPath(); g.arc(0, 0, r - c * 0.04, -TAU / 4, -TAU / 4 + TAU * carga); g.stroke(); }
  g.globalAlpha = lista ? 1 : 0.85; icono(g, HABILIDAD[o.id] || 'mandibula', 0, 0, tam * 0.56, { brillo: lista });
  g.restore();
}
