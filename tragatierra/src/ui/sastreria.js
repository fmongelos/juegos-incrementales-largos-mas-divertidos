// Sastrería: solo estética. Se ve puesto antes de comprar.
import { el, boton, marco, pic, ic, precio } from './componentes.js';
import { cabeceraPuesto } from './mejoras.js';
import { visteAspectos } from './sistemas.js';
import { retrato, PERSONAJES } from '../arte/personajes.js';
import { pieza, pCirculo, TINTA } from '../arte/materiales.js';
import * as A from '../meta/aspectos.js';

export function monta(raiz, app) {
  const p = app.perfil;
  marco(raiz, app, {
    titulo: 'Sastrería', volver: 'plaza', monedas: ['gemas', 'mineral'], escena: cabeceraPuesto('sastreria'),
    cuerpo: A.lista(p).map((a) => {
      const falta = a.coste ? Object.fromEntries(Object.entries(a.coste).map(([k, v]) => [k, Math.max(0, v - (k === 'gemas' ? p.gemas : p.minerales[k] || 0))])) : null;
      return el('div', { class: 'tarjeta ' + (a.elegido ? 'oro' : a.tengo ? 'madera' : '') },
        pic(72, 72, (g) => {
          if (a.personaje === 'estela') { pieza(g, pCirculo(36, 36, 32), { color: '#3c2170', contorno: TINTA, grosor: 2.5, d: 8 }); g.fillStyle = a.estela; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(54 - k * 6, 28 + Math.sin(k * 1.4) * 10 + k * 3, 7 - k * 0.7, 0, 7); g.fill(); } return; }
          pieza(g, pCirculo(36, 36, 32), { color: a.color, contorno: TINTA, grosor: 2.5, d: 8 });
          const c = PERSONAJES[a.personaje], o = { color: c.color, claro: c.claro }; c.color = a.color; c.claro = a.claro; retrato(g, 36, 38, 58, 1, { id: a.personaje }); Object.assign(c, o);
        }),
        el('div', { class: 'datos' }, el('strong', {}, a.nombre), el('small', {}, a.tengo ? (a.elegido ? 'Puesto' : 'En tu armario') : a.donde), !a.tengo && a.coste ? precio(app, a.coste, falta) : null),
        a.tengo ? boton(a.elegido ? 'Quitar' : 'Poner', () => { app.haz(A.elegir(p, a.id), 'premio'); visteAspectos(p); monta(raiz, app); }, a.elegido ? '' : 'verde')
          : a.coste ? boton('Coser', () => { app.haz(A.comprar(p, a.id), 'premio'); monta(raiz, app); }, a.puede ? 'verde' : 'apagado') : ic('est_candado', 32, a.donde));
    }),
  });
}
