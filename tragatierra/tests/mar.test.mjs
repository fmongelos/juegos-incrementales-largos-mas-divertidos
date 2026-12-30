import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import { conProximos, PROXIMOS } from '../src/datos/proximos.js';
import { creaViaje } from '../src/motor/viaje.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';
import { juega } from '../tools/bot.mjs';

const todo = conProximos(datos), mar = PROXIMOS[0].mundo;
const cfg = (semilla, niveles = 0) => {
  const p = nuevoPerfil(); p.huevos = [];
  p.mundos.panal = { record: 540, corazon: true, viajes: 40 };
  for (const n of todo.ARBOL) if (n.mundo !== 'mar' || niveles) p.arbol[n.id] = n.mundo === 'mar' ? Math.min(n.max, niveles) : n.max;
  return configViaje(p, todo, { mundo: 'mar', semilla });
};
const viaje = () => { const V = creaViaje(cfg(5)); V.apunta(7.5, 8); V.paso(); return V; };
const caja = (V, y0) => { for (let y = y0; y < y0 + 8; y++) for (let x = 0; x < 15; x++) V.ctx.pon(x, y, x === 0 || x === 14 || y === y0 + 7 ? 'muro' : 'vacio'); };

test('cerrado: el juego no lo incluye mientras activo sea false', () => {
  assert.equal(mar.activo, false);
  for (const l of [datos.MUNDOS.map((m) => m.id), datos.MISIONES.map((m) => m.mundo)]) assert.ok(!l.includes('mar'));
  assert.ok(!datos.ARBOL.some((n) => n.mundo === 'mar'));
});
test('completo: 4 estratos, 6 escenas, 7 mutaciones, 14 misiones, ids sin repetir', () => {
  const P = PROXIMOS[0];
  assert.equal(mar.estratos.length, 4); assert.equal(mar.escenas.lista.length, 6);
  assert.equal(P.mutaciones.length, 7); assert.equal(P.misiones.length, 14);
  for (const e of mar.escenas.lista) for (const l of e.mapa) assert.ok(l.length <= 13, e.id);
  for (const l of [todo.ARBOL, todo.MUTACIONES, todo.MISIONES]) assert.equal(new Set(l.map((x) => x.id)).size, l.length);
  assert.ok(P.arbol.reduce((s, n) => s + n.max, 0) >= mar.recomienda);
  for (const m of P.misiones) assert.ok(m.estrellas.every((s) => s && s.premio), m.id);
});
test('el agua cae por los huecos, no se pierde y abre las almejas', () => {
  const V = viaje(); caja(V, 4);
  for (let x = 5; x < 9; x++) V.ctx.pon(x, 4, 'agua');
  V.ctx.pon(4, 10, 'almeja');
  for (let i = 0; i < 300; i++) { V.J.x = 12; V.J.y = 6; V.J.e = 30; V.paso(); }
  let abajo = 0, arriba = 0;
  for (let x = 1; x < 14; x++) { if (V.ctx.leer(x, 10) === 'agua') abajo++; if (V.ctx.leer(x, 4) === 'agua') arriba++; }
  assert.equal(arriba, 0); assert.ok(abajo === 4, 'abajo ' + abajo);
  assert.equal(V.cuenta.almejas, 1);
});
test('sin aire se gasta más, y una burbuja lo devuelve', () => {
  const V = viaje();
  V.aliento = 0; V.ctx.pon(7, 30, 'burbuja'); V.ctx.rompe(7, 30);
  assert.ok(V.aliento > 5); assert.equal(V.cuenta.burbujas, 1);
});
test('jugadores simulados: bajan sin colgarse y el Capitán cae', () => {
  let ganados = 0;
  for (let s = 1; s <= 6; s++) {
    const r = juega(cfg(s, 9), 'bueno');
    assert.ok(!r.colgado); assert.ok(r.prof > 150, 'prof ' + r.prof);
    ganados += r.cuenta.guardian;
  }
  assert.ok(ganados >= 2, 'guardián vencido ' + ganados + '/6');
});
