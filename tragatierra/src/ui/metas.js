// Qué viene después: la siguiente meta y el conjunto a punto de completarse. Lo usan resultado y cofre.
import { el, boton, pic, ic, barra } from './componentes.js';
import { iconoMision } from './hud.js';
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
  return boton([ic(iconoMision(m), 48), el('div', { class: 'datos' }, el('small', {}, 'Siguiente meta'), el('strong', {}, s.texto), s.total ? barra(va / s.meta, `${va}/${s.meta}`) : null)], () => app.abrir('misiones'), 'tarjeta madera');
}

export function bajada(app) {
  const mundo = app.mundo(), r = app.perfil.mundos[mundo.id]?.record || 0;
  if (app.perfil.mundos[mundo.id]?.corazon) return null;
  return el('div', { class: 'tarjeta' }, ic('mision_bajar', 48), el('div', { class: 'datos' }, el('strong', {}, `Corazón a ${Math.max(0, mundo.profundo - r)} m`), barra(r / mundo.profundo, `${r} de ${mundo.profundo} m`)));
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
