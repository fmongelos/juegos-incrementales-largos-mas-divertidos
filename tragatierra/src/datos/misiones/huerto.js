// Catorce misiones de El Huerto, 3 estrellas con condiciones distintas.
// Estrella: {texto, cuenta, meta, total?: suma entre viajes, si?(cuenta,V), premio}. premio: {gemas, ambar, fichas, huevo, personaje}
import { e, si, total, m } from './formato.js';
export default [
  { id: 'h-abajo', mundo: 'huerto', tipo: 'historia', nombre: 'Hacia abajo', dificultad: 1, estrellas: [
    e('Baja 190 m', 'prof', 190, { gemas: 40 }),
    e('Baja 640 m', 'prof', 640, { ambar: 4 }),
    e('Baja 380 m sin recibir golpes', 'prof', 380, { gemas: 250 }, { si: (c) => c.golpes === 0 }),
  ] },
  { id: 'h-raices', mundo: 'huerto', tipo: 'historia', nombre: 'Tirachinas', dificultad: 2, estrellas: [
    e('Usa 3 raíces en un viaje', 'impulsos', 3, { gemas: 60 }),
    e('Encadena 3 raíces seguidas', 'cadena', 3, { huevo: 'pelusa' }),
    e('Usa 80 raíces en total', 'impulsos', 80, { ambar: 10 }, { total: true }),
  ] },
  { id: 'h-topos', mundo: 'huerto', tipo: 'secundaria', nombre: 'Al ladrón', dificultad: 2, estrellas: [
    e('Caza un topo', 'topos', 1, { gemas: 75 }),
    e('Caza 8 topos en total', 'topos', 8, { personaje: 'bolo' }, { total: true }),
    e('Aplasta un topo soltándole una roca', 'aplastados', 1, { ambar: 8, fichas: 1 }),
  ] },
  { id: 'h-ambar', mundo: 'huerto', tipo: 'secundaria', nombre: 'Coleccionista de ámbar', dificultad: 2, estrellas: [
    e('Junta 30 de ámbar en total', 'ambar', 30, { gemas: 100 }, { total: true }),
    e('Saca 12 de ámbar en un viaje', 'ambar', 12, { ambar: 5 }),
    e('Cruza 2 bocas arriesgadas en un viaje', 'riesgo', 2, { gemas: 350 }),
  ] },
  { id: 'h-racha', mundo: 'huerto', tipo: 'maestria', nombre: 'Sin respirar', dificultad: 3, estrellas: [
    e('Racha de 35 gemas', 'combo', 35, { gemas: 100 }),
    e('Dos frenesís en un viaje', 'frenesis', 2, { ambar: 5 }),
    e('Racha de 90 gemas', 'combo', 90, { gemas: 400 }),
  ] },
  { id: 'h-nabo', mundo: 'huerto', tipo: 'historia', nombre: 'Despierta al Huerto', dificultad: 4, estrellas: [
    e('Vence a Don Nabo', 'guardian', 1, { ambar: 10 }),
    e('Llega al corazón', 'corazon', 1, { gemas: 750 }),
    e('Llega al corazón con 3 mutaciones o menos', 'corazon', 1, { gemas: 750 }, { si: (c) => c.mutaciones <= 3 }),
  ] },
  m('h-descenso', 'huerto', 'historia', 'La Despensa', 3, [
    e('Entra en Raizal', 'prof', 250, { gemas: 50 }),
    e('Entra en La Despensa', 'prof', 1100, { ambar: 6 }),
    e('Llega a 960 m sin usar tu habilidad', 'prof', 960, { gemas: 1250, fichas: 1 }, si((c) => !c.habilidades)),
  ]),
  m('h-concha', 'huerto', 'secundaria', 'Paraguas vivo', 1, [
    e('Rompe 10 rocas en un viaje', 'rocas', 10, { huevo: 'conchi' }),
    e('Baja 320 m sin que nada te toque', 'prof', 320, { gemas: 200 }, si((c) => !c.golpes)),
    e('Rompe 300 rocas en total', 'rocas', 300, { ambar: 6 }, total),
  ]),
  m('h-curioso', 'huerto', 'secundaria', 'Trastos del abuelo', 2, [
    e('Encuentra un hallazgo', 'raros', 1, { gemas: 100 }),
    e('Encuentra 8 hallazgos en total', 'raros', 8, { huevo: 'olfa' }, total),
    e('Encuentra 3 hallazgos en un viaje', 'raros', 3, { gemas: 1000, fichas: 1 }),
  ]),
  m('h-prudente', 'huerto', 'secundaria', 'Por el camino largo', 2, [
    e('Cruza 2 bocas seguras en un viaje', 'seguro', 2, { gemas: 100 }),
    e('Llega a 640 m solo por bocas seguras', 'prof', 640, { ambar: 5 }, si((c) => !c.riesgo)),
    e('Cruza 3 bocas arriesgadas en un viaje', 'riesgo', 3, { gemas: 1250 }),
  ]),
  m('h-ayuno', 'huerto', 'secundaria', 'A dieta', 3, [
    e('Baja 100 m sin comer ni una gema', 'prof', 100, { gemas: 100 }, si((c) => !c.gemas)),
    e('Baja 260 m comiendo menos de 20 gemas', 'prof', 260, { gemas: 400 }, si((c) => c.gemas < 20)),
    e('Baja 480 m sin usar raíces', 'prof', 480, { ambar: 6 }, si((c) => !c.impulsos)),
  ]),
  m('h-yoyo', 'huerto', 'secundaria', 'Sube y baja', 2, [
    e('Sube 25 m en total en un viaje', 'subidas', 25, { gemas: 100 }),
    e('Sube 80 m en un viaje y aun así llega a 150', 'subidas', 80, { ambar: 5 }, si((c) => c.prof >= 150)),
    e('Abre 3 cofres en un viaje', 'cofres', 3, { fichas: 2 }),
  ]),
  m('h-muta', 'huerto', 'secundaria', 'Cuerpo raro', 2, [
    e('Muta 3 veces en un viaje', 'mutaciones', 3, { gemas: 150 }),
    e('Consigue una evolución', 'evoluciones', 1, { ambar: 6 }),
    e('Usa tu habilidad 4 veces en un viaje', 'habilidades', 4, { gemas: 750 }),
  ]),
  m('h-prisa', 'huerto', 'maestria', 'Contrarreloj', 4, [
    e('Llega a 320 m en menos de 45 s', 'prof', 320, { gemas: 250 }, si((c, V) => V.dur < 45)),
    e('Llega a 800 m en menos de 80 s', 'prof', 800, { ambar: 10 }, si((c, V) => V.dur < 80)),
    e('Vence a Don Nabo sin recibir ningún golpe', 'guardian', 1, { gemas: 2500, fichas: 3 }, si((c) => !c.golpes)),
  ]),
];

