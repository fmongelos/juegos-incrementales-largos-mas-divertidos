// Economía, desbloqueos y misiones. Sin DOM: la interfaz y los bots usan las mismas funciones.
import { statsBase, PASO } from '../motor/viaje.js';
import { aplicaBonos, sumaBonos } from '../motor/bonos.js';

export const VERSION = 1;
export const NIVEL_MAX = 10;
const ESCALA = { personaje: { gemas: 700, g: 1.7, ambar: 6, desde: 3 }, aliado: { gemas: 500, g: 1.7, ambar: 5, desde: 3 } };

export const nuevoPerfil = () => ({
  v: VERSION, viajes: 0, ganado: 0, gemas: 0, minerales: {}, fichas: 0, chatarra: 0, arbol: {},   // monedas: gemas, mineral de cada mundo, fichas y chatarra
  piezas: {}, puesto: {}, mascotas: {}, cofres: {}, constelacion: {}, planeta: 0,   // colección {id:{nivel,copias}}, ranuras, planeta más lejano
  personajes: { mordi: { nivel: 1, talentos: [] } }, personaje: 'mordi',
  aliados: {}, equipo: [], huevos: [{ id: 'miga', desde: 16, viaje: 3 }],   // primer aliado asegurado en el tercer viaje
  misiones: {}, fijadas: [], mundos: {}, mundo: 'huerto', atajos: {}, atajoActivo: true, album: [], logros: [], sellos: [],
  ajustes: { mudo: false, relativo: false }, enCurso: null,
});

const por = (lista, id) => lista.find((x) => x.id === id);
export const estrellasTotales = (p) => Object.values(p.misiones).reduce((s, m) => s + m.estrellas.filter(Boolean).length, 0);
export const registroMundo = (p, id) => (p.mundos[id] ||= { record: 0, corazon: false, viajes: 0 });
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
export const bonosDe = (p, datos) => sumaBonos(...(datos.FUENTES_BONOS || []).map((f) => f(p, datos)));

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

// Todo lo que necesita creaViaje.
export function configViaje(p, datos, opciones = {}) {
  const mundo = mundoDe(datos, opciones.mundo || p.mundo) || datos.MUNDOS[0];
  const personaje = por(datos.PERSONAJES, p.personaje) || datos.PERSONAJES[0];
  const rp = p.personajes[personaje.id] || { nivel: 1, talentos: [] };
  const huecos = Math.floor(statsDe(p, datos).aliados);
  const atajo = p.atajoActivo ? (mundo.atajos || []).filter((a) => p.atajos[a.id]).at(-1) : null;
  return {
    mundo, personaje, nivel: rp.nivel,
    talentos: (personaje.talentos || []).filter((t) => rp.talentos.includes(t.id)),
    aliados: p.equipo.slice(0, huecos).filter((id) => p.aliados[id]).map((id) => ({
      def: por(datos.ALIADOS, id), nivel: p.aliados[id].nivel, formas: p.aliados[id].formas,
    })).filter((a) => a.def),
    mejoras: datos.ARBOL.filter((n) => p.arbol[n.id]).map((n) => ({ def: n, nivel: p.arbol[n.id] })),
    piezas: Object.values(p.puesto).map((id) => ({ def: (datos.PIEZAS || []).find((x) => x.id === id), nivel: p.piezas[id]?.nivel })).filter((q) => q.def),
    bonos: bonosDe(p, datos),
    mutaciones: datos.MUTACIONES, evoluciones: datos.EVOLUCIONES,
    misiones: datos.MISIONES.filter((m) => m.mundo === mundo.id).map((m) => {
      const r = p.misiones[m.id];
      return { def: m, estrellas: r ? r.estrellas.slice() : [false, false, false], total: r ? { ...r.total } : {} };
    }),
    sellos: datos.SELLOS.filter((s) => p.sellos.includes(s.id)),
    huevos: p.huevos.filter((h) => p.viajes + 1 >= (h.viaje || 0)).slice(0, 1), album: p.album.slice(), inicio: atajo ? atajo.r : 0,
    semilla: opciones.semilla ?? ((Math.random() * 2 ** 32) >>> 0),
  };
}

// premio: {gemas, fichas, chatarra, <mineral>: n, huevo: idAliado, personaje: id}
function entregaPremio(p, datos, premio = {}, nuevos) {
  for (const k in premio) if (typeof premio[k] === 'number') abona(p, k, premio[k]);
  if (premio.huevo && !p.aliados[premio.huevo] && !p.huevos.some((h) => h.id === premio.huevo)) { p.huevos.push({ id: premio.huevo, desde: 16 }); nuevos.push({ tipo: 'huevo', id: premio.huevo }); }
  if (premio.personaje && !p.personajes[premio.personaje]) { p.personajes[premio.personaje] = { nivel: 1, talentos: [] }; nuevos.push({ tipo: 'personaje', id: premio.personaje }); }
}

// Abona un viaje (completo o interrumpido). r = viaje.resumen().
export function aplicaViaje(p, datos, r) {
  p.enCurso = null;
  if (!r) return null;
  const mundo = mundoDe(datos, r.mundo) || datos.MUNDOS[0], rm = registroMundo(p, mundo.id);
  const informe = { gemas: r.gemas, mineral: r.mineral, prof: r.prof, record: r.prof > rm.record, antes: rm.record, gano: r.gano, estrellas: [], nuevos: [] };
  p.viajes++; rm.viajes++; p.gemas += r.gemas; p.ganado += r.gemas;
  p.minerales[mundo.mineral.id] = (p.minerales[mundo.mineral.id] || 0) + r.mineral;
  rm.record = Math.max(rm.record, r.prof);
  if (r.gano) rm.corazon = true;
  for (const t of r.cofres || []) p.cofres[t] = (p.cofres[t] || 0) + 1;      // sin abrir; la armería los gasta
  for (const h of r.hallazgos) if (!p.album.includes(h)) p.album.push(h);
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
  if (p.viajes === 1) {
    const min = Math.min(...catalogo(p, datos).filter((a) => a.estado !== 'max' && !a.condicion && Object.keys(a.coste).length === 1).map((a) => a.coste.gemas));
    if (p.gemas < min) { informe.regalo = min - p.gemas; p.ganado += informe.regalo; p.gemas = min; }
  }
  return informe;
}

export function recuperaViaje(p, datos) { return p.enCurso ? aplicaViaje(p, datos, p.enCurso) : null; }

// ---------- compras ----------
function cumple(p, cond) {
  if (!cond) return null;
  if (cond.record && (p.mundos.huerto?.record || 0) < cond.record) return `Baja ${cond.record} m`;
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
    l.push(articulo(p, { tipo: 'atajo', id: a.id, nombre: a.nombre, desc: `Empieza a ${a.r} m (lo saltado paga menos)`, nivel, max: 1, coste: a.coste, condicion: cumple(p, { record: a.record }), ahora: '0 m', despues: a.r + ' m' }));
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
