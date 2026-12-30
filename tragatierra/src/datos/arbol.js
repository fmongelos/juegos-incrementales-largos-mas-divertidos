// Árbol permanente. Aditivo dentro de cada rama. Coste del nivel n: gemas*g^n (y ámbar si lo pide).
// req: nodo con al menos 1 nivel. cond: {record} m en El Huerto o {estrellas} totales.
export const RAMAS = ['Boca', 'Cuerpo', 'Ojo', 'Manada', 'Suerte'];
// Cada nivel cambia al menos un 12 % algo que se ve, o desbloquea algo. Las que solo dan dinero son pocas.
// Coste del nivel n: gemas * g^n. Las puertas (récord o estrellas) suben de escalón.
const G = 1.9;
const n = (rama, id, nombre, desc, max, gemas, mods, efecto, extra = {}) => ({ id, rama, nombre, desc, max, gemas: gemas * 2, g: G, mods, efecto, ...extra });
const pct = (v) => '+' + Math.round(v * 100) + ' %';
const geo = (paso, l) => paso ** l;
const dec = (v) => v.toFixed(1).replace('.', ',');

export default [
  n('Boca', 'bocaza', 'Bocaza', 'Abre un túnel más ancho', 4, 250, (st, l) => { st.rad *= geo(1.13, l); }, (l) => pct(geo(1.13, l) - 1)),
  n('Boca', 'mordisco', 'Mordisco', 'Muerde la tierra más deprisa', 4, 220, (st, l) => { st.fuerza *= geo(1.22, l); }, (l) => pct(geo(1.22, l) - 1), { req: 'bocaza' }),
  n('Boca', 'sierra', 'Sierra', 'La piedra dura cede antes', 3, 900, (st, l) => { st.dura += 0.5 * l; }, (l) => pct(0.5 * l), { req: 'mordisco', cond: { record: 80 } }),
  n('Boca', 'cuerno', 'Taladro', 'Parte las rocas enseguida', 3, 2200, (st, l) => { st.roca += 1.2 * l; }, (l) => pct(1.2 * l), { req: 'sierra', cond: { record: 180 }, ambar: 8 }),
  n('Boca', 'racha', 'Paladar', 'La racha tarda más en perderse', 3, 600, (st, l) => { st.combo += 0.3 * l; }, (l) => '+' + dec(0.3 * l) + ' s', { req: 'bocaza', cond: { estrellas: 2 } }),

  n('Cuerpo', 'panza', 'Panza', 'Cada viaje dura más', 7, 160, (st, l) => { st.energia = Math.round(st.energia * geo(1.13, l)); }, (l) => '+' + Math.round(38 * (geo(1.13, l) - 1)) + ' s'),
  n('Cuerpo', 'patas', 'Patitas', 'Excavas más rápido', 5, 260, (st, l) => { st.vel *= geo(1.12, l); }, (l) => pct(geo(1.12, l) - 1), { req: 'panza' }),
  n('Cuerpo', 'fotosintesis', 'Chupaluz', 'La energía que encuentras dura más', 3, 700, (st, l) => { st.luz += 0.6 * l; }, (l) => '+' + dec(0.6 * l) + ' s', { req: 'panza', cond: { record: 60 } }),
  n('Cuerpo', 'cascara', 'Cáscara', 'Los golpes quitan menos', 3, 600, (st, l) => { st.golpe *= 1 - 0.18 * l; }, (l) => '-' + 18 * l + ' %', { req: 'patas' }),
  n('Cuerpo', 'cintura', 'Cintura', 'Giras más rápido', 3, 800, (st, l) => { st.giro *= geo(1.18, l); }, (l) => pct(geo(1.18, l) - 1), { req: 'patas', cond: { record: 100 } }),

  n('Ojo', 'iman', 'Imán', 'Atrae las gemas cercanas', 4, 450, (st, l) => { if (l) st.iman += 1.1 + 0.55 * l; }, (l) => dec(l ? 1.1 + 0.55 * l : 0) + ' m'),
  n('Ojo', 'brillo', 'Lupa', 'Cada gema paga más', 5, 500, (st, l) => { st.valor *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1), { req: 'iman' }),
  n('Ojo', 'vetas', 'Olfato de veta', 'Aparecen más vetas', 3, 900, (st, l) => { st.veta += 0.15 * l; }, (l) => pct(0.15 * l), { req: 'brillo', cond: { record: 90 } }),
  n('Ojo', 'resina', 'Ojo de ámbar', 'A veces el ámbar sale doble', 3, 800, (st, l) => { st.mineral += 0.2 * l; }, (l) => 20 * l + ' %', { req: 'iman', cond: { record: 80 } }),
  n('Ojo', 'trasto', 'Curiosidad', 'Aparecen más hallazgos', 3, 1000, (st, l) => { st.raro += 0.4 * l; }, (l) => pct(0.4 * l), { req: 'vetas', cond: { estrellas: 6 } }),

  n('Manada', 'mimos', 'Mimos', 'Tus aliados muerden más fuerte y ancho', 4, 400, (st, l) => { st.aliadoFuerza *= geo(1.25, l); st.aliadoAlcance *= geo(1.05, l); }, (l) => pct(geo(1.25, l) - 1)),
  n('Manada', 'trote', 'Trote', 'Tus aliados se mueven más', 3, 600, (st, l) => { st.aliadoVel *= geo(1.15, l); }, (l) => pct(geo(1.15, l) - 1), { req: 'mimos' }),
  n('Manada', 'alcance', 'Hocico', 'Tus aliados llegan más lejos', 3, 900, (st, l) => { st.aliadoAlcance *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1), { req: 'mimos', cond: { record: 100 } }),
  n('Manada', 'manada', 'Sitio en la manada', 'Lleva un aliado más', 1, 4000, (st, l) => { st.aliados += l; }, (l) => '' + (1 + l), { req: 'mimos', cond: { record: 150 }, ambar: 30 }),
  n('Manada', 'silbido', 'Silbido', 'Tu habilidad se carga antes', 3, 700, (st, l) => { st.carga += 0.15 * l; }, (l) => pct(0.15 * l), { cond: { estrellas: 3 } }),

  n('Suerte', 'furor', 'Furor', 'El frenesí dura más', 4, 350, (st, l) => { st.frenesi += 0.6 * l; }, (l) => '+' + dec(0.6 * l) + ' s'),
  n('Suerte', 'geodas', 'Zahorí', 'Más geodas', 3, 800, (st, l) => { st.geoda += 0.15 * l; }, (l) => pct(0.15 * l), { req: 'furor' }),
  n('Suerte', 'joyero', 'Joyero', 'Las gemas gordas pagan más', 4, 900, (st, l) => { st.gorda *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1), { req: 'geodas', cond: { record: 90 } }),
  n('Suerte', 'brote', 'Brote', 'Mutas antes', 3, 700, (st, l) => { st.mutaMeta = Math.round(st.mutaMeta * (1 - 0.13 * l)); }, (l) => '-' + 13 * l + ' %', { req: 'furor', cond: { record: 60 } }),
  n('Suerte', 'capricho', 'Capricho', 'Eliges entre 4 mutaciones', 1, 3500, (st, l) => { st.opciones += l; }, (l) => '' + (3 + l), { req: 'brote', cond: { estrellas: 7 }, ambar: 25 }),
  n('Suerte', 'veta-ambar', 'Resinera', 'Más ámbar enterrado', 3, 900, (st, l) => { st.minerales += 0.25 * l; }, (l) => pct(0.25 * l), { req: 'brote', cond: { record: 120 } }),
];
