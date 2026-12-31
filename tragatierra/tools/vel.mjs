// ¿Excavar se siente rápido? Velocidad media y % del tiempo casi parado, por viaje y estrato, jugando la partida entera.
//   node tools/vel.mjs [normal|torpe|bueno] [semilla] [viajes] [-v]
// Regla: en todo estrato donde se pasen más de 5 s, media >= 4 casillas/s y <= 40 % casi parado (< 1,2);
// la primera vez que se pisa un estrato, >= 3 y <= 50 %. Cuenta para los 40 primeros viajes de cada mundo.
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { creaBot } from './bot.mjs';
import { simula } from './v4.mjs';

export const REGLA = { media: 4, parado: 40, mediaNueva: 3, paradoNueva: 50 };
export function mide(tipo, semilla = 1, hasta = 1500) {
  const zonas = [], vistas = new Set(), porMundo = {};
  const jugar = (cfg, t, i) => {
    const V = creaViaje(cfg), bot = creaBot(t, cfg.semilla), d = [];
    V.como = cfg.como;
    for (let n = 0; V.fase !== 'fin' && n < 36000; n++) {
      const x = V.J.x, y = V.J.y, e = V.J.estrato, juega = V.fase === 'juego';
      bot(V); V.paso(PASO);
      if (!juega) continue;
      const v = Math.hypot(V.J.x - x, V.J.y - y) / PASO, q = (d[e] ||= [0, 0, 0]);
      q[0] += v; q[1]++; if (v < 1.2) q[2]++;
    }
    const r = V.resumen(), m = cfg.mundo.id;
    porMundo[m] = (porMundo[m] || 0) + 1;
    d.forEach((q, e) => {
      if (q[1] <= 5 / PASO) return;
      const nueva = !vistas.has(m + e); vistas.add(m + e);
      zonas.push({ i, n: porMundo[m], mundo: m, z: e + 1, media: q[0] / q[1], parado: (100 * q[2]) / q[1], s: q[1] * PASO, nueva });
    });
    r.colgado = V.fase !== 'fin';
    return r;
  };
  const h = simula(tipo, semilla, 99, { jugar, hasta });
  return { zonas, h };
}
export const falla = (q) => q.n <= 40 && (q.media < (q.nueva ? REGLA.mediaNueva : REGLA.media) || q.parado > (q.nueva ? REGLA.paradoNueva : REGLA.parado));

if (import.meta.url === `file://${process.argv[1]}`) {
  const { zonas, h } = mide(process.argv[2] || 'normal', +process.argv[3] || 1, +process.argv[4] || 1500);
  const por = {};
  for (const q of zonas.filter((q) => q.n <= 40)) {
    const a = (por[q.mundo + ' z' + q.z] ||= { k: 0, mal: 0, media: 0, parado: 0, min: 99, max: 0 });
    a.k++; a.mal += falla(q) ? 1 : 0; a.media += q.media; a.parado += q.parado; a.min = Math.min(a.min, q.media); a.max = Math.max(a.max, q.parado);
  }
  for (const [k, a] of Object.entries(por)) console.log(k.padEnd(12), `viajes ${a.k} · media ${(a.media / a.k).toFixed(1)} (peor ${a.min.toFixed(1)}) · parado ${(a.parado / a.k).toFixed(0)} % (peor ${a.max.toFixed(0)}) · fuera de regla ${a.mal}`);
  console.log('corazones', Object.entries(h.corazon).map(([k, v]) => `${k} v${v.viaje} ${v.h}h`).join(' · '), '| viajes', h.viajes.length);
  if (process.argv.includes('-v')) for (const q of zonas.filter(falla)) console.log(q.i, q.mundo, 'z' + q.z, q.media.toFixed(1), q.parado.toFixed(0) + '%', q.s.toFixed(0) + 's', q.nueva ? 'nueva' : '');
}
