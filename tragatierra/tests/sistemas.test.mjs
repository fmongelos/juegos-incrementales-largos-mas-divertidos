import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import * as B from '../src/meta/botin.js';
import * as R from '../src/meta/ruleta.js';
import * as Mas from '../src/meta/mascotas.js';
import * as Baz from '../src/meta/bazar.js';
import * as Asp from '../src/meta/aspectos.js';
import * as Mus from '../src/meta/museo.js';
import * as Log from '../src/meta/logros.js';
import { creaGuardado, serializa, deserializa, CLAVE } from '../src/meta/guardado.js';
import { CONJUNTOS, PIEZAS, HUECOS, TOPES, bonosSistemas, MASCOTAS } from '../src/datos/sistemas.js';
import { GARANTIA, RAREZAS, TIPOS_COFRE } from '../src/datos/cofres.js';
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { creaAzar } from '../src/motor/azar.js';
import { creaBot } from '../tools/bot.mjs';
import { simula, ruletaMuestra, cofreMuestra } from '../tools/botin.mjs';

const memoria = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const abierto = (extra = {}) => { const p = P.nuevoPerfil(); p.semilla = 99; p.mundos = { huerto: { record: 500, corazon: true, viajes: 1, guardian: true }, cristal: { record: 500, corazon: true, viajes: 1, guardian: true }, panal: { record: 1, corazon: false, viajes: 1 } }; return Object.assign(p, extra); };
const todas = () => Object.fromEntries(PIEZAS.map((q) => [q.id, { nivel: 1, copias: 1 }]));

test('12 conjuntos de 4 huecos y 48 piezas con contenido', () => {
  assert.equal(CONJUNTOS.length, 12); assert.equal(PIEZAS.length, 48);
  assert.equal(new Set(PIEZAS.map((q) => q.nombre)).size, 48);
  for (const q of PIEZAS) assert.ok(q.nombre && q.desc && q.contra && (q.mods || q.ganchos), q.id);
});

test('las probabilidades anunciadas se cumplen en 20 000 cofres por tipo', () => {
  for (const t of TIPOS_COFRE) {
    const { medido, anunciado } = cofreMuestra(t);
    for (const r of RAREZAS) assert.ok(Math.abs((medido[r] || 0) - anunciado[r]) < 1.2, `${t} ${r} ${medido[r]} ${anunciado[r]}`);
    assert.ok(Math.abs(RAREZAS.reduce((s, r) => s + anunciado[r], 0) - 100) < 1e-9);
  }
});

test('la garantía por rareza nunca se pasa', () => {
  const p = abierto(), peor = [0, 0, 0, 0, 0], seco = [0, 0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) {
    p.cofres = { hierro: 1 };
    for (const q of B.abrirCofre(p).piezas) { const n = RAREZAS.indexOf(q.rareza); for (let j = 1; j < 5; j++) { seco[j] = n >= j ? 0 : seco[j] + 1; peor[j] = Math.max(peor[j], seco[j]); } }
  }
  for (let j = 1; j <= 3; j++) assert.ok(peor[j] < GARANTIA[j], `${RAREZAS[j]}: ${peor[j]}`);
  assert.ok(peor[4] >= GARANTIA[4]);          // sin conjuntos míticos aún: el contador no se reinicia ni inventa piezas
  assert.ok(B.garantias(p).rarezas.every((g) => g.faltan >= 1));
});

test('contra la sequía: tras los viajes anunciados el cofre trae una pieza nueva', () => {
  for (let s = 1; s <= 200; s++) {
    const p = abierto({ semilla: s, piezas: todas() });
    delete p.piezas['hojalatero-coraza']; p.botin.sinNueva = 20; p.cofres = { madera: 1 };
    assert.equal(B.abrirCofre(p).piezas[0].id, 'hojalatero-coraza');
    assert.equal(p.botin.sinNueva, 0);
  }
});

test('nunca se pierde la primera copia ni una mejora, pase lo que pase', () => {
  const azar = creaAzar(3), p = abierto();
  let antes = {};
  for (let i = 0; i < 4000; i++) {
    const ids = Object.keys(p.piezas), id = ids.length ? ids[azar.ent(ids.length)] : PIEZAS[0].id;
    const ops = [() => { p.cofres[TIPOS_COFRE[azar.ent(4)]] = 1; B.abrirCofre(p); }, () => B.fundir(p, id), () => B.reciclar(p, id), () => B.reciclarRepetidas(p),
      () => B.marcar(p, id), () => B.equipar(p, id), () => B.quitar(p, HUECOS[azar.ent(4)]), () => B.subir(p, id), () => B.fabricar(p, PIEZAS[azar.ent(48)].id), () => R.comprarFicha(p), () => R.girar(p),
      () => B.porDefecto(p, ['preguntar', 'fundir', 'chatarra'][azar.ent(3)]), () => B.abrirTodos(p)];
    ops[azar.ent(ops.length)]();
    assert.ok(p.chatarra >= 0 && p.fichas >= 0 && p.gemas >= 0 && Number.isFinite(p.chatarra));
    for (const k in antes) assert.ok(p.piezas[k] && p.piezas[k].copias >= 1, 'se perdió ' + k);
    const b = bonosSistemas(p);
    for (const k in antes.bonos || {}) assert.ok(b[k] >= antes.bonos[k] - 1e-12);
    antes = { ...p.piezas }; Object.defineProperty(antes, 'bonos', { value: b, enumerable: false });
  }
  assert.ok(deserializa(serializa(p)), 'la partida tras 4000 acciones se vuelve a leer');
});

test('mejoras parciales con 2 y 3, completa con 4, sumadas y con tope', () => {
  const p = P.nuevoPerfil(), v = () => bonosSistemas(p).racha || 0;
  const valores = HUECOS.map((h) => { p.piezas['hojalatero-' + h] = { nivel: 1, copias: 1 }; return +v().toFixed(5); });
  assert.deepEqual(valores, [0, 0.0125, 0.025, 0.05]);
  p.piezas = todas();
  for (const [k, x] of Object.entries(bonosSistemas(p))) assert.ok(x <= TOPES[k] + 1e-12, k);
  assert.ok(!('valor' in bonosSistemas(p)));
});

test('doble toque: ni se cobra ni se entrega dos veces', () => {
  const p = abierto({ chatarra: 5000, gemas: 1e6, minerales: { ambar: 999 }, cofres: { madera: 1 } });
  assert.ok(B.abrirCofre(p).ok); assert.ok(!B.abrirCofre(p).ok);
  p.piezas = { 'topo-coraza': { nivel: 1, copias: 1 }, 'topo-linterna': { nivel: 1, copias: 1 } };
  assert.ok(B.fabricar(p, 'topo-dientes').ok); const c = p.chatarra;
  assert.ok(!B.fabricar(p, 'topo-dientes').ok); assert.ok(!B.reciclar(p, 'topo-dientes').ok); assert.equal(p.chatarra, c);
  const o = Baz.lista(p)[0]; assert.ok(Baz.comprar(p, o.id).ok); const g = p.gemas; assert.ok(!Baz.comprar(p, o.id).ok); assert.equal(p.gemas, g);
  p.viajes = 1; assert.ok(Log.reclamar(p, 'primer-viaje').ok); assert.ok(!Log.reclamar(p, 'primer-viaje').ok);
  p.album = ['regadera', 'llave vieja', 'dedal']; assert.ok(Mus.reclamar(p, 'huerto').ok); assert.ok(!Mus.reclamar(p, 'huerto').ok);
  p.fichas = 1; assert.ok(R.girar(p).ok); if (!p.fichas) assert.ok(!R.girar(p).ok);
});

test('fundir: 1, 1 y 2 copias; templada recicla sola y la rareza completa vale x3', () => {
  const p = abierto({ piezas: { 'topo-dientes': { nivel: 1, copias: 5 } } });
  for (const n of [2, 3, 4]) assert.equal(B.fundir(p, 'topo-dientes').nivel, n);
  assert.equal(p.piezas['topo-dientes'].copias, 1); assert.ok(!B.fundir(p, 'topo-dientes').ok);
  p.piezas = todas(); p.piezas['topo-dientes'].copias = 2;
  assert.equal(B.reciclar(p, 'topo-dientes').chatarra, 36);
});
test('el amuleto de la Corona solo lo da el guardián del Panal', () => {
  const p = abierto({ piezas: {} });
  for (let i = 0; i < 3000; i++) { p.cofres = { corazon: 1 }; assert.ok(B.abrirCofre(p).piezas.every((q) => q.id !== 'corona-amuleto')); }
  P.aplicaViaje(p, datos, { mundo: 'panal', prof: 540, gemas: 1, mineral: 0, gano: true, guardianCaido: true, cofres: ['corazon'], hallazgos: [], huevos: [], estrellas: [], cuenta: {} });
  assert.ok(p.piezas['corona-amuleto']);
});
test('fabricar pide dos piezas del conjunto y nunca da la cuarta', () => {
  const p = abierto({ chatarra: 9999 }), puede = () => B.costeFabricar(p, 'topo-amuleto').puede;
  assert.ok(!puede());
  p.piezas['topo-dientes'] = { nivel: 1, copias: 1 }; assert.ok(!puede());
  p.piezas['topo-coraza'] = { nivel: 1, copias: 1 }; assert.ok(puede());
  p.piezas['topo-linterna'] = { nivel: 1, copias: 1 }; assert.ok(!puede() && !B.fabricar(p, 'topo-amuleto').ok);
});

test('primer cofre en el viaje 2 con la pieza de boca ancha', () => {
  const p = P.nuevoPerfil(), r = { mundo: 'huerto', prof: 40, gemas: 1, mineral: 0, cofres: [], hallazgos: [], huevos: [], estrellas: [], cuenta: {} };
  P.aplicaViaje(p, datos, r); P.aplicaViaje(p, datos, r);
  assert.equal(p.cofres.madera, 1);
  assert.equal(B.abrirCofre(p).piezas[0].id, 'madriguero-dientes');
  assert.ok(B.cifras(PIEZAS.find((q) => q.id === 'madriguero-dientes')).da.some((t) => /Boca \+1[0-9]/.test(t)));
  assert.equal(B.mejorPara(p, 'dientes').id, 'madriguero-dientes'); assert.equal(B.recomendado(p).accion, 'equipar');
});

test('ritmo: ni se vuelca la colección con ahorros ni pasan más de 6 viajes sin pieza', () => {
  const p = abierto({ chatarra: 1e6, fichas: 500, cofres: { corazon: 100 } });
  B.abrirTodos(p); while (p.fichas > 0) R.girar(p);
  for (const q of PIEZAS) B.fabricar(p, q.id);
  assert.ok(Object.keys(p.piezas).length <= 16, Object.keys(p.piezas).length);
  const q = P.nuevoPerfil(); q.semilla = 4;
  const r = { mundo: 'huerto', prof: 60, gemas: 1, mineral: 0, cofres: [], hallazgos: [], huevos: [], estrellas: [], cuenta: {} };
  let seco = 0, peor = 0, n = 0;
  for (let v = 1; v <= 30; v++) {
    P.aplicaViaje(q, datos, r); B.abrirTodos(q);
    const m = Object.keys(q.piezas).length; seco = m > n ? 0 : seco + 1; peor = Math.max(peor, seco); n = m;
  }
  assert.ok(peor <= 6 && n >= 8 && n <= 14, `${n} ${peor}`);
});

test('con la colección templada el cofre da polvo estelar, mineral o aspecto', () => {
  const p = abierto({ piezas: Object.fromEntries(PIEZAS.map((q) => [q.id, { nivel: 4, copias: 1 }])), cofres: { corazon: 40 } }), tipos = new Set();
  const antes = p.chatarra;
  for (const q of B.abrirTodos(p).piezas) { tipos.add(q.premio.tipo); assert.equal(q.accion, q.premio.tipo); }
  assert.deepEqual([...tipos].sort(), ['aspecto', 'estelar', 'mineral']);
  assert.ok(p.estelar > 40 * 30 && p.ruleta.mineral > 0 && p.chatarra === antes);
  assert.equal(deserializa(serializa(p)).estelar, p.estelar);
});

test('ruleta: 100 000 giros dan las frecuencias anunciadas y nunca 10 sin especial', () => {
  const { pct, peorSinEspecial } = ruletaMuestra();
  for (const s of R.tabla(P.nuevoPerfil())) assert.ok(Math.abs(pct[s.sector] - s.real) < 0.5, `${s.sector} ${pct[s.sector]} ${s.real}`);
  assert.equal(peorSinEspecial, 9);
});

test('los especiales no se repiten, dan lo que falta y agotados pasan a gemas', () => {
  const p = abierto(), vistos = [];
  for (let i = 0; i < 1500; i++) { p.fichas = 1; p.botin.cupo = 6; const r = R.girar(p); if (r.sector === 'especial' && !r.premio.da.cofre) vistos.push(r.premio.id); }
  assert.equal(new Set(vistos).size, vistos.length);
  assert.equal(vistos.length, PIEZAS.filter((q) => !['mision', 'jefe'].includes(q.fuente)).length + Asp.lista(p).filter((a) => a.coste).length);
  assert.ok(Object.values(p.piezas).every((q) => q.copias === 1));
  assert.equal(R.tabla(p).find((s) => s.sector === 'especial').real, 0);
});

test('el precio de la ficha sube al comprar y baja viajando', () => {
  const p = abierto({ chatarra: 10000 });
  assert.equal(R.precioFicha(p), 150); R.comprarFicha(p); assert.equal(R.precioFicha(p), 210);
  for (let i = 0; i < 4; i++) P.aplicaViaje(p, datos, { mundo: 'huerto', prof: 10, gemas: 1, mineral: 0, cofres: [], hallazgos: [], huevos: [], estrellas: [], cuenta: {} });
  assert.equal(R.precioFicha(p), 150);
});

test('recargar entre girar y ver el premio no cambia nada ni repite la tirada', () => {
  const a = memoria(), g = creaGuardado({ almacen: a, pestana: 'a' });
  const p = g.carga(); Object.assign(p, { fichas: 2, semilla: 1234 }); g.guarda(p);
  const r = R.girar(p);
  const otro = creaGuardado({ almacen: a, pestana: 'b' }).carga();           // recarga sin haber animado
  assert.equal(serializa(otro), serializa(p)); assert.equal(otro.fichas, 1); assert.equal(otro.ruleta.giros, 1);
  assert.ok(r.ok);
});
test('el azar sale del perfil: recargar la misma partida repite el mismo cofre', () => {
  const p = abierto({ cofres: { corazon: 1 } }), copia = deserializa(serializa(p));
  assert.deepEqual(B.abrirCofre(p).piezas, B.abrirCofre(copia).piezas);
});

test('una partida de la versión 1 se migra sin perder nada', () => {
  const v1 = { ...P.nuevoPerfil(), v: 1, gemas: 500, viajes: 7, cofres: { madera: 2 } };
  for (const k of ['semilla', 'tiradas', 'botin', 'ruleta', 'mascota', 'aspectos', 'bazar', 'museo', 'totales']) delete v1[k];
  const p = deserializa(JSON.stringify(v1));
  assert.equal(p.v, 2); assert.equal(p.gemas, 500); assert.equal(p.cofres.madera, 2); assert.equal(p.ruleta.giros, 0);
  assert.ok(B.abrirCofre(p).ok);
});

test('un campo roto se arregla sin tirar la partida ni perder piezas; lo ajeno y lo cortado no entran', () => {
  const malas = [{ piezas: { 'topo-dientes': { nivel: 1, copias: 0 } } }, { piezas: { x: 7 } }, { cofres: { madera: -1 } }, { botin: null }, { botin: { garantia: [1] } }, { ruleta: 3 },
    { ruleta: { ganados: 'x' } }, { museo: 'huerto' }, { aspectos: { tenidos: 1 } }, { bazar: [] }, { mascota: 4 }, { totales: { topos: 'a' } }, { semilla: -3 }, { personaje: 'nadie' }, { mundos: { huerto: 5 } }];
  for (const m of malas) {
    const avisos = [], q = deserializa(JSON.stringify({ ...P.nuevoPerfil(), viajes: 9, gemas: 50, ...m }), avisos);
    assert.ok(q && q.gemas === 50 && q.viajes === 9 && avisos.length, JSON.stringify(m));
    for (const id of Object.keys(m.piezas || {})) assert.ok(q.piezas[id].copias >= 1);
    assert.deepEqual(deserializa(serializa(q), []), q);
  }
  const buena = serializa(Object.assign(P.nuevoPerfil(), { viajes: 9 }));
  for (const t of [buena.slice(0, 200), 'hola', '{}', '[1,2]', '{"v":1}', '{"nombre":"otra cosa","gemas":"x"}', '{"v":99,"viajes":3}', '']) assert.equal(deserializa(t), null, t);
});

test('pegar un código antiguo o ajeno nunca destruye la partida: la anterior queda apartada', () => {
  const a = memoria(), g = creaGuardado({ almacen: a, pestana: 'a' });
  g.carga(); const mia = Object.assign(P.nuevoPerfil(), { viajes: 40, ganado: 9000, gemas: 500, semilla: 11 }); g.guarda(mia);
  g.guarda(Object.assign(P.nuevoPerfil(), { viajes: 2, semilla: 11 }));                     // importar uno antiguo
  assert.equal(deserializa(JSON.parse(a.getItem('tragatierra.apartada')).text).viajes, 40);
  g.guarda(Object.assign(P.nuevoPerfil(), { viajes: 80, semilla: 99 }));                    // y otro de otra partida
  assert.equal(deserializa(JSON.parse(a.getItem('tragatierra.apartada')).text).viajes, 2);
  assert.equal(deserializa(JSON.parse(a.getItem('tragatierra.apartada.2')).text).viajes, 40);
});

test('una copia de la nube con un campo roto se repara y se ofrece; el original se conserva', async () => {
  const doc = { text: JSON.stringify({ ...P.nuevoPerfil(), viajes: 30, gemas: -5 }), dev: 'otro', savedAt: 1 };
  const a = memoria(), anotado = [], g = creaGuardado({ almacen: a, anota: (t) => anotado.push(t), nube: { cloudLoad: async () => doc, cloudSave: async () => true } });
  const otro = await g.arranca(g.carga());
  assert.equal(otro.viajes, 30); assert.equal(otro.gemas, 0);
  assert.equal(a.getItem('tragatierra.reparada'), doc.text); assert.match(anotado[0], /gemas/);
});

test('cada viaje presenta como mucho un sistema nuevo y la cola se acaba vaciando', () => {
  const p = P.nuevoPerfil(), abiertos = () => P.puestos(p).filter((s) => s.abierto).map((s) => s.id);
  const r = { mundo: 'huerto', prof: 90, gemas: 100, mineral: 3, cofres: ['madera', 'corazon'], hallazgos: ['dedal'], huevos: [], estrellas: [], cuenta: {}, gano: true, guardianCaido: true };
  let antes = abiertos();
  const orden = [];
  for (let i = 0; i < 40; i++) {
    const inf = P.aplicaViaje(p, datos, r), ahora = abiertos(), nuevos = ahora.filter((x) => !antes.includes(x));
    assert.ok(nuevos.length <= 1, `viaje ${i + 1}: ${nuevos}`);
    if (nuevos.length) { assert.equal(inf.sistema, nuevos[0]); orden.push(nuevos[0]); }
    antes = ahora;
  }
  assert.equal(orden.length, 6); assert.equal(orden[0], 'armeria'); assert.equal(P.colaSistemas(p).length, 0);
});

test('las piezas enseñan sus cifras', () => {
  const l = B.piezas(P.nuevoPerfil()), q = (id) => l.find((x) => x.id === id);
  assert.match(q('raiz-amuleto').contra, /\(Energía −\d/);
  assert.ok(l.filter((x) => /\d/.test(x.desc + x.contra)).length > 25);
  assert.equal(B.textoBono('iman', 0.05), 'Imán +5 %');
});

test('las acciones con datos raros no lanzan ni gastan', () => {
  const p = abierto(), s = serializa(p);
  for (const x of [undefined, null, 'nada', 5, {}]) for (const f of [B.abrirCofre, B.equipar, B.quitar, B.fundir, B.reciclar, B.marcar, B.fabricar, B.subir, R.elegirMineral, Mas.elegir, Baz.comprar, Asp.elegir, Asp.comprar, Mus.reclamar, Log.reclamar]) {
    if (f === Mas.elegir && x === null) continue;
    const r = f(p, x); assert.equal(r.ok, false, f.name + ' ' + x); assert.ok(typeof r.motivo === 'string' && r.motivo);
  }
  assert.equal(serializa(p), s);
});

test('puestos: en orden, con lo que falta', () => {
  const p = P.nuevoPerfil(), l = P.puestos(p);
  assert.deepEqual(l.filter((x) => x.abierto).map((x) => x.id), ['taller']);
  assert.ok(l.every((x) => x.abierto || (x.falta && x.avance >= 0 && x.avance < 1)));
  p.viajes = 40; p.cofres = { madera: 2 }; p.mascotas = { miga: { caricias: 0 } };
  assert.ok(P.puestos(p).every((x) => x.abierto));
});

test('el corazón repetido da cofre de cristal, no de corazón', () => {
  const p = P.nuevoPerfil(), r = { mundo: 'huerto', prof: 480, gemas: 1, mineral: 0, gano: true, guardianCaido: true, cofres: ['corazon'], hallazgos: [], huevos: [], estrellas: [], cuenta: {} };
  P.aplicaViaje(p, datos, r); assert.equal(p.cofres.corazon, 1); assert.equal(p.fichas, 3);
  P.aplicaViaje(p, datos, r); assert.equal(p.cofres.corazon, 1); assert.equal(p.cofres.cristal, 1);
});

// Cada conjunto, puesto entero y al máximo, en cada mundo, con dedo que suelta y vuelve a tocar.
test('las 48 piezas y los 24 efectos funcionan en los tres mundos sin romper nada ni superar topes', () => {
  for (const [i, c] of CONJUNTOS.entries()) for (const mundo of datos.MUNDOS) for (const n of [2, 4]) {
    const p = abierto({ piezas: todas(), mascotas: Object.fromEntries(MASCOTAS.map((m) => [m.id, { caricias: 0 }])), mascota: MASCOTAS[i % 4].id, album: ['dedal'], aliados: { miga: { nivel: 3, formas: {} } }, equipo: ['miga'] });
    for (const h of HUECOS.slice(0, n)) { p.piezas[`${c.id}-${h}`] = { nivel: 4, copias: 1 }; p.puesto[h] = `${c.id}-${h}`; }
    p.ruleta.mutacion = datos.MUTACIONES[i % datos.MUTACIONES.length].id;
    const V = creaViaje(P.configViaje(p, datos, { mundo: mundo.id, semilla: 100 + i }));
    assert.ok(V.st.opciones >= 1 && V.st.rad > 0.4 && V.st.vel > 1);
    V.apunta(7, 6);
    for (let t = 0; t < 4000 && V.fase !== 'fin'; t++) {
      if (V.fase === 'mutacion') V.elige(0);
      const u = t % 120;
      if (u > 100 && u < 112) V.suelta(); else { V.apunta(7 + Math.sin(t / 90) * 7, V.J.y + (u > 60 && u < 80 ? 0.1 : 5)); V.mueveDedo(); }
      V.J.e = Math.max(V.J.e, t < 3000 ? 8 : -1); V.paso(PASO);
      assert.ok(Number.isFinite(V.J.x + V.J.y + V.J.e + V.gan), `${c.id} ${mundo.id} paso ${t}`);
    }
  }
});

test('colección simulada: menos del 60 % de repetidas en la primera mitad y nadie se atasca', () => {
  let rep = 0, total = 0;
  for (let s = 1; s <= 60; s++) { const { m } = simula({ viajes: 200, semilla: s }); rep += m.repMitad; total += m.sacadasMitad; assert.equal(m.halladas, 48); }
  assert.ok(rep / total < 0.6, rep / total);
});


test('el primer cofre de hierro llega como tarde en el viaje 8, una sola vez', () => {
  const p = P.nuevoPerfil(), r = { mundo: 'huerto', prof: 40, gemas: 1, mineral: 0, cofres: ['madera'], hallazgos: [], huevos: [], estrellas: [], cuenta: {} };
  for (let i = 1; i <= 20; i++) { P.aplicaViaje(p, datos, r); assert.equal(p.cofres.hierro || 0, i >= 8 ? 1 : 0, 'viaje ' + i); }
  const q = P.nuevoPerfil(); P.aplicaViaje(q, datos, { ...r, cofres: ['cristal'] });
  for (let i = 0; i < 12; i++) P.aplicaViaje(q, datos, r);
  assert.equal(q.cofres.hierro || 0, 0);
});

test('recta final: pieza buscada a la vista, segura tras 10 viajes y a mitad de precio al fabricar', () => {
  const p = abierto({ piezas: todas() });
  for (const id of ['cerero-linterna', 'topo-dientes', 'raiz-coraza']) delete p.piezas[id];
  assert.ok(B.fijarObjetivo(p, 'raiz-coraza').ok); assert.ok(!B.fijarObjetivo(p, 'topo-coraza').ok);
  p.botin.sinNueva = 10; assert.equal(B.objetivo(p).seguroEn, 0);
  assert.equal(B.costeFabricar(p, 'raiz-coraza').chatarra, 140);
  p.cofres = { madera: 1 };
  assert.equal(B.abrirCofre(p).piezas[0].id, 'raiz-coraza');
  assert.ok(B.objetivo(p) && B.objetivo(p).id !== 'raiz-coraza');
  assert.ok(deserializa(serializa(p)));
});

test('Presión por mundo: solo en planetas despiertos, se guarda y llega al viaje; las partidas viejas la conservan', () => {
  const p = P.nuevoPerfil();
  assert.ok(!P.elegirPresion(p, 3).ok); assert.ok(P.elegirPresion(p, 0).ok); delete p.presion.huerto;
  p.ajustes.presion = 2; p.mundos = { huerto: { record: 90, corazon: true, viajes: 1 }, cristal: { record: 0, corazon: true, viajes: 0 } };
  assert.equal(P.configViaje(p, datos).presion, 2);                       // ajuste antiguo
  assert.ok(P.elegirPresion(p, 5).ok); assert.ok(!P.elegirPresion(p, 6).ok); assert.ok(!P.elegirPresion(p, 1.5).ok);
  assert.equal(P.configViaje(p, datos).presion, 5); assert.equal(P.configViaje(p, datos, { mundo: 'cristal' }).presion, 2);
  assert.equal(deserializa(serializa(p)).presion.huerto, 5);
  const viejo = JSON.parse(serializa(p)); delete viejo.presion; viejo.v = 1;
  assert.deepEqual(deserializa(JSON.stringify(viejo)).presion, {});
  assert.equal(deserializa(serializa({ ...p, presion: { huerto: 9 } })).presion.huerto, 5);
});

test('retos voluntarios: se ponen y se quitan, se guardan y pagan más', () => {
  const p = P.nuevoPerfil(), id = datos.SELLOS[0].id;
  assert.equal(P.alternarSello(p, datos, id).activo, true);
  assert.deepEqual(P.configViaje(deserializa(serializa(p)), datos).sellos.map((s) => s.id), [id]);
  assert.ok(P.retos(p, datos)[0].activo);
  assert.equal(P.alternarSello(p, datos, id).activo, false); assert.equal(p.sellos.length, 0);
  assert.ok(!P.alternarSello(p, datos, 'nada').ok);
});

test('los atajos piden el récord de su propio mundo', () => {
  const p = P.nuevoPerfil(); p.mundos = { huerto: { record: 999, corazon: true, viajes: 1 } };
  const a = () => P.catalogo(p, datos).find((x) => x.id === 'cristal-atajo1');
  assert.equal(a().estado, 'bloqueado');
  p.mundos.cristal = { record: 160, corazon: false, viajes: 1 };
  assert.notEqual(a().estado, 'bloqueado');
});

test('el plus de mineral de la Presión exige el corazón y los retos pagan mineral o fichas', () => {
  const r = { mundo: 'huerto', prof: 90, gemas: 100, mineral: 20, jornal: 4, desenterrado: 8, presion: 4, gano: false, cofres: [], hallazgos: [], huevos: [], estrellas: [], cuenta: {} };
  const p = P.nuevoPerfil(); assert.equal(P.aplicaViaje(p, datos, { ...r }).mineral, 12); assert.equal(p.minerales.ambar, 12);
  assert.equal(P.aplicaViaje(P.nuevoPerfil(), datos, { ...r, gano: true, guardianCaido: true }).mineral, 20);
  const q = P.nuevoPerfil(); q.sellos = ['sello-hambre', 'sello-solo'];
  const inf = P.aplicaViaje(q, datos, { ...r, presion: 0 });
  assert.equal(inf.retoMineral, 8); assert.equal(inf.mineral, 28); assert.equal(inf.retoFichas, 1);
  assert.ok(P.configViaje(q, datos).sellos.every((s) => s.premio === 0));
  q.mundos.huerto.record = 300;
  assert.equal(P.aplicaViaje(q, datos, { ...r, prof: 20 }).retoFichas, undefined);
  assert.ok(P.retos(q, datos).every((s) => s.paga && s.premio === undefined));
});

test('viaje sin cofre de pieza: cajas de chatarra decididas antes de salir; lo que parece cofre abre como cofre', () => {
  const p = P.nuevoPerfil(); p.viajes = 5; p.botin.ultimoCofre = 5;
  assert.ok(P.configViaje(p, datos, { semilla: 1 }).caja);
  for (const caja of [true, false]) {
    const vistos = new Set();
    for (let s = 1; s <= 12; s++) {
      if (!caja) p.botin.ultimoCofre = 0; else p.botin.ultimoCofre = 5;
      const V = creaViaje(P.configViaje(p, datos, { semilla: s }));
      const mira = () => { for (let r = Math.max(0, V.J.y - 2 | 0); r < V.J.y + 14; r++) for (let c = 0; c < 15; c++) { const id = V.reg.tipos[V.g.ver(c, r)]?.id || ''; if (/^(cofre|caja)_/.test(id)) vistos.add(id); } };
      const bot = creaBot('bueno', s);
      for (let i = 0; i < 6000 && V.fase !== 'fin'; i++) { if (V.fase === 'mutacion') { V.elige(0); continue; } bot(V); V.J.e = V.J.emax; V.paso(PASO); if (i % 10 === 0) mira(); }
    }
    assert.ok(vistos.size > 0);
    assert.ok([...vistos].every((id) => (caja ? !/cofre_(madera|hierro)/.test(id) : !id.startsWith('caja_'))), [...vistos].join());
  }
  const antes = p.chatarra, informe = P.aplicaViaje(p, datos, { mundo: 'huerto', prof: 40, gemas: 1, mineral: 0, chatarra: 30, cofres: [], hallazgos: [], huevos: [], estrellas: [], cuenta: {} });
  assert.equal(p.chatarra, antes + 30); assert.equal(informe.chatarra, 30);
});
