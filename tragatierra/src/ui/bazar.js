// Bazar viajero: tres cosas; rota con los viajes, nunca con el reloj.
import { ic, pic, conPrecio, el, llano } from './componentes.js';
import { escaparate } from './escaparate.js';
import { tendero } from '../arte/tenderos.js';
import * as B from '../meta/bazar.js';
import { muestra } from './sastreria.js';
import { ASPECTOS } from '../datos/aspectos.js';

const ICONO = { 'saco-chatarra': 'chatarra', 'bolsa-ambar': 'ambar' };
const iconoDe = (o) => ICONO[o.id] || (o.da.cofre ? 'mision_cofre' : 'mision_llevar');

export function monta(raiz, app) {
  const p = app.perfil, l = B.lista(p), rehaz = () => monta(raiz, app);
  const cosa = (o, lado) => (o.da.aspecto ? muestra(ASPECTOS.find((x) => x.id === o.da.aspecto))(lado) : ic(iconoDe(o), lado, o.nombre));
  const items = l.map((o) => ({
    id: o.id, nombre: o.nombre, sub: o.comprado ? 'Ya es tuyo' : llano(app, o.desc), coste: o.comprado ? null : o.coste,
    dibuja: (lado) => (lado > 80 ? el('div', { class: 'duo' }, pic(lado * 0.7, lado * 0.8, (g, w, h, t) => tendero(g, w / 2, h / 2, h, t, { id: 'bazar' }), { vivo: true }), cosa(o, lado * 0.55)) : cosa(o, lado * 0.8)),
    accion: o.comprado ? null : o.puede ? { texto: conPrecio(app, 'LLEVAR', o.coste), onclick: () => { app.haz(B.comprar(p, o.id)); rehaz(); } }
      : { texto: conPrecio(app, 'VIAJAR · te faltan', o.falta), onclick: () => app.viajar() },
  }));
  escaparate(raiz, app, { titulo: 'Bazar viajero', volver: 'plaza', monedas: [], clase: 'calma-plaza', rehaz, items,
    extra: [el('p', { class: 'pronto' }, `Cambia en ${l.cambiaEn} ${l.cambiaEn === 1 ? 'viaje' : 'viajes'}.`)] });
}
