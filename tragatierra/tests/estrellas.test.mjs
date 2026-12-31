import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';

const completo = () => {
  const p = nuevoPerfil(); p.huevos = []; p.viajes = 100;
  for (const m of datos.MUNDOS) p.mundos[m.id] = { record: m.profundo - 40, corazon: true, viajes: 30 };
  return p;
};
const anda = (V, seg) => { for (let i = 0; i < seg * 60 && V.fase !== 'fin'; i++) { if (V.fase === 'mutacion') V.elige(0); V.apunta(V.J.x, V.J.y + 4); V.mueveDedo(); V.paso(PASO); } };

test('salir al aterrizar de un atajo no da ni una estrella', () => {
  for (const m of datos.MUNDOS) for (const a of m.atajos) for (let s = 1; s <= 8; s++) {
    const p = completo(); p.cartas = { canon: m.atajos.indexOf(a) + 4 };     // v4: el atajo es la tarjeta Cañón
    const V = creaViaje(configViaje(p, datos, { mundo: m.id, semilla: s }));
    for (let i = 0; i < 900 && !V.aterrizado; i++) { V.apunta(V.J.x, V.J.y + 4); V.mueveDedo(); V.paso(PASO); }
    assert.ok(V.aterrizado, a.id);
    V.abandona();
    assert.deepEqual(V.resumen().estrellas, [], a.id + ' semilla ' + s);
  }
});
test('el imán duerme mientras un ayuno sigue vivo y despierta al romperlo', () => {
  const p = nuevoPerfil(); p.arbol.iman = 4; p.meta = { ref: 'h-ayuno0', hay: 0, viajes: 0, saltadas: [] };     // v4: el ayuno vive si es la meta
  const V = creaViaje(configViaje(p, datos, { mundo: 'huerto', semilla: 2 }));
  V.apunta(7.5, 8); V.paso();
  const pon = () => { V.ctx.pon(2, 9, 'gema'); V.J.x = 4.5; V.J.y = 9.5; for (let i = 0; i < 30; i++) V.ctx.atrae(4.5, 9.5, V.st.iman, 1); return V.ctx.leer(2, 9); };
  assert.equal(pon(), 'gema');
  V.cuenta.gemas = 500;
  assert.equal(pon(), 'vacio');
});
test('con la estrella de la cámara oculta pendiente, la cámara sale en todos los viajes', () => {
  for (let viajes = 0; viajes < 4; viajes++) {
    const p = completo(); for (const m of datos.MUNDOS) {
      p.mundos[m.id].viajes = viajes;
      const x = datos.MISIONES.filter((q) => q.mundo === m.id).flatMap((q) => q.estrellas.map((e, i) => [q, e, i])).find(([, e]) => e.como?.busca === 'porAbajo' && e.como.aliados === undefined);
      if (!x) continue;                                                      // en el Panal esa meta pide aliados y v4 no la ofrece
      p.mundo = m.id; p.meta = { ref: x[0].id + x[2], hay: 0, viajes: 0, saltadas: [] };     // v4: la cámara sale cuando es la meta
      const V = creaViaje(configViaje(p, datos, { mundo: m.id, semilla: 1 }));
      assert.ok(V.escenas.some((s) => s.def.id.endsWith('escondite')), m.id + ' ' + viajes);
    }
  }
});
