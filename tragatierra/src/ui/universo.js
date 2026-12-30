// Planetas sin fin: el siguiente planeta en grande y la Constelación debajo (cuatro estrellas que no se agotan).
import { el, boton, ic, pic, marco, conPrecio } from './componentes.js';
import { planeta } from './dibujos.js';
import * as P from '../meta/progreso.js';
import { generaPlaneta } from '../datos/planetas.js';
import { fmt } from '../meta/numeros.js';

const ICONOS = { 'co-aliento': 'rayo', 'co-colmillo': 'mandibula', 'co-manada': 'mision_racha', 'co-veta': 'gema' };

export function monta(raiz, app) {
  const p = app.perfil, rehaz = () => monta(raiz, app);
  const m = generaPlaneta(P.siguientePlaneta(p));
  const lado = innerHeight < 640 ? 90 : 150;
  const filas = P.constelacion(p).map((e) => boton([ic(ICONOS[e.id], 34), el('div', { class: 'datos' }, el('strong', {}, `${e.nombre} ${e.efecto}`),
    el('small', {}, conPrecio(app, e.desc + ' ·', e.coste.estelar ? { gemas: e.coste.gemas, estelar: e.coste.estelar } : { gemas: e.coste.gemas })))],
    () => { if (app.haz(P.subeEstrella(p, e.id), 'compra')) rehaz(); }, 'quieta' + (e.puede ? ' lista' : '')));
  marco(raiz, app, {
    titulo: 'Sin fin', clase: 'calma-mapa', volver: 'mapa', monedas: ['gemas'],
    cuerpo: [
      el('div', { class: 'destacado' }, pic(lado, lado, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.36, t, m.base, {}), { vivo: true }),
        el('h2', {}, m.nombre), el('p', {}, m.apodo), el('small', {}, m.lema + '.'),
        el('small', {}, `Tu marca: ${p.planeta ? 'planeta ' + p.planeta : 'ninguno aún'} · Polvo estelar: ${fmt(p.estelar)}`)),
      el('h2', { class: 'rotulo-s' }, 'Constelación'),
      ...filas,
    ],
    principal: { texto: 'VIAJAR AL ' + m.nombre.toUpperCase(), onclick: () => { app.cambia((q) => { q.mundo = m.id; }); app.viajar(); } },
  });
}
