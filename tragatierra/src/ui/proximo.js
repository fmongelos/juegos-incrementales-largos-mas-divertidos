// «Lo próximo»: hasta tres cosas a punto de salir, dibujadas. Sin relojes ni premios que caducan.
// También aquí, el dibujo de cada estrella de misión: la cosa de la que trata y su número bien grande.
import { el, boton, pic, ic, barra, hoja } from './componentes.js';
import { iconoMision } from './hud.js';
import { icono } from '../arte/iconos.js';
import { enemigo, guardian, corazon } from '../arte/criaturas-mundo.js';
import { pintaCelda } from '../arte/mundos.js';
import { huevo } from '../arte/aliados.js';
import { tendero, IDS_TENDEROS } from '../arte/tenderos.js';
import { dibujaEquipo } from '../arte/equipo.js';
import * as P from '../meta/progreso.js';
import * as B from '../meta/botin.js';

const COSA = { ambar: 'ambar', gemas: 'gema', prof: 'mision_bajar', cofres: 'mision_cofre', mutaciones: 'mandibula', evoluciones: 'mandibula', frenesis: 'rayo', combo: 'mision_racha', cadena: 'mision_racha', geodas: 'cuarzo' };

function pinta(g, m, s, t, T) {
  const c = s?.cuenta, mundo = m.mundo;
  if (c === 'topos') enemigo(g, T / 2, T / 2, T * 0.8, t, { id: 'topo' });
  else if (c === 'aplastados' || c === 'rocas') pintaCelda(g, mundo, 'roca', T / 2, T / 2, T * 0.78, t, 0);
  else if (c === 'guardian') guardian(g, T / 2, T / 2, T * 0.72, t, { mundo });
  else if (c === 'corazon') corazon(g, T / 2, T / 2, T * 0.85, t, { mundo, despierto: true });
  else icono(g, COSA[c] || iconoMision(m), T / 2, T / 2, T * 0.86);
}
export function dibujoMision(m, i, T = 72) {
  const s = m.estrellas[Math.max(0, i)];
  return el('span', { class: 'dibujo-mision' }, pic(T, T, (g) => pinta(g, m, s, 1.3, T)), s.meta > 1 ? el('b', {}, String(s.meta)) : null);
}

/** Las tres cosas más a punto de pasar: {dibujo, titulo, sub, avance, ir}. */
export function loProximo(app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), l = [];
  for (const h of p.huevos) {
    const n = h.viaje ? Math.max(1, h.viaje - p.viajes) : 0;
    l.push({ avance: n ? Math.max(0.2, 1 - n / 4) : 0.45, titulo: n === 1 ? 'El huevo nace en tu próximo viaje' : n ? `El huevo nace en ${n} viajes` : 'Un huevo te espera abajo', ir: ['equipo', { pestana: 'aliados' }],
      dibujo: (g) => huevo(g, 32, 32, 46, 1.3, { mundo: 'huerto' }) });
  }
  const c = B.conjuntos(p).filter((x) => x.tengo > 0 && x.tengo < 4).sort((a, b) => b.tengo - a.tengo)[0];
  if (c) {
    const q = B.piezas(p).find((x) => c.piezas.includes(x.id) && !x.hallada);
    l.push({ avance: c.tengo / 4, titulo: c.tengo === 3 ? `Te falta 1 pieza de ${c.nombre}` : `${c.nombre}: ${c.tengo} de 4`, ir: ['armeria', { pestana: 'album' }],
      dibujo: (g) => dibujaEquipo(g, 32, 32, 52, 1, { conjunto: c.id, hueco: q?.hueco, rareza: q?.rareza }) });
  }
  const rm = p.mundos[mundo.id];
  if (rm && !rm.corazon && rm.record >= mundo.profundo * 0.4) l.push({ avance: Math.min(0.99, rm.record / mundo.profundo), titulo: `${mundo.guardian.nombre} está a ${Math.max(1, mundo.profundo - rm.record)} m de tu récord`, ir: ['mapa'],
    dibujo: (g) => guardian(g, 32, 32, 46, 1.3, { mundo: mundo.id }) });
  const m = datos.MISIONES.filter((x) => x.mundo === mundo.id).map((x) => {
    const i = (p.misiones[x.id]?.estrellas || [false, false, false]).findIndex((v) => !v), s = x.estrellas[i];
    return s?.total ? { x, i, s, v: (p.misiones[x.id]?.total?.[s.cuenta] || 0) / s.meta } : null;
  }).filter((x) => x && x.v >= 0.35).sort((a, b) => b.v - a.v)[0];
  if (m) l.push({ avance: Math.min(0.99, m.v), titulo: `Estrella a punto: ${m.s.texto}`, ir: ['misiones', { mision: m.x.id }], dibujo: (g) => pinta(g, m.x, m.s, 1.3, 64) });
  const s = P.puestos(p).find((x) => !x.abierto);
  if (s && IDS_TENDEROS.includes(s.id)) l.push({ avance: s.avance, titulo: 'Puesto nuevo en la Plaza', sub: s.falta, ir: ['plaza'], dibujo: (g) => tendero(g, 32, 34, 52, 1.3, { id: s.id }) });
  return l.sort((a, b) => b.avance - a.avance).slice(0, 3);
}
const fila = (app, x) => boton([pic(64, 64, x.dibujo), el('div', { class: 'datos' }, el('strong', {}, x.titulo), x.sub ? el('small', {}, x.sub) : null, barra(x.avance))], () => app.abrir(...x.ir), 'tarjeta arena');

export function tarjetasProximo(app) {
  const l = loProximo(app);
  return l.length ? [el('div', { class: 'seccion' }, el('h2', {}, 'Lo próximo')), ...l.map((x) => fila(app, x))] : [];
}
/** Cinta en la Madriguera: los tres dibujos; al tocar, la lista. */
export function cintaProximo(raiz, app) {
  const l = loProximo(app);
  if (!l.length) return null;
  return boton([el('span', {}, 'Lo próximo'), ...l.map((x) => pic(34, 34, (g) => { g.scale(34 / 64, 34 / 64); x.dibujo(g); }))],
    () => hoja(raiz, tarjetasProximo(app)), 'proximo');
}
