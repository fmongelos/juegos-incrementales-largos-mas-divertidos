import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import { creaViaje, PASO, TECHO_ALIADOS, TECHO_VALOR, statsBase } from '../src/motor/viaje.js';
import { juega } from '../tools/bot.mjs';

const cfg = (extra = {}, semilla = 5) => { const p = P.nuevoPerfil(); Object.assign(p, extra); return P.configViaje(p, datos, { semilla }); };
const conAliados = { aliados: { miga: { nivel: 6, formas: {} }, pelusa: { nivel: 6, formas: {} } }, equipo: ['miga', 'pelusa'], arbol: { manada: 1 }, huevos: [] };

test('misma semilla, mismo viaje', () => {
  assert.deepEqual(juega(cfg(), 'bueno'), juega(cfg(), 'bueno'));
});
test('ningún viaje se cuelga y todos pagan', () => {
  for (let s = 1; s <= 12; s++) for (const t of ['bueno', 'torpe', 'nada']) {
    const r = juega(cfg({}, s), t);
    assert.ok(!r.colgado && r.gemas >= 0 && Number.isFinite(r.gemas), t + s);
  }
});
test('los aliados aportan como máximo el 35 %', () => {
  for (let s = 1; s <= 8; s++) for (const t of ['bueno', 'torpe', 'quieto', 'nada']) {
    const r = juega(cfg(conAliados, s), t);
    assert.ok(r.comidoAliado <= TECHO_ALIADOS * r.comido + 1e-9, `${t} ${s}: ${r.comidoAliado / r.comido}`);
  }
});
test('sin dedo se gana muy poco', () => {
  const media = (t) => { let s = 0; for (let i = 1; i <= 8; i++) s += juega(cfg(conAliados, i), t).gemas; return s; };
  const bueno = media('bueno');
  assert.ok(media('nada') < bueno * 0.15);
  assert.ok(media('quieto') < bueno * 0.35);
});
test('todas las mejoras juntas no pasan de x8 por celda', () => {
  const st = statsBase();
  for (const n of datos.ARBOL) n.mods(st, n.max);
  assert.ok(st.valor * st.gorda <= TECHO_VALOR);
  const V = creaViaje({ ...cfg(), mejoras: [{ def: { mods: (s) => { s.valor = 50; s.gorda = 9; } }, nivel: 1 }] });
  assert.ok(V.st.valor * V.st.gorda <= TECHO_VALOR + 1e-9);
});
test('cada nivel del árbol cambia algo', () => {
  for (const n of datos.ARBOL) for (let l = 1; l <= n.max; l++) assert.notEqual(n.efecto(l), n.efecto(l - 1), n.id);
});
test('el guardián cae con raíces o rocas y se llega al corazón', () => {
  const arbol = {}; for (const n of datos.ARBOL) arbol[n.id] = n.max;
  let gana = 0;
  for (let s = 1; s <= 6; s++) gana += juega(cfg({ arbol, huevos: [], atajos: { 'huerto-atajo2': true } }, s), 'bueno').gano ? 1 : 0;
  assert.ok(gana >= 4, 'gana ' + gana);
});
test('una mutación pausa, se elige y puede evolucionar', () => {
  const V = creaViaje(cfg());
  V.apunta(7, 6); V.barra = 1e9; V.paso(PASO);
  assert.equal(V.fase, 'mutacion');
  const t = V.t; V.paso(PASO); assert.equal(V.t, t);
  for (const id of ['mandibula', 'dientes']) { V.fase = 'mutacion'; V.opciones = [datos.MUTACIONES.find((m) => m.id === id)]; assert.ok(V.elige(0)); }
  assert.equal(V.cuenta.evoluciones, 1);
});
test('el huevo de Miga nace como tarde en el tercer viaje', () => {
  const p = P.nuevoPerfil();
  for (let i = 1; i <= 3; i++) P.aplicaViaje(p, datos, juega(P.configViaje(p, datos, { semilla: i }), 'nada'));
  assert.ok(p.aliados.miga && p.equipo.includes('miga'));
});
test('tras el primer viaje siempre se puede comprar algo', () => {
  for (const t of ['nada', 'torpe', 'bueno']) {
    const p = P.nuevoPerfil(); P.aplicaViaje(p, datos, juega(P.configViaje(p, datos, { semilla: 2 }), t));
    assert.ok(P.catalogo(p, datos).some((a) => a.estado === 'comprable'), t);
  }
});
test('cofres, piezas y bonos encajan sin tocar el motor', () => {
  const pieza = { id: 'x', ranura: 'dientes', mods: (st) => { st.iman += 2; } };
  const V = creaViaje({ ...cfg(), piezas: [{ def: pieza, nivel: 1 }], bonos: { velocidad: 0.1, iman: 0.5 } });
  assert.equal(V.st.iman, 3.5); assert.ok(Math.abs(V.st.vel - 3.41) < 1e-9);
  let tipo = null; V.bus.on('cofre', (t) => { tipo = t; });
  V.apunta(7, 6); V.g.pon(7, 2, 'cofre_hierro'); assert.ok(V.rompe(7, 2));
  assert.equal(tipo, 'hierro'); assert.deepEqual(V.resumen().cofres, ['hierro']);
});
test('un mundo generado puede combinar dos reglas', () => {
  let a = 0, b = 0;
  const c = cfg(); c.mundo = { ...c.mundo, id: 'planeta:1', regla: undefined, reglas: [{ porPaso: () => a++ }, { porPaso: () => b++ }] };
  const V = creaViaje(c); V.apunta(7, 6); V.paso(PASO);
  assert.ok(a === 1 && b === 1);
});
test('números muy grandes se leen', async () => {
  const { fmt } = await import('../src/meta/numeros.js');
  assert.equal(fmt(1234), '1234'); assert.equal(fmt(12345), '12,3 k'); assert.equal(fmt(4.5e6), '4,5 M'); assert.equal(fmt(3e15), '3 aa'); assert.ok(fmt(1e290).length < 10);
});
