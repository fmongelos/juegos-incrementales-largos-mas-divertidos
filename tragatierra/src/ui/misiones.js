import { dibujoMision } from './proximo.js';
// Misiones: tres fijadas arriba (se ven en el viaje), dificultad en colmillos y tres estrellas.
import { ASPECTOS } from '../datos/aspectos.js';
import { el, boton, marco, ic, hoja, barra } from './componentes.js';
import { iconoMision } from './hud.js';
import { MUNDOS as ARTE } from '../arte/mundos.js';
import * as P from '../meta/progreso.js';

let mundo = null;
const TIPO = { historia: 'Historia', secundaria: 'Secundaria', maestria: 'Maestría' };
const CLAVE = { ambar: 'mineral', gemas: 'gema', fichas: 'ficha' };

export function premio(app, pr = {}, mundoId) {
  const m = app.datos.MUNDOS.find((x) => x.id === mundoId);
  return el('span', { class: 'precio' }, Object.entries(pr).map(([k, v]) => {
    if (k === 'cofre') return el('span', { class: 'parte' }, ic('mision_cofre', 22), 'Cofre ' + ({ madera: 'de madera', hierro: 'de hierro', cristal: 'de cristal', corazon: 'del corazón' }[v] || v));
    if (k === 'aspecto') return el('span', { class: 'parte' }, ic('estrellaPremio', 20), 'Aspecto: ' + (ASPECTOS.find((x) => x.id === v)?.nombre || 'nuevo'));
    if (k === 'pieza') return el('span', { class: 'parte' }, ic('estrellaPremio', 20), 'Pieza');
    if (k === 'huevo') return el('span', { class: 'parte' }, ic('huevo', 20), 'huevo');
    if (k === 'personaje') return el('span', { class: 'parte' }, ic('estrellaPremio', 20), app.datos.PERSONAJES.find((x) => x.id === v)?.nombre || v);
    const id = k === 'gemas' || k === 'fichas' || k === 'chatarra' ? CLAVE[k] || k : ({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[m?.id] || 'ambar';
    return el('span', { class: 'parte' }, ic(id, 20, k), String(v));
  }));
}

export function monta(raiz, app, pide) {
  const p = app.perfil, datos = app.datos;
  const pedida = datos.MISIONES.find((m) => m.id === pide?.mision);
  mundo = pedida?.mundo || mundo || p.mundo;
  const rehaz = () => monta(raiz, app);
  const estado = (m) => p.misiones[m.id]?.estrellas || [false, false, false];
  const fija = (id) => { app.cambia((q) => P.fijarMision(q, id)); app.suena('clic'); rehaz(); };
  const avance = (m) => {
    const e = estado(m), i = e.findIndex((x) => !x);
    if (i < 0) return { i, v: 1, texto: '¡Completa!' };
    const s = m.estrellas[i], v = s.total ? p.misiones[m.id]?.total?.[s.cuenta] || 0 : 0;
    return { i, v: s.total ? v / s.meta : 0, texto: s.total ? `${v}/${s.meta}` : s.texto, s };
  };
  const estrellas = (m) => el('span', { class: 'estrellas' }, estado(m).map((x) => el('i', { class: x ? 'si' : '' }, '★')));
  const colmillos = (n) => el('span', { class: 'colmillos', 'aria-label': 'Dificultad ' + n + ' de 5' }, '▲'.repeat(n) + '△'.repeat(5 - n));

  const detalle = (m) => {
    const e = estado(m), fijada = p.fijadas.includes(m.id);
    hoja(raiz, [ic(iconoMision(m), 72), el('h2', {}, m.nombre), el('div', { class: 'fila' }, TIPO[m.tipo], colmillos(m.dificultad || 1)),
      m.estrellas.map((s, i) => el('div', { class: 'tarjeta ' + (e[i] ? 'gema' : 'arena') }, el('span', { class: 'estrellota' + (e[i] ? ' si' : '') }, '★'),
        el('div', { class: 'datos' }, el('strong', {}, s.texto), premio(app, s.premio, m.mundo), s.total && !e[i] ? barra(avance(m).i === i ? avance(m).v : (p.misiones[m.id]?.total?.[s.cuenta] || 0) / s.meta, `${p.misiones[m.id]?.total?.[s.cuenta] || 0}/${s.meta}`) : null)))],
    boton(fijada ? 'QUITAR DEL VIAJE' : 'FIJAR PARA EL VIAJE', () => { fija(m.id); }, 'principal'));
  };

  const tarjeta = (m, fijada) => {
    const a = avance(m);
    return boton([dibujoMision(m, a.i, 76),
      el('div', { class: 'datos' }, el('div', { class: 'fila-t' }, el('strong', { class: 'datos' }, m.nombre), estrellas(m)), el('small', {}, a.i < 0 ? a.texto : a.s.texto), a.s?.total ? barra(a.v, a.texto) : null,
        a.s ? premio(app, a.s.premio, m.mundo) : null),
    ], () => detalle(m), 'tarjeta ' + (fijada ? 'oro' : m.tipo === 'historia' ? 'madera' : ''));
  };

  const fijadas = p.fijadas.map((id) => datos.MISIONES.find((m) => m.id === id)).filter(Boolean);
  const abiertos = datos.MUNDOS.filter((m) => P.mundoAbierto(p, datos, m.id));
  const lista = datos.MISIONES.filter((m) => m.mundo === mundo).sort((a, b) => (estado(a).every(Boolean) - estado(b).every(Boolean)) || a.dificultad - b.dificultad);
  marco(raiz, app, {
    titulo: 'Misiones', clase: 'f-misiones', monedas: ['gemas', 'fichas'],
    cuerpo: [
      el('div', { class: 'seccion' }, el('h2', {}, 'Fijadas'), `${fijadas.length}/3`),
      ...fijadas.map((m) => tarjeta(m, true)),
      ...(fijadas.length < 3 ? [el('div', { class: 'casilla vacia hueco-mision' }, 'Toca una misión para fijarla')] : []),
      el('div', { class: 'seccion' }, el('h2', {}, ARTE[mundo]?.nombre || mundo), `${P.estrellasTotales(p)} ★`),
      ...lista.filter((m) => !p.fijadas.includes(m.id)).map((m) => tarjeta(m)),
    ],
    pestanas: el('div', { class: 'pestanas' }, datos.MUNDOS.map((m) => {
      const ab = abiertos.includes(m);
      return el('button', { type: 'button', 'aria-selected': String(m.id === mundo), onclick: () => { if (!ab) return app.avisa('Cerrado: míralo en Planetas'); mundo = m.id; raiz.dataset.pantalla = ''; rehaz(); } }, ic(ab ? ({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[m.id] : 'est_candado', 26), el('span', {}, (ARTE[m.id]?.nombre || m.id).replace(/^El | de Cristal$/g, '')));
    })),
  });
  if (pedida) detalle(pedida);
}
