// Portada al volver a abrir el juego. La primera vez no sale: se empieza excavando. Un toque y adentro.
import { el, boton, pic, repinta, bloquea } from './componentes.js';
import { pantallaTitulo } from '../arte/portada.js';
import { alCargar } from '../arte/imagenes.js';

let lienzo = null;
alCargar((id) => { if ((id === 'portada' || id === 'arte_presentacion') && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app, sigue) {
  bloquea();
  const W = Math.min(480, innerWidth), H = innerHeight, t0 = performance.now();
  lienzo = pic(W, H, (g) => { pantallaTitulo(g, W, H, (performance.now() - t0) / 1000); }, { vivo: true });
  // pequeño y abajo del todo: el corazón de la pintura queda a la vista
  const b = boton('TOCA PARA SEGUIR', () => {}, 'principal viajar pie');
  raiz.replaceChildren(el('section', { class: 'portada', onclick: () => sigue() }, lienzo, b));
}
