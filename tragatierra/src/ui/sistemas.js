// La Plaza y todo lo que cuelga de ella: armería, cofres, ruleta, mascotas, sastrería, bazar y museo.
import * as cofre from './cofre.js';
import * as ruleta from './ruleta.js';
import * as plaza from './plaza.js';
import * as mascotas from './mascotas.js';
import * as sastreria from './sastreria.js';
import * as bazar from './bazar.js';
import * as museo from './museo.js';
import * as fragua from './fragua.js';
import * as equipo from './equipo.js';
import { puestos } from '../meta/progreso.js';
import { lista as salas } from '../meta/museo.js';
import { lista as logros } from '../meta/logros.js';
import { PIEZAS, CONJUNTOS, ASPECTOS } from '../datos/sistemas.js';
import { registraConjuntos } from '../arte/equipo.js';
import { PERSONAJES } from '../arte/personajes.js';
import { vaciar } from '../arte/materiales.js';

registraConjuntos(CONJUNTOS);
export const PANTALLAS_SISTEMAS = { plaza, cofre, ruleta, mascotas, sastreria, bazar, museo, fragua,
  armeria: { monta: (raiz, app) => equipo.monta(raiz, app, { pestana: 'objetos' }) } };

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

export function avisos(app) {
  const p = app.perfil, l = puestos(p);
  const museoN = salas(p).filter((s) => s.puede).length + logros(p).filter((s) => s.puede).length;
  return { museo: museoN || 0, plaza: l.filter((x) => x.abierto && x.aviso).length || 0 };
}
