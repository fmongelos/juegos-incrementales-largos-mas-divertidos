// Lo que se lleva puesto y de qué color: para el arte del viaje y de los menús.
import { PIEZAS, CONJUNTOS, ASPECTOS } from '../datos/sistemas.js';
import { registraConjuntos } from '../arte/equipo.js';
import { PERSONAJES } from '../arte/personajes.js';
import { vaciar } from '../arte/materiales.js';

registraConjuntos(CONJUNTOS);
export function equipoPuesto(app) {
  const eq = {};
  for (const [hueco, id] of Object.entries(app.perfil.puesto)) { const q = PIEZAS.find((x) => x.id === id); if (q) eq[hueco] = q.conjunto; }
  return eq;
}
export const datosDeViaje = (app) => {
  const p = app.perfil, pon = p.aspectos.puestos;
  return { mascota: p.mascota, equipo: equipoPuesto(app), estela: ASPECTOS.find((a) => a.id === (pon.estela || pon[p.personaje]))?.estela || null };
};
// los aspectos cambian el color del personaje en todo el arte
const ORIGINAL = Object.fromEntries(Object.entries(PERSONAJES).map(([k, v]) => [k, { color: v.color, claro: v.claro }]));
let puesto = '';
export function visteAspectos(p) {
  const clave = JSON.stringify(p.aspectos.puestos);
  if (clave === puesto) return;
  puesto = clave;
  for (const id in ORIGINAL) { const a = ASPECTOS.find((x) => x.id === p.aspectos.puestos[id]); Object.assign(PERSONAJES[id], a ? { color: a.color, claro: a.claro } : ORIGINAL[id]); }
  vaciar();
}
