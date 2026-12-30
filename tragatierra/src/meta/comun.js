// Utilidades de las acciones: nunca lanzan, guardan, y el azar sale del perfil (recargar no repite la tirada).
import { creaAzar } from '../motor/azar.js';
import { persiste } from './guardado.js';

export const si = (extra = {}) => ({ ok: true, ...extra });
export const no = (motivo) => ({ ok: false, motivo });
export const accion = (fn) => (p, ...a) => {
  let antes;
  try {
    antes = JSON.stringify(p);
    const r = fn(p, ...a);
    if (r.ok) persiste(p);
    return r;
  } catch (e) {
    if (antes) Object.assign(p, JSON.parse(antes));
    return no('Algo ha fallado y no se ha gastado nada');
  }
};
export function azarDe(p) {
  if (!p.semilla) p.semilla = (Math.random() * 2 ** 32) >>> 0 || 1;
  p.tiradas++;
  const f = creaAzar((p.semilla ^ Math.imul(p.tiradas, 0x9e3779b1)) >>> 0);
  f(); f();
  return f;
}
