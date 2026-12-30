// Tipos de celda comunes a todos los mundos. Cada mundo añade los suyos en `celdas`.
// Campos: hp (segundos de mordisco), gema (paga y suma racha), base (valor), atraible (imán),
// solida (irrompible y bloquea), dura/roca (le afectan las mejoras de dientes),
// cae (se desploma como roca), rompeAlCaer, golpe (multiplica el daño al caerte encima),
// alMorder(ctx,c,r) -> true si ya lo resolvió; alRomper(ctx,c,r,quien); color (partículas); pinta(g,s,pal) (dibujo).

import { pintaCajaMadera, pintaCajaHierro } from '../arte/chatarra.js';

export const BASE = {
  vacio: { hp: 0 },
  tierra: { hp: 0.05 },
  dura: { hp: 0.3, dura: true },
  roca: { hp: 0.75, roca: true, cae: true, color: '#bdb8c9' },
  muro: { hp: Infinity, solida: true },
  gema: { hp: 0.05, gema: true, atraible: true, base: 1 },
  gorda: { hp: 0.16, gema: true, atraible: true, base: 5 },
  luz: { hp: 0.01, atraible: true },
  raro: { hp: 0.1, color: '#ff9ad2' },
  mineral: { hp: 0.12, atraible: true },
  huevo: { hp: 0.3, color: '#ffffff' },
  // cofres: el motor solo avisa del tipo ('cofre', tipo) y lo apunta en el resumen; quien los reparte es la meta.
  cofre_madera: { hp: 0.3, cofre: 'madera' }, cofre_hierro: { hp: 0.4, cofre: 'hierro' },
  cofre_cristal: { hp: 0.5, cofre: 'cristal' }, cofre_corazon: { hp: 0.6, cofre: 'corazon' },
  // caja de chatarra: lo que hay en lugar de un cofre en los viajes sin cofre de pieza. No parece un cofre.
  caja_madera: { hp: 0.3, caja: 10, color: '#c9b49a', pinta: pintaCajaMadera }, caja_hierro: { hp: 0.4, caja: 30, color: '#a9c4d8', pinta: pintaCajaHierro },
  // gas: explota en cadena. Disponible para los mundos que lo usen; El Huerto no.
  gas: { hp: 0.01, gas: true, color: '#c8ff2e' },
};

export function registraCeldas(extra = {}) {
  const tipos = [], ids = {};
  for (const fuente of [BASE, extra]) for (const id in fuente) {
    const def = { ...fuente[id], id };
    if (ids[id] !== undefined) tipos[ids[id]] = def; else { ids[id] = tipos.length; tipos.push(def); }
  }
  return { tipos, ids };
}
