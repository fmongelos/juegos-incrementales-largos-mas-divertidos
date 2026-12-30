// El dibujo de una pieza y su rareza. La pantalla de piezas vive en Equipo > Objetos.
import { el, pic } from './componentes.js';
import { dibujaEquipo, RAREZAS } from '../arte/equipo.js';

const conj = (id) => id.slice(0, id.lastIndexOf('-'));
export const icoPieza = (q, tam = 56, extra = {}) => pic(tam, tam, (g) => dibujaEquipo(g, tam / 2, tam / 2, tam * 0.92, 1, { conjunto: conj(q.id), hueco: q.hueco, rareza: q.rareza, ...extra }), { etiqueta: q.nombre });
export const rareza = (r) => el('span', { class: 'rareza', style: 'color:' + RAREZAS[r].color }, `${'▲'.repeat(RAREZAS[r].n)} ${RAREZAS[r].nombre}`);

