// Rama del árbol del Mar Hundido (se paga con perla).
import { rama2 } from './arbol.js';
const pct = (v) => '+' + Math.round(v * 100) + ' %';
const geo = (p, l) => p ** l;
export default rama2('mar', 1400000, [
  ['Boca', 'pico-loro', 'Pico de loro', 'Muerde todo más deprisa', 5, 1, (st, l) => { st.fuerza *= geo(1.18, l); st.dura *= geo(1.08, l); }, (l) => pct(geo(1.18, l) - 1)],
  ['Boca', 'rompeolas', 'Rompeolas', 'Las rocas ceden y pagan', 4, 1.3, (st, l) => { st.roca *= geo(1.25, l); st.rocaGana += 8 * l; }, (l) => pct(geo(1.25, l) - 1)],
  ['Cuerpo', 'vejiga', 'Vejiga natatoria', 'Más energía', 6, 0.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.12, l)); }, (l) => pct(geo(1.12, l) - 1)],
  ['Cuerpo', 'escamas-mar', 'Escamas', 'Los golpes quitan menos', 3, 1.5, (st, l) => { st.golpe *= 1 - 0.14 * l; }, (l) => '-' + 14 * l + ' %'],
  ['Cuerpo', 'membranas', 'Patas palmeadas', 'Nadas más deprisa', 3, 1.2, (st, l) => { st.nado = Math.max(st.nado || 1.3, 1.3 + 0.1 * l); }, (l) => pct(0.1 * l / 1.3)],
  ['Cuerpo', 'esponja', 'Esponja', 'Las burbujas dan más tiempo', 3, 1.2, (st, l) => { st.pulmon = Math.max(st.pulmon || 1, 1 + 0.35 * l); }, (l) => pct(0.35 * l)],
  ['Cuerpo', 'ballena', 'Buche de ballena', 'Aún más energía', 4, 1.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.13, l)); }, (l) => pct(geo(1.13, l) - 1)],
  ['Cuerpo', 'linterna-pez', 'Pez linterna', 'La energía que encuentras dura más', 3, 1.2, (st, l) => { st.luz += 0.8 * l; }, (l) => '+' + (0.8 * l).toFixed(1).replace('.', ',') + ' s'],
  ['Ojo', 'nacar', 'Ojo de nácar', 'Cada gema paga más', 2, 2, (st, l) => { st.valor *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1)],
  ['Ojo', 'ostrero', 'Ostrero', 'A veces la perla sale doble', 4, 1.5, (st, l) => { st.mineral += 0.2 * l; }, (l) => 20 * l + ' %'],
  ['Manada', 'banco', 'Banco de peces', 'Tus aliados muerden y corren más', 5, 0.9, (st, l) => { st.aliadoFuerza *= geo(1.2, l); st.aliadoVel *= geo(1.08, l); }, (l) => pct(geo(1.2, l) - 1)],
  ['Suerte', 'marea', 'Marea alta', 'El frenesí dura más', 5, 1, (st, l) => { st.frenesi += 0.5 * l; }, (l) => '+' + (0.5 * l).toFixed(1).replace('.', ',') + ' s'],
  ['Boca', 'lima', 'Lima de coral', 'La piedra cede antes', 5, 2, (st, l) => { st.fuerza *= geo(1.15, l); st.dura *= geo(1.1, l); }, (l) => pct(geo(1.15, l) - 1)],
  ['Suerte', 'naufragio', 'Olfato de naufragio', 'Más perla enterrada', 3, 1.4, (st, l) => { st.minerales += 0.3 * l; }, (l) => pct(0.3 * l)],
]);
