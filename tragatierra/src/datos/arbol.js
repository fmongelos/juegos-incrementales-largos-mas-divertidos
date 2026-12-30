// Árbol permanente. Aditivo dentro de cada rama. Coste del nivel n: gemas*g^n (y ámbar si lo pide).
// req: nodo con al menos 1 nivel. cond: {record} m en El Huerto o {estrellas} totales.
export const RAMAS = ['Boca', 'Cuerpo', 'Ojo', 'Manada', 'Suerte'];
// Cada nivel cambia al menos un 12 % algo que se ve, o desbloquea algo. Las que solo dan dinero son pocas.
// Coste del nivel n: gemas * g^n. Las puertas (récord o estrellas) suben de escalón.
const G = 1.9;
// cuánto cuesta cada rama (medido con tools/completista.mjs); las dos primeras compras quedan como estaban
const CARO = { gemas: 10, mineral: 5 }, HUERTO = { gemas: 3, mineral: 2 };
const n = (rama, id, nombre, desc, max, gemas, mods, efecto, extra = {}) => ({ id, rama, nombre, desc, max, gemas: gemas * 2 * (id === 'bocaza' || id === 'panza' ? 1 : HUERTO.gemas), g: G, mods, efecto, ...extra,
  // Todo pide mineral (menos las dos primeras, que se compran nada más empezar): así cada viaje da para una o dos compras.
  ambar: id === 'bocaza' || id === 'panza' ? 0 : Math.round((MINERAL[id] || (max >= 6 ? 6 : 9)) * HUERTO.mineral) });
const MINERAL = { manada: 25, capricho: 20, cuerno: 6, sierra: 4 };
const pct = (v) => '+' + Math.round(v * 100) + ' %';
const geo = (paso, l) => paso ** l;
const dec = (v) => v.toFixed(1).replace('.', ',');

// Ramas de los mundos siguientes: precio base del mundo x peso; se pagan también con su mineral.
export const rama2 = (mundo, base, lista) => lista.map(([rama, id, nombre, desc, max, peso, mods, efecto]) =>
  ({ rama, id, nombre, desc, max, gemas: Math.round(base * peso * CARO.gemas), g: 1.75, mods, efecto, mundo, ambar: Math.round((6 + peso * 3.4) * CARO.mineral) }));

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

  // ---- Grutas de Cristal (cuestan prisma) ----
  ...rama2('cristal', 30000, [
    ['Boca', 'diamante', 'Diente de diamante', 'Muerde todo más deprisa', 5, 1, (st, l) => { st.fuerza *= geo(1.18, l); }, (l) => pct(geo(1.18, l) - 1)],
    ['Boca', 'buril', 'Buril', 'La piedra y la roca ceden antes', 4, 1.3, (st, l) => { st.dura *= geo(1.2, l); st.roca *= geo(1.2, l); }, (l) => pct(geo(1.2, l) - 1)],
    ['Boca', 'fauces', 'Fauces', 'Boca más ancha', 3, 2.5, (st, l) => { st.rad *= geo(1.12, l); }, (l) => pct(geo(1.12, l) - 1)],
    ['Cuerpo', 'cantimplora', 'Cantimplora', 'Más energía', 6, 0.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.12, l)); }, (l) => pct(geo(1.12, l) - 1)],
    ['Cuerpo', 'escamas', 'Escamas', 'Los golpes quitan menos', 3, 1.5, (st, l) => { st.golpe *= 1 - 0.14 * l; }, (l) => '-' + 14 * l + ' %'],
    ['Cuerpo', 'zancada', 'Zancada', 'Excavas más rápido', 3, 2, (st, l) => { st.vel *= geo(1.12, l); }, (l) => pct(geo(1.12, l) - 1)],
    ['Ojo', 'faceta', 'Faceta', 'Cada gema paga más', 3, 1.6, (st, l) => { st.valor *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1)],
    ['Ojo', 'brujula', 'Brújula de cuarzo', 'Imán más fuerte', 3, 1.5, (st, l) => { st.iman += 0.6 * l; }, (l) => '+' + dec(0.6 * l) + ' m'],
    ['Ojo', 'cerrajero', 'Cerrajero', 'Más cofres en tu camino', 3, 2, (st, l) => { st.cofre += 0.05 * l; }, (l) => pct(0.05 * l)],
    ['Manada', 'coro', 'Coro', 'Tus aliados muerden más', 5, 0.9, (st, l) => { st.aliadoFuerza *= geo(1.2, l); }, (l) => pct(geo(1.2, l) - 1)],
    ['Manada', 'trio', 'Trío', 'Lleva un aliado más', 1, 12, (st, l) => { st.aliados += l; }, (l) => '+' + l],
    ['Suerte', 'diapason', 'Diapasón', 'La racha dura más', 4, 1, (st, l) => { st.combo += 0.25 * l; }, (l) => '+' + dec(0.25 * l) + ' s'],
    ['Suerte', 'eclosion', 'Eclosión', 'Tu habilidad se carga antes', 3, 1.4, (st, l) => { st.carga += 0.15 * l; }, (l) => pct(0.15 * l)],
    ['Cuerpo', 'cuarzobazo', 'Corazón de cuarzo', 'Aún más energía', 4, 1.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.13, l)); }, (l) => pct(geo(1.13, l) - 1)],
    ['Cuerpo', 'destello', 'Destello', 'La energía que encuentras dura más', 3, 1.2, (st, l) => { st.luz += 0.7 * l; }, (l) => '+' + dec(0.7 * l) + ' s'],
    ['Boca', 'esmeril', 'Esmeril', 'Muerde más deprisa en lo hondo', 4, 2, (st, l) => { st.fuerza *= geo(1.15, l); }, (l) => pct(geo(1.15, l) - 1)],
    ['Suerte', 'veta-prisma', 'Cantera', 'Más prisma enterrado', 3, 1.4, (st, l) => { st.minerales += 0.3 * l; }, (l) => pct(0.3 * l)],
  ]),
  // ---- El Panal (cuestan jalea) ----
  ...rama2('panal', 250000, [
    ['Boca', 'mandibulon', 'Mandíbulas de cera', 'Muerde todo más deprisa', 5, 1, (st, l) => { st.fuerza *= geo(1.18, l); st.dura *= geo(1.08, l); }, (l) => pct(geo(1.18, l) - 1)],
    ['Boca', 'aguijon', 'Aguijón', 'Las rocas ceden y pagan', 4, 1.3, (st, l) => { st.roca *= geo(1.25, l); st.rocaGana += 6 * l; }, (l) => pct(geo(1.25, l) - 1)],
    ['Cuerpo', 'reserva', 'Reserva de miel', 'Más energía', 6, 0.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.12, l)); }, (l) => pct(geo(1.12, l) - 1)],
    ['Cuerpo', 'glotis', 'Glotis', 'La miel alimenta más', 3, 1.2, (st, l) => { st.mielAlimenta = geo(1.3, l); }, (l) => pct(geo(1.3, l) - 1)],
    ['Cuerpo', 'pelusilla', 'Pelusilla', 'Los golpes quitan menos', 3, 1.5, (st, l) => { st.golpe *= 1 - 0.14 * l; }, (l) => '-' + 14 * l + ' %'],
    ['Cuerpo', 'alitas', 'Alitas', 'Vuelas por tus túneles', 3, 2, (st, l) => { st.hilo *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1)],
    ['Ojo', 'jalear', 'Ojo compuesto', 'Cada gema paga más', 2, 2, (st, l) => { st.valor *= geo(1.14, l); }, (l) => pct(geo(1.14, l) - 1)],
    ['Ojo', 'catador', 'Catador', 'A veces la jalea sale doble', 3, 1.5, (st, l) => { st.mineral += 0.2 * l; }, (l) => 20 * l + ' %'],
    ['Manada', 'colmena', 'Colmena', 'Tus aliados muerden y corren más', 5, 0.9, (st, l) => { st.aliadoFuerza *= geo(1.2, l); st.aliadoVel *= geo(1.08, l); }, (l) => pct(geo(1.2, l) - 1)],
    ['Suerte', 'zumbido', 'Zumbido', 'El frenesí dura más', 4, 1, (st, l) => { st.frenesi += 0.5 * l; }, (l) => '+' + dec(0.5 * l) + ' s'],
    ['Cuerpo', 'panzal', 'Buche de obrera', 'Aún más energía', 4, 1.8, (st, l) => { st.energia = Math.round(st.energia * geo(1.13, l)); }, (l) => pct(geo(1.13, l) - 1)],
    ['Cuerpo', 'brillo-miel', 'Luz de miel', 'La energía que encuentras dura más', 3, 1.2, (st, l) => { st.luz += 0.8 * l; }, (l) => '+' + dec(0.8 * l) + ' s'],
    ['Boca', 'sierra-cera', 'Sierra de cera', 'La cera y la piedra ceden antes', 4, 2, (st, l) => { st.fuerza *= geo(1.15, l); st.dura *= geo(1.1, l); }, (l) => pct(geo(1.15, l) - 1)],
    ['Suerte', 'panalillo', 'Panalillo', 'Más jalea enterrada', 3, 1.4, (st, l) => { st.minerales += 0.3 * l; }, (l) => pct(0.3 * l)],
    ['Suerte', 'nectar', 'Néctar', 'Más geodas', 4, 1.6, (st, l) => { st.geoda += 0.12 * l; }, (l) => pct(0.12 * l)],
  ]),
];

