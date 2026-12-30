// El patrón de todas las tiendas: una cosa grande con su botón, unas pocas filas tranquilas y «Ver todo».
import { el, boton, marco, ic } from './componentes.js';

const estado = {};   // por pantalla: {sel, todo}
export const olvida = (titulo) => { delete estado[titulo]; };
/**
 * o: {titulo, monedas, clase, volver, pestanas, arriba, items:[{id, nombre, sub, dibuja(lado, vivo), nota, accion:{texto,onclick,apagado}}],
 *     extra:[nodos tranquilos], vacio}
 */
export function escaparate(raiz, app, o) {
  const e = (estado[o.titulo] ||= { sel: null, todo: false });
  const rehaz = () => { raiz.dataset.pantalla = ''; o.rehaz(); };
  const fila = (x, vivo) => boton([x.dibuja(60, false), el('div', { class: 'datos' }, el('strong', {}, x.nombre), x.sub ? el('small', {}, x.sub) : null)],
    () => { e.sel = x.id; e.todo = false; rehaz(); }, 'quieta alta' + (x.accion && !x.accion.apagado ? ' lista' : ''));
  if (e.todo) return marco(raiz, app, { titulo: o.titulo, monedas: o.monedas, clase: o.clase, volver: () => { e.todo = false; rehaz(); }, cuerpo: o.items.map((x) => fila(x)) });
  const it = o.items.find((x) => x.id === e.sel) || o.items.find((x) => x.accion && !x.accion.apagado) || o.items[0];
  const chica = innerHeight < 640, otros = o.items.filter((x) => x !== it), caben = chica ? (o.extra?.length ? 1 : 2) : (o.extra?.length ? 2 : 3);
  return marco(raiz, app, {
    titulo: o.titulo, monedas: o.monedas, clase: o.clase, volver: o.volver, pestanas: o.pestanas, arriba: o.arriba, lanzar: !!o.lanzar,
    cuerpo: [
      it ? el('div', { class: 'destacado' }, it.dibuja(chica ? 110 : otros.length ? 170 : 240, true), el('h2', {}, it.nombre), it.sub ? el('p', {}, it.sub) : null, it.nota || null) : o.vacio,
      ...otros.slice(0, otros.length > caben ? caben : 3).map((x) => fila(x)),
      otros.length > caben ? boton([ic('est_subir', 24), el('span', {}, `Ver todo (${o.items.length})`)], () => { e.todo = true; rehaz(); }, 'quieta corta') : null,
      ...(o.extra || []),
    ],
    principal: it?.accion || o.principal || null,
  });
}
