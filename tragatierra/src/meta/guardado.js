// Guardado local + nube, con las garantías de docs/loops/1-calidad.md. Sin DOM: el almacén y la nube se inyectan.
import { nuevoPerfil } from './progreso.js';
import { repara } from './repara.js';

export const CLAVE = 'tragatierra.save';
const COPIA = CLAVE + '.bak', MALA = 'tragatierra.ilegible', APARTADA = 'tragatierra.apartada', REPARADA = 'tragatierra.reparada', DEV = 'tragatierra.dev', TAB = 'tragatierra.tab';

let guardaActual = null;
// Las acciones de src/meta guardan por aquí; lo conecta creaGuardado.
export const persiste = (p) => (guardaActual ? guardaActual(p) : false);

// v(n) -> v(n+1)
const MIGRACIONES = {
  // 1 -> 2: tiendas y colección. Los campos nuevos los completa nuevoPerfil().
  1: (p) => ({ ...p, v: 2 }),
};

export const serializa = (p) => JSON.stringify(p);
/** Texto -> perfil, o null si no es JSON o no es una partida. Lo arreglado queda apuntado en `avisos`. */
export function deserializa(texto, avisos = []) {
  try { return repara(JSON.parse(texto), MIGRACIONES, avisos); } catch { return null; }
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

export function creaGuardado({ almacen, nube = null, ahora = Date.now, avisa = () => {}, conflicto = null, pasiva = () => {}, anota = (t) => console.warn(t), pestana = Math.random().toString(36).slice(2) }) {
  const lee = (k) => { try { return almacen.getItem(k); } catch { return null; } };
  const pone = (k, v) => { try { almacen.setItem(k, v); return true; } catch { return false; } };
  const dev = lee(DEV) || (pone(DEV, pestana), pestana);
  let noPisar = false, activa = true, miTab = false, fallo = false, ultimaCopia = -1e15;
  // text: copia de la nube que conocemos; solo esa se sustituye sin preguntar.
  const n = { lista: false, ocupada: false, ultima: -1e15, text: null, estado: 'local' };

  const registro = (p) => ({ text: serializa(p), savedAt: ahora(), progress: progresoDe(p) });
  const abre = (crudo) => { try { const r = JSON.parse(crudo), avisos = []; const p = deserializa(r.text, avisos); return p ? { r, p, avisos } : null; } catch { return null; } };
  // Si hubo que arreglar algo, el original se conserva tal cual y queda anotado qué se tocó.
  const reparado = (crudo, avisos) => { if (avisos.length) { pone(REPARADA, crudo); anota('Partida reparada: ' + avisos.join(', ')); } };
  // Antes de sustituir una partida por otra distinta o menos avanzada (pegar un código, elegir la nube) se guarda la anterior.
  function respalda(p) {
    const crudo = lee(CLAVE), x = crudo === null ? null : abre(crudo);
    if (!x) return;
    if (progresoDe(p) >= progresoDe(x.p) && (!x.p.semilla || p.semilla === x.p.semilla)) return;
    const k = [APARTADA, APARTADA + '.2', APARTADA + '.3'];
    for (let i = 2; i > 0; i--) { const v = lee(k[i - 1]); if (v !== null) pone(k[i], v); }
    pone(k[0], crudo);
  }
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
    miTab = pone(TAB, pestana); activa = true;
    let perfil = null;
    for (const k of [CLAVE, COPIA]) {
      const crudo = lee(k);
      if (crudo === null) continue;
      const x = abre(crudo);
      if (x) { perfil = x.p; reparado(crudo, x.avisos); break; }
      if (!aparta(crudo)) noPisar = true;
      avisa('Había una partida que no se puede leer. Se ha guardado aparte.');
    }
    return rescata(perfil) || perfil || nuevoPerfil();
  }

  function guarda(p) {
    if (!activa) return false;
    // si no se pudo apuntar esta pestaña (almacén lleno), el apunte viejo no dice nada de nadie
    const duena = miTab ? lee(TAB) : null;
    if (duena && duena !== pestana) { activa = false; pasiva(); return false; }
    if (ahora() - ultimaCopia > 60000) {
      const viejo = lee(CLAVE);
      if (viejo) { if (abre(viejo)) pone(COPIA, viejo); else if (!aparta(viejo)) noPisar = true; }
      ultimaCopia = ahora();
    }
    respalda(p);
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
      const avisos = [], suyo = deserializa(r.text, avisos);
      if (!suyo) { n.estado = 'ilegible'; return null; }          // no se toca
      reparado(r.text, avisos);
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
        const avisos = [], suyo = deserializa(r.text, avisos);
        reparado(r.text, avisos);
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
    tomar() { return carga(); },
    estado: () => ({ activa, fallo, nube: n.estado }),
  };
}
