// Dos pinturas tras el primer viaje: el principio y la misión. Un toque pasa; «Saltar» las quita.
import { el, boton, pic, repinta, bloquea } from './componentes.js';
import { pintaEscena, ZONAS } from '../arte/escenas.js';
import { alCargar } from '../arte/imagenes.js';

const LAMINAS = [['historia_1', 'El corazón del planeta se ha dormido.'], ['historia_2', 'Baja, come todo lo que puedas y despiértalo.']];
let lienzo = null;
alCargar((id) => { if (id.startsWith('historia_') && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app, sigue, n = 0) {
  bloquea();
  const W = Math.min(480, innerWidth), H = innerHeight, [id, texto] = LAMINAS[n];
  let caja = null;
  lienzo = pic(W, H, (g, w, h, t) => { const m = pintaEscena(g, id, W, H, t); caja = m.R(ZONAS[id].libre); }, { vivo: true });
  const avanza = () => (n + 1 < LAMINAS.length ? monta(raiz, app, sigue, n + 1) : sigue());
  const cartel = el('p', { class: 'relato' }, texto);
  const arriba = ZONAS[id].libre[1] < 0.5;
  cartel.style[arriba ? 'top' : 'bottom'] = arriba ? Math.max(12, caja?.y || 40) + 'px' : '96px';
  raiz.replaceChildren(el('section', { class: 'portada historia', onclick: avanza }, lienzo, cartel,
    el('div', { class: 'acciones' },
      boton('Saltar', (e) => { e.stopPropagation(); sigue(); }, 'saltar'),
      boton(n + 1 < LAMINAS.length ? 'SEGUIR' : 'CONTINUAR', () => {}, 'principal'))));
}
