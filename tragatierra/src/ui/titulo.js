// Portada al volver a abrir el juego. La primera vez no sale: se empieza excavando. Un toque y adentro.
import { el, boton, pic, repinta } from './componentes.js';
import { pantallaTitulo } from '../arte/portada.js';
import { alCargar } from '../arte/imagenes.js';

let lienzo = null;
alCargar((id) => { if (id === 'portada' && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app, sigue) {
  const W = Math.min(480, innerWidth), H = innerHeight, t0 = performance.now();
  let donde = null;
  lienzo = pic(W, H, (g) => { donde = pantallaTitulo(g, W, H, (performance.now() - t0) / 1000); }, { vivo: true });
  const b = boton('TOCA PARA SEGUIR', () => {}, 'principal viajar');
  // entre el gusano y el corazón: ni uno ni otro quedan tapados
  b.style.top = (donde?.boton.cy || H * 0.8) - 32 + 'px';
  raiz.replaceChildren(el('section', { class: 'portada', onclick: () => sigue() }, lienzo, b));
}
