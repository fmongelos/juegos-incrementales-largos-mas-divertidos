// node tools/misiones.mjs <mundo> [semilla] : cuántas estrellas salen en 40 viajes sin hacer caso de las misiones,
// y cuántos viajes (y horas) cuesta el resto persiguiéndolas una a una con un bot que sigue su condición.
import datos from '../src/datos/index.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';
import { juega } from './bot.mjs';

const mundo = process.argv[2] || 'huerto', base = +process.argv[3] || 1;
const orden = ['huerto', 'cristal', 'panal'], a = orden.indexOf(mundo);
const lista = datos.MISIONES.filter((m) => m.mundo === mundo);
const hechas = new Set();
let viajes = 0, seg = 0;
function viaje(nivel, como = {}) {
  const p = nuevoPerfil(); p.huevos = []; p.viajes = 100;
  p.aliados = { miga: { nivel: 3, formas: {} }, pelusa: { nivel: 3, formas: {} } };
  p.equipo = ['miga', 'pelusa'].slice(0, como.aliados ?? 2);
  for (const n of datos.ARBOL) { const k = orden.indexOf(n.mundo || 'huerto'); if (k <= a) p.arbol[n.id] = Math.min(n.max, k < a ? 3 : nivel); }
  p.mundos = { [mundo]: { record: nivel > 3 ? datos.MUNDOS[a].profundo : 80, corazon: nivel >= 9, viajes } };
  for (const m of lista) p.misiones[m.id] = { estrellas: [0, 1, 2].map((i) => hechas.has(m.id + i)), total: {} };
  const cfg = configViaje(p, datos, { mundo, semilla: base * 1000 + ++viajes, presion: como.presion || 0 });
  if (como.presion) cfg.presion = como.presion;
  cfg.como = como;
  const r = juega(cfg, 'bueno');
  for (const [id, i] of r.estrellas) hechas.add(id + i);
  seg += r.dur + 8;
}
for (let i = 0; i < 40; i++) viaje([1, 2, 3, 4, 6, 9, 9, 9][Math.floor(i / 5)]);
const solas = hechas.size, deSolas = [...hechas];
const pendientes = lista.flatMap((m) => m.estrellas.map((s, i) => ({ k: m.id + i, como: s.como || {}, ref: `${m.id}${i + 1}` })));
const v1 = viajes; seg = 0;
const limite = Date.now() + 75000;
for (let ronda = 0; ronda < 12 && Date.now() < limite; ronda++) for (const s of pendientes) { if (!hechas.has(s.k) && Date.now() < limite) viaje(9, s.como); }
const faltan = pendientes.filter((s) => !hechas.has(s.k)).map((s) => s.ref);
console.log(`${mundo}: sin buscarlas ${solas}/${pendientes.length} (${Math.round(100 * solas / pendientes.length)} %) en ${v1} viajes · persiguiendo: ${hechas.size}/${pendientes.length} en ${viajes - v1} viajes más, ${(seg / 3600).toFixed(1)} h · sin lograr: ${faltan.join(' ') || 'ninguna'}`);
if (process.argv.includes('-v')) console.log('solas:', deSolas.join(' '));
