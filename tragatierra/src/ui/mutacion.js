import { el, boton } from './componentes.js';
export function monta(raiz, app, V) {
  // un toque accidental al seguir arrastrando no debe elegir: los botones tardan un instante en activarse
  const listo = performance.now() + 350;
  raiz.replaceChildren(el('section', { class: 'mutacion' }, el('h2', {}, '¡Mutación!'),
    ...V.opciones.map((m, i) => boton('', () => { if (performance.now() > listo) app.elige(i); }, 'carta').appendChild(el('span', {}, el('strong', {}, m.nombre), el('small', {}, m.desc))).parentNode)));
  raiz.querySelectorAll('.carta').forEach((b, i) => { b.style.borderColor = V.opciones[i].color; });
}
