// v4.0: una pantalla, una moneda. Contrato de tarjetas y partidas de las versiones 0.5 y 0.6.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import * as T from '../src/meta/tarjetas.js';
import { repara } from '../src/meta/repara.js';
import { statsBase } from '../src/motor/viaje.js';
import { juega } from '../tools/bot.mjs';

const carga = (v, n) => repara(JSON.parse(readFileSync(new URL(`./datos/v${v}-${n}.json`, import.meta.url))), { 1: (p) => ({ ...p, v: 2 }) });
const MENOS = ['golpe', 'golpeRoca', 'mutaMeta', 'gastoMult'];

test('tarjetas: el contrato, nueve en el Huerto y un adelanto de las Grutas', () => {
  const p = P.nuevoPerfil(), l = T.tarjetas(p);
  assert.equal(l.filter((x) => x.mundo === 'huerto').length, 9);
  assert.equal(l.filter((x) => x.mundo === 'cristal' && x.estado === 'cerrada' && x.cierre === 'Grutas').length, 3);
  for (const x of l) for (const k of ['id', 'nombre', 'antes', 'despues', 'precio', 'nivel', 'max', 'estado', 'mundo', 'dibujo']) assert.ok(x[k] !== undefined, x.id + ' ' + k);
  assert.equal(new Set(T.TARJETAS.map((t) => t.dibujo)).size, T.TARJETAS.length);
  for (const t of T.TARJETAS) for (let n = 0; n < t.max; n++) {
    assert.notEqual(t.ver(n), t.ver(n + 1), t.id + ' nivel ' + n);
    assert.ok(!/\+0 ?%/.test(t.ver(n)), t.id);
  }
});

test('desde el viaje 2 se abren como mucho dos tarjetas de golpe', () => {
  const p = P.nuevoPerfil();
  p.mundos.huerto = { record: 0, corazon: true, viajes: 0 };
  let antes = new Set(T.tarjetas(p).filter((x) => x.estado !== 'cerrada').map((x) => x.id));
  for (let i = 1; i <= 30; i++) {
    p.viajes = i; if (i > 8) p.mundos.cristal = { record: 0, viajes: i - 9 };
    const hoy = T.tarjetas(p).filter((x) => x.estado !== 'cerrada').map((x) => x.id);
    if (i > 1) assert.ok(hoy.filter((id) => !antes.has(id)).length <= 2, 'viaje ' + i);
    antes = new Set(hoy);
  }
});

test('comprar cobra gemas, sube la tarjeta y los aliados se apuntan solos', () => {
  const p = P.nuevoPerfil(); p.viajes = 3; p.gemas = 1e6;
  assert.ok(T.comprar(p, 'miga').ok);
  assert.equal(p.aliados.miga.nivel, 1);
  assert.deepEqual(p.equipo, ['miga']);
  assert.ok(p.gemas < 1e6);
  assert.equal(T.comprar(p, 'conchi').ok, false);
});

test('una sola moneda, dos mutaciones como mucho y desde el cuarto viaje', () => {
  const p = P.nuevoPerfil(); p.semilla = 3;
  for (let i = 1; i <= 25; i++) {
    const cfg = P.configViaje(p, datos, { semilla: i });
    if (p.viajes < 3) assert.equal(cfg.mutaciones.length, 0);
    const r = juega(cfg, 'bueno');
    assert.ok(r.cuenta.mutaciones - r.cuenta.evoluciones <= 2, 'viaje ' + i);
    assert.equal(r.mineral, 0);
    P.aplicaViaje(p, datos, r);
    assert.deepEqual(p.minerales, {});
    assert.equal(p.fichas + p.chatarra, 0);
    for (let c; (c = T.tarjetas(p).find((x) => x.estado === 'comprable'));) T.comprar(p, c.id);
  }
});

test('la meta que este viaje ya cumplió se cobra en el mismo resultado', () => {
  const p = P.nuevoPerfil(); p.semilla = 9;
  for (let i = 1; i <= 15; i++) {
    const r = juega(P.configViaje(p, datos, { semilla: 40 + i }), 'bueno');
    P.aplicaViaje(p, datos, r);
    const x = T.metaActual(p);
    if (x && x.m.mundo === r.mundo) assert.equal(T.yaCumplida(x, r.cuenta, r.prof - 0), false, x.s.texto);
  }
});

for (const v of ['05', '06']) for (const n of [0, 5, 20, 40]) {
  test(`partida ${v} con ${n} viajes: nadie pierde poder ni valor`, () => {
    const p = carga(v, n), viejo = structuredClone(p);
    const antes = statsBase();
    for (const q of datos.ARBOL) if (viejo.arbol[q.id]) q.mods(antes, viejo.arbol[q.id]);
    const aviso = T.migrar(p);
    assert.equal(T.migrar(p), null, 'una sola vez');
    if (!n) assert.equal(aviso, null); else assert.ok(aviso.aviso && aviso.gemas >= 0);
    const ahora = P.statsDe(p, datos);
    for (const k in antes) if (typeof antes[k] === 'number') assert.ok(MENOS.includes(k) ? ahora[k] <= antes[k] + 1e-9 : ahora[k] >= antes[k] - 1e-9, `${k}: ${antes[k]} -> ${ahora[k]}`);
    assert.ok(p.gemas >= viejo.gemas);
    const tres = T.tarjetas(p, datos).filter((c) => c.estado === 'cara' || c.estado === 'comprable').map((c) => c.precio).sort((a, b) => a - b).slice(0, 3);
    assert.ok(p.gemas - viejo.gemas <= tres.reduce((x, y) => x + y, 0), 'el cambio de moneda da como mucho para tres tarjetas');
    assert.equal(p.gemas - viejo.gemas, aviso?.gemas || 0, 'el aviso dice la cifra real');
    assert.deepEqual(p.arbol, viejo.arbol);
    for (const id in viejo.piezas) assert.ok(p.piezas[id], id);
    for (const id in viejo.aliados) assert.ok(p.aliados[id].nivel >= viejo.aliados[id].nivel, id);
    const r = juega(P.configViaje(p, datos, { semilla: 5 }), 'bueno');
    assert.ok(!r.colgado);
    P.aplicaViaje(p, datos, r);
    // lo migrado sobrevive a guardar y volver a cargar
    const otra = repara(JSON.parse(JSON.stringify(p)), { 1: (q) => ({ ...q, v: 2 }) });
    assert.deepEqual(otra.cartas, p.cartas);
    assert.equal(T.migrar(otra), null);
  });
}

test('la meta que se enseña nunca está ya cumplida ni por debajo del récord', () => {
  const casos = [['nuevo', P.nuevoPerfil()]];
  for (const v of ['05', '06']) for (const n of [0, 5, 20, 40]) {
    const p = carga(v, n); T.migrar(p); casos.push([`${v}-${n}`, p]);
  }
  for (const [nombre, p] of casos) {
    const m = T.meta(p);
    assert.ok(m.hay < m.de, `${nombre}: ${m.texto} ${m.hay}/${m.de}`);
    const x = T.metaActual(p);
    if (x.s.cuenta === 'prof' && !x.s.total && !x.s.si && !x.s.como) assert.ok(x.s.meta > (p.mundos[x.m.mundo]?.record || 0), `${nombre}: ${m.texto}`);
  }
});

test('tras el primer viaje siempre alcanza para una tarjeta, aunque no hayas jugado', () => {
  for (const t of ['nada', 'torpe', 'bueno']) {
    const p = P.nuevoPerfil(); P.aplicaViaje(p, datos, juega(P.configViaje(p, datos, { semilla: 2 }), t));
    assert.ok(T.tarjetas(p).some((c) => c.estado === 'comprable'), t);
  }
});

// Una meta está a tiro si la puedes lograr en uno a tres viajes con lo que ya has bajado.
function aTiro(p, x, nombre) {
  const record = p.mundos[x.m.mundo]?.record || 0, hondo = datos.MUNDOS.find((m) => m.id === x.m.mundo).profundo;
  if (x.s.cuenta === 'guardian' || x.s.cuenta === 'corazon') assert.ok(record >= hondo * 0.85, `${nombre}: ${x.s.texto} con récord ${record}`);
  if (x.s.cuenta === 'prof') assert.ok(x.s.meta <= record * 1.4 + 60, `${nombre}: ${x.s.texto} con récord ${record}`);
}
test('las metas están a tiro: en una partida nueva de 25 viajes y en las migradas', () => {
  const nueva = P.nuevoPerfil(); nueva.semilla = 3;
  for (let i = 1; i <= 25; i++) {
    aTiro(nueva, T.metaActual(nueva), 'viaje ' + i);
    P.aplicaViaje(nueva, datos, juega(P.configViaje(nueva, datos, { semilla: 100 + i }), 'bueno'));
  }
  for (const v of ['05', '06']) for (const n of [0, 5, 20, 40]) { const p = carga(v, n); T.migrar(p); aTiro(p, T.metaActual(p), `${v}-${n}`); }
});

test('ninguna meta usa palabras que haya que haber visto antes, ni pasa de seis', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  for (const l of Object.values(METAS)) for (const [, , texto] of l) {
    assert.ok(!/boca|veta|esquirla|evoluci|muta|resona|geoda sellada|hallazgo|habilidad|estrato/i.test(texto.replace('La Geoda', '')), texto);
    assert.ok(texto.split(' ').length <= 6, texto);
  }
});
