// La Fragua de gemas: el sitio sin fin donde gastar lo que sobra. Cada trueque dice qué das,
// qué recibes y cuánto costará el siguiente.
import { el, boton, pic, ic, chip, iconoMoneda, saldo } from './componentes.js';
import { icono } from '../arte/iconos.js';
import { halo } from '../arte/materiales.js';
import { fmt } from '../meta/numeros.js';
import * as P from '../meta/progreso.js';

// gemas que caen al crisol y salen convertidas
function crisol(g, w, h, t) {
  const x = w / 2, y = h * 0.66;
  halo(g, x, y - 6, h * 0.75, '#ff7a2a', 0.8 + Math.sin(t * 6) * 0.1);
  for (let k = 0; k < 4; k++) { const u = (t * 0.55 + k / 4) % 1; icono(g, 'gema', x - w * 0.3 + u * w * 0.3, h * 0.08 + u * u * (y - h * 0.2), 20 - u * 6); }
  for (let k = 0; k < 3; k++) { const u = (t * 0.55 + k / 3) % 1; icono(g, ['ambar', 'cuarzo', 'cera'][k], x + u * w * 0.3, y - Math.sin(u * 3.14) * h * 0.45, 12 + u * 10); }
  g.lineWidth = 4; g.strokeStyle = '#1d0926'; g.fillStyle = '#6a5a7a'; g.beginPath(); g.moveTo(x - 50, y - 14); g.lineTo(x + 50, y - 14); g.quadraticCurveTo(x + 40, y + 30, x, y + 30); g.quadraticCurveTo(x - 40, y + 30, x - 50, y - 14); g.fill(); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(x, y - 14, 50, 9, 0, 0, 6.3); g.fill(); g.stroke();
}

export function seccionFragua(app, rehaz) {
  const p = app.perfil, datos = app.datos;
  const forja = (id) => { if (app.haz(P.forjar(p, datos, id), 'premio')) rehaz(); };
  return [
    el('div', { class: 'fragua-arte' }, pic(Math.min(330, innerWidth - 40), innerHeight < 640 ? 84 : 118, crisol, { vivo: true }), el('h2', {}, 'Fragua de gemas'), el('small', {}, 'Tus gemas de sobra, convertidas. Nunca se acaba.')),
    ...P.fragua(p, datos).map((o) => {
      const moneda = o.tipo === 'mineral' ? o.id : 'fichas', nombre = o.tipo === 'mineral' ? o.nombre.toLowerCase() : o.da === 1 ? 'ficha' : 'fichas';
      const f = P.FRAGUA[o.tipo], luego = Math.round((f.base * f.g ** (o.veces + 1)) / 5) * 5;
      return el('div', { class: 'tarjeta columna-t trueque' + (o.abierto ? '' : ' apag') },
        el('div', { class: 'cambio-fragua' },
          el('div', {}, el('small', {}, 'Das'), ic('gema', 38, 'gemas'), el('b', {}, fmt(o.coste))),
          el('span', { class: 'ir', 'aria-label': 'a cambio de' }, '➜'),
          el('div', { class: 'recibes' }, el('small', {}, 'Recibes'), ic(iconoMoneda(datos, moneda), 44, nombre), el('b', {}, `+${o.da} ${nombre}`))),
        o.abierto ? el('div', { class: 'fila-t' },
          el('small', { class: 'datos' }, `Tienes ${fmt(saldo(p, moneda))} · la siguiente: ${fmt(luego)} gemas`),
          boton(o.alcanza ? 'FORJAR' : `Faltan ${fmt(o.coste - p.gemas)}`, () => forja(o.id), 'peq ' + (o.alcanza ? 'verde' : 'apagado')))
          : el('div', { class: 'fila' }, ic('est_candado', 24), el('small', {}, `Despierta antes el mundo anterior para tener ${nombre}`)));
    }),
  ];
}
