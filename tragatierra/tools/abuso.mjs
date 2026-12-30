// node tools/abuso.mjs : las trampas de la economía, medidas con el motor y la meta reales.
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import { creaViaje, PASO } from '../src/motor/viaje.js';
import veterania from '../src/datos/veterania.js';
import { creaBot } from './bot.mjs';

// juega `seg` segundos con el bot y sale por el menú (o hasta que se acaba la energía)
export function corta(p, seg, semilla, mundo) {
  const V = creaViaje(P.configViaje(p, datos, { semilla, mundo })), bot = creaBot('bueno', semilla);
  for (let k = 0; k < seg * 60 && V.fase !== 'fin'; k++) { if (V.fase === 'mutacion') { V.elige(0); continue; } bot(V); V.paso(PASO); }
  V.abandona();
  return V.resumen();
}
export function vacios(n = 100) {
  const p = P.nuevoPerfil(); let cofres = 0;
  for (let i = 1; i <= n; i++) { P.aplicaViaje(p, datos, corta(p, 1, i)); }
  for (const k in p.cofres) cofres += p.cofres[k];
  return { viajes: p.viajes, cofres, piezas: Object.keys(p.piezas).length, aliados: Object.keys(p.aliados).length, mascotas: Object.keys(p.mascotas).length, oficio: veterania(p).oficio || 0 };
}
// mineral por minuto (con 8 s de menú por viaje) saliendo a los `seg` segundos
export function porMinuto(seg, { nivel = 4, semillas = 10, mundo = 'huerto' } = {}) {
  let m = 0, t = 0;
  for (let s = 1; s <= semillas; s++) {
    const p = P.nuevoPerfil(); p.huevos = [];
    for (const n of datos.ARBOL) if ((n.mundo || 'huerto') === 'huerto') p.arbol[n.id] = Math.min(n.max, nivel);
    p.mundos.huerto = { record: 300, corazon: false, viajes: 20 };
    const r = corta(p, seg, s * 13, mundo); m += r.mineral; t += r.dur + 8;
  }
  return (60 * m) / t;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('100 viajes de 1 s:', JSON.stringify(vacios()));
  for (const nivel of [4, 9]) console.log('nivel', nivel, 'mineral/min saliendo a los', [8, 20, 30, 45, 300].map((s) => `${s} s: ${porMinuto(s, { nivel }).toFixed(1)}`).join(' · '));
}
