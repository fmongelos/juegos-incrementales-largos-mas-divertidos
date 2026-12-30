// Catorce misiones del Mar Hundido: la estrella 1 enseña, la 2 pide intención y la 3 maestría.
import { m } from './formato.js';
import { r, prof, con } from './retos.js';
const M = 'mar';
const s = (reto, premio) => ({ ...reto, premio });
const seco = (c) => !c.nadado, sinAhogo = (c) => !c.ahogos;
export default [
  m('m-entra', M, 'historia', 'Pies mojados', 1, [
    s(r('Nada 5 s en un viaje', 'nadado', 5), { chatarra: 10 }),
    s(prof('Baja 150 m sin quedarte sin aire y con un solo aliado', 150, { aliados: 1 }, sinAhogo), { perla: 5 }),
    s(prof('Baja 250 m sin golpes y con un solo aliado', 250, { aliados: 1, cuida: true }), { fichas: 2 }),
  ]),
  m('m-riego', M, 'historia', 'El regante', 2, [
    s(r('Abre 3 almejas en un viaje', 'almejas', 3), { perla: 4 }),
    s(r('Abre 10 almejas con un solo aliado', 'almejas', 10, { aliados: 1 }), { perla: 6 }),
    s(r('Abre 18 almejas sin usar tu habilidad', 'almejas', 18, { hab: false }), { fichas: 3 }),
  ]),
  m('m-fondo', M, 'historia', 'Hasta la fosa', 3, [
    s(prof('Entra en El Pecio', 260), { chatarra: 15 }),
    s(prof('Llega a 410 m sin ningún aliado', 410, { aliados: 0 }), { perla: 10 }),
    s(prof('Llega a 410 m sin ahogarte ni una vez y con Presión 1', 410, { presion: 1 }, sinAhogo), { fichas: 3 }),
  ]),
  m('m-capitan', M, 'historia', 'Motín a bordo', 4, [
    s(r('Deja varado al Capitán', 'drenado', 1), { perla: 8 }),
    s(r('Vence al Capitán con un solo aliado', 'guardian', 1, { aliados: 1 }), { fichas: 2 }),
    s(r('Vence al Capitán con Presión 2', 'guardian', 1, { presion: 2 }), { fichas: 4 }),
  ]),
  m('m-pesca', M, 'secundaria', 'Pesca en seco', 3, [
    s(r('Deja una medusa varada', 'varadas', 1), { chatarra: 10 }),
    s(r('Deja 2 medusas varadas sin usar tu habilidad', 'varadas', 2, { hab: false }), { perla: 8 }),
    s(r('Deja 3 medusas varadas sin golpes', 'varadas', 3, { cuida: true }), { fichas: 2 }),
  ]),
  m('m-puas', M, 'secundaria', 'Nada de pinchos', 3, [
    s(r('Aplasta un erizo con una roca', 'aplastados', 1), { chatarra: 10 }),
    s(r('Come 4 erizos sin usar tu habilidad', 'erizos', 4, { hab: false }), { perla: 8 }),
    s(prof('Baja 350 m sin golpes y sin habilidad', 350, { cuida: true, hab: false }), { fichas: 2 }),
  ]),
  m('m-corriente', M, 'secundaria', 'Marinero de río', 2, [
    s(r('Cruza 8 celdas de corriente', 'corrientes', 8), { chatarra: 10 }),
    s(r('Cruza 25 celdas de corriente con un solo aliado', 'corrientes', 25, { aliados: 1 }), { perla: 8 }),
    s(r('Cruza 45 celdas de corriente sin golpes', 'corrientes', 45, { cuida: true }), { fichas: 2 }),
  ]),
  m('m-gato', M, 'secundaria', 'Gato escaldado', 3, [
    s(prof('Baja 60 m sin mojarte', 60, {}, seco), { chatarra: 10 }),
    s(prof('Baja 120 m sin mojarte', 120, {}, seco), { perla: 8 }),
    s(prof('Baja 220 m nadando 3 s como mucho', 220, {}, (c) => (c.nadado || 0) <= 3), { fichas: 2 }),
  ]),
  m('m-buzo', M, 'secundaria', 'Pulmones de buzo', 3, [
    s(r('Rompe 6 burbujas en un viaje', 'burbujas', 6), { chatarra: 10 }),
    s(r('Nada 25 s sin ahogarte y con un solo aliado', 'nadado', 25, { aliados: 1 }, sinAhogo), { perla: 8 }),
    s(r('Nada 40 s en un viaje sin usar tu habilidad', 'nadado', 40, { hab: false }), { fichas: 2 }),
  ]),
  m('m-perla', M, 'secundaria', 'Collar de perlas', 2, [
    s(r('Saca 8 de perla sin ningún aliado', 'ambar', 8, { aliados: 0 }), { chatarra: 15 }),
    s(r('Cruza 2 bocas arriesgadas sin usar tu habilidad', 'riesgo', 2, { hab: false, boca: 'riesgo' }), { fichas: 1 }),
    s(r('Saca 12 de perla con Presión 1', 'ambar', 12, { presion: 1 }), { fichas: 3 }),
  ]),
  m('m-racha', M, 'secundaria', 'Ola tras ola', 3, [
    s(r('Dos frenesís con un solo aliado', 'frenesis', 2, { aliados: 1 }), { chatarra: 15 }),
    s(r('Racha de 80 sin usar tu habilidad', 'combo', 80, { hab: false }), { perla: 8 }),
    s(r('Racha de 120 con el Corte Real puesto', 'combo', 120, con('corte', { aliados: 1 })), { fichas: 3 }),
  ]),
  m('m-cofres', M, 'secundaria', 'El botín del pecio', 3, [
    s(r('Abre un cofre', 'cofres', 1), { chatarra: 10 }),
    s(r('Entra en una cámara oculta desde abajo', 'porAbajo', 1, { busca: 'porAbajo' }), { perla: 8 }),
    s(r('Abre 2 cofres y 8 almejas con un solo aliado', 'cofres', 2, { aliados: 1 }, (c) => c.almejas >= 8), { fichas: 3 }),
  ]),
  m('m-prisa', M, 'secundaria', 'Marea viva', 4, [
    s(prof('Llega a 200 m en menos de 80 s con un solo aliado', 200, { aliados: 1 }, (c, V) => V.dur < 80), { chatarra: 20 }),
    s(prof('Llega a 350 m en menos de 120 s sin habilidad', 350, { hab: false }, (c, V) => V.dur < 120), { perla: 10 }),
    s(r('Vence al Capitán sin golpes y sin aliados', 'guardian', 1, { cuida: true, aliados: 0 }), { fichas: 5 }),
  ]),
  m('m-muta', M, 'secundaria', 'Criatura marina', 3, [
    s(r('Muta 3 veces en un viaje', 'mutaciones', 3), { chatarra: 10 }),
    s(r('Llega al corazón con un solo aliado', 'corazon', 1, { aliados: 1 }), { fichas: 2 }),
    s(r('Consigue la evolución Cohete', 'evoluciones', 1, con('cohete')), { perla: 10 }),
  ]),
];
