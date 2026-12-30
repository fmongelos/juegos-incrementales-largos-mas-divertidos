// Portada al volver a abrir el juego. La primera vez no sale: se empieza excavando. Un toque y adentro.
import { el, boton, pic, repinta } from './componentes.js';
import { planeta } from './dibujos.js';
import { personaje } from '../arte/personajes.js';
import { imagen, alCargar } from '../arte/imagenes.js';

let lienzo = null;
alCargar((id) => { if (id === 'portada' && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app, sigue) {
  const W = Math.min(480, innerWidth), H = innerHeight;
  lienzo = pic(W, H, (g, w, h, t) => {
    const img = imagen('portada');
    if (img) { const k = Math.max(W / img.naturalWidth, H / img.naturalHeight); g.drawImage(img, (W - img.naturalWidth * k) / 2, (H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); return; }
    const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#2a1242'); d.addColorStop(1, '#b06a36'); g.fillStyle = d; g.fillRect(0, 0, W, H);
    planeta(g, W / 2, H * 0.66, W * 0.32, t, app.mundo().id);
    personaje(g, W / 2, H * 0.4 + Math.sin(t * 2) * 6, W * 0.3, t, { id: app.perfil.personaje, estado: 'feliz' });
  });
  const b = boton('TOCA PARA SEGUIR', () => {}, 'principal viajar');
  raiz.replaceChildren(el('section', { class: 'portada', onclick: () => sigue() }, lienzo, el('h1', {}, 'TRAGATIERRA'), b));
}
