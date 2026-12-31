// Cofres, piezas, conjuntos, chatarra. Contrato de docs/tragatierra/10-reparto-entrega-1.md. `uid` de una pieza = su id.
import { elegidoAMano } from './tarjetas.js';
import DATOS from '../datos/index.js';
import { CONJUNTOS, PIEZAS, NOMBRE_BONO, halladasDe, bonosSistemas } from '../datos/sistemas.js';
import { statsBase } from '../motor/viaje.js';
import * as C from '../datos/cofres.js';
import { ganaPieza, mundoAbierto, catalogo, puestos, entregaPremio, saldo } from './progreso.js';
import { ASPECTOS } from '../datos/aspectos.js';
import { si, no, accion, azarDe } from './comun.js';

const R = C.RAREZAS;
const MUNDOS_PIEZA = ['huerto', 'cristal', 'panal'];
const pieza = (id) => PIEZAS.find((x) => x.id === id);
const conjunto = (id) => CONJUNTOS.find((x) => x.id === id);
const nivelDe = (p, id) => p.piezas[id]?.nivel || 0;
export const mundoVisto = (p, id) => id === 'huerto' || !!p.mundos[id] || (DATOS.MUNDOS.some((m) => m.id === id) && mundoAbierto(p, DATOS, id));
const NOMBRE_MUNDO = { huerto: 'El Huerto', cristal: 'Grutas de Cristal', panal: 'El Panal' };
const donde = (c) => c.id === 'corona' ? 'Cofres con El Panal abierto; el amuleto solo lo da su guardián' : c.fuente === 'mision' ? 'Encargos de la Madriguera: viajes 3, 6, 10 y 14' : c.fuente === 'guardian' ? `Cofres de corazón (y de cristal tras vencer al guardián) · ${NOMBRE_MUNDO[c.mundo]}` : `Cualquier cofre con ${NOMBRE_MUNDO[c.mundo]} abierto`;

// ¿puede salir de un cofre de este tipo?
function sale(p, q, tipo) {
  if (!mundoVisto(p, q.mundo) || q.fuente === 'mision' || q.fuente === 'jefe') return false;
  return q.fuente !== 'guardian' || tipo === 'corazon' || (tipo === 'cristal' && !!p.mundos[q.mundo]?.guardian);
}
const fondoEntero = (p, tipo) => R.map((r) => PIEZAS.filter((q) => q.rareza === r && sale(p, q, tipo)));
// Sin cupo de colección (y sin sequía), el cofre solo trae repetidas: así las probabilidades anunciadas siguen siendo las reales.
// Ritmo más pausado donde las piezas se acabarían antes que el camino: en las Grutas y en El Panal.
function pausado(p) {
  if (p.mundos.panal?.viajes) return p.mundos.panal.corazon ? null : C.PANAL;
  const g = p.mundos.cristal;
  return g?.viajes && !g.corazon ? C.GRUTAS : null;
}
export const ritmo = (p) => pausado(p)?.ritmo ?? C.RITMO;
export const hayCupo = (p) => p.botin.cupo >= ritmo(p) || p.botin.sinNueva >= (pausado(p)?.sequia ?? C.SEQUIA[0]);
function fondo(p, tipo) {
  const todo = fondoEntero(p, tipo);
  if (hayCupo(p)) return todo;
  const mias = todo.map((l) => l.filter((q) => p.piezas[q.id]));
  return mias.some((l) => l.length) ? mias : todo;
}
// rareza pedida -> rareza posible: la inferior más cercana y, si no hay, la superior
function posible(f, i) {
  for (let j = i; j >= 0; j--) if (f[j].length) return j;
  for (let j = i + 1; j < 5; j++) if (f[j].length) return j;
  return -1;
}

export function probabilidades(p, cofre) {
  if (typeof p === 'string') { cofre = p; p = null; }          // probabilidades('madera') = solo la tabla base
  const d = C.COFRES[cofre];
  if (!d) return null;
  const real = [0, 0, 0, 0, 0];
  const f = p ? fondo(p, cofre) : R.map(() => [1]);
  d.prob.forEach((v, i) => { const j = posible(f, i); if (v && j >= 0) real[j] += v; });
  const enObjeto = (a) => Object.fromEntries(R.map((r, i) => [r, a[i]]));
  return { cofre, nombre: d.nombre, piezas: d.piezas, chatarra: d.chatarra, base: enObjeto(d.prob), real: enObjeto(real), preferencia: C.PREFERENCIA.map((x) => Math.round(x * 100)) };
}

const faltan = (p, l) => l.filter((q) => !p.piezas[q.id]);
// Piezas que faltan y pueden salir hoy de algún cofre.
const alAlcance = (p) => faltan(p, PIEZAS.filter((q) => sale(p, q, 'corazon')));
const enRectaFinal = (p, n = C.FINAL.faltan) => { const l = alAlcance(p).length; return l > 0 && l <= n; };
const sequiaDe = (p, bajo) => pausado(p)?.sequia ?? (enRectaFinal(p) ? Math.min(C.FINAL.sequia, C.SEQUIA[bajo]) : C.SEQUIA[bajo]);
// La pieza buscada: la que hayas fijado o, si no, la que más cerca está de cerrar un conjunto (y la más común).
function buscada(p) {
  const l = alAlcance(p);
  return l.find((q) => q.id === p.botin.objetivo) || l.sort((a, b) => halladasDe(p, b.conjunto) - halladasDe(p, a.conjunto) || R.indexOf(a.rareza) - R.indexOf(b.rareza))[0] || null;
}
function rarezaQueFalta(p) { for (let i = 0; i < 5; i++) if (PIEZAS.some((q) => q.rareza === R[i] && q.fuente !== 'mision' && q.fuente !== 'jefe' && mundoVisto(p, q.mundo) && !p.piezas[q.id])) return i; return -1; }

export function garantias(p) {
  const l = R.map((r, i) => ({ rareza: r, cada: C.GARANTIA[i], faltan: Math.max(1, C.GARANTIA[i] - p.botin.garantia[i]), posible: PIEZAS.some((q) => q.rareza === r && mundoVisto(p, q.mundo)) })).slice(1);
  const i = rarezaQueFalta(p);
  return { rarezas: l, sequia: i < 0 ? null : { cada: sequiaDe(p, i), faltan: Math.max(0, sequiaDe(p, i) - p.botin.sinNueva) }, objetivo: objetivo(p), rectaFinal: enRectaFinal(p) };
}

// Para enseñar en el cofre y en el álbum: qué se busca ahora. `seguroEn`: viajes hasta que un cofre la trae seguro (solo en la recta final).
export function objetivo(p) {
  const q = buscada(p);
  if (!q) return null;
  return { id: q.id, nombre: q.nombre, conjunto: q.conjunto, hueco: q.hueco, rareza: q.rareza, fijada: q.id === p.botin.objetivo,
    seguroEn: enRectaFinal(p) ? Math.max(0, sequiaDe(p, Math.max(0, rarezaQueFalta(p))) - p.botin.sinNueva) : null };
}
export const fijarObjetivo = accion((p, id) => {
  if (id !== null && !alAlcance(p).some((q) => q.id === id)) return no('Esa pieza no puede salir ahora de un cofre');
  p.botin.objetivo = p.botin.objetivo === id ? null : id;
  return si({ id: p.botin.objetivo });
});

// Sortea una pieza del cofre. Devuelve null si no hay ninguna posible.
function sortea(p, tipo, azar) {
  const d = C.COFRES[tipo], g = p.botin.garantia, entero = fondoEntero(p, tipo);
  let f = fondo(p, tipo);
  let x = azar() * 100, i = 0;
  while (i < 4 && x >= d.prob[i]) x -= d.prob[i++];
  let forzada = false;
  const pedida = i;
  i = Math.max(0, posible(f, i));
  for (let j = 4; j > i; j--) if (C.GARANTIA[j] && g[j] + 1 >= C.GARANTIA[j] && entero[j].length && d.prob[j] > 0) { i = j; forzada = true; if (!f[j].length) f = entero; break; }
  i = posible(f, forzada ? i : pedida);
  if (i < 0) return null;
  // rareza sin huecos: a veces sube a la siguiente con huecos
  if (!faltan(p, f[i]).length && azar() < C.SUBE_SI_COMPLETA) for (let j = i + 1; j < 5; j++) if (d.prob[j] > 0 && faltan(p, f[j]).length) { i = j; break; }
  const elige = (l) => l[azar.ent(l.length)];
  let q = null;
  const bajo = rarezaQueFalta(p);
  const final = enRectaFinal(p);
  if (bajo >= 0 && p.botin.sinNueva >= sequiaDe(p, bajo)) {    // contra la sequía: la próxima es nueva
    const b = final && buscada(p);                              // y en la recta final, la buscada
    if (b && sale(p, b, tipo)) { q = b; i = R.indexOf(b.rareza); forzada = true; }
    for (let j = i; j < 5 && !q; j++) if (faltan(p, f[j]).length) { q = elige(faltan(p, f[j])); i = j; forzada = true; }
    for (let j = i - 1; j >= 0 && !q; j--) if (faltan(p, f[j]).length) { q = elige(faltan(p, f[j])); i = j; forzada = true; }
  }
  if (!q) {
    const fa = faltan(p, f[i]), pref = final ? C.FINAL.preferencia : C.PREFERENCIA[fa.length * 2 > f[i].length ? 0 : 1];
    const nuevo = [...MUNDOS_PIEZA].reverse().find((m) => f[i].some((x) => x.mundo === m));
    const l = azar() < C.MUNDO_NUEVO ? f[i].filter((x) => x.mundo === nuevo) : f[i];
    const lf = faltan(p, l);
    q = fa.length && azar() < pref ? elige(lf.length ? lf : fa) : elige(l);
  }
  for (let j = 1; j < 5; j++) g[j] = j <= i ? 0 : Math.min(C.GARANTIA[j], g[j] + 1);
  return { q, garantia: forzada };
}

function chatarraDe(q) { return C.RECICLAR[R.indexOf(q.rareza)]; }
// chatarra que da reciclar una repetida (x3 si esa rareza ya está completa)
const valorRepetida = (p, q) => chatarraDe(q) * (PIEZAS.every((x) => x.rareza !== q.rareza || p.piezas[x.id]) ? C.RAREZA_CERRADA : 1);
const copiasPara = (p, id) => (nivelDe(p, id) >= C.NIVEL_PIEZA ? 0 : C.COPIAS[nivelDe(p, id) - 1]);
const fundible = (p, id) => { const n = copiasPara(p, id); return n > 0 && p.piezas[id].copias > n; };
function funde(p, id) { const c = p.piezas[id]; c.copias -= C.COPIAS[c.nivel - 1]; c.nivel++; }
function recicla(p, id) { const c = p.piezas[id], n = valorRepetida(p, pieza(id)); c.copias--; p.chatarra += n; return n; }

const templada = (p, id) => nivelDe(p, id) >= C.NIVEL_PIEZA;
const todoTemplado = (p) => PIEZAS.every((q) => templada(p, q.id));
// Lo que da la repetida de una pieza ya templada: nunca algo que sobre.
function premioTemplada(p, rareza, azar) {
  const i = R.indexOf(rareza), x = azar();
  const ropa = ASPECTOS.filter((a) => a.coste && !p.aspectos.tenidos.includes(a.id));
  if (ropa.length && x < C.PARTE_ASPECTO_TEMPLADA) { const a = ropa[azar.ent(ropa.length)]; entregaPremio(p, DATOS, { aspecto: a.id }); return { tipo: 'aspecto', id: a.id, nombre: a.nombre }; }
  if (x > 1 - C.PARTE_MINERAL_TEMPLADA) { p.ruleta.mineral += C.MINERAL_TEMPLADA[i]; return { tipo: 'mineral', cantidad: C.MINERAL_TEMPLADA[i], elegir: true }; }
  p.estelar += C.ESTELAR[i];
  return { tipo: 'estelar', cantidad: C.ESTELAR[i] };
}

function abre(p, tipo) {
  const d = C.COFRES[tipo];
  p.cofres[tipo]--; if (!p.cofres[tipo]) delete p.cofres[tipo];
  const primero = !p.totales.abiertos;
  p.totales.abiertos = (p.totales.abiertos || 0) + 1;
  const estelar = todoTemplado(p) ? d.chatarra : 0;       // con todo templado, la chatarra no sirve: es polvo estelar
  p.estelar += estelar; p.chatarra += d.chatarra - estelar;
  const azar = azarDe(p), piezas = [];
  for (let n = 0; n < d.piezas; n++) {
    let s;
    if (primero && !n && !p.piezas[C.PRIMERA]) { s = { q: pieza(C.PRIMERA), garantia: true }; for (let j = 1; j < 5; j++) p.botin.garantia[j]++; }
    else s = sortea(p, tipo, azar);
    if (!s) break;
    const { q } = s, antes = halladasDe(p, q.conjunto), nueva = ganaPieza(p, q.id);
    const o = { id: q.id, uid: q.id, nombre: q.nombre, conjunto: q.conjunto, hueco: q.hueco, rareza: q.rareza, nueva, repetida: !nueva, porGarantia: s.garantia, accion: null, chatarra: 0, completa: null };
    if (nueva) { if (antes === 3) o.completa = q.conjunto; }
    else if (templada(p, q.id)) {
      p.piezas[q.id].copias--; o.premio = premioTemplada(p, q.rareza, azar); o.accion = o.premio.tipo;
    } else {
      const modo = p.botin.porDefecto;
      if (modo === 'fundir' && fundible(p, q.id)) { funde(p, q.id); o.accion = 'fundida'; }
      else if (!p.piezas[q.id].marcada && (modo === 'chatarra' || (modo === 'fundir' && !copiasPara(p, q.id)))) { o.chatarra = recicla(p, q.id); o.accion = 'chatarra'; }
    }
    if (!nueva && !o.accion) o.progreso = { tienes: p.piezas[q.id].copias - 1, piden: copiasPara(p, q.id) };   // «1 de 2 para templar»
    o.puedeFundir = !nueva && !o.accion && fundible(p, q.id);
    o.valeChatarra = valorRepetida(p, q); o.nivel = nivelDe(p, q.id); o.copiasParaSubir = copiasPara(p, q.id);
    piezas.push(o);
  }
  return { tipo, chatarra: d.chatarra - estelar, estelar, piezas };
}

export function cofresPendientes(p) {
  const por = C.TIPOS_COFRE.filter((t) => p.cofres[t] > 0).map((t) => ({ tipo: t, nombre: C.COFRES[t].nombre, n: p.cofres[t] }));
  return Object.assign(por, { total: por.reduce((s, x) => s + x.n, 0) });
}
const siguiente = (p) => C.TIPOS_COFRE.find((t) => p.cofres[t] > 0);
export const abrirCofre = accion((p, tipo) => {
  const t = tipo || siguiente(p);
  if (!t || !(p.cofres[t] > 0)) return no('No quedan cofres: excava para encontrar más');
  const r = abre(p, t);
  return si({ ...r, quedan: cofresPendientes(p).total });
});
export const abrirTodos = accion((p) => {
  const cofres = [];
  for (let t = siguiente(p); t && cofres.length < 200; t = siguiente(p)) cofres.push(abre(p, t));
  return cofres.length ? si({ cofres, piezas: cofres.flatMap((c) => c.piezas), chatarra: cofres.reduce((s, c) => s + c.chatarra, 0), quedan: cofresPendientes(p).total }) : no('No quedan cofres por abrir');
});

// Lo que hace cada pieza en cifras, sacado de sus propios cambios: [etiqueta, tipo, ¿más es mejor?]
const CIFRAS = { energia: ['Energía', '%'], vel: ['Velocidad', '%'], rad: ['Boca', '%'], fuerza: ['Mordisco', '%'], dura: ['Tierra dura', '%'], roca: ['Roca', '%'],
  combo: ['Racha', '%'], giro: ['Giro', '%'], luz: ['Energía de las luces', '%'], carga: ['Carga de habilidad', '%'], aliadoFuerza: ['Fuerza de aliados', '%'], aliadoAlcance: ['Alcance de aliados', '%'],
  golpe: ['Daño de golpes', '%', false], golpeRoca: ['Daño de rocas', '%', false], mutaMeta: ['Barra de mutación', '%', false], iman: ['Imán', ' m'], opciones: ['Opciones de mutación', ''] };
export function cifras(q, nivel = 1) {
  const da = [], quita = [];
  if (!q.mods) return { da, quita };
  const antes = statsBase(), st = { ...antes };
  q.mods(st, nivel);
  for (const [k, [nombre, u, masEsMejor = true]] of Object.entries(CIFRAS)) {
    const d = u === '%' ? 100 * (st[k] / antes[k] - 1) : st[k] - antes[k];
    if (Math.abs(d) < 0.05) continue;
    const n = String(Math.round(Math.abs(d) * 10) / 10).replace('.', ',') + (u === '%' ? ' %' : u);
    if (d > 0 === masEsMejor) da.push(`${nombre} ${d > 0 ? '+' : '−'}${n}`); else quita.push(`${nombre}: ${n} peor`);   // lo malo, con palabras
  }
  return { da, quita };
}
const conCifras = (t, l) => (l.length ? `${t} (${l.join(', ')})` : t);
export function piezas(p) {
  return PIEZAS.map((q) => {
    const c = p.piezas[q.id], n = cifras(q, c?.nivel || 1);
    return { id: q.id, uid: q.id, conjunto: q.conjunto, hueco: q.hueco, rareza: q.rareza, nombre: q.nombre, desc: conCifras(q.desc, n.da), contra: conCifras(q.contra, n.quita),
      hallada: !!c, copias: c?.copias || 0, repetidas: c ? c.copias - 1 : 0, nivel: c?.nivel || 0, marcada: !!c?.marcada, puesta: p.puesto[q.hueco] === q.id,
      valeChatarra: valorRepetida(p, q), copiasParaSubir: c ? copiasPara(p, q.id) : 0, puedeFundir: !!c && fundible(p, q.id), donde: donde(conjunto(q.conjunto)), disponible: mundoVisto(p, q.mundo) };
  });
}
const pct = (v) => String(Math.round(v * 1000) / 10).replace('.', ',') + ' %';
export const textoBono = (tipo, v) => `${NOMBRE_BONO[tipo] || tipo} ${tipo === 'arranque' ? '+' + String(v).replace('.', ',') + ' s' : '+' + pct(v)}`;
export function conjuntos(p) {
  return CONJUNTOS.map((c) => {
    const tengo = halladasDe(p, c.id), puestas = Object.values(p.puesto).filter((id) => id.startsWith(c.id + '-')).length;
    const parte = [0, 0, 0.25, 0.5, 1][tengo];
    return { id: c.id, nombre: c.nombre, rareza: c.rareza, tengo, de: 4, bono: textoBono(c.bono.tipo, c.bono.valor), bonoActual: parte ? textoBono(c.bono.tipo, c.bono.valor * parte) : '',
      completo: tengo === 4, puestas, activo: puestas >= 4 ? 4 : puestas >= 2 ? 2 : 0, efecto2: c.dos.desc, efecto4: c.cuatro.desc, donde: donde(c), disponible: mundoVisto(p, c.mundo),
      piezas: ['dientes', 'coraza', 'linterna', 'amuleto'].map((h) => c.id + '-' + h), color: c.color, material: c.material, motivo: c.motivo };
  });
}
export const bonosPermanentes = (p) => Object.entries(bonosSistemas(p)).map(([tipo, valor]) => ({ tipo, valor, texto: textoBono(tipo, valor) }));

export const equipar = accion((p, id) => {
  const q = pieza(id);
  if (!q || !p.piezas[id]) return no('Aún no tienes esa pieza');
  p.puesto[q.hueco] = id; elegidoAMano(p, q.hueco);
  return si({ hueco: q.hueco, id });
});
export const quitar = accion((p, hueco) => {
  if (!p.puesto[hueco]) return no('Ese hueco ya está vacío');
  delete p.aMano?.[hueco];                       // quitada: ese hueco ya no tiene nada elegido
  delete p.puesto[hueco];
  return si({ hueco });
});
function sobra(p, id) {
  const c = p.piezas[id];
  if (!c) return 'Aún no tienes esa pieza';
  if (c.copias < 2) return 'Es tu única copia: se guarda siempre';
  return '';
}
export const fundir = accion((p, uid) => {
  const m = sobra(p, uid);
  if (m) return no(m);
  if (nivelDe(p, uid) >= C.NIVEL_PIEZA) return no('Ya está templada: recicla la repetida');
  if (!fundible(p, uid)) return no(`Templar pide ${copiasPara(p, uid)} repetidas`);
  funde(p, uid);
  return si({ id: uid, nivel: nivelDe(p, uid) });
});
export const reciclar = accion((p, uid) => {
  const m = sobra(p, uid) || (p.piezas[uid].marcada ? 'Está marcada: quita la marca para reciclar' : '');
  if (m) return no(m);
  return si({ id: uid, chatarra: recicla(p, uid) });
});
export const reciclarRepetidas = accion((p) => {
  let total = 0, n = 0;
  for (const id in p.piezas) if (pieza(id) && !p.piezas[id].marcada) while (p.piezas[id].copias > 1) { total += recicla(p, id); n++; }
  return n ? si({ chatarra: total, piezas: n }) : no('No hay repetidas sin marcar');
});
export const marcar = accion((p, uid) => {
  const c = p.piezas[uid];
  if (!c) return no('Aún no tienes esa pieza');
  if (c.marcada) delete c.marcada; else c.marcada = true;
  return si({ id: uid, marcada: !!c.marcada });
});
export const porDefecto = accion((p, modo) => {
  if (!['preguntar', 'fundir', 'chatarra'].includes(modo)) return no('Opción desconocida');
  p.botin.porDefecto = modo;
  return si({ modo });
});

export function costeFabricar(p, id) {
  const q = pieza(id);
  if (!q) return { chatarra: 0, puede: false, motivo: 'No existe' };
  const i = R.indexOf(q.rareza), cuarta = halladasDe(p, q.conjunto) === 3 && !p.piezas[id];
  const ultimas = !p.piezas[id] && enRectaFinal(p, C.FINAL.fabricar) && sale(p, q, 'corazon');
  const chatarra = Math.round(C.FABRICAR[i] * (1 - (ultimas ? C.FINAL.descuento : 0)));
  const tengo = halladasDe(p, q.conjunto);
  const regla = tengo < C.PIEZAS_PARA_FABRICAR ? 'Antes: halla 2 de este conjunto' : tengo > C.PIEZAS_PARA_FABRICAR ? 'La última sale de un cofre o de su encargo' : '';
  const cerrada = !mundoVisto(p, q.mundo) ? `Antes: abre ${NOMBRE_MUNDO[q.mundo]}` : (q.fuente === 'guardian' || q.fuente === 'jefe') && !p.mundos[q.mundo]?.guardian ? 'Antes: vence al guardián de ' + NOMBRE_MUNDO[q.mundo] : q.fuente === 'mision' && p.viajes < 60 ? 'Llega con los encargos (se puede fabricar desde el viaje 60)' : regla;
  const motivo = p.piezas[id] ? 'Ya la tienes' : cerrada || (p.chatarra < chatarra ? `Faltan ${chatarra - p.chatarra} de chatarra` : '');
  return { chatarra, cuarta, ultimas, puede: !motivo, motivo };
}
export const fabricar = accion((p, id) => {
  const c = costeFabricar(p, id);
  if (!c.puede) return no(c.motivo);
  p.chatarra -= c.chatarra;
  const q = pieza(id), completa = halladasDe(p, q.conjunto) === 3;
  ganaPieza(p, id);
  return si({ id, chatarra: c.chatarra, completa: completa ? q.conjunto : null });
});
export function costeSubir(p, id) {
  const q = pieza(id), n = nivelDe(p, id);
  if (!q || !n) return { chatarra: 0, puede: false, motivo: 'Aún no tienes esa pieza', nivel: 0 };
  if (n >= C.NIVEL_PIEZA) return { chatarra: 0, puede: false, motivo: 'Al máximo', nivel: n };
  const chatarra = C.SUBIR[R.indexOf(q.rareza)][n - 1];
  return { chatarra, nivel: n + 1, templar: n + 1 === C.NIVEL_PIEZA, puede: p.chatarra >= chatarra, motivo: p.chatarra >= chatarra ? '' : `Faltan ${chatarra - p.chatarra} de chatarra` };
}
export const subir = accion((p, id) => {
  const c = costeSubir(p, id);
  if (!c.puede) return no(c.motivo);
  p.chatarra -= c.chatarra; p.piezas[id].nivel++;
  return si({ id, nivel: p.piezas[id].nivel, chatarra: c.chatarra });
});

// ---------- «lo mejor primero» ----------
const ORDEN_RAREZA = (id) => R.indexOf(pieza(id).rareza);
// La mejor pieza tuya para un hueco, contando con lo que llevas en los demás: {id, porque (≤5 palabras), puesta} o null.
export function mejorPara(p, hueco) {
  const otras = Object.entries(p.puesto).filter(([h]) => h !== hueco).map(([, id]) => id);
  const juntas = (id) => 1 + otras.filter((o) => pieza(o)?.conjunto === pieza(id).conjunto).length;
  const salto = (n) => (n === 4 ? 2 : n === 2 ? 1 : 0);
  const nota = (id) => salto(juntas(id)) * 1000 + juntas(id) * 100 + ORDEN_RAREZA(id) * 10 + nivelDe(p, id) + (p.puesto[hueco] === id ? 0.5 : 0);
  const mias = PIEZAS.filter((q) => q.hueco === hueco && p.piezas[q.id]).map((q) => q.id).sort((a, b) => nota(b) - nota(a));
  const id = mias[0];
  if (!id) return null;
  const n = juntas(id);
  const porque = n === 4 ? 'Completa tu conjunto puesto' : n === 2 ? 'Activa el efecto doble' : mias.length === 1 ? 'La única que tienes'
    : ORDEN_RAREZA(id) > ORDEN_RAREZA(mias[1]) ? 'Tu pieza más rara' : nivelDe(p, id) > nivelDe(p, mias[1]) ? 'Tu pieza más templada' : n > 1 ? 'Acompaña a tu conjunto' : 'Buena para este hueco';
  return { id, nombre: pieza(id).nombre, porque, puesta: p.puesto[hueco] === id };
}

// Lo único que más conviene hacer ahora en las tiendas: {puesto, accion, id, texto} o null.
export function recomendado(p) {
  const abierto = new Set(puestos(p).filter((s) => s.abierto).map((s) => s.id));
  const r = (puesto, accion, id, texto) => ({ puesto, accion, id, texto });
  if (abierto.has('armeria')) {
    const t = siguiente(p);
    if (t) return r('armeria', 'abrir', t, 'Abre tu cofre');
    for (const h of ['dientes', 'coraza', 'linterna', 'amuleto']) if (!p.puesto[h]) { const m = mejorPara(p, h); if (m) return r('armeria', 'equipar', m.id, 'Ponte esta pieza'); }
    for (const h in p.puesto) { const m = mejorPara(p, h); if (m && !m.puesta && m.porque !== 'Buena para este hueco') return r('armeria', 'equipar', m.id, m.porque); }
    const f = Object.keys(p.piezas).find((id) => pieza(id) && fundible(p, id));
    if (f) return r('armeria', 'fundir', f, 'Funde tu repetida');
  }
  if (abierto.has('ruleta') && p.fichas > 0) return r('ruleta', 'girar', null, 'Gira la ruleta');
  if (abierto.has('armeria')) {
    const q = PIEZAS.find((x) => !p.piezas[x.id] && costeFabricar(p, x.id).puede);
    if (q) return r('armeria', 'fabricar', q.id, 'Fabrica una pieza');
    const s = Object.values(p.puesto).find((id) => costeSubir(p, id).puede);
    if (s) return r('armeria', 'subir', s, 'Mejora una pieza puesta');
  }
  const precio = (a) => Object.entries(a.coste).reduce((n, [k, v]) => n + v / Math.max(1, saldo(p, k)), 0);
  const a = catalogo(p, DATOS).filter((x) => x.estado === 'comprable').sort((x, y) => precio(x) - precio(y))[0];
  return a ? r(a.tipo === 'aliado' ? 'nidal' : 'taller', 'comprar', a.id, 'Compra esta mejora') : null;
}
