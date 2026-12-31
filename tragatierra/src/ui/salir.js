// Salir a medias: se avisa de lo que se pierde antes de irse. Lo comido es tuyo; el premio, al acabar.
import { el, cifra } from './componentes.js';

export const NO_CUENTA = 'Fue muy corto: no cuenta como viaje.';

/** sal(): lo que abandona el viaje de verdad. Debe llamar a V.abandona() sin soltar V, para que salga el resultado. */
export async function confirmaSalida(app, V, sal) {
  const { total } = V.salida();   // la cifra exacta de lo que se lleva si se va ahora
  const si = await app.pregunta('¿Salir del viaje?',
    [`Te llevas ${cifra(total)}`, el('br'), el('small', {}, 'El premio por hondura es al acabar')],
    [['Seguir excavando', false], ['Salir', true]]);
  if (si) sal();
}
