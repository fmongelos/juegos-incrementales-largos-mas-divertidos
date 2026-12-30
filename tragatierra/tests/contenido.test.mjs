import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import { creaViaje, JORNAL } from '../src/motor/viaje.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';
import { juega } from '../tools/bot.mjs';

const mundo = (id) => datos.MUNDOS.find((m) => m.id === id);
const viaje = (id, extra = {}) => { const V = creaViaje({ mundo: mundo(id), personaje: datos.PERSONAJES[0], semilla: 7, ...extra }); V.apunta(7.5, 30); V.paso(); return V; };

test('lo propio de cada mundo se genera al bajar (raíces, topos, cristales, cera, miel)', () => {
  for (const [id, celdas] of [['huerto', ['raiz']], ['cristal', ['cristal_r', 'estalactita', 'cristal_negro']], ['panal', ['cera', 'miel']]]) {
    const V = viaje(id), vistas = new Set();
    for (let r = 20; r < 460; r += 100) { V.g.asegurar(r + 100); for (let y = r; y < r + 100; y++) for (let c = 0; c < 15; c++) vistas.add(V.reg.tipos[V.g.ver(c, y)].id); }
    for (const c of celdas) assert.ok(vistas.has(c), id + ' sin ' + c);
  }
  const V = viaje('huerto'); V.g.asegurar(400);
  assert.ok(V.g.apariciones.some((a) => a.tipo === 'topo'), 'sin topos');
});
test('los cristales del mismo color se parten en cadena', () => {
  const V = viaje('cristal');
  for (let c = 2; c < 12; c++) { V.ctx.pon(c, 30, 'cristal_a'); V.ctx.pon(c, 31, 'tierra'); V.ctx.pon(c, 29, 'tierra'); }
  V.ctx.rompe(2, 30);
  for (let i = 0; i < 200; i++) V.paso();
  assert.equal(V.ctx.leer(11, 30), 'vacio');
  assert.ok(V.cuenta.resonancia >= 10);
});
test('al guardián se le puede retar siempre; sin la fuerza recomendada aguanta más', () => {
  const todo = datos.ARBOL.filter((n) => !n.mundo).map((def) => ({ def, nivel: def.max }));
  const vida = (mejoras) => {
    const V = viaje('huerto', { mejoras });
    V.J.y = V.J.max = V.g.fondo - 20; V.g.asegurar(V.g.fondo); V.J.e = 99; V.paso();
    return V.guardian.vidaMax;
  };
  assert.ok(vida([]) > vida(todo));
});
test('cofres: cerca de 0,8 por viaje y a la vista', () => {
  let n = 0, vistos = 0;
  for (let s = 1; s <= 30; s++) {
    const p = nuevoPerfil(), cfg = configViaje(p, datos, { semilla: s });
    const r = juega(cfg, 'bueno'); n += r.cofres.length; vistos++;
  }
  assert.ok(n / vistos > 0.4 && n / vistos < 1.6, 'cofres/viaje ' + n / vistos);
});
test('el jornal de mineral no se paga a quien no juega', () => {
  const p = nuevoPerfil();
  assert.equal(juega(configViaje(p, datos, { semilla: 3 }), 'nada').jornal, 0);
  assert.ok(juega(configViaje(p, datos, { semilla: 3 }), 'bueno').jornal >= JORNAL.base);
  const r = juega(configViaje(p, datos, { semilla: 3 }), 'bueno');
  assert.ok(r.mineral > r.jornal, 'el mineral se gana jugando');
});

test('al llegar al guardián salta guardian_llega en cada mundo', () => {
  for (const m of datos.MUNDOS) {
    const V = creaViaje(configViaje(nuevoPerfil(), datos, { mundo: m.id, semilla: 1 }));
    const avisos = [];
    V.bus.on('guardian_llega', (pide, llevas) => avisos.push([pide, llevas]));
    V.apunta(7, 6); V.paso(1 / 60);
    V.g.asegurar(V.g.fondo);
    V.J.y = V.J.max = V.g.fondo - V.mundo.guardian.filas - 1;
    V.apunta(7, V.J.y + 3);
    for (let i = 0; i < 5; i++) V.paso(1 / 60);
    assert.deepEqual(avisos, [[V.mundo.recomienda, 0]], m.id);
    assert.ok(V.guardian, m.id);
  }
});
