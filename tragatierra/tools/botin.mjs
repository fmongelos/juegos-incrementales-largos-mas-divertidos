#!/usr/bin/env node
// Colección y ruleta medidas con los módulos reales de src/meta (con semilla).
// Uso: node tools/botin.mjs [--jugadores 200] [--viajes 200] [--semilla 7] [--sin-fabricar]
import * as P from '../src/meta/progreso.js';
import * as B from '../src/meta/botin.js';
import * as R from '../src/meta/ruleta.js';
import DATOS from '../src/datos/index.js';
import { creaAzar } from '../src/motor/azar.js';
import { PIEZAS, CONJUNTOS, HUECOS } from '../src/datos/sistemas.js';
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { creaBot } from './bot.mjs';
import { SECTORES } from '../src/datos/ruleta.js';
import { TIPOS_COFRE } from '../src/datos/cofres.js';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : Number(process.argv[i + 1]); };
const FABRICA = !process.argv.includes('--sin-fabricar');

// Lo que el motor deja en el resumen: ~0,85 cofres a la vista y, para quien se arriesga, alguno más.
const elige = (azar, l) => { let x = azar(); for (const [t, q] of l) if ((x -= q) < 0) return t; return l.at(-1)[0]; };
export function viajeFalso(p, azar, riesgo) {
  const n = p.viajes + 1, mundo = n > 80 && p.mundos.cristal?.corazon ? 'panal' : n > 35 && p.mundos.huerto?.corazon ? 'cristal' : 'huerto';
  const cofres = [];
  if (azar() < 0.85) cofres.push(elige(azar, [['madera', 0.7], ['hierro', 0.25], ['cristal', 0.05]]));
  if (azar() < riesgo * 0.2) cofres.push(elige(azar, [['madera', 0.3], ['hierro', 0.55], ['cristal', 0.15]]));
  const gano = n === 30 || n === 70 || n === 140;
  if (gano) cofres.push('corazon');
  let chatarra = 0;
  if (P.esViajeDeCaja(p)) for (let i = cofres.length - 1; i >= 0; i--) if (cofres[i] === 'madera' || cofres[i] === 'hierro') chatarra += cofres.splice(i, 1)[0] === 'hierro' ? 30 : 10;
  return { chatarra, mundo, prof: 100, gemas: 2000, mineral: 8, gano, guardianCaido: gano, hallazgos: [], huevos: [], cofres, estrellas: [], cuenta: {} };
}

export function simula({ viajes = 200, semilla = 1, fabrica = FABRICA } = {}) {
  const azar = creaAzar(semilla), riesgo = azar.entre(0.3, 0.8);
  const p = P.nuevoPerfil(); p.semilla = semilla * 7919 + 1;
  const m = { sacadas: 0, rep: 0, sacadasMitad: 0, repMitad: 0, primero: null, sequia: 0, sec: 0, abiertos: 0, fichas: 0, fabricadas: 0, hitos: {}, mitad: null, todo: null };
  let halladas = 0;
  for (let v = 1; v <= viajes; v++) {
    P.aplicaViaje(p, DATOS, viajeFalso(p, azar, riesgo));
    const antes = Object.keys(p.piezas).length;
    for (let r = B.abrirCofre(p); r.ok; r = B.abrirCofre(p)) for (const q of r.piezas) {
      const primera = Object.keys(p.piezas).length - (q.nueva ? 1 : 0) < PIEZAS.length / 2;
      m.sacadas++; if (q.repetida) m.rep++;
      if (primera) { m.sacadasMitad++; if (q.repetida) m.repMitad++; }
      if (q.puedeFundir) B.fundir(p, q.id);
    }
    B.reciclarRepetidas(p);
    // chatarra: fabricar primero lo que complete conjuntos
    if (fabrica && p.chatarra > 0) {
      const l = B.piezas(p).filter((q) => !q.hallada).map((q) => ({ q, c: B.costeFabricar(p, q.id) })).filter((x) => x.c.puede)
        .sort((a, b) => a.c.chatarra - b.c.chatarra);
      if (l.length && p.chatarra >= l[0].c.chatarra) { B.fabricar(p, l[0].q.id); m.fabricadas++; }
    }
    if (p.chatarra >= R.precioFicha(p) * 3) { if (R.comprarFicha(p).ok) m.fichas++; }
    while (p.fichas > 0) R.girar(p);
    const ahora = Object.keys(p.piezas).length;
    m.sec = ahora > halladas || !B.objetivo(p) ? 0 : m.sec + 1; halladas = ahora;
    // la sequía solo cuenta mientras quede algo que un cofre pueda dar
    if (B.objetivo(p)) m.sequia = Math.max(m.sequia, m.sec);
    const comp = B.conjuntos(p).filter((c) => c.completo).length;
    if (comp && !m.primero) m.primero = v;
    if ([35, 80, 150].includes(v)) m.hitos[v] = comp;
    if (ahora >= 24 && !m.mitad) m.mitad = v;
    if (ahora >= 47 && !m.n47) m.n47 = v;
    if (ahora === PIEZAS.length && !m.todo) m.todo = v;
  }
  m.halladas = halladas; m.chatarra = p.chatarra; m.cofres = p.totales.abiertos || 0;
  return { m, p };
}

export function ruletaMuestra(giros = 100000, semilla = 11) {
  const p = P.nuevoPerfil(); p.semilla = semilla; p.viajes = 1; p.ganado = 1000;
  const n = Object.fromEntries(SECTORES.map((s) => [s.sector, 0]));
  let seco = 0, peor = 0;
  for (let i = 0; i < giros; i++) {
    p.fichas = 1; p.piezas = {}; p.aspectos.tenidos = []; p.cofres = {};   // siempre quedan especiales
    const r = R.girar(p); n[r.sector]++;
    seco = r.sector === 'especial' ? 0 : seco + 1; peor = Math.max(peor, seco);
  }
  return { pct: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, +(100 * v / giros).toFixed(2)])), peorSinEspecial: peor };
}

export function cofreMuestra(tipo, n = 20000) {
  // probabilidades sin garantías ni preferencia visibles: reparto de rarezas con todo abierto
  const p = P.nuevoPerfil(); p.semilla = 5; p.mundos = { huerto: { record: 0, corazon: true, viajes: 1, guardian: true }, cristal: { record: 0, corazon: true, viajes: 1 }, panal: { record: 0, corazon: false, viajes: 1 } };
  const c = {}; let t = 0;
  for (let i = 0; i < n; i++) { p.piezas = {}; p.botin.garantia = [0, 0, 0, 0, 0]; p.botin.cupo = 6; p.cofres = { [tipo]: 1 }; for (const q of B.abrirCofre(p, tipo).piezas.slice(0, 1)) { c[q.rareza] = (c[q.rareza] || 0) + 1; t++; } }
  p.piezas = {}; p.botin.cupo = 6;
  return { medido: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, +(100 * v / t).toFixed(1)])), anunciado: B.probabilidades(p, tipo).real };
}

// ---------- equipo puesto en el motor real: gemas por viaje frente a ir sin nada, misma semilla ----------
// El bot «bueno» de bot.mjs más un doble toque cada 4,5 s, para que Raíz y Montículo se usen.
export function viajaEquipado(cfg) {
  const V = creaViaje(cfg), bot = creaBot('bueno', cfg.semilla);
  for (let k = 0; V.fase !== 'fin' && k < 36000; k++) {
    if (V.fase === 'mutacion') { V.elige(0); continue; }
    if (k > 60 && k % 270 < 8 && V.fase === 'juego') V.suelta(); else bot(V);
    V.paso(PASO);
  }
  return V.resumen();
}
export function mideEquipo(conjunto, { mundo = 'huerto', semillas = 40, puestas = 4, nivel = 1 } = {}) {
  const suma = (id) => {
    let g = 0;
    for (let s = 1; s <= semillas; s++) {
      const p = P.nuevoPerfil(); p.huevos = []; p.aliados = { miga: { nivel: 3, formas: {} } }; p.equipo = ['miga'];
      p.mundos = { huerto: { record: 200, corazon: true, viajes: 1 }, cristal: { record: 80, corazon: true, viajes: 1 }, panal: { record: 80, corazon: false, viajes: 1 } };
      p.cartas = { ...CARTAS_TIPO[mundo] };     // nadie llega a las grutas ni al panal sin tarjetas
      if (id) for (const h of HUECOS.slice(0, puestas)) { p.piezas[`${id}-${h}`] = { nivel, copias: 1 }; p.puesto[h] = `${id}-${h}`; }
      g += viajaEquipado(P.configViaje(p, DATOS, { semilla: s, mundo })).gemas;
    }
    return g;
  };
  const clave = `${mundo}|${semillas}`;
  return 100 * suma(conjunto) / (BASES[clave] ??= suma(null)) - 100;
}
const BASES = {};
const CARTAS_TIPO = {                // las tarjetas que se llevan a media estancia en cada mundo (medido con tools/v4.mjs)
  huerto: {},
  cristal: { boca: 6, iman: 6, rapidez: 7, energia: 9, valor: 8, miga: 7, furia: 5, taladro: 6, pelusa: 5, eco: 4, onda: 4, turbo: 4 },
  panal: { boca: 6, iman: 7, rapidez: 8, energia: 10, valor: 10, miga: 8, furia: 6, taladro: 7, pelusa: 7, eco: 7, onda: 7, escudo: 4, turbo: 7, farol: 7, olfa: 7, llave: 6, mazo: 7 },
};

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--equipo')) {           // ~40 s con 40 semillas
    const n = arg('semillas', 40);
    for (const c of CONJUNTOS) console.log(c.id.padEnd(12), ['huerto', 'cristal', 'panal'].map((m) => `${m} ${mideEquipo(c.id, { mundo: m, semillas: n, puestas: arg('puestas', 4), nivel: arg('nivel', 1) }).toFixed(0)} %`).join('  '));
    process.exit(0);
  }
  const J = arg('jugadores', 200), V = arg('viajes', 200), S = arg('semilla', 7);
  const l = Array.from({ length: J }, (_, i) => simula({ viajes: V, semilla: S + i }).m);
  const med = (f) => { const a = l.map(f).map((x) => x ?? Infinity).sort((x, y) => x - y); return [a[J >> 1], a[Math.floor(J * 0.1)], a[Math.floor(J * 0.9)]]; };
  const tot = (k) => l.reduce((s, m) => s + m[k], 0);
  console.log(`${J} jugadores, ${V} viajes, fabricar=${FABRICA}   [mediana, P10, P90]`);
  console.log('repetidas 1.ª mitad %', (100 * tot('repMitad') / tot('sacadasMitad')).toFixed(1), ' toda la partida %', (100 * tot('rep') / tot('sacadas')).toFixed(1));
  for (const [t, f] of [['primer conjunto (viaje)', (m) => m.primero], ['media colección (viaje)', (m) => m.mitad], ["47 piezas (viaje)", (m) => m.n47], ['conjuntos al 35', (m) => m.hitos[35]], ['al 80', (m) => m.hitos[80]], ['al 150', (m) => m.hitos[150]], ['máx. viajes sin pieza nueva', (m) => m.sequia], ['piezas halladas', (m) => m.halladas], ['fabricadas', (m) => m.fabricadas], ['cofres abiertos', (m) => m.cofres], ['fichas con chatarra', (m) => m.fichas]]) console.log(t.padEnd(30), med(f).join(' '));
  console.log('ruleta', JSON.stringify(ruletaMuestra()), 'anunciado', R.tabla(P.nuevoPerfil()).map((s) => s.sector + ' ' + s.real).join(' '));
  for (const t of TIPOS_COFRE) console.log(t, JSON.stringify(cofreMuestra(t)));
}
