// Taller: el árbol de cinco ramas. Pestañas abajo (pulgar); el nodo se toca y se compra en la hoja.
import { el, boton, marco, pic, ic, hoja, precio, candado } from './componentes.js';
import { puesto, mostrador, tendero, TENDEROS } from '../arte/tenderos.js';
import { RAMA_DE, ICONOS } from '../arte/iconos.js';
import { seccionFragua } from './fragua.js';
import * as P from '../meta/progreso.js';

const ICONO_NODO = { bocaza: 'mandibula', mordisco: 'dientes', sierra: 'trituradora', cuerno: 'taladro', racha: 'mision_racha', panza: 'estomago', patas: 'patas', fotosintesis: 'energia', cascara: 'caparazon', cintura: 'rebote', iman: 'iman', brillo: 'joyero', vetas: 'olfato', resina: 'ambar', trasto: 'hallazgo', mimos: 'est_vida', trote: 'patas', alcance: 'brujula', manada: 'nido', silbido: 'ritmo', furor: 'rayo', geodas: 'cuarzo', joyero: 'joyero', brote: 'huevo', capricho: 'estrellaPremio', 'veta-ambar': 'ambar' };
export const iconoNodo = (id, rama) => (ICONOS[ICONO_NODO[id]] ? ICONO_NODO[id] : RAMA_DE[rama]);
let rama = 'Boca', planetaArbol = null;
const NOMBRE_PLANETA = { huerto: 'Huerto', cristal: 'Grutas', panal: 'Panal' };

// los nombres largos no caben en el cartel pintado (132 px): se les pone uno a su medida
function letrero(g, W, H, id) {
  const nombre = TENDEROS[id]?.puesto.toUpperCase();
  if (!nombre) return;
  g.save(); g.font = "900 13px 'Dela Gothic One','Arial Black',system-ui,sans-serif";
  const w = g.measureText(nombre).width + 20;
  if (w > 130) {
    g.fillStyle = TENDEROS[id].color; g.strokeStyle = '#1d0926'; g.lineWidth = 2.5; g.beginPath(); g.roundRect((W - w) / 2, H - 31, w, 24, 8); g.fill(); g.stroke();
    g.fillStyle = '#1d0926'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nombre, W / 2, H - 18);
  }
  g.restore();
}
export function cabeceraPuesto(id, t2 = 0) {
  const w = Math.min(480, innerWidth) - 16, h = innerHeight < 640 ? 108 : 150;
  return pic(w, h, (g, W, H, t) => { puesto(g, 0, 0, W, H, t, { id }); tendero(g, W / 2, H * 0.56, H * 0.8, t + t2, { id }); mostrador(g, 0, 0, W, H, t, { id }); letrero(g, W, H, id); }, { vivo: true });
}

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos;
  const todos = P.catalogo(p, datos).filter((a) => a.tipo === 'arbol');
  const def = (id) => datos.ARBOL.find((n) => n.id === id), de = (a) => def(a.id).mundo || 'huerto';
  const planetas = ['huerto', 'cristal', 'panal'].filter((m) => m === 'huerto' || p.mundos.huerto?.corazon || p.mundo === m);
  const enFragua = planetaArbol === 'fragua';
  const planeta = planetas.includes(planetaArbol) ? planetaArbol : planetas.includes(p.mundo) ? p.mundo : 'huerto';
  const nodos = todos.filter((a) => a.rama === rama && de(a) === planeta);
  const prof = (id) => (def(id).req ? 1 + prof(def(id).req) : 0);
  const niveles = [];
  for (const a of nodos) (niveles[prof(a.id)] ||= []).push(a);

  const detalle = (id) => {
    const a = P.catalogo(p, datos).find((x) => x.tipo === 'arbol' && x.id === id);
    const texto = a.estado === 'max' ? 'AL MÁXIMO' : a.estado === 'bloqueado' ? 'Cerrado' : 'MEJORAR';
    hoja(raiz, [
      ic(iconoNodo(a.id, a.rama), 96), el('h2', {}, a.nombre), el('p', {}, a.desc),
      el('div', { class: 'puntos' }, Array.from({ length: a.max }, (_, i) => el('i', { class: i < a.nivel ? 'si' : '' }))),
      el('div', { class: 'fila cambio' }, el('b', {}, a.ahora), a.despues ? ic('mision_bajar', 24) : null, a.despues ? el('b', { class: 'sube' }, a.despues) : null),
      a.estado === 'bloqueado' ? candado(a.condicion) : a.estado === 'max' ? null : el('div', { class: 'chip' }, precio(app, a.coste, a.falta)),
    ], boton(texto, () => { if (app.compra('arbol', id)) { monta(raiz, app); detalle(id); } }, 'principal' + (a.estado === 'comprable' ? '' : ' apagado')));
  };

  const nodo = (a) => {
    const b = boton([
      pic(52, 52, (g, w) => { g.globalAlpha = a.estado === 'bloqueado' ? 0.35 : 1; app.icono(g, iconoNodo(a.id, a.rama), w / 2, w / 2, w); g.globalAlpha = 1; }),
      el('span', {}, a.nombre),
      el('span', { class: 'puntos' }, Array.from({ length: a.max }, (_, i) => el('i', { class: i < a.nivel ? 'si' : '' }))),
      a.estado === 'bloqueado' ? el('small', { class: 'falta' }, ic('est_candado', 16), a.condicion) : a.estado === 'max' ? ic('est_hecho', 20, 'Al máximo') : precio(app, a.coste, a.falta),
    ], () => detalle(a.id), 'casilla nodo ' + a.estado);
    return b;
  };

  const hijos = [el('div', { class: 'fila planetas' }, ['huerto', 'cristal', 'panal'].map((m) => {
    const si = planetas.includes(m);
    return boton([si ? null : ic('est_candado', 18), NOMBRE_PLANETA[m]], () => { if (!si) return app.avisa(m === 'cristal' ? 'Despierta el Huerto para abrir sus mejoras' : 'Despierta las Grutas para abrir sus mejoras'); planetaArbol = m; raiz.dataset.pantalla = ''; monta(raiz, app); }, 'peq' + (m === planeta && !enFragua ? ' verde' : si ? '' : ' apagado'));
  }), boton([ic('gema', 20), 'Fragua'], () => { planetaArbol = 'fragua'; raiz.dataset.pantalla = ''; monta(raiz, app); }, 'peq' + (enFragua ? ' verde' : ' fragua-bt')))];
  if (enFragua) hijos.push(...seccionFragua(app, () => monta(raiz, app)));
  else niveles.forEach((fila, i) => {
    if (i) hijos.push(el('div', { class: 'ramal' }));
    hijos.push(el('div', { class: 'filanodos' }, fila.map(nodo)));
  });
  marco(raiz, app, {
    titulo: 'Taller', monedas: enFragua ? ['gemas', 'fichas'] : ['gemas', 'mineral'], escena: innerHeight >= 700 && !enFragua ? cabeceraPuesto('taller') : null,
    cuerpo: hijos,
    pestanas: enFragua ? null : el('div', { class: 'pestanas', role: 'tablist' }, datos.RAMAS.map((r) => {
      const n = todos.filter((a) => a.rama === r && a.estado === 'comprable').length;
      return el('button', { type: 'button', role: 'tab', 'aria-selected': String(r === rama), onclick: () => { rama = r; raiz.dataset.pantalla = ''; monta(raiz, app); } }, ic(RAMA_DE[r], 30), el('span', {}, r), n ? el('b', { class: 'cuantas' }, n) : null);
    })),
  });
}
