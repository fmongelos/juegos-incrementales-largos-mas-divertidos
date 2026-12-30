// Ruleta del Topo: el resultado se sortea, se abona y se guarda ANTES de que la pantalla anime.
import DATOS from '../datos/index.js';
import * as D from '../datos/ruleta.js';
import { FICHA, COFRES, RAREZAS } from '../datos/cofres.js';
import { ASPECTOS } from '../datos/aspectos.js';
import { PIEZAS } from '../datos/sistemas.js';
import { entregaPremio, abona } from './progreso.js';
import { mundoVisto, hayCupo } from './botin.js';
import { si, no, accion, azarDe } from './comun.js';

// lo que aún puede salir como especial (nunca algo que ya tengas)
const piezasLibres = (p) => PIEZAS.filter((q) => !p.piezas[q.id] && q.fuente !== 'mision' && q.fuente !== 'jefe' && mundoVisto(p, q.mundo) && (q.fuente !== 'guardian' || !!p.mundos[q.mundo]?.guardian));
const ropaLibre = (p) => ASPECTOS.filter((a) => a.coste && !p.aspectos.tenidos.includes(a.id));
const libres = (p) => [...piezasLibres(p), ...ropaLibre(p)];
function especial(p, azar) {
  const piezas = hayCupo(p) ? piezasLibres(p) : [], ropa = ropaLibre(p);
  if (!piezas.length && !ropa.length) { entregaPremio(p, DATOS, { cofre: 'cristal' }); return { id: 'cofre-cristal', nombre: 'Cofre de cristal', da: { cofre: 'cristal' } }; }
  if (ropa.length && (!piezas.length || azar() < D.PARTE_ASPECTO)) {
    const a = ropa[azar.ent(ropa.length)];
    entregaPremio(p, DATOS, { aspecto: a.id });
    return { id: a.id, nombre: a.nombre, da: { aspecto: a.id } };
  }
  const prob = COFRES.cristal.prob, hay = RAREZAS.map((r) => piezas.filter((q) => q.rareza === r));
  let x = azar() * hay.reduce((s, l, i) => s + (l.length ? prob[i] : 0), 0), i = 0;
  while (i < 4 && (!hay[i].length || (x -= prob[i]) >= 0)) i++;
  const l = hay[i].length ? hay[i] : piezas, q = l[azar.ent(l.length)];
  entregaPremio(p, DATOS, { pieza: q.id });
  return { id: q.id, nombre: q.nombre, da: { pieza: q.id } };
}
const G = D.GARANTIA_ESPECIAL;

export function tabla(p) {
  const q = 0.08, ciclo = (1 - (1 - q) ** G) / q, real = 1 / ciclo, hay = libres(p).length > 0;
  const toca = p.ruleta.sinEspecial >= G - 1;
  return D.SECTORES.map((s) => {
    const especial = s.sector === 'especial';
    const base = hay ? s.base : s.sector === 'gemas' ? 48 : especial ? 0 : s.base;
    const conGarantia = !hay ? base : especial ? real * 100 : (s.base * (1 - real)) / (1 - q);
    return { ...s, base, real: Math.round(conGarantia * 10) / 10, ahora: hay && toca ? (especial ? 100 : 0) : base };
  });
}
export const contador = (p) => ({ giros: p.ruleta.giros, sinEspecial: p.ruleta.sinEspecial, cada: G, faltan: libres(p).length ? Math.max(1, G - p.ruleta.sinEspecial) : null,
  especialesQuedan: libres(p).length, piezasQuedan: piezasLibres(p).length, aspectosQuedan: ropaLibre(p).length, fichas: p.fichas, mineralPendiente: p.ruleta.mineral, mutacion: p.ruleta.mutacion });
export const precioFicha = (p) => Math.round((FICHA.base * FICHA.sube ** p.ruleta.compradas) / 5) * 5;

export const comprarFicha = accion((p) => {
  const coste = precioFicha(p);
  if (p.chatarra < coste) return no(`Faltan ${coste - p.chatarra} de chatarra`);
  p.chatarra -= coste; p.fichas++; p.ruleta.compradas++; p.ruleta.viajes = 0;
  return si({ chatarra: coste, fichas: p.fichas, siguiente: precioFicha(p) });
});

const minerales = (p) => DATOS.MUNDOS.filter((m) => mundoVisto(p, m.id)).map((m) => m.mineral);
export const opcionesMineral = (p) => minerales(p);
export const elegirMineral = accion((p, id) => {
  const n = p.ruleta.mineral, m = minerales(p).find((x) => x.id === id);
  if (!n) return no('No hay mineral por elegir');
  if (!m) return no('Ese mineral aún no está abierto');
  abona(p, m.id, n); p.ruleta.mineral = 0;
  return si({ mineral: m.id, cantidad: n });
});

export const girar = accion((p) => {
  if (p.fichas < 1) return no('No tienes fichas: se ganan excavando o cambiando chatarra');
  const azar = azarDe(p), r = p.ruleta, quedan = libres(p);
  p.fichas--; r.giros++;
  let x = azar() * 100, i = 0;
  while (i < D.SECTORES.length - 1 && x >= D.SECTORES[i].base) x -= D.SECTORES[i++].base;
  let sector = D.SECTORES[i].sector;
  if (quedan.length && r.sinEspecial >= G - 1) sector = 'especial';
  if (sector === 'especial' && !quedan.length) sector = 'gemas';
  r.sinEspecial = sector === 'especial' || !quedan.length ? 0 : r.sinEspecial + 1;
  let premio;
  if (sector === 'gemas') {
    const n = Math.max(D.GEMAS_MINIMO, Math.round(p.ganado / Math.max(1, p.viajes) / 10) * 10);
    p.gemas += n; premio = { tipo: 'gemas', cantidad: n };
  } else if (sector === 'mineral') {
    const l = minerales(p);
    if (l.length > 1) r.mineral += D.MINERAL; else abona(p, l[0].id, D.MINERAL);
    premio = { tipo: 'mineral', cantidad: D.MINERAL, elegir: l.length > 1, mineral: l.length > 1 ? null : l[0].id };
  } else if (sector === 'mutacion') {
    const m = DATOS.MUTACIONES[azar.ent(DATOS.MUTACIONES.length)];
    r.mutacion = m.id; premio = { tipo: 'mutacion', id: m.id, nombre: m.nombre, desc: m.desc };
  } else {
    const e = especial(p, azar);
    r.ganados.push(e.id); if (r.ganados.length > 100) r.ganados.shift();
    premio = { tipo: 'especial', ...e };
  }
  return si({ sector, premio, fichas: p.fichas });
});
