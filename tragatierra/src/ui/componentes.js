import { alCargar } from '../arte/imagenes.js';
// Piezas DOM compartidas: dibujos del arte en lienzos, monedas, barras, marco de pantalla y hojas.
import { fmt } from '../meta/numeros.js';
import { fondoCSS, superficie, TINTA } from '../arte/materiales.js';
import { icono, MINERAL_DE } from '../arte/iconos.js';

export function el(tag, props = {}, ...hijos) {
  const n = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k === 'class') n.className = v; else if (k.startsWith('on')) n[k] = v; else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v === true ? '' : v); }
  n.append(...hijos.flat(Infinity).filter((h) => h !== null && h !== undefined && h !== false));
  return n;
}
export const boton = (contenido, onclick, clase = '') => el('button', { type: 'button', class: clase, onclick }, contenido);

// ---------- dibujos ----------
// ---------- toques ----------
// Tras cambiar de pantalla o abrir/cerrar una hoja, el segundo toque de un doble toque no cuenta.
let libre = 0, tocado = 0;
export function bloquea(ms = 350) { libre = performance.now() + ms; tocado = performance.now(); }
if (typeof addEventListener === 'function') {
  addEventListener('click', (e) => { if (performance.now() < libre) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // sin tocar, las animaciones CSS se paran (ver html.reposo en estilo.css)
  setInterval(() => document.documentElement.classList.toggle('reposo', performance.now() - tocado > 4000), 1000);
  addEventListener('pointerdown', () => document.documentElement.classList.remove('reposo'), true);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { tocado = performance.now(); }, true);
}

const vivos = new Set();
let reloj = 0, antes = 0, quieto = false;
export const reduce = (si) => { quieto = si; };
export const estaQuieto = () => quieto;
function pinta(c, t) {
  const g = c.getContext('2d');
  g.setTransform(c.k, 0, 0, c.k, 0, 0); g.clearRect(0, 0, c.lw, c.lh);
  c.draw(g, c.lw, c.lh, t);
}
function anima(ms) {
  reloj = requestAnimationFrame(anima);
  if (ms - antes < (performance.now() - tocado > 4000 ? 160 : 40)) return; antes = ms;   // sin tocar, a 6 fps: menos batería
  for (const c of vivos) {
    if (!c.isConnected) { if (c.visto) vivos.delete(c); continue; }
    c.visto = true;
    const b = c.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) pinta(c, ms / 1000);
  }
  if (!vivos.size) { cancelAnimationFrame(reloj); reloj = 0; }
}
/** Lienzo de w x h px CSS con draw(g,w,h,t). vivo: se anima mientras esté en pantalla. */
export function pic(w, h, draw, { vivo = false, clase = '', etiqueta = '' } = {}) {
  const k = Math.min(2, devicePixelRatio || 1), c = el('canvas', { width: Math.round(w * k), height: Math.round(h * k), class: 'pic ' + clase, 'aria-label': etiqueta || undefined, 'aria-hidden': etiqueta ? undefined : 'true' });
  c.style.width = w + 'px'; c.style.height = h + 'px';
  Object.assign(c, { lw: w, lh: h, k, draw });
  pinta(c, 1.3);
  if (vivo && !quieto) { vivos.add(c); if (!reloj) reloj = requestAnimationFrame(anima); }
  return c;
}
export const repinta = (c) => pinta(c, performance.now() / 1000);
// cuando llega una pintura, los dibujos quietos de la pantalla se vuelven a pintar (una sola vez por tanda)
let tanda = 0;
alCargar(() => { tanda ||= requestAnimationFrame(() => { tanda = 0; for (const c of document.querySelectorAll('canvas.pic')) if (c.draw) repinta(c); }); });
export const ic = (id, tam = 28, etiqueta) => pic(tam, tam, (g) => icono(g, id, tam / 2, tam / 2, tam), { etiqueta, clase: 'ic' });

// ---------- monedas ----------
export const idMineral = (mundo) => mundo?.mineral?.id;
export const NOMBRE_MONEDA = { gemas: 'gemas', fichas: 'fichas', chatarra: 'chatarra' };
export function iconoMoneda(datos, k) {
  if (k === 'gemas') return 'gema';
  if (k === 'fichas') return 'ficha';
  if (k === 'chatarra') return 'chatarra';
  const m = datos.MUNDOS.find((x) => x.mineral.id === k);
  return MINERAL_DE[m?.id] || 'ambar';
}
export const nombreMoneda = (datos, k) => NOMBRE_MONEDA[k] || datos.MUNDOS.find((x) => x.mineral.id === k)?.mineral.nombre.toLowerCase() || k;
export const saldo = (p, k) => (k === 'gemas' || k === 'fichas' || k === 'chatarra' ? p[k] : p.minerales[k] || 0);
export const chip = (datos, k, n, clase = '') => el('span', { class: 'chip ' + clase, 'data-moneda': k }, ic(iconoMoneda(datos, k), 24, nombreMoneda(datos, k)), el('b', {}, fmt(n)));
/** Como mucho tres monedas a la vista. */
export function monedas(app, claves) {
  const p = app.perfil, m = app.mundo().mineral.id;
  return el('div', { class: 'monedas' }, (claves || ['gemas', m, 'fichas']).slice(0, 3).map((k) => chip(app.datos, k === 'mineral' ? m : k, saldo(p, k === 'mineral' ? m : k))));
}
export function precio(app, coste, falta) {
  return el('span', { class: 'precio' }, Object.entries(coste || {}).filter(([, n]) => n).map(([k, n]) => el('span', { class: 'parte' + (falta?.[k] ? ' falta' : '') }, ic(iconoMoneda(app.datos, k), 20, nombreMoneda(app.datos, k)), fmt(n), k === 'gemas' || k === 'fichas' || k === 'chatarra' ? null : el('i', {}, nombreMoneda(app.datos, k)))));
}

export function barra(v, texto, clase = '') {
  const i = el('i'); i.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
  return el('div', { class: 'barra ' + clase }, i, texto ? el('span', {}, texto) : null);
}
export const candado = (falta, avance) => el('div', { class: 'candado' }, ic('est_candado', 26), el('div', {}, el('span', {}, falta), avance === undefined ? null : barra(avance, Math.round(avance * 100) + ' %')));

// ---------- marco de pantalla ----------
/**
 * o: {titulo, monedas:[claves], escena: nodo (dibujo de cabecera), cuerpo:[nodos], pestanas: nodo,
 *     principal: {texto, onclick, apagado, icono}, volver: id de pantalla | false, clase}
 * Sin `principal`, el botón grande es VIAJAR. Con él, VIAJAR queda al lado: siempre a un toque.
 */
export function marco(raiz, app, o) {
  if (raiz.dataset.pantalla !== o.titulo || raiz.querySelector('.velo')) bloquea();
  const foco = raiz.contains(document.activeElement) ? document.activeElement.textContent : null;
  const antes = raiz.querySelector('.cuerpo'), y = antes && raiz.dataset.pantalla === o.titulo ? antes.scrollTop : 0;
  raiz.dataset.pantalla = o.titulo;
  const viaja = () => app.viajar();
  const pie = el('footer', {},
    o.pestanas || null,
    el('div', { class: 'acciones' },
      o.volver === false ? null : boton(ic('est_subir', 30, 'Volver'), () => app.abrir(o.volver || 'madriguera'), 'cuadrado volver'),
      o.principal ? boton(el('span', { class: 'rotulo' }, o.principal.icono ? ic(o.principal.icono, 28) : null, o.principal.texto), o.principal.onclick, 'principal' + (o.principal.apagado ? ' apagado' : ''))
        : boton(el('span', { class: 'rotulo' }, 'VIAJAR'), viaja, 'principal viajar'),
      o.principal && o.viajar !== false ? boton(el('span', {}, ic('mision_bajar', 26, 'Viajar'), el('small', {}, 'Viajar')), viaja, 'cuadrado irse') : null));
  const cuerpo = el('div', { class: 'cuerpo' }, o.cuerpo);
  raiz.replaceChildren(el('section', { class: 'pantalla ' + (o.clase || '') },
    el('header', {}, el('h1', {}, o.titulo), monedas(app, o.monedas)),
    o.escena ? el('div', { class: 'escena' }, o.escena) : null,
    cuerpo, pie));
  cuerpo.scrollTop = y;
  if (foco) [...raiz.querySelectorAll('button')].find((b) => b.textContent === foco)?.focus();
  return cuerpo;
}

/** Hoja que sube desde abajo (detalle de algo). Devuelve cierra(). */
export function hoja(raiz, contenido, acciones = [], { sinX = false } = {}) {
  raiz.querySelector('.velo')?.remove();
  const vuelve = document.activeElement;
  const cierra = () => { velo.remove(); bloquea(); removeEventListener('keydown', tecla); if (vuelve?.isConnected) vuelve.focus(); };
  const tecla = (e) => { if (!velo.isConnected) removeEventListener('keydown', tecla); else if (e.key === 'Escape') cierra(); };
  addEventListener('keydown', tecla);
  bloquea();
  const velo = el('div', { class: 'velo', onclick: (e) => { if (e.target === velo) cierra(); } },
    el('div', { class: 'hoja', role: 'dialog' },
      el('div', { class: 'hojacuerpo' }, contenido),
      el('div', { class: 'acciones' }, sinX ? null : boton(ic('est_cerrar', 30, 'Cerrar'), cierra, 'cuadrado'), acciones)));
  raiz.append(velo);
  if (vuelve && vuelve !== document.body) velo.querySelector('button')?.focus();
  return cierra;
}

// ---------- materiales en CSS ----------
export function vistePiel() {
  const R = document.documentElement.style;
  const pon = (n, mat, o) => R.setProperty('--' + n, `url(${fondoCSS(mat, 144, 80, { radio: 16, semilla: 3, ...o })})`);
  pon('madera', 'madera'); pon('piedra', 'piedra'); pon('arena', 'arenisca'); pon('magenta', 'magenta'); pon('gema', 'gema'); pon('apag', 'apagada'); pon('oro', 'oro'); pon('metal', 'metal'); pon('cristal', 'cristal');
}
export { superficie, TINTA };
