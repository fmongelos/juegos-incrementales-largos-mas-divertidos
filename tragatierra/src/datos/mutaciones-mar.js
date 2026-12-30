// Siete mutaciones que solo salen en el Mar Hundido.
const mar = (V) => V.mundo.id === 'mar';
const m = (id, nombre, desc, color, resto) => ({ id, nombre, desc, color, si: mar, ...resto });
export default [
  m('branquias', 'Branquias', 'Nunca te quedas sin aire', '#7ff0e0', { mods(st) { st.branquias = true; st.bono *= 1.05; } }),
  m('aletas', 'Aletas', 'Nadas como una flecha', '#59c8ff', { mods(st) { st.nado = 1.75; st.giro *= 1.2; } }),
  m('perlero', 'Perlero', 'Mojada, las gemas pagan casi el doble', '#ff8fa0', { mods(st) { st.perlero = true; } }),
  m('pulmon', 'Pulmón de globo', 'Las burbujas dan el triple de tiempo', '#c8fff6', { mods(st) { st.pulmon = 3; } }),
  m('puas', 'Lengua de cuero', 'Te comes los erizos sin pincharte', '#c070ff', { mods(st) { st.pinchaErizos = true; } }),
  m('remolino', 'Remolino', 'Nadando, lo brillante gira hacia ti', '#8df2ff', { ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.mojada > 0) ctx.atrae(ctx.J.x, ctx.J.y, 3.5, dt * 9); } } }),
  m('ancla', 'Ancla de panza', 'Las corrientes no te arrastran: te empujan', '#ffd23a', { mods(st) { st.anclado = true; } }),
];
