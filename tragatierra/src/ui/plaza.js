// La Plaza: solo lo que es una tienda. Un puesto destacado, los demás en filas tranquilas y una línea con lo que viene.
import { el, boton, marco, pic, porque, pronto } from './componentes.js';
import { tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { imagen } from '../arte/imagenes.js';
import { tiendas } from './guia.js';
import { tabla } from '../meta/ruleta.js';
import { fragua } from '../meta/progreso.js';

const cambia = (app) => `Cambia gemas por ${fragua(app.perfil, app.datos).filter((o) => o.abierto).map((o) => (o.tipo === 'mineral' ? o.nombre.toLowerCase() : 'fichas')).join(', ').replace(/, ([^,]*)$/, ' o $1')}`;
const T = {
  ruleta: { nombre: 'Ruleta', quien: 'feria', que: 'Gasta fichas y llévate un premio', boton: 'GIRAR' },
  bazar: { nombre: 'Bazar', quien: 'bazar', que: 'Cambia gemas y chatarra por cosas sueltas', boton: 'IR AL BAZAR' },
  fragua: { nombre: 'Fragua', quien: 'taller', boton: 'IR A LA FRAGUA' },
  sastreria: { nombre: 'Sastrería', quien: 'sastreria', que: 'Cambia el color de tu criatura', boton: 'IR A LA SASTRERÍA' },
};
// la ruleta es la rueda con el topo del sombrero verde; el resto, su tendero
const figura = (app, id, lado, vivo) => pic(id === 'ruleta' && lado > 90 ? lado * 1.45 : lado, lado, (g, w, h, t) => {
  if (id !== 'ruleta') return tendero(g, w / 2, h * 0.54, h * 0.9, t, { id: T[id].quien });
  const sectores = tabla(app.perfil).map((s) => ({ tipo: s.sector, p: s.ahora / 100 })), grande = lado > 90;
  ruleta(g, grande ? w * 0.66 : w / 2, h * 0.54, h * 0.36, t, { sectores, ang: t * 0.25 });
  const topo = imagen('tend_feria'); // a un lado, sin tapar la rueda
  if (topo && grande) { const a = w * 0.33, al = (a * topo.naturalHeight) / topo.naturalWidth; g.drawImage(topo, 0, h - al, a, al); }
}, { vivo });

export function monta(raiz, app) {
  const p = app.perfil, todas = tiendas(app), abiertas = todas.filter((x) => x.abierto);
  // el más útil ahora mismo va delante
  const primera = abiertas.find((x) => x.id === 'ruleta' && p.fichas > 0) || abiertas.find((x) => x.id === 'fragua') || abiertas.find((x) => x.id === 'bazar') || abiertas[0];
  const resto = abiertas.filter((x) => x !== primera).slice(0, 3), prox = todas.find((x) => !x.abierto && x.id !== 'fragua');
  const chica = innerHeight < 640;
  const cuerpo = [];
  if (primera) {
    const d = T[primera.id];
    cuerpo.push(el('div', { class: 'destacado' }, figura(app, primera.id, chica ? 130 : Math.min(230, (innerWidth - 30) / 1.45), true), el('h2', {}, d.nombre), el('p', {}, primera.id === 'fragua' ? cambia(app) : d.que),
      primera.id === 'ruleta' ? el('small', {}, p.fichas === 1 ? 'Tienes 1 ficha' : p.fichas ? `Tienes ${p.fichas} fichas` : 'Sin fichas: se ganan con las misiones') : null));
  }
  cuerpo.push(...resto.map((x) => boton([figura(app, x.id, 56), el('div', { class: 'datos' }, el('strong', {}, T[x.id].nombre), el('small', {}, x.id === 'fragua' ? cambia(app) : T[x.id].que))], () => app.abrir(x.id), 'quieta')),
    ...(prox ? [pronto(`Pronto: ${T[prox.id].nombre}. ${prox.falta}`, () => porque(raiz, app, { titulo: T[prox.id].nombre, texto: `${T[prox.id].que || cambia(app)}. ${prox.falta}.` }))] : []));
  marco(raiz, app, { titulo: 'La Plaza', clase: 'calma-plaza', monedas: ['fichas'], cuerpo, principal: !primera ? null
    : primera.id === 'ruleta' && p.fichas ? { texto: 'GIRAR', onclick: () => app.abrir('ruleta', { girar: true }) }
      : { texto: primera.id === 'ruleta' ? 'IR A LA RULETA' : T[primera.id].boton, onclick: () => app.abrir(primera.id) } });
}
