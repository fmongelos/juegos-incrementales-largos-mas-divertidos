// Planetas sin fin: cada número mezcla las reglas, materiales y peligros de dos de los tres mundos terminados,
// con el guardián del primero. Deterministas; el arte (paleta girada y nombre) sale de arte/mundos.js.
import { generaMundo as arte, MUNDOS as ARTE } from '../arte/mundos.js';
import huerto from './mundos/huerto.js';
import cristal from './mundos/cristal.js';
import panal from './mundos/panal.js';

// Cerrado hasta la versión siguiente: con false no se ofrece en ninguna pantalla.
export const SIN_FIN = { activo: false };
const HECHOS = [huerto, cristal, panal];
const numeroDe = (n) => 8 * n + (n % 3);            // el resto entre 8 fija el estilo del mundo base
export const planetaId = (n) => 'inf' + numeroDe(n);
export const numeroPlaneta = (id) => { const m = /^inf(\d+)$/.exec(id || ''); return m && planetaId(Math.floor(+m[1] / 8)) === id && +m[1] >= 8 ? Math.floor(+m[1] / 8) : 0; };

const hechos = new Map();
export function generaPlaneta(id) {
  const n = numeroPlaneta(id);
  if (!n) return null;
  if (hechos.has(id)) return hechos.get(id);
  const B = HECHOS[n % 3], S = HECHOS[(n + 1 + (Math.floor(n / 3) % 2)) % 3];
  arte(numeroDe(n));
  const dureza = 1 + 0.05 * (n - 1), paga = 1 + 0.08 * (n - 1);
  const mundo = {
    ...B, id, base: B.id, planeta: n, registro: 'universo', nombre: `Planeta ${n}`, lema: `${B.lema}. ${S.lema}`,
    apodo: ARTE[id].nombre, recomienda: 0, requiere: { corazon: 'panal' }, atajos: [],
    profundo: 360 + 12 * Math.min(10, n), premioCorazon: Math.round(40000 * paga),
    estratos: B.estratos.map((e, i) => ({ ...S.estratos[i], ...e, d: Math.round(e.d * 0.7),
      hp: panal.estratos[i].hp * dureza, gasto: panal.estratos[i].gasto * dureza, val: panal.estratos[i].val * paga })),
    celdas: { ...S.celdas, ...B.celdas }, enemigos: [...B.enemigos, ...S.enemigos],
    regla: [B.regla, S.regla],
    genera(gen) { B.genera?.(gen); S.genera?.(gen); },
  };
  hechos.set(id, mundo);
  return mundo;
}
