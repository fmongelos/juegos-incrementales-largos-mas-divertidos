// La medida larga de equilibrio de conjuntos, partida en dos archivos para que corran a la vez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONJUNTOS } from '../src/datos/sistemas.js';
import { mideEquipo } from '../tools/botin.mjs';

test('ningún conjunto puesto dispara las gemas ni resta (media de los tres mundos, motor real), mitad 1', () => {
  for (const c of CONJUNTOS.filter((_, i) => i % 2 === 0)) {
    const v = ['huerto', 'cristal', 'panal'].reduce((s, mundo) => s + mideEquipo(c.id, { mundo, semillas: 48 }), 0) / 3;
    assert.ok(v < 14 && v > -6, `${c.id} ${v.toFixed(1)} %`);
  }
});
