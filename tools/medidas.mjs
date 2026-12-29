// Mediciones: marea y ventaja activa, aceleración por reinicio, orden de especies.
import * as E from '../src/engine.js';
import * as D from '../src/data.js';
import { makeBot, run, turn, play, rng, dur } from './bots.mjs';

const clone = (s) => JSON.parse(JSON.stringify(s));

function mature(seed = 7, seds = 8) {
  const bot = makeBot('activo', seed);
  run(bot, { maxT: 40 * 3600, hooks: { sediment: (b, v) => v.sediment.can && b.s.stats.sedTotal < seds }, wallMs: 8000 });
  return bot;
}
function layout(base, species) {
  const s = clone(base);
  s.res.plankton = 1e30; s.res.calcium = 1e30;
  s.grid.cells = s.grid.cells.map((row) => row.map(() => null));
  let i = 0;
  for (let r = 0; r < s.grid.rows; r++) for (let c = 0; c < s.grid.cols; c++) {
    const sp = species[i++ % species.length];
    if (E.act(s, { type: 'plant', sp, r, c }).ok) for (let k = 0; k < 3; k++) E.act(s, { type: 'level', r, c, n: 10 });
  }
  s.res.plankton = 0; s.buffs = []; s.lastAct = -1e9; s.pending = 0;
  return s;
}
// ingreso en 10 min: ausente, o delante con el agua pulsada
function income(s0, active) {
  const s = clone(s0), from = s.era.plankton;
  for (let i = 0; i < 600; i++) {
    if (active) for (let j = 0; j < 5; j++) E.act(s, { type: 'gather' });
    E.tick(s, 1);
  }
  return s.era.plankton - from;
}

export default function medidas() {
  const bot = mature();
  console.log('== marea y ventaja activa (10 min, mismo arrecife) ==');
  const layouts = {
    'de fase (filtradores y fotos)': ['abanico', 'alga', 'mejillon', 'posidonia'],
    'mixto con simbiontes': ['abanico', 'alga', 'anemona', 'posidonia', 'estrella', 'mejillon'],
    'neutro (estrellas y anémonas)': ['estrella', 'anemona'],
  };
  for (const [name, sp] of Object.entries(layouts)) {
    const s = layout(bot.s, sp);
    const v = E.view(s), away = income(s, false), here = income(s, true);
    console.log(`  ${name}: ausente ${(away / 600).toExponential(2)}/s · activo +${Math.round((100 * here) / away - 100)} % · pleamar ${v.rate.plankton.toExponential(2)}`);
  }

  console.log('== mejor arrecife según se juegue (búsqueda celda a celda) ==');
  const best = {};
  for (const [name, active] of [['ausente', false], ['activo', true]]) {
    const species = D.SPECIES.map((s) => s.id).filter((id) => !['coral', 'erizo', 'ballena'].includes(id));
    const score = (s) => { const v = E.view(s); if (!active) return v.avgRate.plankton; const a = clone(s); const t = E.view(a); E.tick(a, t.tide.left + 0.01); return v.avgRate.plankton * (1 + 5 * D.TAP_SHARE) + (t.tide.reserve + E.view(a).tide.reserve) / t.tide.period; };
    let top = null;
    for (const start of ['abanico', 'mejillon', 'alga', 'anemona']) {
      let s = layout(bot.s, [start]), val = score(s);
      for (let pass = 0; pass < 3; pass++) for (let r = 0; r < s.grid.rows; r++) for (let c = 0; c < s.grid.cols; c++) for (const sp of species) {
        if (s.grid.cells[r][c]?.sp === sp) continue;
        const t = clone(s);
        t.res.plankton = 1e30; t.res.calcium = 1e30; t.grid.cells[r][c] = null;
        if (!E.act(t, { type: 'plant', sp, r, c }).ok) continue;
        for (let k = 0; k < 3; k++) E.act(t, { type: 'level', r, c, n: 10 });
        t.res.plankton = 0; t.lastAct = -1e9;
        const x = score(t);
        if (x > val) { s = t; val = x; }
      }
      if (!top || val > top.val) top = { s, val };
    }
    best[name] = { ...top, score };
    const n = {};
    for (const x of top.s.grid.cells.flat()) if (x) n[x.sp] = (n[x.sp] || 0) + 1;
    console.log(`  ${name}: ${Object.entries(n).map(([k, v]) => `${k}×${v}`).join(' ')}`);
  }
  console.log(`  jugando delante, el arrecife del ausente rinde ${Math.round((100 * best.activo.score(best.ausente.s)) / best.activo.val)} % del arrecife activo`);
  console.log(`  sin mirar, el arrecife activo rinde ${Math.round((100 * best.ausente.score(best.activo.s)) / best.ausente.val)} % del arrecife ausente`);

  console.log('== aceleración al sedimentar (tiempo en lograr lo mismo que la era anterior) ==');
  const times = [], goals = [];
  const b = makeBot('activo');
  run(b, { maxT: 3 * 3600, hooks: {
    sediment(x, v) {
      const n = x.s.sed, age = x.s.t - x.s.era.start;
      if (n > 0 && times[n] === undefined && x.s.era.plankton >= goals[n - 1]) times[n] = age;
      if (v.sediment.can) { goals[n] = v.sediment.need; if (n === 0) times[0] = age; return true; }
      return false;
    },
  } });
  const dura = b.m.seds.map((t, i) => t - (b.m.seds[i - 1] || 0));
  for (let n = 1; n <= 5; n++) if (times[n] === undefined) console.log(`  era ${n + 1}: no alcanza antes de sedimentar`); else console.log(`  era ${n + 1}: ${dur(times[n])} frente a ${dur(dura[n - 1])} → x${(dura[n - 1] / times[n]).toFixed(1)}`);

  console.log('== orden de especies (prioridad fija aleatoria, 40 órdenes, hasta 3 sedimentaciones) ==');
  const rand = rng(99), res = [];
  for (let k = 0; k < 40; k++) {
    const order = D.SPECIES.map((s) => s.id);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const x = makeBot('ingenuo', k + 1);
    x.order = order;
    while (x.s.t < 48 * 3600 && x.s.stats.sedTotal < 3) { turn(x); play(x, x.s.t < 3600 ? 2 : 30, x.s.t < 3600); }
    res.push(x.s.stats.sedTotal >= 3 ? x.s.t : Infinity);
  }
  res.sort((a, z) => a - z);
  console.log(`  logran 3 sedimentaciones: ${res.filter(isFinite).length}/40 · mejor ${dur(res[0])} · mediana ${dur(res[20])} · peor ${dur(res[39])}`);
}
