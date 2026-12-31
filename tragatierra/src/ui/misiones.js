import { dibujoMision } from './proximo.js';
// Misiones: tres fijadas arriba (se ven en el viaje), dificultad en colmillos y tres estrellas.
import { ASPECTOS } from '../datos/aspectos.js';
import { el, boton, marco, ic, hoja, barra, carta, rejilla } from './componentes.js';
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
    const suelta = k === 'gemas' || k === 'fichas' || k === 'chatarra';
    const id = suelta ? CLAVE[k] || k : ({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[m?.id] || 'ambar';
    const nombre = suelta ? (k === 'fichas' && v === 1 ? 'ficha' : k) : (m?.mineral.id === k ? m.mineral.nombre.toLowerCase() : k);
    return el('span', { class: 'parte' }, ic(id, 20, nombre), `${v} ${nombre}`);
  }));
}

let vista = null;   // null = las tres de ahora; 'todas' = la lista del mundo

/** Cuánto lleva hecho de la estrella que toca: [fracción, texto de la barra]. */
function lleva(app, m, i) {
  const p = app.perfil, s = m.estrellas[i];
  if (s.total) { const v = p.misiones[m.id]?.total?.[s.cuenta] || 0; return [v / s.meta, `${v}/${s.meta}`]; }
  if (s.cuenta === 'prof' && !s.si) { const r = Math.min(s.meta, p.mundos[m.mundo]?.record || 0); return [r / s.meta, `récord ${r}/${s.meta} m`]; }
  const n = (p.misiones[m.id]?.estrellas || []).filter(Boolean).length;
  return [n / 3, `${n} de 3 estrellas`];
}
/** Tres estrellas sin hacer, a la altura de quien juega: ni regaladas ni imposibles, y antes las que ya van empezadas. */
export function activas(app) {
  const p = app.perfil, datos = app.datos;
  const sig = (m) => { const e = p.misiones[m.id]?.estrellas || [false, false, false], i = e.findIndex((x) => !x); return i < 0 ? null : { m, i, s: m.estrellas[i] }; };
  const corazon = !!p.mundos[app.mundo().id]?.corazon;
  const nivel = 1 + Math.min(3, Math.floor(p.viajes / 5)) + (corazon ? 1 : 0);
  const nota = ({ m, i, s }) => {
    const hondo = corazon ? Infinity : p.mundos[m.mundo]?.record || 0;
    const regalada = s.cuenta === 'prof' && !s.si && s.meta <= hondo;
    return Math.abs(m.dificultad + i - nivel) + (regalada ? 10 : 0) - (s.total ? 2 * Math.min(1, lleva(app, m, i)[0]) : 0);
  };
  const sinAliados = !Object.keys(p.aliados).length;
  const vale = (x) => x && !(sinAliados && /aliad|mascota/i.test(x.s.texto));
  const l = datos.MISIONES.filter((m) => m.mundo === app.mundo().id).map(sig).filter(vale);
  const fija = (x) => (p.fijadas.join() !== (p.ajustes.autoFijadas || '') && p.fijadas.includes(x.m.id) ? 1 : 0);
  l.sort((a, b) => fija(b) - fija(a) || nota(a) - nota(b) || a.i - b.i);
  return l.slice(0, 3);
}

export function monta(raiz, app, pide) {
  const p = app.perfil, datos = app.datos;
  if (pide !== undefined) vista = null;
  const pedida = datos.MISIONES.find((m) => m.id === pide?.mision);
  const rehaz = () => monta(raiz, app);
  const otra = (v) => { vista = v; raiz.dataset.pantalla = ''; rehaz(); };
  const estado = (m) => p.misiones[m.id]?.estrellas || [false, false, false];
  const va = (m, s) => (s.total ? p.misiones[m.id]?.total?.[s.cuenta] || 0 : 0);
  const detalle = (m) => {
    const i = estado(m).findIndex((x) => !x), s = m.estrellas[i < 0 ? 2 : i];
    hoja(raiz, [dibujoMision(m, Math.max(0, i), 110), el('h2', {}, m.nombre), el('p', {}, i < 0 ? '¡Completa!' : s.texto),
      el('div', { class: 'estrellas' }, estado(m).map((x) => el('i', { class: x ? 'si' : '' }, '★'))),
      i >= 0 && s.total ? barra(va(m, s) / s.meta, `${va(m, s)}/${s.meta}`) : null, i < 0 ? null : premio(app, s.premio, m.mundo)]);
  };
  const fila = (m, i) => {
    const s = i < 0 ? null : m.estrellas[i];
    return boton([dibujoMision(m, Math.max(0, i), 56), el('div', { class: 'datos' }, el('strong', {}, s ? s.texto : m.nombre),
      s ? barra(...lleva(app, m, i)) : el('small', {}, '¡Completa!'), s ? premio(app, s.premio, m.mundo) : null)], () => detalle(m), 'quieta alta');
  };

  if (vista === 'todas') {
    const lista = datos.MISIONES.filter((m) => m.mundo === app.mundo().id).sort((a, b) => (estado(a).every(Boolean) - estado(b).every(Boolean)) || a.dificultad - b.dificultad);
    marco(raiz, app, { titulo: 'Misiones', clase: 'calma-tablon', monedas: [], volver: () => otra(null),
      cuerpo: [el('h2', { class: 'rotulo-s' }, ARTE[app.mundo().id]?.nombre || ''), rejilla(lista.map((m) => { const i = estado(m).findIndex((x) => !x), e = i < 0 ? null : m.estrellas[i]; return carta(dibujoMision(m, Math.max(0, i), 96), e ? e.texto : m.nombre, e ? `${estado(m).filter(Boolean).length} de 3 estrellas` : '¡Completa!', () => detalle(m)); }))] });
    return;
  }
  // los premios esperan aquí y se recogen todos de una vez (ya están abonados)
  const fiesta = (p.ajustes.celebrar || []).map((f) => { const m = datos.MISIONES.find((x) => x.id === f.id); return m?.estrellas[f.i] ? { m, i: f.i, s: m.estrellas[f.i] } : null; }).filter(Boolean);
  if (fiesta.length) return void marco(raiz, app, { titulo: 'Misiones', clase: 'calma-tablon', monedas: [],
    cuerpo: [el('div', { class: 'destacado' }, ic('estrellaPremio', 110), el('h2', {}, fiesta.length === 1 ? '¡Misión cumplida!' : `¡${fiesta.length} misiones cumplidas!`)),
      ...fiesta.slice(-4).map((x) => el('div', { class: 'premio-l' }, dibujoMision(x.m, x.i, 48), el('div', {}, el('strong', {}, x.s.texto), premio(app, x.s.premio, x.m.mundo))))],
    principal: { texto: fiesta.length === 1 ? 'COBRAR' : 'COBRAR TODO', onclick: () => { app.cambia((q) => { q.ajustes.celebrar = []; }); app.suena('premio'); rehaz(); } } });
  const tres = activas(app);
  // las tres se siguen solas durante el viaje; lo que el jugador fijó a mano no se toca
  const ids = tres.map((x) => x.m.id), aMano = p.fijadas.length && p.fijadas.join() !== (p.ajustes.autoFijadas || '') && p.fijadas.some((id) => { const e = p.misiones[id]?.estrellas; return !e || !e.every(Boolean); });
  if (!aMano && ids.join() !== p.fijadas.join()) app.cambia((q) => { q.fijadas = ids; q.ajustes.autoFijadas = ids.join(); });
  const [uno, ...otras] = tres;
  marco(raiz, app, {
    titulo: 'Misiones', clase: 'calma-tablon', monedas: [],
    cuerpo: uno ? [
      el('div', { class: 'destacado' }, dibujoMision(uno.m, uno.i, innerHeight < 640 ? 110 : 200), el('h2', {}, uno.s.texto),
        barra(...lleva(app, uno.m, uno.i)), el('div', { class: 'fila' }, el('small', {}, 'Ganas'), premio(app, uno.s.premio, uno.m.mundo))),
      ...otras.map((x) => fila(x.m, x.i)),
      boton('Ver todas', () => otra('todas'), 'quieta corta'),
    ] : [el('div', { class: 'destacado' }, ic('est_hecho', 120), el('h2', {}, '¡Todas cumplidas aquí!'))],
    lanzar: !uno, principal: uno ? { texto: 'IR A POR ELLA', onclick: () => app.viajar() } : null,
  });
  if (pedida) detalle(pedida);
}
