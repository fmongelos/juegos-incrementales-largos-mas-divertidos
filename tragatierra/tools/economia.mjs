// Juega todo el bucle (viaje -> pago -> compras) con el motor real e imprime el ritmo.
//   node tools/economia.mjs [bueno|normal|torpe] [semilla] [-v]   (juega los tres mundos; puede tardar minutos)
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import * as B from '../src/meta/botin.js';
import { statsBase, TECHO_VALOR } from '../src/motor/viaje.js';
import { juega } from './bot.mjs';

const tipo = process.argv[2] || 'normal', base = +process.argv[3] || 1, verbo = process.argv.includes('-v');
if (process.env.SIN === 'hitos') globalThis.SIN_HITOS = true;
if (process.env.SIN === 'eventos') datos.EVENTOS = [];
if (process.env.SIN === 'cierres') for (const m of datos.MUTACIONES) delete m.desde;
const MENU = 15; // segundos entre viajes

export function simula(tipoBot, semilla, max = 600) {
  const p = P.nuevoPerfil(); p.semilla = semilla * 40503 + 1;          // botín y ruleta repetibles
  const h = { viajes: [], freno: [], vistas: new Map(), tiempo: 0, corazon: {}, atajos: [], foto: null };
  const MUNDOS = datos.MUNDOS;
  let fraguas = 0;
  for (let i = 1; i <= max; i++) {
    // el mundo más avanzado abierto; uno de cada cinco viajes vuelve atrás a por misiones
    const abiertos = MUNDOS.filter((m) => P.mundoAbierto(p, datos, m.id));
    p.mundo = (i % 5 === 0 ? abiertos[(i / 5) % abiertos.length] : abiertos.at(-1)).id;
    const cfg = P.configViaje(p, datos, { semilla: semilla * 1000 + i });
    const r = juega(cfg, tipoBot);
    const inf = P.aplicaViaje(p, datos, r);
    h.tiempo += r.dur + MENU;
    const compras = [];
    // compra lo más barato que pueda, una y otra vez; si solo falta mineral y sobran gemas, pasa por la Fragua
    for (;;) {
      const precio = (x) => x.coste.gemas * (x.tipo === 'atajo' ? 3 : 1);
      const a = P.catalogo(p, datos).filter((x) => x.estado === 'comprable').sort((x, y) => precio(x) - precio(y))[0];
      if (!a) {
        if (process.env.SIN === 'fragua') break;
        const q = P.catalogo(p, datos).filter((x) => x.estado === 'falta' && !x.falta.gemas).sort((x, y) => precio(x) - precio(y))[0];
        const min = q && Object.keys(q.falta).find((k) => q.falta[k]);
        const o = min && P.fragua(p, datos).find((x) => x.id === min && x.abierto);
        if (o && o.coste <= p.gemas - q.coste.gemas && P.forjar(p, datos, min).ok) { fraguas++; continue; }
        const m = P.fragua(p, datos).at(-1);
        if (m.coste < p.gemas * 0.3 && P.forjar(p, datos, 'maestria').ok) { fraguas++; continue; }
        break;
      }
      P.comprar(p, datos, a.tipo, a.id); compras.push(a.id);
    }
    // ¿qué frena? de lo que no se puede pagar, cuánto pide gemas
    const caros = P.catalogo(p, datos).filter((x) => x.estado === 'falta');
    h.freno.push(caros.length ? caros.filter((x) => x.falta.gemas).length / caros.length : null);
    // novedades: algo que se usa o se ve por primera vez
    const hay = [...(cfg.evento ? ['evento ' + cfg.evento.id] : []), ...cfg.mutaciones.map((m) => 'mutación ' + m.id), ...Object.keys(p.piezas).map((x) => 'pieza ' + x), ...Object.keys(p.aliados).map((x) => 'aliado ' + x), ...Object.keys(p.personajes).map((x) => 'personaje ' + x), ...compras.filter((x) => /atajo/.test(x)), 'mundo ' + r.mundo, ...Object.keys(p.mascotas).map((x) => 'mascota ' + x)];
    for (const n of hay) if (!h.vistas.has(n)) h.vistas.set(n, i);
    B.abrirTodos(p);
    for (const id in p.piezas) { const def = datos.PIEZAS.find((x) => x.id === id); if (def && !p.puesto[def.hueco]) B.equipar(p, id); }
    for (const id in p.aliados) for (const f of P.formasPendientes(p, datos, id)) P.elegirForma(p, datos, id, f.opciones[0].id);
    for (const d of datos.PERSONAJES) while (P.huecosTalento(p, d.id) > 0) P.elegirTalento(p, datos, d.id, d.talentos.find((t) => !p.personajes[d.id].talentos.includes(t.id)).id);
    const huecos = Math.floor(P.statsDe(p, datos).aliados);
    const tengo = Object.keys(p.aliados);
    p.equipo = tengo.length ? Array.from({ length: Math.min(huecos, tengo.length) }, (_, k) => tengo[(Math.floor(i / 7) + k) % tengo.length]) : [];
    const pers = Object.keys(p.personajes);
    p.personaje = i % 4 === 0 ? pers[(i / 4) % pers.length] : 'mordi';
    const comprado = datos.ARBOL.reduce((s, n) => s + (p.arbol[n.id] || 0), 0);
    h.viajes.push({ i, mundo: r.mundo, r, compras, inf, arbol: comprado });
    if (i === 14) h.foto = JSON.stringify(p);
    if (r.gano && !h.corazon[r.mundo]) { h.corazon[r.mundo] = { viaje: i, min: h.tiempo / 60 }; if (r.mundo === MUNDOS.at(-1).id) break; }
    if (h.tiempo > 16 * 3600) break;
  }
  h.p = p; h.fraguas = fraguas;
  return h;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const h = simula(tipo, base);
  let sequia = 0, peor = 0, dondePeor = 0;
  for (const v of h.viajes) {
    const algo = v.compras.length || v.inf.estrellas.length || v.inf.nuevos.length;
    sequia = algo ? 0 : sequia + 1; if (sequia > peor) { peor = sequia; dondePeor = v.i; }
    if (verbo) console.log(`${String(v.i).padStart(3)} ${v.mundo.slice(0, 3)} ${v.r.prof}m ${v.r.dur.toFixed(0)}s +${v.r.gemas}g +${v.r.mineral}m ★${v.inf.estrellas.length} c${v.r.cofres.length} ali${(100 * v.r.comidoAliado / Math.max(1, v.r.comido)).toFixed(0)}% | ${v.compras.join(' ')}`);
  }
  const V = h.viajes, compras = V.reduce((s, v) => s + v.compras.length, 0), niveles = datos.ARBOL.reduce((s, n) => s + n.max, 0);
  console.log(`\n${tipo} s${base}: ${V.length} viajes, ${(h.tiempo / 3600).toFixed(2)} h`);
  for (const m of datos.MUNDOS) console.log(`  ${m.id}: corazón ${h.corazon[m.id] ? 'viaje ' + h.corazon[m.id].viaje + ' (' + h.corazon[m.id].min.toFixed(0) + ' min)' : 'NO'} · récord ${h.p.mundos[m.id]?.record || 0} m · viajes ${V.filter((v) => v.mundo === m.id).length}`);
  console.log(`compras/viaje ${(compras / V.length).toFixed(2)} · peor sequía ${peor} (viaje ${dondePeor}) · árbol ${V.at(-1).arbol}/${niveles} · estrellas ${P.estrellasTotales(h.p)}/${datos.MISIONES.length * 3} · cofres/viaje ${(V.reduce((s, v) => s + v.r.cofres.length, 0) / V.length).toFixed(2)}`);
  const cuotas = V.filter((v) => v.r.comido > 0).map((v) => v.r.comidoAliado / v.r.comido);
  console.log(`aliados media ${(100 * cuotas.reduce((a, b) => a + b, 0) / cuotas.length).toFixed(0)} %, máx ${(100 * Math.max(...cuotas)).toFixed(0)} % · colgados ${V.filter((v) => v.r.colgado).length} · viaje más largo ${Math.max(...V.map((v) => v.r.dur)).toFixed(0)} s`);
  const tercio = (k) => { const l = h.freno.slice((k * h.freno.length) / 3, ((k + 1) * h.freno.length) / 3).filter((x) => x !== null); return Math.round((100 * l.reduce((a, b) => a + b, 0)) / Math.max(1, l.length)); };
  const dias = [...new Set(h.vistas.values())].sort((a, b) => a - b); let hueco = 0, en = 0;
  for (let k = 1; k < dias.length && dias[k] <= 120; k++) if (dias[k] - dias[k - 1] > hueco) { hueco = dias[k] - dias[k - 1]; en = dias[k - 1]; }
  console.log(`gemas frenan el ${tercio(0)} / ${tercio(1)} / ${tercio(2)} % (inicio/medio/final) · fraguas ${h.fraguas} · gemas al final ${h.p.gemas} · novedades: mayor hueco ${hueco} viajes (desde ${en}, hasta el 120)`);
  if (h.foto) {
    const media = (t) => { let s = 0; for (let i = 0; i < 8; i++) s += juega(P.configViaje(JSON.parse(h.foto), datos, { semilla: 500 + i }), t).gemas; return s / 8; };
    const b = media('bueno');
    console.log(`dedo en el viaje 14: bueno ${b | 0}, torpe ${media('torpe') | 0}, quieto ${(100 * media('quieto') / b) | 0} %, sin dedo ${(100 * media('nada') / b) | 0} %`);
  }
}
