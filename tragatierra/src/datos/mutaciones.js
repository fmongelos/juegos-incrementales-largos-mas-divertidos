// Mutaciones: temporales, solo duran el viaje. mods(st) y/o ganchos. El dinero extra va en st.bono.
export const MUTACIONES = [
  { id: 'mandibula', nombre: 'Mandíbula', desc: 'Boca más ancha', color: '#ff4fa8', mods(st) { st.rad += 0.3; } },
  { id: 'olfato', nombre: 'Olfato', desc: 'Atraes gemas lejanas', color: '#8df2ff', mods(st) { st.iman += 2.2; } },
  { id: 'patas', nombre: 'Patas rápidas', desc: 'Excavas más rápido', color: '#d6ff4a', mods(st) { st.vel *= 1.18; } },
  { id: 'estomago', nombre: 'Estómago hondo', desc: '+8 s de energía', color: '#8dffb0', mods(st) { st.energia += 8; } },
  { id: 'caparazon', nombre: 'Caparazón', desc: 'Aguantas 3 golpes', color: '#bdb8c9', alElegir(ctx) { ctx.J.escudo += 3; } },
  { id: 'ritmo', nombre: 'Buen ritmo', desc: 'Frenesí antes y racha más larga', color: '#fff27a', mods(st) { st.combo += 0.9; st.meta *= 0.7; } },
  { id: 'dientes', nombre: 'Dientes de piedra', desc: 'Rompes piedra y roca enseguida', color: '#dfe9ff', mods(st) { st.dura *= 3; st.roca *= 3; } },
  {
    id: 'eco', nombre: 'Eco', desc: 'Cada gema gorda atrae a sus vecinas', color: '#ff8df0',
    ganchos: { alGema(ctx, yo, c, r, base) { if (base > 1) { ctx.atrae(c + 0.5, r + 0.5, 3.2, 1); ctx.chispas(c + 0.5, r + 0.5, '#ff8df0', 8, 9); } } },
  },
];
export const EVOLUCIONES = [
  { id: 'trituradora', nombre: 'Trituradora', desc: 'Boca enorme que cobra cada roca', requiere: ['mandibula', 'dientes'], color: '#ffa13d', mods(st) { st.rad += 0.3; st.rocaGana += 6; st.bono *= 1.2; } },
];
