import test from 'node:test';
import assert from 'node:assert/strict';
import { vacios, porMinuto } from '../tools/abuso.mjs';

test('cien viajes abandonados al segundo no dan nada', () => {
  assert.deepEqual(vacios(100), { viajes: 0, cofres: 0, piezas: 0, aliados: 0, mascotas: 0, oficio: 0 });
});

test('cortar el viaje nunca rinde más mineral por minuto que terminarlo', () => {
  for (const nivel of [4, 9]) {
    const entero = porMinuto(300, { nivel });
    for (const seg of [8, 20, 30, 45]) assert.ok(porMinuto(seg, { nivel }) <= entero * 1.02, `nivel ${nivel}, ${seg} s: ${porMinuto(seg, { nivel })} > ${entero}`);
  }
});

test('la Fragua traga gemas sin fin, cada vez más cara, y nunca deja saldo negativo', async () => {
  const datos = (await import('../src/datos/index.js')).default, P = await import('../src/meta/progreso.js');
  const p = P.nuevoPerfil(); p.gemas = 1e7;
  let antes = 0, n = 0;
  for (;;) { const c = P.fragua(p, datos)[0].coste, r = P.forjar(p, datos, 'ambar'); if (!r.ok) break; assert.ok(c > antes); antes = c; n++; }
  assert.ok(n > 10 && n < 80 && p.gemas >= 0 && p.minerales.ambar === 2 * n);
  assert.equal(P.fragua(p, datos).find((x) => x.id === 'prisma').abierto, false);
});

test('las mutaciones y días especiales se abren con los viajes', async () => {
  const datos = (await import('../src/datos/index.js')).default, P = await import('../src/meta/progreso.js');
  const p = P.nuevoPerfil();
  assert.equal(P.configViaje(p, datos, { semilla: 1 }).evento, null);
  const antes = P.configViaje(p, datos, { semilla: 1 }).mutaciones.length;
  const { DESDE } = await import('../src/datos/calendario.js');     // el calendario manda sobre cuándo se abre cada día
  p.viajes = DESDE.evento.cadena;
  const c = P.configViaje(p, datos, { semilla: 1 });
  assert.equal(c.evento.id, 'cadena');
  assert.ok(c.mutaciones.length > antes);
});
