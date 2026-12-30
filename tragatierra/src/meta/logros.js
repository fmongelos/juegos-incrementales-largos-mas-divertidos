import DATOS from '../datos/index.js';
import { LOGROS } from '../datos/logros.js';
import { entregaPremio } from './progreso.js';
import { si, no, accion } from './comun.js';

export const lista = (p) => LOGROS.map((l) => {
  const v = l.va(p), hecho = v >= l.meta, reclamado = p.logros.includes(l.id);
  return { id: l.id, nombre: l.nombre, desc: l.desc, meta: l.meta, va: Math.min(v, l.meta), avance: Math.min(1, v / l.meta), hecho, reclamado, puede: hecho && !reclamado, premio: l.premio };
});
export const reclamar = accion((p, id) => {
  const l = LOGROS.find((x) => x.id === id);
  if (!l || l.va(p) < l.meta) return no('Todavía no está cumplido');
  if (p.logros.includes(id)) return no('Ya recogiste este premio');
  p.logros.push(id);
  entregaPremio(p, DATOS, l.premio);
  return si({ id, premio: l.premio });
});
