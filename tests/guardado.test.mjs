// Regresiones del bucle 1 en motor y guardado. ROOT=carpeta para probar otra copia.
import test from 'node:test';
import assert from 'node:assert/strict';

const root = process.env.ROOT || new URL('..', import.meta.url).pathname;
const E = await import(root + '/src/engine.js');
const D = await import(root + '/src/data.js');
const { serialize, deserialize } = await import(root + '/src/save.js');

// partida de media campaña, generada igual que en las pruebas adversarias
function make(g) {
  let R = (g * 31 + 5) >>> 0 || 1;
  const rnd = () => { R ^= R << 13; R >>>= 0; R ^= R >>> 17; R ^= R << 5; R >>>= 0; return R / 2 ** 32; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const s = E.newGame(g);
  const step = () => {
    for (let r = 0; r < s.grid.rows; r++) for (let c = 0; c < s.grid.cols; c++) {
      if (!s.grid.cells[r][c]) { const o = E.view(s).species.filter((x) => x.can); if (o.length) E.act(s, { type: 'plant', sp: pick(o).id, r, c }); }
      else E.act(s, { type: 'level', r, c, n: pick([1, 10, 'max']) });
    }
    E.act(s, { type: 'expand', axis: pick(['col', 'row']) });
    for (const n of E.view(s).fossilTree) if (n.can) E.act(s, { type: 'buyFossil', id: n.id });
  };
  const islands = Math.floor(rnd() * 9);
  for (let i = 0; i < islands; i++) {
    s.depth = 0;
    if (!E.act(s, { type: 'emerge', sea: pick(D.SEAS.map((x) => x.id)) }).ok) continue;
    for (const n of D.SAP_TREE) { s.res.sap += 50; if (rnd() < 0.5) E.act(s, { type: 'buySap', id: n.id }); }
  }
  const eras = Math.floor(rnd() * 14);
  for (let e = 0; e < eras; e++) {
    for (let i = 0; i < 4; i++) { s.res.plankton += 10 ** (rnd() * 9); s.res.calcium += 10 ** (rnd() * 5); s.res.fossils += 30; step(); E.tick(s, rnd() * 300); }
    s.era.plankton += E.needFor(s); E.act(s, { type: 'sediment' });
  }
  for (let i = 0; i < 3; i++) { s.res.plankton += 10 ** (rnd() * 8); s.res.calcium += 10 ** (rnd() * 4); step(); E.tick(s, rnd() * 100); }
  Object.assign(s.tree, { comprar_max: 1, plantilla: 1, autocompra: 1, autosed: 1 });
  s.settings.autobuy = true; s.settings.autosed = rnd() < 0.5;
  E.act(s, { type: 'saveTemplate' });
  s.lastAct = -1e9;
  return s;
}
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 0.01 * Math.max(1, a, b), `${msg}: ${a} frente a ${b}`);

test('sin conexión con Autocompra = partida abierta sin tocar (< 1 %)', () => {
  for (const g of [1, 4, 10, 14, 16, 17]) {
    const a = make(g), b = deserialize(serialize(a));
    E.offline(a, 8 * 3600);
    for (let t = 0; t < 8 * 3600; t += 10) E.tick(b, 10);
    near(a.res.plankton, b.res.plankton, `plancton ${g}`);
    near(a.res.calcium, b.res.calcium, `calcio ${g}`);
    near(E.view(a).avgRate.plankton, E.view(b).avgRate.plankton, `producción ${g}`);
    assert.equal(a.stats.sedTotal, b.stats.sedTotal);
  }
});

const planted = () => { const s = E.newGame(2); s.res.plankton = 1e4; E.act(s, { type: 'plant', sp: 'esponja', r: 0, c: 0 }); return s; };

test('las corrientes guardadas sobreviven a emerger', () => {
  const s = planted(); s.depth = 0; s.pending = 3;
  assert.ok(E.act(s, { type: 'emerge', sea: D.SEAS[1].id }).ok);
  assert.equal(s.pending, 3);
});
test('sedimentar no anula la ventaja de corriente activa', () => {
  const s = planted(); s.buffs = [{ id: 'marea', until: s.t + 100 }]; s.era.plankton = E.needFor(s);
  assert.ok(E.act(s, { type: 'sediment' }).ok);
  assert.equal(s.buffs.length, 1);
});
test('una plantilla que falla no borra el Deshacer', () => {
  const s = planted(); s.tree.plantilla = 1; E.act(s, { type: 'saveTemplate' });
  assert.equal(E.act(s, { type: 'applyTemplate' }).ok, false);
  assert.ok(E.act(s, { type: 'undo' }).ok);
});
test('los identificadores que no son texto se rechazan', () => {
  const s = planted();
  assert.equal(E.act(s, { type: 'plant', sp: ['esponja'], r: 1, c: 1 }).ok, false);
  s.depth = 0;
  assert.equal(E.act(s, { type: 'emerge', sea: [D.SEAS[1].id] }).ok, false);
  assert.ok(deserialize(serialize(s)));
});
test('importar: lo que falta se completa y lo mal formado se rechaza', () => {
  const s = planted();
  const edit = (f) => { const o = JSON.parse(serialize(s)); f(o); return deserialize(JSON.stringify(o)); };
  const empty = edit((o) => { o.stats = {}; o.settings = {}; });
  assert.ok(empty);
  E.tick(empty, 60); E.act(empty, { type: 'gather' });
  assert.ok(Number.isFinite(empty.stats.taps));
  assert.ok(deserialize(serialize(empty)), 'vuelve a cargar');
  for (const f of [(o) => { o.settings.notation = 'x'; }, (o) => { o.settings.sound = 'sí'; }, (o) => { o.seaId = ['somero']; }, (o) => { o.islands = [{ seaId: 'somero' }]; }, (o) => { o.tap = {}; }, (o) => { o.log = [{ text: 'a' }]; }]) assert.equal(edit(f), null, String(f));
});
test('las partidas existentes (v2 y v1) siguen cargando', () => {
  for (const g of [1, 7, 14]) assert.ok(deserialize(serialize(make(g))));
  const o = JSON.parse(serialize(planted()));
  o.v = 1; for (const k of ['pending', 'buffs', 'tap', 'lastAct', 'undo', 'unlocked']) delete o[k];
  o.eraPlankton = 5; delete o.era;
  assert.equal(deserialize(JSON.stringify(o))?.v, 2);
});
