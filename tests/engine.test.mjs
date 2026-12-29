import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import * as D from '../src/data.js';
import { serialize, deserialize } from '../src/save.js';
import { makeBot, turn, play, rng } from '../tools/bots.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const close = (a, b, msg, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)), `${msg}: ${a} vs ${b}`);

// partida avanzada: un bot juega `sec` segundos
function played(sec = 4000, name = 'activo', seed = 3) {
  const bot = makeBot(name, seed);
  while (bot.s.t < sec) { turn(bot); play(bot, 4, true); }
  return bot.s;
}
const BASE = played();
const rich = () => { const s = clone(BASE); s.res.plankton = 1e12; s.res.calcium = 1e6; s.res.fossils = 500; return s; };

function finite(x, path = 'state') {
  if (typeof x === 'number') assert.ok(Number.isFinite(x) && x < 1e300, `${path} = ${x}`);
  else if (x && typeof x === 'object') for (const k in x) finite(x[k], `${path}.${k}`);
}
function sane(s) {
  finite(s);
  for (const k in s.res) assert.ok(s.res[k] >= 0, `${k} negativo`);
  finite(E.view(s), 'view');
}

function same(a, b) {
  close(a.res.plankton, b.res.plankton, 'plancton');
  close(a.res.calcium, b.res.calcium, 'calcio');
  close(a.era.plankton, b.era.plankton, 'plancton de era');
  assert.equal(a.pending, b.pending);
  assert.equal(a.stats.sedTotal, b.stats.sedTotal);
  assert.deepEqual(a.grid.cells, b.grid.cells);
}

for (const [label, prep] of [
  ['sin automatización', (s) => s],
  ['con corriente activa y presencia', (s) => { s.pending = 1; E.act(s, { type: 'current', choice: 0 }); return s; }],
  ['con autocompra y autosedimentar', (s) => { Object.assign(s.tree, { comprar_max: 1, plantilla: 1, autocompra: 1, autosed: 1 }); s.settings.autosed = true; E.act(s, { type: 'saveTemplate' }); return s; }],
]) {
  test(`un salto grande = muchos pequeños (${label})`, () => {
    const a = prep(clone(BASE)), b = clone(a);
    E.tick(a, 3600);
    for (let i = 0; i < 14400; i++) E.tick(b, 0.25);
    same(a, b);
    sane(a);
  });
  test(`sin conexión = abierto sin tocar (${label})`, () => {
    const a = prep(clone(BASE)), b = clone(a);
    a.lastAct = b.lastAct = -1e9;
    const r = E.offline(a, 8 * 3600);
    for (let i = 0; i < 8 * 3600; i += 5) E.tick(b, 5);
    assert.equal(r.counted, 8 * 3600);
    b.stats.longAway = 1;
    same(a, b);
    assert.ok(Array.isArray(r.events));
    sane(a);
  });
}

test('sin conexión tiene tope de 12 h', () => {
  const s = clone(BASE);
  s.tree.sueno = 0;
  assert.equal(E.offline(s, 100 * 3600).counted, 12 * 3600);
});

test('la marea suelta reserva solo si hay alguien delante', () => {
  const a = clone(BASE), b = clone(BASE);
  a.lastAct = a.t; b.lastAct = -1e9;
  E.tick(a, 30); E.tick(b, 30);
  assert.ok(a.era.plankton > b.era.plankton);
});

test('guardar y cargar devuelve lo mismo', () => {
  const s = clone(BASE);
  const t = deserialize(serialize(s));
  assert.deepEqual(t, s);
  E.tick(s, 500); E.tick(t, 500);
  assert.deepEqual(t, s);
});

test('un guardado corrupto devuelve null', () => {
  const good = serialize(BASE);
  const bad = ['', 'x', '{', 'null', '[]', '{"v":99}', good.slice(0, good.length / 2)];
  for (const f of [(s) => (s.res.plankton = -1), (s) => (s.res.plankton = null), (s) => (s.grid.cells[0][0] = { sp: 'constructor', lv: 1 }), (s) => (s.grid.cols = 9), (s) => delete s.strata, (s) => (s.seaId = 'toString'), (s) => (s.tree.nada = 1)]) {
    const s = clone(BASE);
    f(s);
    bad.push(JSON.stringify(s));
  }
  for (const t of bad) assert.equal(deserialize(t), null, t.slice(0, 60));
});

test('migra un guardado de la versión 1', () => {
  const s = clone(BASE);
  s.v = 1;
  for (const k of ['pending', 'buffs', 'tap', 'lastAct', 'undo', 'unlocked', 'era']) delete s[k];
  s.eraPlankton = 1234;
  const t = deserialize(JSON.stringify(s));
  assert.ok(t);
  assert.equal(t.v, D.VERSION);
  assert.equal(t.era.plankton, 1234);
  E.tick(t, 100);
  sane(t);
});

test('las acciones inválidas no cambian el estado', () => {
  const s = rich();
  s.pending = 0;
  s.undo = null;
  const bad = [null, 5, {}, { type: 'constructor' }, { type: 'nada' },
    { type: 'plant', sp: 'x', r: 0, c: 0 }, { type: 'plant', sp: 'constructor', r: 0, c: 0 }, { type: 'plant', sp: 'alga', r: -1, c: 0 }, { type: 'plant', sp: 'alga', r: 0.5, c: 0 }, { type: 'plant', sp: 'alga', r: 0, c: 99 },
    { type: 'level', r: 9, c: 0, n: 1 }, { type: 'level', r: 0, c: 0, n: 3 }, { type: 'level', r: 0, c: 0, n: -1 },
    { type: 'remove', r: 0, c: 50 }, { type: 'move', from: [0, 0], to: [9, 9] }, { type: 'move' }, { type: 'move', from: [0, 0], to: [0, 0] },
    { type: 'expand', axis: 'z' }, { type: 'sediment' }, { type: 'emerge', sea: 'vivas' }, { type: 'buyFossil', id: 'x' }, { type: 'buyFossil', id: 'constructor' }, { type: 'buySap', id: 'x' }, { type: 'buySap', id: 's_savia' },
    { type: 'setting', key: 'x', value: 1 }, { type: 'setting', key: 'autobuy', value: 'no' }, { type: 'setting', key: 'notation', value: 'z' },
    { type: 'current', choice: 0 }, { type: 'undo' }, { type: 'applyTemplate', override: { 0: 'x' } }];
  s.era.plankton = 0;
  const before = JSON.stringify(s);
  for (const a of bad) {
    const r = E.act(s, a);
    assert.equal(r.ok, false, JSON.stringify(a));
    assert.equal(typeof r.reason, 'string');
    assert.equal(JSON.stringify(s), before, JSON.stringify(a));
  }
});

test('tocar: máximo 5 por segundo', () => {
  const s = E.newGame(1);
  let ok = 0;
  for (let i = 0; i < 20; i++) ok += E.act(s, { type: 'gather' }).ok ? 1 : 0;
  assert.equal(ok, 5);
});

test('deshacer plantar, mover y arrancar', () => {
  const s = rich();
  s.grid.cells[0][0] = null;
  for (const a of [{ type: 'plant', sp: 'alga', r: 0, c: 0 }, { type: 'move', from: [0, 1], to: [1, 1] }, { type: 'remove', r: 0, c: 1 }]) {
    const cells = clone(s.grid.cells), p = s.res.plankton;
    assert.ok(E.act(s, a).ok, a.type);
    assert.equal(E.view(s).canUndo, true);
    assert.ok(E.act(s, { type: 'undo' }).ok);
    assert.deepEqual(s.grid.cells, cells);
    close(s.res.plankton, p, 'plancton', 1e-9);
    assert.equal(E.view(s).canUndo, false);
  }
});

test('sin plancton y arrecife vacío siempre se sale', () => {
  for (const sea of D.SEAS) {
    const s = E.newGame(1);
    s.seaId = sea.id;
    for (let i = 0; i < 40; i++) { for (let j = 0; j < 5; j++) E.act(s, { type: 'gather' }); E.tick(s, 1); }
    assert.ok(E.act(s, { type: 'plant', sp: 'esponja', r: 0, c: 0 }).ok, sea.id);
  }
});

test('desde estados aleatorios válidos siempre se puede progresar', () => {
  const rand = rng(5);
  const int = (n) => Math.floor(rand() * n);
  for (let k = 0; k < 300; k++) {
    const s = E.newGame(k);
    s.seaId = D.SEAS[int(D.SEAS.length)].id;
    s.sed = int(12);
    s.depth = -int(201);
    s.res.plankton = rand() < 0.5 ? 0 : Math.floor(10 ** (rand() * 8));
    for (const row of s.grid.cells) for (let c = 0; c < row.length; c++) if (rand() < 0.7) row[c] = { sp: D.SPECIES[int(12)].id, lv: 1 + int(60) };
    if (rand() < 0.3) s.grid.cells = s.grid.cells.map((r) => r.map(() => ({ sp: 'coral', lv: 1 })));
    const before = s.era.plankton;
    assert.ok(deserialize(serialize(s)), 'estado válido');
    for (let i = 0; i < 5; i++) { E.act(s, { type: 'gather' }); E.tick(s, 1); }
    assert.ok(s.era.plankton > before, `estado ${k} no avanza`);
    sane(s);
  }
});

test('compactar estratos nunca resta', () => {
  const s = rich();
  s.seaId = 'somero';
  s.strata = Array.from({ length: 7 }, () => []);
  const rand = rng(8);
  let prev = null;
  for (let n = 0; n < 25; n++) {
    s.res.plankton = 1e12;
    for (let c = 0; c < s.grid.cols; c++) {
      s.grid.cells.forEach((row) => (row[c] = null));
      assert.ok(E.act(s, { type: 'plant', sp: ['esponja', 'alga', 'coral'][Math.floor(rand() * 3)], r: 0, c }).ok);
    }
    E.tick(s, 1);
    s.era.plankton = 1e30;
    assert.ok(E.act(s, { type: 'sediment' }).ok);
    const b = E.view(s).strataBonus;
    // a partir de la compactación, ninguna bonificación total baja
    const total = b.map((x) => x.all + x.filtrador + x.foto + x.constructor);
    if (n > 8) total.forEach((t, c) => assert.ok(t >= prev[c] - 0.5, `col ${c}: ${prev[c]} -> ${t}`));
    prev = total;
    sane(s);
  }
  assert.ok(s.strata[0].some((f) => f.base));
  assert.ok(deserialize(serialize(s)));
});

test('el producto del desglose coincide con mult y con la producción', () => {
  const s = clone(BASE);
  s.pending = 1;
  E.act(s, { type: 'current', choice: 0 });
  for (const row of E.view(s).grid.cells) for (const x of row) {
    if (!x) continue;
    const prod = x.parts.reduce((a, p) => a * p.x, 1);
    close(prod, x.mult, 'mult', 1e-6);
    const sp = D.SPECIES_BY_ID[x.sp];
    close(sp.rate ? x.rate : x.calRate, (sp.rate || sp.cal) * prod, `rate de ${x.sp}`, 1e-6);
  }
});

test('emerger reinicia y conserva savia, islas e hitos; el 7.º cierra la partida', () => {
  const s = clone(BASE);
  const seas = D.SEAS.map((x) => x.id);
  for (let i = 0; i < 7; i++) {
    s.depth = 0;
    const next = seas[i + 1] || 'somero';
    assert.ok(E.act(s, { type: 'emerge', sea: next }).ok, next);
    assert.equal(s.depth, D.DEPTH_START);
    sane(s);
  }
  const v = E.view(s);
  assert.equal(v.completed, true);
  assert.ok(v.ending.text);
  assert.ok(v.res.sap > 0);
});

test('la vista explica cada automatización', () => {
  for (const s of [E.newGame(1), rich()]) for (const a of E.view(s).automation) assert.ok(a.id && a.name && a.status.length > 3);
});
