// Planetas: el elegido en grande, los demás abiertos en filas y una línea con el que viene.
import { el, boton, pic, ic, hoja, barra, conPrecio, porque, pronto } from './componentes.js';
import { escaparate } from './escaparate.js';
import { planeta, ORDEN_MUNDOS } from './dibujos.js';
import { MUNDOS as ARTE } from '../arte/mundos.js';
import { GUARDIANES } from '../arte/criaturas-mundo.js';
import * as P from '../meta/progreso.js';

const REGLAS = { huerto: 'Raíces que te lanzan', cristal: 'Cristales que resuenan', panal: 'La miel frena y alimenta', mar: 'El agua sigue tus túneles', fragua: 'El calor te acelera', reloj: 'Llaves y engranajes', luna: 'Poca gravedad', bostezo: 'Tu luz es tu energía' };

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, rehaz = () => monta(raiz, app);
  const abiertos = ORDEN_MUNDOS.filter((id) => datos.MUNDOS.some((m) => m.id === id) && P.mundoAbierto(p, datos, id));
  const siguiente = ORDEN_MUNDOS.find((id) => !abiertos.includes(id));
  const requiere = () => {
    const m = datos.MUNDOS.find((x) => x.id === siguiente), r = m?.requiere;
    if (!r) return 'Llega pronto';
    return [r.corazon && !p.mundos[r.corazon]?.corazon ? `Despierta ${ARTE[r.corazon].nombre}` : null, r.estrellas && P.estrellasTotales(p) < r.estrellas ? `Estrellas ${P.estrellasTotales(p)}/${r.estrellas}` : null].filter(Boolean).join(' y ') || 'Llega pronto';
  };
  const atajos = (id) => P.catalogo(p, datos).filter((a) => a.tipo === 'atajo' && a.id.startsWith(id + '-'));
  const items = abiertos.map((id) => {
    const m = datos.MUNDOS.find((x) => x.id === id), rm = p.mundos[id], at = atajos(id).find((a) => !a.nivel && a.estado !== 'bloqueado');
    return {
      id, nombre: ARTE[id].nombre, sub: rm?.corazon ? 'Corazón despierto' : `Récord ${rm?.record || 0} de ${m.profundo} m`,
      dibuja: (lado, vivo) => pic(lado, lado, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.29, t, id, { despierto: rm?.corazon }), { vivo }),
      nota: el('div', { class: 'ancha' }, rm?.corazon ? null : barra((rm?.record || 0) / m.profundo), el('small', {}, `${REGLAS[id]}. Guardián: ${GUARDIANES[id]}.`),
        at ? boton([ic('mision_tiempo', 24), el('span', {}, at.nombre)], () => hoja(raiz, [ic('mision_tiempo', 96), el('h2', {}, at.nombre), el('p', {}, at.desc)],
          boton(el('span', { class: 'rotulo' }, conPrecio(app, 'CONSTRUIR', at.coste)), () => { if (app.compra('atajo', at.id)) rehaz(); }, 'principal' + (at.estado === 'comprable' ? '' : ' apagado'))), 'quieta corta') : null),
      accion: { texto: 'VIAJAR AQUÍ', onclick: () => { app.cambia((q) => { q.mundo = id; }); app.viajar(); } },
    };
  }).sort((a, b) => (b.id === p.mundo) - (a.id === p.mundo));
  // tras el tercer corazón: los planetas sin fin
  if (P.universoAbierto(p)) items[p.mundo.startsWith('inf') ? 'unshift' : 'push']({
    id: 'sinfin', nombre: 'Planetas sin fin', sub: p.planeta ? `Tu marca: planeta ${p.planeta}` : 'Reglas mezcladas y la Constelación',
    dibuja: (lado, vivo) => pic(lado, lado, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.36, t, ORDEN_MUNDOS[p.planeta % 3], { despierto: true }), { vivo }),
    accion: { texto: 'EXPLORAR', onclick: () => app.abrir('universo') },
  });
  escaparate(raiz, app, { titulo: 'Planetas', volver: 'madriguera', monedas: [], clase: 'calma-mapa', rehaz, items,
    extra: siguiente ? [pronto(`Pronto: ${ARTE[siguiente].nombre}${requiere() === 'Llega pronto' ? '' : '. ' + requiere()}`, () => porque(raiz, app, { titulo: ARTE[siguiente].nombre, texto: requiere() === 'Llega pronto' ? 'Este planeta todavía se está preparando.' : `Se abre así: ${requiere()}.` }))] : null });
}
