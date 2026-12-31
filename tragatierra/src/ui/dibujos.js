// Escenas compartidas por las pantallas: planetas, cuevas de la madriguera y recompensas.
import { TAU, TINTA, mezcla, halo, disco, pieza, pCirculo, pElipse, pBlando, superficie, sombraSuave } from '../arte/materiales.js';
import { MUNDOS as ARTE, dibujaGema } from '../arte/mundos.js';
import { corazon, pCorazon } from '../arte/criaturas-mundo.js';

export const ORDEN_MUNDOS = ['huerto', 'cristal', 'panal', 'mar', 'fragua', 'reloj', 'luna', 'bostezo'];

export function planeta(g, x, y, r, t, id, { despierto = false, bloqueado = false } = {}) {
  const A = ARTE[id] || ARTE.huerto, cols = A.estratos;
  if (despierto) halo(g, x, y, r * 1.8, A.acento, 0.8);
  pieza(g, pCirculo(x, y, r), { color: cols[0][0], contorno: TINTA, grosor: 3, d: r * 0.3, textura: (q) => {
    for (let k = 1; k < 4; k++) disco(q, x, y, r * (1 - k * 0.22), cols[k][0]);
    for (let i = 0; i < 9; i++) disco(q, x + Math.cos(i * 2.4) * r * (0.35 + (i % 3) * 0.2), y + Math.sin(i * 2.4) * r * (0.35 + (i % 3) * 0.2), r * 0.06, A.gema[i % 2]);
  } });
  if (bloqueado) { g.fillStyle = '#14052ab0'; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fill(); }
  else corazon(g, x, y, r * 0.95, t, { mundo: id, despierto });
}

/** Cueva excavada en tierra: el hueco de cada sitio de la Madriguera. */
export function cueva(g, w, h, color = '#6a3a5a', semilla = 1) {
  g.fillStyle = '#7a4a30'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) disco(g, (i * 47 * semilla) % w, (i * 29 + semilla * 13) % h, 1.5 + (i % 4), i % 2 ? '#8f5a38' : '#63391f');
  const p = [8, h * 0.5, 14, 14, w * 0.3, 6, w * 0.65, 10, w - 12, 12, w - 6, h * 0.45, w - 12, h - 10, w * 0.55, h - 5, w * 0.2, h - 9, 10, h - 16];
  const f = pBlando(p);
  g.strokeStyle = '#3a1c14'; g.lineWidth = 8; g.stroke(f);
  g.save(); g.clip(f);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, mezcla(color, '#000000', 0.45)); gr.addColorStop(1, color); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = mezcla(color, '#000000', 0.25); g.fillRect(0, h * 0.78, w, h); g.fillStyle = mezcla(color, '#ffffff', 0.15); g.fillRect(0, h * 0.78, w, 3);
  g.restore();
}
/** Farolillos y setas: la casa se llena según despiertan corazones. */
export function adornos(g, w, h, t, nivel) {
  for (let i = 0; i < Math.min(3, 1 + nivel); i++) {
    const x = w * (0.2 + i * 0.3), y = 18 + Math.sin(t * 1.5 + i * 2) * 2, c = ['#ffd23a', '#8df2ff', '#ff8ac4'][i];
    g.strokeStyle = TINTA; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, y); g.stroke();
    halo(g, x, y + 5, 20, c, 0.8); disco(g, x, y + 5, 5, c);
  }
  for (let i = 0; i < nivel * 2; i++) {
    const x = (i * 53 + 14) % w, y = h - 12, c = i % 2 ? '#ff5f7e' : '#8ae83f';
    g.fillStyle = '#fff4e0'; g.fillRect(x - 2, y - 4, 4, 8); g.fillStyle = c; g.beginPath(); g.arc(x, y - 4, 6, Math.PI, 0); g.fill();
  }
}
export function mesa(g, x, y, w) { superficie(g, 'madera', x - w / 2, y, w, 26, { radio: 6 }); }
export function huecoBase(g, x, y, r) { sombraSuave(g, x, y, r, r * 0.3, 0.5); }
export { dibujaGema, halo, disco, pieza, pCirculo, pElipse, pBlando, TINTA, mezcla };

/** El corazón del planeta en pequeño: rosa y claro. Dormido es el mismo, apagado y con los ojos cerrados. */
export function corazonRosa(g, x, y, r, despierto) {
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  const forma = pCorazon(r);
  g.strokeStyle = '#1d0926'; g.lineWidth = Math.max(3, r * 0.3); g.stroke(forma);
  g.fillStyle = despierto ? '#ff5c8a' : '#c4618a'; g.fill(forma);
  g.fillStyle = despierto ? '#ffffffb0' : '#ffffff55'; g.beginPath(); g.ellipse(-r * 0.52, -r * 0.42, r * 0.2, r * 0.13, -0.6, 0, 6.3); g.fill();
  g.strokeStyle = g.fillStyle = '#1d0926'; g.lineWidth = Math.max(1.6, r * 0.13);
  for (const s of [-1, 1]) {
    g.beginPath();
    if (despierto) { g.arc(s * r * 0.33, -r * 0.06, r * 0.12, 0, 6.3); g.fill(); } else { g.arc(s * r * 0.33, -r * 0.14, r * 0.17, 0.35, 2.8); g.stroke(); }
  }
  g.restore();
}
