// Novedades de la partida: cada pocos viajes se abre un «día especial» que cambia cómo se excava.
// El primero tras abrirse toca seguro; después salen de vez en cuando. {desde: viajes, mods(st), ganchos}
import { DESDE } from './calendario.js';
const cada = (yo, dt, seg) => { if ((yo.t = (yo.t ?? 3) - dt) > 0) return false; yo.t = seg; return true; };
const delante = (ctx, filas = 8) => [2 + Math.floor(ctx.azar() * (ctx.COLS - 4)), Math.floor(ctx.J.y + filas)];
const blando = (ctx, c, r) => ['tierra', 'vacio', 'dura'].includes(ctx.leer(c, r));
const ev = (id, desde, nombre, desc, resto) => ({ id, desde, nombre, desc, ...resto });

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
];
