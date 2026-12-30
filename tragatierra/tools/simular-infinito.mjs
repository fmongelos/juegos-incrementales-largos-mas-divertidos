// Simulación del universo sin fin (docs/tragatierra/09-infinito.md). Sin dependencias, con semilla.
//   node tools/simular-infinito.mjs [semilla]            informe de los tres jugadores + pruebas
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
const veta = (a, b) => PARES_EXCLUIDOS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function barajaDePlanetas() { // cada carta: regla principal, secundaria y rasgo
  const l = [];
  for (const a of REGLAS) for (const b of REGLAS) {
    if (a === b || veta(a, b)) continue;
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
const novedadFija = (n) => (n % 5 === 0 && n <= 200 ? HECHO_A_MANO[n / 5 - 1] : n > 200 && n % 5 === 0 ? 'conjunto generado' : null);

// ---------- economía ----------
export const G = 1.04;               // dureza, daño y valor crecen un 4 % por planeta
const PRECIO_MOTOR = 220;            // Colmillo / Coraza, en unidades locales
const UNIDADES = 5;                  // avance necesario para dormir... despertar un corazón
export const ACOTADAS = { boca: [0.20, 20], panza: [0.15, 20], iman: [0.15, 25], manada: [0.15, 30], suerte: [0.30, 30] };
export const efectoAcotado = (rama, L) => { const [tope, k] = ACOTADAS[rama]; return (tope * L) / (L + k); };
const precioGemaAcotada = (L) => 90 + 3 * L;
const precioMineral = (L) => Math.ceil(6 + 0.8 * L);
const PIEZAS_CONJUNTO = 4;

export const JUGADORES = {
  torpe: { habil: 0.7, viaje: 120, menu: 30 },
  normal: { habil: 1.0, viaje: 150, menu: 20 },
  bueno: { habil: 1.3, viaje: 165, menu: 15 },
};

// Cifra para mostrar: la cartera se guarda en unidades del planeta actual; solo aquí aparece el exponente.
export function formato(local, n) {
  if (local <= 0) return '0';
  const lg = Math.log10(local) + n * Math.log10(G), e = Math.floor(lg);
  return e < 6 ? String(Math.round(10 ** lg)) : (10 ** (lg - e)).toFixed(2) + 'e' + e;
}

export function simula(tipo, { semilla = 1, estrategia = 'equilibrada', maxPlanetas = 1000, maxHoras = 500 } = {}) {
  const j = JUGADORES[tipo], azar = azarDe(semilla * 7919 + 17), sig = creaUniverso(semilla);
  const s = { n: 1, gemas: 0, Lc: 0, La: 0, ac: { boca: 0, panza: 0, iman: 0, manada: 0, suerte: 0 }, min: Object.fromEntries(REGLAS.map((r) => [r, 0])),
    chatarra: 0, piezas: 0, conjuntos: 0, pend: 0, giros: 0 };
  const R = { tipo, planetas: 0, horas: 0, viajes: 0, compras: 0, sinCompra: 0, sinCompraMin: 0, sinNovedad: 0, sinNovedadMin: 0, sinHitosMin: 0, sinMano: 0,
    minPlaneta: [], rho: [], maxGuardado: 0, primeraRepetida: null, gasto: { colmillo: 0, coraza: 0, acotadas: 0 }, hitos: [] };
  let tPl = 0, tSin = 0, tNov = 0, vSin = 0, tMano = 0, t = 0;
  while (R.planetas < maxPlanetas && t < maxHoras * 3600) {
    const p = sig(), n = s.n, w = p.peso;
    if (!p.nueva && !R.primeraRepetida) R.primeraRepetida = n;
    const inicioPlaneta = t;
    if (p.nueva || novedadFija(n)) { tNov = t; tPl = t; }
    if (novedadFija(n) && n <= 200) tMano = t;
    let avance = 0, intentos = 0;
    while (avance < UNIDADES) {
      // --- un viaje ---
      const rc = G ** (s.Lc - n), ra = G ** (s.La - n);
      const base = 1 / (w > 0 ? (1 - w) / rc + w / ra : 1);
      const bonus = (1 + efectoAcotado('boca', s.ac.boca)) * (1 + efectoAcotado('panza', s.ac.panza)) * (1 + efectoAcotado('manada', s.ac.manada)) * (1 + 0.15 * s.conjuntos / (s.conjuntos + 15));
      const u = Math.min(2.5, Math.max(0.15, j.habil * base * bonus * (0.8 + 0.4 * azar())));
      avance += u; intentos++; R.viajes++;
      const dur = j.viaje * (0.6 + 0.4 * Math.min(1, u)) + j.menu; t += dur;
      s.gemas += 100 * (0.6 + 0.4 * u) * (1 + efectoAcotado('iman', s.ac.iman));
      s.min[p.a] += 2 + (azar() < 0.5); s.min[p.b] += 1;
      let compras = 0;
      // cofres: piezas; las repetidas van a chatarra; la chatarra fabrica la que falta
      if (azar() < 0.35 * (1 + efectoAcotado('suerte', s.ac.suerte))) {
        const disponibles = PIEZAS_CONJUNTO * (6 + Math.floor(Math.min(n, 200) / 8)) + (n > 200 ? PIEZAS_CONJUNTO * Math.floor((n - 200) / 5) : 0);
        if (azar() < (disponibles - s.piezas) / disponibles) { s.piezas++; tNov = t; tPl = t; } else s.chatarra += 10;
        while (s.chatarra >= 80 && s.piezas < disponibles) { s.chatarra -= 80; s.piezas++; compras++; }
        if (s.chatarra >= 80) { s.chatarra -= 80; s.giros++; compras++; } // con todo completo: ficha de ruleta
        s.conjuntos = Math.floor(s.piezas / PIEZAS_CONJUNTO);
      }
      // compras con gemas y minerales
      for (let k = 0; k < 40; k++) {
        const o = [];
        const pc = PRECIO_MOTOR * G ** (s.Lc - n), pa = PRECIO_MOTOR * G ** (s.La - n);
        if (estrategia !== 'solo-coraza' && estrategia !== 'solo-acotadas') o.push({ k: 'colmillo', g: pc, orden: estrategia === 'colmillo-2a1' ? pc / 2 : pc });
        if (estrategia !== 'solo-colmillo' && estrategia !== 'solo-acotadas') o.push({ k: 'coraza', g: pa, orden: estrategia === 'coraza-2a1' ? pa / 2 : pa });
        if (estrategia !== 'sin-acotadas') for (const [i, rama] of Object.keys(ACOTADAS).entries()) {
          const L = s.ac[rama], m = [REGLAS[i], REGLAS[(i + 3) % 8], REGLAS[(i + 5) % 8]].sort((x, y) => s.min[y] - s.min[x])[0];
          if (s.min[m] >= precioMineral(L)) o.push({ k: rama, g: precioGemaAcotada(L), m, orden: precioGemaAcotada(L) * (estrategia === 'acotadas-primero' ? 0.01 : 1) });
        }
        o.sort((x, y) => x.orden - y.orden);
        const c = o[0];
        if (!c || c.g > s.gemas) break;
        s.gemas -= c.g; compras++;
        if (c.k === 'colmillo') { s.Lc++; R.gasto.colmillo += c.g; }
        else if (c.k === 'coraza') { s.La++; R.gasto.coraza += c.g; }
        else { s.min[c.m] -= precioMineral(s.ac[c.k]); s.ac[c.k]++; R.gasto.acotadas += c.g; if (s.ac[c.k] % 5 === 0 && s.ac[c.k] <= 100) { tNov = t; R.hitos.push(n); } }
      }
      R.compras += compras;
      if (compras) { tSin = t; vSin = R.viajes; }
      R.sinCompra = Math.max(R.sinCompra, R.viajes - vSin); R.sinCompraMin = Math.max(R.sinCompraMin, (t - tSin) / 60);
      R.sinNovedadMin = Math.max(R.sinNovedadMin, (t - tNov) / 60);
      R.sinHitosMin = Math.max(R.sinHitosMin, (t - tPl) / 60);   // sin contar las figuras de la Constelación
      if (n <= 200) R.sinMano = Math.max(R.sinMano, (t - tMano) / 60);
      for (const v of [s.gemas, s.chatarra, ...Object.values(s.min)]) { if (!Number.isFinite(v)) throw new Error('desborde'); R.maxGuardado = Math.max(R.maxGuardado, v); }
      if (intentos > 200) { R.atasco = n; return R; }
    }
    R.minPlaneta.push((t - inicioPlaneta) / 60); R.rho.push(1 / ((1 - w) * G ** (n - s.Lc) + w * G ** (n - s.La)));
    R.planetas++; s.n++; s.gemas /= G;        // cambio de planeta: la cartera se reexpresa en unidades nuevas
    R.horas = t / 3600;
  }
  R.estado = s; R.total = formato(PRECIO_MOTOR * R.planetas, R.planetas);
  return R;
}

const media = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
const cuantil = (l, q) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * q)];

const semilla = +process.argv[2] || 1;
const esPrincipal = process.argv[1]?.endsWith('simular-infinito.mjs');
if (!esPrincipal) {
  // importado: solo exporta
} else if (process.argv.includes('--calendario')) {
  const sig = creaUniverso(semilla);
  for (let n = 1; n <= 200; n++) { const p = sig(); console.log(n, novedadFija(n) || 'combinación estrenada', `| ${p.a} + ${p.b}, ${p.rasgo}`); }
} else {
  const pares = new Set(barajaDePlanetas().map((c) => c.a + '+' + c.b));
  const cartas = barajaDePlanetas().length;
  console.log(`GENERADOR: parejas sin orden ${28 - PARES_EXCLUIDOS.length} de 28; ordenadas ${pares.size}; cartas (pareja ordenada x rasgo compatible) ${cartas}`);
  console.log(`  con peligros (2 de 7 = 21) y guardián (2 cuerpos x 3 conductas = 6): ${cartas * 21 * 6}`);
  for (const tipo in JUGADORES) {
    const R = simula(tipo, { semilla });
    const tramo = (a, b) => R.minPlaneta.slice(a, b).length ? media(R.minPlaneta.slice(a, b)).toFixed(1) : '-';
    console.log(`\n${tipo}: planeta ${R.planetas} en ${R.horas.toFixed(0)} h, ${R.viajes} viajes${R.atasco ? ' ¡ATASCO en ' + R.atasco + '!' : ''}`);
    console.log(`  min/planeta: media ${media(R.minPlaneta).toFixed(1)}, p50 ${cuantil(R.minPlaneta, 0.5).toFixed(1)}, p99 ${cuantil(R.minPlaneta, 0.99).toFixed(1)}, máx ${Math.max(...R.minPlaneta).toFixed(1)}; por tramos 1-50 ${tramo(0, 50)} · 201-250 ${tramo(200, 250)} · último centenar ${tramo(-100)}`);
    console.log(`  compras/viaje ${(R.compras / R.viajes).toFixed(2)}; peor sin comprar ${R.sinCompra} viajes (${R.sinCompraMin.toFixed(0)} min); peor sin novedad ${R.sinNovedadMin.toFixed(0)} min (${R.sinHitosMin.toFixed(0)} sin contar figuras); sin entrega a mano hasta el 200: ${R.sinMano.toFixed(0)} min; primera carta repetida: planeta ${R.primeraRepetida ?? '-'}; horas en el planeta 200: ${(R.minPlaneta.slice(0, 200).reduce((a, b) => a + b, 0) / 60).toFixed(0)}, en el 488: ${(R.minPlaneta.slice(0, 488).reduce((a, b) => a + b, 0) / 60).toFixed(0)}`);
    console.log(`  potencia/dureza al despertar: p1 ${cuantil(R.rho, 0.01).toFixed(2)}, p50 ${cuantil(R.rho, 0.5).toFixed(2)}, p99 ${cuantil(R.rho, 0.99).toFixed(2)}; mayor número guardado ${R.maxGuardado.toFixed(0)}; precio mostrado al final ${R.total}`);
    const g = R.gasto, tot = g.colmillo + g.coraza + g.acotadas, e = R.estado;
    console.log(`  gasto: colmillo ${(100 * g.colmillo / tot).toFixed(0)} %, coraza ${(100 * g.coraza / tot).toFixed(0)} %, acotadas ${(100 * g.acotadas / tot).toFixed(0)} %; niveles ${e.Lc}/${e.La} · ${Object.entries(e.ac).map(([k, v]) => k + ' ' + v).join(', ')}; conjuntos ${e.conjuntos}`);
  }
  console.log('\nDOMINANCIA (jugador normal, 100 h, media de 5 semillas; planetas alcanzados)');
  let ref = 0;
  for (const estrategia of ['equilibrada', 'colmillo-2a1', 'coraza-2a1', 'acotadas-primero', 'sin-acotadas', 'solo-colmillo', 'solo-coraza', 'solo-acotadas']) {
    const l = [1, 2, 3, 4, 5].map((k) => simula('normal', { semilla: semilla + k, estrategia, maxHoras: 100, maxPlanetas: 1e4 }));
    const v = media(l.map((r) => r.planetas)); ref ||= v;
    console.log(`  ${estrategia.padEnd(17)} ${v.toFixed(0).padStart(4)}  (${(100 * v / ref).toFixed(0)} %)${l.some((r) => r.atasco) ? '  atasco' : ''}`);
  }
  console.log('\nRECUPERACIÓN: normal que llega al planeta 300 sin haber comprado motor en los últimos 30');
  { // con precio relativo, ir por detrás abarata: niveles que se compran con la misma cartera
    for (const atraso of [0, 30, 100]) { let g = 1000, L = 300 - atraso, k = 0; while (g >= PRECIO_MOTOR * G ** (L - 300)) { g -= PRECIO_MOTOR * G ** (L - 300); L++; k++; } console.log(`  atraso ${atraso}: 1000 gemas compran ${k} niveles`); }
  }
  console.log(`\nDESBORDE: en el planeta 1.000.000 un precio se muestra como ${formato(PRECIO_MOTOR, 1e6)} sin pasar por un número gigante.`);
  console.log(`  Sin reexpresar, 1,04^n superaría 1e308 en el planeta ${Math.ceil(308 / Math.log10(G))}.`);
}
