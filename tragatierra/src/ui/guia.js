// El orden en que se abre el juego y la barra de abajo: una cosa nueva cada vez, señalada con una mano.
// Nadie pierde nada: una partida que ya venía jugando lo encuentra todo abierto.
import { puestos, fragua } from '../meta/progreso.js';
import { cofresPendientes, piezas } from '../meta/botin.js';

export function modo(p) { if (!p.ajustes.nav) p.ajustes.nav = p.viajes > 2 ? 'todo' : 'paso'; return p.ajustes.nav; }

const REGLA = {
  mejoras: { viajes: 1, ya: () => false },
  equipo: { viajes: 2, ya: () => false },
  aliados: { viajes: 3, ya: () => false },
  misiones: { viajes: 4, ya: () => false },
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
/** El único punto de aviso de la barra: algo que recoger o hacer ya. */
export function punto(app, aqui) {
  const p = app.perfil;
  const toca = {
    equipo: () => cofresPendientes(p).total > 0 || piezas(p).some((q) => q.hallada && !p.puesto[q.hueco]),
    plaza: () => p.fichas > 0 && tiendas(app)[0].abierto,
  };
  return Object.keys(toca).find((id) => id !== aqui && abierta(p, id) && toca[id]()) || null;
}
