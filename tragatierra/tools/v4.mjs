// Juega la v4 entera (viaje -> pago -> tarjetas) con el motor real.
//   node tools/v4.mjs [bueno|normal|torpe] [semilla] [horas] [-v]      (PRECIO=h,c,p G=h,c,p para probar precios)
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import * as T from '../src/meta/tarjetas.js';
import { PRECIO, G } from '../src/datos/tarjetas.js';
import { juega } from './bot.mjs';

const pon = (o, s) => s && s.split(',').forEach((v, i) => { o[['huerto', 'cristal', 'panal'][i]] = +v; });
pon(PRECIO, process.env.PRECIO); pon(G, process.env.G);
const BASE = datos.MUNDOS.map((m) => m.estratos.map((e) => [e.hp ?? 1]));
/** Endurece cada mundo en rampa hacia lo hondo (para probar durezas; las buenas se escriben en datos/mundos). */
export const dureza = (d) => datos.MUNDOS.slice(0, 3).forEach((m, i) => m.estratos.forEach((e, k) => { const f = d[i] ** ((k + 1) / m.estratos.length); e.hp = +(BASE[i][k][0] * f).toFixed(2); }));
if (process.env.DURO) dureza(process.env.DURO.split(',').map(Number));
const MENU = 12;

export function simula(tipo, semilla, horas = 8, { jugar = juega, hasta = 1500 } = {}) {
  const p = P.nuevoPerfil(); p.semilla = semilla * 40503 + 1;
  const viajes = [], corazon = {}, vistas = new Set();
  let seg = 0;
  for (let i = 1; i <= hasta && seg < horas * 3600; i++) {
    const abiertos = datos.MUNDOS.filter((m) => P.mundoAbierto(p, datos, m.id));
    const x = T.metaActual(p);
    // va al mundo más avanzado; uno de cada cuatro viajes vuelve a por la meta
    p.mundo = i % 4 === 0 && x ? x.m.mundo : abiertos.at(-1).id;
    const cfg = P.configViaje(p, datos, { semilla: semilla * 1000 + i });
    if (x) cfg.como = x.s.como;
    const r = jugar(cfg, tipo, i), inf = P.aplicaViaje(p, datos, r);
    seg += r.dur + MENU;
    const compras = [];
    if (process.env.LIBRE) {                 // calibrar: niveles regalados a ritmo fijo, para medir dureza e ingresos sin precios
      for (let deuda = Math.floor(i * process.env.LIBRE) - Math.floor((i - 1) * process.env.LIBRE); deuda > 0; deuda--) {
        const c = T.tarjetas(p).filter((t) => t.estado === 'comprable' || t.estado === 'cara').sort((a, b) => a.nivel / a.max - b.nivel / b.max)[0];
        if (!c) break;
        const g = p.gemas; p.gemas = c.precio; T.comprar(p, c.id); p.gemas = g; compras.push(c.id);
      }
    } else for (;;) {
      const c = T.tarjetas(p).filter((t) => t.estado === 'comprable').sort((a, b) => a.precio - b.precio)[0];
      if (!c || !T.comprar(p, c.id).ok) break;
      compras.push(c.id);
    }
    if (inf.cofre?.mejor) T.ponerse(p, inf.cofre.id);
    for (const d of datos.PERSONAJES) while (p.personajes[d.id] && P.huecosTalento(p, d.id) > 0) P.elegirTalento(p, datos, d.id, d.talentos.find((t) => !p.personajes[d.id].talentos.includes(t.id)).id);
    const nuevo = [];
    const ve = (k) => { if (!vistas.has(k)) { vistas.add(k); nuevo.push(k); } };
    ve('mundo ' + r.mundo);
    for (const n of inf.nuevos) if (n.tipo !== 'cofre') ve(n.tipo + ' ' + n.id);
    for (const m of cfg.mutaciones) ve('mutación ' + m.id);
    for (const c of compras) ve('compra ' + c);
    const w = datos.MUNDOS.find((m) => m.id === r.mundo);
    w.estratos.forEach((e, k) => { if (r.prof >= e.d) ve('zona ' + r.mundo + k); });
    if (x) ve('meta de ' + x.s.cuenta);
    for (const e of Object.keys(p.mundos)) if (p.mundos[e].guardian) ve('guardián ' + e);
    viajes.push({ i, h: seg / 3600, mundo: r.mundo, prof: r.prof, gemas: inf.gemas, saldo: p.gemas, compras, nuevo, meta: !!inf.meta, ayuda: inf.ayuda?.gemas || 0 });
    if (r.gano && !corazon[r.mundo]) corazon[r.mundo] = { viaje: i, h: +(seg / 3600).toFixed(2) };
    if (corazon.panal) break;
  }
  return { viajes, corazon, p };
}

export function resumen(h, corte = 8) {
  const V = h.viajes.filter((v) => v.h <= corte), total = V.reduce((s, v) => s + v.compras.length, 0);
  let seca = 0, peor = 0, sin = 0, hueco = 0, ult = 0, hueco1 = 0;
  for (const v of V) {
    seca = v.compras.length ? 0 : seca + 1; peor = Math.max(peor, seca); if (!v.compras.length) sin++;
    if (v.nuevo.length) { hueco = Math.max(hueco, v.i - ult); if (v.h <= 1) hueco1 = Math.max(hueco1, v.i - ult); ult = v.i; }
  }
  hueco = Math.max(hueco, V.at(-1).i - ult);
  return { viajes: V.length, porViaje: +(total / V.length).toFixed(2), sinCompra: sin, sequia: peor, max: Math.max(...V.map((v) => v.compras.length)), hueco1h: hueco1, hueco, compras: V.map((v) => v.compras.length).join('') };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const tipo = process.argv[2] || 'normal', semilla = +process.argv[3] || 1, h = simula(tipo, semilla, +process.argv[4] || 8);
  if (process.argv.includes('-v')) for (const v of h.viajes) console.log(v.i, v.mundo, v.prof, v.gemas, v.saldo, v.compras.join(' '), '|', v.nuevo.filter((n) => !n.startsWith('compra')).join(', '));
  const r = resumen(h);
  console.log(`${tipo} s${semilla}: corazones ${Object.entries(h.corazon).map(([k, v]) => `${k} v${v.viaje} ${v.h}h`).join(' · ')} · viajes ${r.viajes}`);
  console.log(`compras/viaje ${r.porViaje} (máx ${r.max}) · sin compra ${r.sinCompra} · peor sequía ${r.sequia} · hueco sin novedad ${r.hueco1h} (1.ª hora) / ${r.hueco}`);
  console.log('compras por viaje:', r.compras);
}
