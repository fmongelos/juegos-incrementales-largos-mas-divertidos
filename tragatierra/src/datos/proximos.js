// Mundos completos pero todavía cerrados. Con `activo: false` el juego los sigue anunciando como «Pronto»;
// al ponerlo en true entran solos. `conProximos(datos)` los abre para pruebas y simuladores.
import mar from './mundos/marhundido.js';
import misionesMar from './misiones/marhundido.js';
import mutacionesMar from './mutaciones-mar.js';
import arbolMar from './arbol-mar.js';

export const PROXIMOS = [{ mundo: mar, misiones: misionesMar, mutaciones: mutacionesMar, arbol: arbolMar }];

export function conProximos(datos, sirve = () => true) {
  const l = PROXIMOS.filter((p) => sirve(p) && !datos.MUNDOS.includes(p.mundo));
  return { ...datos, MUNDOS: [...datos.MUNDOS, ...l.map((p) => p.mundo)], MISIONES: [...datos.MISIONES, ...l.flatMap((p) => p.misiones)],
    MUTACIONES: [...datos.MUTACIONES, ...l.flatMap((p) => p.mutaciones)], ARBOL: [...datos.ARBOL, ...l.flatMap((p) => p.arbol)] };
}
