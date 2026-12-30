// La Fragua de gemas: el sitio sin fin donde gastar lo que sobra. Cada trueque dice qué das,
// qué recibes y cuánto costará el siguiente.
import { el, boton, pic, ic, chip, iconoMoneda, saldo } from './componentes.js';
import { icono } from '../arte/iconos.js';
import { halo, sombraSuave } from '../arte/materiales.js';
import { fondoCueva } from '../arte/escenas.js';
import { tendero } from '../arte/tenderos.js';
import { fmt } from '../meta/numeros.js';
import * as P from '../meta/progreso.js';

// Yunque en su cueva pintada: las gemas caen y salen convertidas en mineral
function crisol(g, w, h, t) {
  g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 14); g.clip();
  fondoCueva(g, w, h, 0.15);
  halo(g, w / 2, h * 0.62, h * 0.9, '#ff7a2a', 0.7 + Math.sin(t * 6) * 0.1);
  sombraSuave(g, w / 2, h * 0.93, h * 0.45, h * 0.09, 0.5);
  tendero(g, w / 2, h * 0.58, h * 0.86, t, { id: 'taller' });
  for (let k = 0; k < 4; k++) { const u = (t * 0.55 + k / 4) % 1; icono(g, 'gema', w * (0.06 + u * 0.24), h * (0.12 + u * u * 0.62), 24 - u * 6); }
  for (let k = 0; k < 3; k++) { const u = (t * 0.55 + k / 3) % 1; icono(g, ['ambar', 'cuarzo', 'cera'][k], w * (0.68 + u * 0.24), h * (0.74 - Math.sin(u * 2.5) * 0.5), 16 + u * 10); }
  g.restore();
}

export function seccionFragua(app, rehaz) {
  const p = app.perfil, datos = app.datos;
  const forja = (id) => { if (app.haz(P.forjar(p, datos, id), 'premio')) rehaz(); };
  return [
    el('div', { class: 'fragua-arte' }, pic(Math.min(360, innerWidth - 40), innerHeight < 640 ? 108 : 150, crisol, { vivo: true }), el('h2', {}, 'Fragua de gemas'), el('small', {}, 'Tus gemas de sobra, convertidas. Nunca se acaba.')),
    ...P.fragua(p, datos).map((o) => {
      const moneda = o.tipo === 'mineral' ? o.id : 'fichas', nombre = o.tipo === 'mineral' ? o.nombre.toLowerCase() : o.da === 1 ? 'ficha' : 'fichas';
      const f = P.FRAGUA[o.tipo], luego = Math.round((f.base * f.g ** (o.veces + 1)) / 5) * 5;
      return el('div', { class: 'tarjeta columna-t trueque' + (o.abierto ? '' : ' apag') },
        el('div', { class: 'cambio-fragua' },
          el('div', {}, el('small', {}, 'Das'), ic('gema', 38, 'gemas'), el('b', {}, fmt(o.coste))),
          el('span', { class: 'ir', 'aria-label': 'a cambio de' }, '➜'),
          el('div', { class: 'recibes' }, el('small', {}, 'Recibes'), ic(iconoMoneda(datos, moneda), 44, nombre), el('b', {}, `+${o.da} ${nombre}`), el('small', {}, `Tienes ${fmt(saldo(p, moneda))}`))),
        o.abierto ? el('div', { class: 'fila-t' },
          el('small', { class: 'datos' }, `Luego: ${fmt(luego)}`),
          boton(o.alcanza ? 'FORJAR' : `Faltan ${fmt(o.coste - p.gemas)}`, () => forja(o.id), 'peq ' + (o.alcanza ? 'verde' : 'apagado')))
          : el('div', { class: 'fila' }, ic('est_candado', 24), el('small', {}, `Despierta antes el mundo anterior para tener ${nombre}`)));
    }),
  ];
}
