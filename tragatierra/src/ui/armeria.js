// Armería: cuatro huecos sobre el personaje, la mochila, el álbum de conjuntos y la forja.
import { buscadaPieza } from './metas.js';
import { el, boton, marco, pic, ic, hoja, barra, chip } from './componentes.js';
import { equipoPuesto } from './sistemas.js';
import { dibujaEquipo, retratoEquipado, NOMBRE_HUECO, RAREZAS } from '../arte/equipo.js';
import * as B from '../meta/botin.js';

let pestana = 'equipo';
const conj = (id) => id.slice(0, id.lastIndexOf('-'));
export const icoPieza = (q, tam = 56, extra = {}) => pic(tam, tam, (g) => dibujaEquipo(g, tam / 2, tam / 2, tam * 0.92, 1, { conjunto: conj(q.id), hueco: q.hueco, rareza: q.rareza, ...extra }), { etiqueta: q.nombre });
export const rareza = (r) => el('span', { class: 'rareza', style: 'color:' + RAREZAS[r].color }, `${'▲'.repeat(RAREZAS[r].n)} ${RAREZAS[r].nombre}`);

export function monta(raiz, app, extra) {
  if (extra?.pestana) pestana = extra.pestana;
  const p = app.perfil, todas = B.piezas(p), pend = B.cofresPendientes(p);
  const rehaz = () => monta(raiz, app);
  const hecho = (r, son) => { const ok = app.haz(r, son); rehaz(); return ok; };

  const detalle = (id) => {
    const q = B.piezas(p).find((x) => x.id === id), s = B.costeSubir(p, id);
    const accionHoja = (r, son) => { if (hecho(r, son)) detalle(id); };
    hoja(raiz, [
      icoPieza(q, 104, { nivel: q.nivel }), el('h2', {}, q.nombre), rareza(q.rareza), el('p', { class: 'nota' }, `${NOMBRE_HUECO[q.hueco]} · nivel ${q.nivel} · tienes ${q.copias}`),
      el('div', { class: 'tarjeta gema' }, ic('est_subir', 30), el('div', { class: 'datos' }, q.desc)),
      el('div', { class: 'tarjeta apag' }, ic('est_peligro', 30), el('div', { class: 'datos' }, q.contra)),
      el('div', { class: 'fila dosbot' },
        boton([el('span', {}, s.nivel > 0 && s.chatarra ? (s.templar ? 'Templar' : 'Subir') : 'Al máximo'), s.chatarra ? chip(app.datos, 'chatarra', s.chatarra) : null], () => accionHoja(B.subir(p, id)), s.puede ? 'verde' : 'apagado'),
        boton(q.marcada ? 'Quitar marca' : 'Marcar', () => accionHoja(B.marcar(p, id), 'clic'), '')),
      q.repetidas ? el('div', { class: 'fila dosbot' }, boton('Fundir repetida', () => accionHoja(B.fundir(p, id), 'premio'), 'verde'), boton([el('span', {}, 'Reciclar'), chip(app.datos, 'chatarra', q.valeChatarra)], () => accionHoja(B.reciclar(p, id)), '')) : null,
    ], boton(q.puesta ? 'QUITAR' : 'PONER', () => { hecho(q.puesta ? B.quitar(p, q.hueco) : B.equipar(p, id), 'premio'); }, 'principal'));
  };

  const fabrica = (q) => {
    const c = B.costeFabricar(p, q.id);
    hoja(raiz, [icoPieza(q, 104), el('h2', {}, q.nombre), rareza(q.rareza), el('p', {}, q.desc), el('p', { class: 'nota' }, 'A cambio: ' + q.contra),
      c.cuarta ? el('div', { class: 'chip' }, 'Última del conjunto: un 25 % menos') : null,
      el('div', { class: 'fila' }, chip(app.datos, 'chatarra', c.chatarra)), c.motivo ? el('p', { class: 'nota' }, c.motivo) : null,
      boton(p.botin.objetivo === q.id ? 'Dejar de buscarla' : 'Buscar esta pieza', () => { if (hecho(B.fijarObjetivo(p, q.id), 'clic')) fabrica(q); }, 'verde'),
    ], boton('FABRICAR', () => { if (hecho(B.fabricar(p, q.id), 'premio')) raiz.querySelector('.velo')?.remove(); }, 'principal' + (c.puede ? '' : ' apagado')));
  };

  const cuatro = (c, lista) => el('div', { class: 'cuatro', onclick: (e) => e.stopPropagation() }, c.piezas.map((id) => { const q = lista.find((x) => x.id === id); return boton(icoPieza(q, 58, { bloqueada: !q.hallada }), () => (q.hallada ? detalle(id) : fabrica(q)), 'llano'); }));
  function conjunto(cid) {
    const c = B.conjuntos(p).find((x) => x.id === cid);
    const dato = (icono, titulo, texto, clase = '') => el('div', { class: 'tarjeta ' + clase }, ic(icono, 36), el('div', { class: 'datos' }, el('strong', {}, titulo), el('small', {}, texto)));
    hoja(raiz, [el('h2', {}, c.nombre), rareza(c.rareza), cuatro(c, B.piezas(p)), el('b', {}, `${c.tengo} de 4`),
      dato(c.completo ? 'est_hecho' : 'estrellaPremio', 'Para siempre', `${c.bono}${c.bonoActual && !c.completo ? ` (ya tienes ${c.bonoActual.replace(/^.*?\+/, '+')})` : ''}`, 'oro'),
      dato('caparazon', 'Con 2 puestas', c.efecto2, c.activo >= 2 ? 'gema' : ''),
      dato('rayo', 'Con 4 puestas', c.efecto4, c.activo >= 4 ? 'gema' : ''),
      c.completo ? null : dato('mision_cofre', 'Dónde sale', c.donde)]);
  }

  let cuerpo;
  const mias = todas.filter((q) => q.hallada);
  if (pestana === 'equipo') {
    const eq = equipoPuesto(app), R = ['comun', 'raro', 'epico', 'legendario', 'mitico'];
    cuerpo = [
      el('div', { class: 'maniqui' },
        el('div', { class: 'col' }, ['dientes', 'coraza'].map(ranura)),
        pic(150, 150, (g, w, h, t) => retratoEquipado(g, 75, 78, 118, t, { id: p.personaje, equipo: eq }), { vivo: true }),
        el('div', { class: 'col' }, ['linterna', 'amuleto'].map(ranura))),
      buscadaPieza(app),
      el('div', { class: 'seccion' }, el('h2', {}, 'Mochila'), `${mias.length}/${todas.length}`,
        mias.some((q) => q.repetidas) ? boton('Reciclar repetidas', () => hecho(B.reciclarRepetidas(p))) : null),
      mias.length ? el('div', { class: 'rejilla' }, mias.sort((a, b) => R.indexOf(b.rareza) - R.indexOf(a.rareza)).map((q) =>
        boton([icoPieza(q, 62, { nivel: q.nivel }), q.puesta ? el('span', { class: 'sello' }, ic('est_hecho', 22, 'Puesta')) : q.repetidas ? el('span', { class: 'sello cuenta' }, '×' + q.copias) : null], () => detalle(q.id), 'casilla' + (q.puesta ? ' marcada' : ''))))
        : el('div', { class: 'tarjeta arena' }, ic('mision_cofre', 56), el('div', { class: 'datos' }, el('strong', {}, 'Aún no tienes piezas'), el('small', {}, 'Los cofres aparecen excavando. También llegan en tus viajes 3, 6, 10 y 14.'))),
    ];
  } else if (pestana === 'album') {
    const l = B.conjuntos(p).sort((a, b) => b.tengo - a.tengo || b.disponible - a.disponible);
    cuerpo = [el('p', { class: 'nota' }, 'Completar un conjunto te mejora para siempre, lo lleves o no.'), buscadaPieza(app),
      ...l.map((c) => el('div', { class: 'tarjeta columna-t conjunto ' + (c.completo ? 'oro' : c.tengo ? 'madera' : 'apag'), onclick: () => conjunto(c.id) },
        el('div', { class: 'fila-t' }, el('strong', { class: 'datos una' }, c.nombre), el('strong', {}, `${c.tengo}/4`)),
        cuatro(c, todas), barra(c.tengo / 4),
        boton([ic(c.completo ? 'est_hecho' : 'est_subir', 28), el('span', { class: 'una' }, c.bono), el('span', {}, '›')], () => conjunto(c.id), 'linea')))];
  } else {
    const faltan = todas.filter((q) => !q.hallada);
    cuerpo = [el('p', { class: 'nota' }, 'Fabrica justo la que te falta. Nada depende solo de la suerte.'),
      el('div', { class: 'rejilla' }, faltan.map((q) => { const c = B.costeFabricar(p, q.id); return boton([icoPieza(q, 60, { bloqueada: true }), chip(app.datos, 'chatarra', c.chatarra)], () => fabrica(q), 'casilla' + (c.puede ? ' marcada' : '')); }))];
  }
  function ranura(h) {
    const id = p.puesto[h], q = id && todas.find((x) => x.id === id);
    return boton([q ? icoPieza(q, 62, { nivel: q.nivel }) : pic(62, 62, (g) => { g.globalAlpha = 0.3; dibujaEquipo(g, 31, 31, 56, 1, { conjunto: 'topo', hueco: h, marco: false }); g.globalAlpha = 1; }), el('span', {}, NOMBRE_HUECO[h])],
      () => (q ? detalle(q.id) : app.avisa('Toca una pieza de la mochila para ponértela')), 'casilla' + (q ? ' marcada' : ' vacia'));
  }

  marco(raiz, app, {
    titulo: 'Armería', clase: 'f-armeria', volver: 'plaza', monedas: ['gemas', 'chatarra'], cuerpo,
    principal: pend.total ? { texto: pend.total === 1 ? 'ABRIR COFRE' : `ABRIR COFRES (${pend.total})`, icono: 'mision_cofre', onclick: () => app.abrir('cofre') } : null,
    pestanas: el('div', { class: 'pestanas', role: 'tablist' }, [['equipo', 'Equipo', 'caparazon'], ['album', 'Álbum', 'estrellaPremio'], ['forja', 'Forja', 'chatarra']].map(([id, t, i]) =>
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(pestana === id), onclick: () => { pestana = id; raiz.dataset.pantalla = ''; rehaz(); } }, ic(i, 28), el('span', {}, t)))),
  });
}
