// v4.0: las tarjetas de la única pantalla «Mejoras». Sustituyen al árbol. Una moneda: gemas.
// Cada compra se nota en el viaje siguiente: pocos niveles y pasos grandes, con un tope claro.
// {id, nombre, mundo, desde, topes, max, base, dibujo, ver(nivel)→texto corto, mods?(st,nivel), ganchos?, aliado?}
// `topes`: hasta qué nivel llega con 1, 2 o 3 mundos pisados desde el suyo (lo demás se abre al llegar más lejos).
// `desde`: en el Huerto, viajes totales; en los demás mundos, viajes hechos en ese mundo. El nivel n+1 cuesta base * g^n.
const num = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
const veces = (v) => 'x' + (Math.round(v * 100) / 100).toFixed(v % 0.1 > 0.01 && v % 0.1 < 0.09 ? 2 : 1).replace('.', ',');
const raya = (l, t) => (l ? t : '—');       // sin comprar: una raya, nunca «+0 %»
const cada = (yo, dt, seg) => { if ((yo.t = (yo.t ?? seg) - dt) > 0) return false; yo.t = seg; return true; };
const blando = (ctx, c, r) => ['tierra', 'vacio', 'dura'].includes(ctx.leer(c, r));
const t = (mundo, id, nombre, desde, topes, base, dibujo, ver, extra) => ({ id, nombre, mundo, desde, topes, max: topes.at(-1), base, dibujo, ver, ...extra });
const amigo = (mundo, id, nombre, desde, topes, base) => t(mundo, id, nombre, desde, topes, base, id, (l) => (l ? 'nivel ' + l : '0'), { aliado: id });

export const CANON = [0, 50, 100, 150, 200, 250, 300];
export const PRECIO = { huerto: 2000, cristal: 120000, panal: 4500000 };   // ajuste por mundo, medido con tools/v4.mjs
export const G = { huerto: 1.95, cristal: 1.2, panal: 1.3 };
const iman = (l) => (l ? 2 + 0.8 * (l - 1) : 0);

export default [
  // ---- El Huerto: nueve tarjetas ----
  t('huerto', 'boca', 'Bocaza', 1, [5, 6, 7], 1, 'boca', (l) => veces(1 + 0.25 * l), { mods(st, l) { st.rad *= 1 + 0.25 * l; } }),
  t('huerto', 'iman', 'Imán', 1, [5, 7, 9], 0.8, 'iman', (l) => num(iman(l)) + ' m', { mods(st, l) { st.iman += iman(l); } }),
  t('huerto', 'rapidez', 'Rapidez', 1, [5, 8, 10], 0.9, 'motor', (l) => veces(1 + 0.11 * l), { mods(st, l) { st.vel *= 1 + 0.11 * l; st.giro *= 1 + 0.06 * l; } }),
  t('huerto', 'energia', 'Energía', 2, [6, 10, 14], 1.2, 'panza', (l) => 30 + 4 * l + ' s', { mods(st, l) { st.energia += 5 * l; } }),
  t('huerto', 'valor', 'Valor', 2, [6, 10, 13], 1.4, 'brillo', (l) => veces(1 + 0.3 * l), { mods(st, l) { st.valor *= 1 + 0.3 * l; } }),
  amigo('huerto', 'miga', 'Miga', 3, [5, 8, 11], 1.5),
  t('huerto', 'furia', 'Furia', 3, [4, 6, 7], 2, 'furia', (l) => num(3.6 + l) + ' s', { mods(st, l) { st.frenesi += l; st.meta = Math.round(st.meta * (1 - 0.07 * l)); } }),
  t('huerto', 'taladro', 'Taladro', 4, [4, 7, 9], 2.4, 'cuerno', (l) => veces(1 + l), { mods(st, l) { st.roca += l; st.dura += 0.35 * l; st.fuerza *= 1 + 0.12 * l; st.golpeRoca *= 1 - 0.08 * Math.min(l, 6); } }),
  t('huerto', 'canon', 'Cañón', 5, [4, 5, 6], 2.8, 'canon', (l) => CANON[l] + ' m', {}),

  // ---- Grutas de Cristal ----
  amigo('cristal', 'pelusa', 'Pelusa', 0, [7, 14], 1),
  t('cristal', 'eco', 'Eco', 1, [7, 12], 0.8, 'eco', (l) => (l ? num(1.6 + 0.4 * l) : '0') + ' m', {
    ganchos: { alGema(ctx, yo, c, r, base) { if (base > 1) ctx.atrae(c + 0.5, r + 0.5, 1.6 + 0.4 * yo.nivel, 1); } } }),
  t('cristal', 'onda', 'Onda', 2, [7, 9], 0.9, 'onda', (l) => raya(l, 'cada ' + (30 - 3 * l)), {
    ganchos: { alGema(ctx, yo) { if ((yo.n = (yo.n || 0) + 1) < 30 - 3 * yo.nivel) return; yo.n = 0; ctx.muerde(ctx.J.x, ctx.J.y, 2 + 0.2 * yo.nivel, 20, 'onda'); ctx.sacude(5); ctx.chispas(ctx.J.x, ctx.J.y, '#8ffaff', 20, 12); } } }),
  t('cristal', 'escudo', 'Escudo', 3, [4, 7], 1.3, 'escudo', (l) => String(l), { mods(st, l) { st.escudo += l; st.golpe *= 1 - 0.07 * l; } }),
  t('cristal', 'turbo', 'Turbo', 5, [7, 9], 1.2, 'turbo', (l) => raya(l, 'cada ' + (12 - l) + ' s'), {
    ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.fase === 'juego' && cada(yo, dt, 12 - yo.nivel)) ctx.impulsa({ seg: 0.8, vel: 1.8, rad: 0.4, fuerza: 6 }); } } }),
  t('cristal', 'farol', 'Farol', 7, [7, 11], 1.4, 'farol', (l) => raya(l, 'cada ' + (15 - l) + ' s'), {
    mods(st, l) { st.luz += 0.25 * l; },
    ganchos: { porPaso(ctx, yo, dt) { if (!ctx.V.guardian && cada(yo, dt, 15 - yo.nivel)) { const c = 2 + Math.floor(ctx.azar() * 11), r = Math.floor(ctx.J.y + 6); if (blando(ctx, c, r)) ctx.pon(c, r, 'luz'); } } } }),
  amigo('cristal', 'olfa', 'Olfa', 9, [7, 14], 1.6),
  t('cristal', 'llave', 'Llave', 11, [6, 10], 1.8, 'llave', (l) => veces(1 + 0.5 * l), { mods(st, l) { st.cofre += 0.1 * l; st.raro += 0.5 * l; } }),
  amigo('cristal', 'mazo', 'Mazo', 13, [7, 14], 2),

  // ---- El Panal ----
  amigo('panal', 'conchi', 'Conchi', 0, [16], 1),
  t('panal', 'veta', 'Veta', 1, [12], 0.8, 'veta', (l) => raya(l, 'cada ' + (14 - l) + ' s'), {
    ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.guardian || !cada(yo, dt, 14 - yo.nivel)) return; const c = 3 + Math.floor(ctx.azar() * 9), r = Math.floor(ctx.J.y + 7), d = c < 7 ? 1 : -1; for (let i = 0; i < 2 + (yo.nivel >> 1); i++) if (blando(ctx, c + i * d, r + i)) ctx.pon(c + i * d, r + i, 'gorda'); } } }),
  t('panal', 'gigante', 'Gigante', 2, [12], 0.9, 'gigante', (l) => veces(1 + 0.2 * l), {
    ganchos: { porPaso(ctx, yo) { if (ctx.J.furia > 0) ctx.muerde(ctx.J.x, ctx.J.y, ctx.st.rad * (1 + 0.2 * yo.nivel), 8, 'onda'); } } }),
  t('panal', 'ariete', 'Ariete', 3, [12], 1.3, 'ariete', (l) => raya(l, '+' + 6 * l), { mods(st, l) { if (l) { st.empuja = true; st.cuernoRoca = true; st.rocaGana += 6 * l; st.roca *= 1 + 0.2 * l; } } }),
  t('panal', 'alas', 'Alas', 5, [10], 1.2, 'alas', (l) => veces(1 + 0.15 * l), { mods(st, l) { st.hilo *= 1 + 0.15 * l; st.subir *= 1 + 0.1 * l; st.gastoMult *= 1 - 0.02 * l; } }),
  t('panal', 'racha', 'Racha', 7, [14], 1.4, 'racha', (l) => num(1.3 + 0.4 * l) + ' s', { mods(st, l) { st.combo += 0.4 * l; st.gorda *= 1 + 0.06 * l; } }),
  amigo('panal', 'lumi', 'Lumi', 9, [16], 1.6),
  t('panal', 'brote', 'Brote', 11, [10], 1.8, 'brote', (l) => raya(l, '-' + 8 * l + '%'), { mods(st, l) { st.mutaMeta = Math.round(st.mutaMeta * (1 - 0.08 * l)); st.carga += 0.1 * l; } }),
  t('panal', 'festin', 'Festín', 13, [10], 2, 'festin', (l) => (l ? num(3 + 0.7 * l) : '0') + ' m', {
    ganchos: { porPaso(ctx, yo) { const f = ctx.J.furia > 0; if (f && !yo.antes) ctx.atrae(ctx.J.x, ctx.J.y, 3 + 0.7 * yo.nivel, 1); yo.antes = f; } } }),
];

export const MUNDO_NOMBRE = { huerto: 'Huerto', cristal: 'Grutas', panal: 'Panal' };
// gemas que vale cada pepita de mineral enterrada (antes era otra moneda)
export const PEPITA = { huerto: 40, cristal: 600, panal: 4000 };
