import test from 'node:test'; import assert from 'node:assert/strict';
import { creaGuardado, CLAVE } from '../src/meta/guardado.js'; import { nuevoPerfil } from '../src/meta/progreso.js';
const almacenDe = (m = new Map()) => ({ m, getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } });
const reg = (o) => JSON.stringify({ text: JSON.stringify({ ...nuevoPerfil(), ...o }), savedAt: 1, progress: 0 });
test('una semilla de 32 bits se guarda y se vuelve a leer', () => {
  const almacen = almacenDe(), p = { ...nuevoPerfil(), viajes: 5, gemas: 77, semilla: 4294967295 };
  creaGuardado({ almacen }).guarda(p);
  const q = creaGuardado({ almacen }).carga();
  assert.equal(q.semilla, 4294967295); assert.equal(q.gemas, 77);
});
test('una partida apartada por error vuelve si va más avanzada, y no reaparece', () => {
  const almacen = almacenDe(); almacen.setItem('tragatierra.ilegible', reg({ viajes: 9, gemas: 900, semilla: 4e9 })); almacen.setItem(CLAVE, reg({ viajes: 1, gemas: 3 }));
  assert.equal(creaGuardado({ almacen }).carga().gemas, 900);
  assert.equal(JSON.parse(JSON.parse(almacen.getItem('tragatierra.apartada')).text).gemas, 3);
  assert.equal(almacen.getItem('tragatierra.ilegible'), null);
  assert.equal(creaGuardado({ almacen }).carga().gemas, 900);
});
test('una copia menos avanzada o rota no pisa la partida en uso', () => {
  const almacen = almacenDe(); almacen.setItem('tragatierra.ilegible', reg({ viajes: 1 })); almacen.setItem('tragatierra.ilegible.2', '{roto'); almacen.setItem(CLAVE, reg({ viajes: 4, gemas: 40 }));
  assert.equal(creaGuardado({ almacen }).carga().gemas, 40);
});
