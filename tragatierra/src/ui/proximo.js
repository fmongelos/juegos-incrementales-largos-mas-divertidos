// El dibujo de cada estrella de misión: la cosa de la que trata y su número bien grande.
import { el, pic } from './componentes.js';
import { iconoMision } from './hud.js';
import { icono } from '../arte/iconos.js';
import { enemigo, guardian, corazon } from '../arte/criaturas-mundo.js';
import { pintaCelda } from '../arte/mundos.js';

const COSA = { ambar: 'ambar', gemas: 'gema', prof: 'mision_bajar', cofres: 'mision_cofre', mutaciones: 'mandibula', evoluciones: 'mandibula', frenesis: 'rayo', combo: 'mision_racha', cadena: 'mision_racha', geodas: 'cuarzo' };

function pinta(g, m, s, t, T) {
  const c = s?.cuenta, mundo = m.mundo;
  if (c === 'topos') enemigo(g, T / 2, T / 2, T * 0.8, t, { id: 'topo' });
  else if (c === 'aplastados' || c === 'rocas') pintaCelda(g, mundo, 'roca', T / 2, T / 2, T * 0.78, t, 0);
  else if (c === 'guardian') guardian(g, T / 2, T / 2, T * 0.72, t, { mundo });
  else if (c === 'corazon') corazon(g, T / 2, T / 2, T * 0.85, t, { mundo, despierto: true });
  else icono(g, COSA[c] || iconoMision(m), T / 2, T / 2, T * 0.86);
}
export function dibujoMision(m, i, T = 72) {
  const s = m.estrellas[Math.max(0, i)];
  return el('span', { class: 'dibujo-mision' }, pic(T, T, (g) => pinta(g, m, s, 1.3, T)), s.meta > 1 ? el('b', {}, String(s.meta)) : null);
}
