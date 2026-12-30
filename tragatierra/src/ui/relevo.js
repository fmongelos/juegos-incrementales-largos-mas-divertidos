// Relevo al actualizarse la página (window.claude.hot): el motor es determinista con la misma semilla,
// así que basta apuntar lo que hizo el dedo y repetirlo en la versión nueva.
import { PASO } from '../motor/viaje.js';

/** Apunta cada orden que recibe el viaje, con el paso en que llegó. */
export function graba(V) {
  const g = { semilla: V.cfg.semilla, pasos: 0, ordenes: [] };
  let dentro = false;
  const envuelve = (nombre, anota = (a) => a) => {
    const f = V[nombre];
    V[nombre] = (...a) => {
      if (dentro) return f(...a);
      const orden = [g.pasos, nombre, ...anota(a)];
      dentro = true;
      try { const r = f(...a); g.ordenes.push(orden); return r; } finally { dentro = false; }
    };
  };
  envuelve('apunta'); envuelve('suelta'); envuelve('mueveDedo'); envuelve('usaHabilidad');
  envuelve('elige', (a) => [a[0], V.opciones.map((m) => m.id)]);   // las tres ofrecidas: Dudas puede haberlas cambiado
  const paso = V.paso;
  V.paso = (dt) => { dentro = true; try { paso(dt); } finally { dentro = false; g.pasos++; } };
  return g;
}

/** Repite en un viaje recién creado (y ya grabando) lo que se había hecho. */
export function repite(V, antes) {
  let k = 0;
  const aplica = (n) => {
    for (; k < antes.ordenes.length && antes.ordenes[k][0] <= n; k++) {
      const [, nombre, ...a] = antes.ordenes[k];
      if (nombre !== 'elige') { V[nombre](...a); continue; }
      const ofrecidas = a[1].map((id) => V.cfg.mutaciones.find((m) => m.id === id)).filter(Boolean);
      if (ofrecidas.length) V.opciones.splice(0, V.opciones.length, ...ofrecidas);
      V.elige(a[0]);
    }
  };
  for (let n = 0; n < antes.pasos && V.fase !== 'fin'; n++) { aplica(n); V.paso(PASO); }
  aplica(antes.pasos);
}
