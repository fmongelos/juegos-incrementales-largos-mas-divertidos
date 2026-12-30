// Guardado local + nube, con las garantías de docs/loops/1-calidad.md. Sin DOM: el almacén y la nube se inyectan.
import { VERSION, nuevoPerfil } from './progreso.js';

export const CLAVE = 'tragatierra.save';
const COPIA = CLAVE + '.bak', MALA = 'tragatierra.ilegible', APARTADA = 'tragatierra.apartada', DEV = 'tragatierra.dev', TAB = 'tragatierra.tab';

let guardaActual = null;
// Las acciones de src/meta guardan por aquí; lo conecta creaGuardado.
export const persiste = (p) => (guardaActual ? guardaActual(p) : false);

const esObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const num = (x) => typeof x === 'number' && x >= 0 && x <= 1e300;
const mapa = (o, f) => esObj(o) && Object.values(o).every(f);
const textos = (a) => Array.isArray(a) && a.every((x) => typeof x === 'string');

// v(n) -> v(n+1)
const MIGRACIONES = {
  // 1 -> 2: tiendas y colección. Los campos nuevos los completa nuevoPerfil().
  1: (p) => ({ ...p, v: 2 }),
};

const entero = (x) => Number.isInteger(x) && x >= 0 && x <= 1e9;
function validoSistemas(p) {
  const r = p.ruleta, b = p.botin;
  return Number.isInteger(p.semilla) && p.semilla >= 0 && p.semilla < 2 ** 32 && entero(p.tiradas) && esObj(b) && Array.isArray(b.garantia) && b.garantia.length === 5 && b.garantia.every(entero) && entero(b.sinNueva) && (b.objetivo === null || typeof b.objetivo === 'string') && typeof b.porDefecto === 'string'
    && mapa(p.piezas, (q) => entero(q.nivel) && q.nivel >= 1 && q.nivel <= 4 && entero(q.copias) && q.copias >= 1) && mapa(p.cofres, entero)
    && esObj(r) && ['giros', 'sinEspecial', 'compradas', 'viajes'].every((k) => entero(r[k])) && textos(r.ganados) && (r.mutacion === null || typeof r.mutacion === 'string') && (r.mineral === 0 || entero(r.mineral))
    && mapa(p.mascotas, (m) => esObj(m) && entero(m.caricias)) && (p.mascota === null || typeof p.mascota === 'string')
    && esObj(p.aspectos) && textos(p.aspectos.tenidos) && mapa(p.aspectos.puestos, (v) => typeof v === 'string')
    && esObj(p.bazar) && entero(p.bazar.ronda) && textos(p.bazar.comprado) && textos(p.museo) && mapa(p.totales, num);
}

function valido(p) {
  return validoSistemas(p) && ['viajes', 'ganado', 'gemas', 'fichas', 'chatarra', 'planeta'].every((k) => num(p[k])) && mapa(p.minerales, num)
    && mapa(p.piezas, (q) => esObj(q) && num(q.nivel) && num(q.copias)) && mapa(p.puesto, (v) => typeof v === 'string') && mapa(p.cofres, num) && mapa(p.constelacion, num) && esObj(p.mascotas) && mapa(p.arbol, num) && mapa(p.atajos, (v) => typeof v === 'boolean')
    && mapa(p.personajes, (r) => esObj(r) && num(r.nivel) && textos(r.talentos))
    && mapa(p.aliados, (r) => esObj(r) && num(r.nivel) && esObj(r.formas))
    && mapa(p.presion, (n) => Number.isInteger(n) && n >= 0 && n <= 5) && textos(p.equipo) && textos(p.fijadas) && textos(p.album) && textos(p.logros) && textos(p.sellos)
    && Array.isArray(p.huevos) && p.huevos.every((h) => esObj(h) && typeof h.id === 'string' && num(h.desde))
    && mapa(p.misiones, (m) => esObj(m) && Array.isArray(m.estrellas) && mapa(m.total, num))
    && mapa(p.mundos, (m) => esObj(m) && num(m.record))
    && typeof p.personaje === 'string' && esObj(p.personajes[p.personaje]) && typeof p.mundo === 'string' && esObj(p.ajustes)
    && (p.enCurso === null || (esObj(p.enCurso) && ['gemas', 'mineral', 'prof', 'dur'].every((k) => num(p.enCurso[k])) && esObj(p.enCurso.cuenta) && ['estrellas', 'huevos', 'hallazgos'].every((k) => Array.isArray(p.enCurso[k]))));
}

export const serializa = (p) => JSON.stringify(p);
export function deserializa(texto) {
  try {
    let p = JSON.parse(texto);
    if (!esObj(p) || !Number.isInteger(p.v) || p.v < 1 || p.v > VERSION) return null;
    while (p.v < VERSION) p = MIGRACIONES[p.v](p);
    const base = nuevoPerfil();
    p = { ...base, ...p };                     // los campos que falten se completan
    for (const k of ['botin', 'ruleta', 'aspectos', 'bazar']) if (esObj(p[k])) p[k] = { ...base[k], ...p[k] };
    return valido(p) ? p : null;
  } catch { return null; }
}
export const progresoDe = (p) => p.viajes * 1e9 + p.ganado;

// ---------- nube: todo el acceso está en este par de funciones ----------
async function cloudDoc(claude) {
  const db = await claude?.use?.('db'), user = await claude?.use?.('user');
  if (!db || !user) return null;
  const id = await user.id();
  return id ? db.doc('data/users/' + id + '/tragatierra') : null;
}
export function parejaNube(claude, espera = 15000) {
  const con = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('sin respuesta')), espera))]);
  return {
    // undefined: no hay nube. false: hay, pero falló. null: aún no hay copia.
    async cloudLoad() {
      try { const ref = await con(cloudDoc(claude)); if (!ref) return undefined; const s = await con(ref.get()); return s.exists ? s.data() : null; }
      catch { return false; }
    },
    async cloudSave(reg) {
      try { const ref = await con(cloudDoc(claude)); if (!ref) return false; await con(ref.set(reg)); return true; }
      catch { return false; }
    },
  };
}

export function creaGuardado({ almacen, nube = null, ahora = Date.now, avisa = () => {}, conflicto = null, pasiva = () => {}, pestana = Math.random().toString(36).slice(2) }) {
  const lee = (k) => { try { return almacen.getItem(k); } catch { return null; } };
  const pone = (k, v) => { try { almacen.setItem(k, v); return true; } catch { return false; } };
  const dev = lee(DEV) || (pone(DEV, pestana), pestana);
  let noPisar = false, activa = true, fallo = false, ultimaCopia = -1e15;
  // text: copia de la nube que conocemos; solo esa se sustituye sin preguntar.
  const n = { lista: false, ocupada: false, ultima: -1e15, text: null, estado: 'local' };

  const registro = (p) => ({ text: serializa(p), savedAt: ahora(), progress: progresoDe(p) });
  const abre = (crudo) => { try { const r = JSON.parse(crudo); const p = deserializa(r.text); return p ? { r, p } : null; } catch { return null; } };
  function aparta(crudo) {
    for (let i = 0; i < 20; i++) { const k = i ? `${MALA}.${i + 1}` : MALA, v = lee(k); if (v === crudo) return true; if (v === null) return pone(k, crudo); }
    return false;
  }

  // Una versión anterior apartó por error partidas buenas: si una de esas copias ya se lee y va más avanzada, vuelve.
  // La que estaba en uso queda en APARTADA. Una copia recuperada se quita de su sitio para que no reaparezca.
  function rescata(actual) {
    let mejor = null, clave = null;
    for (let i = 0; i < 20; i++) {
      const k = i ? `${MALA}.${i + 1}` : MALA, crudo = lee(k), x = crudo === null ? null : abre(crudo);
      if (x && progresoDe(x.p) > progresoDe(mejor || actual || { viajes: 0, ganado: 0 })) { mejor = x.p; clave = k; }
    }
    if (!mejor) return null;
    const enUso = lee(CLAVE), crudo = lee(clave);
    if (actual && enUso !== null && !pone(APARTADA, enUso)) return null;
    if (!pone(CLAVE, crudo)) return null;
    try { almacen.removeItem(clave); } catch { /* si no se puede quitar, no estorba */ }
    avisa('Se ha recuperado tu partida.');
    return mejor;
  }

  function carga() {
    pone(TAB, pestana); activa = true;
    let perfil = null;
    for (const k of [CLAVE, COPIA]) {
      const crudo = lee(k);
      if (crudo === null) continue;
      const x = abre(crudo);
      if (x) { perfil = x.p; break; }
      if (!aparta(crudo)) noPisar = true;
      avisa('Había una partida que no se puede leer. Se ha guardado aparte.');
    }
    return rescata(perfil) || perfil || nuevoPerfil();
  }

  function guarda(p) {
    if (!activa) return false;
    const duena = lee(TAB);
    if (duena && duena !== pestana) { activa = false; pasiva(); return false; }
    if (ahora() - ultimaCopia > 60000) {
      const viejo = lee(CLAVE);
      if (viejo) { if (abre(viejo)) pone(COPIA, viejo); else if (!aparta(viejo)) noPisar = true; }
      ultimaCopia = ahora();
    }
    const ok = !noPisar && pone(CLAVE, JSON.stringify(registro(p)));
    if (!ok && !fallo) avisa('No se puede guardar en este dispositivo.');
    fallo = !ok;
    return ok;
  }

  function nubeFalla() { if (n.estado !== 'fallo') avisa('Sin guardado en la nube; tu partida sigue en este dispositivo.'); n.estado = 'fallo'; }

  // Pregunta qué partida usar; devuelve el perfil de la nube si se elige.
  async function pregunta(local, remoto, suyo) {
    const eleccion = conflicto ? await conflicto(local, suyo, remoto.savedAt) : (progresoDe(suyo) > progresoDe(local) ? 'nube' : 'local');
    n.text = remoto.text;
    return eleccion === 'nube' ? suyo : null;
  }

  // Al arrancar: devuelve un perfil si hay que sustituir el local.
  async function arranca(local) {
    if (!nube) return null;
    const r = await nube.cloudLoad();
    if (r === undefined) return null;
    if (r === false) { nubeFalla(); return null; }
    let nuevo = null;
    if (r) {
      const suyo = deserializa(r.text);
      if (!suyo) { n.estado = 'ilegible'; return null; }          // no se toca
      if (r.text === serializa(local)) n.text = r.text;
      else if (local.viajes === 0) { n.text = r.text; nuevo = suyo; }
      else if (r.dev === dev && progresoDe(local) >= progresoDe(suyo)) n.text = r.text;
      else nuevo = await pregunta(local, r, suyo);
    }
    n.lista = true; n.estado = 'nube';
    return nuevo;
  }

  async function sincroniza(p, forzar = false) {
    if (!nube || !activa || !n.lista || n.ocupada || (!forzar && ahora() - n.ultima < 30000)) return null;
    if (serializa(p) === n.text) return null;
    n.ocupada = true; n.ultima = ahora();
    try {
      const r = await nube.cloudLoad();                            // se relee siempre antes de escribir
      if (r === undefined) return null;
      if (r === false) { nubeFalla(); return null; }
      if (r && r.text !== n.text) {
        const suyo = deserializa(r.text);
        if (!suyo) { n.lista = false; n.estado = 'ilegible'; return null; }
        if (r.dev !== dev || progresoDe(suyo) > progresoDe(p)) return await pregunta(p, r, suyo);
      }
      const reg = { ...registro(p), dev };
      if (await nube.cloudSave(reg)) { n.text = reg.text; n.estado = 'nube'; } else nubeFalla();
      return null;
    } finally { n.ocupada = false; }
  }

  guardaActual = guarda;
  return {
    carga, guarda, arranca, sincroniza,
    tomar() { pone(TAB, pestana); activa = true; return carga(); },
    estado: () => ({ activa, fallo, nube: n.estado }),
  };
}
