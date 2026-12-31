import { fmt } from '../src/meta/numeros.js';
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

test('tarjetas: el contrato, nueve en el Huerto y nada de otros mundos hasta llegar', () => {
  const p = P.nuevoPerfil(), l = T.tarjetas(p);
  assert.equal(l.filter((x) => x.mundo === 'huerto').length, 9);
  assert.equal(l.length, 9);
  const q = { ...p, huecos: [], cartas: { boca: 8 }, viajes: 20, mundos: { cristal: { record: 0, viajes: 1 } } };
  assert.ok(T.tarjetas(q).some((x) => x.mundo === 'cristal'), 'al llegar a las Grutas, lo nuevo entra en los huecos que se llenaron');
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

test('una sola moneda y ninguna mutación', () => {
  const p = P.nuevoPerfil(); p.semilla = 3;
  for (let i = 1; i <= 25; i++) {
    const cfg = P.configViaje(p, datos, { semilla: i });
    assert.equal(cfg.mutaciones.length, 0);
    const r = juega(cfg, 'bueno');
    assert.equal(r.mineral, undefined, 'viaje ' + i);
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
    const tenia = Math.round(viejo.gemas / 10);                  // v4.1: la misma fortuna contada de diez en diez
    assert.ok(p.gemas >= tenia);
    const tres = T.tarjetas(p, datos).filter((c) => c.estado === 'cara' || c.estado === 'comprable').map((c) => c.precio).sort((a, b) => a - b).slice(0, 3);
    assert.ok(p.gemas - tenia <= tres.reduce((x, y) => x + y, 0), 'el cambio de moneda da como mucho para tres tarjetas');
    assert.equal(p.gemas - tenia, aviso?.gemas || 0, 'el aviso dice la cifra real');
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
    if ((p.viajes || 0) < 5) { assert.equal(m, null, nombre + ': la meta llega en el sexto viaje'); continue; }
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
    if (i < 6) assert.equal(T.metaActual(nueva), null); else aTiro(nueva, T.metaActual(nueva), 'viaje ' + i);
    P.aplicaViaje(nueva, datos, juega(P.configViaje(nueva, datos, { semilla: 100 + i }), 'bueno'));
  }
  for (const v of ['05', '06']) for (const n of [0, 5, 20, 40]) { const p = carga(v, n); T.migrar(p); if (p.viajes >= 5) aTiro(p, T.metaActual(p), `${v}-${n}`); else assert.equal(T.metaActual(p), null); }
});

test('ninguna meta usa palabras que haya que haber visto antes, ni pasa de seis', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  for (const l of Object.values(METAS)) for (const [, , texto] of l) {
    assert.ok(!/boca|veta|esquirla|evoluci|muta|resona|geoda sellada|hallazgo|habilidad|estrato/i.test(texto.replace('La Geoda', '')), texto);
    assert.ok(texto.split(' ').length <= 6, texto);
  }
});

test('v4.1: cifras, resultado y puertas', () => {
  const p = P.nuevoPerfil(); p.semilla = 11;
  for (let i = 1; i <= 12; i++) {
    const cfg = P.configViaje(p, datos, { semilla: 200 + i });
    assert.equal(cfg.mutaciones.length, 0);
    assert.equal(cfg.sinCofres, i < 4);
    assert.equal(T.meta(p) === null, i < 6, 'meta desde el viaje 6');
    const antes = p.gemas, inf = P.aplicaViaje(p, datos, juega(cfg, i % 3 ? 'bueno' : 'torpe'));
    assert.equal(inf.gemas, p.gemas - antes);
    assert.equal(inf.partes.reduce((s, x) => s + x.gemas, 0), inf.gemas, 'las partes suman el total');
    if (i < 4) assert.equal(Object.keys(p.piezas).length, 0);
    const l = T.tarjetas(p);
    assert.ok(l.every((c) => c.mundo === 'huerto' || p.mundos[c.mundo] || c.nivel), 'solo mundos pisados');
    assert.ok(l.every((c) => c.faltan === Math.max(0, c.precio - p.gemas) && c.cartel.split(' ').length <= 4));
    if (i <= 6) assert.ok(l.some((c) => c.estado === 'comprable'), 'viaje ' + i);
    if (i === 1) assert.ok(l.filter((c) => c.estado !== 'cerrada').every((c) => c.precio >= 30 && c.precio <= 80), l.map((c) => c.precio).join());
    for (let c; (c = T.tarjetas(p).find((x) => x.estado === 'comprable'));) T.comprar(p, c.id);
  }
});

test('v4.3: la barra de energía arranca al menos con lo que dice la tarjeta, y en el Huerto son los segundos de siempre', async () => {
  const { creaViaje, prepara } = await import('../src/motor/viaje.js');
  for (const v of ['05', '06']) for (const n of [0, 20, 40]) {
    const p = carga(v, n); T.migrar(p); p.mundo = 'huerto';
    const cfg = P.configViaje(p, datos, { semilla: 1 }), V = creaViaje(cfg), st = prepara(cfg).st;
    assert.ok(Math.abs(V.J.e - st.energia / (1.16 * st.gastoMult * 1.25)) < 1e-9, `${v}-${n}: con el divisor de antes`);
    const c = T.tarjetas(p).find((x) => x.id === 'energia');
    if (c) assert.ok(Math.ceil(V.J.e) >= Math.ceil(parseFloat(c.antes.replace(',', '.'))), `${v}-${n}: el equipo solo añade`);
  }
});

test('v4.3: la energía son segundos en todos los mundos y estratos', async () => {
  const { creaViaje, PASO } = await import('../src/motor/viaje.js');
  for (const m of datos.MUNDOS) for (const e of m.estratos) {
    const V = creaViaje({ mundo: m, semilla: 4, personaje: datos.PERSONAJES[0], recordPrevio: 0 });
    V.apunta(7.5, 8); V.paso(PASO);
    V.J.y = V.J.max = e.d + 20; V.J.estrato = V.g.estratoDe(V.J.y); V.g.asegurar(Math.ceil(V.J.y) + 48);
    V.J.e = V.J.emax = 30;
    // cada paso gasta exactamente su tiempo; aparte puede haber premios de segundos (raíces, estrato nuevo), que solo suman
    let gastado = 0, pasos = 0;
    for (let i = 0; i < 60; i++) {
      V.J.inv = 9; V.J.furia = 0; V.J.carga = 0; V.J.luces = 99; V.ents.length = 0; V.apunta(V.J.x, V.J.y);
      const antes = V.J.e; V.paso(PASO);
      if (V.J.e < antes) { gastado += antes - V.J.e; pasos++; }
    }
    assert.ok(pasos >= 55 && Math.abs(gastado / (pasos * PASO) - 1) <= 0.05, `${m.id} ${e.n}: ${gastado} s en ${pasos * PASO} s`);
  }
});

test('v4.3: el cañón no cuesta energía', async () => {
  const { creaViaje, PASO } = await import('../src/motor/viaje.js');
  for (const id of ['huerto', 'cristal', 'panal']) {
    const p = P.nuevoPerfil(); p.viajes = 20; p.cartas.canon = 6; p.mundo = id;
    for (const k of ['huerto', 'cristal', 'panal']) p.mundos[k] = { record: 500, corazon: true, viajes: 20 };
    const V = creaViaje(P.configViaje(p, datos, { semilla: 6 })), lleno = V.J.emax;
    V.apunta(7.5, 8); V.paso(PASO);
    for (let i = 0; i < 600 && V.fase === 'canon'; i++) V.paso(PASO);
    assert.ok(V.J.y > 100 && lleno - V.J.e <= 0.05, `${id}: ${V.J.y} m, ${V.J.e}/${lleno}`);
  }
});

test('v4.1: el frenesí salta solo y se nota en cada personaje', async () => {
  const { creaViaje, PASO } = await import('../src/motor/viaje.js');
  for (const d of datos.PERSONAJES) {
    const p = P.nuevoPerfil(); p.personajes[d.id] = { nivel: 1, talentos: [] }; p.personaje = d.id;
    const V = creaViaje(P.configViaje(p, datos, { semilla: 2 }));
    V.apunta(7.5, 8); V.paso(PASO); const rad = V.J.rad;
    V.J.carga = V.J.meta - 1;
    for (let i = 0; i < 600 && !(V.J.furia > 0); i++) { V.apunta(7.5, V.J.y + 4); V.mueveDedo(); V.paso(PASO); }
    assert.ok(V.J.furia > 0, d.id);
    V.apunta(7.5, V.J.y + 4); V.paso(PASO);
    assert.ok(V.J.rad > rad + 0.7, d.id);
  }
});

test('metas: lo que llega a «de/de» se cobra en ese mismo resultado, y solo cuentan los viajes de su mundo', () => {
  for (let vida = 1; vida <= 4; vida++) {
    const p = P.nuevoPerfil(); p.semilla = vida;
    p.mundos = { huerto: { record: 100 * vida, corazon: vida > 1, viajes: 8 }, cristal: { record: 0, viajes: 0 }, panal: { record: 0, viajes: 0 } };
    p.viajes = 8;
    for (let i = 1; i <= 25; i++) {
      const mundos = vida > 2 ? ['huerto', 'cristal', 'panal'] : vida > 1 ? ['huerto', 'cristal'] : ['huerto'];
      p.mundo = mundos[i % 3 % mundos.length];
      const antes = T.meta(p), juego = i % 4 === 0 ? mundos[(i / 4) % mundos.length] : p.mundo;
      const elegido = p.mundo; p.mundo = juego;
      const cfg = P.configViaje(p, datos, { semilla: vida * 100 + i }); p.mundo = elegido;
      const inf = P.aplicaViaje(p, datos, juega(cfg, i % 2 ? 'bueno' : 'normal'));
      const ahora = T.meta(p);
      if (ahora) assert.ok(ahora.hay < ahora.de, `${ahora.texto} ${ahora.hay}/${ahora.de} sin cobrar`);
      if (antes && antes.mundo !== juego) { assert.ok(!inf.meta, 'otro mundo no cobra'); if (ahora?.ref === antes.ref) assert.equal(ahora.hay, antes.hay, 'otro mundo no suma: ' + antes.texto); }
    }
  }
});

test('v4.1: los aliados que estaban en huevo llegan a nivel 1, y el polvo estelar se vuelve gemas', () => {
  const m = datos.MISIONES.flatMap((x) => x.estrellas.map((e, i) => ({ x, e, i }))).find((q) => q.e.premio?.huevo);
  for (const v4 of [undefined, 1]) {
    const p = P.nuevoPerfil(); p.v4 = v4; p.viajes = 12; p.huevos = [{ id: 'miga', desde: 16, viaje: 3 }];
    const e = [false, false, false]; e[m.i] = true; p.misiones[m.x.id] = { estrellas: e, total: {} };
    T.migrar(p);
    for (const id of ['miga', m.e.premio.huevo]) assert.ok(p.aliados[id]?.nivel >= 1, id + ' v4=' + v4);
    assert.equal(p.huevos.length, 0);
  }
  const q = P.nuevoPerfil(); q.estelar = 3; T.unaMoneda(q);
  assert.ok(q.gemas > 0 && q.estelar === 0);
});

test('v4.1: una partida v4.0 conserva todo y su dinero compra al menos lo mismo', () => {
  // precios de la 4.0: base por mundo y cuánto sube cada nivel
  const V40 = { PRECIO: { huerto: 2000, cristal: 120000, panal: 1800000 }, G: { huerto: 1.95, cristal: 1.2, panal: 1.2 } };
  for (const t of T.TARJETAS) for (let n = 0; n < t.max; n++) {
    const W = ['huerto', 'cristal', 'panal'], k = t.topes.findIndex((x) => n < x), tramo = k < 0 ? t.topes.length - 1 : k, w = W[W.indexOf(t.mundo) + tramo];
    const antes = t.base * V40.PRECIO[w] * V40.G[w] ** (n - (tramo ? t.topes[tramo - 1] : 0));
    const paso = 10 ** Math.max(0, Math.floor(Math.log10(antes)) - 1) * 5, redondo = Math.max(5, Math.round(antes / paso) * paso);   // como redondeaba la 4.0
    assert.ok(T.precioDe(t, n) <= redondo / 10, `${t.id} nivel ${n}: ${redondo} -> ${T.precioDe(t, n)}`);
  }
  const p = P.nuevoPerfil(); Object.assign(p, { v4: 1, viajes: 20, gemas: 56780, ganado: 200000, cartas: { boca: 3, miga: 2 }, piezas: { 'madriguero-dientes': { nivel: 2, copias: 1 } }, aliados: { miga: { nivel: 2, formas: {} } } });
  const viejo = structuredClone(p), aviso = T.migrar(p);
  assert.equal(p.gemas, 5678); assert.equal(p.ganado, 20000);
  assert.ok(aviso.aviso);
  assert.deepEqual([p.cartas, p.piezas, p.aliados], [viejo.cartas, viejo.piezas, viejo.aliados]);
  assert.equal(T.migrar(p), null, 'una sola vez'); assert.equal(p.gemas, 5678);
});

test('v4.2: siempre nueve como mucho, lo que sigue no se mueve y lo nuevo ocupa lo que se llenó', () => {
  const p = P.nuevoPerfil(); p.viajes = 20;
  const antes = T.tarjetas(p).map((c) => c.id);
  assert.equal(antes.length, 9);
  p.mundos = { cristal: { record: 0, viajes: 30 }, panal: { record: 0, viajes: 30 } };
  assert.deepEqual(T.tarjetas(p).map((c) => c.id), antes, 'abrir mundos no descoloca lo que aún se puede subir');
  p.cartas.boca = 8;
  const despues = T.tarjetas(p).map((c) => c.id);
  assert.equal(despues.length, 9);
  assert.ok(!despues.includes('boca'));
  antes.forEach((id, i) => { if (id !== 'boca') assert.equal(despues[i], id); });
  for (const t of T.TARJETAS) p.cartas[t.id] = t.max;          // todo al tope: siguen siendo nueve y dicen «Máximo»
  const fin = T.tarjetas(p);
  assert.ok(fin.length === 9 && fin.every((c) => c.estado === 'llena' && c.antes === 'Máximo' && !c.despues));
  assert.equal(repara(JSON.parse(JSON.stringify(p)), { 1: (q) => ({ ...q, v: 2 }) }).huecos.join(), p.huecos.join());
});

test('v4.2: comprar todo gasta lo que dice y no deja nada a tiro', () => {
  const p = P.nuevoPerfil(); p.viajes = 20; p.gemas = 5000;
  assert.ok(T.tarjetas(p).pagables >= 5);
  const r = T.comprarTodo(p);
  assert.ok(r.n >= 5 && r.gastado === 5000 - p.gemas);
  assert.equal(T.tarjetas(p).pagables, 0);
});

test('v4.2: cada compra cambia una cifra a la vista, también con árbol heredado y en las Grutas', () => {
  const casos = [P.nuevoPerfil()];
  for (const v of ['05', '06']) for (const n of [20, 40]) { const p = carga(v, n); T.migrar(p); casos.push(p); }
  for (const p of casos) for (const mundo of ['huerto', 'cristal']) {
    p.mundo = mundo; p.gemas = 1e9; p.viajes = Math.max(p.viajes, 20);
    for (let k = 0; k < 200; k++) {
      const c = T.tarjetas(p).find((x) => x.estado === 'comprable');
      if (!c) break;
      assert.notEqual(c.antes, c.despues, c.id + ' nivel ' + c.nivel);
      assert.ok(c.que && !/undefined|NaN/.test(c.que + c.antes + c.despues), c.id);
      T.comprar(p, c.id);
    }
  }
});

test('v4.2: la meta se cuenta en enteros y ninguna pide subir', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  assert.ok(Object.values(METAS).flat().every((f) => f[4] !== 'subidas'));
  const p = P.nuevoPerfil(); p.semilla = 5;
  for (let i = 1; i <= 25; i++) {
    P.aplicaViaje(p, datos, juega(P.configViaje(p, datos, { semilla: 300 + i }), 'normal'));
    const m = T.meta(p);
    if (m) assert.ok(Number.isInteger(m.hay) && Number.isInteger(m.de), `${m.texto} ${m.hay}/${m.de}`);
  }
});

test('v4.2: el aviso de conversión dice la cifra que hay', () => {
  const p = P.nuevoPerfil(); Object.assign(p, { v4: 1, viajes: 20, gemas: 1070000 });
  assert.ok(T.migrar(p).aviso[1].texto.includes('son 107 k'));
});

test('v4.2: la pieza repetida o que no mejora no pide nada, y ninguna trae pega', () => {
  const p = P.nuevoPerfil(); p.viajes = 5; p.semilla = 2;
  const r = { mundo: 'huerto', prof: 40, gemas: 1, cofres: ['madera'], hallazgos: [], estrellas: [], cuenta: {} };
  let nuevas = 0, solas = 0;
  for (let i = 0; i < 60; i++) {
    const c = P.aplicaViaje(p, datos, r).cofre;
    if (!c) continue;
    assert.equal(c.sola, !c.mejor);
    assert.ok(!c.pero && (c.puesta ? c.da : c.da === ''));
    if (c.nueva) nuevas++; else { solas++; assert.ok(c.sola && c.vendida > 0); }
  }
  assert.ok(nuevas && solas, `${nuevas} ${solas}`);
});

test('v4.3: solo salir desde la pausa paga menos hondura; lo que se corta solo, la paga entera', async () => {
  const { creaViaje, PASO } = await import('../src/motor/viaje.js');
  const p = P.nuevoPerfil(); const V = creaViaje(P.configViaje(p, datos, { semilla: 8 }));
  for (let i = 0; i < 900; i++) { V.apunta(7.5 + Math.sin(i / 40) * 5, V.J.y + 4); V.mueveDedo(); V.paso(PASO); }
  const cortado = V.resumen(), dicho = V.salida();                     // cierre de la app, llamada o recarga: esto se guarda
  assert.ok(cortado.bonoProf > 0 && dicho.premio === 0 && dicho.total === cortado.comidas && dicho.total < cortado.gemas);
  assert.equal(cortado.comidas + cortado.premio, cortado.gemas);
  const q = repara(JSON.parse(JSON.stringify({ ...p, enCurso: cortado })), { 1: (x) => ({ ...x, v: 2 }) });
  assert.equal(P.recuperaViaje(q, datos).hondo, cortado.bonoProf, 'la hondura entera');
  V.abandona();
  const salido = V.resumen();
  assert.equal(salido.gemas, dicho.total, 'lo que dice el aviso');
  assert.ok(salido.bonoProf < cortado.bonoProf * 0.2);
});

// Precios de las tiendas publicadas (0.5 y 0.6): base × 1,9^nivel, redondeado a 5. Carta por carta donde hay equivalencia.
const NODOS = [['boca', 'bocaza', 250, 4, 1], ['iman', 'iman', 450, 4, 3], ['rapidez', 'patas', 260, 5, 3], ['energia', 'panza', 160, 7, 1],
  ['valor', 'brillo', 500, 5, 3], ['furia', 'furor', 350, 4, 3], ['taladro', 'cuerno', 2200, 3, 3]];   // [tarjeta, nodo, base, máximo, factor de la 0.6]
const alcanza = (gemas, precio, desde, max) => { let l = desde; for (; l < max && gemas >= precio(l); l++) gemas -= precio(l); return l - desde; };

test('v4.3: una partida publicada puede comprar con sus gemas al menos lo mismo que antes', () => {
  for (const v of ['05', '06']) for (const n of [0, 5, 20, 40]) for (const extra of [0, 500000, 5000000]) {
    const viejo = carga(v, n); viejo.gemas += extra;
    const p = carga(v, n); p.gemas += extra; const tenia = p.gemas; T.migrar(p);
    assert.ok(p.gemas >= Math.round(tenia * 0.1), `${v}-${n}: no se pierde nada`);
    let antes = 0, ahora = 0;
    for (const [id, nodo, base, max, f06] of NODOS) {
      const precio = (l) => Math.round(base * (v === '05' ? 2 : 2 * f06) * 1.9 ** l / 5) * 5;
      const a = alcanza(viejo.gemas, precio, viejo.arbol[nodo] || 0, max);
      const t = T.TARJETAS.find((x) => x.id === id), l = p.cartas[id] || 0;
      const b = alcanza(p.gemas, (k) => T.precioDe(t, k), l, t.max);
      assert.ok(b >= Math.min(a, t.max - l), `${v}-${n}+${extra} ${id}: antes ${a} niveles, ahora ${b}`);
      antes += a; ahora += b;
    }
    assert.ok(ahora >= antes, `${v}-${n}+${extra}: ${antes} antes, ${ahora} ahora`);
  }
});

test('v4.3: quien se cuela en una geoda sellada no se queda encerrado', async () => {
  const { creaViaje, PASO } = await import('../src/motor/viaje.js');
  const V = creaViaje({ mundo: datos.MUNDOS[1], semilla: 3, personaje: datos.PERSONAJES[0], recordPrevio: 0 });
  V.apunta(7.5, 8); V.paso(PASO);
  V.J.x = 7.5; V.J.y = V.J.max = 60.5; V.g.asegurar(110); V.J.e = V.J.emax = 60; V.ents.length = 0;
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) V.ctx.pon(7 + x, 60 + y, Math.max(Math.abs(x), Math.abs(y)) === 2 && !(x === 0 && y === -2) ? 'sello' : 'vacio');
  for (let i = 0; i < 90; i++) { V.J.x = 7.5; V.J.y = 60.5; V.apunta(7.5, 64); V.paso(PASO); }
  assert.equal(V.ctx.leer(7, 62), 'vacio');
});

// Excavar tiene que sentirse rápido siempre: la largura la pone la distancia, no la lentitud.
test('v4.3: en ningún estrato se cava despacio (viajes 1-40 de cada mundo, jugador normal y torpe)', async () => {
  const { mide, falla } = await import('../tools/vel.mjs');
  for (const tipo of ['normal', 'torpe']) {
    const { zonas } = mide(tipo, 1);
    const cuentan = zonas.filter((q) => q.n <= 40), mal = cuentan.filter(falla);
    assert.ok(new Set(cuentan.map((q) => q.mundo)).size === 3, `${tipo}: se miden los tres mundos`);
    // cada viaje se mira por separado y el bot tiene rachas: se admite uno de cada veinticinco algo más lento, nunca parado del todo
    assert.ok(mal.length <= cuentan.length / 25, `${tipo}: ${mal.length} de ${cuentan.length}: ${mal.slice(0, 6).map((q) => `v${q.i} ${q.mundo} z${q.z} ${q.media.toFixed(1)} ${q.parado.toFixed(0)}%`).join(' · ')}`);
    for (const q of cuentan) assert.ok(q.media >= 2 && q.parado <= 65, `${tipo} v${q.i} ${q.mundo} z${q.z}: ${q.media.toFixed(1)} casillas/s, ${q.parado.toFixed(0)}% parado`);
    const por = {};
    for (const q of cuentan) (por[q.mundo + q.z] ||= []).push(q);
    for (const [k, l] of Object.entries(por)) {
      const m = (c) => l.reduce((s, q) => s + q[c], 0) / l.length;
      assert.ok(m('media') >= 4 && m('parado') <= 40, `${tipo} ${k}: media ${m('media').toFixed(1)}, ${m('parado').toFixed(0)}% parado`);
    }
  }
});

test('v4.3: entre estratos vecinos la dureza nunca salta más de 2,5 veces', () => {
  for (const m of datos.MUNDOS.slice(0, 3)) m.estratos.forEach((e, k) => { if (k) assert.ok(e.hp / m.estratos[k - 1].hp <= 2.5, `${m.id} ${e.n}: x${(e.hp / m.estratos[k - 1].hp).toFixed(2)}`); });
});

test('v4.4: una pieza nueva se pone sola; lo elegido a mano no se toca', () => {
  const p = P.nuevoPerfil(), de = (rareza, i = 0) => datos.PIEZAS.filter((q) => q.hueco === 'dientes' && q.rareza === rareza)[i];
  const gana = (q) => { p.piezas[q.id] = { nivel: 1, copias: 1 }; return T.estrenaPieza(p, datos, q.id); };
  assert.ok(gana(de('comun')), 'hueco libre');
  assert.ok(gana(de('raro')), 'mejor');
  assert.ok(!gana(de('comun', 1)), 'peor no');
  T.ponerse(p, de('comun').id);
  assert.ok(!gana(de('comun', 2)), 'la elegida a mano aguanta lo de su rareza');
  assert.ok(!gana(de('epico')), 'ni una de rareza mayor');
  // y por el camino de verdad: el informe lo dice en pocas palabras
  const r = P.nuevoPerfil(); let cofre = null;
  for (let i = 1; i <= 25 && !cofre?.nueva; i++) cofre = P.aplicaViaje(r, datos, juega(P.configViaje(r, datos, { semilla: 70 + i }), 'bueno')).cofre;
  assert.ok(cofre.puesta && r.puesto[cofre.hueco] === cofre.id && cofre.da.split(' ').length <= 5 && !cofre.pero);
});

test('v4.4: ninguna pieza quita nada', () => {
  const MENOS_ES_MEJOR = ['golpe', 'golpeRoca', 'mutaMeta', 'gastoMult', 'meta'];
  for (const q of datos.PIEZAS) {
    assert.equal(q.contra, '', q.id);
    if (!q.mods) continue;
    for (const n of [1, 4]) {
      const antes = statsBase(), st = statsBase(); q.mods(st, n);
      for (const k in antes) if (typeof st[k] === 'number') assert.ok(MENOS_ES_MEJOR.includes(k) ? st[k] <= antes[k] + 1e-9 : st[k] >= antes[k] - 1e-9, `${q.id} ${k}: ${antes[k]} -> ${st[k]}`);
    }
  }
});

test('v4.4: no hay columnas de metal; lo único irrompible es el suelo del guardián', async () => {
  const { creaViaje } = await import('../src/motor/viaje.js');
  for (const m of datos.MUNDOS.slice(0, 3)) for (let s = 1; s <= 4; s++) {
    const V = creaViaje({ mundo: m, semilla: s, personaje: datos.PERSONAJES[0], recordPrevio: m.profundo }), suelo = m.profundo - 6;
    for (let r = 0; r < suelo; r += 16) {
      V.g.asegurar(r + 15);
      for (let y = r; y < Math.min(r + 16, suelo); y++) for (let c = 0; c < 15; c++) assert.notEqual(V.ctx.leer(c, y), 'muro', `${m.id} ${s}: ${c},${y}`);
    }
  }
});

test('v4.4: comprar todo dice qué subió, con su antes y su después', () => {
  const p = P.nuevoPerfil(); p.viajes = 20; p.gemas = 50000;
  const r = T.comprarTodo(p, datos);
  assert.ok(r.n > 3 && r.lista.length && r.lista.reduce((s, c) => s + c.niveles, 0) === r.n);
  for (const c of r.lista) assert.ok(c.nombre && c.antes && c.despues && c.antes !== c.despues, c.id);
});

test('v4.4: toda meta de la lista se puede cumplir', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  for (const mundo of ['huerto', 'cristal', 'panal']) {
    let faltan = METAS[mundo].map(([id, , texto, , cuenta, meta, extra]) => ({ id, texto, cuenta, meta, total: !!extra?.total, suma: 0, max: 0 }));
    for (let s = 1; s <= 80 && faltan.length; s++) {
      const p = P.nuevoPerfil(), n = [3, 6, 99][s % 3]; p.viajes = 20; p.mundo = mundo;
      for (const k of ['huerto', 'cristal', 'panal']) p.mundos[k] = { record: k === mundo && s % 2 ? 2100 : 900, corazon: k !== mundo, guardian: k !== mundo || s % 4 > 1, viajes: 20 };
      for (const t of T.TARJETAS) p.cartas[t.id] = Math.min(t.max, n);
      const r = juega(P.configViaje(p, datos, { semilla: 500 + s, mundo }), ['bueno', 'normal', 'torpe'][s % 3]);
      faltan = faltan.filter((m) => { const hay = m.cuenta === 'prof' ? r.prof : r.cuenta[m.cuenta] || 0; m.suma += hay; m.max = Math.max(m.max, hay); return (m.total ? m.suma : hay) < m.meta; });
    }
    assert.deepEqual(faltan.map((m) => `${m.id} «${m.texto}»: como mucho ${m.max}`), [], mundo);
  }
});

test('v4.4: aviso en cuatro líneas que no se da por visto solo; aliados de todos los mundos; textos cortos', () => {
  const p = carga('06', 20), tenia = p.gemas, m = T.migrar(p);
  assert.equal(m.aviso.length, 4);
  assert.ok(tenia > 0 && m.aviso.some((x) => x.texto.includes('entre 10')) && m.aviso.some((x) => x.texto.includes('más hondo')));
  const q = repara(JSON.parse(JSON.stringify(p)), { 1: (x) => ({ ...x, v: 2 }) });
  assert.deepEqual(q.avisoVuelta, m.aviso, 'vuelve tras recargar');
  q.aliados = { pelusa: { nivel: 4, formas: {} }, conchi: { nivel: 2, formas: {} } };
  const a = T.aliadosDe(q);
  assert.ok(a.length === 2 && a.every((x) => x.nombre && x.nivel && x.que));
  for (const t of T.TARJETAS) for (let n = 0; n <= t.max; n++) assert.ok(String(t.ver(n)).length <= 13, `${t.id} ${n}: ${t.ver(n)}`);
});

test('v4.4: al despertar un corazón se anuncia y el siguiente viaje va al mundo nuevo', () => {
  const p = P.nuevoPerfil(); p.viajes = 30;
  const r = juega(P.configViaje(p, datos, { semilla: 5 }), 'bueno');
  const i = P.aplicaViaje(p, datos, { ...r, gano: true, guardianCaido: true });
  assert.deepEqual([i.despierta.mundo.id, i.despierta.siguiente.id, p.mundo], ['huerto', 'cristal', 'cristal']);
  assert.ok(!P.aplicaViaje(p, datos, { ...r, gano: true }).despierta, 'una sola vez');
});

test('v4.5: el corazón queda por celebrar hasta el botón, y la historia no depende de i.gano', () => {
  const p = P.nuevoPerfil(); p.viajes = 30;
  const r = juega(P.configViaje(p, datos, { semilla: 5 }), 'bueno');
  P.aplicaViaje(p, datos, { ...r, gano: true, guardianCaido: true });
  const q = repara(JSON.parse(JSON.stringify(p)), { 1: (x) => ({ ...x, v: 2 }) });
  assert.equal(q.porCelebrar.mundo.id, 'huerto'); assert.equal(q.porCelebrar.siguiente.id, 'cristal');
  P.celebrado(q); assert.equal(q.porCelebrar, null);
  assert.equal(P.historiaPendiente(q), null);
  for (const m of ['huerto', 'cristal', 'panal']) q.mundos[m] = { record: 1, corazon: true };
  assert.equal(P.historiaPendiente(q).marca, 'historia3');
  q.ajustes.historia3 = true; assert.equal(P.historiaPendiente(q), null);
});

test('v4.5: el aviso dice lo que ya no está y sus cifras cuadran', () => {
  const p = carga('06', 20);
  Object.assign(p, { v4: undefined, gemas: 4000, mascota: 'pelusa', fichas: 3, chatarra: 50, minerales: {}, cofres: {} }); p.ruleta.mineral = 0; p.ruleta.compradas = 0;
  const m = T.migrar(p), t = m.aviso.map((x) => x.texto);
  assert.equal(t.length, 4);
  assert.equal(t[0], 'Gemas y precios se dividen entre 10: tenías 4 k, son 400.');
  assert.equal(t[1], `Mascota, fichas y chatarra ya no están: te dimos ${fmt(m.gemas)} gemas.`);
  assert.equal(p.gemas, 400 + m.gemas);
  assert.ok(!/\d/.test(t[2]));
  const n = carga('06', 20); Object.assign(n, { v4: undefined, mascota: null, mascotas: {}, fichas: 0, chatarra: 0, minerales: {}, cofres: {} }); n.ruleta.mineral = 0; n.ruleta.compradas = 0;
  assert.ok(T.migrar(n).aviso.every((x) => !x.texto.includes('ya no')));
});

test('v4.5: las metas de contar suman, las de un viaje lo dicen, y la del guardián espera', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  for (const l of Object.values(METAS)) for (const [id, , texto, , cuenta, , extra] of l) {
    if (['prof', 'combo'].includes(cuenta)) assert.ok(texto.includes('en un viaje'), id);
    else if (!['cadena', 'resonancia', 'aplastados', 'guardian', 'corazon'].includes(cuenta)) assert.ok(extra?.total || /enterrado/.test(texto), `${id} ${texto}`);
  }
  const p = P.nuevoPerfil(); p.viajes = 10; p.mundos.huerto = { record: 200, viajes: 10 };
  for (const [id, , , , , , ] of METAS.huerto) if (id !== 'h-topos') p.misiones[id] = { estrellas: [true, true, true], total: {} };
  const x = T.meta(p, datos); assert.ok(x.suma && x.ref === 'h-topos0', x.ref);
  const r = { mundo: 'huerto', prof: 40, gemas: 1, cofres: [], hallazgos: [], estrellas: [], cuenta: { topos: 9 } };
  P.aplicaViaje(p, datos, r); assert.equal(T.meta(p, datos).hay, 9);
  assert.ok(P.aplicaViaje(p, datos, r).meta, '9 + 9 cumplen las 14');
  assert.ok(T.meta(p, datos).hay === 0, 'la segunda de topos empieza de cero');
  const g = P.nuevoPerfil(); g.viajes = 10; g.mundo = 'cristal'; g.mundos.cristal = { record: 1140, viajes: 10 };
  for (const [id, i] of METAS.cristal) if (id !== 'c-geoda') (g.misiones[id] ||= { estrellas: [], total: {} }).estrellas[i] = true;
  assert.ok(T.meta(g, datos).ref.startsWith('libre'), 'la Geoda está a 2100');
  g.mundos.cristal.record = 2040; assert.equal(T.meta(g, datos).ref, 'c-geoda0');
});

test('v4.5: el equipo solo no quita lo elegido ni rompe un conjunto completo', () => {
  const p = P.nuevoPerfil(), gana = (id) => { p.piezas[id] = { nivel: 1, copias: 1 }; return T.estrenaPieza(p, datos, id); };
  const de = (h, r) => datos.PIEZAS.find((q) => q.hueco === h && q.rareza === r).id;
  gana(de('dientes', 'raro')); T.ponerse(p, de('dientes', 'raro'));
  assert.ok(!gana(de('dientes', 'epico')), 'elegida a mano: ni por una mejor');
  const c = datos.CONJUNTOS.find((k) => datos.PIEZAS.filter((q) => q.conjunto === k.id && q.rareza === 'comun').length === 4);
  const q = P.nuevoPerfil();
  for (const x of datos.PIEZAS.filter((y) => y.conjunto === c.id)) { q.piezas[x.id] = { nivel: 1, copias: 1 }; assert.ok(T.estrenaPieza(q, datos, x.id)); }
  q.piezas[de('coraza', 'epico')] = { nivel: 1, copias: 1 };
  assert.ok(!T.estrenaPieza(q, datos, de('coraza', 'epico')), 'el conjunto puesto no se rompe');
});

test('v4.5: con el almacén lleno no sale «abierto en otra pestaña»', async () => {
  const { creaGuardado } = await import('../src/meta/guardado.js');
  const datos_ = new Map([['tragatierra.tab', 'otra']]);
  let pasivas = 0;
  const almacen = { getItem: (k) => datos_.get(k) ?? null, setItem: () => { throw new Error('lleno'); }, removeItem: () => {} };
  const g = creaGuardado({ almacen, pasiva: () => pasivas++ });
  const p = g.carga(); g.guarda(p); g.guarda(g.tomar());
  assert.equal(pasivas, 0); assert.ok(g.estado().activa && g.estado().fallo);
});

test('v4.5: ni con todo al máximo se avanza más de una casilla por fotograma', async () => {
  const { creaViaje } = await import('../src/motor/viaje.js'), { creaBot } = await import('../tools/bot.mjs');
  for (const per of datos.PERSONAJES) {
    const p = P.nuevoPerfil(); p.viajes = 30; p.personaje = per.id; p.personajes[per.id] ||= { nivel: 1, talentos: [] };
    for (const t of T.TARJETAS) p.cartas[t.id] = t.max;
    const V = creaViaje(P.configViaje(p, datos, { semilla: 2 })), bot = creaBot('bueno', 2);
    let x, y, mas = 0;
    for (let i = 0; i < 60 * 90 && V.fase !== 'fin'; i++) { const f = V.fase; bot(V); V.paso(1 / 60); if (f === 'juego' && x !== undefined) mas = Math.max(mas, Math.hypot(V.J.x - x, V.J.y - y)); x = V.J.x; y = V.J.y; }
    assert.ok(mas <= 1.2, `${per.id}: ${mas}`);
  }
});

test('v4.5: comidas + premio = lo pagado; comprar todo abre primero lo nuevo y se puede ver antes', () => {
  const p = P.nuevoPerfil(); p.viajes = 20; p.gemas = 50000;
  const i = P.aplicaViaje(p, datos, juega(P.configViaje(p, datos, { semilla: 3 }), 'normal'));
  assert.ok(i.premio > 0 && i.comidas > 0 && i.comidas + i.premio === i.total);
  assert.equal(i.partes.reduce((s, x) => s + x.gemas, 0), i.gemas);
  const antes = JSON.stringify(p), v = T.previoTodo(p);
  assert.equal(JSON.stringify(p), antes, 'mirar no compra');
  const sinEstrenar = T.tarjetas(p, datos).filter((x) => x.estado === 'comprable' && !x.nivel).sort((a, b) => a.precio - b.precio);
  const r = T.comprarTodo(p);
  assert.deepEqual([r.n, r.gastado], [v.n, v.coste]);
  if (sinEstrenar.length) assert.equal(r.lista[0].id, sinEstrenar[0].id);
});

test('v4.5: ninguna meta nombra la habilidad, ni aliados ni personajes', async () => {
  const METAS = (await import('../src/datos/metas.js')).default;
  const nombres = [...datos.ALIADOS, ...datos.PERSONAJES].map((x) => x.nombre);
  for (const l of Object.values(METAS)) for (const [id, , texto] of l) assert.ok(!/habilidad|de una\b/i.test(texto) && !nombres.some((n) => texto.includes(n)), `${id} ${texto}`);
});

test('v4.6: en 300 viajes por los tres mundos, las partes suman lo que sube el saldo', () => {
  const p = P.nuevoPerfil(); let claves = new Set();
  for (let i = 0; i < 300; i++) {
    const mundo = ['huerto', 'cristal', 'panal'][Math.floor(i / 100)];
    if (i % 100 === 0) { p.mundo = mundo; for (const k of ['huerto', 'cristal', 'panal']) if (k !== mundo) p.mundos[k] ||= { record: 100, corazon: true, viajes: 1 }; }
    const antes = p.gemas, r = juega(P.configViaje(p, datos, { semilla: 900 + i, mundo }), ['bueno', 'normal', 'torpe'][i % 3]);
    const inf = P.aplicaViaje(p, datos, r);
    assert.equal(inf.partes.reduce((s, x) => s + x.gemas, 0), p.gemas - antes, `viaje ${i}: ${JSON.stringify(inf.partes)}`);
    assert.equal(inf.ganadas, p.gemas - antes);
    assert.ok(inf.partes.every((x) => x.clave && x.texto && x.gemas > 0), JSON.stringify(inf.partes));
    for (const x of inf.partes) claves.add(x.clave);
    for (let k = 0; k < 20; k++) { const c = T.tarjetas(p, datos).filter((x) => x.estado === 'comprable').sort((a, b) => a.precio - b.precio)[0]; if (!c) break; T.comprar(p, c.id, datos); }
  }
  for (const c of ['comidas', 'hondura', 'corazon', 'cofres', 'meta']) assert.ok(claves.has(c), c);
});

test('v4.6: despierto no se pide el corazón; comprar todo desde diez; frases de seis palabras; lo nuevo espera a Equipo', () => {
  const p = P.nuevoPerfil(); p.viajes = 30; p.mundos.huerto = { record: 1600, corazon: true, viajes: 30 };
  for (let i = 0; i < 20; i++) { const x = T.metaActual(p, datos); assert.ok(!['corazon', 'guardian'].includes(x.s.cuenta), x.s.texto); if (x.libre) break; (p.misiones[x.m.id] ||= { estrellas: [], total: {} }).estrellas[x.i] = true; }
  const q = P.nuevoPerfil(); q.viajes = 20; q.gemas = 300;
  assert.deepEqual(T.previoTodo(q, datos), { n: 0, coste: 0 }); assert.equal(T.comprarTodo(q, datos).n, 0); assert.equal(q.gemas, 300);
  q.gemas = 50000; assert.ok(T.previoTodo(q, datos).n >= 10);
  for (const t of T.TARJETAS) for (let n = 1; n <= t.max; n++) assert.ok(t.que(n) && t.que(n).split(' ').length <= 6, `${t.id}: ${t.que(n)}`);
  const r = P.nuevoPerfil(); r.viajes = 30; r.mundos.huerto = { record: 500, viajes: 30 };
  const inf = P.aplicaViaje(r, datos, { mundo: 'huerto', prof: 200, gemas: 5, cofres: ['cristal'], hallazgos: [], estrellas: [], cuenta: {} });
  assert.ok(inf.nuevo.length && inf.nuevo.every((x) => x.nombre && x.donde === 'Equipo') && r.sinVer.length === inf.nuevo.length);
  assert.deepEqual(repara(JSON.parse(JSON.stringify(r)), { 1: (x) => ({ ...x, v: 2 }) }).sinVer, r.sinVer);
  P.visto(r); assert.deepEqual(r.sinVer, []);
});

test('v4.6: cortar o salir tras excavar más de 100 m cuenta como viaje', async () => {
  const { creaViaje } = await import('../src/motor/viaje.js'), { creaBot } = await import('../tools/bot.mjs');
  const p = P.nuevoPerfil(); p.viajes = 10; for (const t of T.TARJETAS) p.cartas[t.id] = Math.min(t.max, 6); p.cartas.canon = 0;
  const V = creaViaje(P.configViaje(p, datos, { semilla: 4 })), bot = creaBot('bueno', 4);
  while (V.fase !== 'fin' && V.cuenta.prof <= 110) { bot(V); V.paso(1 / 60); }
  assert.ok(V.tActivo < 30 && V.resumen().vale, `${V.tActivo} ${V.cuenta.prof}`);
  V.abandona(); assert.ok(V.resumen().vale);
});

test('v4.6: el avance de las metas de 0.7 no se pierde ni se paga dos veces', () => {
  const p = P.nuevoPerfil(); Object.assign(p, { v4: 2, viajes: 20 }); p.mundos.huerto = { record: 900, viajes: 20 };
  p.misiones['h-yoyo'] = { estrellas: [true, true, false], total: { cofres: 2, 'cofres:2': 0 } };
  p.meta = { ref: 'h-concha0', hay: 9, viajes: 1, saltadas: [] };
  const q = repara(JSON.parse(JSON.stringify(p)), { 1: (x) => ({ ...x, v: 2 }) }); T.migrar(q);
  assert.equal(q.misiones['h-yoyo'].total['cofres:2'], 2); assert.equal(q.misiones['h-concha'].total['rocas:0'], 9);
  q.misiones['h-yoyo'].total['cofres:2'] = 0; T.migrar(q); assert.equal(q.misiones['h-yoyo'].total['cofres:2'], 0, 'una sola vez');
});

test('v4.7: cada personaje tiene una condición a la vista y llega justo al cumplirla (también al cargar)', () => {
  const casos = [['bolo', (p, v) => { p.mundos.huerto = { record: v ? 600 : 599 }; }],
    ['hilda', (p, v) => { p.mundos.huerto = { record: 1599, corazon: v }; }], ['zumbo', (p, v) => { p.mundos.cristal = { record: 2099, corazon: v }; }]];
  for (const [id, pon] of casos) {
    const p = P.nuevoPerfil(); pon(p, false);
    const c = P.condicion(p, id); assert.ok(c.texto.split(' ').length <= 6 && c.hay < c.de, id);
    P.daPersonajes(p, datos); assert.ok(!p.personajes[id], id);
    pon(p, true); const q = repara(JSON.parse(JSON.stringify(p)), { 1: (x) => ({ ...x, v: 2 }) }); T.migrar(q);
    assert.ok(q.personajes[id] && q.sinVer.some((x) => x.id === id) && P.condicion(q, id).hay === c.de, id);
  }
  assert.equal(P.condicion(P.nuevoPerfil(), 'mordi'), null);
  for (const m of datos.MISIONES) for (const e of m.estrellas) assert.ok(!e.premio?.personaje, m.id);
});

test('v4.7: ningún requisito escondido: cartas y mundos abren justo cuando dicen', () => {
  let vistos = 0;
  for (const visitas of [['cristal'], ['cristal', 'panal']]) {
    const p = P.nuevoPerfil(); p.viajes = 40; p.mundos.huerto = { record: 1600, corazon: true, viajes: 30 };
    for (const w of visitas) p.mundos[w] = { record: 300, corazon: true, viajes: 1, primero: 39 };
    for (const t of T.TARJETAS) {
      p.huecos = [t.id];
      const x = T.tarjetas(p, datos).find((c) => c.id === t.id), n = /^viaje (\d+)$/.exec(x?.cierre || '')?.[1];
      if (!n) continue;
      vistos++;
      const q = structuredClone(p); q.huecos = [t.id];
      q.viajes = n - 1; assert.equal(T.tarjetas(q, datos).find((c) => c.id === t.id).estado, 'cerrada', `${t.id} antes`);
      q.viajes = +n; assert.ok(!T.tarjetas(q, datos).find((c) => c.id === t.id).cierre, `${t.id} en el ${n}, jugando donde sea`);
    }
  }
  assert.ok(vistos > 3, String(vistos));
  for (const m of datos.MUNDOS) if (m.requiere && m.activo !== false) {
    const p = P.nuevoPerfil(); assert.ok(!P.mundoAbierto(p, datos, m.id));
    p.mundos[m.requiere.corazon] = { record: 1, corazon: true }; assert.ok(P.mundoAbierto(p, datos, m.id), m.id);
  }
});

test('v4.7: la cifra de una carta no depende del equipo', () => {
  const p = P.nuevoPerfil(); p.viajes = 20;
  const lee = () => T.tarjetas(p, datos).map((x) => `${x.id} ${x.antes} ${x.despues}`);
  const antes = lee();
  for (const h of ['dientes', 'coraza', 'linterna', 'amuleto']) { const q = datos.PIEZAS.find((x) => x.hueco === h); p.piezas[q.id] = { nivel: 4, copias: 1 }; p.puesto[h] = q.id; }
  p.ayuda = { secos: 6, niveles: 99 }; p.mundos.huerto = { record: 100, viajes: 20, sinAvance: 12, heridas: 2 };
  assert.deepEqual(lee(), antes);
});

test('v4.7: sin tocar, se duerme y rinde menos de un cuarto', async () => {
  const { creaViaje } = await import('../src/motor/viaje.js'), { creaBot } = await import('../tools/bot.mjs');
  for (const n of [0, 2, 4, 7]) {
    const t = [0, 0], solo = [0, 0];
    for (let s = 1; s <= 3; s++) for (const quieto of [false, true]) {
      const p = P.nuevoPerfil(); p.viajes = 30; p.mundos.huerto = { record: 900, viajes: 20 };
      for (const c of T.TARJETAS) p.cartas[c.id] = Math.min(c.max, n);
      const V = creaViaje(P.configViaje(p, datos, { semilla: s })), bot = creaBot('normal', s);
      if (quieto) { V.apunta(7, 20); V.paso(1 / 60); V.suelta(); }
      let ini = null, durmio = false;
      for (let i = 0; i < 60 * 400 && V.fase !== 'fin'; i++) { if (!quieto) bot(V); V.paso(1 / 60); durmio ||= V.dormido; if (ini === null && V.fase === 'juego') ini = V.J.y; }
      if (quieto) assert.ok(durmio);
      const r = V.resumen(), a = quieto ? solo : t;
      a[0] += r.gemas; a[1] += Math.max(0, r.prof - ini);
    }
    assert.ok(solo[0] < 0.25 * t[0] && solo[1] < 0.25 * t[1], `nivel ${n}: gemas ${(solo[0] / t[0]).toFixed(2)}, metros ${(solo[1] / t[1]).toFixed(2)}`);
  }
});

test('v4.8: una carta nunca vista y más barata entra, una por viaje, sin quitar la que casi se paga', () => {
  const p = P.nuevoPerfil(); p.viajes = 100;
  for (const w of ['huerto', 'cristal', 'panal']) p.mundos[w] = { record: 2000, corazon: true, viajes: 30, primero: 1 };
  const primeras = T.tarjetas(p, datos).map((x) => x.id);
  p.viajes++;
  const cara = Math.max(...T.tarjetas(p, datos).filter((x) => x.estado !== 'cerrada').map((x) => x.precio));
  const antes = [...p.huecos];
  p.viajes++; p.gemas = Math.ceil(cara * 0.75);
  assert.deepEqual(T.tarjetas(p, datos).map((x) => x.id), antes, 'todas al alcance: no se mueve ninguna');
  p.viajes++; p.gemas = 0; p.vistas = [...antes];
  const despues = T.tarjetas(p, datos).map((x) => x.id);
  assert.ok(despues.filter((id) => !antes.includes(id)).length <= 1 && primeras.length === 9);
  assert.deepEqual(T.tarjetas(p, datos).map((x) => x.id), despues, 'una vez por viaje');
  assert.deepEqual(repara(JSON.parse(JSON.stringify(p)), { 1: (x) => ({ ...x, v: 2 }) }).vistas, p.vistas);
});

test('v4.8: tras el tercer corazón las metas varían, dicen su mundo y rotan', () => {
  const p = P.nuevoPerfil(); p.viajes = 100;
  for (const w of ['huerto', 'cristal', 'panal']) p.mundos[w] = { record: 2100, corazon: true, viajes: 30 };
  p.mundo = 'panal';
  const vistas = new Set(), mundos = new Set(), cuentas = new Set();
  for (let i = 0; i < 80; i++) {
    const x = T.metaActual(p, datos); assert.ok(!x.libre);
    vistas.add(x.m.id + x.i); mundos.add(x.m.mundo); cuentas.add(x.s.cuenta);
    assert.match(x.s.texto, /^(Huerto|Grutas|Panal): /); assert.ok(x.s.texto.split(' ').length <= 6, x.s.texto);
    assert.ok(T.meta(p, datos).premio >= 3000);
    T.sigueMeta(p, datos, x, {}, false, 'panal');
  }
  assert.ok(mundos.size === 3 && vistas.size >= 18 && cuentas.size >= 8, `${vistas.size} ${cuentas.size}`);
});

test('v4.8: cada carta tiene su frase en todos los niveles', () => {
  for (const t of T.TARJETAS) for (let n = 1; n <= t.max; n++) { const q = t.que(n); assert.ok(q && !/undefined|NaN|\d{4,}/.test(q), `${t.id} ${n}: ${q}`); }
});
