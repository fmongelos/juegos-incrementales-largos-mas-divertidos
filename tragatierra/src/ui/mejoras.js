// Taller: el árbol de cinco ramas. Pestañas abajo (pulgar); el nodo se toca y se compra en la hoja.
import { el, boton, marco, ic, hoja, precio, candado, conPrecio, botonGrande, carta, rejilla } from './componentes.js';
import { RAMA_DE, ICONOS } from '../arte/iconos.js';
import * as P from '../meta/progreso.js';

const ICONO_NODO = { bocaza: 'mandibula', mordisco: 'dientes', sierra: 'trituradora', cuerno: 'taladro', racha: 'mision_racha', panza: 'estomago', patas: 'patas', fotosintesis: 'energia', cascara: 'caparazon', cintura: 'rebote', iman: 'iman', brillo: 'joyero', vetas: 'olfato', resina: 'ambar', trasto: 'hallazgo', mimos: 'est_vida', trote: 'patas', alcance: 'brujula', manada: 'nido', silbido: 'ritmo', furor: 'rayo', geodas: 'cuarzo', joyero: 'joyero', brote: 'huevo', capricho: 'estrellaPremio', 'veta-ambar': 'ambar' };
export const iconoNodo = (id, rama) => (ICONOS[ICONO_NODO[id]] ? ICONO_NODO[id] : RAMA_DE[rama]);
let rama = null, planetaArbol = null;   // rama: null = la recomendada, 'todas' = las cinco ramas
const NOMBRE_PLANETA = { huerto: 'Huerto', cristal: 'Grutas', panal: 'Panal' };

/** La mejora que se enseña sola: la más barata que se puede pagar; si no hay, la que está más cerca. */
export function recomendada(app) {
  const l = P.catalogo(app.perfil, app.datos).filter((a) => a.tipo === 'arbol');
  const precioDe = (a) => Object.entries(a.coste).reduce((s, [k, n]) => s + (k === 'gemas' ? n : n * 100), 0);
  const cerca = (a) => Math.min(...Object.entries(a.coste).map(([k, n]) => 1 - (a.falta?.[k] || 0) / n));
  return l.filter((a) => a.estado === 'comprable').sort((a, b) => precioDe(a) - precioDe(b))[0] || l.filter((a) => a.estado === 'falta').sort((a, b) => cerca(b) - cerca(a))[0] || null;
}

export function monta(raiz, app, extra) {
  if (extra !== undefined) rama = extra?.rama || null;
  const p = app.perfil, datos = app.datos;
  const todos = P.catalogo(p, datos).filter((a) => a.tipo === 'arbol');
  const def = (id) => datos.ARBOL.find((n) => n.id === id), de = (a) => def(a.id).mundo || 'huerto';
  const planetas = ['huerto', 'cristal', 'panal'].filter((m) => m === 'huerto' || p.mundos.huerto?.corazon || p.mundo === m);
  const planeta = planetas.includes(planetaArbol) ? planetaArbol : planetas.includes(p.mundo) ? p.mundo : 'huerto';
  const otra = (r) => { rama = r; raiz.dataset.pantalla = ''; monta(raiz, app); };

  const detalle = (id) => {
    const a = P.catalogo(p, datos).find((x) => x.tipo === 'arbol' && x.id === id);
    const accion = a.estado === 'comprable' ? { texto: conPrecio(app, 'MEJORAR', a.coste), onclick: () => { if (app.compra('arbol', id)) { monta(raiz, app); detalle(id); } } }
      : a.estado === 'falta' ? { texto: conPrecio(app, 'VIAJAR · te faltan', a.falta), onclick: () => app.viajar() } : a.estado === 'bloqueado' ? { texto: 'VIAJAR', onclick: () => app.viajar() } : null;
    hoja(raiz, [
      ic(iconoNodo(a.id, a.rama), 140), el('h2', {}, a.nombre), el('p', {}, a.desc),
      el('div', { class: 'fila cambio' }, el('b', {}, a.ahora), a.despues ? el('span', {}, '→') : null, a.despues ? el('b', { class: 'sube' }, a.despues) : null),
      a.estado === 'bloqueado' ? candado(a.condicion) : a.estado === 'max' ? el('p', {}, 'Al máximo') : null,
    ], accion ? botonGrande(accion) : []);
  };
  const fila = (a) => boton([
    ic(iconoNodo(a.id, a.rama), 56),
    el('div', { class: 'datos' }, el('strong', {}, a.nombre),
      el('small', {}, a.estado === 'bloqueado' ? a.condicion : a.estado === 'max' ? 'Al máximo' : a.desc),
      a.estado === 'bloqueado' || a.estado === 'max' ? null : precio(app, a.coste, a.falta)),
    a.estado === 'bloqueado' ? ic('est_candado', 24) : a.estado === 'max' ? ic('est_hecho', 26) : null,
  ], () => detalle(a.id), 'quieta alta' + (a.estado === 'comprable' ? ' lista' : ''));

  if (!rama) {
    const a = recomendada(app), puede = a?.estado === 'comprable';
    const cuerpo = a ? [el('div', { class: 'destacado' }, ic(iconoNodo(a.id, a.rama), innerHeight < 640 ? 130 : 210), el('h2', {}, a.nombre), el('p', {}, a.desc),
      el('div', { class: 'fila cambio' }, el('b', {}, a.ahora), el('span', { 'aria-hidden': 'true' }, '→'), el('b', { class: 'sube' }, a.despues))),
    boton('Ver todas', () => otra('todas'), 'quieta corta')] : [el('div', { class: 'destacado' }, ic('est_hecho', 160), el('h2', {}, 'Todo mejorado'))];
    marco(raiz, app, { titulo: 'Mejoras', monedas: a ? Object.keys(a.coste) : [], cuerpo, clase: 'calma-cueva', lanzar: !a,
      principal: !a ? null : puede ? { texto: conPrecio(app, 'MEJORAR', a.coste), mano: !Object.keys(p.arbol).length, onclick: () => { if (app.compra('arbol', a.id)) monta(raiz, app); } }
        : { texto: conPrecio(app, 'VIAJAR · te faltan', a.falta), onclick: () => app.viajar() } });
    return;
  }
  if (rama === 'todas') {
    marco(raiz, app, { titulo: 'Mejoras', monedas: ['gemas', 'mineral'], clase: 'calma-cueva', volver: () => otra(null),
      cuerpo: rejilla(datos.RAMAS.map((r) => {
        const n = todos.filter((a) => a.rama === r && a.estado === 'comprable').length;
        return carta(ic(RAMA_DE[r], innerHeight < 640 ? 64 : 96), r, n ? (n === 1 ? '1 para comprar' : n + ' para comprar') : 'Aún nada', () => otra(r), n ? 'lista' : '');
      })) });
    return;
  }
  const sig = planetas[(planetas.indexOf(planeta) + 1) % planetas.length];
  marco(raiz, app, {
    titulo: 'Mejoras', monedas: ['gemas', 'mineral'], clase: 'calma-cueva', volver: () => otra('todas'),
    cuerpo: [el('h2', { class: 'rotulo-s' }, rama + (planetas.length > 1 ? ' · ' + NOMBRE_PLANETA[planeta] : '')), ...todos.filter((a) => a.rama === rama && de(a) === planeta).map(fila),
      planetas.length > 1 ? boton('Ver las de ' + NOMBRE_PLANETA[sig], () => { planetaArbol = sig; otra(rama); }, 'quieta corta') : null],
  });
}
