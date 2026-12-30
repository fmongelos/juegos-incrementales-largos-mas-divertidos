import { el, boton, monedas } from './componentes.js';
import { fmt } from '../meta/numeros.js';
export function monta(raiz, app, informe) {
  const i = informe || { prof: 0, gemas: 0, mineral: 0, estrellas: [], nuevos: [] };
  const nombre = (n) => (n.tipo === 'personaje' ? app.datos.PERSONAJES : app.datos.ALIADOS).find((x) => x.id === n.id)?.nombre || n.id;
  raiz.replaceChildren(el('section', { class: 'pantalla resultado' },
    el('header', {}, el('span'), el('h1', {}, i.gano ? '¡Corazón despierto!' : i.record ? '¡Nuevo récord!' : 'Has bajado'), monedas(app)),
    el('div', { class: 'cuerpo' },
      el('b', { class: 'enorme' }, i.prof + ' m'),
      el('p', { class: 'ganado' }, `+${fmt(i.gemas)} gemas · +${fmt(i.mineral)} ámbar`),
      i.regalo ? el('p', {}, `Premio del primer viaje: +${i.regalo} gemas`) : null,
      ...i.estrellas.map((s) => el('p', { class: 'hecha' }, `★ ${s.nombre}: ${s.texto}`)),
      ...i.nuevos.map((n) => el('p', { class: 'nuevo' }, n.tipo === 'huevo' ? `Ha aparecido un huevo: búscalo en el próximo viaje` : `¡${nombre(n)} se une!`))),
    el('footer', {}, boton('Mejoras', () => app.abrir('mejoras'), 'secundario'), boton('Madriguera', () => app.abrir('madriguera'), 'secundario'), boton('OTRA VEZ', () => app.viajar(), 'principal'))));
}
