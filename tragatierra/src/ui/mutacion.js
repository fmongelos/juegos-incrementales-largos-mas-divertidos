// Elige 1 de 3 mutaciones sin salir del viaje. Dibujo grande, nombre y una línea.
import { el, boton, ic, llano } from './componentes.js';
import { ICONOS } from '../arte/iconos.js';
import { cambiaOpciones } from '../meta/mascotas.js';

const ALIAS = { cola: 'patas', brasa: 'lava', gula: 'estomago', cuernos: 'taladro', linterna: 'brujula', piel: 'petreo', manadita: 'nido', sifon: 'rebote', muelle: 'muelle', temblor: 'trituradora', guia: 'olfato', antimiel: 'cera', aspiradora: 'iman', cohete: 'estrellafugaz', latido: 'vampiro', corte: 'doble_boca', terremoto: 'gigante' };
export const iconoMutacion = (m) => [m.icono, ALIAS[m.id], m.id].find((x) => ICONOS[x]) || 'mandibula';

export function monta(raiz, app, V) {
  const t0 = performance.now();
  const cartas = V.opciones.map((m, i) => {
    const pareja = (V.cfg.evoluciones || []).find((e) => e.requiere.includes(m.id) && e.requiere.every((id) => id === m.id || V.mutaciones.some((x) => x.def.id === id)));
    const media = !pareja && (V.cfg.evoluciones || []).find((e) => e.requiere.includes(m.id) && !V.mutaciones.some((x) => x.def === e));
    const b = boton([ic(iconoMutacion(m), 64), el('div', { class: 'datos' }, el('strong', {}, m.nombre), el('small', {}, llano(app, m.desc)), pareja ? el('small', { class: 'evo' }, '¡Evoluciona en ' + pareja.nombre + '!') : media ? el('small', { class: 'mitad' }, 'Junta 2 y consigues ' + media.nombre) : null)],
      () => { if (performance.now() - t0 > 350) app.elige(i); }, 'tarjeta carta aparece ' + (pareja ? 'oro' : ['', 'madera', 'magenta', ''][i % 4]));
    b.style.animationDelay = i * 0.07 + 's';
    return b;
  });
  raiz.replaceChildren(el('div', { class: 'velo mutacion' }, el('h1', {}, '¡MUTACIÓN!'), el('p', { class: 'nota' }, 'Dura lo que dure este viaje'), ...cartas,
    app.perfil.mascota === 'dudas' && !V.cambiadas ? boton('Dudas: cambiar las tres', () => { if (cambiaOpciones(app.perfil, V).ok) { app.suena('topo'); monta(raiz, app, V); } }) : ''));
}
