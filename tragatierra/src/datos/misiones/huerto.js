// Seis misiones de El Huerto, 3 estrellas con condiciones distintas.
// Estrella: {texto, cuenta, meta, total?: suma entre viajes, si?(cuenta,V), premio}. premio: {gemas, ambar, fichas, huevo, personaje}
const e = (texto, cuenta, meta, premio, extra) => ({ texto, cuenta, meta, premio, ...extra });
export default [
  { id: 'h-abajo', mundo: 'huerto', tipo: 'historia', nombre: 'Hacia abajo', dificultad: 1, estrellas: [
    e('Baja 60 m', 'prof', 60, { gemas: 80 }),
    e('Baja 200 m', 'prof', 200, { ambar: 12 }),
    e('Baja 120 m sin recibir golpes', 'prof', 120, { gemas: 500 }, { si: (c) => c.golpes === 0 }),
  ] },
  { id: 'h-raices', mundo: 'huerto', tipo: 'historia', nombre: 'Tirachinas', dificultad: 2, estrellas: [
    e('Usa 3 raíces en un viaje', 'impulsos', 3, { gemas: 120 }),
    e('Encadena 3 raíces seguidas', 'cadena', 3, { huevo: 'pelusa' }),
    e('Usa 80 raíces en total', 'impulsos', 80, { ambar: 30 }, { total: true }),
  ] },
  { id: 'h-topos', mundo: 'huerto', tipo: 'secundaria', nombre: 'Al ladrón', dificultad: 2, estrellas: [
    e('Caza un topo', 'topos', 1, { gemas: 150 }),
    e('Caza 8 topos en total', 'topos', 8, { personaje: 'bolo' }, { total: true }),
    e('Aplasta un topo soltándole una roca', 'aplastados', 1, { ambar: 25, fichas: 1 }),
  ] },
  { id: 'h-ambar', mundo: 'huerto', tipo: 'secundaria', nombre: 'Coleccionista de ámbar', dificultad: 2, estrellas: [
    e('Junta 30 de ámbar en total', 'ambar', 30, { gemas: 200 }, { total: true }),
    e('Saca 12 de ámbar en un viaje', 'ambar', 12, { ambar: 15 }),
    e('Cruza 2 bocas arriesgadas en un viaje', 'riesgo', 2, { gemas: 700 }),
  ] },
  { id: 'h-racha', mundo: 'huerto', tipo: 'maestria', nombre: 'Sin respirar', dificultad: 3, estrellas: [
    e('Racha de 35 gemas', 'combo', 35, { gemas: 200 }),
    e('Dos frenesís en un viaje', 'frenesis', 2, { ambar: 15 }),
    e('Racha de 90 gemas', 'combo', 90, { gemas: 800 }),
  ] },
  { id: 'h-nabo', mundo: 'huerto', tipo: 'historia', nombre: 'Despierta al Huerto', dificultad: 4, estrellas: [
    e('Vence a Don Nabo', 'guardian', 1, { ambar: 30 }),
    e('Llega al corazón', 'corazon', 1, { gemas: 1500 }),
    e('Llega al corazón con 3 mutaciones o menos', 'corazon', 1, { gemas: 1500 }, { si: (c) => c.mutaciones <= 3 }),
  ] },
];
