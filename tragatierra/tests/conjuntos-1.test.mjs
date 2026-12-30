// La medida larga de equilibrio de conjuntos, partida en cuatro archivos para que corran a la vez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONJUNTOS } from '../src/datos/sistemas.js';
import { mideEquipo } from '../tools/botin.mjs';

test('ningún conjunto puesto dispara las gemas ni resta (media de los tres mundos, motor real), parte 1 de 4', () => {
  for (const c of CONJUNTOS.filter((_, i) => i % 4 === 0)) {
    const mide = (semillas) => ['huerto', 'cristal', 'panal'].reduce((s, mundo) => s + mideEquipo(c.id, { mundo, semillas }), 0) / 3;
    // Grutas paga a rachas (±10 % con pocas semillas): lo que sale del margen se confirma con el triple de viajes.
    let v = mide(40);
    if (!(v < 14 && v > -6)) v = mide(120);
    assert.ok(v < 14 && v > -6, `${c.id} ${v.toFixed(1)} %`);
  }
});
