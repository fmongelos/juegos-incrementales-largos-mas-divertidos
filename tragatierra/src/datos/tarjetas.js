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

export const CANON = [0, 150, 300, 450, 600, 750, 900];   // en proporción a lo hondo que son ahora los mundos
export const PRECIO = { huerto: 45, cristal: 12000, panal: 180000 };   // ajuste por mundo, medido con tools/v4.mjs
export const G = { huerto: 2.2, cristal: 1.2, panal: 1.2 };
// A partir del nivel CODO el precio crece mucho más despacio: los niveles de más son para tener siempre el siguiente cerca.
export const CODO = { huerto: 3, cristal: 99, panal: 99 }, G2 = { huerto: 1.4, cristal: 1.2, panal: 1.2 };
const iman = (l) => (l ? 2 + 0.8 * (l - 1) : 0);

const TODAS = [
  // ---- El Huerto: nueve tarjetas ----
  t('huerto', 'boca', 'Bocaza', 1, [7, 7, 8], 1, 'boca', (l) => veces(1 + 0.25 * l), { mods(st, l) { st.rad *= 1 + 0.25 * l; } }),
  t('huerto', 'iman', 'Imán', 1, [8, 9, 10], 0.8, 'iman', (l) => num(iman(l)) + ' m', { mods(st, l) { st.iman += iman(l); } }),
  t('huerto', 'rapidez', 'Rapidez', 1, [8, 9, 10], 0.9, 'motor', (l) => veces(1 + 0.11 * l), { mods(st, l) { st.vel *= 1 + 0.11 * l; st.giro *= 1 + 0.06 * l; } }),
  t('huerto', 'energia', 'Energía', 2, [12, 13, 14], 1.2, 'panza', (l) => 30 + 4 * l + ' s', { mods(st, l) { st.energia += 5 * l; } }),
  t('huerto', 'valor', 'Valor', 2, [11, 12, 13], 1.4, 'brillo', (l) => veces(1 + 0.3 * l), { mods(st, l) { st.valor *= 1 + 0.3 * l; } }),
  amigo('huerto', 'miga', 'Miga', 3, [8, 10, 11], 1.5),
  t('huerto', 'furia', 'Frenesí', 3, [6, 6, 7], 2, 'furia', (l) => num(3.6 + l) + ' s', { mods(st, l) { st.frenesi += l; st.meta = Math.round(st.meta * (1 - 0.07 * l)); } }),
  t('huerto', 'taladro', 'Taladro', 4, [7, 8, 9], 2.4, 'cuerno', (l) => veces(1 + l), { mods(st, l) { st.roca += l; st.dura += 0.35 * l; st.fuerza *= 1 + 0.12 * l; st.golpeRoca *= 1 - 0.08 * Math.min(l, 6); } }),
  t('huerto', 'canon', 'Cañón', 5, [5, 6, 6], 2.8, 'canon', (l) => CANON[l] + ' m', {}),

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
  t('panal', 'aguijon', 'Aguijón', 2, [12], 1, 'aguijon', (l) => raya(l, num(2 + 0.5 * l) + ' m'), {
    ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.fase !== 'juego' || !cada(yo, dt, 6)) return; for (let i = 1; i <= 2 + 0.5 * yo.nivel; i++) ctx.muerde(ctx.J.x, ctx.J.y + i, 0.55, 20, 'onda'); ctx.sacude(3); ctx.chispas(ctx.J.x, ctx.J.y + 1, '#ffe14d', 14, 14); } } }),
  t('panal', 'surco', 'Surco', 4, [12], 1.1, 'surco', (l) => raya(l, num(1 + 0.25 * l) + ' s'), {
    ganchos: { porPaso(ctx, yo, dt) { if (cada(yo, dt, 7)) yo.abre = 1 + 0.25 * yo.nivel; if (!(yo.abre > 0)) return; yo.abre -= dt; const a = ctx.J.ang, d = ctx.st.rad + 0.9; for (const s of [-1, 1]) ctx.muerde(ctx.J.x - Math.sin(a) * d * s, ctx.J.y + Math.cos(a) * d * s, 0.55, 12, 'onda'); } } }),
  t('panal', 'flor', 'Flor', 6, [12], 1.3, 'flor', (l) => raya(l, 'cada ' + (60 - 3 * l)), {
    ganchos: { alGema(ctx, yo) { if ((yo.n = (yo.n || 0) + 1) < 60 - 3 * yo.nivel) return; yo.n = 0; for (let i = 0; i < 6; i++) ctx.muerde(ctx.J.x + Math.cos(i * Math.PI / 3) * 2.6, ctx.J.y + Math.sin(i * Math.PI / 3) * 2.6, 1.1, 20, 'onda'); ctx.sacude(5); } } }),
  t('panal', 'sorbo', 'Sorbo', 8, [12], 1.5, 'sorbo', (l) => raya(l, '+' + (0.05 * l).toFixed(2).replace('.', ',').replace(/0$/, '') + ' s'), {
    ganchos: { porPaso(ctx, yo, dt) { if (!cada(yo, dt, 3)) return; ctx.energia(0.05 * yo.nivel); ctx.atrae(ctx.J.x, ctx.J.y, 1.5 + 0.15 * yo.nivel, 1); } } }),
  t('panal', 'gigante', 'Gigante', 2, [12], 0.9, 'gigante', (l) => veces(1 + 0.2 * l), {
    ganchos: { porPaso(ctx, yo) { if (ctx.J.furia > 0) ctx.muerde(ctx.J.x, ctx.J.y, ctx.st.rad * (1 + 0.2 * yo.nivel), 8, 'onda'); } } }),
  t('panal', 'ariete', 'Ariete', 3, [12], 1.3, 'ariete', (l) => raya(l, '+' + 6 * l), { mods(st, l) { if (l) { st.empuja = true; st.cuernoRoca = true; st.rocaGana += 6 * l; st.roca *= 1 + 0.2 * l; } } }),
  t('panal', 'alas', 'Alas', 5, [10], 1.2, 'alas', (l) => veces(1 + 0.15 * l), { mods(st, l) { st.hilo *= 1 + 0.15 * l; st.subir *= 1 + 0.1 * l; st.gastoMult *= 1 - 0.02 * l; } }),
  t('panal', 'racha', 'Racha', 7, [14], 1.4, 'racha', (l) => num(1.3 + 0.4 * l) + ' s', { mods(st, l) { st.combo += 0.4 * l; st.gorda *= 1 + 0.06 * l; } }),
  amigo('panal', 'lumi', 'Lumi', 9, [16], 1.6),
  t('panal', 'brote', 'Chispa', 11, [10], 1.8, 'brote', (l) => raya(l, '-' + 4 * l + '%'), { mods(st, l) { st.meta = Math.round(st.meta * (1 - 0.04 * l)); } }),
  t('panal', 'festin', 'Festín', 13, [10], 2, 'festin', (l) => (l ? num(3 + 0.7 * l) : '0') + ' m', {
    ganchos: { porPaso(ctx, yo) { const f = ctx.J.furia > 0; if (f && !yo.antes) ctx.atrae(ctx.J.x, ctx.J.y, 3 + 0.7 * yo.nivel, 1); yo.antes = f; } } }),
];
// una línea en palabras llanas, con la cifra que tendrás al comprar
const QUE = {
  boca: () => 'Muerdes más ancho',
  iman: (n) => `Atraes gemas a ${num(iman(n))} m`,
  rapidez: () => 'Excavas más deprisa',
  energia: () => 'Cada viaje dura más',
  valor: () => 'Cada gema vale más',
  miga: () => 'Un gusanito excava contigo',
  furia: (n) => `El frenesí dura ${num(3.6 + n)} s`,
  taladro: () => 'La roca cuesta menos',
  canon: (n) => `Empiezas a ${CANON[n]} m`,
  pelusa: () => 'Te trae gemas',
  eco: () => 'Las gemas gordas atraen otras',
  onda: (n) => `Un golpe cada ${30 - 3 * n} gemas`,
  escudo: (n) => (n === 1 ? 'Aguantas 1 golpe sin daño' : `Aguantas ${n} golpes sin daño`),
  turbo: (n) => `Un acelerón cada ${12 - n} s`,
  farol: (n) => `Una luz cada ${15 - n} s`,
  olfa: () => 'Busca tesoros por ti',
  llave: () => 'Salen más cofres',
  mazo: () => 'Rompe rocas por ti',
  conchi: () => 'Te protege de golpes',
  veta: (n) => `Gemas gordas cada ${14 - n} s`,
  aguijon: () => 'Pincha hacia abajo cada 6 s',
  surco: () => 'Abre dos túneles a ratos',
  flor: (n) => `Seis mordiscos cada ${60 - 3 * n} gemas`,
  sorbo: () => 'Recuperas energía al excavar',
  gigante: () => 'En frenesí muerdes enorme',
  ariete: () => 'Empujas las rocas',
  alas: () => 'Subes más deprisa',
  racha: () => 'La racha aguanta más',
  lumi: () => 'Alumbra y ayuda',
  brote: () => 'El frenesí llega antes',
  festin: () => 'El frenesí atrae gemas',
};
// el letrero del viaje siguiente a comprarla (cuatro palabras como mucho)
const CARTEL = {
  boca: '¡Bocaza! Muerdes más',
  iman: '¡Imán! Atrae gemas',
  rapidez: '¡Rapidez! Vas volando',
  energia: '¡Energía! Aguantas más',
  valor: '¡Valor! Pagan más',
  miga: '¡Miga! Te ayuda',
  furia: '¡Frenesí! Dura más',
  taladro: '¡Taladro! Rompes piedra',
  canon: '¡Cañón! Empiezas hondo',
  pelusa: '¡Pelusa! Te ayuda',
  eco: '¡Eco! Gemas vienen',
  onda: '¡Onda! Rompe alrededor',
  escudo: '¡Escudo! Para golpes',
  turbo: '¡Turbo! Acelerones solos',
  farol: '¡Farol! Más luces',
  olfa: '¡Olfa! Te ayuda',
  llave: '¡Llave! Más cofres',
  mazo: '¡Mazo! Te ayuda',
  conchi: '¡Conchi! Te ayuda',
  veta: '¡Veta! Gemas gordas',
  aguijon: '¡Aguijón! Pincha abajo',
  surco: '¡Surco! Dos túneles',
  flor: '¡Flor! Muerde seis',
  sorbo: '¡Sorbo! Recuperas energía',
  gigante: '¡Gigante! Frenesí enorme',
  ariete: '¡Ariete! Empujas rocas',
  alas: '¡Alas! Subes mejor',
  racha: '¡Racha! Dura más',
  lumi: '¡Lumi! Te ayuda',
  brote: '¡Chispa! Frenesí antes',
  festin: '¡Festín! Atrae gemas',
};
for (const x of TODAS) { x.cartel = CARTEL[x.id]; x.que = QUE[x.id]; }
export default TODAS;
export const MUNDO_NOMBRE = { huerto: 'Huerto', cristal: 'Grutas', panal: 'Panal' };
// gemas que vale cada pepita de mineral enterrada (antes era otra moneda)
export const PEPITA = { huerto: 4, cristal: 60, panal: 400 };   // solo para partidas viejas que aún traen mineral
