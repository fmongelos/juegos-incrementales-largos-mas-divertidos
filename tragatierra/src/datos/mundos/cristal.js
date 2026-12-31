// Mundo 2. Regla: los cristales del mismo color resuenan: rompe uno y se parte toda su veta. Una veta de 6 o más
// además raja la piedra de alrededor. Peligros: estalactitas y cristal negro que te rebota. Guardián: La Geoda.
import { CRISTAL } from '../escenas.js';
const COLORES = ['cristal_r', 'cristal_v', 'cristal_a'];
const TONO = { cristal_r: '#ff5f9e', cristal_v: '#4dffb0', cristal_a: '#59c8ff' };
// La escala: rosa → verde → azul → rosa. Seguirla en orden encadena el arpegio y abre las geodas selladas.
export const SIGUIENTE = { cristal_r: 'cristal_v', cristal_v: 'cristal_a', cristal_a: 'cristal_r' };
const NOMBRE = { cristal_r: 'rosa', cristal_v: 'verde', cristal_a: 'azul' };
const VECINAS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

// Cola de resonancia del viaje: las celdas se van partiendo en cadena, a la vista.
const cola = (V) => (V.res ||= { q: [], n: 0, t: 0 });

function resuena(ctx, c, r, id) {
  const res = cola(ctx.V);
  if (!res.n) res.tono = id;
  for (const [dx, dy] of VECINAS) if (ctx.leer(c + dx, r + dy) === id) res.q.push(c + dx, r + dy);
  res.n++; ctx.maximo('resonancia', res.n);
  // geoda sellada: solo cede a una veta de OTRO color que la anterior (hay que encadenar a propósito)
  for (const [dx, dy] of VECINAS) if (ctx.leer(c + dx, r + dy) === 'sello') {
    if (res.arpegio >= 2 && res.tono === SIGUIENTE[res.ultimo]) abre(ctx, c + dx, r + dy);     // tercera nota de la escala
    else if (!res.avisado) { res.avisado = true; ctx.texto(c + 0.5, r - 0.5, 'escala: rosa, verde, azul', '#ffe14d', 19); }
  }
  if (res.n >= 6) for (let i = 0; i < 4; i++) { const [dx, dy] = VECINAS[i]; if (ctx.leer(c + dx, r + dy) === 'dura') ctx.rompe(c + dx, r + dy, 'lejos'); }
  const g = ctx.V.guardian;
  if (g && res.n >= 3 && Math.hypot(c + 0.5 - g.x, r + 0.5 - g.y) < g.r + 1.4) geoda.hiere(ctx, g);
  // las esquirlas cercanas estallan con la onda
  if (res.n >= 3) for (const e of ctx.V.ents) if (e.tipo === 'esquirla' && e.vivo && Math.hypot(c + 0.5 - e.x, r + 0.5 - e.y) < 2.2) { e.vivo = false; ctx.cuenta('esquirlas'); ctx.gana(6, c, r, '#fff'); }
}

function abre(ctx, c, r) {
  const q = [c, r];
  let n = 0;
  while (q.length && n < 60) {
    const y = q.pop(), x = q.pop();
    if (ctx.leer(x, y) !== 'sello') continue;
    ctx.pon(x, y, 'vacio'); ctx.chispas(x + 0.5, y + 0.5, '#ffe14d', 6, 9); n++;
    for (const [dx, dy] of VECINAS) q.push(x + dx, y + dy);
  }
  const k = ctx.V.mundo.estratos[ctx.J.estrato].val * (ctx.V.res.arpegio || 1);
  ctx.cuenta('geodas'); ctx.gana(20 * k, c, r, '#ffe14d'); ctx.tiempo(4);
  ctx.texto(c + 0.5, r - 1.5, '¡GEODA ABIERTA!', '#ffe14d', 34); ctx.sonido('raro'); ctx.sacude(8); ctx.emite('geoda_abierta', n);
}

// Una geoda a la que otra veta le comió un trozo de sello tiene un hueco: quien se cuela dentro quedaba encerrado.
// Si hay sello a izquierda, derecha y debajo durante un segundo, la caja se deshace (sin premio: no se ha abierto cantando).
function suelta(ctx, dt) {
  const J = ctx.J, c = Math.floor(J.x), r = Math.floor(J.y);
  const hay = (dx, dy) => [1, 2, 3].map((k) => [c + dx * k, r + dy * k]).find(([x, y]) => ctx.leer(x, y) === 'sello');
  const lados = [hay(-1, 0), hay(1, 0), hay(0, 1)];
  ctx.V.encerrado = lados.every(Boolean) ? (ctx.V.encerrado || 0) + dt : 0;
  if (ctx.V.encerrado < 1) return;
  const q = lados.flat();
  for (let n = 0; q.length && n < 60;) {
    const y = q.pop(), x = q.pop();
    if (ctx.leer(x, y) !== 'sello') continue;
    ctx.pon(x, y, 'vacio'); ctx.chispas(x + 0.5, y + 0.5, '#ffe14d', 4, 7); n++;
    for (const [dx, dy] of VECINAS) q.push(x + dx, y + dy);
  }
  ctx.V.encerrado = 0;
}

const sello = {
  hp: Infinity, solida: true, color: '#ffe14d',
  pinta(g, x, y, s) {
    g.fillStyle = '#5b4a9e'; g.fillRect(x, y, s, s);
    g.strokeStyle = '#ffe14d'; g.lineWidth = Math.max(1.5, s * 0.1);
    g.beginPath(); g.moveTo(x + s / 2, y + s * 0.16); g.lineTo(x + s * 0.84, y + s / 2); g.lineTo(x + s / 2, y + s * 0.84); g.lineTo(x + s * 0.16, y + s / 2); g.closePath(); g.stroke();
  },
};

const cristal = (id) => ({
  hp: 0.3, gema: true, base: 1, color: TONO[id],
  alMorder: (ctx, c, r, quien) => quien === 'aliado',   // los aliados no cantan
  alRomper: (ctx, c, r) => resuena(ctx, c, r, id),
});

const esquirla = {
  id: 'esquirla', nombre: 'Esquirla', r: 0.55,
  alCrear(ctx, e) { e.vx = ctx.azar() < 0.5 ? -3 : 3; e.vy = ctx.azar() < 0.5 ? -1.6 : 1.6; },
  porPaso(ctx, e, dt) {
    e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.x < 0.8 || e.x > ctx.COLS - 0.8) { e.vx = -e.vx; e.x = Math.max(0.8, Math.min(ctx.COLS - 0.8, e.x)); }
    if (e.t > 4) { e.t = 0; e.vy = -e.vy; }
    if (e.t > 3.8 && Math.abs(e.y - ctx.J.y) > 14) e.vivo = false;
  },
  alTocar(ctx, e) {
    e.vivo = false;
    if (ctx.J.furia > 0 || ctx.impulsado()) { ctx.cuenta('esquirlas'); ctx.gana(8, e.x - 0.5, e.y, '#fff'); }
    else ctx.dano(1.6, 'esquirla');
    ctx.chispas(e.x, e.y, '#8ffaff', 14, 9); ctx.sonido('cristal');
  },
  alRoca(ctx, e) { e.vivo = false; ctx.cuenta('aplastados'); ctx.cuenta('esquirlas'); ctx.gana(8, e.x - 0.5, e.y, '#fff'); },
};

const BRAZOS = [[-1, 0], [1, 0], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];
const brota = (pon, cy, i, color, libre) => {
  const [dx, dy] = BRAZOS[i];
  for (let k = 3; k <= 7; k++) { const c = Math.round(7 + dx * k), r = Math.round(cy + dy * k); if (libre(c, r)) pon(c, r, color); }
};
// ¿La veta de la celda llega hasta la geoda?
function alcanza(ctx, c, r, g) {
  const id = ctx.leer(c, r), vistas = new Set([c + r * 99]), q = [c, r];
  let n = 0;
  while (q.length && n++ < 40) {
    const y = q.pop(), x = q.pop();
    if (n >= 3 && Math.hypot(x + 0.5 - g.x, y + 0.5 - g.y) < g.r + 1.4) return true;
    for (const [dx, dy] of VECINAS) { const k = x + dx + (y + dy) * 99; if (!vistas.has(k) && ctx.leer(x + dx, y + dy) === id) { vistas.add(k); q.push(x + dx, y + dy); } }
  }
  return false;
}

const geoda = {
  id: 'geoda', nombre: 'La Geoda', orden: '¡Rompe cristales que la toquen!', r: 2, filas: 24, energia: 9, vida: 3,
  genera(gen, ini, suelo) {
    const cy = suelo - 10;
    BRAZOS.forEach((b, i) => brota(gen.pon, cy, i, COLORES[i % 3], () => true));
    for (let i = 0; i < 5; i++) gen.pon(gen.ci(), cy - 9 + gen.azar.ent(18), 'luz');
  },
  alCrear(ctx, e) { e.inv = 1; e.cdBrote = 4; e.cdCae = 5; e.y0 = e.y; e.brazo = 0; e.giro = 0; },
  porPaso(ctx, e, dt) {
    e.inv -= dt; e.x = ctx.COLS / 2 + Math.sin(e.t * 0.3) * 0.8; e.y = e.y0;
    if ((e.cdBrote -= dt) <= 0) {
      e.cdBrote = 1.1; const i = e.brazo++ % BRAZOS.length; if (!i) e.giro++;
      brota(ctx.pon, Math.round(e.y0), i, COLORES[(i + e.giro) % 3], (c, r) => ['tierra', 'vacio'].includes(ctx.leer(c, r)) && Math.hypot(c + 0.5 - ctx.J.x, r + 0.5 - ctx.J.y) > 2);
    }
    if ((e.cdCae -= dt) <= 0) { e.cdCae = 1.6 + e.vida * 0.6; ctx.tiraRoca(ctx.J.x + ctx.azar.entre(-2, 2), ctx.J.y - 9, 'estalactita'); }
  },
  pista(ctx, g) {
    const J = ctx.J;
    let mejor = 1e9, meta = [g.x < 7.5 ? 12 : 3, g.y - 7];
    for (let r = Math.floor(g.y - 8); r < g.y + 8; r++) for (let c = 0; c < 15; c++) {
      if (!TONO[ctx.leer(c, r)] || Math.hypot(c + 0.5 - g.x, r + 0.5 - g.y) < 4.6) continue;
      const d = Math.hypot(c + 0.5 - J.x, r + 0.5 - J.y);
      if (d < mejor && alcanza(ctx, c, r, g)) { mejor = d; meta = [c + 0.5, r + 0.5]; }
    }
    return meta;
  },
  hiere(ctx, e) {
    if (e.inv > 0 || !e.vivo) return;
    e.vida--; e.inv = 2;
    ctx.energia(2); ctx.sacude(12); ctx.chispas(e.x, e.y, '#8ffaff', 34, 14); ctx.sonido('guardian'); ctx.emite('guardian_golpe', e.vida);
    ctx.texto(e.x, e.y - 3, e.vida ? '¡canta! ' + (e.vidaMax - e.vida) + '/' + e.vidaMax : '¡SE ABRE!', '#8ffaff', 34);
    if (e.vida <= 0) { e.vivo = false; ctx.V.guardian = null; ctx.tiraGuardian(); }
  },
  alRoca(ctx, e) { if (e.inv <= 0) { ctx.cuenta('derrumbes'); geoda.hiere(ctx, e); } },
  alTocar(ctx, e) {
    ctx.rebota(e.x, e.y);
    if (e.inv <= 0 && ctx.J.furia <= 0) { ctx.dano(1.5, 'guardian'); ctx.texto(e.x, e.y - 3, '¡hazla resonar!', '#8ffaff', 26); }
  },
};

// veta de un color: camino que serpentea; cuanto más larga, mejor el premio
function veta(gen, c, r, n, color) {
  let x = c, y = r;
  const a = gen.azar, dx = a() < 0.5 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    gen.pon(x, y, color);
    if (a() < 0.35) gen.pon(x + 1, y, color);
    if (a() < 0.55) x += dx; else y += 1;
    if (x < 1 || x > 13) { x = x < 1 ? 1 : 13; y++; }
  }
}

export default {
  id: 'cristal', nombre: 'Grutas de Cristal', recomienda: 20, elite: 'esquirla', profundo: 2100, premioCorazon: 9000, requiere: { corazon: 'huerto' },
  lema: 'Del mismo color, se parten juntos', musica: 'cristal',
  mineral: { id: 'prisma', nombre: 'Prisma', color: '#c9a2ff' },
  escenas: CRISTAL,
  hallazgos: ['diapasón', 'lupa empañada', 'copo de cuarzo'],
  atajos: [
    { id: 'cristal-atajo1', nombre: 'Chimenea de cuarzo', r: 110, record: 160, coste: { gemas: 60000, prisma: 30 } },
    { id: 'cristal-atajo2', nombre: 'Galería cantarina', r: 220, record: 280, coste: { gemas: 150000, prisma: 70 } },
  ],
  estratos: [
    { d: 0, n: 'Antesala', tierra: ['#4656a8', '#3d4c96', '#384488'], dura: '#2a2f66', hondo: '#14163e', gema: '#59f3ff', g2: '#ff8df0', val: 0.55, hp: 4.5, rocas: 0.6, vetas: 0.8, geoda: 0.3, mineral: 0.9, cantos: 4.5, picos: 1.2, negros: 0, esquirlas: 0 },
    { d: 320, n: 'Coral de cuarzo', tierra: ['#4a429c', '#40388c', '#38317e'], dura: '#2c2466', hondo: '#1c1248', gema: '#c5a6ff', g2: '#ff8df0', val: 0.63, hp: 6.5, rocas: 1, vetas: 0.8, geoda: 0.3, mineral: 1.1, cantos: 5, picos: 2.4, negros: 0.8, esquirlas: 0.25 },
    { d: 750, n: 'Bosque de agujas', tierra: ['#57388a', '#4b307a', '#40296c'], dura: '#321c58', hondo: '#22103c', gema: '#ff9ee8', g2: '#8ffaff', val: 0.7, hp: 9, rocas: 1, vetas: 0.8, geoda: 0.3, mineral: 1.3, cantos: 5.5, picos: 3.8, negros: 1.6, esquirlas: 0.45 },
    { d: 1300, n: 'La Caja de Música', tierra: ['#2f3470', '#292d62', '#232656'], dura: '#171942', hondo: '#0a0b24', gema: '#59f3ff', g2: '#ffe14d', val: 0.82, hp: 12, rocas: 1, vetas: 1, geoda: 0.4, mineral: 1.6, cantos: 6, picos: 3.4, negros: 2.4, esquirlas: 0.65 },
  ],
  celdas: {
    sello, cristal_r: cristal('cristal_r'), cristal_v: cristal('cristal_v'), cristal_a: cristal('cristal_a'),
    estalactita: { hp: 0.3, cae: true, rompeAlCaer: true, golpe: 1.4, color: '#b8d0ff' },
    cristal_negro: {
      hp: 1.2, color: '#d0a0ff',
      alMorder(ctx, c, r, quien) {
        if (quien !== undefined) return true;
        if (ctx.J.furia > 0 || ctx.impulsado()) return false;
        if (ctx.J.inv <= 0) { ctx.rebota(c + 0.5, r + 0.5); ctx.dano(1.2, 'cristal_negro'); ctx.sonido('cristal'); }
        return true;
      },
    },
  },
  enemigos: [esquirla],
  guardian: geoda,
  regla: {
    porPaso(ctx, yo, dt) {
      suelta(ctx, dt);
      const res = cola(ctx.V);
      if (!res.q.length) {
        // acorde final: la veta paga más cuanto más larga, y las grandes devuelven tiempo
        if (res.n >= 5) {
          const J = ctx.J, seg = Math.min(5, res.n / 5);
          // arpegio: encadenar vetas grandes de colores distintos multiplica el premio
          const arp = res.tono === SIGUIENTE[res.ultimo] ? Math.min(3, (res.arpegio || 1) + 1) : 1;
          res.escala = res.tono === SIGUIENTE[res.ultimo] ? (res.escala || 1) + 1 : 1; ctx.maximo('escala', res.escala);
          res.arpegio = arp; res.ultimo = res.tono; ctx.maximo('arpegio', arp);
          if (arp > 1) { ctx.gana((arp - 1) * Math.min(res.n, 30) ** 2 / 5, Math.floor(J.x), Math.floor(J.y), '#fff27a'); ctx.texto(J.x, J.y - 3.4, '¡arpegio x' + arp + '!', '#fff27a', 26); ctx.emite('arpegio', arp); }
          ctx.tiempo(seg * (0.3 + 0.15 * arp)); ctx.gana(Math.min(res.n, 30) ** 2 / 8 + res.n, Math.floor(J.x), Math.floor(J.y), '#8ffaff');
          ctx.texto(J.x, J.y + 2.6, 'sigue: ' + NOMBRE[SIGUIENTE[res.tono]], TONO[SIGUIENTE[res.tono]], 19);
          ctx.texto(J.x, J.y - 2.2, 'acorde x' + res.n + ' +' + Math.max(1, Math.round(seg * 0.45)) + ' s', '#8ffaff', 26); ctx.emite('acorde', res.n);
        }
        res.n = 0; return;
      }
      if ((res.t -= dt) > 0) return;
      res.t = 0.045;
      for (let k = 0; k < 3 && res.q.length; k++) {
        const r = res.q.pop(), c = res.q.pop();
        if (TONO[ctx.leer(c, r)]) { ctx.rompe(c, r, 'lejos'); ctx.emite('resuena', c, r, res.n); }
      }
    },
  },
  primera(gen) {
    for (const [c, r] of [[7, 4], [7, 5], [7, 6], [8, 7], [8, 8]]) gen.pon(c, r, 'gema');
    for (const [c, r] of [[8, 9], [8, 10], [7, 11], [6, 11], [5, 11], [4, 11], [3, 12], [3, 13], [4, 14]]) gen.pon(c, r, 'cristal_a');
    for (const [c, r] of [[10, 8], [11, 9], [11, 10], [12, 11], [12, 12], [11, 13], [10, 14]]) gen.pon(c, r, 'cristal_r');
    gen.pon(2, 9, 'luz'); gen.pon(9, 14, 'estalactita'); gen.disco(7, 14, 1, 'cristal_v');
  },
  genera(gen) {
    const e = gen.estrato, a = gen.azar;
    const n = (v) => Math.floor(v) + (a() < v % 1 ? 1 : 0);
    for (let i = 0; i < n(e.cantos); i++) veta(gen, gen.ci(), gen.ri(), 3 + a.ent(a() < 0.22 ? 14 : 5), COLORES[a.ent(3)]);
    // una geoda sellada con sus dos vetas de acceso: larga de un color arriba, y la otra tocando el sello
    if (gen.r0 > 30 && a() < 0.3) {
      const c = 3 + a.ent(9), r = gen.r0 + 8, uno = a.ent(3), dos = (uno + 1 + a.ent(2)) % 3;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) gen.pon(c + x, r + y, Math.max(Math.abs(x), Math.abs(y)) === 2 ? 'sello' : x || y ? 'gorda' : 'luz');
      for (let x = -3; x <= 3; x++) { gen.pon(c + x, r - 6, COLORES[uno]); if (x % 2) gen.pon(c + x, r - 5, COLORES[uno]); }
      for (let x = -2; x <= 2; x++) gen.pon(c + x, r - 3, COLORES[dos]);
    }
    for (let i = 0; i < n(e.picos); i++) { const c = gen.ci(), r = gen.ri(); gen.pon(c, r, 'estalactita'); gen.pon(c, r + 1, 'tierra'); }
    for (let i = 0; i < n(e.negros); i++) gen.pon(gen.ci(), gen.ri(), 'cristal_negro');
    if (gen.r0 > 20 && a() < e.esquirlas) gen.aparece('esquirla', gen.ci() + 0.5, gen.ri() + 0.5);
  },
};
