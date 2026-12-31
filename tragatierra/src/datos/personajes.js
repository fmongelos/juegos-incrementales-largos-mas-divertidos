// Cada personaje: pasivo (mods), desventaja clara, frenesí propio, niveles (mods usa el nivel) y 3 talentos.
export default [
  {
    id: 'mordi', nombre: 'Mordi', color: '#ff4fa8', pasivo: 'La racha dura más', inicial: true,
    mods(st, nivel) { st.combo += 0.5 + 0.2 * (nivel - 1); st.frenesi += 0.15 * (nivel - 1); st.gorda *= 1.12; },
    desventaja: { texto: 'La piedra dura la frena más', mods(st) { st.dura *= 0.7; } },
    frenesi: { texto: 'Boca gigante', empieza(ctx) { ctx.impulsa({ clave: 'frenesi', seg: ctx.J.furia, rad: 1.3, fuerza: 8 }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Ñam!', '#fff27a', 34); } },
    talentos: [
      { id: 'sobremesa', nombre: 'Sobremesa', desc: 'La piedra le cuesta menos', mods(st) { st.roca *= 1.5; } },
      { id: 'colmillo', nombre: 'Colmillo', desc: 'Muerde mejor la piedra dura', mods(st) { st.dura *= 1.45; } },
      { id: 'saboreo', nombre: 'Saboreo', desc: 'El frenesí dura 1 s más', mods(st) { st.frenesi += 1; } },
    ],
  },
  {
    id: 'bolo', nombre: 'Bolo', color: '#4aa8ff', pasivo: 'Cantero: empuja rocas y saca gemas de la piedra',
    mods(st, nivel) { st.roca *= 2.5 + 0.35 * (nivel - 1); st.rocaGana += 6 + 1.5 * (nivel - 1); st.golpeRoca *= 0.4; st.empuja = true; st.gorda *= 1.3; st.combo += 0.8; st.iman += 1; st.rad += 0.1; },
    desventaja: { texto: 'Gira despacio y va más lento', mods(st) { st.giro *= 0.8; } },
    frenesi: { texto: 'Atraviesa la roca', empieza(ctx) { ctx.impulsa({ clave: 'frenesi', seg: ctx.J.furia, vel: 1.3, rad: 0.5, fuerza: 60 }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Rueda!', '#8df2ff', 34); } },
    ganchos: {
      alRomper(ctx, yo, c, r, id) {                   // el papel de Bolo: la piedra le da mineral
        if (id !== 'roca' && id !== 'dura') return;
        if ((yo.n = (yo.n || 0) + 1) % 22 === 0) ctx.gana(20, c, r, '#ffe14d');
      },
      porPaso(ctx) {
        const J = ctx.J, cx = Math.cos(J.ang), sx = Math.sign(cx);
        if (Math.abs(cx) < 0.6) return;
        const c = Math.floor(J.x + cx * (J.rad + 0.6)), r = Math.floor(J.y);
        if (ctx.leer(c, r) === 'roca' && ctx.leer(c + sx, r) === 'vacio') { ctx.pon(c, r, 'vacio'); ctx.pon(c + sx, r, 'roca'); ctx.gana(2, c, r, '#fff'); }
      },
    },
    talentos: [
      { id: 'inercia', nombre: 'Inercia', desc: 'El frenesí dura 1 s más', mods(st) { st.frenesi += 1; } },
      { id: 'cantero', nombre: 'Cantero', desc: 'Las rocas pagan mucho más', mods(st) { st.rocaGana += 8; } },
      { id: 'agil', nombre: 'Patas ágiles', desc: 'Gira mejor', mods(st) { st.giro *= 1.4; } },
    ],
  },
  {
    id: 'hilda', nombre: 'Hilda', color: '#8d5ad6', pasivo: 'Cuelga de su hilo y olfatea hallazgos raros',
    mods(st, nivel) { st.cuelga = true; st.subir *= 1.6 + 0.04 * (nivel - 1); st.hilo *= 1.15 + 0.02 * (nivel - 1); st.raro += 1.5; },
    desventaja: { texto: 'Boca pequeña y se cansa antes', mods(st) { st.rad *= 0.8; st.gastoMult *= 1.08; } },
    frenesi: { texto: 'Lo atrae todo', empieza(ctx) { ctx.emite('red', ctx.J.x, ctx.J.y); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Red!', '#dcc3ff', 34); }, porPaso(ctx, yo, dt) { ctx.atrae(ctx.J.x, ctx.J.y, 7, dt * 14); } },
    talentos: [
      { id: 'redancha', nombre: 'Red ancha', desc: 'El frenesí dura 1 s más', mods(st) { st.frenesi += 1; } },
      { id: 'hilofuerte', nombre: 'Hilo fuerte', desc: 'Vuela por sus túneles', mods(st) { st.hilo *= 1.25; } },
      { id: 'colmillos', nombre: 'Quelíceros', desc: 'Boca más ancha', mods(st) { st.rad *= 1.12; } },
    ],
  },
  {
    id: 'zumbo', nombre: 'Zumbo', color: '#ffc928', pasivo: 'Explorador: carrerilla en línea recta y olfato para cofres',
    mods(st, nivel) { st.recta = 1.35 + 0.035 * (nivel - 1); st.cofre += 0.35; },
    desventaja: { texto: 'Los golpes le duelen más', mods(st) { st.golpe *= 1.2; } },
    frenesi: { texto: 'Vuela', empieza(ctx) { ctx.impulsa({ clave: 'frenesi', seg: ctx.J.furia, vel: 2, rad: 0.3, fuerza: 8 }); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Zum!', '#fff27a', 34); } },
    ganchos: {
      porPaso(ctx, yo, dt) {
        const J = ctx.J;
        // explorador: una vez por viaje olfatea un cofre enterrado
        if (!yo.cofre && ctx.V.dur > 14) { const c = Math.max(1, Math.min(ctx.COLS - 2, Math.floor(J.x))), r = Math.floor(J.y + 7); if (['tierra', 'dura', 'vacio'].includes(ctx.leer(c, r))) { yo.cofre = true; ctx.pon(c, r, 'cofre_madera'); ctx.texto(J.x, J.y - 2, '¡huelo un cofre!', '#fff06a', 19); } }
        // carrerilla: rumbo estable durante medio segundo
        const giro = Math.abs(Math.atan2(Math.sin(J.ang - (yo.ang ?? J.ang)), Math.cos(J.ang - (yo.ang ?? J.ang))));
        yo.ang = J.ang; yo.recto = giro < dt * 0.9 ? (yo.recto || 0) + dt : 0;
        if (yo.recto > 0.5) ctx.acelera(ctx.st.recta || 1.35);
      },
    },
    talentos: [
      { id: 'reina', nombre: 'Corte real', desc: 'El frenesí dura 1 s más', mods(st) { st.frenesi += 1; } },
      { id: 'flecha', nombre: 'Flecha', desc: 'La carrerilla es mucho mayor', mods(st) { st.recta += 0.25; } },
      { id: 'pelaje', nombre: 'Pelaje', desc: 'Los golpes duelen como a todos', mods(st) { st.golpe /= 1.2; } },
    ],
  },
];
