// Validación tolerante: un campo mal se arregla (o vuelve a su valor inicial) y se anota; nunca se tira la partida por él.
// Las reglas devuelven el valor válido, o undefined si no hay forma de aprovecharlo. Los campos desconocidos se conservan.
import { VERSION, nuevoPerfil } from './progreso.js';

const esObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : undefined);
const entero = (min = 0, max = Number.MAX_VALUE) => (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : undefined);
const cuenta = entero();
const texto = (v) => (typeof v === 'string' ? v : undefined);
const textoONada = (v) => (v === null ? v : texto(v));
const bool = (v) => (typeof v === 'boolean' ? v : undefined);
const objeto = (v) => (esObj(v) ? v : undefined);
const textos = (v) => (!Array.isArray(v) ? undefined : v.every((x) => typeof x === 'string') ? v : v.filter((x) => typeof x === 'string'));

// Arregla o[k]; si no se puede, pone `def` (o quita la entrada cuando no hay valor por defecto).
function campo(o, k, regla, def, ruta, avisos) {
  const v = o[k], r = v === undefined ? undefined : regla(v, ruta + k, avisos);
  if (r === undefined) {
    if (def === undefined) { if (v === undefined) return; delete o[k]; } else o[k] = def();
    avisos.push(ruta + k);
  } else if (r !== v) { o[k] = r; avisos.push(ruta + k); }
}
const mapa = (regla) => (v, ruta, avisos) => {
  if (!esObj(v)) return undefined;
  for (const k of Object.keys(v)) campo(v, k, regla, undefined, ruta + '.', avisos);
  return v;
};
// Objeto con campos conocidos; `vacio` lo crea de cero cuando ni siquiera es un objeto.
const ficha = (reglas, vacio) => (v, ruta, avisos) => {
  let o = v;
  if (!esObj(o)) { if (!vacio) return undefined; o = vacio(); avisos.push(ruta); }
  for (const [k, [regla, def]] of Object.entries(reglas)) campo(o, k, regla, def, ruta + '.', avisos);
  return o;
};
const cero = () => 0, lista = () => [], dic = () => ({}), nada = () => null;

// Una pieza, mascota, personaje o aliado que aparece en la partida se conserva siempre, aunque venga roto.
const pieza = ficha({ nivel: [entero(1, 4), () => 1], copias: [entero(1), () => 1] }, dic);
const mascota = ficha({ caricias: [cuenta, cero] }, dic);
const personaje = ficha({ nivel: [entero(1), () => 1], talentos: [textos, lista] }, dic);
const aliado = ficha({ nivel: [entero(1), () => 1], formas: [objeto, dic] }, dic);
const mision = ficha({
  estrellas: [(v) => (!Array.isArray(v) ? undefined : v.every((x) => typeof x === 'boolean') ? v : v.map(Boolean)), () => [false, false, false]],
  total: [mapa(num), dic],
}, dic);
// sinAvance y heridas faltan en las partidas de antes: sin valor por defecto aquí, cargan limpias (registroMundo los pone)
const mundo = ficha({ record: [num, cero], primero: [cuenta], sinAvance: [entero(0, 999)], heridas: [entero(0, 3)] }, dic);
const vuelta = (v) => { if (!Array.isArray(v)) return undefined; const l = v.filter((x) => esObj(x) && typeof x.icono === 'string' && typeof x.texto === 'string'); return l.length === v.length ? v : l; };
const nombrado = (m) => esObj(m) && typeof m.id === 'string' && typeof m.nombre === 'string';
const fiesta = (v) => (v === null || (esObj(v) && nombrado(v.mundo) && (v.siguiente === null || nombrado(v.siguiente))) ? v : undefined);
const sinVer = (v) => { if (!Array.isArray(v)) return undefined; const l = v.filter((x) => esObj(x) && typeof x.tipo === 'string' && typeof x.id === 'string' && typeof x.nombre === 'string'); return l.length === v.length ? v : l; };
const huevos = (v, ruta, avisos) => {
  if (!Array.isArray(v)) return undefined;
  const l = v.filter((h) => esObj(h) && typeof h.id === 'string');
  for (const h of l) campo(h, 'desde', num, cero, ruta + '.', avisos);
  return l.length === v.length ? v : l;
};
const enCurso = (v) => (v === null || (esObj(v) && ['gemas', 'prof', 'dur'].every((k) => num(v[k]) === v[k]) && esObj(v.cuenta)
  && ['estrellas', 'hallazgos'].every((k) => Array.isArray(v[k]))) ? v : undefined);
const garantia = (v) => (!Array.isArray(v) ? undefined : v.length === 5 && v.every((x) => cuenta(x) === x) ? v : [0, 1, 2, 3, 4].map((i) => cuenta(v[i]) ?? 0));

function reglas(base) {
  const de = (k) => () => base[k];
  const sub = (k, r) => [ficha(Object.fromEntries(Object.entries(r).map(([c, regla]) => [c, [regla, () => base[k][c]]]))), de(k)];
  return {
    viajes: [cuenta, cero], estelar: [num, cero], ganado: [num, cero], gemas: [num, cero], fichas: [num, cero], chatarra: [num, cero], planeta: [num, cero],
    semilla: [(v) => (Number.isInteger(v) && v >= 0 && v < 2 ** 32 ? v : undefined), cero], tiradas: [cuenta, cero],
    cartas: [mapa(entero(0, 40)), dic], huecos: [textos, lista], vistas: [textos, lista], cambioEn: [cuenta], meta: [objeto, () => base.meta], ayuda: [objeto, () => base.ayuda], minerales: [mapa(num), dic], cofres: [mapa(cuenta), dic], constelacion: [mapa(num), dic], arbol: [mapa(num), dic], fragua: [mapa(num), dic], totales: [mapa(num), dic], cola: [textos, lista],
    atajos: [mapa(bool), dic], presion: [mapa(entero(0, 5)), dic], puesto: [mapa(texto), dic], aMano: [mapa(entero(0, 4)), dic], avisoVuelta: [vuelta, lista], porCelebrar: [fiesta, () => null], sinVer: [sinVer, lista], metaConv: [cuenta, cero], piezas: [mapa(pieza), dic], mascotas: [mapa(mascota), dic],
    personajes: [mapa(personaje), de('personajes')], aliados: [mapa(aliado), dic], misiones: [mapa(mision), dic], mundos: [mapa(mundo), dic],
    equipo: [textos, lista], fijadas: [textos, lista], album: [textos, lista], logros: [textos, lista], sellos: [textos, lista], museo: [textos, lista],
    huevos: [huevos, lista], enCurso: [enCurso, nada],
    mascota: [textoONada, nada], personaje: [texto, de('personaje')], mundo: [texto, de('mundo')], atajoActivo: [bool, de('atajoActivo')],
    ajustes: [objeto, de('ajustes')],
    botin: sub('botin', { garantia, ultimoCofre: cuenta, cupo: (v) => (Number.isInteger(v) ? Math.min(6, Math.max(-3, v)) : undefined), sinNueva: cuenta, porDefecto: texto, objetivo: textoONada }),
    ruleta: sub('ruleta', { giros: cuenta, sinEspecial: cuenta, compradas: cuenta, viajes: cuenta, ganados: textos, mutacion: textoONada, mineral: num }),
    aspectos: sub('aspectos', { tenidos: textos, puestos: mapa(texto) }),
    bazar: sub('bazar', { ronda: cuenta, comprado: textos }),
  };
}

// ¿Esto es una partida nuestra? Hace falta reconocer campos propios; un texto ajeno no los tiene.
const PROPIOS = [['v', Number.isInteger], ['viajes', (x) => typeof x === 'number'], ['gemas', (x) => typeof x === 'number'], ['arbol', esObj], ['personajes', esObj], ['mundos', esObj], ['piezas', esObj]];

/** Devuelve la partida arreglada (anotando en `avisos` lo tocado) o null si no hay nada que salvar. */
export function repara(p, migraciones, avisos = []) {
  if (!esObj(p) || PROPIOS.filter(([k, f]) => f(p[k])).length < (p.v === undefined ? 3 : 2)) return null;
  if (Number.isInteger(p.v) && p.v > VERSION) return null;        // de un juego más nuevo: se aparta sin tocarla
  if (!Number.isInteger(p.v) || p.v < 1) { p.v = 1; avisos.push('v'); }
  while (p.v < VERSION) p = migraciones[p.v](p);
  const base = nuevoPerfil();
  if (p.v4 === undefined) delete base.v4;                        // sin marca: la migra tarjetas.migrar()
  for (const k of Object.keys(base)) if (p[k] === undefined) p[k] = base[k];   // campos nuevos: se completan sin aviso
  for (const k of ['botin', 'ruleta', 'aspectos', 'bazar']) if (esObj(p[k])) p[k] = { ...base[k], ...p[k] };
  for (const [k, [regla, def]] of Object.entries(reglas(nuevoPerfil()))) campo(p, k, regla, def, '', avisos);
  if (!p.personajes[p.personaje]) {
    p.personajes.mordi ||= { nivel: 1, talentos: [] };
    p.personaje = 'mordi'; avisos.push('personaje');
  }
  return p;
}
