// Bots de equilibrio. Solo usan act(), view(), tick() y offline().
//   node tools/bots.mjs                  todos los bots (en paralelo)
//   node tools/bots.mjs activo optimo    solo esos
//   node tools/bots.mjs --calibrar       regenera src/curve.js
//   node tools/bots.mjs --medidas        marea, ventaja activa, reinicio y orden de especies
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as E from '../src/engine.js';
import * as D from '../src/data.js';

const H = 3600;
const SEA_ORDER = D.SEAS.map((s) => s.id);
const PHASE = Object.fromEntries(D.SPECIES.map((s) => [s.id, s.phase]));
const FAM = Object.fromEntries(D.SPECIES.map((s) => [s.id, s.family]));
const TREE_ORDER = ['comprar_max', 'autocompra', 'plantilla', 'columna1', 'autosed', 'columna2', 'fila1', 'columna3'];
const msMult = (lv) => Math.pow(2, (lv >= 10) + (lv >= 25) + (lv >= 50) + (lv >= 100 ? 1 + Math.floor((lv - 100) / 50) : 0));
const clone = (s) => JSON.parse(JSON.stringify(s));
export function rng(seed) { let a = seed >>> 0; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }

export const POLICIES = {
  activo: { kind: 'smart', hold: true, replace: true },
  optimo: { kind: 'smart', hold: true, save: true, replace: true },
  ingenuo: { kind: 'naive', hold: true },
  casual: { kind: 'smart', sessions: { every: 8 * H, len: 600 }, idle: true },
  ausente: { kind: 'smart', sessions: { every: 12 * H, len: 120 }, idle: true },
  veta: { kind: 'smart', hold: true, replace: true, strata: 'veta' },
  mosaico: { kind: 'smart', hold: true, replace: true, strata: 'mosaico' },
};

export function makeBot(name, seed = 7) {
  return { name, p: POLICIES[name], rand: rng(seed), s: E.newGame(seed), m: { first: null, synergy: null, unlocks: {}, seds: [], islands: [], autobuyAtSed: null, last: 0, wall1: 0, wall2: 0, share: {}, cells: 0, maxShare: 0, layouts: 0 } };
}

const FAMS = ['filtrador', 'foto', 'constructor'];
const colFamily = (bot, v, c) => FAMS[bot.p.strata === 'veta' ? c % 3 : (c + v.era) % 3];
function allowed(bot, v, sp, c) {
  if (!bot.p.strata) return true;
  const fam = colFamily(bot, v, c);
  if (FAM[sp] === fam) return true;
  // si de esa familia aún no hay nada, vale cualquiera
  return !v.species.some((x) => x.unlocked && x.family === fam);
}

function note(bot) {
  const t = bot.s.t, m = bot.m;
  if (m.first === null) m.first = t;
  const gap = t - m.last;
  if (t <= H) m.wall1 = Math.max(m.wall1, gap); else m.wall2 = Math.max(m.wall2, gap);
  m.last = t;
}
const doAct = (bot, a) => { const r = E.act(bot.s, a); if (r.ok) note(bot); return r.ok; };

// mejor especie para una celda: probar en una copia e invertir lo que haya
function trial(bot, v, r, c, removeFirst) {
  let best = null;
  const base = v.avgRate.plankton;
  for (const sp of v.species) {
    if (!sp.can && !removeFirst) continue;
    if (!sp.unlocked || !allowed(bot, v, sp.id, c)) continue;
    const t = clone(bot.s);
    if (removeFirst && !E.act(t, { type: 'remove', r, c }).ok) continue;
    if (!E.act(t, { type: 'plant', sp: sp.id, r, c }).ok) continue;
    E.act(t, { type: 'level', r, c, n: 'max' });
    const gain = E.view(t).avgRate.plankton - base;
    if (!best || gain > best.gain) best = { sp: sp.id, gain };
  }
  return best;
}

function smartPlant(bot, v) {
  const empties = [];
  let builders = 0;
  for (let r = 0; r < v.grid.rows; r++) for (let c = 0; c < v.grid.cols; c++) {
    const x = v.grid.cells[r][c];
    if (!x) empties.push([r, c]);
    else if (x.sp === 'coral' || x.sp === 'erizo' || x.sp === 'ballena') builders++;
  }
  const size = v.grid.rows * v.grid.cols;
  const want = size >= 20 ? 3 : size >= 12 ? 2 : 1;
  for (const [r, c] of empties) {
    if (!v.species.some((s) => s.can)) break;
    const builder = v.species.find((s) => s.id === (bot.s.unlocked.erizo && builders ? 'erizo' : 'coral'));
    let sp = null;
    if (builders < want && builder.can && allowed(bot, v, builder.id, c) && (v.grid.cols < 7 || v.grid.rows < 4)) sp = builder.id;
    else sp = trial(bot, v, r, c)?.sp;
    if (sp && doAct(bot, { type: 'plant', sp, r, c })) {
      if (sp === 'coral' || sp === 'erizo') builders++;
      v = E.view(bot.s);
    }
  }
  return v;
}

// con el arrecife lleno: cambiar la colonia más floja por algo mejor
function smartReplace(bot, v) {
  if (v.species.every((s) => !s.can)) return v;
  let worst = null;
  for (let r = 0; r < v.grid.rows; r++) for (let c = 0; c < v.grid.cols; c++) {
    const x = v.grid.cells[r][c];
    if (!x) return v;
    if (['coral', 'erizo', 'ballena', 'anemona', 'pulpo'].includes(x.sp) || !x.phaseMult) continue;
    const val = x.rate / x.phaseMult;
    if (!worst || val < worst.val) worst = { r, c, val };
  }
  if (!worst) return v;
  // comparar con gastar el mismo dinero en subir la que ya está
  const stay = clone(bot.s);
  E.act(stay, { type: 'level', r: worst.r, c: worst.c, n: 'max' });
  const keep = E.view(stay).avgRate.plankton - v.avgRate.plankton;
  const b = trial(bot, v, worst.r, worst.c, true);
  if (b && b.gain > keep + v.avgRate.plankton * 0.1 && b.sp !== v.grid.cells[worst.r][worst.c].sp) {
    E.act(bot.s, { type: 'remove', r: worst.r, c: worst.c });
    if (doAct(bot, { type: 'plant', sp: b.sp, r: worst.r, c: worst.c })) doAct(bot, { type: 'level', r: worst.r, c: worst.c, n: 'max' });
    return E.view(bot.s);
  }
  return v;
}

function smartLevel(bot, v) {
  for (let i = 0; i < 60; i++) {
    let best = null;
    const calShort = v.grid.cells.some((row) => row.some((x) => x && x.costNext.calcium > v.res.calcium)) || (v.expand.col && v.expand.col.unlocked && !v.expand.col.can);
    for (let r = 0; r < v.grid.rows; r++) for (let c = 0; c < v.grid.cols; c++) {
      const x = v.grid.cells[r][c];
      if (!x) continue;
      const base = x.phaseMult ? x.rate / x.phaseMult : 0;
      let val = base * (PHASE[x.sp] ? 1.25 : 1);
      if (x.calRate) val += x.calRate * (calShort ? Math.max(20, v.avgRate.plankton / 20) : 1);
      for (const [n, cost] of [[1, x.costNext], [10, x.cost10]]) {
        if (cost.calcium > v.res.calcium) continue;
        const gain = val * (((x.lv + n) * msMult(x.lv + n)) / (x.lv * msMult(x.lv)) - 1);
        const can = cost.plankton <= v.res.plankton;
        if (!can && !bot.p.save) continue;
        const wait = can ? 0 : (cost.plankton - v.res.plankton) / (v.avgRate.plankton || 1);
        const score = gain / (cost.plankton + 1e-9) / (1 + wait / 60);
        if (!best || score > best.score) best = { r, c, n, score, can };
      }
    }
    if (!best || !best.can || !doAct(bot, { type: 'level', r: best.r, c: best.c, n: best.n })) break;
    v = E.view(bot.s);
  }
  return v;
}

function naiveTurn(bot, v) {
  const pick = (a) => (bot.order ? [...a].sort((x, y) => bot.order.indexOf(x.id ?? x) - bot.order.indexOf(y.id ?? y))[0] : a[Math.floor(bot.rand() * a.length)]);
  for (let r = 0; r < v.grid.rows; r++) for (let c = 0; c < v.grid.cols; c++) {
    if (v.grid.cells[r][c]) continue;
    const can = v.species.filter((s) => s.can);
    if (can.length && doAct(bot, { type: 'plant', sp: pick(can).id, r, c })) v = E.view(bot.s);
  }
  for (let i = 0; i < 40; i++) {
    const can = [];
    for (let r = 0; r < v.grid.rows; r++) for (let c = 0; c < v.grid.cols; c++) if (v.grid.cells[r][c]?.canNext) can.push([r, c]);
    if (!can.length) break;
    const [r, c] = can[Math.floor(bot.rand() * can.length)];
    if (!doAct(bot, { type: 'level', r, c, n: 1 })) break;
    v = E.view(bot.s);
  }
  return v;
}

function meta(bot, v) {
  const naive = bot.p.kind === 'naive';
  if (v.current) doAct(bot, { type: 'current', choice: naive ? (bot.rand() < 0.5 ? 0 : 1) : 0 });
  for (let i = 0; i < 30; i++) {
    const can = v.fossilTree.filter((n) => n.can);
    if (!can.length) break;
    let n;
    if (naive) n = can[Math.floor(bot.rand() * can.length)];
    else {
      const weight = (q) => q.cost * (q.id === 'nutrientes' ? 0.5 : 1);
      n = TREE_ORDER.map((id) => can.find((q) => q.id === id)).find(Boolean) || can.sort((a, b) => weight(a) - weight(b))[0];
    }
    doAct(bot, { type: 'buyFossil', id: n.id });
    v = E.view(bot.s);
  }
  if (bot.m.autobuyAtSed === null && v.unlocks.autobuy) bot.m.autobuyAtSed = bot.s.stats.sedTotal;
  for (const n of v.sapTree) if (n.can) doAct(bot, { type: 'buySap', id: n.id });
  for (const axis of ['col', 'row']) if (v.expand[axis]?.can) doAct(bot, { type: 'expand', axis });
  if (bot.p.idle && v.unlocks.autosed && !v.settings.autosed) doAct(bot, { type: 'setting', key: 'autosed', value: true });
  return E.view(bot.s);
}

function layoutStats(bot, v) {
  const n = {};
  let total = 0;
  for (const row of v.grid.cells) for (const x of row) if (x) { n[x.sp] = (n[x.sp] || 0) + 1; total++; }
  if (total < 8) return;
  const m = bot.m;
  for (const k in n) m.share[k] = (m.share[k] || 0) + n[k];
  m.cells += total;
  m.layouts++;
  m.maxShare += Math.max(...Object.values(n)) / total;
}

export function turn(bot, hooks = {}) {
  let v = E.view(bot.s);
  v = meta(bot, v);
  if (bot.p.kind === 'naive') v = naiveTurn(bot, v);
  else {
    v = smartPlant(bot, v);
    bot.turns = (bot.turns || 0) + 1;
    if (bot.p.replace && bot.turns % 4 === 0) v = smartReplace(bot, v);
    v = smartLevel(bot, v);
  }
  const m = bot.m, t = bot.s.t;
  if (m.synergy === null) {
    const g = v.grid.cells;
    if (g.some((row, r) => row.some((x, c) => x && (row[c + 1] || g[r + 1]?.[c])))) m.synergy = t;
  }
  for (const s of v.species) if (s.unlocked && m.unlocks[s.id] === undefined) m.unlocks[s.id] = t;
  const due = hooks.sediment ? hooks.sediment(bot, v) : v.sediment.can;
  if (due) {
    layoutStats(bot, v);
    if (doAct(bot, { type: 'sediment' })) { m.seds.push(bot.s.t); v = E.view(bot.s); }
  }
  if (v.emerge.can) {
    const next = SEA_ORDER.find((id) => v.emerge.seas.find((q) => q.id === id).can) || 'somero';
    if (doAct(bot, { type: 'emerge', sea: next })) m.islands.push(bot.s.t);
  }
}

// avanza `dt` segundos estando delante, con el agua pulsada
export function play(bot, dt, hold) {
  if (!hold) return E.tick(bot.s, dt);
  const sec = Math.min(dt, 2);
  for (let i = 0; i < sec; i++) {
    for (let j = 0; j < 5; j++) E.act(bot.s, { type: 'gather' });
    E.tick(bot.s, 1);
  }
  if (dt > sec) E.tick(bot.s, dt - sec);
}
const stepFor = (t) => (t < H ? 2 : t < 5 * H ? 10 : 60);

export function run(bot, { maxT = 400 * H, islands = 7, wallMs = 80000, hooks } = {}) {
  const start = Date.now(), p = bot.p;
  let k = 0;
  while (bot.s.t < maxT && bot.s.islands.length < islands) {
    if ((k++ & 31) === 0 && Date.now() - start > wallMs) break;
    if (p.sessions) {
      const from = bot.s.t;
      while (bot.s.t - from < p.sessions.len) { turn(bot, hooks); play(bot, 4, true); }
      turn(bot, hooks);
      E.offline(bot.s, p.sessions.every - p.sessions.len);
    } else {
      turn(bot, hooks);
      play(bot, stepFor(bot.s.t), p.hold && (bot.s.t < H || p.kind !== 'naive'));
    }
  }
  return bot;
}

export const dur = (t) => (t === null || t === undefined ? '-' : t < 120 ? `${Math.round(t)}s` : t < 2 * H ? `${(t / 60).toFixed(1)}m` : `${(t / H).toFixed(1)}h`);
function report(bot) {
  const m = bot.m;
  const top = Object.entries(m.share).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round((100 * v) / m.cells)}%`);
  return {
    name: bot.name, first: m.first, synergy: m.synergy, seds: m.seds.slice(0, 10), islands: m.islands, t: bot.s.t, nSeds: bot.s.stats.sedTotal,
    text: [
      `== ${bot.name} ==`,
      `  compra ${dur(m.first)} · vecindad ${dur(m.synergy)} · simulado ${dur(bot.s.t)} · sedimentaciones ${bot.s.stats.sedTotal} · autocompra tras ${m.autobuyAtSed ?? '-'} sed.`,
      `  sed 1-10: ${m.seds.slice(0, 10).map(dur).join(' ')}`,
      `  islas: ${m.islands.map(dur).join(' ') || '-'}`,
      `  desbloqueos: ${Object.entries(m.unlocks).map(([k, v]) => `${k} ${dur(v)}`).join(', ')}`,
      `  muro máx.: 1.ª hora ${dur(m.wall1)} · después ${dur(m.wall2)}`,
      `  diseños: ${top.join(', ')} · especie dominante media ${m.layouts ? Math.round((100 * m.maxShare) / m.layouts) : 0}%`,
    ].join('\n'),
  };
}

// ---------- Calibración de umbrales ----------
function targets(i) {
  const { n, hours } = D.PLAN[i];
  if (i === 0) {
    const d = [8.7, 11, 13, 14, 15];
    const rest = (hours * 60 - d.reduce((a, b) => a + b)) / (n - d.length);
    while (d.length < n) d.push(rest * (0.8 + (0.4 * (d.length - 5)) / (n - 6)));
    return d.map((m) => m * 60);
  }
  const w = Array.from({ length: n }, (_, k) => Math.min(1, 0.3 + 0.09 * k));
  const sum = w.reduce((a, b) => a + b);
  return w.map((x) => (x / sum) * hours * H);
}
function calibrate() {
  const bot = makeBot('activo');
  D.CURVE.length = 0;
  D.PLAN.forEach((p) => D.CURVE.push(Array(p.n + 2).fill(1e280)));
  const tg = D.PLAN.map((_, i) => targets(i));
  const hooks = {
    sediment(b, v) {
      const i = b.s.islands.length, n = b.s.sed;
      if (i >= 7 || n >= tg[i].length || v.sediment.have <= 0) return false;
      if (b.s.t - b.s.era.start < tg[i][n] - 1) return false;
      if (!b.s.grid.cells.some((r) => r.some(Boolean))) return false;
      const x = v.sediment.have * 0.99, unit = 10 ** (Math.floor(Math.log10(x)) - 2);
      D.CURVE[i][n] = Number((Math.floor(x / unit) * unit).toPrecision(3));
      return b.s.era.plankton >= D.CURVE[i][n];
    },
  };
  run(bot, { hooks, maxT: 400 * H, wallMs: 500000 });
  const rows = D.CURVE.map((r) => r.filter((x) => x < 1e279));
  writeFileSync(new URL('../src/curve.js', import.meta.url), `// Umbrales de sedimentación por isla (índice 0 = primera). Generado por: node tools/bots.mjs --calibrar\nexport const CURVE = [\n${rows.map((r) => '  [' + r.join(', ') + '],').join('\n')}\n];\n`);
  console.log(report(bot).text);
  console.log('filas:', rows.map((r) => r.length).join(' '));
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--calibrar') return calibrate();
  if (args[0] === '--medidas') return (await import('./medidas.mjs')).default();
  if (args[0] === '--hijo') { process.send(report(run(makeBot(args[1])))); return process.disconnect(); }
  const names = args.length ? args : Object.keys(POLICIES);
  const self = fileURLToPath(import.meta.url);
  const out = await Promise.all(names.map((n) => new Promise((res) => {
    const c = fork(self, ['--hijo', n]);
    c.on('message', res);
    c.on('exit', (code) => code && res({ name: n, text: `== ${n} == falló (${code})`, islands: [], seds: [] }));
  })));
  for (const r of out) console.log(r.text);
  console.log('\n| bot | compra | sed1 | sed5 | isla1 | isla7 | simulado |\n|---|---|---|---|---|---|---|');
  for (const r of out) console.log(`| ${r.name} | ${dur(r.first)} | ${dur(r.seds[0])} | ${dur(r.seds[4])} | ${dur(r.islands[0])} | ${dur(r.islands[6])} | ${dur(r.t)} |`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
