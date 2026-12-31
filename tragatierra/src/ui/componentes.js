import { alCargar } from '../arte/imagenes.js';
// Piezas DOM compartidas: dibujos del arte en lienzos, monedas, barras, marco de pantalla y hojas.
import { fmt } from '../meta/numeros.js';
import { fondoCSS, superficie, TINTA } from '../arte/materiales.js';
import { icono } from '../arte/iconos.js';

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

// ---------- la única moneda ----------
export const gemas = (n) => el('span', { class: 'chip', 'data-moneda': 'gemas' }, ic('gema', 24, 'gemas'), el('b', {}, fmt(n)));
// ---------- hijos seguros ----------
const limpios = (hijos) => hijos.flat(Infinity).filter((h) => h !== null && h !== undefined && h !== false && h !== '');
/** replaceChildren sin que un «null» o «false» acabe escrito en pantalla. */
export const pon = (nodo, ...hijos) => nodo.replaceChildren(...limpios(hijos));

// ---------- palabras claras ----------
/** Las descripciones que vienen de los datos, sin nombres que ya no existen. */
export const llano = (texto) => String(texto ?? '').replace(/bien más/g, 'mucho más').replace(/\bmineral\b/g, 'gemas').replace(/\bIman\b/g, 'Imán').replace(/\biman\b/g, 'imán');

// ---------- el botón grande ----------
/** {texto (cadena o nodos), onclick, icono, apagado} */
export function botonGrande(o) {
  return boton([el('span', { class: 'rotulo' }, o.icono ? ic(o.icono, 28) : null, o.texto)], o.onclick, 'principal' + (o.apagado ? ' apagado' : ''));
}
// ---------- marco de pantalla ----------
/** Lo vacío o cerrado contesta al tocarlo: qué es, cómo se consigue y un solo botón. */
export function porque(raiz, app, { dibujo, titulo, texto, accion }) {
  hoja(raiz, [dibujo || ic('est_candado', 96), el('h2', {}, titulo), el('p', {}, texto)], botonGrande(accion || { texto: app.perfil.viajes ? 'OTRA VEZ' : 'EXCAVAR', onclick: () => app.viajar() }));
}
/** La vuelta a Mejoras, arriba a la izquierda. */
export const atras = (app, fn) => { const b = boton(['‹', el('span', {}, 'Mejoras')], fn || (() => app.abrir('mejoras')), 'p-redondo volver'); b.setAttribute('aria-label', 'Volver a Mejoras'); return b; };
/** Equipo, Mapa y Ajustes: vuelta, título, contenido y el mismo botón rosa para excavar. o: {titulo, cuerpo, clase} */
export function marco(raiz, app, o) {
  if (raiz.dataset.pantalla !== o.titulo || raiz.querySelector('.velo')) bloquea();
  const antes = raiz.querySelector('.p-medio'), y = antes && raiz.dataset.pantalla === o.titulo ? antes.scrollTop : 0;
  raiz.dataset.pantalla = o.titulo;
  const cuerpo = el('div', { class: 'p-medio' }, o.cuerpo);
  pon(raiz, el('section', { class: 'pantalla principal-p p-sub ' + (o.clase || '') + (innerHeight < 640 ? ' baja' : '') },
    el('div', { class: 'p-barra' }, atras(app), el('h1', { class: 'p-titulo' }, o.titulo), el('span', { class: 'p-hueco' })),
    cuerpo,
    el('div', { class: 'p-pie' }, boton(el('span', {}, app.perfil.viajes ? 'OTRA VEZ' : 'EXCAVAR'), () => app.viajar(), 'p-otra principal'))));
  cuerpo.scrollTop = y;
  // si la pantalla sigue por debajo, se ve: una flecha encima del botón, hasta que se llega al final
  const flecha = el('i', { class: 'p-sigue', 'aria-hidden': 'true' }), mira = () => { flecha.hidden = cuerpo.scrollHeight - cuerpo.clientHeight - cuerpo.scrollTop < 12; };
  cuerpo.parentNode.querySelector('.p-pie').prepend(flecha);
  cuerpo.addEventListener('scroll', mira, { passive: true }); mira();
  return cuerpo;
}

/** Hoja que sube desde abajo (detalle de algo). Devuelve cierra(). */
export function hoja(raiz, contenido, acciones = [], { sinX = false } = {}) {
  raiz.querySelector('.velo')?.remove();
  const vuelve = document.activeElement;
  const cierra = () => { velo.remove(); bloquea(450); removeEventListener('keydown', tecla); if (vuelve?.isConnected) vuelve.focus(); };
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

/** La cifra entera hasta 9999 (un «1 k» clavado parece parado); de ahí en adelante, abreviada. */
export const cifra = (n) => (n < 10000 ? String(Math.max(0, Math.floor(n))) : fmt(n));
