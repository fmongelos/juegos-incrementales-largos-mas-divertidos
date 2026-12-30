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
