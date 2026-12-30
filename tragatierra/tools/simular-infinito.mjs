// Simulación del universo sin fin (docs/tragatierra/09-infinito.md). Sin dependencias, con semilla.
//   node tools/simular-infinito.mjs [semilla]            informe de los cuatro jugadores + pruebas
//   node tools/simular-infinito.mjs [semilla] --calendario   novedad de cada planeta 1-200
// Importable: simula(), creaUniverso(), barajaDePlanetas().
// Es un modelo del ritmo y la economía, no juega con el motor: rendimientos y tiempos son supuestos.

export function azarDe(s) {
  let a = s >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- generador ----------
export const REGLAS = ['raices', 'cristal', 'panal', 'agua', 'fragua', 'reloj', 'luna', 'bostezo'];
export const PARES_EXCLUIDOS = [['agua', 'luna'], ['agua', 'fragua'], ['agua', 'panal'], ['fragua', 'bostezo'], ['panal', 'luna']];
export const RASGOS = [ // [id, reglas con las que no sale, peso del peligro (0,5 = neutro)]
  ['veteado', [], 0.5], ['pedregoso', ['agua'], 0.45], ['blando', [], 0.5], ['hueco', ['bostezo'], 0.55],
  ['geodico', [], 0.5], ['anidado', [], 0.55], ['movedizo', ['luna'], 0.6], ['helado', ['fragua'], 0.5],
  ['magnetico', ['reloj'], 0.5], ['estrecho', ['panal'], 0.45], ['gemelo', [], 0.5], ['fosil', [], 0.5],
];
// Peligros: 2 de un grupo de 7 (2 de cada regla del planeta + gas, derrumbe y gusano cazatúneles): 21 parejas.
const vetado = (a, b) => PARES_EXCLUIDOS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function barajaDePlanetas() { // cada carta: regla principal, secundaria y rasgo
  const l = [];
  for (const a of REGLAS) for (const b of REGLAS) {
    if (a === b || vetado(a, b)) continue;
    for (const [rasgo, no, peso] of RASGOS) if (!no.includes(a) && !no.includes(b)) l.push({ a, b, rasgo, peso });
  }
  return l;
}
function mezcla(l, azar) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

// Saca planetas sin repetir carta hasta agotar la baraja y sin repetir pareja de reglas en los 6 últimos ni rasgo en los 3 últimos.
export function creaUniverso(semilla) {
  const azar = azarDe(semilla), pool = [];
  let vuelta = 0; const recientes = [];
  return function planeta() {
    if (!pool.length) { pool.push(...mezcla(barajaDePlanetas(), azar)); vuelta++; }
    const par = (p) => [p.a, p.b].sort().join('+');
    let i = pool.findIndex((p) => !recientes.some((r) => par(r) === par(p)) && !recientes.slice(-3).some((r) => r.rasgo === p.rasgo));
    if (i < 0) i = 0;
    const p = pool.splice(i, 1)[0]; recientes.push(p); if (recientes.length > 6) recientes.shift();
    return { ...p, nueva: vuelta === 1 };
  };
}

// ---------- contenido hecho a mano: una entrega cada 5 planetas hasta el 200 ----------
export const HECHO_A_MANO = [
  'Sellos de Presión', 'conjunto Vidriero', 'regla Hielo', 'forma 3 de aliado', 'mutación Cometa',
  'mascota Satélite', 'regla Esporas', 'conjunto Relojero', 'guardianes enfurecidos', 'sala Mercader errante',
  'regla Imán', 'conjunto Apicultor', 'forma 3 de aliado', 'mutación Doble boca', 'regla Arena que fluye',
  'conjunto Buzo', 'hito Segundo aliado de reserva', 'planeta gemelo (dos corazones)', 'regla Brotes', 'conjunto Herrero',
  'forma 3 de aliado', 'mutación Ancla', 'regla Espejo', 'conjunto Selenita', 'guardianes en pareja',
  'mascota Cometilla', 'conjunto Sonámbulo', 'forma 3 de aliado', 'regla Turnos', 'conjunto Fosilero',
  'mutación Semilla', 'sala Cámara sellada', 'forma 3 de aliado', 'conjunto Cartógrafo', 'regla Paredes que respiran',
  'forma 4 de aliado', 'guardián quimera', 'conjunto Astrónomo', 'mutación Eclipse doble', 'Corazón Antiguo (final del arco)',
];
// ---------- lo que se genera solo (cada pieza es código; las combinaciones salen de ellas) ----------
const EJES = ['boca', 'energia', 'piedra', 'gemas', 'aliados', 'racha', 'vista', 'guardian'];
const COSTES_POR_EJE = [1, 2, 2, 2, 1, 2, 1, 1]; // 12 contrapartidas; 2 ventajas por eje = 16
export function reliquias() {
  const l = [];
  EJES.forEach((g, i) => { for (let v = 0; v < 2; v++) EJES.forEach((c, k) => { for (let w = 0; w < COSTES_POR_EJE[k]; w++) if (i !== k) l.push({ piezas: [`ventaja ${g}${v}`, `coste ${c}${w}`] }); }); });
  return l;
}
// producto de ejes menos n parejas incompatibles de los dos primeros
function producto(nombres, tamanos, vetos) {
  const l = [], [a, b, c = 1] = tamanos;
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (!(i < vetos && j === i % b)) for (let k = 0; k < c; k++) l.push({ piezas: [nombres[0] + i, nombres[1] + j, ...(tamanos[2] ? [nombres[2] + k] : [])] });
  return l;
}
export const guardianes = () => producto(['movimiento', 'punto débil', 'ataque'], [6, 6, 7], 6);
export const misiones = () => producto(['objetivo', 'condición'], [12, 10], 18);
export const efectos = () => producto(['disparador', 'efecto'], [8, 10], 8);
export function triples() {
  const l = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) for (let k = j + 1; k < 8; k++) {
    const [a, b, c] = [REGLAS[i], REGLAS[j], REGLAS[k]];
    if (!vetado(a, b) && !vetado(a, c) && !vetado(b, c)) l.push({ piezas: [`trío ${a}+${b}+${c}`] });
  }
  return l;
}

// ---------- economía y ritmo ----------
export const ESCALON = 1.09;        // cada estrella de la carta: +9 % de fuerza y aguante
export const NODOS = 10;            // estrellas por constelación; el muro siguiente sube ESCALON^NODOS
export const ENTRADA = 0.75;        // potencia/dureza al entrar en una constelación
const AVANCE = 4;                   // avance para despertar un corazón
const ESTRELLAS_PUERTA = 15, PLANETAS_PUERTA = 10;
const VIAJES_POR_NOVEDAD = 21;          // el ritmo de novedades va por viajes jugados, nunca por reloj
const precioNodo = (i) => 160 + 70 * i;
const PRIMER_TRIO = 120;            // los tríos de reglas entran a partir de la novedad n.º 120

export const JUGADORES = {
  torpe: { habil: 0.7, presion: 0, secreta: 0.1, viaje: 120, menu: 30 },
  normal: { habil: 1.0, presion: 3, secreta: 0.35, viaje: 150, menu: 20 },
  bueno: { habil: 1.3, presion: 7, secreta: 0.7, viaje: 165, menu: 15 },
  facil: { habil: 1.0, presion: 0, secreta: 0, viaje: 150, menu: 20 }, // siempre lo más fácil
};

// Solo para mostrar: la fuerza absoluta es 100 x ESCALON^(NODOS*k + estrellas). No se calcula ni se guarda.
export function formato(k, nodos = 0) {
  const lg = 2 + (NODOS * k + nodos) * Math.log10(ESCALON), e = Math.floor(lg);
  return e < 6 ? String(Math.round(10 ** lg)) : (10 ** (lg - e)).toFixed(2) + 'e' + e;
}

function cola(azar) { // novedades fuertes: una de cada fuente por turno, sin repetir
  const f = [mezcla(reliquias(), azar), mezcla(misiones(), azar), mezcla(efectos(), azar)], t = mezcla(triples(), azar), l = [];
  while (f.some((x) => x.length)) {
    for (const x of f) if (x.length) l.push(x.pop());
    if (l.length >= PRIMER_TRIO && t.length) l.push(t.pop());
  }
  return [...l, ...t];
}

export function simula(tipo, { semilla = 1, horas = 300, presion, puerta = ESTRELLAS_PUERTA } = {}) {
  const j = { ...JUGADORES[tipo] }; if (presion !== undefined) j.presion = presion;
  const azar = azarDe(semilla * 7919 + 17), sig = creaUniverso(semilla), novedades = cola(azar), jefes = mezcla(guardianes(), azar);
  const MECANICAS = 16 + 12 + 6 + 6 + 7 + 12 + 10 + 8 + 10;
  const total = novedades.length, piezas = new Set(), piezasTotales = new Set([...novedades, ...jefes].flatMap((x) => x.piezas)).size;
  const R = { planeta: 0, jugados: 0, constelaciones: 0, viajes: 0, compras: 0, sinCompraMin: 0, sinDecisionMin: 0, sinDebilMin: 0, maxGuardado: 0,
    agotadoNovedades: null, todasLasPiezas: null, agotadoCartas: null, rhoIni: [], rhoFin: [], viajesIni: [], viajesFin: [], muroMax: 0, nodosFin: [] };
  let t = 0, tCompra = 0, tDec = 0, tDebil = 0, gemas = 0, chatarra = 0, k = 0, proxima = 0;
  const ve = (x) => { x.piezas.forEach((p) => piezas.add(p)); tDec = t; if (!R.mecanicas && [...piezas].filter((p) => !p.startsWith('trío')).length === MECANICAS) R.mecanicas = t / 3600;
    if (piezas.size === piezasTotales && !R.todasLasPiezas) R.todasLasPiezas = t / 3600; };
  const viaje = (rho, pres) => {
    const estorbo = 1 + (0.09 * pres) / j.habil ** 4; // supuesto: los peligros de la Presión pesan más a quien menos maneja
    const u = Math.min(2.5, Math.max(0.15, (j.habil * rho / estorbo) * (0.8 + 0.4 * azar())));
    const dur = j.viaje * (0.6 + 0.4 * Math.min(1, u)) + j.menu; t += dur; R.viajes++;
    gemas += 60 * (0.6 + 0.4 * u);
    chatarra += azar() < 0.35 ? 10 + 2 * pres : 0;
    if (R.viajes % VIAJES_POR_NOVEDAD === 0) {
      if (proxima < total) { ve(novedades[proxima++]); if (proxima === total) R.agotadoNovedades = t / 3600; }
    }
    return u;
  };
  const compra = (nodos) => {
    while (nodos < NODOS && gemas >= precioNodo(nodos)) { gemas -= precioNodo(nodos); nodos++; R.compras++; tCompra = t; }
    if (nodos === NODOS && gemas >= 240) { gemas -= 240; chatarra += 20; R.compras++; tCompra = t; }
    while (chatarra >= 80) { chatarra -= 80; R.compras++; tCompra = t; }
    return nodos;
  };
  const mide = () => {
    R.sinCompraMin = Math.max(R.sinCompraMin, (t - tCompra) / 60); R.sinDecisionMin = Math.max(R.sinDecisionMin, (t - tDec) / 60);
    R.sinDebilMin = Math.max(R.sinDebilMin, (t - Math.max(tDec, tDebil)) / 60);
    R.maxGuardado = Math.max(R.maxGuardado, gemas, chatarra);
    if (!Number.isFinite(gemas + chatarra)) throw new Error('desborde');
  };
  while (t < horas * 3600) {
    let nodos = 0, estrellas = 0, despiertos = 0;
    while (estrellas < puerta && despiertos < PLANETAS_PUERTA) {
      const p = sig(); R.planeta++;
      if (p.nueva) tDebil = t; else R.agotadoCartas ??= t / 3600;
      if (R.planeta % 5 === 0 && R.planeta <= 200) tDec = t; // entrega a mano
      let avance = 0, n = 0; const rho = ENTRADA * ESCALON ** nodos;
      while (avance < AVANCE) { avance += viaje(ENTRADA * ESCALON ** nodos, j.presion); n++; nodos = compra(nodos); mide(); if (n > 100) throw new Error('muro'); }
      R.muroMax = Math.max(R.muroMax, n);
      if (despiertos === 0) { R.rhoIni.push(rho); R.viajesIni.push(n); }
      const tres = azar() < j.secreta, est = 1 + (j.presion >= 3) + (j.presion >= 7) + tres;
      estrellas += est; despiertos++; R.jugados++;
      gemas += 300 * est; nodos = compra(nodos);
      if (despiertos === PLANETAS_PUERTA || estrellas >= puerta) { R.rhoFin.push(ENTRADA * ESCALON ** nodos); R.viajesFin.push(n); }
    }
    R.planeta = 10 * (k + 1);               // los que te saltas quedan atrás, visitables y ya triviales
    let avance = 0; while (avance < 2) { avance += viaje(ENTRADA * ESCALON ** nodos / 1.3, j.presion); nodos = compra(nodos); mide(); }
    if (jefes.length) ve(jefes.pop());
    R.nodosFin.push(nodos);
    k++; R.constelaciones = k;
    chatarra += Math.floor(gemas / 10); gemas = 0; // nada se pierde y no hace falta reexpresar la cartera
  }
  R.horas = t / 3600; R.quedan = total - proxima; R.quedanJefes = jefes.length; R.piezas = piezas.size; R.piezasTotales = piezasTotales;
  R.porHora = R.planeta / R.horas;
  return R;
}

const media = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
const h = (x) => (x == null ? 'no' : x.toFixed(0) + ' h');

const novedadFija = (n) => (n % 5 === 0 && n <= 200 ? HECHO_A_MANO[n / 5 - 1] : null);

const esPrincipal = process.argv[1]?.endsWith('simular-infinito.mjs');
if (!esPrincipal) {
  // importado: solo exporta
} else if (process.argv.includes('--calendario')) {
  const sig = creaUniverso(+process.argv[2] || 1);
  for (let n = 1; n <= 200; n++) { const p = sig(); console.log(n, (n % 10 === 0 ? 'guardián generado + ' : '') + (novedadFija(n) || 'combinación estrenada'), `| ${p.a} + ${p.b}, ${p.rasgo}`); }
} else {
  const semilla = +process.argv[2] || 1;
  const cuenta = { reliquias: reliquias().length, guardianes: guardianes().length, misiones: misiones().length, efectos: efectos().length, triples: triples().length };
  console.log('DISTINTOS:', Object.entries(cuenta).map(([a, b]) => a + ' ' + b).join(', '), `; cartas de planeta ${barajaDePlanetas().length}`);
  const res = {};
  for (const tipo in JUGADORES) {
    const R = res[tipo] = simula(tipo, { semilla });
    console.log(`\n${tipo}: planeta ${R.planeta} en ${R.horas.toFixed(0)} h (${R.porHora.toFixed(1)}/h), ${R.constelaciones} constelaciones, ${R.jugados} planetas jugados, ${R.viajes} viajes`);
    console.log(`  minutos por constelación ${(60 * R.horas / R.constelaciones).toFixed(0)}; ola: potencia/dureza ${media(R.rhoIni).toFixed(2)} -> ${media(R.rhoFin).toFixed(2)}, viajes del 1.er al último planeta ${media(R.viajesIni).toFixed(1)} -> ${media(R.viajesFin).toFixed(1)}; estrellas de carta ${media(R.nodosFin).toFixed(1)}/10; peor planeta ${R.muroMax} viajes`);
    console.log(`  peor sin comprar ${R.sinCompraMin.toFixed(0)} min; peor sin decisión nueva ${R.sinDecisionMin.toFixed(0)} min (${R.sinDebilMin.toFixed(0)} contando cartas)`);
    console.log(`  se agotan: cartas ${h(R.agotadoCartas)}, 87 mecánicas vistas a las ${h(R.mecanicas)}, todas las piezas ${h(R.todasLasPiezas)} (${R.piezas}/${R.piezasTotales}), novedades ${h(R.agotadoNovedades)} (quedan ${R.quedan}), guardianes quedan ${R.quedanJefes}`);
    console.log(`  mayor número guardado ${R.maxGuardado.toFixed(0)}; fuerza mostrada al final ${formato(R.constelaciones)}`);
  }
  console.log(`\nHABILIDAD: bueno/torpe en planetas por hora = ${(res.bueno.porHora / res.torpe.porHora).toFixed(1)}x; bueno/fácil ${(res.bueno.porHora / res.facil.porHora).toFixed(1)}x`);
  console.log('\nPRESIÓN (planetas por hora en 60 h; ¿hay una opción que valga para todos?)');
  for (const tipo of ['torpe', 'normal', 'bueno']) console.log('  ' + tipo.padEnd(7), [0, 3, 7, 10].map((p) => `P${p} ${media([1, 2, 3].map((s) => simula(tipo, { semilla: s, horas: 60, presion: p }).porHora)).toFixed(1)}`).join('  '));
}
