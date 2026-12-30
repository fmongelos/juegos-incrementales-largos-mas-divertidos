// La Plaza: solo lo que es una tienda. Un puesto destacado, los demás en filas tranquilas y una línea con lo que viene.
import { el, boton, marco, pic } from './componentes.js';
import { tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { imagen } from '../arte/imagenes.js';
import { tiendas } from './guia.js';
import { tabla } from '../meta/ruleta.js';

const T = {
  ruleta: { nombre: 'Ruleta', quien: 'feria', que: 'Gasta fichas y llévate un premio', boton: 'GIRAR' },
  bazar: { nombre: 'Bazar', quien: 'bazar', que: 'Cambia gemas y chatarra por cosas sueltas', boton: 'VER EL BAZAR' },
  fragua: { nombre: 'Fragua', quien: 'armeria', que: 'Cambia gemas por mineral', boton: 'FORJAR' },
  sastreria: { nombre: 'Sastrería', quien: 'sastreria', que: 'Cambia el color de tu criatura', boton: 'VER TRAJES' },
};
// la ruleta es la rueda con el topo del sombrero verde; el resto, su tendero
const figura = (app, id, lado, vivo) => pic(lado, lado, (g, w, h, t) => {
  if (id !== 'ruleta') return tendero(g, w / 2, h * 0.54, h * 0.9, t, { id: T[id].quien });
  const sectores = tabla(app.perfil).map((s) => ({ tipo: s.sector, p: s.ahora / 100 }));
  ruleta(g, lado > 90 ? w * 0.56 : w / 2, h * 0.54, w * (lado > 90 ? 0.34 : 0.36), t, { sectores, ang: t * 0.25 });
  const topo = imagen('tend_feria');
  if (topo && lado > 90) { const a = w * 0.42, al = (a * topo.naturalHeight) / topo.naturalWidth; g.drawImage(topo, 0, h - al, a, al); }
}, { vivo });

export function monta(raiz, app) {
  const p = app.perfil, todas = tiendas(app), abiertas = todas.filter((x) => x.abierto);
  // el más útil ahora mismo va delante
  const primera = abiertas.find((x) => x.id === 'ruleta' && p.fichas > 0) || abiertas.find((x) => x.id === 'fragua') || abiertas.find((x) => x.id === 'bazar') || abiertas[0];
  const resto = abiertas.filter((x) => x !== primera).slice(0, 3), pronto = todas.find((x) => !x.abierto && x.id !== 'fragua');
  const chica = innerHeight < 640;
  const cuerpo = [];
  if (primera) {
    const d = T[primera.id];
    cuerpo.push(el('div', { class: 'destacado' }, figura(app, primera.id, chica ? 130 : 250, true), el('h2', {}, d.nombre), el('p', {}, d.que),
      primera.id === 'ruleta' ? el('small', {}, p.fichas === 1 ? 'Tienes 1 ficha' : p.fichas ? `Tienes ${p.fichas} fichas` : 'Sin fichas: se ganan con las misiones') : null));
  }
  cuerpo.push(...resto.map((x) => boton([figura(app, x.id, 56), el('div', { class: 'datos' }, el('strong', {}, T[x.id].nombre), el('small', {}, T[x.id].que))], () => app.abrir(x.id), 'quieta')),
    ...(pronto ? [el('p', { class: 'pronto' }, `Pronto: ${T[pronto.id].nombre}. ${pronto.falta}`)] : []));
  marco(raiz, app, { titulo: 'La Plaza', clase: 'calma-plaza', monedas: ['fichas', 'gemas'], cuerpo, principal: primera ? { texto: T[primera.id].boton, onclick: () => app.abrir(primera.id) } : null });
}
