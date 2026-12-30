// Juega todo el bucle (viaje -> pago -> compras) con el motor real e imprime el ritmo.
//   node tools/economia.mjs [bueno|torpe] [semilla] [-v]
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import { statsBase, TECHO_VALOR } from '../src/motor/viaje.js';
import { juega } from './bot.mjs';

const tipo = process.argv[2] || 'bueno', base = +process.argv[3] || 1, verbo = process.argv.includes('-v');
const MENU = 15; // segundos entre viajes

export function simula(tipoBot, semilla, max = 160) {
  const p = P.nuevoPerfil();
  const h = { viajes: [], tiempo: 0, corazon: null, mitadArbol: null, atajos: [], foto: null };
  const niveles = datos.ARBOL.reduce((s, n) => s + n.max, 0);
  for (let i = 1; i <= max; i++) {
    const r = juega(P.configViaje(p, datos, { semilla: semilla * 1000 + i }), tipoBot);
    const inf = P.aplicaViaje(p, datos, r);
    h.tiempo += r.dur + MENU;
    const compras = [];
    // compra lo más barato que pueda, una y otra vez
    for (;;) {
      const a = P.catalogo(p, datos).filter((x) => x.estado === 'comprable').sort((x, y) => x.coste.gemas + 20 * (x.coste.ambar || 0) - y.coste.gemas - 20 * (y.coste.ambar || 0))[0];
      if (!a) break;
      P.comprar(p, datos, a.tipo, a.id); compras.push(a.id);
    }
    for (const id in p.aliados) for (const f of P.formasPendientes(p, datos, id)) P.elegirForma(p, datos, id, f.opciones[0].id);
    for (const d of datos.PERSONAJES) while (P.huecosTalento(p, d.id) > 0) P.elegirTalento(p, datos, d.id, d.talentos.find((t) => !p.personajes[d.id].talentos.includes(t.id)).id);
    const huecos = Math.floor(P.statsDe(p, datos).aliados);
    for (const id in p.aliados) if (p.equipo.length < huecos && !p.equipo.includes(id)) p.equipo.push(id);
    if (p.personajes.bolo && p.viajes % 4 === 0) p.personaje = 'bolo'; else p.personaje = 'mordi';
    const comprado = datos.ARBOL.reduce((s, n) => s + (p.arbol[n.id] || 0), 0);
    if (!h.mitadArbol && comprado >= niveles / 2) h.mitadArbol = i;
    h.viajes.push({ i, r, compras, inf, gemas: p.gemas, ambar: p.minerales.ambar, arbol: comprado });
    if (i === 14) h.foto = JSON.stringify(p);
    if (r.gano) { h.corazon = i; break; }
  }
  h.p = p; h.niveles = niveles;
  return h;
}

const h = simula(tipo, base);
let sequia = 0, peor = 0;
for (const v of h.viajes) {
  const algo = v.compras.length || v.inf.estrellas.length || v.inf.nuevos.length;
  sequia = algo ? 0 : sequia + 1; peor = Math.max(peor, sequia);
  if (verbo) console.log(`${String(v.i).padStart(3)} ${v.r.prof}m ${v.r.dur.toFixed(0)}s +${v.r.gemas}g +${v.r.mineral}a ★${v.inf.estrellas.length} mut${v.r.cuenta.mutaciones} ali${(100 * v.r.comidoAliado / Math.max(1, v.r.comido)).toFixed(0)}% | ${v.compras.join(' ')}`);
}
const V = h.viajes, compras = V.reduce((s, v) => s + v.compras.length, 0);
const tope = (() => { const st = statsBase(); for (const n of datos.ARBOL) n.mods(st, n.max); for (const d of datos.PERSONAJES.slice(0, 1)) d.mods(st, 10); return st.valor * st.gorda; })();
console.log(`\n${tipo}: ${V.length} viajes, ${(h.tiempo / 60).toFixed(0)} min, corazón ${h.corazon ? 'en el viaje ' + h.corazon : 'NO'} · récord ${h.p.mundos.huerto.record} m`);
console.log(`compras/viaje ${(compras / V.length).toFixed(2)} · peor sequía ${peor} viajes · árbol ${V.at(-1).arbol}/${h.niveles} (50 % en el viaje ${h.mitadArbol ?? '-'}) · estrellas ${P.estrellasTotales(h.p)}/18`);
console.log(`tiempos: primer viaje ${V[0].r.dur.toFixed(0)} s, último ${V.at(-1).r.dur.toFixed(0)} s, más largo ${Math.max(...V.map((v) => v.r.dur)).toFixed(0)} s · colgados ${V.filter((v) => v.r.colgado).length}`);
console.log(`valor por celda permanente: ahora x${V.at(-1).r.valorPermanente.toFixed(2)}, con todo comprado x${tope.toFixed(2)} (tope x${TECHO_VALOR})`);
const cuotas = V.filter((v) => v.r.comido > 0).map((v) => v.r.comidoAliado / v.r.comido);
console.log(`aliados: media ${(100 * cuotas.reduce((a, b) => a + b, 0) / cuotas.length).toFixed(0)} %, máximo ${(100 * Math.max(...cuotas)).toFixed(0)} % de lo comido`);
if (h.foto) {
  const media = (t) => { let s = 0; for (let i = 0; i < 8; i++) s += juega(P.configViaje(JSON.parse(h.foto), datos, { semilla: 500 + i }), t).gemas; return s / 8; };
  const b = media('bueno');
  console.log(`dedo en el viaje 14 (8 viajes): bueno ${b | 0}, torpe ${media('torpe') | 0}, quieto ${media('quieto') | 0} (${(100 * media('quieto') / b) | 0} %), sin dedo ${media('nada') | 0} (${(100 * media('nada') / b) | 0} %)`);
}
