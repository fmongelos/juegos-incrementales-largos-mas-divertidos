// Qué se ha abierto con un viaje.
import * as P from '../meta/progreso.js';

/** Lo que estaba cerrado antes del viaje y ahora está abierto. */
export function abiertos(app) {
  const p = app.perfil;
  return [...P.puestos(p).filter((s) => s.abierto).map((s) => 'puesto:' + s.id), ...app.datos.MUNDOS.filter((m) => P.mundoAbierto(p, app.datos, m.id)).map((m) => 'mundo:' + m.id)];
}

