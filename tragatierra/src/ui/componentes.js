import { alCargar } from '../arte/imagenes.js';
// Piezas DOM compartidas: dibujos del arte en lienzos, monedas, barras, marco de pantalla y hojas.
import { fmt } from '../meta/numeros.js';
import { fondoCSS, superficie, TINTA } from '../arte/materiales.js';
import { icono, MINERAL_DE } from '../arte/iconos.js';
import { abierta, faltaPara, visita, punto } from './guia.js';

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
  // Un toque, una acción: tras pulsar, lo siguiente se ignora hasta que el dedo se levanta y pasan 350 ms;
  // si al pulsar ese botón pasa a decir o hacer otra cosa, 650. Vale también para el dedo que ya estaba puesto.
  let pisadoEnGuarda = false, pulsado = null;
  const cuenta = (b) => b.matches('button, .chip') && !b.matches('.paso, [role=tab], .volver, .cuadrado');
  const firma = () => { const b = document.querySelector('.velo button.principal') || document.querySelector('#ui footer button.principal'); return b ? b.textContent : ''; };
  const grande = (b) => !!b && b.matches('.principal, [data-nav=viajar]');
  let libreP = 0;   // el botón grande, cuando ha cambiado, espera un poco más
  addEventListener('pointerdown', (e) => { pisadoEnGuarda = performance.now() < libre || (grande(e.target.closest?.('button')) && performance.now() < libreP); }, true);
  addEventListener('click', (e) => {
    const pisado = pisadoEnGuarda && e.detail > 0, t = performance.now(), b = e.target.closest?.('button, .chip'); pisadoEnGuarda = false;
    if (pisado || t < libre || (grande(b) && t < libreP)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    pulsado = b ? firma() : null;
  }, true);
  addEventListener('click', (e) => {
    const b = e.target.closest?.('button, .chip');
    if (!b || !cuenta(b)) return;
    libre = Math.max(libre, performance.now() + 350);
    if (grande(b) && firma() !== pulsado) libreP = performance.now() + 650;   // una pestaña no frena a VIAJAR
  });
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
  if (ms - antes < 32 || quieto || document.hidden) return; antes = ms;   // como mucho 30 fps
  const parado = performance.now() - tocado;   // sin tocar se baja el ritmo: menos batería
  for (const c of vivos) {
    if (!c.isConnected) { if (c.visto) vivos.delete(c); continue; }
    c.visto = true;
    if (ms - (c.ultimo || 0) < (c.agil ? (parado > 60000 ? 80 : 32) : parado > 4000 ? 160 : 40)) continue;
    const b = c.getBoundingClientRect();
    if (b.bottom <= 0 || b.top >= innerHeight || c.checkVisibility?.() === false) continue;
    c.ultimo = ms; pinta(c, ms / 1000);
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
  // como mucho dos, y una moneda no sale hasta que se ha ganado
  return el('div', { class: 'monedas' }, [...new Set((claves || ['gemas', m]).map((k) => (k === 'mineral' ? m : k)))].filter((k) => k === 'gemas' || saldo(p, k) > 0).slice(0, 2).map((k) => chip(app.datos, k, saldo(p, k))));
}
export function precio(app, coste, falta) {
  return el('span', { class: 'precio' }, Object.entries(coste || {}).filter(([, n]) => n).map(([k, n]) => el('span', { class: 'parte' + (falta?.[k] ? ' falta' : '') }, ic(iconoMoneda(app.datos, k), 20, nombreMoneda(app.datos, k)), fmt(n), k === 'gemas' || k === 'fichas' || k === 'chatarra' ? null : el('i', {}, nombreMoneda(app.datos, k)))));
}

export function barra(v, texto, clase = '') {
  const i = el('i'); i.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
  return el('div', { class: 'barra ' + clase }, i, texto ? el('span', {}, texto) : null);
}
export const candado = (falta, avance) => el('div', { class: 'candado' }, ic('est_candado', 26), el('div', {}, el('span', {}, falta), avance === undefined ? null : barra(avance, Math.round(avance * 100) + ' %')));

// ---------- hijos seguros ----------
const limpios = (hijos) => hijos.flat(Infinity).filter((h) => h !== null && h !== undefined && h !== false && h !== '');
/** replaceChildren y append sin que un «null» o «false» acabe escrito en pantalla. */
export const pon = (nodo, ...hijos) => nodo.replaceChildren(...limpios(hijos));
export const mete = (nodo, ...hijos) => nodo.append(...limpios(hijos));

// ---------- palabras claras ----------
/** Nada de «mineral» suelto ni frases raras venidas de los datos. */
export const llano = (app, texto) => String(texto ?? '').replace(/bien más/g, 'mucho más').replace(/Mineral a elegir/g, 'Material de un planeta, a elegir')
  .replace(/\bmineral\b/g, nombreMoneda(app.datos, app.mundo().mineral.id)).replace(/\bIman\b/g, 'Imán').replace(/\biman\b/g, 'imán');

/** «Pronto: …», que también se puede tocar. */
export function pronto(texto, fn) { const b = boton(texto, fn, 'llano pronto'); b.dataset.porque = ''; return b; }

// ---------- listas largas ----------
/** Ficha de una rejilla de dos columnas: dibujo grande, nombre y una línea. */
export const carta = (dibujo, titulo, sub, fn, clase = '') => boton([dibujo, el('strong', {}, titulo), sub ? el('small', {}, sub) : null], fn, 'quieta ficha-l ' + clase);
export const rejilla = (cartas) => el('div', { class: 'rejilla' }, cartas);

// ---------- el botón grande ----------
/** {texto (cadena o nodos), onclick, icono, apagado, mano} */
export function botonGrande(o) {
  return boton([el('span', { class: 'rotulo' }, o.icono ? ic(o.icono, 28) : null, o.texto), o.mano ? manoEncima() : null], o.onclick, 'principal' + (o.apagado ? ' apagado' : ''));
}
export const manoEncima = () => pic(46, 50, manita, { vivo: true, clase: 'manita' });
/** «VERBO · 320» con el dibujo de cada moneda: el precio va dentro del botón. */
export const conPrecio = (app, verbo, coste) => [el('span', {}, verbo), ...Object.entries(coste || {}).filter(([, n]) => n).map(([k, n]) => el('span', { class: 'enboton' }, ic(iconoMoneda(app.datos, k), 24, nombreMoneda(app.datos, k)), fmt(n)))];

// ---------- marco de pantalla ----------
const BARRA = [['mejoras', 'Mejoras', 'rama_boca'], ['equipo', 'Equipo', 'caparazon'], ['viajar', 'Viajar', 'mision_bajar'], ['misiones', 'Misiones', 'estrellaPremio'], ['plaza', 'Plaza', 'ficha']];
function manita(g, w, h, t) {   // un dedo índice que señala hacia abajo
  g.translate(w / 2 - 2, h / 2 + Math.abs(Math.sin(t * 4)) * 6 - 4); g.fillStyle = '#ffd9b8'; g.strokeStyle = '#1d0926'; g.lineWidth = 3.5; g.lineJoin = 'round';
  const trozos = [[-6, -4, 11, 29, 5.5], [-15, -20, 32, 22, 9], [4, -6, 8, 14, 4], [11, -9, 8, 14, 4], [-19, -13, 9, 17, 4.5]];
  for (const m of [() => g.stroke(), () => g.fill()]) for (const r of trozos) { g.beginPath(); g.roundRect(...r); m(); }
}
function barraNav(app, aqui, lanzar) {
  const p = app.perfil, punto_ = punto(app, aqui);
  return el('nav', { class: 'nav' }, BARRA.map(([id, texto, icono]) => {
    const casa = id === 'viajar', ab = casa || abierta(p, id), lanza = casa && lanzar;
    return el('button', {
      type: 'button', class: (casa ? 'centro' : '') + (lanza ? ' principal viajar' : '') + (ab ? '' : ' cerrada') + (aqui === id ? ' aqui' : ''),
      'aria-current': aqui === id ? 'page' : null, 'data-nav': id,
      onclick: (e) => { if (casa) return app.viajar(); if (!ab) return porqueCerrado(e.currentTarget.closest('.pantalla').parentElement, app, id); app.abrir(id, {}); },
    }, ic(ab ? icono : 'est_candado', casa ? 40 : 30), el('span', {}, casa ? 'VIAJAR' : texto),
      punto_ === id ? el('i', { class: 'punto', 'aria-label': 'Hay algo listo' }) : null);
  }));
}
/** Lo vacío o cerrado contesta al tocarlo: qué es, cómo se consigue y un solo botón. */
export function porque(raiz, app, { dibujo, titulo, texto, accion }) {
  hoja(raiz, [dibujo || ic('est_candado', 96), el('h2', {}, titulo), el('p', {}, texto)], botonGrande(accion || { texto: 'VIAJAR', onclick: () => app.viajar() }));
}
const PESTANA = { mejoras: ['Mejoras', 'Gasta tus gemas para excavar más y mejor.'], equipo: ['Equipo', 'Tu criatura, sus piezas y quien te acompaña.'], aliados: ['Aliados', 'Compañeros que nacen de huevos y excavan contigo.'], misiones: ['Misiones', 'Retos con premio. Se abre con tu primer premio.'], plaza: ['La Plaza', 'Las tiendas y la Ruleta.'] };
export const porqueCerrado = (raiz, app, id) => porque(raiz, app, { titulo: PESTANA[id][0], texto: `${PESTANA[id][1]} ${faltaPara(app.perfil, id)}.` });
const PARA = { gemas: ['Pagan las mejoras, subir de nivel y el Bazar.', 'Se ganan excavando.'], fichas: ['Hacen girar la Ruleta.', 'Se ganan con las misiones y los hallazgos.'], chatarra: ['Sube y fabrica piezas.', 'Sale de los cofres y de las piezas repetidas.'], estelar: ['Paga la Constelación.', 'Se gana en los planetas sin fin.'] };
function explicaMoneda(raiz, app, k) {
  const mundo = app.datos.MUNDOS.find((x) => x.mineral.id === k), n = nombreMoneda(app.datos, k);
  const [para, de] = PARA[k] || ['Paga las mejoras grandes.', `Se excava en ${mundo?.nombre || 'los planetas'}.`];
  porque(raiz, app, { dibujo: ic(iconoMoneda(app.datos, k), 96, n), titulo: n[0].toUpperCase() + n.slice(1), texto: `${para} ${de}` });
}
/**
 * o: {titulo, seccion: pestaña de la barra, monedas:[claves], escena, cuerpo:[nodos], pestanas: nodo (sub-pestañas, arriba),
 *     principal: {texto, onclick, apagado, icono}, volver: fn | id de pantalla, arriba: [botones pequeños], clase}
 */
const SECCION = { 'Mejoras': 'mejoras', 'Equipo': 'equipo', 'Misiones': 'misiones', 'La Plaza': 'plaza', 'Madriguera': 'viajar', 'Armería': 'equipo', 'Mascotas': 'equipo', 'Sastrería': 'plaza', 'Bazar viajero': 'plaza', 'Ruleta': 'plaza', 'Fragua': 'plaza' };
const RAIZ = ['Mejoras', 'Equipo', 'Misiones', 'La Plaza', 'Madriguera'];
function casita(g, w, h) {
  g.translate(w / 2, h / 2); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#1d0926';
  g.fillStyle = '#ffd86a'; g.beginPath(); g.moveTo(-13, -2); g.lineTo(0, -13); g.lineTo(13, -2); g.lineTo(13, 13); g.lineTo(-13, 13); g.closePath(); g.stroke(); g.fill();
  g.fillStyle = '#c2571a'; g.beginPath(); g.roundRect(-4, 2, 8, 11, 2); g.fill();
}
function tocables(raiz, app) {
  for (const c of raiz.querySelectorAll('header .chip')) { c.setAttribute('role', 'button'); c.tabIndex = 0; c.onclick = () => explicaMoneda(raiz, app, c.dataset.moneda); }
}
/** Cambia las monedas de arriba sin repintar la pantalla. */
export function ponMonedas(raiz, app, claves) { raiz.querySelector('header .monedas')?.replaceWith(monedas(app, claves)); tocables(raiz, app); }
function casaBoton(app) {
  const b = boton(pic(32, 32, casita), () => app.abrir('madriguera'), 'llano casa-b');
  b.setAttribute('aria-label', 'Madriguera');
  return b;
}
export function marco(raiz, app, o) {
  if (raiz.dataset.pantalla !== o.titulo || raiz.querySelector('.velo')) bloquea();
  const foco = raiz.contains(document.activeElement) ? document.activeElement.textContent : null;
  const antes = raiz.querySelector('.cuerpo'), y = antes && raiz.dataset.pantalla === o.titulo ? antes.scrollTop : 0;
  raiz.dataset.pantalla = o.titulo;
  const aqui = o.seccion || SECCION[o.titulo] || null;
  if (aqui) visita(app.perfil, aqui);
  const volver = o.volver === false || (o.volver === undefined && RAIZ.includes(o.titulo)) ? null : o.volver || SECCION[o.titulo] || 'madriguera';
  const pie = el('footer', {},
    volver || o.principal ? el('div', { class: 'acciones' },
      volver ? boton(ic('est_subir', 30, 'Volver'), () => (typeof volver === 'function' ? volver() : app.abrir(volver === 'viajar' ? 'madriguera' : volver, {})), 'cuadrado volver') : null,
      o.principal ? botonGrande(o.principal) : null) : null,
    barraNav(app, aqui, o.lanzar));
  const cuerpo = el('div', { class: 'cuerpo' }, o.cuerpo);
  pon(raiz, el('section', { class: 'pantalla ' + (o.clase || '') },
    el('header', {}, o.titulo === 'Madriguera' ? null : casaBoton(app), el('h1', {}, o.titulo), monedas(app, o.monedas), o.arriba || null),
    o.pestanas || null,
    o.escena ? el('div', { class: 'escena' }, o.escena) : null,
    cuerpo, pie));
  cuerpo.scrollTop = y;
  tocables(raiz, app);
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
