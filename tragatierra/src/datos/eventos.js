// Novedades de la partida: cada pocos viajes se abre un «día especial» que cambia cómo se excava.
// El primero tras abrirse toca seguro; después salen de vez en cuando. {desde: viajes, mods(st), ganchos}
import { DESDE } from './calendario.js';
const cada = (yo, dt, seg) => { if ((yo.t = (yo.t ?? 3) - dt) > 0) return false; yo.t = seg; return true; };
const delante = (ctx, filas = 8) => [2 + Math.floor(ctx.azar() * (ctx.COLS - 4)), Math.floor(ctx.J.y + filas)];
const blando = (ctx, c, r) => ['tierra', 'vacio', 'dura'].includes(ctx.leer(c, r));
const ev = (id, desde, nombre, desc, resto) => ({ id, desde, nombre, desc, ...resto });
// Variantes sencillas: un ajuste de la boca (mods) o algo que brota por delante cada pocos segundos.
const boca = (id, nombre, desc, mods) => ev(id, DESDE.evento[id], nombre, desc, { mods });
const brota = (id, nombre, desc, celda, seg, n = 3, paso = 1) => ev(id, DESDE.evento[id], nombre, desc, { ganchos: { porPaso(ctx, yo, dt) {
  if (!cada(yo, dt, seg)) return; const [c, r] = delante(ctx, 7);
  for (let i = 0; i < n; i++) if (blando(ctx, c + i * paso, r)) ctx.pon(c + i * paso, r, celda);
} } });

export default [
  ev('vetas', DESDE.evento.vetas, 'Veta generosa', 'Brotan hileras de gemas a tu paso', { ganchos: { porPaso(ctx, yo, dt) {
    if (!cada(yo, dt, 5)) return; const [c, r] = delante(ctx), d = c < 7 ? 1 : -1;
    for (let i = 0; i < 6; i++) if (blando(ctx, c + i * d, r + i)) ctx.pon(c + i * d, r + i, i === 5 ? 'gorda' : 'gema');
  } } }),
  ev('estampida', DESDE.evento.estampida, 'Estampida dorada', 'Las presas doradas no paran de salir', { ganchos: { porPaso(ctx, yo, dt) {
    if (cada(yo, dt, 9) && !ctx.V.guardian && ctx.V.mundo.elite) ctx.crea(ctx.V.mundo.elite, ctx.J.x < 7.5 ? 12 : 3, ctx.J.y + 6, { elite: true });
  } } }),
  ev('luciernagas', DESDE.evento.luciernagas, 'Noche de luciérnagas', 'Mucha más luz y frenesí largo', { mods(st) { st.frenesi += 2; }, ganchos: { porPaso(ctx, yo, dt) {
    if (cada(yo, dt, 7)) { const [c, r] = delante(ctx, 6); if (blando(ctx, c, r)) ctx.pon(c, r, 'luz'); }
  } } }),
  ev('floja', DESDE.evento.floja, 'Tierra floja', 'Llueven rocas, y romperlas paga mucho', { mods(st) { st.rocaGana += 25; st.roca *= 2; }, ganchos: { porPaso(ctx, yo, dt) {
    if (cada(yo, dt, 2.2)) ctx.tiraRoca(ctx.J.x + (ctx.azar() - 0.5) * 8, ctx.J.y - 9);
  } } }),
  ev('gigante', DESDE.evento.gigante, 'Hambre gigante', 'Boca enorme, pero cansa antes', { mods(st) { st.rad += 0.45; st.gastoMult *= 1.12; } }),
  ev('prisa', DESDE.evento.prisa, 'Día de prisas', 'Todo más rápido y las gemas pagan más', { mods(st) { st.vel *= 1.25; st.giro *= 1.2; st.bono *= 1.15; st.gastoMult *= 1.08; } }),
  ev('tesoro', DESDE.evento.tesoro, 'Rumor de tesoro', 'Aparecen cofres escondidos en corazas', { ganchos: { porPaso(ctx, yo) {
    if (!yo.hecho && ctx.J.max > 60) { yo.hecho = true; const [c, r] = delante(ctx, 9); ctx.pon(c, r, 'cofre_madera'); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) ctx.pon(c + x, r + y, 'dura'); }
  } } }),
  ev('cadena', DESDE.evento.cadena, 'Fiebre del eco', 'Cada gema gorda atrae a sus vecinas', { ganchos: { alGema(ctx, yo, c, r, base) { if (base > 1) ctx.atrae(c + 0.5, r + 0.5, 3, 1); } } }),
  ev('calma', DESDE.evento.calma, 'Tarde tranquila', 'El tiempo pasa despacio', { mods(st) { st.gastoMult *= 0.85; st.vel *= 0.92; } }),
  ev('relampago', DESDE.evento.relampago, 'Ráfagas', 'Cada pocos segundos, un acelerón', { ganchos: { porPaso(ctx, yo, dt) { if (cada(yo, dt, 6)) { ctx.impulsa({ seg: 1, vel: 1.9, rad: 0.5, fuerza: 8 }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡ráfaga!', '#fff27a', 19); } } } }),
  brota('rocio', 'Mañana de rocío', 'Gotas de luz por el camino', 'luz', 8, 1),
  brota('brotes', 'Brotes tiernos', 'Racimos de gemas en fila', 'gema', 4, 4),
  brota('cosecha', 'Día de cosecha', 'Asoman gemas gordas de dos en dos', 'gorda', 8, 2, 2),
  boca('siesta', 'Hora de la siesta', 'Todo va lento y cansa muy poco', (st) => { st.gastoMult *= 0.88; st.vel *= 0.9; }),
  brota('constelacion', 'Cielo enterrado', 'Luces separadas, como estrellas', 'luz', 9, 3, 3),
  boca('derrumbe', 'Día de derrumbes', 'Las rocas rotas pagan más', (st) => { st.rocaGana += 30; }),
  boca('glotona', 'Merienda doble', 'Muerdes más ancho', (st) => { st.rad += 0.25; st.gastoMult *= 1.06; }),
  brota('collar', 'Collar perdido', 'Cuentas sueltas en zigzag', 'gema', 6, 4, 2),
  boca('viento', 'Viento de cola', 'Giras y corres más', (st) => { st.vel *= 1.15; st.giro *= 1.3; st.gastoMult *= 1.04; }),
  boca('feria', 'Feria de la madriguera', 'Las gemas pagan más', (st) => { st.bono *= 1.12; }),
  boca('fiesta', 'Noche de fiesta', 'El frenesí dura más', (st) => { st.frenesi += 3; }),
  brota('filon', 'El gran filón', 'Gemas gordas en hilera', 'gorda', 12, 4),
  boca('topografa', 'Mapa prestado', 'Más vetas y más hallazgos', (st) => { st.veta += 0.3; st.raro += 0.3; }),
  boca('silencio', 'Silencio hondo', 'Aguantas más bajo tierra', (st) => { st.gastoMult *= 0.9; st.bono *= 1.05; }),
  brota('aurora', 'Aurora de abajo', 'Cortinas de luz', 'luz', 11, 5),
  boca('bigotes', 'Bigotes finos', 'Hueles las vetas y los hallazgos', (st) => { st.raro += 0.6; }),
  boca('romeria', 'Romería', 'Más deprisa, más ancho, más gemas', (st) => { st.vel *= 1.1; st.rad += 0.15; st.bono *= 1.08; st.gastoMult *= 1.08; }),
];
