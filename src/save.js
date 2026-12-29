// Guardado: versión, migración y validación. deserialize devuelve null si el texto no sirve.
import { VERSION, SPECIES_BY_ID, SEA_BY_ID, TREE_BY_ID, SAP_BY_ID, MAX_NUM } from './data.js';
import { newGame } from './engine.js';

export function serialize(state) {
  return JSON.stringify(state);
}

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const num = (x, min = 0, max = MAX_NUM) => typeof x === 'number' && x >= min && x <= max;
const int = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const has = (o, k) => Object.hasOwn(o, k);
const species = (id) => typeof id === 'string' && has(SPECIES_BY_ID, id);
const sea = (id) => typeof id === 'string' && has(SEA_BY_ID, id);
const colony = (x) => x === null || (isObj(x) && species(x.sp) && int(x.lv, 1, 4000));

const MIGRATIONS = {
  // v1: sin corrientes, deshacer ni registro de producción por era
  1: (s) => {
    const fresh = newGame(1);
    for (const k of ['pending', 'buffs', 'tap', 'lastAct', 'undo', 'unlocked']) if (s[k] === undefined) s[k] = fresh[k];
    s.settings = { ...fresh.settings, ...(s.settings || {}) };
    s.stats = { ...fresh.stats, ...(s.stats || {}) };
    if (typeof s.eraPlankton === 'number') { s.era = { plankton: s.eraPlankton, start: s.t }; delete s.eraPlankton; }
    s.era = { ...fresh.era, start: s.t, ...(s.era || {}) };
    s.v = 2;
    return s;
  },
};

function valid(s) {
  if (!isObj(s) || !num(s.t) || !num(s.seed, 0, 2 ** 32)) return false;
  if (!isObj(s.res) || !['plankton', 'calcium', 'fossils', 'sap'].every((k) => num(s.res[k]))) return false;
  const g = s.grid;
  if (!isObj(g) || !int(g.rows, 1, 6) || !int(g.cols, 1, 7) || !Array.isArray(g.cells) || g.cells.length !== g.rows) return false;
  if (!g.cells.every((row) => Array.isArray(row) && row.length === g.cols && row.every(colony))) return false;
  if (!sea(s.seaId) || !Array.isArray(s.islands) || !s.islands.every((i) => isObj(i) && sea(i.seaId) && num(i.t) && num(i.sed))) return false;
  if (!num(s.depth, -200, 0) || !int(s.sed, 0, 100000)) return false;
  const e = s.era;
  if (!isObj(e) || !num(e.plankton) || !num(e.start) || !num(e.tp) || !num(e.tc)) return false;
  if (!Array.isArray(e.by) || e.by.length !== 7 || !e.by.every((c) => isObj(c) && Object.entries(c).every(([k, v]) => species(k) && Array.isArray(v) && num(v[0]) && num(v[1])))) return false;
  if (!Array.isArray(s.strata) || s.strata.length !== 7) return false;
  if (!s.strata.every((l) => Array.isArray(l) && l.every((f) => isObj(f) && species(f.sp) && SPECIES_BY_ID[f.sp].family === f.family && num(f.power, 0, 1e6) && (!f.base || (isObj(f.fams) && isObj(f.vein) && num(f.mosaic) && Object.values(f.fams).every((v) => num(v)) && Object.values(f.vein).every((v) => num(v))))))) return false;
  if (![s.tree, s.sapTree, s.milestones, s.stats, s.settings, s.seen, s.unlocked, s.tap].every(isObj)) return false;
  if (!Object.entries(s.tree).every(([k, v]) => has(TREE_BY_ID, k) && int(v, 0, TREE_BY_ID[k].max))) return false;
  if (!Object.entries(s.sapTree).every(([k, v]) => has(SAP_BY_ID, k) && int(v, 0, SAP_BY_ID[k].max))) return false;
  if (!Object.values(s.stats).every((v) => num(v))) return false;
  const fresh = newGame(1);
  if (!Object.entries(fresh.settings).every(([k, v]) => typeof s.settings[k] === typeof v) || !['corta', 'cientifica', 'ingenieria'].includes(s.settings.notation)) return false;
  if (!num(s.tap.sec, -1) || !num(s.tap.n)) return false;
  if (!int(s.pending, 0, 3) || !num(s.lastAct, -1e12) || !Array.isArray(s.buffs) || !s.buffs.every((b) => isObj(b) && ['marea', 'calcio', 'toque'].includes(b.id) && num(b.until))) return false;
  if (!Array.isArray(s.log) || !s.log.every((l) => isObj(l) && num(l.t) && typeof l.text === 'string')) return false;
  if (s.template !== null && !(isObj(s.template) && Array.isArray(s.template.cells) && s.template.cells.every((r) => Array.isArray(r) && r.every((x) => x === null || species(x))))) return false;
  if (s.undo !== null && !(isObj(s.undo) && num(s.undo.plankton, -MAX_NUM) && Array.isArray(s.undo.cells) && s.undo.cells.every((q) => isObj(q) && int(q.r, 0, 5) && int(q.c, 0, 6) && colony(q.was) && colony(q.now)))) return false;
  return true;
}

export function deserialize(text) {
  try {
    let s = JSON.parse(text);
    if (!isObj(s) || !int(s.v, 1, VERSION)) return null;
    while (s.v < VERSION) s = MIGRATIONS[s.v](s);
    // una estadística o un ajuste que falten se completan: sin ellos las cuentas darían NaN
    const fresh = newGame(1);
    for (const k of ['stats', 'settings']) if (isObj(s[k])) s[k] = { ...fresh[k], ...s[k] };
    return valid(s) ? s : null;
  } catch {
    return null;
  }
}
