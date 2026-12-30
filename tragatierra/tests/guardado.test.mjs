import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import { creaGuardado, serializa, deserializa, CLAVE, parejaNube } from '../src/meta/guardado.js';
import { creaViaje, PASO } from '../src/motor/viaje.js';

const memoria = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const nubeFalsa = (inicial = null) => { const n = { doc: inicial, escrituras: 0, async cloudLoad() { return n.doc; }, async cloudSave(r) { n.doc = r; n.escrituras++; return true; } }; return n; };
const reg = (p, dev = 'otro') => ({ text: serializa(p), savedAt: 1, progress: 0, dev });
const con = (o) => Object.assign(P.nuevoPerfil(), o);

test('guarda y carga', () => {
  const a = memoria(), g = creaGuardado({ almacen: a, pestana: 'a' });
  g.carga(); g.guarda(con({ gemas: 77 }));
  assert.equal(creaGuardado({ almacen: a, pestana: 'b' }).carga().gemas, 77);
});
test('una partida ilegible se aparta, no se destruye', () => {
  const a = memoria(); a.setItem(CLAVE, '{"v":99}');
  const avisos = [], g = creaGuardado({ almacen: a, avisa: (t) => avisos.push(t) });
  g.guarda(g.carga());
  assert.equal(a.getItem('tragatierra.ilegible'), '{"v":99}');
  assert.equal(avisos.length, 1);
});
test('un campo malo se arregla y se anota; campos ausentes se completan', () => {
  const avisos = [];
  assert.equal(deserializa(JSON.stringify(con({ gemas: -1, viajes: 7 })), avisos).gemas, 0);
  assert.deepEqual(avisos, ['gemas']);
  assert.equal(deserializa(JSON.stringify(con({ gemas: 'x', viajes: 7 }))).viajes, 7);
  assert.equal(deserializa('{"v":1,"gemas":3}').viajes, 0);
});
test('solo guarda la última pestaña', () => {
  const a = memoria(); let pasiva = 0;
  const g1 = creaGuardado({ almacen: a, pestana: 'a', pasiva: () => pasiva++ }), g2 = creaGuardado({ almacen: a, pestana: 'b' });
  g1.carga(); g2.carga(); g2.guarda(con({ gemas: 5 }));
  assert.equal(g1.guarda(con({ gemas: 0 })), false);
  assert.equal(pasiva, 1);
  assert.equal(g2.carga().gemas, 5);
});
test('nube: relee antes de escribir y pregunta si otro dispositivo la cambió', async () => {
  const n = nubeFalsa(), preguntas = [];
  let t = 0;
  const g = creaGuardado({ almacen: memoria(), nube: n, ahora: () => (t += 60000), conflicto: async (l, s) => { preguntas.push(s.viajes); return 'nube'; } });
  const p = g.carga();
  await g.arranca(p); p.gemas = 1; await g.sincroniza(p);
  assert.equal(n.escrituras, 1);
  n.doc = reg(con({ viajes: 9, ganado: 100 }));
  p.gemas = 2;
  const otro = await g.sincroniza(p);
  assert.equal(otro.viajes, 9); assert.deepEqual(preguntas, [9]); assert.equal(n.escrituras, 1);
});
test('nube: dispositivo nuevo adopta la copia; copia corrupta o caída no se toca', async () => {
  const g = creaGuardado({ almacen: memoria(), nube: nubeFalsa(reg(con({ viajes: 3 }))) });
  assert.equal((await g.arranca(g.carga())).viajes, 3);
  for (const doc of [{ text: 'basura', dev: 'x' }, false]) {
    const n = nubeFalsa(doc), h = creaGuardado({ almacen: memoria(), nube: n });
    const p = h.carga(); await h.arranca(p); p.gemas = 4; await h.sincroniza(p, true);
    assert.equal(n.escrituras, 0);
  }
});
test('sin window.claude no hay nube ni errores', async () => {
  assert.equal(await parejaNube(undefined).cloudLoad(), undefined);
});
test('un viaje interrumpido paga lo comido, una sola vez, tras guardar y matar', () => {
  const a = memoria(), g = creaGuardado({ almacen: a, pestana: 'a' });
  const p = g.carga(), V = creaViaje(P.configViaje(p, datos, { semilla: 3 }));
  for (let i = 0; i < 600; i++) { V.apunta(7.5, V.J.y + 4); V.paso(PASO); }
  p.enCurso = V.resumen(); g.guarda(p);
  assert.ok(p.enCurso.gemas > 0);
  const h = creaGuardado({ almacen: a, pestana: 'b' }), q = h.carga();
  const informe = P.recuperaViaje(q, datos);
  assert.ok(q.gemas >= informe.gemas && informe.gemas > 0);
  h.guarda(q);
  const r = creaGuardado({ almacen: a, pestana: 'c' }).carga();
  assert.equal(P.recuperaViaje(r, datos), null);
  assert.equal(r.gemas, q.gemas);
});
