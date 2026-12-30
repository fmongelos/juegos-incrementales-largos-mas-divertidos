// Piezas DOM compartidas. Interfaz provisional: el agente de interfaz la reemplaza.
import { fmt } from '../meta/numeros.js';
export function el(tag, props = {}, ...hijos) {
  const n = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k === 'class') n.className = v; else if (k.startsWith('on')) n[k] = v; else n.setAttribute(k, v === true ? '' : v); }
  n.append(...hijos.filter((h) => h !== null && h !== undefined && h !== false));
  return n;
}
export const boton = (texto, onclick, clase = '') => el('button', { type: 'button', class: clase, onclick }, texto);

export function monedas(app) {
  const p = app.perfil, m = app.datos.MUNDOS[0].mineral;
  return el('div', { class: 'monedas' }, el('b', { class: 'gemas' }, `${fmt(p.gemas)} gemas`), el('b', { class: 'mineral' }, `${fmt(p.minerales[m.id] || 0)} ${m.nombre.toLowerCase()}`), p.fichas ? el('b', {}, `${p.fichas} fichas`) : null);
}
export function coste(a) {
  if (a.estado === 'max') return 'AL MÁXIMO';
  if (a.estado === 'bloqueado') return a.condicion;
  const f = a.estado === 'falta', c = f ? a.falta : a.coste, partes = [];
  for (const k in c) if (c[k]) partes.push(fmt(c[k]) + ' ' + (k === 'ambar' ? 'ámbar' : k));
  return (f ? 'faltan ' : '') + partes.join(' + ');
}
export function ficha(app, a, alComprar) {
  return boton('', () => { if (app.compra(a.tipo, a.id)) alComprar(); }, `ficha ${a.estado}`).appendChild(el('span', { class: 'contenido' },
    el('strong', {}, `${a.nombre} ${a.tipo === 'arbol' ? a.nivel + '/' + a.max : ''}`), el('small', {}, a.desc),
    el('small', {}, a.despues && a.estado !== 'max' ? `${a.ahora} ▸ ${a.despues}` : a.ahora), el('em', {}, coste(a)))).parentNode;
}
// Marco común: título, contenido con scroll y «Viajar» siempre a un toque.
export function marco(raiz, app, titulo, cuerpo, volver = true) {
  raiz.replaceChildren(el('section', { class: 'pantalla' },
    el('header', {}, volver ? boton('‹', () => app.abrir('madriguera'), 'volver') : el('span'), el('h1', {}, titulo), monedas(app)),
    el('div', { class: 'cuerpo' }, ...cuerpo),
    el('footer', {}, boton('VIAJAR', () => app.viajar(), 'principal'))));
}
export function retratoDe(app, id, tam = 64) {
  const c = el('canvas', { width: tam * 2, height: tam * 2, class: 'retrato' }), g = c.getContext('2d');
  c.style.width = c.style.height = tam + 'px';
  if (app.arte.personajes?.retrato) app.arte.personajes.retrato(g, tam, tam, tam * 2, 1, { id });
  else { g.fillStyle = app.datos.PERSONAJES.find((p) => p.id === id)?.color || '#ff4fa8'; g.beginPath(); g.arc(tam, tam, tam * 0.7, 0, 7); g.fill(); }
  return c;
}
