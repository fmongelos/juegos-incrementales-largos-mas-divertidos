// Las condiciones que mandan sobre las misiones de cada mundo. La estrella 1 enseña; la 2 pide intención (jugar de
// otra manera); la 3, maestría o una combinación concreta. Nunca «lo mismo pero más veces», nunca solo suerte.
// `como` dice cómo se persigue (lo usa tools/misiones.mjs). Los premios no dan gemas sueltas.
import { e } from './formato.js';

const tiene = (V, id) => V.mutaciones.some((m) => m.def.id === id);
const aliados = (V) => V.cfg.aliados.length;
// r(texto, cuenta, meta, como, condición extra): las condiciones de `como` se comprueban solas
export const r = (texto, cuenta, meta, como = {}, mas) => ({
  texto, cuenta, meta, como,
  si: (c, V) => (como.hab !== false || !c.habilidades) && (como.aliados === undefined || aliados(V) <= como.aliados)
    && (!como.presion || V.presion >= como.presion) && (como.boca !== 'seguro' || (!c.riesgo && c.seguro >= 2)) && (como.boca !== 'riesgo' || c.riesgo >= 2)
    && (!como.cuida || !c.golpes) && (!como.evo || tiene(V, como.evo)) && (!mas || mas(c, V)),
});
export const prof = (texto, d, como, mas) => r(texto, 'prof', d, como, mas);
const evo = { aspiradora: ['olfato', 'eco'], cohete: ['patas', 'cola'], latido: ['estomago', 'sifon'], corte: ['ritmo', 'brasa'], terremoto: ['caparazon', 'temblor'] };
export const con = (id, extra) => ({ evo: id, mut: evo[id], ...extra });
const sinRaices = (c) => !c.impulsos, sinGolpes = (c) => !c.golpes;

export const RETOS = {
  'h-abajo': [null, prof('Baja 250 m con un solo aliado como mucho', 250, { aliados: 1 }), prof('Baja 300 m sin golpes y con un solo aliado', 300, { aliados: 1, cuida: true })],
  'h-raices': [null, r('Encadena 3 raíces llevando un solo aliado', 'cadena', 3, { aliados: 1 }), r('Encadena 6 raíces sin usar tu habilidad', 'cadena', 6, { hab: false })],
  'h-topos': [null, r('Caza un topo sin usar tu habilidad y con un solo aliado', 'topos', 1, { hab: false, aliados: 1, busca: 'topo' }), r('Aplasta un topo con una roca, sin habilidad ni golpes', 'aplastados', 1, { cuida: true, hab: false, busca: 'topo' })],
  'h-ambar': [r('Saca 8 de ámbar sin ningún aliado', 'ambar', 8, { aliados: 0 }), r('Cruza 2 bocas arriesgadas sin usar tu habilidad', 'riesgo', 2, { hab: false, boca: 'riesgo' }), r('Saca 12 de ámbar con Presión 1', 'ambar', 12, { presion: 1 })],
  'h-racha': [null, r('Dos frenesís con un solo aliado y sin habilidad', 'frenesis', 2, { hab: false, aliados: 1 }), r('Racha de 80 con el Corte Real puesto', 'combo', 80, con('corte', { aliados: 1 }))],
  'h-nabo': [null, r('Llega al corazón con un solo aliado', 'corazon', 1, { aliados: 1 }), r('Vence a Don Nabo con Presión 2', 'guardian', 1, { presion: 2 })],
  'h-descenso': [null, prof('Llega a 300 m sin ningún aliado', 300, { aliados: 0 }), prof('Llega a 400 m sin usar raíces ni habilidad', 400, { hab: false, raiz: false }, sinRaices)],
  'h-concha': [null, prof('Baja 220 m sin golpes y con un aliado como mucho', 220, { aliados: 1, cuida: true }), prof('Baja 300 m con la evolución Terremoto', 300, con('terremoto'))],
  'h-curioso': [null, r('Entra en una cámara oculta desde abajo', 'porAbajo', 1, { busca: 'porAbajo' }), r('Entra desde abajo en una cámara oculta sin haber recibido golpes', 'porAbajo', 1, { busca: 'porAbajo', cuida: true, hab: false })],
  'h-prudente': [null, prof('Llega a 300 m solo por bocas seguras', 300, { boca: 'seguro' }), prof('Llega a 400 m por bocas seguras con Presión 1', 400, { boca: 'seguro', presion: 1 })],
  'h-ayuno': [prof('Baja 30 m sin comer ni una gema', 30, { dieta: true, ayuno: true }, (c) => !c.gemas), prof('Baja 80 m comiendo menos de 20 gemas', 80, { dieta: true, ayuno: true }, (c) => c.gemas < 20), prof('Baja 150 m comiendo menos de 60 gemas y sin raíces', 150, { dieta: true, ayuno: true, raiz: false }, (c) => c.gemas < 60 && !c.impulsos)],
  'h-yoyo': [null, r('Sube 80 m en un viaje y aun así llega a 150', 'subidas', 80, { sube: true }, (c) => c.prof >= 150), r('Vence a Don Nabo habiendo subido 60 m en el viaje', 'guardian', 1, { sube: true }, (c) => c.subidas >= 60)],
  'h-muta': [r('Muta 3 veces sin ningún aliado', 'mutaciones', 3, { aliados: 0 }), r('Consigue la Aspiradora (Olfato + Eco)', 'evoluciones', 1, con('aspiradora', { aliados: 1 })), r('Dos evoluciones en un viaje con un solo aliado', 'evoluciones', 2, { aliados: 1, mut: [...evo.aspiradora, ...evo.corte] })],
  'h-prisa': [prof('Llega a 100 m en menos de 45 s con un solo aliado', 100, { aliados: 1 }, (c, V) => V.dur < 45), prof('Llega a 250 m en menos de 80 s sin habilidad', 250, { hab: false }, (c, V) => V.dur < 80), r('Vence a Don Nabo sin golpes y sin aliados', 'guardian', 1, { cuida: true, aliados: 0 })],

  'c-entra': [null, prof('Baja 150 m sin habilidad ni vetas de más de 20', 150, { veta: 20, hab: false }, (c) => c.resonancia <= 20), prof('Baja 250 m sin golpes y con un solo aliado', 250, { aliados: 1, cuida: true })],
  'c-hilda': [null, r('Sube 40 m en un viaje con un solo aliado', 'subidas', 40, { sube: true, aliados: 1 }), prof('Llega a 400 m sin usar tu habilidad', 400, { hab: false })],
  'c-fondo': [null, prof('Llega a 370 m sin ningún aliado', 370, { aliados: 0 }), prof('Llega a 370 m con Presión 1 y 2 golpes como mucho', 370, { presion: 1 }, (c) => c.golpes <= 2)],
  'c-geoda': [null, r('Llega al corazón con un solo aliado', 'corazon', 1, { aliados: 1 }), r('Vence a La Geoda con Presión 2', 'guardian', 1, { presion: 2 })],
  'c-canto': [null, r('Escala de 5 espejos (rosa, verde, azul…) con un solo aliado', 'escala', 5, { aliados: 1 }), r('Escala de 6 espejos sin usar tu habilidad', 'escala', 6, { hab: false })],
  'c-silencio': [prof('Baja 60 m sin hacer resonar más de 3 cristales', 60, { veta: 3 }, (c) => c.resonancia <= 3), prof('Baja 150 m sin vetas de más de 12', 150, { veta: 12 }, (c) => c.resonancia <= 12), prof('Llega a 100 m comiendo menos de 60 gemas', 100, { dieta: true, ayuno: true }, (c) => c.gemas < 60)],
  'c-esquirla': [null, r('Abre una geoda sellada sin usar habilidad y con un solo aliado', 'geodas', 1, { hab: false, aliados: 1 }), r('Aplasta una esquirla sin haber recibido golpes', 'aplastados', 1, { cuida: true, hab: false })],
  'c-racha': [null, r('Tres frenesís sin usar tu habilidad', 'frenesis', 3, { hab: false }), r('Racha de 120 con el Corte Real puesto', 'combo', 120, con('corte', { aliados: 1 }))],
  'c-prisma': [r('Saca 8 de prisma sin ningún aliado', 'ambar', 8, { aliados: 0 }), r('Cruza 2 bocas arriesgadas sin usar tu habilidad', 'riesgo', 2, { hab: false, boca: 'riesgo' }), r('Saca 12 de prisma con Presión 1', 'ambar', 12, { presion: 1 })],
  'c-mudo': [null, null, prof('Llega a 300 m por bocas seguras', 300, { boca: 'seguro' })],
  'c-cofres': [null, r('Entra en una cámara oculta desde abajo', 'porAbajo', 1, { busca: 'porAbajo' }), r('Abre una geoda y dos cofres con un solo aliado', 'geodas', 1, { aliados: 1 }, (c) => c.cofres >= 2)],
  'c-bolo': [r('Rompe 15 rocas sin ningún aliado', 'rocas', 15, { aliados: 0 }), null, prof('Baja 300 m con la evolución Cohete', 300, con('cohete', { aliados: 1 }))],
  'c-pulso': [prof('Llega a 200 m en menos de 75 s con un solo aliado', 200, { aliados: 1 }, (c, V) => V.dur < 75), prof('Llega a 300 m sin golpes y sin aliados', 300, { aliados: 0, cuida: true }), r('Vence a La Geoda sin golpes y con un solo aliado', 'guardian', 1, { aliados: 1, cuida: true })],
  'c-director': [r('Consigue la Aspiradora (Olfato + Eco)', 'evoluciones', 1, con('aspiradora')), r('Escala de 6 espejos con un solo aliado', 'escala', 6, { aliados: 1 }), r('Llega al corazón sin habilidad y con Presión 1', 'corazon', 1, { hab: false, presion: 1 })],

  'p-entra': [null, prof('Baja 150 m sin pisar más de 8 de miel', 150, { sinMiel: true }, (c) => c.miel <= 8), prof('Baja 250 m sin golpes y con un solo aliado', 250, { aliados: 1, cuida: true })],
  'p-zumbo': [null, r('Abre 10 colmenas rebozada, con un solo aliado', 'colmenas', 10, { aliados: 1 }), prof('Llega a 400 m sin usar tu habilidad', 400, { hab: false })],
  'p-fondo': [null, prof('Entra en la Sala del Trono sin ningún aliado', 390, { aliados: 0 }), prof('Llega a 390 m con Presión 1 y 2 golpes como mucho', 390, { presion: 1 }, (c) => c.golpes <= 2)],
  'p-reina': [null, r('Llega al corazón con un solo aliado', 'corazon', 1, { aliados: 1 }), r('Vence a la Reina con Presión 2', 'guardian', 1, { presion: 2 })],
  'p-pegajoso': [r('Deja 2 abejas pegadas sin usar tu habilidad', 'atrapadas', 2, { hab: false }), r('Deja 3 abejas pegadas sin habilidad ni aliados', 'atrapadas', 3, { hab: false, aliados: 0 }), r('Deja 4 abejas pegadas y que ninguna te pique', 'atrapadas', 4, { cuida: true })],
  'p-fuga': [null, r('Que 10 abejas se te peguen al rebozo con un solo aliado', 'esquivadas', 10, { aliados: 1 }), prof('Baja 350 m sin que te piquen y sin habilidad', 350, { cuida: true, hab: false })],
  'p-dieta': [prof('Baja 60 m sin tocar la miel', 60, { sinMiel: true }, (c) => !c.miel), prof('Baja 120 m sin tocar la miel', 120, { sinMiel: true }, (c) => !c.miel), prof('Baja 220 m tocando 5 de miel como mucho', 220, { sinMiel: true }, (c) => c.miel <= 5)],
  'p-jalea': [r('Saca 8 de jalea sin ningún aliado', 'ambar', 8, { aliados: 0 }), r('Cruza 3 bocas arriesgadas sin usar tu habilidad', 'riesgo', 3, { hab: false, boca: 'riesgo' }), r('Saca 12 de jalea con Presión 1', 'ambar', 12, { presion: 1 })],
  'p-racha': [null, r('Sube 80 m en un viaje con un solo aliado', 'subidas', 80, { sube: true, aliados: 1 }), r('Racha de 120 con la evolución Latido', 'combo', 120, con('latido'))],
  'p-cofres': [null, r('Entra en una cámara oculta desde abajo con un solo aliado', 'porAbajo', 1, { busca: 'porAbajo', aliados: 1 }), r('Abre 2 cofres y 8 colmenas con un solo aliado', 'cofres', 2, { aliados: 1 }, (c) => c.colmenas >= 8)],
  'p-solo': [prof('Baja 100 m sin mutar más de 1 vez y sin aliados', 100, { aliados: 0, dieta: true }, (c) => c.mutaciones <= 1), prof('Baja 220 m sin habilidad ni aliados', 220, { hab: false, aliados: 0 }), r('Aplasta una abeja con una roca sin usar tu habilidad', 'aplastados', 1, { hab: false })],
  'p-laberinto': [null, prof('Baja 250 m subiendo menos de 8 m y con un solo aliado', 250, { aliados: 1 }, (c) => c.subidas < 8), prof('Llega a 390 m solo por bocas seguras', 390, { boca: 'seguro' })],
  'p-prisa': [prof('Llega a 200 m en menos de 80 s con un solo aliado', 200, { aliados: 1 }, (c, V) => V.dur < 80), prof('Llega a 350 m en menos de 120 s sin habilidad', 350, { hab: false }, (c, V) => V.dur < 120), r('Vence a la Reina sin golpes y sin aliados', 'guardian', 1, { cuida: true, aliados: 0 })],
  'p-abstemio': [prof('Baja 200 m tocando 3 de miel como mucho', 200, { sinMiel: true }, (c) => c.miel <= 3), r('Consigue la evolución Terremoto', 'evoluciones', 1, con('terremoto')), r('Llega al corazón sin habilidad y con un solo aliado', 'corazon', 1, { aliados: 1, hab: false })],
};

// pone las condiciones nuevas sobre los premios de siempre, y cambia las gemas sueltas por chatarra o fichas
export function aplica(misiones) {
  return misiones.map((m) => ({
    ...m, estrellas: m.estrellas.map((s, i) => {
      const nueva = RETOS[m.id]?.[i];
      const premio = { ...s.premio };
      if (premio.gemas) { delete premio.gemas; if (!Object.keys(premio).length) Object.assign(premio, i ? { fichas: i } : { chatarra: 10 }); }
      return nueva ? e(nueva.texto, nueva.cuenta, nueva.meta, premio, { si: nueva.si, como: nueva.como }) : { ...s, premio };
    }),
  }));
}
