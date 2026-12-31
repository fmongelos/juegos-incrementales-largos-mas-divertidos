import test from 'node:test';
import assert from 'node:assert/strict';
import { vacios, porMinuto } from '../tools/abuso.mjs';

test('cien viajes abandonados al segundo no dan nada', () => {
  assert.deepEqual(vacios(100), { viajes: 0, cofres: 0, piezas: 0, aliados: 0, mascotas: 0, oficio: 0 });
});

// Desde el loop 7 lo comido es tuyo entero al salir (sin premio por hondura). Salir al poco no compensa; salir
// a media bajada puede rendir hasta un 25 % más por minuto: se acepta a cambio de una regla que se entiende.
test('entrar y salir al momento nunca rinde más que terminar, y a media bajada poco más', () => {
  for (const nivel of [4, 9]) {
    const entero = porMinuto(300, { nivel });
    for (const seg of [1, 3, 8, 20, 30, 45]) assert.ok(porMinuto(seg, { nivel }) <= entero * (seg <= 8 ? 1.02 : 1.25), `nivel ${nivel}, ${seg} s: ${porMinuto(seg, { nivel })} > ${entero}`);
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

