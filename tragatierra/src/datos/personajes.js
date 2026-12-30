// Cada personaje: pasivo (mods), desventaja clara, habilidad con carga (en gemas), niveles (mods usa el nivel) y 3 talentos.
export default [
  {
    id: 'mordi', nombre: 'Mordi', color: '#ff4fa8', pasivo: 'La racha dura más', inicial: true,
    mods(st, nivel) { st.combo += 0.5 + 0.2 * (nivel - 1); st.frenesi += 0.15 * (nivel - 1); },
    desventaja: { texto: 'La piedra dura la frena más', mods(st) { st.dura *= 0.7; } },
    habilidad: {
      id: 'glotoneria', nombre: 'Glotonería', desc: 'Boca gigante durante 4 s', carga: 45,
      usa(ctx) { ctx.impulsa({ clave: 'habilidad', seg: 4 + (ctx.st.habExtra || 0), rad: 1.1, fuerza: 6 }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Ñam!', '#fff27a', 34); ctx.sonido('habilidad'); },
    },
    talentos: [
      { id: 'sobremesa', nombre: 'Sobremesa', desc: 'Glotonería dura 2 s más', mods(st) { st.habExtra = 2; } },
      { id: 'colmillo', nombre: 'Colmillo', desc: 'Muerde mejor la piedra dura', mods(st) { st.dura *= 1.45; } },
      { id: 'saboreo', nombre: 'Saboreo', desc: 'El frenesí dura 1 s más', mods(st) { st.frenesi += 1; } },
    ],
  },
  {
    id: 'bolo', nombre: 'Bolo', color: '#4aa8ff', pasivo: 'Empuja rocas y gana por ellas',
    mods(st, nivel) { st.roca *= 2.5 + 0.35 * (nivel - 1); st.rocaGana += 6 + 1.5 * (nivel - 1); st.golpeRoca *= 0.4; st.empuja = true; },
    desventaja: { texto: 'Gira despacio y va más lento', mods(st) { st.giro *= 0.55; st.vel *= 0.9; } },
    habilidad: {
      id: 'rueda', nombre: 'Rueda', desc: 'Carga recta que lo parte todo', carga: 40,
      usa(ctx) { ctx.impulsa({ clave: 'habilidad', seg: 1.3 + (ctx.st.habExtra || 0), vel: 2.8, rad: 0.6, fuerza: 40, fijo: ctx.J.ang }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Rueda!', '#8df2ff', 34); ctx.sonido('habilidad'); },
    },
    ganchos: {
      porPaso(ctx) {
        const J = ctx.J, cx = Math.cos(J.ang), sx = Math.sign(cx);
        if (Math.abs(cx) < 0.6) return;
        const c = Math.floor(J.x + cx * (J.rad + 0.6)), r = Math.floor(J.y);
        if (ctx.leer(c, r) === 'roca' && ctx.leer(c + sx, r) === 'vacio') { ctx.pon(c, r, 'vacio'); ctx.pon(c + sx, r, 'roca'); ctx.gana(2, c, r, '#fff'); }
      },
    },
    talentos: [
      { id: 'inercia', nombre: 'Inercia', desc: 'La rueda dura más', mods(st) { st.habExtra = 0.6; } },
      { id: 'cantero', nombre: 'Cantero', desc: 'Las rocas pagan mucho más', mods(st) { st.rocaGana += 8; } },
      { id: 'agil', nombre: 'Patas ágiles', desc: 'Gira mejor', mods(st) { st.giro *= 1.4; } },
    ],
  },
];
