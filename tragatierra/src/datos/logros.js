// 15 logros permanentes. `va(p)` devuelve el avance actual.
const estrellas = (p) => Object.values(p.misiones).reduce((s, m) => s + m.estrellas.filter(Boolean).length, 0);
const record = (p) => Math.max(0, ...Object.values(p.mundos).map((m) => m.record));
const halladas = (p) => Object.keys(p.piezas).length;
const completos = (p) => { const n = {}; for (const id in p.piezas) { const c = id.split('-')[0]; n[c] = (n[c] || 0) + 1; } return Object.values(n).filter((v) => v === 4).length; };
const t = (k) => (p) => p.totales[k] || 0;
const l = (id, nombre, desc, meta, va, premio) => ({ id, nombre, desc, meta, va, premio });
export const LOGROS = [
  l('primer-viaje', 'Primer bocado', 'Haz tu primer viaje', 1, (p) => p.viajes, { chatarra: 20 }),
  l('viajes-25', 'Excavadora de fondo', 'Haz 25 viajes', 25, (p) => p.viajes, { fichas: 2 }),
  l('viajes-100', 'Ya es costumbre', 'Haz 100 viajes', 100, (p) => p.viajes, { fichas: 5 }),
  l('hondo-200', 'Más abajo', 'Baja 200 m', 200, record, { cofre: 'hierro' }),
  l('hondo-400', 'Casi el centro', 'Baja 400 m', 400, record, { cofre: 'cristal' }),
  l('corazon', 'Primer latido', 'Despierta un corazón', 1, (p) => Object.values(p.mundos).filter((m) => m.corazon).length, { cofre: 'corazon' }),
  l('gemas', 'Cofre de tragona', 'Gana 100 000 gemas en total', 100000, (p) => p.ganado, { fichas: 3 }),
  l('topos', 'Guardiana del huerto', 'Caza 30 topos', 30, t('topos'), { chatarra: 120 }),
  l('raices', 'Tirachinas viviente', 'Usa 100 raíces', 100, t('impulsos'), { chatarra: 120 }),
  l('estrellas', 'Constelada', 'Consigue 20 estrellas', 20, estrellas, { fichas: 3 }),
  l('piezas-12', 'Trapera', 'Halla 12 piezas', 12, halladas, { chatarra: 80 }),
  l('conjunto', 'Primer juego completo', 'Completa un conjunto', 1, completos, { fichas: 2 }),
  l('conjuntos-6', 'Armario de la madriguera', 'Completa 6 conjuntos', 6, completos, { aspecto: 'mordi-oro' }),
  l('aliados', 'Cuadrilla', 'Ten 4 aliados', 4, (p) => Object.keys(p.aliados).length, { fichas: 3 }),
  l('cofres', 'Abrelotodo', 'Abre 50 cofres', 50, t('abiertos'), { cofre: 'corazon' }),
];
