// La Fragua de gemas: el sitio sin fin donde gastar lo que sobra. Cada trueque dice qué das y qué recibes.
import { ic, el, pic, conPrecio, iconoMoneda, saldo } from './componentes.js';
import { escaparate } from './escaparate.js';
import { tendero } from '../arte/tenderos.js';
import { fmt } from '../meta/numeros.js';
import * as P from '../meta/progreso.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, rehaz = () => monta(raiz, app);
  const items = P.fragua(p, datos).filter((o) => o.abierto).map((o) => {
    const moneda = o.tipo === 'mineral' ? o.id : 'fichas', nombre = o.tipo === 'mineral' ? o.nombre.toLowerCase() : o.da === 1 ? 'ficha' : 'fichas';
    return {
      id: o.id, nombre: `+${o.da} ${nombre}`, coste: { gemas: o.coste }, sub: `Tienes ${fmt(saldo(p, moneda))}`,
      dibuja: (lado, vivo) => (lado > 80 ? el('div', { class: 'duo' }, pic(lado * 0.8, lado * 0.8, (g, w, h, t) => tendero(g, w / 2, h / 2, h, t, { id: 'taller' }), { vivo }), ic(iconoMoneda(datos, moneda), lado * 0.5, nombre)) : ic(iconoMoneda(datos, moneda), lado * 0.8, nombre)),
      accion: o.alcanza ? { texto: conPrecio(app, 'FORJAR', { gemas: o.coste }), onclick: () => { if (app.haz(P.forjar(p, datos, o.id), 'premio')) rehaz(); } }
        : { texto: conPrecio(app, 'VIAJAR · te faltan', { gemas: o.coste - p.gemas }), onclick: () => app.viajar() },
    };
  });
  escaparate(raiz, app, { titulo: 'Fragua', volver: 'plaza', monedas: ['gemas'], clase: 'calma-plaza', rehaz, items });
}
