import { el, ficha, marco } from './componentes.js';
import { catalogo } from '../meta/progreso.js';
export function monta(raiz, app) {
  const pinta = () => {
    const l = catalogo(app.perfil, app.datos), grupos = [];
    const grupo = (nombre, items) => { if (items.length) grupos.push(el('h2', {}, nombre), el('div', { class: 'rejilla' }, ...items.map((a) => ficha(app, a, pinta)))); };
    grupo('Atajos', l.filter((a) => a.tipo === 'atajo'));
    for (const rama of app.datos.RAMAS) grupo(rama, l.filter((a) => a.rama === rama));
    const y = raiz.querySelector('.cuerpo')?.scrollTop || 0;
    marco(raiz, app, 'Mejoras', grupos);
    raiz.querySelector('.cuerpo').scrollTop = y;
  };
  pinta();
}
