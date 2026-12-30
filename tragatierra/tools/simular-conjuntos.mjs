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
  // preferencia visible: probabilidad de que la pieza salga entre las que faltan de su rareza
  preferencia: [0.5, 0.25],      // [con menos de la mitad de esa rareza, con la mitad o más]
  primerasMisiones: [3, 6, 10, 14], // viajes de las 4 misiones que dan el Madriguero Novato
  sesgoMundoActual: 0.5,
  subeSiCompleta: 0.3,           // rareza ya completa (en mundos abiertos): probabilidad de subir a la siguiente con huecos
  sinNovedad: [20, 20, 30, 60, 100], // viajes sin pieza nueva (según la rareza que toca) tras los que un cofre trae una que falta
  reciclar: [5, 12, 35, 100, 300],
  rarezaCerrada: 3,              // con la rareza completa en el álbum, sus repetidas valen más
  fabricar: [40, 100, 280, 900, 3200],
  descuentoUltima: 0.25,         // la cuarta pieza cuesta menos
  // nivel de pieza: 1 → 2 → 3 → templada. Se paga con repetidas (fundir) o con chatarra
  copiasNivel: [1, 1, 2],        // copias para cada paso
  chatarraNivel: [4, 8, 16],     // múltiplos del valor de reciclar para cada paso
  ruleta: { gemas: .40, mineral: .35, mutacion: .17, especial: .08, garantia: 10 },
  // la 4.ª pieza de este conjunto solo la da el guardián del mundo 3: cierra la primera entrega
  piezaDeGuardian: { nombre: 'Corona de Obreras', pieza: 3 },
  cosmeticos: 8,                 // aspectos y estelas; un especial de cada tres es cosmético
  ficha: { base: 150, sube: 1.4, bajaCada: 4 },
};
// fundir: fracción de repetidas que se funden; resto: reparto de la chatarra [fabricar, subir, ruleta]
export const PERFILES = {
  'Mezcla (referencia)': { fundir: 0.5, reparto: [0.6, 0.25, 0.15] },
  'Funde todo': { fundir: 1, reparto: [0.6, 0.25, 0.15] },
  'Todo a chatarra': { fundir: 0, reparto: [1 / 3, 1 / 3, 1 / 3] },
  'Fabricar primero': { fundir: 0, reparto: [1, 0, 0] },
  'Todo a la ruleta': { fundir: 0, reparto: [0, 0, 1] },
};
// minutos jugados al acabar el viaje t (viajes cortos en el Huerto, unos 2 min después)
export const minutos = t => t <= 35 ? t * 1.4 : 49 + (t - 35) * 2;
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
  sets.forEach((s, i) => { if (s.via === 'misión') for (let p = 0; p < 4; p++) { const azar = Math.floor(az() * 14); misiones.push([s.nombre === 'Madriguero Novato' ? CFG.primerasMisiones[p] : abre(s.mundo) + 6 + p * 14 + azar, i, p]); } });
  misiones.sort((a, b) => a[0] - b[0]);
  const st = { piezas: 0, repes: 0, fabricadas: 0, fichas: 0, primerSet: null, sequia: 0, sequiaHistoria: 0, sets: {}, cofres: 0, porRareza: [0, 0, 0, 0, 0] };
  const perfil = o.perfil;
  const nivel = sets.map(() => [0, 0, 0, 0]), copias = sets.map(() => [0, 0, 0, 0]); // nivel 0..3 (3 = templada)
  let bolsaFab = 0, bolsaSubir = 0, bolsaFichas = 0, ultimaNueva = 0, caras = 0, im = 0, completos = 0, enPosesion = 0, sinEspecial = 0, especiales = 0;
  const totalPiezas = 4 * sets.length;
  Object.assign(st, { repes1: 0, piezas1: 0, fundidas: 0, sinUso: 0, niveles: 0, templadas: 0, gemas: 0, mineral: 0, mutaciones: 0, piezasRuleta: 0, cosmeticos: 0, maximo: null, foto: {} });
  const pct = t => (bono[t] || 0) / 100;

  const activo = (s, t) => t >= abre(s.mundo);
  const G = CFG.piezaDeGuardian;
  const libre = (i, p, t) => sets[i].nombre !== G.nombre || p !== G.pieza || t >= CFG.mundos[3];
  const huecoLibre = (i, t) => tiene[i].findIndex((x, p) => !x && libre(i, p, t)); // -1 si no hay
  const enCofre = (s, t, tipo) => activo(s, t) && (s.via === 'cofre' || (s.via === 'guardián' && t >= fin(s.mundo) && (tipo === 'corazon' || tipo === 'cristal')));

  function dar(i, p, t) {
    if (tiene[i][p]) return false;
    const s = sets[i]; tiene[i][p] = true; n[i]++; enPosesion++; ultimaNueva = t;
    if (n[i] === 4) { bono[s.tipo] = (bono[s.tipo] || 0) + s.valor; completos++; st.primerSet ??= t; }
    if (--faltan[s.r] === 0) hecho[s.r] = t;
    return true;
  }
  function subir(i, p) { nivel[i][p]++; st.niveles++; if (nivel[i][p] === 3) st.templadas++; }
  function repetida(i, p) {
    const r = sets[i].r;
    st.repes++;
    if (nivel[i][p] < 3 && az() < perfil.fundir) { // fundir: la pieza que ya se tiene sube de nivel
      st.fundidas++;
      if (++copias[i][p] >= CFG.copiasNivel[nivel[i][p]]) { copias[i][p] = 0; subir(i, p); }
      return;
    }
    const v = CFG.reciclar[r] * (faltan[r] === 0 ? CFG.rarezaCerrada : 1) * (1 + pct('Chatarra al reciclar'));
    if (!(v > 0)) st.sinUso++;
    repartir(v);
  }
  function repartir(v) { const [a, b, c] = perfil.reparto; bolsaFab += v * a; bolsaSubir += v * b; bolsaFichas += v * c; }
  // subida con chatarra: siempre el paso más barato pendiente
  function mejorar() {
    for (;;) {
      let mejor = null;
      for (let i = 0; i < sets.length; i++) for (let p = 0; p < 4; p++) {
        if (!tiene[i][p] || nivel[i][p] === 3) continue;
        const c = CFG.reciclar[sets[i].r] * CFG.chatarraNivel[nivel[i][p]];
        if (!mejor || c < mejor.c) mejor = { i, p, c };
      }
      if (!mejor) { if (enPosesion === totalPiezas) { bolsaFichas += bolsaSubir; bolsaSubir = 0; } return; }
      if (bolsaSubir < mejor.c) return;
      bolsaSubir -= mejor.c; subir(mejor.i, mejor.p);
    }
  }
  function girar(t) {
    st.fichas++;
    const R = CFG.ruleta;
    let x = az();
    if (++sinEspecial >= R.garantia) x = 1;
    if (x < R.gemas) st.gemas++;
    else if (x < R.gemas + R.mineral) st.mineral++;
    else if (x < R.gemas + R.mineral + R.mutacion) st.mutaciones++;
    else {
      sinEspecial = 0; especiales++;
      const huecos = [];
      for (let i = 0; i < sets.length; i++) if (huecoLibre(i, t) >= 0 && enCofre(sets[i], t, 'cristal')) huecos.push(i);
      const cosmetico = st.cosmeticos < CFG.cosmeticos && (especiales % 3 === 0 || !huecos.length);
      if (cosmetico) st.cosmeticos++;
      else if (huecos.length) {
        const rs = [...new Set(huecos.map(i => sets[i].r))], peso = rs.reduce((a, r) => a + CFG.odds.cristal[r], 0);
        const r = elegir(az, rs.map(r => [r, CFG.odds.cristal[r] / peso]));
        const h = huecos.filter(i => sets[i].r === r), i = h[Math.floor(az() * h.length)];
        dar(i, huecoLibre(i, t), t); st.piezasRuleta++;
      } else st.gemas++;
    }
  }

  function pieza(tipo, t) {
    const odds = CFG.odds[tipo], g = 1 - pct('Garantía de cofre más corta');
    let r = elegir(az, odds.map((p, i) => [i, p / 100]));
    for (let k = 4; k >= 1; k--) if (conteo[k] + 1 >= Math.round(CFG.garantia[k] * g) && r < k) { r = k; break; }
    const faltaEn = k => sets.some((s, i) => s.r === k && huecoLibre(i, t) >= 0 && enCofre(s, t, tipo));
    if (!faltaEn(r) && az() < CFG.subeSiCompleta) for (let k = r + 1; k <= 4; k++) if (faltaEn(k)) { r = k; break; }
    // protección contra la sequía: una pieza que falta, de la rareza más baja disponible
    let forzada = false;
    for (let k = 0; k <= 4; k++) if (faltaEn(k)) { if (t - ultimaNueva >= CFG.sinNovedad[k]) { r = k; forzada = true; } break; }
    let pool = [];
    for (; r >= 0; r--) { pool = []; for (let i = 0; i < sets.length; i++) if (sets[i].r === r && enCofre(sets[i], t, tipo)) pool.push(i); if (pool.length) break; }
    if (!pool.length) return;
    for (let k = 1; k <= 4; k++) conteo[k] = r >= k ? 0 : conteo[k] + 1;
    const mundo = CFG.mundos.filter(x => t >= x).length;
    const deRareza = sets.filter(s => s.r === r).length * 4;
    const pref = CFG.preferencia[faltan[r] > deRareza / 2 ? 0 : 1];
    const huecos = pool.flatMap(i => [0, 1, 2, 3].filter(p => !tiene[i][p] && libre(i, p, t)).map(p => [i, p]));
    let q = pool;
    const nuevo = t >= CFG.sinfin ? 9 : mundo;
    if (az() < CFG.sesgoMundoActual) { const a = pool.filter(i => sets[i].mundo === nuevo); if (a.length) q = a; }
    let i = q[Math.floor(az() * q.length)], p = Math.floor(az() * 4);
    if (huecos.length && (forzada || az() < pref)) { const a = huecos.filter(h => q.includes(h[0])), h = a.length ? a : huecos; [i, p] = h[Math.floor(az() * h.length)]; }
    if (!libre(i, p, t)) p = Math.floor(az() * 3);
    st.piezas++; st.porRareza[r]++;
    const primeraMitad = enPosesion < totalPiezas / 2;
    if (primeraMitad) st.piezas1++;
    if (!dar(i, p, t)) { if (primeraMitad) st.repes1++; repetida(i, p); }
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
        if (huecoLibre(i, t) < 0 || !activo(s, t) || (s.via !== 'cofre' && t < fin(s.mundo) + (s.via === 'misión' ? 60 : 0))) continue;
        const c = CFG.fabricar[s.r] * (n[i] === 3 ? 1 - CFG.descuentoUltima : 1) * (1 - pct('Coste de fabricar'));
        if (!mejor || c < mejor.c || (c === mejor.c && n[i] > n[mejor.i])) mejor = { i, c };
      }
      if (!mejor) { bolsaSubir += bolsaFab; bolsaFab = 0; return; } // nada que fabricar: va a subir niveles
      if (bolsaFab < mejor.c) return;
      bolsaFab -= mejor.c; st.fabricadas++; dar(mejor.i, huecoLibre(mejor.i, t), t);
    }
  }

  let corazones = 0;
  for (let t = 1; t <= o.maxViajes; t++) {
    st.viajes = t;
    if (az() < CFG.cofreRuta) cofre(elegir(az, CFG.mezcla.ruta), t);
    if (az() < CFG.cofreRiesgo && az() < riesgo) cofre(elegir(az, CFG.mezcla.riesgo), t);
    const guardian = CFG.mundos.slice(1).concat(CFG.sinfin).includes(t);
    if (guardian || t % CFG.corazonCada === 0) { corazones++; cofre('corazon', t); }
    while (im < misiones.length && misiones[im][0] <= t) { const [, i, p] = misiones[im++]; if (!dar(i, p, t)) repetida(i, p); }
    if (t === CFG.mundos[3]) { const i = sets.findIndex(s => s.nombre === G.nombre); if (i >= 0 && !dar(i, G.pieza, t)) repetida(i, G.pieza); }
    fabricar(t);
    mejorar();
    if (t % CFG.ficha.bajaCada === 0 && caras > 0) caras--;
    const precio = CFG.ficha.base * CFG.ficha.sube ** caras * (1 - pct('Precio de ficha'));
    if (bolsaFichas >= precio) { bolsaFichas -= precio; caras++; girar(t); }
    const quedan = faltan.some(f => f > 0);
    if (quedan) { st.sequia = Math.max(st.sequia, t - ultimaNueva); if (t <= CFG.sinfin) st.sequiaHistoria = Math.max(st.sequiaHistoria, t - ultimaNueva); }
    if (o.hitos.includes(t)) { st.sets[t] = completos; st.foto[t] = { piezas: enPosesion, sets: completos, niveles: st.niveles, giros: st.fichas, gemas: st.gemas + st.mineral, cosmeticos: st.cosmeticos }; }
    if (st.niveles === 3 * totalPiezas) st.maximo ??= t;
    if (!quedan && t >= o.hitos.at(-1) && !o.hastaMaximo) break;
    if (st.maximo && t >= o.hitos.at(-1)) break;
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
  extra = { perfil: PERFILES['Mezcla (referencia)'], ...extra };
  for (let j = 0; j < JUGADORES; j++) res.push(jugar(sets, rng(SEMILLA * 100003 + j), { maxViajes: CFG.maxViajes, hitos, ...extra }));
  const filas = RAREZAS.map((_, r) => sets.some(s => s.r === r) ? [NOMBRE[r], sets.filter(s => s.r === r).length, ...trio(res.map(x => x.hecho[r] ?? Infinity)).split(' | ')] : null).filter(Boolean);
  filas.push(['**todo**', sets.length, ...trio(res.map(x => x.total ?? Infinity)).split(' | ')]);
  const sum = g => res.reduce((a, x) => a + g(x), 0);
  console.log(`\n### ${titulo}\n`);
  console.log(tabla(['Rareza', 'Conjuntos', 'Viajes (mediana)', 'P10', 'P90'], filas));
  console.log('\n' + tabla(['Medida', 'Mediana', 'P10', 'P90'], [
    ['Viaje del primer conjunto completo', ...trio(res.map(x => x.primerSet ?? Infinity)).split(' | ')],
    ['Minuto de juego del primer conjunto', ...trio(res.map(x => minutos(x.primerSet ?? Infinity))).split(' | ')],
    ...hitos.map(h => [`Conjuntos completos al viaje ${h}`, ...trio(res.map(x => x.sets[h] ?? sets.length)).split(' | ')]),
    ['Máximo de viajes seguidos sin pieza nueva (historia, ≤500)', ...trio(res.map(x => x.sequiaHistoria)).split(' | ')],
    ['Máximo de viajes seguidos sin pieza nueva (toda la colección)', ...trio(res.map(x => x.sequia)).split(' | ')],
    ['Piezas sacadas de cofres', ...trio(res.map(x => x.piezas)).split(' | ')],
    ['Piezas fabricadas', ...trio(res.map(x => x.fabricadas)).split(' | ')],
    ['Fichas compradas con chatarra', ...trio(res.map(x => x.fichas)).split(' | ')],
    ['Subidas de nivel (fundiendo o con chatarra)', ...trio(res.map(x => x.niveles)).split(' | ')],
  ]));
  console.log(`\nRepetidas en la primera mitad de la colección: ${(100 * sum(x => x.repes1) / sum(x => x.piezas1)).toFixed(1)} %.`);
  const piezas = sum(x => x.piezas);
  console.log(`Repetidas en toda la colección: ${(100 * sum(x => x.repes) / piezas).toFixed(1)} %; fundidas ${(100 * sum(x => x.fundidas) / sum(x => x.repes)).toFixed(0)} % de ellas, el resto chatarra. Sin uso: ${sum(x => x.sinUso)}.`);
  console.log(`Reparto real de rarezas: ${NOMBRE.map((nm, r) => `${nm} ${(100 * sum(x => x.porRareza[r]) / piezas).toFixed(1)} %`).join(', ')}. Cofres por viaje: ${(sum(x => x.cofres) / sum(x => x.viajes)).toFixed(2)}.`);
}

function perfiles(titulo, sets, hitos) {
  const filas = [], datos = [];
  for (const [nombre, perfil] of Object.entries(PERFILES)) {
    const res = [];
    // el «todo al máximo» recorre miles de viajes: bastan 200 jugadores por perfil
    for (let j = 0; j < Math.min(JUGADORES, 200); j++) res.push(jugar(sets, rng(SEMILLA * 100003 + j), { maxViajes: CFG.maxViajes, hitos, perfil, hastaMaximo: perfil.fundir > 0 || perfil.reparto[1] > 0 || perfil.reparto[0] > 0 }));
    const med = g => q(res.map(g), .5), h = hitos.at(-1);
    const todo = med(x => x.total ?? Infinity), max = med(x => x.maximo ?? Infinity);
    const d = { todo, max, sets: med(x => x.foto[h].sets), niveles: med(x => x.foto[h].niveles), giros: med(x => x.foto[h].giros), bolsas: med(x => x.foto[h].gemas), cosm: med(x => x.foto[h].cosmeticos) };
    datos.push(d);
    filas.push([nombre, f(todo), todo === Infinity ? '—' : Math.round(minutos(todo) / 60), f(q(res.map(x => x.total ?? Infinity), .9)), d.sets, d.niveles, d.giros, d.bolsas, d.cosm, max === Infinity ? 'no sube con chatarra' : f(max)]);
  }
  console.log(`\n### ${titulo}\n`);
  console.log(tabla(['Perfil', 'Colección: viajes', 'horas', 'P90', `Conjuntos al ${hitos.at(-1)}`, `Niveles al ${hitos.at(-1)}`, `Giros al ${hitos.at(-1)}`, 'Bolsas de gemas o mineral', 'Cosméticos', 'Todo al máximo: viajes'], filas));
  const t = datos.map(d => d.todo);
  // dominado: otro perfil es igual o mejor en colección, niveles, giros y cosméticos, y mejor en algo
  const ejes = d => [-d.todo, d.niveles, d.giros, d.cosm];
  const dom = Object.keys(PERFILES).filter((_, i) => datos.some((o, j) => j !== i && ejes(o).every((v, k) => v >= ejes(datos[i])[k]) && ejes(o).some((v, k) => v > ejes(datos[i])[k])));
  console.log(`\nPerfiles superados en todo por otro: ${dom.join(', ') || 'ninguno'}.`);
  console.log(`Colección: el perfil más lento tarda ×${(Math.max(...t) / Math.min(...t)).toFixed(2)} que el más rápido.`);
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
perfiles('Cuatro maneras de gastar (60 conjuntos, medianas)', todos.filter(s => s.sel), [500]);
const ok = topes(todos);
if (!ok) process.exit(1);
