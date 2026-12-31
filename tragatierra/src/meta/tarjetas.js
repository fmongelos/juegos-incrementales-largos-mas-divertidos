// v4.0: una sola pantalla («Mejoras») y una sola moneda (gemas). Sin DOM.
// Contrato: tarjetas(perfil) → lista; comprar(perfil, id) → {ok}; meta(perfil) → {texto, hay, de, premio}; ponerse(perfil, pieza);
// migrar(perfil) → {gemas, aviso} | null. `datos` es opcional (por defecto, los del juego).
import DATOS from '../datos/index.js';
import METAS from '../datos/metas.js';
import { abrirTodos } from './botin.js';
import { prepara, AVANCE, MONEDA } from '../motor/viaje.js';
import { configViaje } from './progreso.js';
import { SIN_FIN } from '../datos/planetas.js';
import TARJETAS, { CANON, PRECIO, G, MUNDO_NOMBRE, PEPITA } from '../datos/tarjetas.js';
import { statsBase } from '../motor/viaje.js';
import { mundoAbierto, statsDe } from './progreso.js';

export { TARJETAS };
const porId = (id) => TARJETAS.find((t) => t.id === id);
const MENOS = ['golpe', 'golpeRoca', 'mutaMeta', 'gastoMult'];   // en estas, menos es mejor

// ---------- niveles ----------
export const nivelDe = (p, t) => Math.max(p.cartas?.[t.id] || 0, t.aliado ? p.aliados[t.aliado]?.nivel || 0 : 0);
const MUNDOS_T = ['huerto', 'cristal', 'panal'];
// Los niveles que abre un mundo más lejano cuestan lo que cuesta ese mundo (una sola moneda, el precio va con él).
export function precioDe(t, n) {
  const k = t.topes.findIndex((x) => n < x), tramo = k < 0 ? t.topes.length - 1 : k, w = MUNDOS_T[MUNDOS_T.indexOf(t.mundo) + tramo];
  const v = t.base * PRECIO[w] * G[w] ** (n - (tramo ? t.topes[tramo - 1] : 0));
  const paso = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1) * 5;          // precios redondos
  return Math.max(5, Math.round(v / paso) * paso);
}
// hasta qué nivel se puede subir hoy: cada mundo nuevo alarga las tarjetas de los anteriores
export function topeDe(p, datos, t) {
  const i = MUNDOS_T.indexOf(t.mundo);
  let k = 0;
  while (k + 1 < t.topes.length && visitado(p, datos, MUNDOS_T[i + k + 1])) k++;
  return t.topes[k];
}
const visitado = (p, datos, m) => m === 'huerto' || !!p.mundos[m]?.viajes || mundoAbierto(p, datos, m);
const cierreDe = (p, datos, t) => {
  const n = nivelDe(p, t);
  if (n >= topeDe(p, datos, t)) return MUNDO_NOMBRE[MUNDOS_T[MUNDOS_T.indexOf(t.mundo) + t.topes.indexOf(topeDe(p, datos, t)) + 1]];
  if (n) return null;                                              // lo que ya se tiene no se cierra nunca
  if (t.mundo === 'huerto') return p.viajes >= t.desde ? null : 'viaje ' + t.desde;
  if (!visitado(p, datos, t.mundo)) return MUNDO_NOMBRE[t.mundo];
  const van = p.mundos[t.mundo]?.viajes || 0;
  return van >= t.desde ? null : 'viaje ' + (p.viajes + t.desde - van);
};

// Los segundos con los que arranca la barra en el mundo elegido, con personaje, piezas y todo: la tarjeta dice eso.
function segundos(p, datos) {
  const cfg = configViaje(p, datos, { semilla: 1 }), { st } = prepara(cfg);
  return Math.ceil(st.energia / ((cfg.mundo.estratos[0].gasto || 1) * st.gastoMult * AVANCE)) + ' s';
}
/** Las tarjetas que se ven: las de los mundos pisados. Las llenas, al final. */
export function tarjetas(p, datos = DATOS) {
  const l = [];
  for (const t of TARJETAS) {
    if (!visitado(p, datos, t.mundo) && !nivelDe(p, t)) continue;
    const nivel = nivelDe(p, t), lleno = nivel >= t.max, cierre = lleno ? null : cierreDe(p, datos, t), precio = lleno ? 0 : precioDe(t, nivel);
    const ver = (n) => (t.id === 'energia' ? segundos({ ...p, cartas: { ...p.cartas, energia: n } }, datos) : t.ver(n));
    l.push({ id: t.id, nombre: t.nombre, cartel: t.cartel, antes: ver(nivel), despues: lleno ? null : ver(nivel + 1), precio, faltan: Math.max(0, precio - p.gemas), nivel, max: t.max,
      estado: lleno ? 'llena' : cierre ? 'cerrada' : p.gemas >= precio ? 'comprable' : 'cara', cierre, mundo: t.mundo, dibujo: t.dibujo });
  }
  return [...l.filter((x) => x.estado !== 'llena'), ...l.filter((x) => x.estado === 'llena')];
}

export function comprar(p, id, datos = DATOS) {
  const x = tarjetas(p, datos).find((t) => t.id === id);
  if (!x || x.estado !== 'comprable') return { ok: false };
  const t = porId(id);
  p.gemas -= x.precio; p.cartas[id] = x.nivel + 1;
  if (t.aliado) { alista(p, datos, t.aliado, x.nivel + 1); }
  return { ok: true, id, nivel: x.nivel + 1 };
}

// Los aliados son tarjetas: nivel = el de la tarjeta; el equipo se arma solo (hasta tres) y las formas se eligen solas.
export function alista(p, datos, id, nivel) {
  const r = (p.aliados[id] ||= { nivel: 1, formas: {} });
  r.nivel = Math.max(r.nivel, nivel);
  for (const n of [5, 10]) if (r.nivel >= n && !r.formas[n]) { const f = datos.ALIADOS.find((a) => a.id === id)?.formas?.find((x) => x.nivel === n); if (f) r.formas[n] = f.id; }
  p.equipo = equipoDe(p);
}
export const equipoDe = (p) => Object.keys(p.aliados).sort((a, b) => p.aliados[b].nivel - p.aliados[a].nivel).slice(0, 3);

// ---------- lo que las tarjetas hacen en el viaje ----------
// Las partidas de antes conservan todo su árbol: en cada cifra vale lo mejor de los dos (nunca menos poder).
function herencia(p, datos) {
  const viejo = datos.ARBOL.filter((n) => p.arbol[n.id]);
  if (!viejo.length) return null;
  return { id: 'herencia', mods(st) {
    const o = statsBase();
    for (const n of viejo) n.mods(o, p.arbol[n.id]);
    for (const k in o) {
      if (typeof o[k] === 'boolean') st[k] = st[k] || o[k];
      else if (typeof o[k] === 'number') st[k] = MENOS.includes(k) ? Math.min(st[k], o[k]) : Math.max(st[k], o[k]);
    }
  } };
}
export function mejorasDe(p, datos = DATOS) {
  const l = [];
  for (const t of TARJETAS) { const n = p.cartas?.[t.id]; if (n && !t.aliado) l.push({ def: t, nivel: n }); }
  const h = herencia(p, datos);
  if (h) l.push({ def: h, nivel: 1 });
  return l;
}
// El Cañón: sales disparada hacia abajo, hasta cerca de tu récord en ese mundo.
export const inicioDe = (p, record) => { const n = p.cartas?.canon || 0; return n ? Math.max(0, Math.min(CANON[n], record - 25)) : 0; };

// ---------- una sola meta a la vez ----------
const METAS_PACIENCIA = 4;          // viajes sin lograrla: pasa a la cola y sale otra
// ¿Se puede lograr en uno a tres viajes con este récord? Las de bajar, además, no pueden estar ya superadas.
function aTiro(s, record, min, conPasadas) {
  if (record < min) return false;
  if (s.cuenta !== 'prof' || s.total) return true;
  if (s.si || s.como) return s.meta <= Math.max(60, record * 0.85);
  return s.meta <= record * 1.4 + 60 && (conPasadas || s.meta > record);
}
const LLANAS = [['gemas', 200, 'Come 200 gemas'], ['combo', 60, 'Come 60 gemas sin parar'], ['cofres', 2, 'Abre 2 cofres de una']];
// la que ya se está persiguiendo no cambia de un viaje a otro
const libreLlana = (p, mundo) => LLANAS.find((x) => p.meta?.ref === 'libre-' + mundo.id + '-' + x[0] + 0) || LLANAS[(p.viajes || 0) % 3];
// Siempre hay una meta: si la lista no tiene ninguna a tiro, una a la medida (no cuenta como estrella).
function libre(p, datos, mundo) {
  const record = p.mundos[mundo.id]?.record || 0;
  const hondo = record < mundo.profundo - 30;
  const [cuenta, meta, texto] = hondo ? ['prof', Math.ceil((record * 1.1 + 15) / 10) * 10]
    : libreLlana(p, mundo);
  const id = 'libre-' + mundo.id + '-' + cuenta, ref = id + 0;       // cada cosa que se cuenta, su propia cuenta
  const de = p.meta?.ref === ref && p.meta.de > record ? p.meta.de : meta;
  const s = { cuenta, meta: hondo ? de : meta, texto: hondo ? `Baja ${de} m` : texto, premio: {} };
  return { m: { id, mundo: mundo.id, nombre: 'Meta', estrellas: [s] }, s, i: 0, libre: true };
}
const mundoDeMeta = (p, datos) => datos.MUNDOS.find((m) => m.id === p.mundo && METAS[m.id]) || datos.MUNDOS.find((m) => m.id === masLejos(p));
function candidatas(p, datos, conPasadas) {
  const mundo = mundoDeMeta(p, datos), record = p.mundos[mundo.id]?.record || 0, l = [];
  for (const [id, i, texto, min, cuenta, meta, extra] of METAS[mundo.id]) {
    const m = datos.MISIONES.find((x) => x.id === id);
    if (!m || p.misiones[id]?.estrellas[i]) continue;
    const s = { texto, cuenta, meta, premio: m.estrellas[i].premio || {}, ...extra };
    if (!aTiro(s, record, min, conPasadas)) continue;
    l.push({ m: { ...m, estrellas: m.estrellas.map((e, k) => (k === i ? s : e)) }, s, i });
  }
  return l;
}
export function metaActual(p, datos = DATOS, conPasadas = false) {
  if ((p.viajes || 0) < 5) return null;                 // la primera meta, en el sexto viaje
  const l = candidatas(p, datos, conPasadas);
  const saltadas = p.meta?.saltadas || [];
  const veces = (x) => saltadas.filter((r) => r === x.m.id + x.i).length;
  return l.find((x) => x.m.id + x.i === p.meta?.ref) || l.sort((a, b) => veces(a) - veces(b))[0] || libre(p, datos, mundoDeMeta(p, datos));
}
export function premioMeta(x) {
  const w = x.m.mundo, suelo = { huerto: 15, cristal: 500, panal: 3000 }[w] || 3000;
  return suelo * (x.i + 1) + Math.round((x.s.premio?.gemas || 0) * MONEDA);
}
export function meta(p, datos = DATOS) {
  const x = metaActual(p, datos);
  if (!x) return null;
  const hay = x.s.total ? p.misiones[x.m.id]?.total?.[x.s.cuenta] || 0 : p.meta?.ref === x.m.id + x.i ? p.meta.hay || 0 : 0;
  return { texto: x.s.texto, hay: Math.min(hay, x.s.meta), de: x.s.meta, premio: premioMeta(x), mundo: x.m.mundo, ref: x.m.id + x.i };
}
// ¿El viaje que acaba ya bastaba? Solo para las de un viaje cuya condición se puede comprobar con sus cuentas.
export function yaCumplida(x, cuenta, prof) {
  const s = x.s;
  if (s.total || s.como) return false;
  if ((s.cuenta === 'prof' ? prof : cuenta[s.cuenta] || 0) < s.meta) return false;
  try { return !s.si || !!s.si(cuenta, { cfg: { aliados: [] }, mutaciones: [], presion: 0 }); } catch { return false; }
}
// La anota el viaje que acaba: avance, y relevo si se resiste demasiado.
export function sigueMeta(p, datos, x, cuenta, lograda, mundo = x?.m.mundo) {
  if (!x) return;
  const ref = x.m.id + x.i, m = (p.meta ||= { ref: null, hay: 0, viajes: 0, saltadas: [] });
  if (lograda) { p.meta = { ref: null, hay: 0, viajes: 0, saltadas: m.saltadas }; return; }
  if (m.ref !== ref) { m.ref = ref; m.hay = 0; m.viajes = 0; }
  if (x.libre) m.de = x.s.meta;
  if (mundo !== x.m.mundo) return;                       // los viajes de otro mundo ni suman ni cansan
  m.viajes++;
  if (!x.s.total) m.hay = Math.max(m.hay, cuenta[x.s.cuenta] || 0);
  if (m.viajes >= METAS_PACIENCIA) { m.saltadas = [...m.saltadas, ref].slice(-60); m.ref = null; }
}

// ---------- una sola moneda ----------
const CAMBIO = { ficha: { huerto: 50, cristal: 400, panal: 2500 }, chatarra: { huerto: 1, cristal: 6, panal: 30 } };
const ESTELAR = { huerto: 5, cristal: 30, panal: 150 };
const masLejos = (p) => (p.mundos.panal?.viajes ? 'panal' : p.mundos.cristal?.viajes ? 'cristal' : 'huerto');
const mundoDelMineral = (datos, id) => datos.MUNDOS.find((m) => m.mineral.id === id)?.id || 'panal';
/** Todo lo que no sean gemas se vende solo. Devuelve las gemas obtenidas. */
export function unaMoneda(p, datos = DATOS, tasas = null) {
  const w = masLejos(p);
  let g = 0;
  for (const k in p.minerales) { g += p.minerales[k] * (tasas?.mineral[mundoDelMineral(datos, k)] ?? PEPITA[mundoDelMineral(datos, k)]); }
  g += p.fichas * (tasas?.ficha ?? CAMBIO.ficha[w]) + p.chatarra * (tasas?.chatarra ?? CAMBIO.chatarra[w]) + p.ruleta.mineral * (tasas?.mineral[w] ?? PEPITA[w]);
  if (!SIN_FIN.activo) { g += (p.estelar || 0) * ESTELAR[w]; p.estelar = 0; }
  g = Math.round(g);
  p.minerales = {}; p.fichas = 0; p.chatarra = 0; p.ruleta.mineral = 0;
  p.gemas += g; p.ganado += g;
  return g;
}

// ---------- equipo ----------
/** ¿La pieza es mejor que la puesta en su hueco (o el hueco está vacío)? */
export function mejorQuePuesta(p, datos, id) {
  const q = datos.PIEZAS.find((x) => x.id === id);
  if (!q) return false;
  const otra = datos.PIEZAS.find((x) => x.id === p.puesto[q.hueco]);
  const orden = ['comun', 'rara', 'epica', 'legendaria', 'mitica'];
  return !otra || (otra.id !== id && orden.indexOf(q.rareza) > orden.indexOf(otra.rareza));
}
export function ponerse(p, id, datos = DATOS) {
  const q = datos.PIEZAS.find((x) => x.id === id);
  if (!q || !p.piezas[id]) return { ok: false };
  p.puesto[q.hueco] = id;
  return { ok: true };
}

// ---------- partidas de antes de la v4 ----------
const CIFRA = { boca: 'rad', iman: 'iman', rapidez: 'vel', energia: 'energia', valor: 'valor', furia: 'frenesi', taladro: 'roca' };
const TASAS = { mineral: { huerto: 100, cristal: 600, panal: 2500 }, ficha: 400, chatarra: 4 };   // generosas
// v4.1: las cifras se leen diez veces menores. Lo que se tiene y lo que cuesta bajan a la par: compra lo mismo.
function empequenece(p) {
  p.gemas = Math.round(p.gemas * MONEDA); p.ganado = Math.round(p.ganado * MONEDA);
  if (p.enCurso) { p.enCurso.gemas = Math.round(p.enCurso.gemas * MONEDA); p.enCurso.bonoProf = Math.round((p.enCurso.bonoProf || 0) * MONEDA); }
}
/** Un aliado ganado entra ya, a nivel 1. */
export function daAliado(p, datos, id) {
  if (p.aliados[id] || !datos.ALIADOS.some((a) => a.id === id)) return false;
  const t = TARJETAS.find((x) => x.aliado === id);
  if (t) p.cartas[t.id] = Math.max(1, p.cartas[t.id] || 0);
  alista(p, datos, id, 1);
  return true;
}
// Lo ganado que aún estaba en huevo (o que una conversión anterior tiró): se sabe por las estrellas cobradas.
function rescataHuevos(p, datos) {
  for (const h of p.huevos || []) daAliado(p, datos, h.id);
  for (const m of datos.MISIONES) m.estrellas.forEach((e, i) => { if (e.premio?.huevo && p.misiones[m.id]?.estrellas[i]) daAliado(p, datos, e.premio.huevo); });
  p.huevos = [];
}
export function migrar(p, datos = DATOS) {
  if (p.v4 >= 2) return null;
  const yaEnV4 = p.v4 === 1, tenia0 = p.gemas;
  p.v4 = 2; p.cartas ||= {}; p.meta ||= { ref: null, hay: 0, viajes: 0, saltadas: [] };
  empequenece(p);
  if (yaEnV4) rescataHuevos(p, datos);
  const menores = 'Las gemas se cuentan de diez en diez: compran lo mismo que antes.';
  if (yaEnV4) return tenia0 ? { gemas: 0, aviso: menores } : null;
  if (!p.viajes && !Object.keys(p.arbol).length) { p.huevos = []; return null; }
  // el árbol → nivel de tarjeta que iguala (o supera) su cifra principal
  const antes = statsBase();
  for (const n of datos.ARBOL) if (p.arbol[n.id]) n.mods(antes, p.arbol[n.id]);
  for (const [id, k] of Object.entries(CIFRA)) {
    const t = porId(id);
    let l = 0;
    while (l < t.max) { const st = statsBase(); if (l) t.mods(st, l); if (st[k] >= antes[k] - 1e-9) break; l++; }
    if (l) p.cartas[id] = l;
  }
  const salto = Math.max(0, ...datos.MUNDOS.flatMap((m) => (m.atajos || []).filter((a) => p.atajos[a.id]).map((a) => a.r)));
  if (salto) { const c = porId('canon'); let l = 1; while (l < c.max && CANON[l] < salto) l++; p.cartas.canon = l; }
  for (const t of TARJETAS) if (t.aliado && p.aliados[t.aliado]) p.cartas[t.id] = Math.min(t.max, p.aliados[t.aliado].nivel);
  rescataHuevos(p, datos);
  p.equipo = equipoDe(p);
  // los cofres sin abrir se abren ahora, para que no regalen un segundo montón de gemas al primer viaje
  p.botin.porDefecto = 'chatarra'; abrirTodos(p);
  const tenia = p.gemas, ganadas = p.ganado;
  const fichas = (p.ruleta.compradas || 0) * TASAS.ficha;
  const valen = unaMoneda(p, datos, TASAS) + fichas;
  p.ruleta.compradas = 0; p.ruleta.mutacion = null;
  p.mascota = null; p.sellos = []; p.presion = {}; p.cola = [];
  // el cambio da como mucho para tres tarjetas de las que se pueden comprar ahora; las gemas que ya había no se tocan
  const tres = tarjetas(p, datos).filter((x) => x.estado === 'cara' || x.estado === 'comprable').map((x) => x.precio).sort((a, b) => a - b).slice(0, 3);
  const gemas = Math.min(valen, tres.reduce((a, b) => a + b, 0));
  p.gemas = tenia + gemas; p.ganado = ganadas + gemas;
  return { gemas, aviso: menores };
}

export const huecosDeAliado = (p) => Math.min(3, Object.keys(p.aliados).length);
export { statsDe };
