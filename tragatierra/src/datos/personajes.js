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
  {
    id: 'hilda', nombre: 'Hilda', color: '#8d5ad6', pasivo: 'Cuelga de su hilo: sube deprisa y no cae al soltar',
    mods(st, nivel) { st.cuelga = true; st.subir *= 1.6 + 0.04 * (nivel - 1); st.hilo *= 1.35 + 0.05 * (nivel - 1); },
    desventaja: { texto: 'Boca pequeña', mods(st) { st.rad *= 0.85; } },
    habilidad: {
      id: 'red', nombre: 'Red', desc: 'Recoge todas las gemas a la vista', carga: 55,
      usa(ctx) {
        const J = ctx.J, f = ctx.st.habExtra || 0;
        for (let r = Math.floor(J.y - 6); r <= J.y + 9 + f; r++) for (let c = 0; c < ctx.COLS; c++) if (ctx.celda(c, r).gema) ctx.rompe(c, r, 'iman');
        ctx.emite('red', J.x, J.y); ctx.texto(J.x, J.y - 2, '¡Red!', '#dcc3ff', 34); ctx.sonido('habilidad');
      },
    },
    talentos: [
      { id: 'redancha', nombre: 'Red ancha', desc: 'La red llega 4 filas más abajo', mods(st) { st.habExtra = 4; } },
      { id: 'hilofuerte', nombre: 'Hilo fuerte', desc: 'Vuela por sus túneles', mods(st) { st.hilo *= 1.25; } },
      { id: 'colmillos', nombre: 'Quelíceros', desc: 'Boca más ancha', mods(st) { st.rad *= 1.12; } },
    ],
  },
  {
    id: 'zumbo', nombre: 'Zumbo', color: '#ffc928', pasivo: 'En línea recta coge carrerilla',
    mods(st, nivel) { st.recta = 1.35 + 0.035 * (nivel - 1); },
    desventaja: { texto: 'Los golpes le duelen más', mods(st) { st.golpe *= 1.4; } },
    habilidad: {
      id: 'enjambre', nombre: 'Enjambre', desc: 'Seis obreras excavan solas 5 s', carga: 55,
      usa(ctx, yo) { yo.t = 5 + (ctx.st.habExtra || 0); yo.y0 = ctx.J.y; yo.obreras = Array.from({ length: 6 }, () => ({ x: ctx.J.x, y: ctx.J.y })); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Enjambre!', '#fff06a', 34); ctx.sonido('habilidad'); ctx.emite('enjambre', yo.obreras); },
    },
    ganchos: {
      porPaso(ctx, yo, dt) {
        const J = ctx.J;
        // carrerilla: rumbo estable durante medio segundo
        const giro = Math.abs(Math.atan2(Math.sin(J.ang - (yo.ang ?? J.ang)), Math.cos(J.ang - (yo.ang ?? J.ang))));
        yo.ang = J.ang; yo.recto = giro < dt * 0.9 ? (yo.recto || 0) + dt : 0;
        if (yo.recto > 0.5) ctx.acelera(ctx.st.recta || 1.35);
        if (!(yo.t > 0)) return;
        yo.t -= dt;
        yo.obreras.forEach((o, i) => {
          const x = 1.5 + i * 2.4, y = J.y + 2 + (5 - yo.t) * 2.2 + Math.sin(ctx.V.t * 5 + i) * 1.2;
          o.x += (x - o.x) * dt * 4; o.y += (y - o.y) * dt * 4;
          ctx.muerde(o.x, o.y, 0.85, dt * 4, 'lejos');
        });
        if (yo.t <= 0) yo.obreras.length = 0;
      },
    },
    talentos: [
      { id: 'reina', nombre: 'Corte real', desc: 'El enjambre dura 2 s más', mods(st) { st.habExtra = 2; } },
      { id: 'flecha', nombre: 'Flecha', desc: 'La carrerilla es mucho mayor', mods(st) { st.recta += 0.25; } },
      { id: 'pelaje', nombre: 'Pelaje', desc: 'Los golpes duelen como a todos', mods(st) { st.golpe /= 1.4; } },
    ],
  },
];
