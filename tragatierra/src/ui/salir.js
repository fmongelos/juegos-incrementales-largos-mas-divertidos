// Salir a medias: se avisa de lo que se pierde antes de irse. Jugar paga, abandonar no.
import { VIAJE_VALE } from '../motor/viaje.js';

import { fmt } from '../meta/numeros.js';

export const NO_CUENTA = 'Fue muy corto: no cuenta como viaje.';

/** sal(): lo que abandona el viaje de verdad. Debe llamar a V.abandona() sin soltar V, para que salga el resultado. */
export async function confirmaSalida(app, V, sal) {
  const falta = Math.ceil(VIAJE_VALE - (V.tActivo || 0));
  const { sales } = V.salida();   // la cifra exacta de lo que se lleva si se va ahora
  const si = await app.pregunta('¿Salir del viaje?',
    `Si sales ahora: +${fmt(sales)} gemas. Si sigues, más.` + (falta > 0 ? ` En ${falta} s el viaje ya cuenta.` : ''),
    [['Seguir excavando', false], ['Salir', true]]);
  if (si) sal();
}
