// 4 mascotas: comodidad y cariño. No excavan ni dan ingresos. `tiene(p)` = cómo se consigue.
const cerca = (cada, fn) => ({ porPaso(ctx, yo, dt) { if ((yo.t = (yo.t || 0) - dt) <= 0) { yo.t = cada; fn(ctx); } } });
export const MASCOTAS = [
  { id: 'pelusa', nombre: 'Copito', desc: 'Un halo suave te acompaña y ves mejor lo cercano', como: 'Encuentra tu primer secreto', tiene: (p) => p.album.length >= 1, halo: true },
  { id: 'miga', nombre: 'Rastro', desc: 'Recuerda tu mejor ruta y marca tu récord', como: 'Haz 3 viajes', tiene: (p) => p.viajes >= 3,
    ganchos: cerca(1, (ctx) => { const r = ctx.V.cfg.record; if (r > 10 && Math.abs(ctx.J.y - r + 6) < 4) ctx.texto(ctx.COLS / 2, r, '— tu récord —', '#ff7a4a', 22); }) },
  { id: 'chisme', nombre: 'Chisme', desc: 'Canta cuando hay un secreto cerca', como: 'Despierta el corazón del Huerto', tiene: (p) => !!p.mundos.huerto?.corazon,
    ganchos: cerca(1.2, (ctx) => { const m = ctx.busca(ctx.J.x, ctx.J.y + 2, 7, (k) => k.id === 'raro' || k.cofre); if (m) ctx.texto(ctx.J.x + 1.2, ctx.J.y - 1.2, '♪', '#8ae83f', 26); }) },
  { id: 'dudas', nombre: 'Dudas', desc: 'Una vez por viaje cambia las mutaciones ofrecidas', como: 'Consigue 8 estrellas', tiene: (p) => Object.values(p.misiones).reduce((s, m) => s + m.estrellas.filter(Boolean).length, 0) >= 8, cambia: 1 },
];
