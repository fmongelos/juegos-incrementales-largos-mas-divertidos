// Catorce misiones de las Grutas de Cristal. `ambar` del recuento es el mineral del mundo (prisma).
import { e, si, total, m } from './formato.js';
const M = 'cristal';
export default [
  m('c-entra', M, 'historia', 'El primer acorde', 1, [
    e('Parte una veta de 8 cristales', 'resonancia', 8, { gemas: 500 }),
    e('Baja 100 m', 'prof', 100, { huevo: 'lumi' }),
    e('Baja 100 m sin recibir golpes', 'prof', 100, { gemas: 1666 }, si((c) => !c.golpes)),
  ]),
  m('c-hilda', M, 'historia', 'La tejedora atrapada', 2, [
    e('Baja 160 m', 'prof', 160, { personaje: 'hilda' }),
    e('Sube 40 m en un viaje', 'subidas', 40, { prisma: 15 }),
    e('Llega a 230 m', 'prof', 230, { gemas: 5000 }),
  ]),
  m('c-fondo', M, 'historia', 'La Caja de Música', 3, [
    e('Entra en el Bosque de agujas', 'prof', 230, { gemas: 2000 }),
    e('Entra en La Caja de Música', 'prof', 370, { prisma: 30 }),
    e('Llega a 370 m con 2 golpes como mucho', 'prof', 370, { gemas: 10000, fichas: 2 }, si((c) => c.golpes <= 2)),
  ]),
  m('c-geoda', M, 'historia', 'Abre La Geoda', 4, [
    e('Vence a La Geoda', 'guardian', 1, { prisma: 30 }),
    e('Llega al corazón', 'corazon', 1, { gemas: 10000 }),
    e('Hiere a La Geoda soltándole una estalactita', 'derrumbes', 1, { gemas: 13333, fichas: 3 }),
  ]),
  m('c-canto', M, 'secundaria', 'El coro', 2, [
    e('Veta de 15 cristales', 'resonancia', 15, { gemas: 1000 }),
    e('Veta de 25 cristales', 'resonancia', 25, { huevo: 'mazo' }),
    e('Veta de 40 cristales', 'resonancia', 40, { gemas: 10000, fichas: 2 }),
  ]),
  m('c-silencio', M, 'secundaria', 'De puntillas', 3, [
    e('Baja 60 m sin hacer resonar más de 3 cristales', 'prof', 60, { gemas: 666 }, si((c) => c.resonancia <= 3)),
    e('Baja 150 m sin vetas de más de 8', 'prof', 150, { prisma: 20 }, si((c) => c.resonancia <= 8)),
    e('Llega a 100 m comiendo menos de 60 gemas', 'prof', 100, { gemas: 5000 }, si((c) => c.gemas < 60)),
  ]),
  m('c-esquirla', M, 'secundaria', 'Cazaesquirlas', 2, [
    e('Deshaz 2 esquirlas en un viaje', 'esquirlas', 2, { gemas: 833 }),
    e('Deshaz 25 esquirlas en total', 'esquirlas', 25, { prisma: 20 }, total),
    e('Aplasta una esquirla con algo que caiga', 'aplastados', 1, { gemas: 4000 }),
  ]),
  m('c-racha', M, 'secundaria', 'Sin desafinar', 3, [
    e('Racha de 60 gemas', 'combo', 60, { gemas: 1000 }),
    e('Tres frenesís en un viaje', 'frenesis', 3, { prisma: 20 }),
    e('Racha de 160 gemas', 'combo', 160, { gemas: 8333 }),
  ]),
  m('c-prisma', M, 'secundaria', 'Lapidario', 2, [
    e('Junta 25 de prisma en total', 'ambar', 25, { gemas: 666 }, total),
    e('Saca 12 de prisma en un viaje', 'ambar', 12, { prisma: 15 }),
    e('Cruza 2 bocas arriesgadas en un viaje', 'riesgo', 2, { gemas: 6666 }),
  ]),
  m('c-mudo', M, 'secundaria', 'A pulmón', 3, [
    e('Baja 80 m sin usar tu habilidad', 'prof', 80, { gemas: 833 }, si((c) => !c.habilidades)),
    e('Baja 200 m sin usar tu habilidad', 'prof', 200, { prisma: 20 }, si((c) => !c.habilidades)),
    e('Llega a 250 m por bocas seguras', 'prof', 250, { gemas: 8333 }, si((c) => !c.riesgo)),
  ]),
  m('c-cofres', M, 'secundaria', 'Joyeros dormidos', 2, [
    e('Abre 2 cofres en un viaje', 'cofres', 2, { gemas: 1000 }),
    e('Abre 25 cofres en total', 'cofres', 25, { fichas: 3 }, total),
    e('Encuentra 2 hallazgos en un viaje', 'raros', 2, { gemas: 5000 }),
  ]),
  m('c-bolo', M, 'secundaria', 'Trabajo de cantero', 3, [
    e('Rompe 15 rocas en un viaje', 'rocas', 15, { gemas: 833 }),
    e('Baja 150 m rompiendo menos de 3 rocas', 'prof', 150, { prisma: 20 }, si((c) => c.rocas < 3)),
    e('Muta 4 veces en un viaje', 'mutaciones', 4, { gemas: 5000 }),
  ]),
  m('c-pulso', M, 'maestria', 'Pulso de relojero', 5, [
    e('Llega a 200 m en menos de 75 s', 'prof', 200, { gemas: 3333 }, si((c, V) => V.dur < 75)),
    e('Llega a 300 m sin tocar cristal negro ni recibir golpes', 'prof', 300, { prisma: 40 }, si((c) => !c.golpes)),
    e('Vence a La Geoda sin recibir golpes', 'guardian', 1, { gemas: 20000, fichas: 4 }, si((c) => !c.golpes)),
  ]),
  m('c-director', M, 'maestria', 'Director de orquesta', 5, [
    e('Dos evoluciones en un viaje', 'evoluciones', 2, { gemas: 3333 }),
    e('Veta de 60 cristales', 'resonancia', 60, { prisma: 40 }),
    e('Llega al corazón sin usar tu habilidad', 'corazon', 1, { gemas: 20000 }, si((c) => !c.habilidades)),
  ]),
];
