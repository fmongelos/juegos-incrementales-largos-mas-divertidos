#!/usr/bin/env node
// Simulador de la economía de conjuntos (docs/tragatierra/08-conjuntos.md). Sin dependencias, con semilla.
// Lee el catálogo de las tablas del documento, así que los números del documento son los que se prueban.
// Uso: node tragatierra/tools/simular-conjuntos.mjs [--jugadores 1000] [--semilla 7] [--md]
// Sale con código 1 si algún tipo de mejora permanente supera su tope.
import { readFileSync } from 'node:fs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : Number(process.argv[i + 1]); };
const MD = process.argv.includes('--md');
const JUGADORES = arg('jugadores', 1000), SEMILLA = arg('semilla', 7);
const DOC = new URL('../../docs/tragatierra/08-conjuntos.md', import.meta.url);

// ---------- Parámetros (hipótesis de diseño) ----------
export const CFG = {
  mundos: [0, 35, 80, 140, 200, 260, 330, 400], sinfin: 500, // viaje en que se abre cada mundo
  maxViajes: 12000,
  cofreRuta: 0.55,               // cofre en la ruta principal, por viaje
  cofreRiesgo: 0.35,             // cofre custodiado o en ruta arriesgada, por viaje
  tomaRiesgo: [0.3, 0.8],        // cuánto se atreve cada jugador (uniforme)
  mezcla: { ruta: [['madera', .75], ['hierro', .22], ['cristal', .03]], riesgo: [['madera', .30], ['hierro', .55], ['cristal', .15]] },
  corazonCada: 25,               // además del primero al vencer cada guardián
  piezas: { madera: 1, hierro: 1, cristal: 2, corazon: 3 },
  chatarraCofre: { madera: 0, hierro: 4, cristal: 10, corazon: 30 },
  // probabilidades C R E L M por pieza
  odds: { madera: [70, 25, 4.5, .5, 0], hierro: [45, 38, 14, 2.7, .3], cristal: [15, 40, 33, 10, 2], corazon: [0, 25, 40, 27, 8] },
  garantia: [0, 6, 18, 60, 200], // piezas sin esa rareza o mejor antes de forzarla
  relanzaRepetida: 1,            // una repetida se vuelve a sortear una vez
  sesgoMundoActual: 0.5,
  subeSiCompleta: 0.3,           // rareza ya completa (en mundos abiertos): probabilidad de subir a la siguiente con huecos
  sinNovedad: [20, 20, 30, 60, 100], // viajes sin pieza nueva (según la rareza que toca) tras los que un cofre trae una que falta
  reciclar: [5, 12, 35, 100, 300],
  rarezaCerrada: 3,              // con la rareza completa en el álbum, sus repetidas valen más
  fabricar: [40, 100, 280, 900, 3200],
  descuentoUltima: 0.25,         // la cuarta pieza cuesta menos
  parteFabricar: 0.7,            // de la chatarra: el resto va a subir nivel y fichas
  parteFichas: 0.1,
  ficha: { base: 150, sube: 1.4, bajaCada: 4 },
};
// tope total por tipo de mejora permanente (suma aditiva dentro del tipo)
export const TOPES = {
  'Perforación': 40, 'Imán': 60, 'Velocidad': 20, 'Energía máxima': 35, 'Racha': 50, 'Ancho de boca': 20,
  'Giro': 30, 'Ayuda de aliados': 20, 'Suerte de cofre': 20, 'Chatarra al reciclar': 40, 'Gasto en roca': 30,
  'Daño por golpes': 40, 'Carga de habilidad': 30, 'Duración de habilidad': 25, 'Alcance de luz': 50,
  'Olfato de secretos': 60, 'Barra de mutación': 20, 'Calor': 40, 'Agua y miel': 40, 'Impulso al salir': 40,
  'Regla del mundo': 30, 'Avance ante guardianes': 30, 'Arranque sin gasto (s)': 10, 'Cofres visibles de lejos': 60,
  'Avance de misiones': 25, 'Choque perdonado': 2, 'Rechazo de mutación': 3, 'Garantía de cofre más corta': 20,
  'Precio de ficha': 20, 'Coste de fabricar': 15,
};
const RAREZAS = ['C', 'R', 'E', 'L', 'M'], NOMBRE = ['común', 'raro', 'épico', 'legendario', 'mítico'];

// ---------- Catálogo desde el documento ----------
function leerCatalogo() {
  const sets = [];
  for (const l of readFileSync(DOC, 'utf8').split('\n')) {
    const c = l.split('|').map(x => x.trim());
    if (c.length < 10 || !/^\d+$/.test(c[1]) || !RAREZAS.includes(c[3])) continue;
    const [, num, nombre, r, , sale, perm, , marca] = c;
    const m = sale.match(/^(M\d|∞) · (cofre|guardián|misión)$/), p = perm.match(/^(.*) [+−](\d+(?:[.,]\d+)?)(?: %)?$/);
    if (!m || !p) throw new Error('Fila mal formada: ' + l);
    if (!(p[1] in TOPES)) throw new Error('Tipo de mejora desconocido: ' + p[1]);
    sets.push({ num: +num, nombre, r: RAREZAS.indexOf(r), mundo: m[1] === '∞' ? 9 : +m[1][1], via: m[2],
      tipo: p[1], valor: +p[2].replace(',', '.'), sel: marca.includes('★'), primera: marca.includes('①') });
  }
  if (!sets.length) throw new Error('No se encontró el catálogo en ' + DOC.pathname);
  return sets;
}

const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const elegir = (az, pares) => { let x = az(); for (const [v, p] of pares) if ((x -= p) < 0) return v; return pares.at(-1)[0]; };

// ---------- Un jugador ----------
function jugar(sets, az, o) {
  const abre = w => w === 9 ? CFG.sinfin : CFG.mundos[w - 1];
  const fin = w => w === 9 ? CFG.sinfin : (CFG.mundos[w] ?? CFG.sinfin); // guardián vencido
  const tiene = sets.map(() => [false, false, false, false]), n = sets.map(() => 0);
  const bono = {}; const hecho = RAREZAS.map(() => null);
  const faltan = RAREZAS.map((_, r) => 4 * sets.filter(s => s.r === r).length);
  const conteo = [0, 0, 0, 0, 0];
  const riesgo = CFG.tomaRiesgo[0] + az() * (CFG.tomaRiesgo[1] - CFG.tomaRiesgo[0]);
  // viaje en que se cumple cada misión que da pieza
  const misiones = [];
  sets.forEach((s, i) => { if (s.via === 'misión') for (let p = 0; p < 4; p++) misiones.push([abre(s.mundo) + 6 + p * 14 + Math.floor(az() * 14), i, p]); });
  misiones.sort((a, b) => a[0] - b[0]);
  const st = { piezas: 0, repes: 0, inutiles: 0, fabricadas: 0, fichas: 0, primerSet: null, sequia: 0, sequiaHistoria: 0, sets: {}, cofres: 0, porRareza: [0, 0, 0, 0, 0] };
  let bolsaFab = 0, bolsaFichas = 0, ultimaNueva = 0, caras = 0, im = 0, completos = 0;
  const pct = t => (bono[t] || 0) / 100;

  const activo = (s, t) => t >= abre(s.mundo);
  const enCofre = (s, t, tipo) => activo(s, t) && (s.via === 'cofre' || (s.via === 'guardián' && t >= fin(s.mundo) && (tipo === 'corazon' || tipo === 'cristal')));

  function dar(i, p, t) {
    if (tiene[i][p]) return false;
    const s = sets[i]; tiene[i][p] = true; n[i]++; ultimaNueva = t;
    if (n[i] === 4) { bono[s.tipo] = (bono[s.tipo] || 0) + s.valor; completos++; st.primerSet ??= t; }
    if (--faltan[s.r] === 0) hecho[s.r] = t;
    return true;
  }
  function repetida(r) {
    st.repes++;
    const v = CFG.reciclar[r] * (faltan[r] === 0 ? CFG.rarezaCerrada : 1) * (1 + pct('Chatarra al reciclar'));
    repartir(v);
    // «se siente inútil»: vale menos del 5 % de lo más barato que falta por fabricar
    const barata = faltan.findIndex(f => f > 0);
    if (barata >= 0 && v < 0.05 * CFG.fabricar[barata]) st.inutiles++;
  }
  function repartir(v) { bolsaFab += v * CFG.parteFabricar; bolsaFichas += v * CFG.parteFichas; }

  function pieza(tipo, t) {
    const odds = CFG.odds[tipo], g = 1 - pct('Garantía de cofre más corta');
    let r = elegir(az, odds.map((p, i) => [i, p / 100]));
    for (let k = 4; k >= 1; k--) if (conteo[k] + 1 >= Math.round(CFG.garantia[k] * g) && r < k) { r = k; break; }
    const faltaEn = k => sets.some((s, i) => s.r === k && n[i] < 4 && enCofre(s, t, tipo));
    if (!faltaEn(r) && az() < CFG.subeSiCompleta) for (let k = r + 1; k <= 4; k++) if (faltaEn(k)) { r = k; break; }
    // protección contra la sequía: una pieza que falta, de la rareza más baja disponible
    let forzada = false;
    for (let k = 0; k <= 4; k++) if (faltaEn(k)) { if (t - ultimaNueva >= CFG.sinNovedad[k]) { r = k; forzada = true; } break; }
    let pool = [];
    for (; r >= 0; r--) { pool = []; for (let i = 0; i < sets.length; i++) if (sets[i].r === r && enCofre(sets[i], t, tipo)) pool.push(i); if (pool.length) break; }
    if (!pool.length) return;
    for (let k = 1; k <= 4; k++) conteo[k] = r >= k ? 0 : conteo[k] + 1;
    const mundo = CFG.mundos.filter(x => t >= x).length;
    const tirar = () => { let q = pool; if (az() < CFG.sesgoMundoActual) { const a = pool.filter(i => sets[i].mundo === (t >= CFG.sinfin ? 9 : mundo)); if (a.length) q = a; } return [q[Math.floor(az() * q.length)], Math.floor(az() * 4)]; };
    let [i, p] = tirar();
    for (let k = 0; k < CFG.relanzaRepetida && tiene[i][p]; k++) [i, p] = tirar();
    if (forzada && tiene[i][p]) { const h = pool.filter(x => n[x] < 4); i = h[Math.floor(az() * h.length)]; p = tiene[i].indexOf(false); }
    st.piezas++; st.porRareza[r]++;
    if (!dar(i, p, t)) repetida(r);
  }
  function cofre(tipo, t) {
    if (tipo !== 'corazon' && az() < pct('Suerte de cofre')) tipo = tipo === 'madera' ? 'hierro' : 'cristal';
    st.cofres++; repartir(CFG.chatarraCofre[tipo]);
    for (let k = 0; k < CFG.piezas[tipo]; k++) pieza(tipo, t);
  }
  function fabricar(t) {
    for (;;) {
      let mejor = null;
      for (let i = 0; i < sets.length; i++) {
        const s = sets[i];
        if (n[i] === 4 || !activo(s, t) || (s.via !== 'cofre' && t < fin(s.mundo) + (s.via === 'misión' ? 60 : 0))) continue;
        const c = CFG.fabricar[s.r] * (n[i] === 3 ? 1 - CFG.descuentoUltima : 1) * (1 - pct('Coste de fabricar'));
        if (!mejor || c < mejor.c || (c === mejor.c && n[i] > n[mejor.i])) mejor = { i, c };
      }
      if (!mejor) { bolsaFab = 0; return; } // nada que fabricar: va a subidas, temple y fichas
      if (bolsaFab < mejor.c) return;
      bolsaFab -= mejor.c; st.fabricadas++; dar(mejor.i, tiene[mejor.i].indexOf(false), t);
    }
  }

  let corazones = 0;
  for (let t = 1; t <= o.maxViajes; t++) {
    st.viajes = t;
    if (az() < CFG.cofreRuta) cofre(elegir(az, CFG.mezcla.ruta), t);
    if (az() < CFG.cofreRiesgo && az() < riesgo) cofre(elegir(az, CFG.mezcla.riesgo), t);
    const guardian = CFG.mundos.slice(1).concat(CFG.sinfin).includes(t);
    if (guardian || t % CFG.corazonCada === 0) { corazones++; cofre('corazon', t); }
    while (im < misiones.length && misiones[im][0] <= t) { const [, i, p] = misiones[im++]; if (!dar(i, p, t)) repetida(sets[i].r); }
    fabricar(t);
    if (t % CFG.ficha.bajaCada === 0 && caras > 0) caras--;
    const precio = CFG.ficha.base * CFG.ficha.sube ** caras * (1 - pct('Precio de ficha'));
    if (bolsaFichas >= precio) { bolsaFichas -= precio; st.fichas++; caras++; }
    const quedan = faltan.some(f => f > 0);
    if (quedan) { st.sequia = Math.max(st.sequia, t - ultimaNueva); if (t <= CFG.sinfin) st.sequiaHistoria = Math.max(st.sequiaHistoria, t - ultimaNueva); }
    if (o.hitos.includes(t)) st.sets[t] = completos;
    if (!quedan && t >= o.hitos.at(-1)) break;
  }
  st.hecho = hecho; st.total = faltan.every(x => x === 0) ? Math.max(...hecho.filter(h => h !== null)) : null;
  return st;
}

// ---------- Informe ----------
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const f = x => x === Infinity ? '>12000' : Math.round(x);
const trio = a => `${f(q(a, .5))} | ${f(q(a, .1))} | ${f(q(a, .9))}`;
const tabla = (cab, filas) => ['| ' + cab.join(' | ') + ' |', '|' + cab.map(() => '---').join('|') + '|', ...filas.map(x => '| ' + x.join(' | ') + ' |')].join('\n');

function escenario(titulo, sets, hitos, extra = {}) {
  const res = [];
  for (let j = 0; j < JUGADORES; j++) res.push(jugar(sets, rng(SEMILLA * 100003 + j), { maxViajes: CFG.maxViajes, hitos, ...extra }));
  const filas = RAREZAS.map((_, r) => sets.some(s => s.r === r) ? [NOMBRE[r], sets.filter(s => s.r === r).length, ...trio(res.map(x => x.hecho[r] ?? Infinity)).split(' | ')] : null).filter(Boolean);
  filas.push(['**todo**', sets.length, ...trio(res.map(x => x.total ?? Infinity)).split(' | ')]);
  const sum = g => res.reduce((a, x) => a + g(x), 0);
  console.log(`\n### ${titulo}\n`);
  console.log(tabla(['Rareza', 'Conjuntos', 'Viajes (mediana)', 'P10', 'P90'], filas));
  console.log('\n' + tabla(['Medida', 'Mediana', 'P10', 'P90'], [
    ['Viaje del primer conjunto completo', ...trio(res.map(x => x.primerSet ?? Infinity)).split(' | ')],
    ...hitos.map(h => [`Conjuntos completos al viaje ${h}`, ...trio(res.map(x => x.sets[h] ?? sets.length)).split(' | ')]),
    ['Máximo de viajes seguidos sin pieza nueva (historia, ≤500)', ...trio(res.map(x => x.sequiaHistoria)).split(' | ')],
    ['Máximo de viajes seguidos sin pieza nueva (toda la colección)', ...trio(res.map(x => x.sequia)).split(' | ')],
    ['Piezas sacadas de cofres', ...trio(res.map(x => x.piezas)).split(' | ')],
    ['Piezas fabricadas', ...trio(res.map(x => x.fabricadas)).split(' | ')],
    ['Fichas compradas con chatarra', ...trio(res.map(x => x.fichas)).split(' | ')],
  ]));
  const piezas = sum(x => x.piezas);
  console.log(`\nRepetidas: ${(100 * sum(x => x.repes) / piezas).toFixed(1)} % de las piezas de cofre. «Se sienten inútiles» (valen <5 % de la fabricación más barata pendiente): ${(100 * sum(x => x.inutiles) / piezas).toFixed(1)} %.`);
  console.log(`Reparto real de rarezas: ${NOMBRE.map((nm, r) => `${nm} ${(100 * sum(x => x.porRareza[r]) / piezas).toFixed(1)} %`).join(', ')}. Cofres por viaje: ${(sum(x => x.cofres) / sum(x => x.viajes)).toFixed(2)}.`);
}

function topes(sets) {
  let ok = true;
  const filas = Object.entries(TOPES).map(([tipo, tope]) => {
    const s = sets.filter(x => x.tipo === tipo);
    const todo = +s.reduce((a, x) => a + x.valor, 0).toFixed(2);
    const sel = +s.filter(x => x.sel).reduce((a, x) => a + x.valor, 0).toFixed(2);
    if (todo > tope) ok = false;
    return [tipo, s.length, sel, todo, tope, todo <= tope ? 'sí' : 'NO'];
  });
  console.log('\n### Mejora permanente con todo completo\n');
  console.log(tabla(['Tipo', 'Conjuntos', 'Con los 60', 'Con todos', 'Tope', 'Dentro'], filas));
  console.log(`\nTipos usados: ${new Set(sets.map(s => s.tipo)).size}. Ninguno sube el valor por celda ni añade explosiones.`);
  return ok;
}

const todos = leerCatalogo();
if (!MD) console.log(`Catálogo: ${todos.length} conjuntos; semilla ${SEMILLA}; ${JUGADORES} jugadores.`);
escenario('Catálogo de 60 (juego completo)', todos.filter(s => s.sel), [35, 150, 500]);
escenario('Primera entrega: 12 conjuntos, mundos 1-3', todos.filter(s => s.primera), [35, 80, 150]);
escenario(`Los ${todos.length} de la lluvia de ideas (reserva)`, todos, [150, 500, 1500]);
const ok = topes(todos);
if (!ok) process.exit(1);
