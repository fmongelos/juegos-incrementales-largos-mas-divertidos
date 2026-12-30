// Aliados: se ven, excavan o recogen (quien='aliado': el motor limita su parte al 35 %).
// porPaso(ctx, yo, dt, indice). A nivel 5 y 10 se elige una de dos formas (mods).
const excavadora = {
  id: 'miga', nombre: 'Miga', color: '#ff8ac4', funcion: 'Excava a tu lado',
  porPaso(ctx, yo, dt, k) {
    const J = ctx.J, st = ctx.st, a = ctx.V.t * 2.4 * st.aliadoVel + (k * Math.PI * 2) / 3;
    const lejos = 3.2 + (st.rad - 0.8) * 1.4 + st.iman * 0.4;   // siempre fuera de tu boca: si no, no ayuda
    yo.x += (Math.max(0.5, Math.min(ctx.COLS - 0.5, J.x + Math.cos(a) * lejos)) - yo.x) * dt * 5;
    yo.y += (J.y + 1.6 + Math.sin(a) * 2.6 - yo.y) * dt * 5;
    ctx.muerde(yo.x, yo.y, (0.85 + (st.rad - 0.8) * 0.4 + 0.04 * (yo.nivel - 1)) * st.aliadoAlcance, dt * 1.5 * st.aliadoFuerza * (1 + 0.15 * (yo.nivel - 1)), 'aliado');
  },
  formas: [
    { id: 'miga-grandota', nivel: 5, nombre: 'Grandota', desc: 'Muerde más ancho', mods(st) { st.aliadoAlcance *= 1.35; } },
    { id: 'miga-veloz', nivel: 5, nombre: 'Veloz', desc: 'Da vueltas más rápido', mods(st) { st.aliadoVel *= 1.5; } },
    { id: 'miga-taladro', nivel: 10, nombre: 'Taladro', desc: 'Parte la piedra', mods(st) { st.aliadoFuerza *= 2; } },
    { id: 'miga-golosa', nivel: 10, nombre: 'Golosa', desc: 'Cuida tu racha', mods(st) { st.combo += 0.5; } },
  ],
};

const recolectora = {
  id: 'pelusa', nombre: 'Pelusa', color: '#8df2ff', funcion: 'Trae las gemas cercanas',
  porPaso(ctx, yo, dt) {
    const J = ctx.J, st = ctx.st;
    let tx = J.x - 1.8, ty = J.y - 1.2;
    yo.esperando -= dt;
    let meta = null;
    if (yo.esperando <= 0) meta = ctx.busca(J.x, J.y + 1, (3.5 + 0.6 * yo.nivel) * st.aliadoAlcance, (k) => k.gema);
    if (meta) { tx = meta.c + 0.5; ty = meta.r + 0.5; }
    const dx = tx - yo.x, dy = ty - yo.y, d = Math.hypot(dx, dy), v = (5 + yo.nivel) * st.aliadoVel * dt;
    if (d > v) { yo.x += (dx / d) * v; yo.y += (dy / d) * v; } else { yo.x = tx; yo.y = ty; }
    if (meta && d < 0.6 && !ctx.rompe(meta.c, meta.r, 'aliado')) yo.esperando = 1.2;
  },
  formas: [
    { id: 'pelusa-larga', nivel: 5, nombre: 'Vista larga', desc: 'Busca más lejos', mods(st) { st.aliadoAlcance *= 1.35; } },
    { id: 'pelusa-rauda', nivel: 5, nombre: 'Rauda', desc: 'Vuela más rápido', mods(st) { st.aliadoVel *= 1.5; } },
    { id: 'pelusa-farol', nivel: 10, nombre: 'Farol', desc: 'La energía que encuentras dura más', mods(st) { st.luz += 1; } },
    { id: 'pelusa-iman', nivel: 10, nombre: 'Imantada', desc: 'Te presta un imán', mods(st) { st.iman += 1.2; } },
  ],
};

export default [excavadora, recolectora];
