import { RAREZAS } from '../datos/cofres.js';
// v4.0: una sola pantalla («Mejoras») y una sola moneda (gemas). Sin DOM.
// Contrato: tarjetas(perfil) → lista; comprar(perfil, id) → {ok}; meta(perfil) → {texto, hay, de, premio}; ponerse(perfil, pieza);
// migrar(perfil) → {gemas, aviso} | null. `datos` es opcional (por defecto, los del juego).
import DATOS from '../datos/index.js';
import METAS, { DESPUES } from '../datos/metas.js';
import { abrirTodos } from './botin.js';
import { prepara, segundosDe, MONEDA } from '../motor/viaje.js';
import { configViaje, daPersonajes } from './progreso.js';
import { fmt } from './numeros.js';
import { SIN_FIN } from '../datos/planetas.js';
import TARJETAS, { CANON, PRECIO, G, G2, CODO, MUNDO_NOMBRE, PEPITA } from '../datos/tarjetas.js';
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
  const k2 = n - (tramo ? t.topes[tramo - 1] : 0);
  const v = t.base * PRECIO[w] * G[w] ** Math.min(k2, CODO[w]) * G2[w] ** Math.max(0, k2 - CODO[w]);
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
  // cuentan todos los viajes desde que se pisó ese mundo, se jueguen donde se jueguen: «en el viaje N» se cumple
  const m = p.mundos[t.mundo];
  if (!m?.viajes) return MUNDO_NOMBRE[t.mundo];                   // aún sin jugar allí: hay que ir
  const abre = (m.primero ?? p.viajes - m.viajes) + t.desde;
  return p.viajes >= abre ? null : 'viaje ' + abre;
};

// Con qué cifras arrancaría el viaje: la tarjeta promete lo que de verdad cambia (personaje, piezas y árbol viejo incluidos).
function medidor(p, datos) {
  // sin equipo ni ayudas pasajeras: así una cifra nunca baja sin que el jugador haga nada
  const cfg = { ...configViaje(p, datos, { semilla: 1 }), piezas: [], animo: 0, heridas: 0 };
  return (t, n) => {
    const mejoras = cfg.mejoras.slice(), i = mejoras.findIndex((m) => m.def.id === t.id);
    const h = mejoras.findIndex((m) => m.def.id === 'herencia');            // el orden importa: el árbol viejo va al final
    mejoras.splice(i >= 0 ? i : h >= 0 ? h : mejoras.length, i >= 0 ? 1 : 0, ...(n ? [{ def: t, nivel: n }] : []));
    const { st } = prepara({ ...cfg, mejoras });
    return { st, seg: segundosDe(st) };
  };
}
const decimal = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',') + ' s';
// ¿Qué se lee antes y después? Si la compra no cambia nada a la vista ni en el viaje, la tarjeta está al tope (null).
function cambio(t, n, mide) {
  if (!t.mods) return { antes: t.ver(n), despues: t.ver(n + 1) };       // aliados, gestos y cañón: el propio nivel
  const a = mide(t, n), b = mide(t, n + 1);
  if (t.id === 'energia') {                                              // segundos de verdad, con decimal si hace falta
    const entero = Math.ceil(a.seg) !== Math.ceil(b.seg), f = entero ? (x) => Math.ceil(x) + ' s' : decimal;
    return f(a.seg) === f(b.seg) ? null : { antes: f(a.seg), despues: f(b.seg) };
  }
  return JSON.stringify(a.st) === JSON.stringify(b.st) ? null : { antes: t.ver(n), despues: t.ver(n + 1) };
}

// ---------- siempre nueve tarjetas ----------
export const CUANTAS = 9;
// 'fuera': al tope o cerrada hasta otro mundo (cede su sitio); 'espera': se abre en unos viajes; 'abierta'.
function sitio(p, datos, t, mide) {
  const n = nivelDe(p, t);
  if (n >= t.max || !cambio(t, n, mide)) return 'fuera';
  const c = cierreDe(p, datos, t);
  return !c ? 'abierta' : c.startsWith('viaje ') ? 'espera' : 'fuera';
}
// Los nueve sitios se guardan en el perfil: lo que sigue valiendo no se mueve y lo nuevo entra donde algo se acabó.
function acomoda(p, datos, mide) {
  const vista = (t) => t.mundo === 'huerto' || !!p.mundos[t.mundo]?.viajes || nivelDe(p, t) > 0;   // lo de otro mundo, al pisarlo
  const h = [...new Set(p.huecos || [])].filter(porId).slice(0, CUANTAS);
  const libres = () => TARJETAS.filter((t) => !h.includes(t.id) && vista(t) && sitio(p, datos, t, mide) !== 'fuera');
  for (let i = 0; i < h.length; i++) {
    if (sitio(p, datos, porId(h[i]), mide) !== 'fuera') continue;
    const peso = (t) => (sitio(p, datos, t, mide) === 'abierta' ? 0 : 2) + (nivelDe(p, t) ? 1 : 0);   // antes lo nunca comprado
    const vieja = porId(h[i]), n = nivelDe(p, vieja);
    const topada = n < vieja.max && !!cambio(vieja, n, mide);         // solo espera a otro mundo: un aliado de fuera no le quita el sitio
    const nueva = libres().filter((t) => !(topada && t.aliado && t.mundo !== vieja.mundo)).sort((a, b) => peso(a) - peso(b))[0];
    if (nueva) h[i] = nueva.id;
  }
  while (h.length < CUANTAS) {
    const t = libres()[0] || TARJETAS.find((x) => !h.includes(x.id) && vista(x));
    if (!t) break;
    h.push(t.id);
  }
  estrena(p, datos, mide, h, vista);
  for (const id of h) if (!(p.vistas ||= []).includes(id)) p.vistas.push(id);
  return (p.huecos = h);
}

// Una vez por viaje como mucho: lo nunca visto no se queda fuera esperando a que se acaben las caras.
// La casilla que cede nunca es la de una tarjeta que ya casi se puede pagar (le falta un 30 % o menos).
function estrena(p, datos, mide, h, vista) {
  if (h.length < CUANTAS || p.cambioEn === p.viajes) return;
  p.cambioEn = p.viajes;
  const precio = (t) => precioDe(t, nivelDe(p, t));
  const nueva = TARJETAS.filter((t) => !h.includes(t.id) && !p.vistas?.includes(t.id) && !nivelDe(p, t) && vista(t) && sitio(p, datos, t, mide) === 'abierta')
    .sort((a, b) => precio(a) - precio(b))[0];
  if (!nueva) return;
  const cede = h.map(porId).filter((t) => sitio(p, datos, t, mide) === 'abierta' && precio(t) - p.gemas > 0.3 * precio(t)).sort((a, b) => precio(b) - precio(a))[0];
  if (cede && precio(nueva) < precio(cede)) h[h.indexOf(cede.id)] = nueva.id;
}

/** Las nueve tarjetas de la pantalla, en orden fijo. `.pagables`: cuántas se pueden comprar ahora. */
export function tarjetas(p, datos = DATOS) {
  const mide = medidor(p, datos);
  const l = acomoda(p, datos, mide).map((id) => {
    const t = porId(id), nivel = nivelDe(p, t), ver = nivel < t.max ? cambio(t, nivel, mide) : null, lleno = !ver;
    const cierre = lleno ? null : cierreDe(p, datos, t), precio = lleno ? 0 : precioDe(t, nivel);
    return { id, nombre: t.nombre, que: t.que(Math.min(t.max, nivel + (lleno ? 0 : 1))), cartel: t.cartel,
      antes: lleno ? 'Máximo' : ver.antes, despues: lleno ? null : ver.despues, precio, faltan: Math.max(0, precio - p.gemas), nivel, max: t.max,
      estado: lleno ? 'llena' : cierre ? 'cerrada' : p.gemas >= precio ? 'comprable' : 'cara', cierre, mundo: t.mundo, dibujo: t.dibujo };
  });
  l.pagables = l.filter((x) => x.estado === 'comprable').length;
  return l;
}

/** De la más barata a la más cara mientras alcance, rellenando huecos. */
/** → {n, gastado, lista: [{id, nombre, dibujo, niveles, antes, despues}]}: una entrada por tarjeta subida, en orden de compra. */
export function comprarTodo(p, datos = DATOS) {
  // con menos, el jugador elige una a una
  return todoDe(structuredClone(p), datos).n < TODO_DESDE ? { n: 0, gastado: 0, lista: [] } : todoDe(p, datos);
}
export const TODO_DESDE = 10;
function todoDe(p, datos) {
  let n = 0, gastado = 0;
  const lista = [];
  for (;;) {
    // primero lo recién abierto (sin comprar aún); después, de la más barata a la más cara
    const x = tarjetas(p, datos).filter((c) => c.estado === 'comprable').sort((a, b) => !!a.nivel - !!b.nivel || a.precio - b.precio)[0];
    if (!x || !comprar(p, x.id, datos).ok) break;
    n++; gastado += x.precio;
    let y = lista.find((c) => c.id === x.id);
    if (!y) lista.push((y = { id: x.id, nombre: x.nombre, dibujo: x.dibujo, niveles: 0, antes: x.antes }));
    y.niveles++; y.despues = x.despues;
  }
  return { n, gastado, lista };
}

/** Lo que haría «Comprar todo», sin comprar: {n, coste}. n = 0 si no llega a diez compras. */
export function previoTodo(p, datos = DATOS) {
  const r = comprarTodo(structuredClone(p), datos);
  return { n: r.n, coste: r.gastado };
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
function aTiro(s, record, min, conPasadas, fondo) {
  if (record < min) return false;
  if (s.cuenta === 'guardian' || s.cuenta === 'corazon') return record >= fondo - 80;      // el guardián está al fondo
  if (s.cuenta !== 'prof' || s.total) return true;
  if (s.si || s.como) return s.meta <= Math.max(60, record * 0.85);
  return s.meta <= record * 1.4 + 60 && (conPasadas || s.meta > record);
}
const LLANAS = [['gemas', 200, 'Come 200 gemas en un viaje'], ['combo', 60, '60 gemas seguidas en un viaje']];
// la que ya se está persiguiendo no cambia de un viaje a otro
const libreLlana = (p, mundo) => LLANAS.find((x) => p.meta?.ref === 'libre-' + mundo.id + '-' + x[0] + 0) || LLANAS[(p.viajes || 0) % LLANAS.length];
// Siempre hay una meta: si la lista no tiene ninguna a tiro, una a la medida (no cuenta como estrella).
function libre(p, datos, mundo) {
  const record = p.mundos[mundo.id]?.record || 0;
  const hondo = record < mundo.profundo - 30;
  const [cuenta, meta, texto] = hondo ? ['prof', Math.ceil((record * 1.1 + 15) / 10) * 10]
    : libreLlana(p, mundo);
  const id = 'libre-' + mundo.id + '-' + cuenta, ref = id + 0;       // cada cosa que se cuenta, su propia cuenta
  const de = p.meta?.ref === ref && p.meta.de > record ? p.meta.de : meta;
  const s = { cuenta, meta: hondo ? de : meta, texto: hondo ? `Baja ${de} m en un viaje` : texto, premio: {} };
  return { m: { id, mundo: mundo.id, nombre: 'Meta', estrellas: [s] }, s, i: 0, libre: true };
}
const mundoDeMeta = (p, datos) => datos.MUNDOS.find((m) => m.id === p.mundo && METAS[m.id]) || datos.MUNDOS.find((m) => m.id === masLejos(p));
const todos = (p, datos) => datos.MUNDOS.filter((m) => METAS[m.id]).every((m) => p.mundos[m.id]?.corazon);
// Las filas de DESPUES se apuntan en las estrellas que la lista normal no usa; van alternando de mundo.
function despues(p, datos) {
  const usadas = new Set(Object.values(METAS).flat().map((x) => x[0] + x[1]));
  const porMundo = datos.MUNDOS.filter((m) => DESPUES[m.id]).map((mundo) => {
    const libres = datos.MISIONES.filter((m) => m.mundo === mundo.id).flatMap((m) => m.estrellas.map((e, i) => ({ m, i, e }))).filter((x) => !usadas.has(x.m.id + x.i));
    return DESPUES[mundo.id].slice(0, libres.length).map(([cuenta, meta, texto, extra], k) => {
      const { m, i, e } = libres[k];
      const s = { texto: MUNDO_NOMBRE[mundo.id] + ': ' + texto, cuenta, meta, premio: e.premio?.gemas ? { gemas: e.premio.gemas } : {}, ...extra };
      return { m: { ...m, estrellas: m.estrellas.map((x, j) => (j === i ? s : x)) }, s, i, tarde: true };
    });
  });
  const l = [];
  for (let k = 0; porMundo.some((x) => k < x.length); k++) for (const x of porMundo) if (x[k] && !p.misiones[x[k].m.id]?.estrellas[x[k].i]) l.push(x[k]);
  return l;
}
function candidatas(p, datos, conPasadas) {
  if (todos(p, datos)) return despues(p, datos);
  const mundo = mundoDeMeta(p, datos), record = p.mundos[mundo.id]?.record || 0, l = [];
  for (const [id, i, texto, min, cuenta, meta, extra] of METAS[mundo.id]) {
    const m = datos.MISIONES.find((x) => x.id === id);
    if (!m || p.misiones[id]?.estrellas[i]) continue;
    const s = { texto, cuenta, meta, premio: m.estrellas[i].premio || {}, ...extra };
    const w = p.mundos[mundo.id];
    if ((cuenta === 'corazon' && w?.corazon) || (cuenta === 'guardian' && (w?.corazon || w?.guardian))) continue;   // ya está logrado
    if (!aTiro(s, record, min, conPasadas, mundo.profundo)) continue;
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
export const claveTotal = (x) => x.s.cuenta + ':' + x.i;
export function premioMeta(x) {
  const w = x.tarde ? 'panal' : x.m.mundo, suelo = { huerto: 15, cristal: 500, panal: 3000 }[w] || 3000;
  return suelo * (x.i + 1) + Math.round((x.s.premio?.gemas || 0) * MONEDA);
}
export function meta(p, datos = DATOS) {
  const x = metaActual(p, datos);
  if (!x) return null;
  const hay = x.s.total ? p.misiones[x.m.id]?.total?.[claveTotal(x)] || 0 : p.meta?.ref === x.m.id + x.i ? p.meta.hay || 0 : 0;
  return { texto: x.s.texto, hay: Math.floor(Math.min(hay, x.s.meta)), de: x.s.meta, premio: premioMeta(x), suma: !!x.s.total, mundo: x.m.mundo, ref: x.m.id + x.i };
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
  // los viajes de otro mundo no suman; tampoco cansan, salvo al final, que las metas van rotando por los tres
  if (mundo !== x.m.mundo && !(x.s.texto.startsWith(MUNDO_NOMBRE[x.m.mundo] + ':'))) return;
  m.viajes++;
  if (mundo === x.m.mundo && !x.s.total) m.hay = Math.floor(Math.max(m.hay, cuenta[x.s.cuenta] || 0));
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
  return !otra || (otra.id !== id && RAREZAS.indexOf(q.rareza) > RAREZAS.indexOf(otra.rareza));
}
export function ponerse(p, id, datos = DATOS) {
  const q = datos.PIEZAS.find((x) => x.id === id);
  if (!q || !p.piezas[id]) return { ok: false };
  p.puesto[q.hueco] = id; elegidoAMano(p, q.hueco);
  return { ok: true };
}
/** Lo que se elige a mano se queda hasta que el jugador lo cambie. */
export function elegidoAMano(p, hueco) { (p.aMano ||= {})[hueco] = 1; }
const enConjuntoCompleto = (p, datos, q) => datos.PIEZAS.filter((x) => x.conjunto === q.conjunto).every((x) => p.puesto[x.hueco] === x.id);
/** Una pieza recién ganada se pone sola si el hueco está libre o es de más rareza; nunca quita lo elegido a mano ni rompe un conjunto completo. */
export function estrenaPieza(p, datos, id) {
  const q = datos.PIEZAS.find((x) => x.id === id);
  if (!q || !p.piezas[id]) return false;
  const otra = datos.PIEZAS.find((x) => x.id === p.puesto[q.hueco]);
  if (mejorQuePuesta(p, datos, id) && !(otra && (p.aMano?.[q.hueco] !== undefined || enConjuntoCompleto(p, datos, otra)))) p.puesto[q.hueco] = id;
  return p.puesto[q.hueco] === id;
}

// ---------- partidas de antes de la v4 ----------
const CIFRA = { boca: 'rad', iman: 'iman', rapidez: 'vel', energia: 'energia', valor: 'valor', furia: 'frenesi', taladro: 'roca' };
const TASAS = { mineral: { huerto: 100, cristal: 600, panal: 2500 }, ficha: 400, chatarra: 4 };   // generosas
// v4.1: las cifras se leen diez veces menores. Lo que se tiene y lo que cuesta bajan a la par: compra lo mismo.
// El cambio de lo ya ganado es fijo y no depende de cuánto pague hoy un viaje (MONEDA): tocar la paga no empobrece a nadie.
const CAMBIO_VIEJO = 0.1;
function empequenece(p) {
  p.gemas = Math.round(p.gemas * CAMBIO_VIEJO); p.ganado = Math.round(p.ganado * CAMBIO_VIEJO);
  if (p.enCurso) { p.enCurso.gemas = Math.round(p.enCurso.gemas * CAMBIO_VIEJO); p.enCurso.bonoProf = Math.round((p.enCurso.bonoProf || 0) * CAMBIO_VIEJO); }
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
// Las metas que se suman guardaban en total[cuenta] (y las que eran de un viaje, en meta.hay): pasa una vez a
// total['cuenta:i'], quedándose con lo mayor. Lo ya cumplido se cobra una vez, al seguir jugando.
function conservaMetas(p) {
  if (p.metaConv) return;
  p.metaConv = 1;
  for (const filas of Object.values(METAS)) for (const [id, i, , , cuenta, meta, extra] of filas) {
    const reg = p.misiones?.[id];
    if (!extra?.total || reg?.estrellas?.[i]) continue;
    const vale = Math.min(meta, Math.max(reg?.total?.[cuenta] || 0, p.meta?.ref === id + i ? p.meta.hay || 0 : 0));
    if (!vale) continue;
    const r = (p.misiones[id] ||= { estrellas: [false, false, false], total: {} });
    (r.total ||= {})[cuenta + ':' + i] = Math.max(r.total[cuenta + ':' + i] || 0, vale);
  }
}
// El aviso de la conversión: cuatro líneas {icono, texto} con cifras ciertas. Queda en `p.avisoVuelta` hasta que se toca VALE.
const en = (l) => { const t = l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0]; return t[0].toUpperCase() + t.slice(1); };
// antes/quedan: las gemas que había y las que son tras dividir; perdido: lo que tenía y ya no existe.
function avisa(p, antes, quedan, perdido = []) {
  const dadas = p.gemas - quedan, n = perdido.length;
  const venta = n && `${en(perdido)} ya no ${n > 1 || /s$/.test(perdido[0]) ? 'están' : 'está'}${dadas > 0 ? `: te dimos ${fmt(dadas)} gemas` : ''}.`;
  return (p.avisoVuelta = [venta ? null : ['est_nuevo', 'Todo en una pantalla y solo con gemas.'],
    ['gema', `Gemas y precios se dividen entre 10: tenías ${fmt(antes)}, son ${fmt(quedan)}.`],
    venta ? ['ficha', venta] : null,
    ['mision_bajar', 'El corazón está más hondo, pero llegas más lejos.'],
    ['est_hecho', 'Tus mejoras, piezas y aliados siguen contigo.']].filter(Boolean).map(([icono, texto]) => ({ icono, texto })));
}
/** Todos los aliados que tiene, sean del mundo que sean: [{id, nombre, nivel, que}]. */
export const aliadosDe = (p, datos = DATOS) => datos.ALIADOS.filter((a) => p.aliados[a.id]).map((a) => ({ id: a.id, nombre: a.nombre, nivel: p.aliados[a.id].nivel, que: a.funcion }));
export function migrar(p, datos = DATOS) {
  conservaMetas(p);
  // partida de antes: quien ya cumple su condición recibe el personaje, apuntado como nuevo
  for (const id of daPersonajes(p, datos)) (p.sinVer ||= []).push({ tipo: 'personaje', id, nombre: datos.PERSONAJES.find((x) => x.id === id).nombre, donde: 'Equipo' });
  for (const m of Object.values(p.mundos || {})) if (m.primero === undefined && m.viajes) m.primero = Math.max(0, (p.viajes || 0) - m.viajes);
  if (p.v4 >= 2) return null;
  const yaEnV4 = p.v4 === 1, tenia0 = p.gemas;
  p.v4 = 2; p.cartas ||= {}; p.meta ||= { ref: null, hay: 0, viajes: 0, saltadas: [] };
  empequenece(p);
  const quedan = p.gemas;
  if (yaEnV4) rescataHuevos(p, datos);
  if (yaEnV4) return tenia0 ? { gemas: 0, aviso: avisa(p, tenia0, quedan) } : null;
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
  if (salto) { const c = porId('canon'); let l = 1; while (l < c.max && CANON[l] < salto * 3) l++; p.cartas.canon = l; }
  for (const t of TARJETAS) if (t.aliado && p.aliados[t.aliado]) p.cartas[t.id] = Math.min(t.max, p.aliados[t.aliado].nivel);
  rescataHuevos(p, datos);
  p.equipo = equipoDe(p);
  const hay = (o) => Object.values(o || {}).some((v) => v > 0);
  const perdido = [['mascota', p.mascota || Object.keys(p.mascotas || {}).length], ['fichas', p.fichas > 0 || p.ruleta.compradas > 0],
    ['chatarra', p.chatarra > 0], ['minerales', hay(p.minerales) || p.ruleta.mineral > 0], ['cofres', hay(p.cofres)]].filter((x) => x[1]).map((x) => x[0]);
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
  return { gemas, aviso: avisa(p, tenia0, quedan, perdido) };
}

export const huecosDeAliado = (p) => Math.min(3, Object.keys(p.aliados).length);
export { statsDe };
