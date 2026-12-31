// El orden en que se abre el juego y la barra de abajo: una cosa nueva cada vez, señalada con una mano.
// Nadie pierde nada: una partida que ya venía jugando lo encuentra todo abierto.
import { puestos, fragua } from '../meta/progreso.js';
import { cofresPendientes, piezas } from '../meta/botin.js';
import * as Museo from '../meta/museo.js';
import * as Logros from '../meta/logros.js';

export function modo(p) { if (!p.ajustes.nav) p.ajustes.nav = p.viajes > 0 ? 'todo' : 'paso'; return p.ajustes.nav; }

const REGLA = {
  mejoras: { viajes: 1, ya: () => false },
  equipo: { viajes: 2, ya: (p) => Object.keys(p.piezas).length > 0 || Object.keys(p.aliados).length > 0 || Object.keys(p.personajes).length > 1 },
  aliados: { viajes: 3, ya: (p) => Object.keys(p.aliados).length > 0 || !!p.mascota },
  misiones: { viajes: 4, ya: (p) => Object.values(p.misiones || {}).some((m) => m.estrellas.some(Boolean)) },
  plaza: { viajes: 6, ya: (p) => p.ruleta.giros > 0 },
};
export function abierta(p, id) {
  const r = REGLA[id];
  return !r || modo(p) === 'todo' || p.viajes >= r.viajes || r.ya(p);
}
export const faltaPara = (p, id) => {
  const n = REGLA[id].viajes - p.viajes;
  return n === 1 ? 'Se abre después de tu próximo viaje' : `Se abre dentro de ${n} viajes`;
};
export const visitado = (p, id) => !!p.ajustes.vistas?.[id];
export function visita(p, id) { if (!visitado(p, id)) p.ajustes.vistas = { ...p.ajustes.vistas, [id]: 1 }; }
/** La pestaña que toca enseñar con la mano (una sola). */
export function mano(p) {
  if (modo(p) !== 'paso') return null;
  for (const id of ['mejoras', 'equipo', 'aliados', 'misiones', 'plaza']) if (abierta(p, id) && !visitado(p, id)) return id === 'aliados' ? 'equipo' : id;
  return null;
}
/** La Fragua solo aparece cuando las gemas se amontonan de verdad. */
export function hayFragua(app) {
  const p = app.perfil;
  if (p.ajustes.fragua) return true;
  if (!fragua(p, app.datos).some((o) => o.alcanza)) return false;
  p.ajustes.fragua = true;
  return true;
}
const TIENDAS = ['ruleta', 'bazar', 'sastreria'];
export function tiendas(app) {
  const l = puestos(app.perfil);
  return [...TIENDAS.map((id) => ({ id, abierto: !!l.find((x) => x.id === id)?.abierto, falta: l.find((x) => x.id === id)?.falta })),
    { id: 'fragua', abierto: hayFragua(app), falta: 'Junta muchas gemas' }];
}
/** El único punto de aviso de la barra: algo nuevo que hacer desde la última vez que se miró esa pestaña. */
export function punto(app, aqui) {
  const p = app.perfil, vistos = (p.ajustes.puntos ||= {});
  const serie = (pre, n) => Array.from({ length: Math.min(99, n) }, (_, i) => pre + i);
  const hay = {
    misiones: () => (p.ajustes.celebrar || []).map((x) => x.id + x.i),
    equipo: () => [...serie('c', cofresPendientes(p).total), ...piezas(p).filter((q) => q.hallada && !p.puesto[q.hueco]).map((q) => q.id)],
    plaza: () => (tiendas(app)[0].abierto ? serie('f', p.fichas) : []),
    museo: () => premiosMuseo(p),
  };
  let dot = null;
  for (const id in hay) {
    if (!abierta(p, id)) continue;
    const ahora = hay[id]();
    vistos[id] = id === aqui ? ahora : (vistos[id] || []).filter((x) => ahora.includes(x));
    if (!dot && id !== 'museo' && ahora.some((x) => !vistos[id].includes(x))) dot = id;
  }
  return dot;
}
export const premiosMuseo = (p) => [...Museo.lista(p).filter((x) => x.puede), ...Logros.lista(p).filter((x) => x.puede)].map((x) => x.id);
