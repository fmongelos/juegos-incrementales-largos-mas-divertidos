// node tools/misiones.mjs <mundo> [semilla] : cuántas estrellas salen sin buscarlas (jugando normal) y cuántos viajes
// más hacen falta para el resto jugando a propósito (sin habilidad, a dieta, por una sola boca, sin hacer la regla).
import datos from '../src/datos/index.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';
import { juega } from './bot.mjs';

const mundo = process.argv[2] || 'huerto', base = +process.argv[3] || 1;
const orden = ['huerto', 'cristal', 'panal'], a = orden.indexOf(mundo);
const lista = datos.MISIONES.filter((m) => m.mundo === mundo);
const hechas = new Set(), totales = {};
let viajes = 0, ayuda = 0, comido = 0;
function viaje(nivel, ciego) {
  const p = nuevoPerfil(); p.huevos = [];
  p.aliados = { miga: { nivel: 3, formas: {} }, pelusa: { nivel: 3, formas: {} } }; p.equipo = ['miga', 'pelusa'];
  for (const n of datos.ARBOL) { const k = orden.indexOf(n.mundo || 'huerto'); if (k <= a) p.arbol[n.id] = Math.min(n.max, k < a ? 3 : nivel); }
  p.mundos = { [mundo]: { record: 0, corazon: false, viajes } };
  for (const m of lista) p.misiones[m.id] = { estrellas: [0, 1, 2].map((i) => hechas.has(m.id + i)), total: { ...totales[m.id] } };
  const r = juega(configViaje(p, datos, { mundo, semilla: base * 1000 + ++viajes }), 'bueno', ciego);
  for (const [id, i] of r.estrellas) hechas.add(id + i);
  for (const m of lista) for (const s of m.estrellas) if (s.total) (totales[m.id] ||= {})[s.cuenta] = (totales[m.id][s.cuenta] || 0) + (r.cuenta[s.cuenta] || 0);
  ayuda += r.comidoAliado; comido += r.comido;
}
const inicio = Date.now();
for (const n of [1, 2, 3, 4, 6, 9]) for (let i = 0; i < 5 && Date.now() - inicio < 40000; i++) viaje(n, false);     // 30 viajes subiendo de nivel
const solas = hechas.size, v1 = viajes;
while (viajes < v1 + 40 && Date.now() - inicio < 70000) viaje(9, viajes % 2 === 0);
const faltan = lista.flatMap((m) => m.estrellas.map((s, i) => (hechas.has(m.id + i) ? null : `${m.id}${i + 1}`))).filter(Boolean);
console.log(`${mundo}: ${solas}/${lista.length * 3} estrellas sin buscarlas en ${v1} viajes · ${hechas.size} tras ${viajes} · quedan ${faltan.length}: ${faltan.join(' ')}`);
console.log(`aliados: ${(100 * ayuda / Math.max(1, comido)).toFixed(0)} % de lo comido`);
