// Salir a medias: se avisa de lo que se pierde antes de irse. Jugar paga, abandonar no.
import { VIAJE_VALE } from '../motor/viaje.js';

export const NO_CUENTA = 'Se cobra lo comido y medio mineral. No cuenta como viaje.';

/** sal(): lo que abandona el viaje de verdad. Debe llamar a V.abandona() sin soltar V, para que salga el resultado. */
export async function confirmaSalida(app, V, sal) {
  const falta = Math.ceil(VIAJE_VALE - (V.tActivo || 0));
  const si = await app.pregunta('¿Salir del viaje?',
    falta > 0 ? `${NO_CUENTA} Sigue excavando ${falta} s y sí contará.` : 'El viaje cuenta, pero solo cobras medio mineral. Acábalo para cobrarlo entero.',
    [['Seguir excavando', false], ['Salir', true]]);
  if (si) sal();
}
