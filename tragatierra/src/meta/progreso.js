import { CONSTELACION, costeEstrella, aura } from '../datos/constelacion.js';
import { planetaId } from '../datos/planetas.js';
import { DESDE } from '../datos/calendario.js';
// Economía, desbloqueos y misiones. Sin DOM: la interfaz y los bots usan las mismas funciones.
import { statsBase, PASO } from '../motor/viaje.js';
import { aplicaBonos, sumaBonos } from '../motor/bonos.js';
import { PIEZAS, CONJUNTOS, MASCOTAS, SALAS, PERMANENTE, FUENTES_BONOS, halladasDe } from '../datos/sistemas.js';
import { accion, si, no } from './comun.js';
import { RITMO, CUPO_MAX, COFRE_CADA, COFRE_HASTA, ENCARGO_DESDE, ENCARGO_CADA, CORAZON_CADA, SEQUIA, FICHA, HIERRO_ASEGURADO, PAGA_RETO, PAGA_RETO_BASE, textoPagaReto } from '../datos/cofres.js';

export const VERSION = 2;
export const NIVEL_MAX = 10;
const ESCALA = { personaje: { gemas: 700, g: 1.7, ambar: 6, desde: 3 }, aliado: { gemas: 500, g: 1.7, ambar: 5, desde: 3 } };

export const nuevoPerfil = () => ({
  v: VERSION, viajes: 0, ganado: 0, gemas: 0, minerales: {}, fichas: 0, chatarra: 0, arbol: {},   // monedas: gemas, mineral de cada mundo, fichas y chatarra
  piezas: {}, puesto: {}, mascotas: {}, cofres: {}, constelacion: {}, planeta: 0,   // colección {id:{nivel,copias,marcada?}}, ranuras, planeta más lejano
  semilla: 0, tiradas: 0, estelar: 0, botin: { garantia: [0, 0, 0, 0, 0], ultimoCofre: 0, sinNueva: 0, cupo: CUPO_MAX, porDefecto: 'fundir', objetivo: null },
  ruleta: { giros: 0, sinEspecial: 0, compradas: 0, viajes: 0, ganados: [], mutacion: null, mineral: 0 },
  mascota: null, aspectos: { tenidos: [], puestos: {} }, bazar: { ronda: 0, comprado: [] }, museo: [], totales: {},
  personajes: { mordi: { nivel: 1, talentos: [] } }, personaje: 'mordi',
  aliados: {}, equipo: [], fragua: {}, huevos: [{ id: 'miga', desde: 16, viaje: 3 }],   // primer aliado asegurado en el tercer viaje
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
  for (const n of datos.ARBOL) if (p.arbol[n.id]) n.mods(st, p.arbol[n.id]);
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
  const abiertos = (datos.EVENTOS || []).map((e) => ({ ...e, desde: DESDE.evento[e.id] ?? e.desde })).filter((e) => e.desde <= p.viajes).sort((a, b) => a.desde - b.desde), ultimo = abiertos.at(-1);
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
  const huecos = Math.floor(statsDe(p, datos).aliados);
  const atajo = p.atajoActivo ? (mundo.atajos || []).filter((a) => p.atajos[a.id]).at(-1) : null;
  return {
    mundo, personaje, nivel: rp.nivel,
    talentos: (personaje.talentos || []).filter((t) => rp.talentos.includes(t.id)),
    aliados: p.equipo.slice(0, huecos).filter((id) => p.aliados[id]).map((id) => ({
      def: por(datos.ALIADOS, id), nivel: p.aliados[id].nivel, formas: p.aliados[id].formas,
    })).filter((a) => a.def),
    mejoras: [...datos.ARBOL.filter((n) => p.arbol[n.id]).map((n) => ({ def: n, nivel: p.arbol[n.id] })), ...estrellas],
    piezas: extrasViaje(p, datos),
    mascota: p.mascota, viajeMundo: rm?.viajes || 0, record: rm?.record || 0, recordPrevio: rm?.record || 0, presion: p.mundos[mundo.id]?.corazon ? opciones.presion ?? presionDe(p, mundo.id) : 0,
    bonos: bonosDe(p, datos),
    mutaciones: datos.MUTACIONES.filter((m) => m.id !== p.ruleta.mutacion && (DESDE.mutacion[m.id] || m.desde || 0) <= p.viajes), evoluciones: datos.EVOLUCIONES,
    evento: eventoDe(p, datos, opciones.semilla),
    // ayuda al que se atasca: varios viajes sin récord dan ánimo; un guardián que te venció sigue herido
    animo: rm?.corazon ? 0 : Math.min(12, Math.floor((rm?.sinAvance || 0) / 3)
      + Math.floor(Math.max(0, (rm?.viajes || 0) - 36) / 3) * (mundo.planeta ? 0 : 1)),
    heridas: Math.min(3, rm?.heridas || 0),
    misiones: datos.MISIONES.filter((m) => m.mundo === mundo.id).map((m) => {
      const r = p.misiones[m.id];
      return { def: m, estrellas: r ? r.estrellas.slice() : [false, false, false], total: r ? { ...r.total } : {} };
    }),
    sellos: datos.SELLOS.filter((s) => p.sellos.includes(s.id)).map((s) => ({ ...s, premio: 0 })),   // no pagan gemas: se liquidan al volver
    huevos: p.huevos.filter((h) => p.viajes + 1 >= (h.viaje || 0)).slice(0, 1), album: p.album.slice(), inicio: atajo ? atajo.r : 0, caja: esViajeDeCaja(p),
    semilla: opciones.semilla ?? ((Math.random() * 2 ** 32) >>> 0),
  };
}

// Una pieza concreta (de misión o fabricada). Devuelve true si era nueva.
export function ganaPieza(p, id) {
  const q = p.piezas[id];
  if (q) { q.copias++; return false; }
  p.piezas[id] = { nivel: 1, copias: 1 }; p.botin.sinNueva = 0; p.botin.cupo = Math.max(-RITMO, p.botin.cupo - RITMO);
  return true;
}
// premio: {gemas, fichas, chatarra, <mineral>: n, huevo: idAliado, personaje: id, cofre: tipo, pieza: id, aspecto: id}
export function entregaPremio(p, datos, premio = {}, nuevos = []) {
  if (premio.cofre) { p.cofres[premio.cofre] = (p.cofres[premio.cofre] || 0) + 1; nuevos.push({ tipo: 'cofre', id: premio.cofre }); }
  if (premio.pieza && ganaPieza(p, premio.pieza)) nuevos.push({ tipo: 'pieza', id: premio.pieza });
  if (premio.aspecto && !p.aspectos.tenidos.includes(premio.aspecto)) { p.aspectos.tenidos.push(premio.aspecto); nuevos.push({ tipo: 'aspecto', id: premio.aspecto }); }
  for (const k in premio) if (typeof premio[k] === 'number') abona(p, k, premio[k]);
  if (premio.huevo && !p.aliados[premio.huevo] && !p.huevos.some((h) => h.id === premio.huevo)) {
    const viaje = DESDE.aliado[premio.huevo] || 0;                       // ganado ya; aparece cuando le toca
    p.huevos.push({ id: premio.huevo, desde: 16, viaje });
    if (viaje <= p.viajes + 1) nuevos.push({ tipo: 'huevo', id: premio.huevo });
  }
  if (premio.personaje && !p.personajes[premio.personaje] && p.viajes >= (DESDE.personaje[premio.personaje] || 0)) { p.personajes[premio.personaje] = { nivel: 1, talentos: [] }; nuevos.push({ tipo: 'personaje', id: premio.personaje }); }
}

// Abona un viaje (completo o interrumpido). r = viaje.resumen().
export function aplicaViaje(p, datos, r) {
  p.enCurso = null;
  if (!r) return null;
  const mundo = mundoDe(datos, r.mundo) || datos.MUNDOS[0], rm = registroMundo(p, mundo.registro || mundo.id);
  const informe = { gemas: r.gemas, mineral: r.mineral, prof: r.prof, record: r.prof > rm.record, antes: rm.record, gano: r.gano, estrellas: [], nuevos: [] };
  const antes = cumplidos(p);
  const primerGuardian = r.guardianCaido && !rm.guardian, yaDespierto = rm.corazon, secretosAntes = p.album.length;
  // un viaje abandonado antes de tiempo se cobra, pero no cuenta: ni cofres, ni Oficio, ni puestos, ni mascotas
  const vale = r.vale !== false;
  p.gemas += r.gemas; p.ganado += r.gemas;
  if (vale) { p.viajes++; rm.viajes++; liquidaRiesgo(p, datos, r, rm, informe); }
  else { informe.noCuenta = true; informe.cofres = []; }
  p.minerales[mundo.mineral.id] = (p.minerales[mundo.mineral.id] || 0) + informe.mineral;
  // los mundos viejos siguen vivos: cavar en uno nuevo suelta también mineral del anterior
  const k = datos.MUNDOS.indexOf(mundo);
  if (k > 0 && informe.mineral >= 6) { const viejo = datos.MUNDOS[k - 1].mineral.id, n = Math.floor(informe.mineral / 6); p.minerales[viejo] = (p.minerales[viejo] || 0) + n; informe.antiguo = { id: viejo, n }; }
  if (vale) {
    rm.sinAvance = r.prof > rm.record + 5 ? 0 : Math.min(999, (rm.sinAvance || 0) + 1);
    if (r.visto && !r.guardianCaido) rm.heridas = Math.min(3, (rm.heridas || 0) + 1);
  }
  rm.record = Math.max(rm.record, r.prof);
  if (vale && r.chatarra > 0) { p.chatarra += r.chatarra; informe.chatarra = r.chatarra; }
  if (r.gano && !mundo.planeta) rm.corazon = true;
  if (r.gano && mundo.planeta) {                      // planeta abierto: polvo estelar y el siguiente
    rm.heridas = 0;
    if (mundo.planeta > p.planeta) { p.planeta = mundo.planeta; informe.estelar = 5 + mundo.planeta; p.estelar += informe.estelar; }
    if (p.mundo === mundo.id) p.mundo = planetaId(p.planeta + 1);
  }
    for (const h of r.hallazgos) if (!p.album.includes(h)) p.album.push(h);
  if (vale) despuesDelViaje(p, datos, r, rm, informe, { primerGuardian, yaDespierto }, p.album.length - secretosAntes);
  // huevo con viaje fijado: si ese viaje acaba sin cogerlo, nace igual
  const debidos = p.huevos.filter((h) => h.viaje && p.viajes >= h.viaje).map((h) => h.id);
  for (const id of new Set([...r.huevos, ...debidos])) {
    p.huevos = p.huevos.filter((h) => h.id !== id);
    if (p.aliados[id]) continue;
    p.aliados[id] = { nivel: 1, formas: {} }; informe.nuevos.push({ tipo: 'aliado', id });
    if (p.equipo.length < Math.floor(statsDe(p, datos).aliados)) p.equipo.push(id);
  }
  for (const m of datos.MISIONES) {
    if (m.mundo !== mundo.id) continue;
    const reg = registroMision(p, m.id);
    m.estrellas.forEach((s, i) => {
      const lograda = r.estrellas.some((x) => x[0] === m.id && x[1] === i);
      if (!reg.estrellas[i] && lograda) {
        reg.estrellas[i] = true; informe.estrellas.push({ mision: m.id, nombre: m.nombre, i, texto: s.texto, premio: s.premio });
        entregaPremio(p, datos, s.premio, informe.nuevos);
      }
    });
    for (const k of new Set(m.estrellas.filter((s) => s.total).map((s) => s.cuenta))) reg.total[k] = (reg.total[k] || 0) + (r.cuenta[k] || 0);
  }
  // primera compra asegurada tras el primer viaje
  if (vale && p.viajes === 1) {
    const min = Math.min(...catalogo(p, datos).filter((a) => a.estado !== 'max' && !a.condicion && Object.keys(a.coste).length === 1).map((a) => a.coste.gemas));
    if (p.gemas < min) { informe.regalo = min - p.gemas; p.ganado += informe.regalo; p.gemas = min; }
  }
  if (vale) presenta(p, antes, informe);
  return informe;
}

// El cofre más modesto que aún puede traer una pieza nueva en un mundo ya visitado (las de guardián piden cristal).
function cofreContraSequia(p) {
  const falta = (fuente, visto) => CONJUNTOS.some((c) => c.fuente === fuente && visto(c.mundo) && halladasDe(p, c.id) < 4);
  if (falta('cofre', (m) => m === 'huerto' || !!p.mundos[m])) return 'madera';
  return falta('guardian', (m) => !!p.mundos[m]?.guardian) ? 'cristal' : null;
}

// Lo que la colección y la Plaza cuentan en viajes.
function despuesDelViaje(p, datos, r, rm, informe, { primerGuardian, yaDespierto }, secretos) {
  informe.cofres = [];
  const cofre = (t) => { p.cofres[t] = (p.cofres[t] || 0) + 1; informe.cofres.push(t); };   // sin abrir; la armería los gasta
  // el corazón da su cofre la primera vez; las siguientes, uno de cristal (si no, ganar seguido vacía la colección)
  for (const t of r.cofres || []) {
    if ((t === 'madera' || t === 'hierro') && Object.keys(p.piezas).length < COFRE_HASTA) p.botin.ultimoCofre = p.viajes;
    cofre(t === 'corazon' && yaDespierto ? 'cristal' : t);
  }
  if (primerGuardian) { rm.guardian = true; p.fichas += 3; if (!(r.cofres || []).includes('corazon')) cofre('corazon'); }
  if (p.viajes % CORAZON_CADA === 0) cofre('corazon');
  // el primer cofre bueno no depende de la suerte: llega antes de la media hora
  if (informe.cofres.some((t) => t !== 'madera')) p.totales.buenos = (p.totales.buenos || 0) + 1;
  if (p.viajes >= HIERRO_ASEGURADO && !p.totales.buenos) { cofre('hierro'); p.totales.buenos = 1; }
  p.fichas += secretos;                                       // cada secreto nuevo, una ficha
  p.botin.sinNueva++;
  p.botin.cupo = Math.min(CUPO_MAX, p.botin.cupo + 1);
  // el primer cofre está en la mano como tarde en el viaje 2; y si hay sequía y ninguno guardado, llega uno
  const sequia = p.botin.sinNueva >= SEQUIA[0] ? cofreContraSequia(p) : null;
  if (!Object.keys(p.cofres).length && ((p.viajes === 2 && !p.totales.abiertos) || sequia)) cofre(sequia || 'madera');
  if (p.mundos.panal?.guardian && !p.piezas['corona-amuleto']) { ganaPieza(p, 'corona-amuleto'); informe.nuevos.push({ tipo: 'pieza', id: 'corona-amuleto' }); }
  if (p.viajes >= ENCARGO_DESDE && (p.viajes - ENCARGO_DESDE) % ENCARGO_CADA === 0) {   // encargos de la Madriguera: el conjunto novato
    const id = ['dientes', 'coraza', 'linterna', 'amuleto'].map((h) => 'madriguero-' + h).find((x) => !p.piezas[x]);
    if (id) { ganaPieza(p, id); informe.nuevos.push({ tipo: 'pieza', id }); }
  }
  if (p.ruleta.compradas && ++p.ruleta.viajes >= FICHA.bajaCada) { p.ruleta.viajes = 0; p.ruleta.compradas--; }
  p.ruleta.mutacion = null;
  for (const k of ['topos', 'impulsos', 'cofres', 'gemas']) if (r.cuenta[k]) p.totales[k] = (p.totales[k] || 0) + r.cuenta[k];
  // personajes ya ganados con una estrella que esperaban su turno, y huevos que hoy salen a la tierra
  for (const m of datos.MISIONES) m.estrellas.forEach((s, i) => { if (s.premio.personaje && p.misiones[m.id]?.estrellas[i]) entregaPremio(p, datos, { personaje: s.premio.personaje }, informe.nuevos); });
  for (const h of p.huevos) if (h.viaje && h.viaje === p.viajes + 1 && !p.aliados[h.id]) informe.nuevos.push({ tipo: 'huevo', id: h.id });
  for (const m of MASCOTAS) if (!p.mascotas[m.id] && p.viajes >= (DESDE.mascota[m.id] || 0) && m.tiene(p)) { p.mascotas[m.id] = { caricias: 0 }; informe.nuevos.push({ tipo: 'mascota', id: m.id }); p.mascota ??= m.id; }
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
export const universoAbierto = (p) => !!p.mundos.panal?.corazon;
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
