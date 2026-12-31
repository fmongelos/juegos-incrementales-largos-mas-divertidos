// Mapa: los planetas. Tocas uno y viajas.
import { el, boton, marco, pic, porque } from './componentes.js';
import { planeta, ORDEN_MUNDOS } from './dibujos.js';
import { MUNDOS as ARTE } from '../arte/mundos.js';
import * as P from '../meta/progreso.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, baja = innerHeight < 640, lado = baja ? 84 : 112;
  const abiertos = ORDEN_MUNDOS.filter((id) => datos.MUNDOS.some((m) => m.id === id) && P.mundoAbierto(p, datos, id));
  const siguiente = ORDEN_MUNDOS.find((id) => !abiertos.includes(id));
  const requiere = () => {
    const r = datos.MUNDOS.find((x) => x.id === siguiente)?.requiere;
    if (!r) return 'Llega pronto';
    return r.corazon && !p.mundos[r.corazon]?.corazon ? `Despierta ${ARTE[r.corazon].nombre}` : r.estrellas ? `Cumple ${r.estrellas} metas` : 'Llega pronto';
  };
  // de arriba abajo, en el orden en que se visitan
  let orden = 0;
  const ficha = (id, sub, clase, fn, nombre = ARTE[id].nombre, o = {}) => boton([
    el('b', { class: 'm-num' }, String(++orden)),
    pic(lado, lado, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.4, t, id, o), { vivo: !o.bloqueado }),
    el('span', { class: 'm-datos' }, el('strong', {}, nombre), el('small', {}, sub))], fn, 'm-planeta ' + clase);
  const ir = (id) => { app.cambia((q) => { q.mundo = id; }); app.viajar(); };
  const l = abiertos.map((id) => {
    const m = datos.MUNDOS.find((x) => x.id === id), rm = p.mundos[id];
    return ficha(id, rm?.corazon ? `Despierto · récord ${rm.record || 0} m` : `${rm?.record || 0} / ${m.profundo} m`, p.mundo === id ? 'aqui' : '', () => ir(id), ARTE[id].nombre, { despierto: rm?.corazon });
  });
  if (P.universoAbierto(p)) { const n = P.siguientePlaneta(p); l.push(ficha(ORDEN_MUNDOS[n % 3], `Planeta ${n}`, p.mundo.startsWith('inf') ? 'aqui' : '', () => ir('inf' + n), 'Sin fin', { despierto: true })); }
  if (siguiente) l.push(ficha(siguiente, requiere(), 'no', () => porque(raiz, app, { titulo: ARTE[siguiente].nombre, texto: requiere() === 'Llega pronto' ? 'Se está preparando.' : requiere() + '.' }), ARTE[siguiente].nombre, { bloqueado: true }));
  marco(raiz, app, { titulo: 'Mapa', clase: 'm-cueva', cuerpo: el('div', { class: 'm-lista' }, l) });
}
