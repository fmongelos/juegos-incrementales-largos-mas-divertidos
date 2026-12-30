// Sonido, mando y lectura. Todo con interruptores grandes.
import { el, boton, marco, ic } from './componentes.js';

export function monta(raiz, app) {
  const a = { efectos: 0.8, musica: 0.6, ...app.perfil.ajustes }, rehaz = () => monta(raiz, app);
  const pon = (k, v) => { app.cambia((p) => { p.ajustes[k] = v; }); app.suena('clic'); rehaz(); };
  const sino = (k, titulo, sub, icono) => boton([ic(icono, 36), el('div', { class: 'datos' }, el('strong', {}, titulo), el('small', {}, sub)), el('span', { class: 'interruptor' + (a[k] ? ' si' : '') })], () => pon(k, !a[k]), 'tarjeta ' + (a[k] ? 'madera' : ''));
  const volumen = (k, titulo, icono) => el('div', { class: 'tarjeta' }, ic(icono, 36), el('div', { class: 'datos' }, el('strong', {}, titulo)),
    boton('−', () => pon(k, Math.max(0, Math.round((a[k] - 0.2) * 10) / 10)), 'paso'), el('b', {}, Math.round(a[k] * 5) + '/5'), boton('+', () => pon(k, Math.min(1, Math.round((a[k] + 0.2) * 10) / 10)), 'paso'));
  marco(raiz, app, {
    titulo: 'Ajustes', monedas: [],
    cuerpo: [
      sino('mudo', 'Silencio', 'Apaga música, efectos y vibración', 'est_cerrar'),
      volumen('musica', 'Música', 'ritmo'), volumen('efectos', 'Efectos', 'eco'),
      sino('relativo', 'Timón relativo', 'El dedo hace de palanca: no tapas la criatura', 'brujula'),
      sino('grande', 'Letra grande', 'Textos más grandes', 'mision_cazar'),
      sino('quieto', 'Menos movimiento', 'Sin sacudidas ni destellos', 'mision_tiempo'),
    ],
  });
}
