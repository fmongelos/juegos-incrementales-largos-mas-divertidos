// Catorce misiones de El Panal. `ambar` del recuento es el mineral del mundo (jalea).
import { e, si, total, m } from './formato.js';
const M = 'panal';
export default [
  m('p-entra', M, 'historia', 'Dulce entrada', 1, [
    e('Cruza 12 celdas de miel en un viaje', 'miel', 12, { gemas: 2000 }),
    e('Baja 250 m', 'prof', 250, { jalea: 5 }),
    e('Baja 250 m sin pisar más de 5 de miel', 'prof', 250, { gemas: 6250 }, si((c) => c.miel <= 5)),
  ]),
  m('p-zumbo', M, 'historia', 'El abejorro cautivo', 2, [
    e('Baja 410 m', 'prof', 410, { personaje: 'zumbo' }),
    e('Deja 3 abejas pegadas en un viaje', 'atrapadas', 3, { jalea: 6 }),
    e('Llega a 580 m', 'prof', 580, { gemas: 15000 }),
  ]),
  m('p-fondo', M, 'historia', 'Hasta el trono', 3, [
    e('Entra en La Guardería', 'prof', 600, { gemas: 7500 }),
    e('Entra en la Sala del Trono', 'prof', 1000, { jalea: 10 }),
    e('Llega a 900 m con 2 golpes como mucho', 'prof', 900, { gemas: 37500, fichas: 2 }, si((c) => c.golpes <= 2)),
  ]),
  m('p-reina', M, 'historia', 'Jaque a la Reina', 4, [
    e('Vence a La Reina Zángana', 'guardian', 1, { jalea: 10 }),
    e('Llega al corazón', 'corazon', 1, { gemas: 37500 }),
    e('Vence a la Reina sin usar tu habilidad', 'guardian', 1, { gemas: 50000, fichas: 3 }, si((c) => !c.habilidades)),
  ]),
  m('p-pegajoso', M, 'secundaria', 'Papel cazamoscas', 3, [
    e('Deja 2 abejas pegadas en un viaje', 'atrapadas', 2, { gemas: 2500 }),
    e('Deja 30 abejas pegadas en total', 'atrapadas', 30, { jalea: 8 }, total),
    e('Deja 8 abejas pegadas en un viaje', 'atrapadas', 8, { gemas: 20000, fichas: 2 }),
  ]),
  m('p-fuga', M, 'secundaria', 'A la carrera', 3, [
    e('Despista 2 abejas en un viaje', 'esquivadas', 2, { gemas: 2500 }),
    e('Despista 8 abejas en un viaje', 'esquivadas', 8, { jalea: 8 }),
    e('Baja 580 m sin que te piquen', 'prof', 580, { gemas: 25000 }, si((c) => !c.golpes)),
  ]),
  m('p-dieta', M, 'secundaria', 'Sin azúcar', 3, [
    e('Baja 140 m sin tocar la miel', 'prof', 140, { gemas: 2500 }, si((c) => !c.miel)),
    e('Baja 340 m sin tocar la miel', 'prof', 340, { jalea: 8 }, si((c) => !c.miel)),
    e('Cruza 60 celdas de miel en un viaje', 'miel', 60, { gemas: 20000 }),
  ]),
  m('p-jalea', M, 'secundaria', 'Catador real', 2, [
    e('Junta 25 de jalea en total', 'ambar', 25, { gemas: 2000 }, total),
    e('Saca 12 de jalea en un viaje', 'ambar', 12, { jalea: 5 }),
    e('Cruza 3 bocas arriesgadas en un viaje', 'riesgo', 3, { gemas: 25000 }),
  ]),
  m('p-racha', M, 'secundaria', 'Danza de la abeja', 3, [
    e('Racha de 60 gemas', 'combo', 60, { gemas: 2500 }),
    e('Sube 60 m en un viaje', 'subidas', 60, { jalea: 6 }),
    e('Racha de 180 gemas', 'combo', 180, { gemas: 25000 }),
  ]),
  m('p-cofres', M, 'secundaria', 'La cámara del tesoro', 2, [
    e('Abre 2 cofres en un viaje', 'cofres', 2, { gemas: 3000 }),
    e('Abre 30 cofres en total', 'cofres', 30, { fichas: 3 }, total),
    e('Encuentra 2 hallazgos en un viaje', 'raros', 2, { gemas: 15000 }),
  ]),
  m('p-solo', M, 'secundaria', 'Obrera solitaria', 3, [
    e('Baja 230 m sin mutar más de 1 vez', 'prof', 230, { gemas: 2500 }, si((c) => c.mutaciones <= 1)),
    e('Baja 510 m sin usar tu habilidad', 'prof', 510, { jalea: 8 }, si((c) => !c.habilidades)),
    e('Aplasta 3 abejas con rocas en total', 'aplastados', 3, { gemas: 17500 }, total),
  ]),
  m('p-laberinto', M, 'secundaria', 'Camino recto', 3, [
    e('Baja 280 m subiendo menos de 3 m', 'prof', 280, { gemas: 3000 }, si((c) => c.subidas < 3)),
    e('Baja 580 m subiendo menos de 8 m', 'prof', 580, { jalea: 10 }, si((c) => c.subidas < 8)),
    e('Cruza 3 bocas seguras en un viaje', 'seguro', 3, { gemas: 15000 }),
  ]),
  m('p-prisa', M, 'maestria', 'Vuelo nupcial', 5, [
    e('Llega a 460 m en menos de 80 s', 'prof', 460, { gemas: 12500 }, si((c, V) => V.dur < 80)),
    e('Llega a 800 m en menos de 140 s', 'prof', 800, { jalea: 13 }, si((c, V) => V.dur < 140)),
    e('Vence a la Reina sin que nada te toque', 'guardian', 1, { gemas: 75000, fichas: 4 }, si((c) => !c.golpes)),
  ]),
  m('p-abstemio', M, 'maestria', 'Voluntad de cera', 5, [
    e('Baja 460 m tocando 3 de miel como mucho', 'prof', 460, { gemas: 12500 }, si((c) => c.miel <= 3)),
    e('Consigue 2 evoluciones en un viaje', 'evoluciones', 2, { jalea: 13 }),
    e('Llega al corazón con 3 mutaciones o menos', 'corazon', 1, { gemas: 75000 }, si((c) => c.mutaciones <= 3)),
  ]),
];
