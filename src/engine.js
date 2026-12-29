// Motor puro y determinista de Sedimento. Sin DOM, sin Date.now, sin Math.random.
import * as D from './data.js';

const { SPECIES, SPECIES_BY_ID: SP, SEA_BY_ID, TREE_BY_ID, SAP_BY_ID } = D;
const N4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const clamp = (x) => (x > D.MAX_NUM ? D.MAX_NUM : x > 0 ? x : 0);
const no = (reason) => ({ ok: false, reason });
const OK = { ok: true };
const fmt = (x) => (x < 1000 ? String(Math.floor(x)) : x < 1e6 ? (x / 1e3).toFixed(1) + ' K' : x < 1e9 ? (x / 1e6).toFixed(1) + ' M' : x.toExponential(2));
const hash = (a, b) => {
  let x = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 1, 0x85ebca6b)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
  return (x ^ (x >>> 13)) >>> 0;
};
const tree = (s, id) => s.tree[id] || 0;
const sap = (s, id) => s.sapTree[id] || 0;
const sea = (s) => SEA_BY_ID[s.seaId] || SEA_BY_ID.somero;
const emptyGrid = (rows, cols) => Array.from({ length: rows }, () => Array(cols).fill(null));
const islandIdx = (s) => Math.min(s.islands.length, D.PLAN.length - 1);
const hasColony = (s) => s.grid.cells.some((row) => row.some(Boolean));

function log(s, text) {
  s.log.push({ t: s.t, text });
  if (s.log.length > 20) s.log.shift();
}

export function newGame(seed = 1) {
  const s = {
    v: D.VERSION, seed: seed >>> 0, t: 0,
    res: { plankton: 0, calcium: 0, fossils: 0, sap: 0 },
    islands: [], sapTree: {}, milestones: {},
    stats: { taps: 0, planted: 0, sedTotal: 0, currents: 0, fastSed: 0, fewSed: 0, monoSed: 0, compacted: 0, longAway: 0, bestAdj: 1, maxRate: 0, maxCal: 0, maxLv: 0, distinct: 0, fullGrid: 0, whale: 0, veins: 0, mosaics: 0, bursts: 0 },
    settings: { notation: 'corta', autobuy: true, autosed: false, confirm: true, reducedMotion: false, sound: false },
    seen: { esponja: true }, template: null, log: [],
    seaId: 'somero',
  };
  startIsland(s);
  log(s, 'El fondo está quieto. Toca el agua y planta tu primera esponja.');
  return s;
}

function startIsland(s) {
  const se = sea(s);
  const cols = Math.min(se.maxCols || 7, D.GRID_START.cols + sap(s, 's_grid'));
  s.grid = { rows: D.GRID_START.rows, cols, cells: emptyGrid(D.GRID_START.rows, cols) };
  s.tree = {};
  if (sap(s, 's_auto')) Object.assign(s.tree, { comprar_max: 1, plantilla: 1, autocompra: 1 });
  s.res.plankton = 0; s.res.calcium = 0;
  s.res.fossils = 10 * sap(s, 's_fosil');
  s.depth = D.DEPTH_START;
  s.sed = 0;
  s.strata = Array.from({ length: 7 }, () => []);
  s.buffs = [];
  s.pending = 0;
  s.tap = { sec: -1, n: 0 };
  s.lastAct = -1e9;
  s.undo = null;
  s.unlocked = { esponja: true };
  newEra(s);
}
function newEra(s) {
  s.era = { plankton: 0, start: s.t, by: Array.from({ length: 7 }, () => ({})), tp: 0, tc: 0 };
  s.undo = null;
}

// ---------- Estratos ----------
// (ojo: 'constructor' existe en todo objeto; las familias siempre se inicializan)
const famZero = () => ({ filtrador: 0, foto: 0, constructor: 0, simbionte: 0 });
function columnBonus(s, c) {
  const list = s.strata[c] || [];
  const fam = { filtrador: 0, foto: 0, constructor: 0, simbionte: 0 };
  const veinFam = { filtrador: 0, foto: 0, constructor: 0, simbionte: 0 };
  let all = 0, veins = 0, mosaics = 0, levels = 0;
  const vis = [];
  let kept = 0;
  for (const f of list) {
    levels += f.base ? 2 : 1;
    if (f.base) {
      all += f.power * 0.55;
      for (const q in f.fams) fam[q] += f.fams[q] * 0.55;
      for (const q in f.vein) veinFam[q] += f.vein[q];
      kept += f.mosaic;
      continue;
    }
    vis.push(f);
    all += f.power * 0.5;
    fam[f.family] += f.power * 0.5;
  }
  const k = 1 + 0.2 * tree(s, 'veta');
  for (let i = 0; i + 2 < vis.length; i++) {
    const a = vis[i].family, b = vis[i + 1].family, d = vis[i + 2].family;
    if (a === b && b === d) { veins++; veinFam[a] += D.VEIN_BONUS * k; }
    else if (a !== b && b !== d && a !== d) mosaics++;
  }
  return { fam, veinFam, all, mosaic: mosaics * D.MOSAIC_BONUS * k + kept, veins, mosaics, levels };
}

// ---------- Cálculo de producción ----------
function globalMult(s) {
  let n = 0;
  for (const k in s.milestones) n++;
  const bed = Math.pow(D.BED_MULT, Math.min(6, s.sed)) * (1 + D.BED_AFTER * Math.max(0, s.sed - 6));
  return bed * (1 + 0.01 * n) * (1 + 0.25 * tree(s, 'nutrientes')) * (1 + 0.5 * sap(s, 's_savia')) * (sea(s).prod || 1);
}
const msMult = (lv) => Math.pow(2, (lv >= 10) + (lv >= 25) + (lv >= 50) + (lv >= 100 ? 1 + Math.floor((lv - 100) / 50) : 0));
function phaseMults(s) {
  const se = sea(s);
  return {
    inP: (se.inPhase || 2) + 0.25 * tree(s, 'marea_larga'),
    outP: (se.outPhase || 0.5) + 0.1 * tree(s, 'resaca'),
    period: se.period || 60,
  };
}

// out[r][c] = {p, cal, alta, baja, cA, cB}; pa/pb = plancton/s en pleamar/bajamar
function compute(s, detail) {
  const { rows, cols, cells } = s.grid;
  const gm = globalMult(s);
  const se = sea(s);
  const calM = (1 + 0.4 * tree(s, 'calcificar')) * (1 + 0.5 * sap(s, 's_calcio')) * (se.calMult || 1);
  const nk = 1 + 0.1 * tree(s, 'vecindad');
  const pm = phaseMults(s);
  const col = [], pulpo = [], distinct = new Set(), same = {};
  let whale = false, count = 0;
  for (let c = 0; c < cols; c++) {
    col[c] = columnBonus(s, c);
    for (let r = 0; r < rows; r++) {
      const x = cells[r][c];
      if (!x) continue;
      count++;
      distinct.add(x.sp);
      same[x.sp] = (same[x.sp] || 0) + 1;
      if (x.sp === 'pulpo') pulpo[c] = r + 1;
      if (x.sp === 'ballena') whale = true;
    }
  }
  const whaleM = whale ? 1 + 0.1 * distinct.size : 1;
  const out = [];
  let bestAdj = 1;
  for (let r = 0; r < rows; r++) {
    out[r] = [];
    for (let c = 0; c < cols; c++) {
      const x = cells[r][c];
      if (!x) { out[r][c] = null; continue; }
      const sp = SP[x.sp], cb = col[c];
      const sym = 1 + cb.fam.simbionte + cb.veinFam.simbionte;
      const lm = x.lv * msMult(x.lv);
      let empty = 0, other = 0, corals = 0, greens = 0, anem = 0;
      const an = [];
      for (const [dr, dc] of N4) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
        const y = cells[rr][cc];
        if (!y) { empty++; continue; }
        if (y.sp !== x.sp) other++;
        if (y.sp === 'coral') corals++;
        if (y.sp === 'alga' || y.sp === 'posidonia') greens++;
        if (y.sp === 'anemona') { anem += 1 + col[cc].fam.simbionte + col[cc].veinFam.simbionte; an.push([rr, cc]); }
      }
      let adj = 0, adjLabel = '';
      switch (x.sp) {
        case 'esponja': adj = 0.15 * empty; adjLabel = 'Huecos vecinos'; break;
        case 'alga': adj = 0.25 * other; adjLabel = 'Vecinos distintos'; break;
        case 'coral': adj = 0.2 * corals; adjLabel = 'Corales vecinos'; break;
        case 'mejillon': { let n = -1; for (let i = 0; i < cols; i++) if (cells[r][i] && cells[r][i].sp === 'mejillon') n++; adj = 0.3 * n; adjLabel = 'Mejillones en la fila'; break; }
        case 'posidonia': if (r === 0) adj = 0.4; adjLabel = 'Fila superior'; break;
        case 'abanico': { let free = true; for (let i = 0; i < r; i++) if (cells[i][c]) free = false; if (free) adj = 0.5; adjLabel = 'Cielo abierto'; break; }
        case 'almeja': adj = 0.2 * Math.min(cb.levels, 7); adjLabel = 'Estratos debajo'; break;
        case 'erizo': adj = greens; adjLabel = 'Algas y posidonias vecinas'; break;
      }
      adj *= nk * sym;
      const anemM = 1 + 0.3 * anem * nk;
      const pulM = pulpo[c] && x.sp !== 'pulpo' ? 1 + 0.6 * nk * sym : 1;
      const famB = 1 + cb.fam[sp.family] + cb.veinFam[sp.family];
      const strataM = (1 + cb.all + cb.mosaic) * famB;
      const crowd = 1 / (1 + D.CROWD * (same[x.sp] - 1));
      const common = lm * (1 + adj) * anemM * pulM * strataM * whaleM * crowd;
      const e = { p: sp.rate * common * gm, cal: sp.cal * common * calM, anemM, pulM, an, extra: 0, gm, calM };
      if (detail) {
        e.parts = [{ label: 'Nivel ' + x.lv, x: lm }];
        if (crowd < 1) e.parts.push({ label: 'Competencia entre iguales', x: crowd });
        if (adj > 0) e.parts.push({ label: adjLabel, x: 1 + adj });
        if (anem) e.parts.push({ label: 'Anémonas', x: anemM });
        if (pulM > 1) e.parts.push({ label: 'Pulpo', x: pulM });
        if (strataM > 1) e.parts.push({ label: 'Estratos', x: strataM });
        if (whaleM > 1) e.parts.push({ label: 'Ballena', x: whaleM });
        const mm = sp.rate ? gm : calM;
        if (mm !== 1) e.parts.push({ label: sp.rate ? 'Mejoras, lecho e hitos' : 'Mejoras de calcio', x: mm });
      }
      const a = (1 + adj) * anemM;
      if (a > bestAdj) bestAdj = a;
      out[r][c] = e;
    }
  }
  // Estrella: copia a su mejor vecino (que no sea estrella)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!cells[r][c] || cells[r][c].sp !== 'estrella') continue;
    let best = 0;
    for (const [dr, dc] of N4) {
      const y = cells[r + dr] && cells[r + dr][c + dc];
      if (y && y.sp !== 'estrella') best = Math.max(best, out[r + dr][c + dc].p);
    }
    const bonus = best * 0.25 * nk * (1 + col[c].fam.simbionte + col[c].veinFam.simbionte);
    if (detail && bonus > 0) out[r][c].parts.push({ label: 'Copia del vecino', x: 1 + bonus / out[r][c].p });
    out[r][c].p += bonus;
  }
  // Fases, totales y crédito: lo que un simbionte añade a otros cuenta como suyo
  let pa = 0, pb = 0, cal = 0, burstA = 0, burstB = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const e = out[r][c];
    if (!e) continue;
    const id = cells[r][c].sp, ph = SP[id].phase;
    cal += e.cal;
    if (id === 'almeja') { e.alta = 0; e.baja = pm.inP + pm.outP; }
    else if (ph === 'alta') { e.alta = pm.inP; e.baja = pm.outP; }
    else if (ph === 'baja') { e.alta = pm.outP; e.baja = pm.inP; }
    else { e.alta = 1; e.baja = 1; }
    pa += e.p * e.alta; pb += e.p * e.baja;
    const own = e.p / (e.anemM * e.pulM);
    if (ph === 'alta') burstA += own * e.alta;
    if (ph === 'baja') burstB += own * e.baja;
    e.extra += own;
    const added = e.p - own;
    if (added > 0) {
      const wa = e.anemM - 1, wp = e.pulM - 1, tot = wa + wp;
      if (wa) for (const [rr, cc] of e.an) out[rr][cc].extra += (added * wa) / tot / e.an.length;
      if (wp) out[pulpo[c] - 1][c].extra += (added * wp) / tot;
    }
  }
  cal = clamp(cal + D.CAL_TRICKLE * calM);
  return { out, col, pa: clamp(pa), pb: clamp(pb), cal, burstA: clamp(burstA * D.BURST_SHARE * pm.period), burstB: clamp(burstB * D.BURST_SHARE * pm.period), avg: clamp((pa + pb) / 2), bestAdj, count, distinct: distinct.size, whale };
}

const buffMult = (s, id, m) => (s.buffs.some((b) => b.id === id) ? m : 1);

// ---------- Tiempo ----------
// integral de la producción entre 0 y t con fases alternas
function integ(t, period, a, b) {
  const h = period / 2, n = Math.floor(t / period), x = t - n * period;
  return n * h * (a + b) + Math.min(x, h) * a + Math.max(0, x - h) * b;
}
function earn(s, g) {
  s.res.plankton = clamp(s.res.plankton + g);
  s.era.plankton = clamp(s.era.plankton + g);
}
function advance(s, dt, k) {
  if (dt <= 0) return;
  const { period } = phaseMults(s);
  const m = buffMult(s, 'marea', 2), mc = buffMult(s, 'calcio', 3);
  const base = s.t % period;
  const ta = (integ(base + dt, period, 1, 0) - integ(base, period, 1, 0)) * m, tb = dt * m - ta;
  earn(s, k.pa * ta + k.pb * tb);
  s.res.calcium = clamp(s.res.calcium + k.cal * mc * dt);
  // producción por especie y columna durante la era (decide el fósil)
  const { rows, cols, cells } = s.grid;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const e = k.out[r][c];
    if (!e) continue;
    const id = cells[r][c].sp;
    const q = s.era.by[c][id] || (s.era.by[c][id] = [0, 0]);
    const p = e.extra * (e.alta * ta + e.baja * tb), cal = e.cal * mc * dt;
    q[0] = clamp(q[0] + p); q[1] = clamp(q[1] + cal);
    s.era.tp = clamp(s.era.tp + p); s.era.tc = clamp(s.era.tc + cal);
  }
  const every = sap(s, 's_corriente') ? D.CURRENT_EVERY * 0.6 : D.CURRENT_EVERY;
  const t1 = s.t + dt;
  const arr = Math.floor(t1 / every + 1e-9) - Math.floor(s.t / every + 1e-9);
  if (arr > 0) s.pending = Math.min(3, s.pending + arr);
  s.t = t1;
  if (s.buffs.length) s.buffs = s.buffs.filter((b) => b.until > s.t + 1e-9);
}

const baseNeed = (s, i = islandIdx(s), n = s.sed) => {
  const row = D.CURVE[i];
  if (row && row.length) return n < row.length ? row[n] : row[row.length - 1] * Math.pow(1.3, n - row.length + 1);
  return 4000 * Math.pow(2.2, n) * Math.pow(10, i);
};
const settleAt = (s) => (D.SETTLE_AFTER * D.PLAN[islandIdx(s)].hours * 3600) / D.PLAN[islandIdx(s)].n;
export function needFor(s) {
  const age = s.t - s.era.start, ref = settleAt(s), base = baseNeed(s);
  return age <= ref ? base : base * Math.max(D.SETTLE_MIN, Math.pow(ref / age, D.SETTLE_POW));
}
const autoBuyOn = (s) => tree(s, 'autocompra') > 0 && s.settings.autobuy;
const autoSedOn = (s) => tree(s, 'autosed') > 0 && s.settings.autosed;

export function tick(s, dt) {
  if (!(dt > 0) || !isFinite(dt)) return s;
  const end = s.t + dt;
  let k = null, guard = 0;
  while (s.t < end - 1e-9 && guard++ < 200000) {
    if (!k) { k = compute(s); unlockCheck(s); }
    let next = end;
    for (const b of s.buffs) if (b.until < next) next = b.until;
    const h = phaseMults(s).period / 2;
    const nextPhase = (Math.floor(s.t / h + 1e-7) + 1) * h;
    const present = nextPhase <= s.lastAct + D.PRESENCE;
    if (present && nextPhase < next) next = nextPhase;
    const auto = autoBuyOn(s), sed = autoSedOn(s);
    let autoAt = Infinity;
    if (auto || sed) {
      const E = D.AUTO_EVERY;
      const first = (Math.floor(s.t / E + 1e-7) + 1) * E;
      // salta los intervalos en los que con seguridad no puede pasar nada
      let wait = Infinity;
      const top = Math.max(k.pa, k.pb) * 2;
      if (auto) wait = autoWait(s, top || 1e-9, k.cal * 3);
      // el umbral puede bajar con el tiempo: a partir de ahí se comprueba en cada intervalo
      if (sed) wait = Math.min(wait, Math.max(0, needFor(s) - s.era.plankton) / (top || 1e-9), Math.max(0, s.era.start + settleAt(s) - s.t));
      autoAt = Math.max(first, Math.floor((s.t + wait) / E) * E);
      if (autoAt < next) next = autoAt;
    }
    // los hitos de calcio se cumplen solos: se parte el intervalo en ese momento
    const rateCal = k.cal * buffMult(s, 'calcio', 3);
    let calAt = Infinity;
    for (const [id, , , key, goal] of D.MILESTONES) if (key === 'maxCal' && !s.milestones[id]) calAt = Math.min(calAt, s.t + Math.max(1e-3, (goal - s.res.calcium) / rateCal + 1e-6));
    if (calAt < next) next = calAt;
    const t0 = s.t;
    advance(s, next - s.t, k);
    s.t = next;
    if (present && Math.floor(next / h + 1e-7) > Math.floor(t0 / h + 1e-7)) {
      const alta = Math.floor(next / h + 1e-7) % 2 === 0;
      const g = alta ? k.burstA : k.burstB;
      if (g > 0) { earn(s, g); s.stats.bursts++; }
    }
    if (next >= autoAt - 1e-7) {
      if (sed && s.era.plankton >= needFor(s) && hasColony(s)) { doSediment(s); applyPlan(s); k = null; }
      if (auto && autoBuy(s)) k = null;
      if (!k) checkMilestones(s, compute(s));
    }
    if (next >= calAt - 1e-7) { checkMilestones(s, k || compute(s)); k = null; }
  }
  s.t = end;
  checkMilestones(s, k || compute(s));
  unlockCheck(s);
  return s;
}

export function offline(s, seconds) {
  const sec = seconds > 0 && isFinite(seconds) ? seconds : 0;
  const counted = Math.min(sec, offlineCap(s));
  const before = { plankton: s.res.plankton, calcium: s.res.calcium, fossils: s.res.fossils, sed: s.stats.sedTotal, pending: s.pending };
  s.lastAct = -1e9;
  tick(s, counted);
  if (counted >= 8 * 3600) { s.stats.longAway = 1; checkMilestones(s, compute(s)); }
  const events = [];
  const nSed = s.stats.sedTotal - before.sed;
  if (nSed) events.push(`Sedimentaste ${nSed} ${nSed === 1 ? 'vez' : 'veces'} mientras no estabas.`);
  if (s.pending > before.pending) events.push(`${s.pending - before.pending} corrientes te esperan.`);
  if (sec > counted) events.push(`Solo cuentan ${Math.round(counted / 3600)} h sin conexión.`);
  return {
    seconds: sec, counted,
    gained: {
      plankton: nSed ? s.res.plankton : Math.max(0, s.res.plankton - before.plankton),
      calcium: Math.max(0, s.res.calcium - before.calcium),
      fossils: Math.max(0, s.res.fossils - before.fossils),
    },
    events,
  };
}
const offlineCap = (s) => Math.min(D.OFFLINE_MAX, D.OFFLINE_BASE + 12 * 3600 * (tree(s, 'sueno') + sap(s, 's_sueno')));

// ---------- Desbloqueos ----------
function unlockCheck(s) {
  const early = sap(s, 's_especies');
  for (const sp of SPECIES) {
    if (s.unlocked[sp.id]) continue;
    const u = D.UNLOCKS[sp.id];
    if ((u.era !== undefined && (s.era.plankton >= u.era || s.sed > 0)) || (u.sed !== undefined && s.sed >= Math.max(1, u.sed - early))) {
      s.unlocked[sp.id] = true;
      if (!s.seen[sp.id]) log(s, `Nueva especie: ${sp.name}. ${sp.rule}`);
      s.seen[sp.id] = true;
    }
  }
}
const speciesUnlocked = (s, id) => !!s.unlocked[id] && SP[id].family !== sea(s).noFamily;

// ---------- Costes ----------
function countOf(s, id) {
  let n = 0;
  for (const row of s.grid.cells) for (const x of row) if (x && x.sp === id) n++;
  return n;
}
const plantCost = (s, id, n = countOf(s, id)) => SP[id].cost * Math.pow(SP[id].grow, n) * (1 - 0.12 * tree(s, 'semillas'));
const builderDiscount = (cb) => { const p = cb.fam.constructor + cb.veinFam.constructor; return 1 - 0.35 * (p / (1 + p)); };
function levelBase(s, sp, c) {
  return SP[sp].cost * D.LEVEL_COST_K * (sea(s).levelCost || 1) * builderDiscount(columnBonus(s, c));
}
const calBase = (sp) => 4 * Math.pow(SP[sp].cost / 10, 0.3);
function levelCost(base, sp, lv, n) {
  const r = D.LEVEL_R;
  const plankton = base * Math.pow(r, lv - 1) * (Math.pow(r, n) - 1) / (r - 1);
  const from = Math.max(lv, D.CAL_LEVEL_FROM), m = lv + n - from;
  const calcium = m > 0 ? calBase(sp) * Math.pow(D.CAL_R, from - D.CAL_LEVEL_FROM) * (Math.pow(D.CAL_R, m) - 1) / (D.CAL_R - 1) : 0;
  return { plankton, calcium };
}
function maxLevels(base, sp, lv, res) {
  const r = D.LEVEL_R;
  let n = Math.floor(Math.log(1 + res.plankton * (r - 1) / (base * Math.pow(r, lv - 1))) / Math.log(r));
  const from = Math.max(lv, D.CAL_LEVEL_FROM);
  const calN = Math.floor(Math.log(1 + res.calcium * (D.CAL_R - 1) / (calBase(sp) * Math.pow(D.CAL_R, from - D.CAL_LEVEL_FROM))) / Math.log(D.CAL_R));
  n = Math.min(n, from - lv + calN);
  while (n > 0) { const c = levelCost(base, sp, lv, n); if (c.plankton <= res.plankton && c.calcium <= res.calcium) break; n--; }
  return Math.max(0, n);
}
const pay = (s, c) => { s.res.plankton = clamp(s.res.plankton - c.plankton); s.res.calcium = clamp(s.res.calcium - (c.calcium || 0)); };
const affords = (s, c) => s.res.plankton >= c.plankton && s.res.calcium >= (c.calcium || 0);

// ---------- Autocompra y plantilla ----------
function levelOptions(s) {
  const list = [];
  const { rows, cols, cells } = s.grid;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = cells[r][c];
    if (x) list.push({ r, c, cost: levelCost(levelBase(s, x.sp, c), x.sp, x.lv, 1) });
  }
  return list;
}
function cheapest(s) {
  let best = null;
  for (const o of levelOptions(s)) {
    const ok = o.cost.calcium <= s.res.calcium;
    if (!best || (ok && !best.ok) || (ok === best.ok && o.cost.plankton < best.cost.plankton)) best = { cost: o.cost, ok };
  }
  return best && best.cost;
}
// cota inferior de la espera hasta que la autocompra pueda pagar algo: cada compra posible por separado
function autoWait(s, plankton, calcium) {
  let wait = Infinity;
  const need = (c) => {
    const wp = c.plankton > s.res.plankton ? (c.plankton - s.res.plankton) / plankton : 0;
    const wc = c.calcium > s.res.calcium ? (c.calcium - s.res.calcium) / calcium : 0;
    wait = Math.min(wait, Math.max(wp, wc));
  };
  for (const o of levelOptions(s)) need(o.cost);
  // tras autosedimentar, la autocompra también termina de plantar la plantilla
  if (autoSedOn(s) && s.template) {
    s.template.cells.forEach((row, r) => row.forEach((sp, c) => {
      if (sp && !plantError(s, sp, r, c)) need({ plankton: plantCost(s, sp), calcium: 0 });
    }));
  }
  return wait;
}
function autoBuy(s) {
  let did = 0;
  // si la plantilla quedó a medias tras autosedimentar, la completa
  if (autoSedOn(s) && s.template) did += applyPlan(s);
  while (did < 200) {
    let best = null;
    for (const o of levelOptions(s)) if (affords(s, o.cost) && (!best || o.cost.plankton < best.cost.plankton)) best = o;
    if (!best) break;
    pay(s, best.cost);
    s.grid.cells[best.r][best.c].lv++;
    did++;
  }
  if (did) s.undo = null;
  return did > 0;
}
function applyPlan(s, override) {
  unlockCheck(s);
  const tpl = s.template;
  if (!tpl) return 0;
  let done = 0;
  for (;;) {
    let best = null;
    for (let r = 0; r < s.grid.rows; r++) for (let c = 0; c < s.grid.cols; c++) {
      const planned = tpl.cells[r] && tpl.cells[r][c];
      const sp = planned && override && override[c] ? override[c] : planned;
      if (!sp || plantError(s, sp, r, c)) continue;
      const cost = plantCost(s, sp);
      if (cost <= s.res.plankton && (!best || cost < best.cost)) best = { r, c, sp, cost };
    }
    if (!best) break;
    pay(s, { plankton: best.cost });
    place(s, best.sp, best.r, best.c);
    done++;
  }
  return done;
}
const templateOf = (s) => ({ cells: s.grid.cells.map((row) => row.map((x) => (x ? x.sp : null))) });

function plantError(s, sp, r, c) {
  if (typeof sp !== 'string' || !Object.hasOwn(SP, sp)) return 'Especie desconocida.';
  if (!inGrid(s, r, c)) return 'Fuera del arrecife.';
  if (s.grid.cells[r][c]) return 'La celda está ocupada.';
  if (SP[sp].family === sea(s).noFamily) return 'No crece en este mar.';
  if (!s.unlocked[sp]) return 'Aún no la has descubierto.';
  if (sp === 'ballena' && countOf(s, sp)) return 'Solo puede haber una.';
  if (sp === 'pulpo' && s.grid.cells.some((row) => row[c] && row[c].sp === 'pulpo')) return 'Ya hay un pulpo en esa columna.';
  return null;
}
const inGrid = (s, r, c) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && c >= 0 && r < s.grid.rows && c < s.grid.cols;
function place(s, sp, r, c) {
  s.grid.cells[r][c] = { sp, lv: 1 };
  s.stats.planted++;
}

// ---------- Capa 1 ----------
const sedUnlocked = (s) => s.sed > 0 || s.stats.sedTotal > 0 || s.era.plankton >= needFor(s) * 0.05;
function sedPreview(s) {
  const out = [];
  const ratio = Math.max(1, s.era.plankton / baseNeed(s));
  const power = D.FOSSIL_POWER * (1 + 0.15 * tree(s, 'memoria')) * (1 + 0.2 * sap(s, 's_estrato')) * (1 + Math.min(1, 0.3 * Math.log10(ratio)));
  for (let c = 0; c < s.grid.cols; c++) {
    const by = s.era.by[c];
    let score = {}, total = 0, best = null;
    for (const sp in by) {
      const v = (s.era.tp ? by[sp][0] / s.era.tp : 0) + (s.era.tc ? (0.5 * by[sp][1]) / s.era.tc : 0);
      if (v > 0) score[sp] = v;
    }
    if (!Object.keys(score).length) for (const row of s.grid.cells) if (row[c]) score[row[c].sp] = (score[row[c].sp] || 0) + row[c].lv;
    for (const sp in score) { total += score[sp]; if (!best || score[sp] > score[best]) best = sp; }
    if (best) out.push({ col: c, sp: best, family: SP[best].family, power, share: score[best] / total });
  }
  return out;
}
function sedGains(s) {
  const f = Math.max(1, s.era.plankton / baseNeed(s));
  const fossils = Math.floor((3 + s.sed) * Math.min(4, Math.pow(f, 0.3)));
  const meters = (-D.DEPTH_START / D.PLAN[islandIdx(s)].n) * Math.min(1.25, Math.pow(f, 0.08));
  return { fossils, meters };
}
function doSediment(s) {
  const g = sedGains(s), pre = sedPreview(s);
  let n = 0;
  const kinds = new Set();
  for (const row of s.grid.cells) for (const x of row) if (x) { n++; kinds.add(x.sp); }
  if (s.t - s.era.start < 300) s.stats.fastSed = 1;
  if (n <= 3) s.stats.fewSed = 1;
  if (n >= 4 && kinds.size === 1) s.stats.monoSed = 1;
  if (tree(s, 'plantilla')) s.template = templateOf(s);
  for (const p of pre) {
    const list = s.strata[p.col];
    list.unshift({ sp: p.sp, family: p.family, power: p.power, base: false });
    const vis = list.filter((f) => !f.base);
    if (vis.length > D.VISIBLE_STRATA) {
      const old = vis[vis.length - 1];
      let base = list.find((f) => f.base);
      if (!base) { base = { sp: old.sp, family: old.family, power: 0, base: true, fams: famZero(), vein: famZero(), mosaic: 0 }; list.push(base); }
      // la veta o el mosaico que formaba el estrato que se compacta queda grabado en la base
      const [a, b] = [vis[vis.length - 3].family, vis[vis.length - 2].family], d = old.family;
      const bonus = 1 + 0.2 * tree(s, 'veta');
      if (a === b && b === d) base.vein[d] += D.VEIN_BONUS * bonus;
      else if (a !== b && b !== d && a !== d) base.mosaic += D.MOSAIC_BONUS * bonus;
      list.splice(list.indexOf(old), 1);
      base.power += old.power;
      base.fams[old.family] += old.power;
      s.stats.compacted = 1;
    }
  }
  if (sea(s).shift) { const used = s.strata.slice(0, s.grid.cols); used.unshift(used.pop()); s.strata.splice(0, used.length, ...used); }
  s.res.fossils = clamp(s.res.fossils + g.fossils);
  s.depth = Math.min(0, s.depth + g.meters);
  if (s.depth > -1e-6) s.depth = 0;
  s.sed++;
  s.stats.sedTotal++;
  s.grid.cells = emptyGrid(s.grid.rows, s.grid.cols);
  s.res.calcium = 0;
  const h = tree(s, 'herencia');
  s.res.plankton = h ? 40 * Math.pow(12, h - 1) : 0;
  newEra(s);
  log(s, s.depth >= 0 ? 'El arrecife roza la superficie. ¡Ya puedes hacer emerger una isla!' : `Sedimentado: +${g.fossils} fósiles. Fondo a ${Math.round(s.depth)} m.`);
  unlockCheck(s);
}

// ---------- Expansión ----------
function expandInfo(s, axis) {
  const g = s.grid, se = sea(s);
  const cur = axis === 'col' ? g.cols : g.rows;
  const max = axis === 'col' ? (se.maxCols || 7) : (se.maxRows || 4);
  if (cur >= max) return null;
  let unlocked = true;
  if (axis === 'col') unlocked = cur < 4 || tree(s, ['columna1', 'columna2', 'columna3'][cur - 4]) > 0;
  else unlocked = cur < 3 || !!se.maxRows || tree(s, 'fila1') > 0;
  const cost = D.EXPAND_COST[axis][cur];
  return { cost, cur, unlocked, can: unlocked && s.res.calcium >= cost };
}

const nodeCost = (n, lv) => Math.ceil(n.cost * Math.pow(n.grow || 1, lv));

// ---------- Hitos ----------
function metric(s, key) {
  switch (key) {
    case 'cols': return s.grid.cols;
    case 'cellsN': return s.grid.cols * s.grid.rows;
    case 'seen': return Object.keys(s.seen).length;
    case 'treeN': return Object.values(s.tree).reduce((a, b) => a + b, 0);
    case 'islands': return s.islands.length;
    case 'depthUp': return s.islands.length ? 100 : s.depth - D.DEPTH_START;
    default: return s.stats[key] || 0;
  }
}
function checkMilestones(s, k) {
  const st = s.stats;
  if (k.avg > st.maxRate) st.maxRate = k.avg;
  if (s.res.calcium > st.maxCal) st.maxCal = s.res.calcium;
  if (k.bestAdj > st.bestAdj) st.bestAdj = k.bestAdj;
  if (k.distinct > st.distinct) st.distinct = k.distinct;
  if (k.count === s.grid.rows * s.grid.cols) st.fullGrid = 1;
  if (k.whale) st.whale = 1;
  let v = 0, m = 0;
  for (const c of k.col) { v += c.veins; m += c.mosaics; }
  if (v > st.veins) st.veins = v;
  if (m > st.mosaics) st.mosaics = m;
  for (const row of s.grid.cells) for (const x of row) if (x && x.lv > st.maxLv) st.maxLv = x.lv;
  for (const [id, name, , key, goal] of D.MILESTONES) {
    if (!s.milestones[id] && metric(s, key) >= goal) { s.milestones[id] = true; log(s, `Hito: ${name} (+1 % de producción).`); }
  }
}

// ---------- Acciones ----------
function tapGain(s, k) {
  const share = D.TAP_SHARE + 0.002 * tree(s, 'toque') + 0.001 * sap(s, 's_toque');
  const flat = (1 + 0.5 * tree(s, 'toque')) * (1 + 0.5 * sap(s, 's_toque'));
  return Math.max(1, (flat + share * k.avg) * buffMult(s, 'toque', 3) * (sea(s).tap ?? 1));
}

// deshacer: guarda las celdas tocadas (antes y después) y el plancton movido
function remember(s, coords, before, plankton) {
  s.undo = { cells: coords.map(([r, c], i) => ({ r, c, was: before[i], now: s.grid.cells[r][c] ? { ...s.grid.cells[r][c] } : null })), plankton };
}
const sameColony = (a, b) => (!a && !b) || (!!a && !!b && a.sp === b.sp && a.lv === b.lv);
const undoValid = (s) => !!s.undo && s.undo.cells.every((q) => inGrid(s, q.r, q.c) && sameColony(s.grid.cells[q.r][q.c], q.now)) && s.res.plankton + s.undo.plankton >= 0;

const ACTIONS = {
  gather(s) {
    const sec = Math.floor(s.t + 1e-7);
    if (s.tap.sec !== sec) s.tap = { sec, n: 0 };
    if (s.tap.n >= 5) return no('Demasiado rápido.');
    const g = tapGain(s, compute(s));
    s.tap.n++;
    s.stats.taps++;
    earn(s, g);
    return { ok: true, gain: g };
  },
  plant(s, a) {
    unlockCheck(s);
    const err = plantError(s, a.sp, a.r, a.c);
    if (err) return no(err);
    const cost = plantCost(s, a.sp);
    if (s.res.plankton < cost) return no('Falta plancton.');
    pay(s, { plankton: cost });
    place(s, a.sp, a.r, a.c);
    remember(s, [[a.r, a.c]], [null], cost);
    return OK;
  },
  level(s, a) {
    if (!inGrid(s, a.r, a.c) || !s.grid.cells[a.r][a.c]) return no('No hay colonia ahí.');
    if (![1, 10, 'max'].includes(a.n)) return no('Cantidad no válida.');
    const x = s.grid.cells[a.r][a.c], base = levelBase(s, x.sp, a.c);
    const n = a.n === 'max' ? maxLevels(base, x.sp, x.lv, s.res) : a.n;
    const cost = levelCost(base, x.sp, x.lv, Math.max(1, n));
    if (n < 1 || !affords(s, cost)) return no(s.res.plankton < cost.plankton ? 'Falta plancton.' : 'Falta calcio.');
    pay(s, cost);
    x.lv += n;
    s.undo = null;
    return OK;
  },
  levelAll(s) {
    if (!tree(s, 'comprar_max')) return no('Desbloquéalo en el árbol.');
    const tpl = s.template;
    s.template = null;
    const did = autoBuy(s);
    s.template = tpl;
    return did ? OK : no('No te alcanza.');
  },
  remove(s, a) {
    if (!inGrid(s, a.r, a.c) || !s.grid.cells[a.r][a.c]) return no('No hay colonia ahí.');
    const x = s.grid.cells[a.r][a.c];
    const refund = 0.5 * (plantCost(s, x.sp, countOf(s, x.sp) - 1) + levelCost(levelBase(s, x.sp, a.c), x.sp, 1, x.lv - 1).plankton);
    s.grid.cells[a.r][a.c] = null;
    s.res.plankton = clamp(s.res.plankton + refund);
    remember(s, [[a.r, a.c]], [{ ...x }], -refund);
    return OK;
  },
  move(s, a) {
    if (!Array.isArray(a.from) || !Array.isArray(a.to) || !inGrid(s, a.from[0], a.from[1]) || !inGrid(s, a.to[0], a.to[1])) return no('Fuera del arrecife.');
    const [r, c] = a.from, [r2, c2] = a.to, g = s.grid.cells;
    if (!g[r][c]) return no('No hay colonia ahí.');
    if (r === r2 && c === c2) return no('Ya está ahí.');
    const x = g[r][c], y = g[r2][c2];
    g[r2][c2] = x; g[r][c] = y;
    for (let j = 0; j < s.grid.cols; j++) {
      if (g.filter((row) => row[j] && row[j].sp === 'pulpo').length > 1) { g[r][c] = x; g[r2][c2] = y; return no('Solo un pulpo por columna.'); }
    }
    remember(s, [[r, c], [r2, c2]], [{ ...x }, y ? { ...y } : null], 0);
    return OK;
  },
  undo(s) {
    if (!undoValid(s)) return no('No hay nada que deshacer.');
    for (const q of s.undo.cells) s.grid.cells[q.r][q.c] = q.was ? { ...q.was } : null;
    s.res.plankton = clamp(s.res.plankton + s.undo.plankton);
    s.undo = null;
    return OK;
  },
  expand(s, a) {
    if (a.axis !== 'col' && a.axis !== 'row') return no('Eje no válido.');
    const e = expandInfo(s, a.axis);
    if (!e) return no('Ya está al máximo.');
    if (!e.unlocked) return no('Desbloquéalo en el árbol.');
    if (!e.can) return no('Falta calcio.');
    s.res.calcium -= e.cost;
    if (a.axis === 'col') { s.grid.cols++; for (const row of s.grid.cells) row.push(null); }
    else { s.grid.rows++; s.grid.cells.push(Array(s.grid.cols).fill(null)); }
    return OK;
  },
  sediment(s) {
    if (s.era.plankton < needFor(s)) return no('Aún no hay suficiente plancton en esta era.');
    if (!hasColony(s)) return no('El arrecife está vacío.');
    doSediment(s);
    return OK;
  },
  emerge(s, a) {
    if (s.depth < 0) return no('El fondo aún no llega a la superficie.');
    const next = typeof a.sea === 'string' && Object.hasOwn(SEA_BY_ID, a.sea) && SEA_BY_ID[a.sea];
    if (!next) return no('Mar desconocido.');
    const done = new Set([...s.islands.map((i) => i.seaId), s.seaId]);
    if (done.size < D.ISLANDS_GOAL && done.has(a.sea)) return no('Ese mar ya tiene su isla.');
    const gain = sapGain(s);
    s.islands.push({ seaId: s.seaId, t: s.t, sed: s.sed });
    s.res.sap = clamp(s.res.sap + gain);
    s.seaId = a.sea;
    s.template = null;
    const pending = s.pending;
    startIsland(s);
    s.pending = pending; // las corrientes guardadas no se pierden al emerger
    log(s, s.islands.length === D.ISLANDS_GOAL ? '¡El archipiélago está completo! Has terminado Sedimento. Queda el modo libre.' : `Nace una isla. +${gain} de savia. Rumbo al ${next.name}.`);
    return OK;
  },
  buyFossil(s, a) {
    const n = Object.hasOwn(TREE_BY_ID, a.id) && TREE_BY_ID[a.id];
    if (!n) return no('Mejora desconocida.');
    const lv = tree(s, n.id);
    if (lv >= n.max) return no('Ya está al máximo.');
    if (n.req && !tree(s, n.req)) return no('Falta la mejora previa.');
    const c = nodeCost(n, lv);
    if (s.res.fossils < c) return no('Faltan fósiles.');
    s.res.fossils -= c;
    s.tree[n.id] = lv + 1;
    if (n.id === 'plantilla' && hasColony(s)) s.template = templateOf(s);
    return OK;
  },
  buySap(s, a) {
    const n = Object.hasOwn(SAP_BY_ID, a.id) && SAP_BY_ID[a.id];
    if (!n) return no('Mejora desconocida.');
    const lv = sap(s, n.id);
    if (lv >= n.max) return no('Ya está al máximo.');
    const c = nodeCost(n, lv);
    if (s.res.sap < c) return no('Falta savia.');
    s.res.sap -= c;
    s.sapTree[n.id] = lv + 1;
    return OK;
  },
  saveTemplate(s) {
    if (!tree(s, 'plantilla')) return no('Desbloquéalo en el árbol.');
    if (!hasColony(s)) return no('El arrecife está vacío.');
    s.template = templateOf(s);
    return OK;
  },
  applyTemplate(s, a) {
    if (!tree(s, 'plantilla')) return no('Desbloquéalo en el árbol.');
    if (!s.template) return no('No hay plantilla guardada.');
    const o = a.override;
    if (o !== undefined && !(o && typeof o === 'object' && Object.values(o).every((v) => typeof v === 'string' && Object.hasOwn(SP, v)))) return no('Cambio no válido.');
    if (!applyPlan(s, o)) return no('No te alcanza o ya está puesta.');
    s.undo = null;
    return OK;
  },
  setting(s, a) {
    if (!Object.hasOwn(s.settings, a.key)) return no('Ajuste desconocido.');
    const cur = s.settings[a.key];
    if (typeof a.value !== typeof cur || (a.key === 'notation' && !['corta', 'cientifica', 'ingenieria'].includes(a.value))) return no('Valor no válido.');
    s.settings[a.key] = a.value;
    return OK;
  },
  current(s, a) {
    if (!s.pending) return no('No hay corriente ahora.');
    if (a.choice !== 0 && a.choice !== 1) return no('Elección no válida.');
    const t = currentChoices(s)[a.choice];
    if (t.id === 'botin') earn(s, compute(s).avg * 90 + 20);
    else {
      s.buffs = s.buffs.filter((b) => b.id !== t.id);
      s.buffs.push({ id: t.id, until: s.t + t.dur * (1 + 0.25 * tree(s, 'corriente')) });
    }
    s.pending--;
    s.stats.currents++;
    return OK;
  },
};

export function act(s, a) {
  if (!a || typeof a !== 'object' || !Object.hasOwn(ACTIONS, a.type)) return no('Acción desconocida.');
  const res = ACTIONS[a.type](s, a);
  if (res.ok) {
    s.lastAct = s.t;
    if (a.type !== 'gather') { unlockCheck(s); checkMilestones(s, compute(s)); }
  }
  return res;
}

function currentChoices(s) {
  const h = hash(s.seed, s.stats.currents);
  const n = D.CURRENT_TYPES.length, i = h % n, j = (i + 1 + ((h >>> 8) % (n - 1))) % n;
  return [D.CURRENT_TYPES[i], D.CURRENT_TYPES[j]];
}
const sapGain = (s) => 3 + 2 * s.islands.length;

// ---------- Vista ----------
function goalFor(s, k) {
  const need = needFor(s);
  if (!k.count) return { text: 'Planta una colonia.', progress: Math.min(1, s.res.plankton / plantCost(s, 'esponja')) };
  if (s.depth >= 0) return { text: 'Haz emerger la isla.', progress: 1 };
  if (s.era.plankton >= need) return { text: 'Sedimenta para fosilizar el arrecife.', progress: 1 };
  const next = s.sed === 0 && SPECIES.find((sp) => !s.unlocked[sp.id] && sp.family !== sea(s).noFamily && D.UNLOCKS[sp.id].era !== undefined);
  if (next) { const u = D.UNLOCKS[next.id].era; return { text: `Descubre una especie: ${fmt(u)} de plancton en esta era.`, progress: Math.min(1, s.era.plankton / u) }; }
  return { text: s.t - s.era.start > settleAt(s) ? `El lecho se asienta: ya solo hacen falta ${fmt(need)} para sedimentar.` : `Reúne ${fmt(need)} de plancton para sedimentar.`, progress: Math.min(1, s.era.plankton / need) };
}

// qué pasaría en cada columna si se replanta la plantilla y se sedimenta
function templateView(s) {
  if (!s.template) return null;
  const cells = s.template.cells.map((r) => r.slice());
  const columns = [];
  for (let c = 0; c < s.grid.cols; c++) {
    const n = {};
    for (const row of cells) if (row[c]) n[row[c]] = (n[row[c]] || 0) + 1;
    const sp = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || null;
    if (!sp) { columns.push({ col: c, sp: null, family: null, effect: null }); continue; }
    const fam = SP[sp].family;
    const [a, b] = s.strata[c].filter((f) => !f.base).map((f) => f.family);
    const effect = a && b ? (a === fam && b === fam ? 'veta' : a !== b && a !== fam && b !== fam ? 'mosaico' : null) : null;
    columns.push({ col: c, sp, family: fam, effect });
  }
  return { cells, columns };
}

function automationView(s, k) {
  const item = (id, name, node, setting, status) => {
    const owned = tree(s, node) > 0, on = owned && (setting ? s.settings[setting] : true);
    return { id, name, unlocked: owned, on, setting, status: !owned ? `Cómprala en el árbol: ${TREE_BY_ID[node].name}.` : !on ? 'Apagada.' : status() };
  };
  return [
    item('levelAll', 'Subir todo', 'comprar_max', null, () => (levelOptions(s).some((o) => affords(s, o.cost)) ? 'Lista para usar.' : 'Parada: no alcanza para ningún nivel.')),
    item('template', 'Plantilla', 'plantilla', null, () => (!s.template ? 'Parada: aún no hay diseño guardado.' : 'Diseño guardado; replántalo cuando quieras.')),
    item('autobuy', 'Autocompra', 'autocompra', 'autobuy', () => {
      if (!hasColony(s)) return 'Parada: no hay colonias que subir.';
      const c = cheapest(s);
      if (c.calcium > s.res.calcium) return `Parada: falta calcio (${fmt(c.calcium - s.res.calcium)}).`;
      if (c.plankton > s.res.plankton) return `Esperando plancton: faltan ${fmt(c.plankton - s.res.plankton)}.`;
      return 'Subiendo niveles cada 10 s.';
    }),
    item('autosed', 'Autosedimentar', 'autosed', 'autosed', () => {
      if (!hasColony(s)) return 'Parada: el arrecife está vacío.';
      const need = needFor(s);
      return s.era.plankton < need ? `Esperando: ${Math.floor((100 * s.era.plankton) / need)} % del plancton de la era.` : 'Sedimentará en unos segundos.';
    }),
  ];
}

const ENDING = { title: 'El archipiélago', text: 'Siete mares, siete islas. Bajo cada una quedan las capas que elegiste. El arrecife ya no necesita que lo mires: has terminado Sedimento. Puedes quedarte en modo libre.' };

export function view(s) {
  unlockCheck(s);
  const k = compute(s, true);
  const { rows, cols, cells } = s.grid;
  const { period } = phaseMults(s);
  const x = s.t % period, high = x < period / 2;
  const left = high ? period / 2 - x : period - x;
  const m = buffMult(s, 'marea', 2), mc = buffMult(s, 'calcio', 3);
  const vcells = [];
  const counts = {};
  for (const row of cells) for (const q of row) if (q) counts[q.sp] = (counts[q.sp] || 0) + 1;
  for (let r = 0; r < rows; r++) {
    vcells[r] = [];
    for (let c = 0; c < cols; c++) {
      const q = cells[r][c];
      if (!q) { vcells[r][c] = null; continue; }
      const e = k.out[r][c], base = levelBase(s, q.sp, c);
      const costNext = levelCost(base, q.sp, q.lv, 1), cost10 = levelCost(base, q.sp, q.lv, 10);
      const maxN = maxLevels(base, q.sp, q.lv, s.res);
      const ph = high ? e.alta : e.baja;
      const plank = SP[q.sp].rate > 0, parts = e.parts;
      const extraM = plank ? m : mc, phaseM = plank ? ph : 1;
      if (phaseM !== 1) parts.push({ label: 'Marea', x: phaseM });
      if (extraM !== 1) parts.push({ label: 'Corriente', x: extraM });
      vcells[r][c] = {
        sp: q.sp, lv: q.lv,
        // mult = producto de parts = producción / producción base de la especie
        rate: e.p * ph * m, calRate: e.cal * mc, phaseMult: ph, parts,
        mult: parts.reduce((a, p) => a * p.x, 1),
        costNext, cost10, maxN, costMax: levelCost(base, q.sp, q.lv, maxN),
        canNext: affords(s, costNext), can10: affords(s, cost10),
      };
    }
  }
  const strata = [], strataBonus = [], veins = [];
  for (let c = 0; c < cols; c++) {
    strata[c] = s.strata[c].map((f) => ({ ...f }));
    const b = k.col[c];
    const o = { all: b.all + b.mosaic, veins: b.veins, mosaics: b.mosaics };
    for (const f in b.fam) o[f] = b.fam[f] + b.veinFam[f];
    strataBonus[c] = o;
    if (b.veins) veins.push({ col: c, type: 'veta', n: b.veins });
    if (b.mosaics) veins.push({ col: c, type: 'mosaico', n: b.mosaics });
  }
  const need = needFor(s), g = sedGains(s);
  const done = new Set(s.islands.map((i) => i.seaId));
  const allDone = done.size + (done.has(s.seaId) ? 0 : 1) >= D.ISLANDS_GOAL;
  const t = s.stats;
  return {
    res: { ...s.res },
    rate: { plankton: (high ? k.pa : k.pb) * m, calcium: k.cal * mc },
    avgRate: { plankton: k.avg, calcium: k.cal },
    // reserve: lo que soltarán las especies de la fase que entra, si hay alguien delante
    tide: { phase: high ? 'alta' : 'baja', level: 0.5 - 0.5 * Math.cos((2 * Math.PI * x) / period), left, period, reserve: high ? k.burstB : k.burstA, present: s.t + left <= s.lastAct + D.PRESENCE },
    tapGain: tapGain(s, k),
    t: s.t,
    depth: s.depth, era: s.sed + 1, seaId: s.seaId, sea: { ...sea(s) },
    islands: s.islands.map((i) => ({ ...i, name: SEA_BY_ID[i.seaId].name })),
    completed: s.islands.length >= D.ISLANDS_GOAL,
    grid: { rows, cols, cells: vcells },
    expand: { col: expandInfo(s, 'col'), row: expandInfo(s, 'row') },
    species: SPECIES.map((sp) => {
      const unlocked = speciesUnlocked(s, sp.id), cost = plantCost(s, sp.id, counts[sp.id] || 0);
      const blocked = sp.id === 'ballena' && counts.ballena;
      return { id: sp.id, name: sp.name, family: sp.family, phase: sp.phase, rule: sp.rule, unlocked, seen: !!s.seen[sp.id], cost, can: unlocked && !blocked && s.res.plankton >= cost, count: counts[sp.id] || 0, hint: sp.hint };
    }),
    strata, strataBonus, veins,
    sediment: { unlocked: sedUnlocked(s), can: s.era.plankton >= need && k.count > 0, progress: Math.min(1, s.era.plankton / need), need, have: s.era.plankton, settling: s.t - s.era.start > settleAt(s), gainFossils: g.fossils, gainMeters: g.meters, preview: sedPreview(s) },
    emerge: { can: s.depth >= 0, gainSap: sapGain(s), seas: D.SEAS.map((q) => ({ id: q.id, name: q.name, rule: q.rule, done: done.has(q.id), current: q.id === s.seaId, can: s.depth >= 0 && (allDone || (!done.has(q.id) && q.id !== s.seaId)) })) },
    fossilTree: D.FOSSIL_TREE.map((n) => {
      const level = tree(s, n.id), cost = nodeCost(n, level), reqOk = !n.req || tree(s, n.req) > 0;
      return { id: n.id, name: n.name, desc: n.desc, cost, level, max: n.max, can: reqOk && level < n.max && s.res.fossils >= cost, visible: reqOk, req: n.req || null };
    }),
    sapTree: D.SAP_TREE.map((n) => {
      const level = sap(s, n.id), cost = nodeCost(n, level);
      return { id: n.id, name: n.name, desc: n.desc, cost, level, max: n.max, can: level < n.max && s.res.sap >= cost, visible: true, req: null };
    }),
    milestones: D.MILESTONES.map(([id, name, desc, key, goal]) => ({ id, name, desc, done: !!s.milestones[id], progress: s.milestones[id] ? 1 : Math.max(0, Math.min(1, metric(s, key) / goal)) })),
    current: s.pending ? { left: 60, pending: s.pending, choices: currentChoices(s).map((c) => ({ name: c.name, desc: c.desc })) } : null,
    buffs: s.buffs.map((b) => ({ id: b.id, name: D.CURRENT_TYPES.find((c) => c.id === b.id).name, left: b.until - s.t })),
    goal: goalFor(s, k),
    unlocks: {
      strata: t.sedTotal > 0 || sedUnlocked(s),
      tree: t.sedTotal > 0,
      milestones: t.planted > 0,
      seas: s.islands.length > 0 || s.depth >= -40,
      automation: tree(s, 'comprar_max') > 0,
      levelAll: tree(s, 'comprar_max') > 0,
      template: tree(s, 'plantilla') > 0,
      autobuy: tree(s, 'autocompra') > 0,
      autosed: tree(s, 'autosed') > 0,
      sap: s.islands.length > 0,
      calcium: !!s.seen.coral,
    },
    canUndo: undoValid(s),
    automation: automationView(s, k),
    ending: s.islands.length >= D.ISLANDS_GOAL ? { ...ENDING, hours: s.islands[D.ISLANDS_GOAL - 1].t / 3600, sediments: t.sedTotal } : null,
    settings: { ...s.settings },
    template: templateView(s),
    offlineCap: offlineCap(s),
    log: s.log.map((l) => ({ ...l })),
  };
}
