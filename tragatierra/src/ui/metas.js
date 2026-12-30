// Qué viene después: la siguiente meta y el conjunto a punto de completarse. Lo usan resultado y cofre.
import { el, boton, pic, ic, barra } from './componentes.js';
import { dibujoMision } from './proximo.js';
import { dibujaEquipo } from '../arte/equipo.js';
import * as P from '../meta/progreso.js';
import * as B from '../meta/botin.js';

/** La estrella que toca: primero las fijadas, luego las del mundo. Con su avance. */
export function siguienteMeta(app) {
  const p = app.perfil, mundo = app.mundo();
  const lista = [...p.fijadas.map((id) => app.datos.MISIONES.find((m) => m.id === id)), ...app.datos.MISIONES.filter((m) => m.mundo === mundo.id)].filter(Boolean);
  const m = lista.find((x) => !p.misiones[x.id]?.estrellas.every(Boolean));
  if (!m) return null;
  const i = (p.misiones[m.id]?.estrellas || [false, false, false]).findIndex((x) => !x), s = m.estrellas[Math.max(0, i)];
  const va = s.total ? p.misiones[m.id]?.total?.[s.cuenta] || 0 : 0;
  return boton([dibujoMision(m, i, 56), el('div', { class: 'datos' }, el('small', {}, 'Siguiente meta'), el('strong', {}, s.texto), s.total ? barra(va / s.meta, `${va}/${s.meta}`) : null), el('b', { class: 'ir', 'aria-hidden': 'true' }, '›')], () => app.abrir('misiones', { mision: m.id }), 'tarjeta madera');
}

export function bajada(app) {
  const mundo = app.mundo(), r = app.perfil.mundos[mundo.id]?.record || 0;
  if (app.perfil.mundos[mundo.id]?.corazon) return null;
  return boton([ic('mision_bajar', 48), el('div', { class: 'datos' }, el('strong', {}, `Corazón a ${Math.max(0, mundo.profundo - r)} m`), barra(r / mundo.profundo, `${r} de ${mundo.profundo} m`)), el('b', { class: 'ir', 'aria-hidden': 'true' }, '›')], () => app.abrir('mapa'), 'tarjeta');
}

/** El conjunto empezado al que menos le falta, con sus cuatro piezas. */
export function conjuntoCasi(app) {
  const l = B.conjuntos(app.perfil).filter((c) => c.tengo > 0 && c.tengo < 4).sort((a, b) => b.tengo - a.tengo);
  const c = l[0];
  if (!c) return null;
  const piezas = B.piezas(app.perfil);
  return boton([el('div', { class: 'datos' }, el('strong', {}, c.tengo === 3 ? `Te falta 1 de ${c.nombre}` : `${c.nombre}: ${c.tengo} de 4`),
    el('div', { class: 'cuatro' }, c.piezas.map((id) => { const q = piezas.find((x) => x.id === id); return pic(52, 52, (g) => dibujaEquipo(g, 26, 26, 48, 1, { conjunto: c.id, hueco: q.hueco, rareza: q.rareza, bloqueada: !q.hallada })); })),
    el('small', {}, `Para siempre: ${c.bono}`))], () => app.abrir('armeria', { pestana: 'album' }), 'tarjeta arena');
}

/** Lo que estaba cerrado antes del viaje y ahora está abierto. */
export function abiertos(app) {
  const p = app.perfil;
  return [...P.puestos(p).filter((s) => s.abierto).map((s) => 'puesto:' + s.id), ...app.datos.MUNDOS.filter((m) => P.mundoAbierto(p, app.datos, m.id)).map((m) => 'mundo:' + m.id)];
}

/** La pieza que se persigue (la fijada o la más cercana a cerrar conjunto) y cuánto falta. */
export function buscadaPieza(app) {
  const p = app.perfil, g = B.garantias(p), o = g.objetivo;
  if (!o) return null;
  const c = B.conjuntos(p).find((x) => x.id === o.conjunto), n = o.seguroEn ?? g.sequia?.faltan;
  const viajes = (k) => (k <= 0 ? 'en tu próximo cofre' : k === 1 ? 'falta 1 viaje' : `faltan ${k} viajes`);
  if (innerWidth < 360) return boton([pic(44, 44, (ctx) => dibujaEquipo(ctx, 22, 22, 42, 1, { conjunto: o.conjunto, hueco: o.hueco, rareza: o.rareza })), el('div', { class: 'datos' }, el('strong', {}, 'Buscas: ' + o.nombre))], () => app.abrir('armeria', { pestana: 'album' }), 'tarjeta gema buscada');
  return boton([pic(56, 56, (ctx) => dibujaEquipo(ctx, 28, 28, 52, 1, { conjunto: o.conjunto, hueco: o.hueco, rareza: o.rareza })),
    el('div', { class: 'datos' }, el('small', {}, o.fijada ? 'La pieza que buscas' : 'La más cercana'), el('strong', {}, o.nombre),
      c ? el('small', {}, `${c.nombre}: faltan ${4 - c.tengo}`) : null,
      n === undefined || n === null ? null : el('small', {}, o.seguroEn !== null ? `Segura: ${viajes(n)}` : `Pieza nueva segura: ${viajes(n)}`))],
  () => app.abrir('armeria', { pestana: 'album' }), 'tarjeta gema buscada');
}

/** Cuántas mejoras del árbol se pueden pagar A LA VEZ (empezando por las baratas) y entre cuántas se elige. */
export function paraCuantas(app) {
  const hay = (p) => P.catalogo(p, app.datos).filter((a) => a.tipo === 'arbol' && a.estado === 'comprable');
  const coste = (a) => Object.entries(a.coste).reduce((s, [k, n]) => s + (k === 'gemas' ? n : n * 100), 0);
  const q = structuredClone(app.perfil), entre = hay(q).length;
  let a, n = 0;
  while (n < 40 && (a = hay(q).sort((x, y) => coste(x) - coste(y))[0]) && P.comprar(q, app.datos, 'arbol', a.id)) n++;
  const texto = !n ? '' : n < entre ? `Tienes para ${n === 1 ? '1 mejora' : n + ' mejoras'}: elige entre ${entre}` : n === 1 ? 'Puedes mejorar 1 cosa' : `Puedes mejorar ${n} cosas`;
  return { n, entre, texto };
}
