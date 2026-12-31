import { PRONTO } from '../datos/pronto.js';
import { fmt } from './numeros.js';
import { CONSTELACION, costeEstrella, aura } from '../datos/constelacion.js';
import { planetaId, SIN_FIN } from '../datos/planetas.js';
import { DESDE } from '../datos/calendario.js';
// Economía, desbloqueos y misiones. Sin DOM: la interfaz y los bots usan las mismas funciones.
import { statsBase, PASO } from '../motor/viaje.js';
import { aplicaBonos, sumaBonos } from '../motor/bonos.js';
import { PIEZAS, CONJUNTOS, MASCOTAS, SALAS, PERMANENTE, FUENTES_BONOS, halladasDe } from '../datos/sistemas.js';
import { accion, si, no } from './comun.js';
import * as T from './tarjetas.js';
import { abrirTodos, ritmo } from './botin.js';
import { RITMO, CUPO_MAX, COFRE_CADA, COFRE_HASTA, ENCARGO_DESDE, ENCARGO_CADA, CORAZON_CADA, SEQUIA, FICHA, HIERRO_ASEGURADO, PAGA_RETO, PAGA_RETO_BASE, textoPagaReto } from '../datos/cofres.js';

export const VERSION = 2;
const COFRES_DESDE = 4, GUIADOS = 6;     // viajes que siempre acaban con algo que comprar
export const NIVEL_MAX = 10;
const ESCALA = { personaje: { gemas: 700, g: 1.7, ambar: 6, desde: 3 }, aliado: { gemas: 500, g: 1.7, ambar: 5, desde: 3 } };

export const nuevoPerfil = () => ({
  v: VERSION, viajes: 0, ganado: 0, gemas: 0, minerales: {}, fichas: 0, chatarra: 0, arbol: {},   // monedas: gemas, mineral de cada mundo, fichas y chatarra
  ayuda: { secos: 0, niveles: 0 }, piezas: {}, puesto: {}, aMano: {}, avisoVuelta: [], porCelebrar: null, sinVer: [], metaConv: 0, mascotas: {}, cofres: {}, constelacion: {}, planeta: 0,   // colección {id:{nivel,copias,marcada?}}, ranuras, planeta más lejano
  semilla: 0, tiradas: 0, estelar: 0, botin: { garantia: [0, 0, 0, 0, 0], ultimoCofre: 0, sinNueva: 0, cupo: CUPO_MAX, porDefecto: 'fundir', objetivo: null },
  ruleta: { giros: 0, sinEspecial: 0, compradas: 0, viajes: 0, ganados: [], mutacion: null, mineral: 0 },
  mascota: null, aspectos: { tenidos: [], puestos: {} }, bazar: { ronda: 0, comprado: [] }, museo: [], totales: {},
  personajes: { mordi: { nivel: 1, talentos: [] } }, personaje: 'mordi',
  aliados: {}, equipo: [], fragua: {}, huevos: [], cartas: {}, huecos: [], meta: { ref: null, hay: 0, viajes: 0, saltadas: [] }, v4: 2,   // los aliados se compran como tarjetas
  misiones: {}, fijadas: [], mundos: {}, mundo: 'huerto', atajos: {}, atajoActivo: true, album: [], logros: [], sellos: [],
  ajustes: { mudo: false, relativo: false }, presion: {}, enCurso: null, cola: [],   // cola: sistemas listos que aún no se han presentado
});

const por = (lista, id) => lista.find((x) => x.id === id);
export const estrellasTotales = (p) => Object.values(p.misiones).reduce((s, m) => s + m.estrellas.filter(Boolean).length, 0);
export const registroMundo = (p, id) => (p.mundos[id] ||= { record: 0, corazon: false, viajes: 0, sinAvance: 0, heridas: 0 });
export const registroMision = (p, id) => (p.misiones[id] ||= { estrellas: [false, false, false], total: {} });

// Mundos hechos a mano o generados (datos.generaMundo(id) -> objeto mundo a partir de una semilla).
export const mundoDe = (datos, id) => por(datos.MUNDOS, id) || datos.generaMundo?.(id) || null;
const mineralDe = (datos, id) => (mundoDe(datos, id) || datos.MUNDOS[0]).mineral.id;
export const saldo = (p, k) => (k === 'gemas' || k === 'fichas' || k === 'chatarra' ? p[k] : p.minerales[k] || 0);
export function abona(p, k, n) {
  if (k === 'gemas' || k === 'fichas' || k === 'chatarra') p[k] += n; else p.minerales[k] = (p.minerales[k] || 0) + n;
  if (k === 'gemas' && n > 0) p.ganado += n;
}
// Fuentes de mejoras permanentes: (perfil, datos) -> {perforacion, iman, velocidad, energia, racha, suerte...}
export const bonosDe = (p, datos) => sumaBonos(...[...new Set([...FUENTES_BONOS, ...(datos.FUENTES_BONOS || [])])].map((f) => f(p, datos)));

const sinPegas = (p, def) => !!CONJUNTOS.find((c) => c.id === def.conjunto)?.sinPegas && Object.values(p.puesto).filter((x) => x.startsWith(def.conjunto + '-')).length === 4;
const MENOS_ES_MEJOR = ['golpe', 'golpeRoca', 'mutaMeta'];
const soloVentajas = (def) => (!def.mods ? def : { ...def, mods(st, n) {
  const antes = { ...st };
  def.mods(st, n);
  for (const k in antes) if (typeof st[k] === 'number' && (MENOS_ES_MEJOR.includes(k) ? st[k] > antes[k] : st[k] < antes[k])) st[k] = antes[k];
} });
// Piezas puestas, efectos de conjunto (2 o 4 puestas), mejoras permanentes con gancho, mascota y mutación de ruleta.
function extrasViaje(p, datos) {
  const l = [{ def: PERMANENTE }], llevo = {};
  for (const id of Object.values(p.puesto)) {
    const def = PIEZAS.find((x) => x.id === id);
    if (!def || !p.piezas[id]) continue;
    l.push({ def: sinPegas(p, def) ? soloVentajas(def) : def, nivel: p.piezas[id].nivel }); llevo[def.conjunto] = (llevo[def.conjunto] || 0) + 1;
  }
  for (const c of CONJUNTOS) if (llevo[c.id] >= 2) l.push({ def: llevo[c.id] >= 4 ? c.cuatro : c.dos });
  const m = MASCOTAS.find((x) => x.id === p.mascota);
  if (m?.ganchos) l.push({ def: m });
  const mu = p.ruleta.mutacion && datos.MUTACIONES.find((x) => x.id === p.ruleta.mutacion);
  if (mu) l.push({ def: { mods: mu.mods, ganchos: { ...mu.ganchos, alIniciar(ctx, yo) { mu.ganchos?.alIniciar?.(ctx, yo); mu.alElegir?.(ctx, yo); } } } });
  return l;
}

export function mundoAbierto(p, datos, id) {
  const m = mundoDe(datos, id), r = m?.requiere;
  if (!m) return false;
  return !r || ((!r.corazon || !!p.mundos[r.corazon]?.corazon) && estrellasTotales(p) >= (r.estrellas || 0));
}

export function statsDe(p, datos) {
  const st = statsBase();
  for (const m of T.mejorasDe(p, datos)) m.def.mods?.(st, m.nivel);
  st.aliados = Math.max(st.aliados, T.huecosDeAliado(p));
  aplicaBonos(st, bonosDe(p, datos));
  return st;
}

export function huecosTalento(p, id) {
  const r = p.personajes[id];
  return r ? (r.nivel >= 5 ? 1 : 0) + (r.nivel >= 10 ? 1 : 0) - r.talentos.length : 0;
}
export function formasPendientes(p, datos, id) {
  const r = p.aliados[id], def = por(datos.ALIADOS, id);
  if (!r || !def) return [];
  return [5, 10].filter((n) => r.nivel >= n && !r.formas[n]).map((n) => ({ nivel: n, opciones: (def.formas || []).filter((f) => f.nivel === n) }));
}

// ---------- reto elegido: Presión 1-5 por mundo despierto y sellos voluntarios ----------
export const PRESION_MAX = 5;
export const presionDe = (p, mundo = p.mundo) => Math.max(0, Math.min(PRESION_MAX, (p.presion?.[mundo] ?? p.ajustes.presion ?? 0) | 0));
export const elegirPresion = (p, n, mundo = p.mundo) => accion((q) => {
  if (!Number.isInteger(n) || n < 0 || n > PRESION_MAX) return no(`La Presión va de 0 a ${PRESION_MAX}`);
  if (n && !q.mundos[mundo]?.corazon) return no('La Presión se abre al despertar este planeta');
  q.presion[mundo] = n;
  return si({ presion: n });
})(p);
const pagaDe = (s) => s.paga || PAGA_RETO[s.id] || PAGA_RETO_BASE;
export const retos = (p, datos) => datos.SELLOS.map((s) => ({ id: s.id, nombre: s.nombre, desc: s.desc, paga: textoPagaReto(pagaDe(s)), activo: p.sellos.includes(s.id) }));
// Ajusta lo que trae el viaje: el plus de mineral de la Presión exige el corazón y los retos abonan lo suyo.
function liquidaRiesgo(p, datos, r, rm, informe) {
  if (r.presion && !r.gano && r.jornal !== undefined && r.desenterrado !== undefined) informe.mineral = Math.min(r.mineral, r.jornal + r.desenterrado);
  if (r.prof < rm.record / 2) return;   // un viaje cortado pronto no cobra retos
  let extra = 0, fichas = 0;
  for (const s of datos.SELLOS) if (p.sellos.includes(s.id)) { const g = pagaDe(s); extra += g.mineral || 0; fichas += g.fichas || 0; }
  if (extra) { const n = Math.max(1, Math.round(informe.mineral * extra)); informe.mineral += n; informe.retoMineral = n; }
  if (fichas) { p.fichas += fichas; informe.retoFichas = fichas; }
}
export const alternarSello = (p, datos, id) => accion((q) => {
  if (!datos.SELLOS.some((s) => s.id === id)) return no('Ese reto no existe');
  const activo = !q.sellos.includes(id);
  q.sellos = activo ? [...q.sellos, id] : q.sellos.filter((x) => x !== id);
  return si({ activo });
})(p);

// El día especial del viaje: el recién abierto toca seguro (dos viajes); luego, uno de cada tres.
export function eventoDe(p, datos, semilla = p.viajes * 7919) {
  const abiertos = (datos.EVENTOS || []).filter((e) => e.desde <= p.viajes).sort((a, b) => a.desde - b.desde), ultimo = abiertos.at(-1);
  if (!ultimo) return null;
  if (p.viajes - ultimo.desde < 2) return ultimo;
  const k = (p.viajes * 2654435761 + (semilla >>> 3)) >>> 0;
  return k % 3 ? null : abiertos[(k >>> 8) % abiertos.length];
}

// ---------- Fragua de gemas: el sumidero sin fin ----------
// Cambia gemas por mineral de cualquier mundo abierto, o por maestría (una ficha). Cada vez cuesta más.
export const FRAGUA = { mineral: { base: 8000, g: 1.2, da: 2 }, maestria: { base: 25000, g: 1.2, da: 1 } };
export function fragua(p, datos) {
  const oferta = (id, nombre, tipo, abierto) => {
    const f = FRAGUA[tipo], veces = p.fragua[id] || 0, coste = Math.round((f.base * f.g ** veces) / 5) * 5;
    return { id, nombre, tipo, da: f.da, veces, coste, abierto, alcanza: abierto && p.gemas >= coste };
  };
  return [...datos.MUNDOS.map((m) => oferta(m.mineral.id, m.mineral.nombre, 'mineral', !m.requiere || !!p.mundos[m.requiere.corazon]?.corazon)), oferta('maestria', 'Maestría', 'maestria', true)];
}
export const forjar = (p, datos, id) => accion((q) => {
  const o = fragua(q, datos).find((x) => x.id === id);
  if (!o) return no('La Fragua no hace eso');
  if (!o.abierto) return no('Despierta antes el mundo anterior');
  if (q.gemas < o.coste) return no('Te faltan gemas');
  q.gemas -= o.coste; q.fragua[id] = o.veces + 1;
  if (o.tipo === 'mineral') q.minerales[id] = (q.minerales[id] || 0) + o.da; else q.fichas += o.da;
  return si({ coste: o.coste, da: o.da });
})(p);

// ¿El próximo viaje trae cajas de chatarra en vez de cofres de madera o hierro? Se decide antes de salir.
export const esViajeDeCaja = (p) => Object.keys(p.piezas).length < COFRE_HASTA && !!p.botin.ultimoCofre && p.viajes + 1 - p.botin.ultimoCofre < COFRE_CADA;

// Todo lo que necesita creaViaje.
export function configViaje(p, datos, opciones = {}) {
  const mundo = mundoDe(datos, opciones.mundo || p.mundo) || datos.MUNDOS[0];
  const personaje = por(datos.PERSONAJES, p.personaje) || datos.PERSONAJES[0];
  const rp = p.personajes[personaje.id] || { nivel: 1, talentos: [] };
  const rm = p.mundos[mundo.registro || mundo.id];              // los planetas sin fin comparten récord
  const estrellas = CONSTELACION.filter((n) => p.constelacion[n.id] > 0).map((def) => ({ def, nivel: p.constelacion[def.id] }));
  const brillo = estrellas.reduce((s, x) => s + x.nivel, 0);
  if (brillo >= 5) estrellas.push({ def: aura(brillo), nivel: 1 });
  const aliados = T.equipoDe(p).map((id) => ({ def: por(datos.ALIADOS, id), nivel: p.aliados[id].nivel, formas: p.aliados[id].formas })).filter((a) => a.def);
  const hecha = T.metaActual(p, datos);
  return {
    mundo, personaje, nivel: rp.nivel,
    talentos: (personaje.talentos || []).filter((t) => rp.talentos.includes(t.id)),
    aliados,
    mejoras: [...T.mejorasDe(p, datos), ...estrellas],
    piezas: extrasViaje(p, datos),
    mascota: null, viajeMundo: rm?.viajes || 0, record: rm?.record || 0, recordPrevio: rm?.record || 0, presion: 0,
    bonos: bonosDe(p, datos),
    mutaciones: [], evoluciones: [],
    // ayuda al que se atasca: varios viajes sin récord dan ánimo; un guardián que te venció sigue herido
    animo: rm?.corazon ? 0 : Math.min(32, Math.floor((rm?.sinAvance || 0) / 2)
      + Math.floor((p.ayuda?.secos || 0) / 2)       // sin nada que comprar y sin bajar más: cada vez más fuerza
      + Math.floor(Math.max(0, (rm?.viajes || 0) - 30) / 3) * (mundo.planeta ? 0 : 1)),
    heridas: Math.min(3, rm?.heridas || 0),
    // una sola meta: solo esa estrella puede caer en este viaje
    misiones: hecha && hecha.m.mundo === mundo.id ? [{ def: hecha.m, estrellas: [0, 1, 2].map((i) => i !== hecha.i), total: hecha.s.total ? { [hecha.s.cuenta]: p.misiones[hecha.m.id]?.total?.[T.claveTotal(hecha)] || 0 } : {} }] : [],
    sellos: [], huevos: [], album: p.album.slice(), inicio: T.inicioDe(p, rm?.record || 0), sinCofres: p.viajes < COFRES_DESDE - 1,        // cofres y piezas: desde el cuarto viaje
    semilla: opciones.semilla ?? ((Math.random() * 2 ** 32) >>> 0),
  };
}

// Una pieza concreta (de misión o fabricada). Devuelve true si era nueva.
export function ganaPieza(p, id) {
  const q = p.piezas[id];
  if (q) { q.copias++; return false; }
  p.piezas[id] = { nivel: 1, copias: 1 }; p.botin.sinNueva = 0; p.botin.cupo = Math.max(-RITMO, p.botin.cupo - ritmo(p));
  return true;
}
// premio: {gemas, fichas, chatarra, <mineral>: n, huevo: idAliado, cofre: tipo, pieza: id, aspecto: id}
// Cada personaje tiene una sola condición, a la vista y con su avance; se entrega en cuanto se cumple.
const hondo = (p) => Math.max(0, ...Object.values(p.mundos).map((m) => m.record || 0));
const despertar = (mundo, fondo) => (p) => ({ hay: p.mundos[mundo]?.corazon ? fondo : Math.min(fondo - 1, p.mundos[mundo]?.record || 0), de: fondo });
const CONDICION = {
  bolo: ['Llega a 600 m', (p) => ({ hay: Math.min(600, hondo(p)), de: 600 })],
  hilda: ['Despierta El Huerto', despertar('huerto', 1600)],
  zumbo: ['Despierta las Grutas', despertar('cristal', 2100)],
};
/** {texto, hay, de} de un personaje, o null si viene de serie. */
export function condicion(p, id) {
  const c = CONDICION[id];
  if (!c) return null;
  const { hay, de } = c[1](p);
  return { texto: c[0], hay: p.personajes[id] ? de : hay, de };
}
/** Entrega los que ya cumplen (nunca se quita ninguno). Devuelve los ids nuevos. */
export function daPersonajes(p, datos) {
  const l = [];
  for (const { id } of datos.PERSONAJES) {
    const c = condicion(p, id);
    if (!c || p.personajes[id] || c.hay < c.de || PRONTO.includes(id)) continue;
    p.personajes[id] = { nivel: 1, talentos: [] }; l.push(id);
  }
  return l;
}

export function entregaPremio(p, datos, premio = {}, nuevos = []) {
  if (premio.cofre) { p.cofres[premio.cofre] = (p.cofres[premio.cofre] || 0) + 1; nuevos.push({ tipo: 'cofre', id: premio.cofre }); }
  if (premio.pieza && ganaPieza(p, premio.pieza)) nuevos.push({ tipo: 'pieza', id: premio.pieza });
  if (premio.aspecto && !p.aspectos.tenidos.includes(premio.aspecto)) { p.aspectos.tenidos.push(premio.aspecto); nuevos.push({ tipo: 'aspecto', id: premio.aspecto }); }
  for (const k in premio) if (typeof premio[k] === 'number') abona(p, k, premio[k]);
  if (premio.huevo && T.daAliado(p, datos, premio.huevo)) nuevos.push({ tipo: 'aliado', id: premio.huevo });
}

function cobraMeta(p, datos, x, informe) {
  const gemas = T.premioMeta(x), { aspecto, pieza, cofre } = x.s.premio;
  informe.estrellas.push({ mision: x.m.id, nombre: x.m.nombre, i: x.i, texto: x.s.texto, premio: { gemas } });
  informe.meta = { texto: informe.meta?.texto || x.s.texto, premio: (informe.meta?.premio || 0) + gemas };
  entregaPremio(p, datos, { gemas, aspecto, pieza, cofre }, informe.nuevos);
}
/** Se ha abierto Equipo: ya no queda nada sin ver. */
export const visto = (p) => { p.sinVer = []; };
/** La fiesta del corazón ya se vio: se llama desde su botón. */
export const celebrado = (p) => { p.porCelebrar = null; };
/** La lámina que toca ver ({serie, marca}) o null: solo cuentan los corazones y su marca en ajustes. */
export function historiaPendiente(p) {
  const n = Object.values(p.mundos).filter((m) => m.corazon).length;
  for (const [de, serie, marca] of [[3, 'sueno', 'historia3'], [8, 'final', 'historiaFin']]) if (n >= de && !p.ajustes[marca]) return { serie, marca };
  return null;
}
// Abona un viaje (completo o interrumpido). r = viaje.resumen().
export function aplicaViaje(p, datos, r) {
  p.enCurso = null;
  if (!r) return null;
  const mundo = mundoDe(datos, r.mundo) || datos.MUNDOS[0], rm = registroMundo(p, mundo.registro || mundo.id);
  const antesDe = p.gemas, informe = { gemas: r.gemas, excavado: r.gemas - (r.bonoProf || 0), hondo: r.bonoProf || 0, prof: r.prof, record: r.prof > rm.record, antes: rm.record, gano: r.gano, premio: Math.min(r.gemas, r.premio ?? r.bonoProf ?? 0), total: r.gemas, estrellas: [], nuevos: [], cofres: [], cofre: null, meta: null, vendido: 0 };
  const hecha = T.metaActual(p, datos), salida = T.inicioDe(p, rm.record);
  const abiertas = new Set(T.tarjetas(p, datos).filter((x) => x.estado !== 'cerrada').map((x) => x.id));
  const primerGuardian = r.guardianCaido && !rm.guardian, yaDespierto = rm.corazon;
  informe.comidas = informe.total - informe.premio;     // comidas + premio = lo que se paga por el viaje
  // un viaje abandonado antes de tiempo se cobra, pero no cuenta: ni cofres ni mundo
  const vale = r.vale !== false;
  p.gemas += r.gemas; p.ganado += r.gemas;
  if (vale && !rm.viajes) rm.primero = p.viajes;
  if (vale) { p.viajes++; rm.viajes++; } else informe.noCuenta = true;
  if (vale) {
    rm.sinAvance = r.prof > rm.record + 5 ? 0 : Math.min(999, (rm.sinAvance || 0) + 1);
    if (r.visto && !r.guardianCaido) rm.heridas = Math.min(3, (rm.heridas || 0) + 1);
  }
  rm.record = Math.max(rm.record, r.prof);
  if (r.gano && !mundo.planeta) rm.corazon = true;
  if (rm.corazon && !yaDespierto) {
    const sig = datos.MUNDOS.find((m) => m.requiere?.corazon === mundo.id && m.activo !== false);
    informe.despierta = { mundo: { id: mundo.id, nombre: mundo.nombre }, siguiente: sig ? { id: sig.id, nombre: sig.nombre } : null };
    if (sig && mundoAbierto(p, datos, sig.id)) p.mundo = sig.id;      // el siguiente viaje ya va al mundo nuevo
    p.porCelebrar = informe.despierta;                                 // hasta que se toca el botón (celebrado)
  }
  if (r.gano && mundo.planeta) {                      // planeta abierto: polvo estelar y el siguiente
    rm.heridas = 0;
    if (mundo.planeta > p.planeta) { p.planeta = mundo.planeta; informe.estelar = 5 + mundo.planeta; p.estelar += informe.estelar; }
    if (p.mundo === mundo.id) p.mundo = planetaId(p.planeta + 1);
  }
  for (const h of r.hallazgos) if (!p.album.includes(h)) p.album.push(h);
  // la meta se cobra sola
  let lograda = false;
  if (hecha && hecha.m.mundo === mundo.id) {
    const antesHay = p.meta?.ref === hecha.m.id + hecha.i ? p.meta.hay || 0 : 0;
    const reg = hecha.libre ? { estrellas: [], total: {} } : registroMision(p, hecha.m.id);
    const clave = T.claveTotal(hecha);
    if (hecha.s.total) reg.total[clave] = Math.floor((reg.total[clave] || 0) + (r.cuenta[hecha.s.cuenta] || 0));
    // lo que se enseña como hecho se cobra: la misma cuenta que pinta «hay/de» decide el pago
    const hay = hecha.s.total ? reg.total[clave] : Math.floor(Math.max(antesHay, r.cuenta[hecha.s.cuenta] || 0));
    lograda = hay >= hecha.s.meta || r.estrellas.some((x) => x[0] === hecha.m.id && x[1] === hecha.i);
    if (lograda) {
      reg.estrellas[hecha.i] = true;
      cobraMeta(p, datos, hecha, informe);
    }
  }
  T.sigueMeta(p, datos, hecha, r.cuenta, lograda, mundo.id);
  // si la meta que sale ahora ya la cumplió este viaje, se cobra aquí mismo (nunca «0/60» después de bajar 87 m)
  for (let k = 0; vale && hecha && k < 3; k++) {       // solo si la meta ya se enseñaba
    const x = T.metaActual(p, datos, true);
    if (!x || x.m.mundo !== mundo.id || !T.yaCumplida(x, r.cuenta, Math.max(r.prof - salida, x.s.como || x.s.si ? 0 : rm.record))) break;
    if (!x.libre) registroMision(p, x.m.id).estrellas[x.i] = true;
    cobraMeta(p, datos, x, informe);
    T.sigueMeta(p, datos, x, r.cuenta, true);
  }
  if (vale && p.viajes >= COFRES_DESDE) despuesDelViaje(p, datos, r, rm, informe, { primerGuardian, yaDespierto });
  if (informe.abrir) {
    p.botin.porDefecto = 'chatarra';
    const piezas = (abrirTodos(p).cofres || []).flatMap((c) => c.piezas);
    const nuevas = piezas.filter((x) => x.nueva);
    const mejor = nuevas.find((x) => T.mejorQuePuesta(p, datos, x.id)) || nuevas[0] || piezas[0];
    if (mejor) {
      const q = datos.PIEZAS.find((x) => x.id === mejor.id), mejora = mejor.nueva && T.mejorQuePuesta(p, datos, mejor.id);
      // `sola`: repetida o que no mejora lo puesto; se cuenta en una línea que se va, sin pedir nada
      informe.cofre = { id: mejor.id, nombre: mejor.nombre, rareza: mejor.rareza, hueco: mejor.hueco, nueva: mejor.nueva, mejor: mejora, sola: !mejora, da: q.corto, pero: q.contra };
    }
    informe.cofres = nuevas.map((x) => x.id);
    for (const x of nuevas) informe.nuevos.push({ tipo: 'pieza', id: x.id });
  }
  informe.vendido = T.unaMoneda(p, datos);
  if (informe.cofre && !informe.cofre.nueva) { informe.cofre.vendida = informe.vendido; informe.cofre.aviso = `Repetida: +${fmt(informe.vendido)} gemas`; }
  for (const id of daPersonajes(p, datos)) informe.nuevos.push({ tipo: 'personaje', id });
  // lo ganado se pone solo (venga de un cofre o de una meta) y el cofre del viaje lo cuenta
  for (const x of informe.nuevos) if (x.tipo === 'pieza') T.estrenaPieza(p, datos, x.id);
  if (informe.cofre) {
    const c = informe.cofre;
    c.puesta = c.nueva && p.puesto[c.hueco] === c.id;
    if (!c.puesta) c.da = '';                          // sin llevarla puesta no se promete nada
    if (!c.puesta && c.nueva) c.aviso = 'Guardada en Equipo';
  }
  // los primeros viajes siempre acaban con al menos una tarjeta que se puede comprar
  if (vale && p.viajes <= GUIADOS) {
    const l = T.tarjetas(p, datos).filter((x) => x.estado === 'cara' || x.estado === 'comprable');
    const min = Math.min(...l.map((x) => x.precio));
    if (Number.isFinite(min) && p.gemas < min) { informe.regalo = min - p.gemas; p.ganado += informe.regalo; p.gemas = min; }
  }
  // la primera meta que se enseña no puede estar ya hecha por este mismo viaje: esa queda para después
  for (let k = 0; vale && p.viajes === 5 && k < 6; k++) {
    const x = T.metaActual(p, datos);
    if (!x || x.libre || x.m.mundo !== mundo.id || !T.yaCumplida(x, r.cuenta, r.prof)) break;
    p.meta.saltadas = [...p.meta.saltadas, x.m.id + x.i];
  }
  if (vale) animaAlAtascado(p, datos, informe);
  // la cuenta del resultado: `ganadas` es lo que de verdad subió el saldo y `partes` suma exactamente eso
  informe.gemas = informe.ganadas = p.gemas - antesDe;
  informe.hondo = informe.premio;
  const trozos = [['hondura', 'Hondura', informe.premio], ['corazon', 'Corazón', Math.min(informe.comidas, r.delCorazon || 0)], ['cofres', 'Cofres', informe.vendido],
    ['meta', 'Meta', informe.meta?.premio || 0], ['regalo', 'Regalo', (informe.ayuda?.gemas || 0) + (informe.regalo || 0)]];
  const comidas = informe.ganadas - trozos.reduce((s, x) => s + x[2], 0);
  informe.partes = [['comidas', 'Comidas', comidas], ...trozos].filter((x) => x[2]).map(([clave, texto, gemas]) => ({ clave, texto, gemas,
    ...(clave === 'regalo' ? { aparte: true, razon: informe.regalo ? 'Ayuda de los primeros viajes' : 'Regalo por no rendirte' } : null) }));
  // lo nuevo de verdad, y dónde está; se queda apuntado hasta abrir Equipo (visto)
  const DE = { pieza: datos.PIEZAS, aliado: datos.ALIADOS, personaje: datos.PERSONAJES };
  informe.nuevo = [];
  for (const x of informe.nuevos) {
    const def = DE[x.tipo]?.find((y) => y.id === x.id);
    if (def && !informe.nuevo.some((y) => y.tipo === x.tipo && y.id === x.id)) informe.nuevo.push({ tipo: x.tipo, id: x.id, nombre: def.nombre, donde: 'Equipo' });
  }
  for (const x of informe.nuevo) if (!p.sinVer.some((y) => y.tipo === x.tipo && y.id === x.id)) p.sinVer.push(x);
  p.sinVer = p.sinVer.slice(-30);
  for (const x of T.tarjetas(p, datos)) if (x.estado !== 'cerrada' && !abiertas.has(x.id)) informe.nuevos.push({ tipo: 'tarjeta', id: x.id });
  return informe;
}

// Red de seguridad: tras varios viajes sin poder comprar nada, lo que falta para la tarjeta más barata cae de regalo.
// Antes de las dos horas (unos 150 viajes) como mucho tres viajes secos; después, cinco.
const SECOS = 3, SECOS_TARDE = 5, TARDE = 150;
function animaAlAtascado(p, datos, informe) {
  const a = (p.ayuda ||= { secos: 0, niveles: 0 }), niveles = Object.values(p.cartas).reduce((s, n) => s + n, 0);
  const lista = T.tarjetas(p, datos);
  a.secos = niveles > a.niveles || lista.some((x) => x.estado === 'comprable') ? 0 : a.secos + 1;
  a.niveles = niveles;
  if (a.secos < (p.viajes < TARDE ? SECOS : SECOS_TARDE)) return;
  const barata = Math.min(...lista.filter((x) => x.estado === 'cara').map((x) => x.precio));
  if (!Number.isFinite(barata)) return;
  const gemas = barata - p.gemas;
  a.secos = 0; p.gemas += gemas; p.ganado += gemas;
  informe.ayuda = { texto: 'Regalo por no rendirte', gemas };
}

// El cofre más modesto que aún puede traer una pieza nueva en un mundo ya visitado (las de guardián piden cristal).
function cofreContraSequia(p) {
  const falta = (fuente, visto) => CONJUNTOS.some((c) => c.fuente === fuente && visto(c.mundo) && halladasDe(p, c.id) < 4);
  if (falta('cofre', (m) => m === 'huerto' || !!p.mundos[m])) return 'madera';
  return falta('guardian', (m) => !!p.mundos[m]?.guardian) ? 'cristal' : null;
}

// Cofres: se abren solos al acabar. Lo repetido se vende solo; lo nuevo se guarda (PONÉRMELO lo decide quien juega).
function despuesDelViaje(p, datos, r, rm, informe, { primerGuardian, yaDespierto }) {
  const cofre = (t) => { p.cofres[t] = (p.cofres[t] || 0) + 1; };
  for (const t of r.cofres || []) {
    if ((t === 'madera' || t === 'hierro') && Object.keys(p.piezas).length < COFRE_HASTA) p.botin.ultimoCofre = p.viajes;
    cofre(t === 'corazon' && yaDespierto ? 'cristal' : t);
  }
  if (primerGuardian) { rm.guardian = true; if (!(r.cofres || []).includes('corazon')) cofre('corazon'); }
  if (p.viajes % CORAZON_CADA === 0) cofre('corazon');
  if (Object.keys(p.cofres).some((t) => t !== 'madera')) p.totales.buenos = (p.totales.buenos || 0) + 1;
  if (p.viajes >= HIERRO_ASEGURADO && !p.totales.buenos) { cofre('hierro'); p.totales.buenos = 1; }
  p.botin.sinNueva++;
  p.botin.cupo = Math.min(CUPO_MAX, p.botin.cupo + 1);
  const sequia = p.botin.sinNueva >= SEQUIA[0] ? cofreContraSequia(p) : null;
  if (!Object.keys(p.cofres).length && ((p.viajes === COFRES_DESDE && !p.totales.abiertos) || sequia)) cofre(sequia || 'madera');
  if (p.mundos.panal?.guardian && !p.piezas['corona-amuleto']) { ganaPieza(p, 'corona-amuleto'); informe.nuevos.push({ tipo: 'pieza', id: 'corona-amuleto' }); }
  for (const k of ['topos', 'impulsos', 'cofres', 'gemas']) if (r.cuenta[k]) p.totales[k] = (p.totales[k] || 0) + r.cuenta[k];
  informe.abrir = Object.keys(p.cofres).length > 0;
}

// Puestos de la Plaza, en orden de apertura. Todos se ven desde el principio.
// Cada viaje presenta como mucho un sistema nuevo: el resto espera en p.cola, en este orden.
const ORDEN_SISTEMAS = ['armeria', 'nidal', 'ruleta', 'mascotas', 'bazar', 'sastreria'];
export const colaSistemas = (p) => p.cola.slice();
export function puestos(p) {
  return listos(p).map((s) => {
    const i = p.cola.indexOf(s.id);
    return i < 0 ? s : { ...s, abierto: false, falta: i ? `Se abre dentro de ${i + 1} viajes` : 'Se abre tras tu próximo viaje', avance: 0.99, aviso: '' };
  });
}
// Lo que ya cumple su condición, se haya presentado o no.
const cumplidos = (p) => listos(p).filter((s) => s.abierto).map((s) => s.id);
function presenta(p, antes, informe) {
  const nuevos = cumplidos(p).filter((id) => !antes.includes(id) && !p.cola.includes(id));
  p.cola = [...p.cola, ...nuevos].sort((a, b) => ORDEN_SISTEMAS.indexOf(a) - ORDEN_SISTEMAS.indexOf(b));
  if (p.cola.length) informe.sistema = p.cola.shift();
}
function listos(p) {
  const hay = (o) => Object.values(o).reduce((s, n) => s + n, 0), corazon = (id) => !!p.mundos[id]?.corazon;
  const cofres = hay(p.cofres), piezas = Object.keys(p.piezas).length;
  const l = (id, abierto, falta, avance, aviso = '') => ({ id, abierto, falta: abierto ? '' : falta, avance: abierto ? 1 : Math.max(0, Math.min(0.99, avance)), aviso: abierto ? aviso : '' });
  const conHuevo = Object.keys(p.aliados).length > 0 || p.viajes >= 3;
  return [
    l('taller', true, '', 1),
    l('nidal', conHuevo, 'Encuentra tu primer huevo', p.viajes / 3),
    l('armeria', piezas > 0 || cofres > 0, 'Encuentra tu primer cofre', p.viajes / 3, cofres ? (cofres === 1 ? '1 cofre' : cofres + ' cofres') : ''),
    l('ruleta', p.fichas > 0 || p.ruleta.giros > 0 || p.viajes >= 6, 'Gana tu primera ficha o haz 6 viajes', p.viajes / 6, p.fichas ? (p.fichas === 1 ? '1 ficha' : p.fichas + ' fichas') : ''),
    l('mascotas', Object.keys(p.mascotas).length > 0 && (corazon('huerto') || p.viajes >= 12), 'Despierta el Huerto o haz 12 viajes', p.viajes / 12),
    l('bazar', corazon('huerto') || p.viajes >= 18, 'Despierta el Huerto o haz 18 viajes', p.viajes / 18),
    l('sastreria', corazon('cristal') || p.viajes >= 30 || p.aspectos.tenidos.length > 0, 'Despierta las Grutas o haz 30 viajes', p.viajes / 30),
  ];
}

export function recuperaViaje(p, datos) { return p.enCurso ? aplicaViaje(p, datos, p.enCurso) : null; }

// ---------- planetas sin fin y Constelación ----------
export const universoAbierto = (p) => SIN_FIN.activo && !!p.mundos.panal?.corazon;
export const siguientePlaneta = (p) => planetaId(p.planeta + 1);
export function constelacion(p) {
  return CONSTELACION.map((n) => {
    const nivel = p.constelacion[n.id] || 0, coste = costeEstrella(nivel);
    return { id: n.id, nombre: n.nombre, desc: n.desc, nivel, efecto: n.efecto(nivel), siguiente: n.efecto(nivel + 1), coste,
      puede: universoAbierto(p) && p.gemas >= coste.gemas && p.estelar >= coste.estelar };
  });
}
export const subeEstrella = (p, id) => accion((q) => {
  const e = constelacion(q).find((x) => x.id === id);
  if (!e) return no('Esa estrella no existe');
  if (!e.puede) return no(q.estelar < e.coste.estelar ? 'Falta polvo estelar: cae en los planetas sin fin' : 'Faltan gemas');
  q.gemas -= e.coste.gemas; q.estelar -= e.coste.estelar; q.constelacion[id] = e.nivel + 1;
  return si({ nivel: e.nivel + 1 });
})(p);

// ---------- compras ----------
function cumple(p, cond, mundo = null) {   // los récords de un atajo son los de su mundo
  if (!cond) return null;
  if (cond.record && (p.mundos[mundo?.id || 'huerto']?.record || 0) < cond.record) return `Baja ${cond.record} m` + (mundo?.nombre ? ` en ${mundo.nombre}` : '');
  if (cond.estrellas && estrellasTotales(p) < cond.estrellas) return `Consigue ${cond.estrellas} estrellas`;
  return null;
}
const costeNivel = (tipo, nivel, mineral) => {
  const s = ESCALA[tipo], c = { gemas: Math.round((s.gemas * s.g ** (nivel - 1)) / 5) * 5 };
  if (nivel >= s.desde) c[mineral] = Math.round(s.ambar * 1.25 ** (nivel - s.desde));
  return c;
};

// coste: {gemas, <mineral>: n}
function articulo(p, o) {
  const falta = {};
  let alcanza = true;
  for (const k in o.coste) { falta[k] = Math.max(0, o.coste[k] - saldo(p, k)); if (falta[k]) alcanza = false; }
  o.falta = falta;
  o.estado = o.nivel >= o.max ? 'max' : o.condicion ? 'bloqueado' : alcanza ? 'comprable' : 'falta';
  return o;
}

export function catalogo(p, datos) {
  const l = [];
  for (const n of datos.ARBOL) {
    const nivel = p.arbol[n.id] || 0, coste = { gemas: Math.round((n.gemas * n.g ** nivel) / 5) * 5 };
    if (n.ambar) coste[mineralDe(datos, n.mundo)] = Math.round(n.ambar * 1.6 ** nivel);
    const req = n.req && !p.arbol[n.req] ? 'Antes: ' + por(datos.ARBOL, n.req).nombre : null;
    l.push(articulo(p, { tipo: 'arbol', id: n.id, rama: n.rama, nombre: n.nombre, desc: n.desc, nivel, max: n.max, coste, condicion: req || cumple(p, n.cond), ahora: n.efecto(nivel), despues: nivel < n.max ? n.efecto(nivel + 1) : null }));
  }
  for (const def of datos.PERSONAJES) {
    const r = p.personajes[def.id];
    if (r) l.push(articulo(p, { tipo: 'personaje', id: def.id, nombre: def.nombre, desc: 'Sube de nivel', nivel: r.nivel, max: NIVEL_MAX, coste: costeNivel('personaje', r.nivel, mineralDe(datos, p.mundo)), condicion: null, ahora: 'nivel ' + r.nivel, despues: 'nivel ' + (r.nivel + 1) }));
  }
  for (const def of datos.ALIADOS) {
    const r = p.aliados[def.id];
    if (r) l.push(articulo(p, { tipo: 'aliado', id: def.id, nombre: def.nombre, desc: def.funcion, nivel: r.nivel, max: NIVEL_MAX, coste: costeNivel('aliado', r.nivel, mineralDe(datos, p.mundo)), condicion: null, ahora: 'nivel ' + r.nivel, despues: 'nivel ' + (r.nivel + 1) }));
  }
  for (const m of datos.MUNDOS) for (const a of m.atajos || []) {
    const nivel = p.atajos[a.id] ? 1 : 0;
    l.push(articulo(p, { tipo: 'atajo', id: a.id, nombre: a.nombre, desc: `Empieza a ${a.r} m (lo saltado paga menos)`, nivel, max: 1, coste: a.coste, condicion: cumple(p, { record: a.record }, m), ahora: '0 m', despues: a.r + ' m' }));
  }
  return l;
}

export function comprar(p, datos, tipo, id) {
  const a = catalogo(p, datos).find((x) => x.tipo === tipo && x.id === id);
  if (!a || a.estado !== 'comprable') return false;
  for (const k in a.coste) abona(p, k, -a.coste[k]);
  if (tipo === 'arbol') p.arbol[id] = a.nivel + 1;
  else if (tipo === 'personaje') p.personajes[id].nivel++;
  else if (tipo === 'aliado') p.aliados[id].nivel++;
  else p.atajos[id] = true;
  return true;
}

// ---------- equipo ----------
export function elegirPersonaje(p, id) { if (!p.personajes[id]) return false; p.personaje = id; return true; }
export function equipar(p, datos, id) {
  if (!p.aliados[id]) return false;
  if (p.equipo.includes(id)) p.equipo = p.equipo.filter((x) => x !== id);
  else { p.equipo.push(id); while (p.equipo.length > Math.floor(statsDe(p, datos).aliados)) p.equipo.shift(); }
  return true;
}
export function elegirForma(p, datos, id, forma) {
  const f = formasPendientes(p, datos, id).find((x) => x.opciones.some((o) => o.id === forma));
  if (!f) return false;
  p.aliados[id].formas[f.nivel] = forma; return true;
}
export function elegirTalento(p, datos, id, talento) {
  if (huecosTalento(p, id) <= 0 || p.personajes[id].talentos.includes(talento) || !por(por(datos.PERSONAJES, id).talentos, talento)) return false;
  p.personajes[id].talentos.push(talento); return true;
}
export function fijarMision(p, id) {
  if (p.fijadas.includes(id)) p.fijadas = p.fijadas.filter((x) => x !== id);
  else { p.fijadas.push(id); if (p.fijadas.length > 3) p.fijadas.shift(); }
}
export { PASO };
