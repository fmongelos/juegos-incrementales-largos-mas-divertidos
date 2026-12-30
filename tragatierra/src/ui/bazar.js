// Bazar viajero: tres cosas; rota con los viajes, nunca con el reloj.
import { el, boton, marco, ic, precio } from './componentes.js';
import { cabeceraPuesto } from './mejoras.js';
import * as B from '../meta/bazar.js';

const ICONO = { 'saco-chatarra': 'chatarra', 'bolsa-ambar': 'ambar' };
const iconoDe = (o) => ICONO[o.id] || (o.da.cofre ? 'mision_cofre' : o.da.aspecto ? 'estrellaPremio' : 'mision_llevar');

export function monta(raiz, app) {
  const p = app.perfil, l = B.lista(p);
  marco(raiz, app, {
    titulo: 'Bazar viajero', volver: 'plaza', monedas: ['gemas', 'mineral', 'chatarra'], escena: cabeceraPuesto('bazar'),
    cuerpo: [el('p', { class: 'nota' }, `«${l.frase}» Cambia en ${l.cambiaEn} ${l.cambiaEn === 1 ? 'viaje' : 'viajes'}.`),
      ...l.map((o) => el('div', { class: 'tarjeta ' + (o.comprado ? 'apag' : 'arena') },
        ic(iconoDe(o), 52, o.nombre),
        el('div', { class: 'datos' }, el('strong', {}, o.nombre), el('small', {}, o.desc), precio(app, o.coste, o.falta)),
        o.comprado ? ic('est_hecho', 34, 'Comprado') : boton('Llevar', () => { app.haz(B.comprar(p, o.id)); monta(raiz, app); }, o.puede ? 'verde' : 'apagado')))],
  });
}
