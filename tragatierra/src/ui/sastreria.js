// Sastrería: solo estética. Se ve puesto antes de comprar.
import { pic, conPrecio, llano } from './componentes.js';
import { escaparate } from './escaparate.js';
import { visteAspectos } from './sistemas.js';
import { retrato, PERSONAJES } from '../arte/personajes.js';
import { pieza, pCirculo, TINTA } from '../arte/materiales.js';
import * as A from '../meta/aspectos.js';

export const muestra = (a) => (lado) => pic(lado, lado, (g) => {
  g.scale(lado / 72, lado / 72);
  if (a.personaje === 'estela') { pieza(g, pCirculo(36, 36, 32), { color: '#3c2170', contorno: TINTA, grosor: 2.5, d: 8 }); g.fillStyle = a.estela; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(54 - k * 6, 28 + Math.sin(k * 1.4) * 10 + k * 3, 7 - k * 0.7, 0, 7); g.fill(); } return; }
  const c = PERSONAJES[a.personaje], o = { color: c.color, claro: c.claro }; c.color = a.color; c.claro = a.claro; retrato(g, 36, 38, 68, 1, { id: a.personaje }); Object.assign(c, o);
});

export function monta(raiz, app) {
  const p = app.perfil, rehaz = () => monta(raiz, app);
  const pon = (r) => { app.haz(r, 'premio'); visteAspectos(p); rehaz(); };
  const items = A.lista(p).map((a) => {
    const falta = a.coste ? Object.fromEntries(Object.entries(a.coste).map(([k, v]) => [k, Math.max(0, v - (k === 'gemas' ? p.gemas : p.minerales[k] || 0))])) : null;
    return {
      id: a.id, nombre: a.nombre, sub: a.tengo ? (a.elegido ? 'Lo llevas puesto' : 'En tu armario') : a.coste ? 'Se cose aquí' : llano(app, a.donde), coste: a.tengo ? null : a.coste, dibuja: muestra(a),
      accion: a.tengo ? { texto: a.elegido ? 'QUITAR' : 'PONÉRMELO', onclick: () => pon(A.elegir(p, a.id)) }
        : !a.coste ? null : a.puede ? { texto: conPrecio(app, 'COSER', a.coste), onclick: () => pon(A.comprar(p, a.id)) } : { texto: conPrecio(app, 'VIAJAR · te faltan', falta), onclick: () => app.viajar() },
    };
  }).sort((a, b) => !!b.accion - !!a.accion);
  escaparate(raiz, app, { titulo: 'Sastrería', volver: 'plaza', monedas: [], clase: 'calma-plaza', rehaz, items });
}
