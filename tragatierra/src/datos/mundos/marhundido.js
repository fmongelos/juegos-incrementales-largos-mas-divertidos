// Mundo 4. Regla: el agua cae por tus túneles; nadando vas rápido y las gemas pagan más, pero se acaba el aliento.
// Las burbujas devuelven aire y tiempo; las corrientes te arrastran; las almejas solo se abren si les llevas agua.
// Peligros: erizos (caen por tus huecos) y medusas (solo viven en el agua). Guardián: Capitán Tintero, el pulpo:
// vacíale el charco excavando por debajo y, varado, muérdelo. Cerrado (activo: false) hasta que esté su arte.
import { MAR } from '../escenas-mar.js';
const ALIENTO = 7, COLS = 15;
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const vacio = (ctx, c, r) => c >= 0 && c < COLS && ctx.leer(c, r) === 'vacio';

// ¿Hacia qué lado hay una caída alcanzable por esta fila?
function caida(ctx, c, r, d) {
  for (let i = 1; i <= 7; i++) {
    const x = c + d * i;
    if (x < 0 || x >= COLS) return 99;
    const k = ctx.leer(x, r);
    if (k !== 'vacio' && k !== 'agua') return 99;
    if (vacio(ctx, x, r + 1)) return i;
  }
  return 99;
}
const movidas = new Set();
export function fluye(ctx, desde, hasta) {
  movidas.clear();
  const pasa = (c, r, x, y) => { ctx.pon(c, r, 'vacio'); ctx.pon(x, y, 'agua'); movidas.add(y * 99 + x); };
  for (let r = hasta; r >= desde; r--) for (let c = 0; c < COLS; c++) {
    if (ctx.leer(c, r) !== 'agua' || movidas.has(r * 99 + c)) continue;
    if (vacio(ctx, c, r + 1)) { pasa(c, r, c, r + 1); continue; }
    const i = caida(ctx, c, r, -1), d = caida(ctx, c, r, 1);
    if (i === 99 && d === 99) continue;
    const s = i < d ? -1 : d < i ? 1 : (r % 2 ? 1 : -1);
    if (vacio(ctx, c + s, r)) pasa(c, r, c + s, r);
  }
}

const agua = { hp: 0.01, color: '#4ad0f0', alMorder: () => true,
  pinta(g, x, y, s) { g.fillStyle = 'rgba(60,190,230,.55)'; g.fillRect(x, y, s + 0.5, s + 0.5); } };
const corriente = (dir) => ({ hp: 0.01, color: '#8ff0ff', dir, alMorder: () => true,
  pinta(g, x, y, s) {
    g.fillStyle = 'rgba(80,210,240,.4)'; g.fillRect(x, y, s + 0.5, s + 0.5); g.strokeStyle = '#d8ffff'; g.lineWidth = Math.max(1, s * 0.1);
    g.beginPath(); g.moveTo(x + s * (0.5 - 0.2 * dir), y + s * 0.25); g.lineTo(x + s * (0.5 + 0.2 * dir), y + s * 0.5); g.lineTo(x + s * (0.5 - 0.2 * dir), y + s * 0.75); g.stroke();
  } });
const burbuja = { hp: 0.01, color: '#c8fff6', alMorder: () => false,
  alRomper(ctx, c, r) {
    ctx.V.aliento = ALIENTO; ctx.cuenta('burbujas'); ctx.tiempo(0.7 * (ctx.st.pulmon || 1)); ctx.sonido('luz');
    ctx.texto(c + 0.5, r, '+aire', '#8dffb0', 19); ctx.chispas(c + 0.5, r + 0.5, '#c8fff6', 14, 8);
  },
  pinta(g, x, y, s) { g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.4, 0, 7); g.fillStyle = 'rgba(180,250,255,.55)'; g.fill(); g.strokeStyle = '#fff'; g.stroke(); } };
const almeja = { hp: 1, color: '#ff8fa0', alMorder: () => true,     // no se muerde: se abre cuando le llega el agua
  pinta(g, x, y, s) {
    g.fillStyle = '#c86a8a'; g.beginPath(); g.ellipse(x + s / 2, y + s * 0.6, s * 0.48, s * 0.3, 0, 0, 7); g.fill();
    g.fillStyle = '#ffd0dc'; g.beginPath(); g.ellipse(x + s / 2, y + s * 0.45, s * 0.42, s * 0.22, 0, 3.14, 6.28); g.fill();
  } };

const erizo = {
  id: 'erizo', nombre: 'Erizo', r: 0.5,
  porPaso(ctx, e, dt) {
    const c = Math.floor(e.x), r = Math.floor(e.y + 0.55), k = ctx.leer(c, r);
    if (k === 'vacio' || k === 'agua') e.y += (k === 'agua' ? 1.6 : 3.5) * dt;       // cae por tus huecos
  },
  alTocar(ctx, e) {
    e.vivo = false;
    if (ctx.J.furia > 0 || ctx.impulsado() || ctx.st.pinchaErizos) { ctx.gana(12, Math.floor(e.x), Math.floor(e.y), '#ffd0ea'); ctx.cuenta('erizos'); }
    else ctx.dano(2.5, 'erizo');
    ctx.chispas(e.x, e.y, '#c070ff', 12, 8);
  },
  alRoca(ctx, e) { e.vivo = false; ctx.cuenta('aplastados'); ctx.gana(12, Math.floor(e.x), Math.floor(e.y), '#fff06a'); },
};
const medusa = {
  id: 'medusa', nombre: 'Medusa', r: 0.55,
  alCrear(ctx, e) { e.seca = 0; e.vida = 14; },
  porPaso(ctx, e, dt) {
    if ((e.vida -= dt) <= 0) { e.vivo = false; return; }
    if (ctx.leer(Math.floor(e.x), Math.floor(e.y)) !== 'agua') {       // sin agua se queda varada: págatela
      e.y += ctx.leer(Math.floor(e.x), Math.floor(e.y + 0.6)) === 'vacio' ? 3 * dt : 0;
      if ((e.seca += dt) > 1.5) { e.vivo = false; ctx.cuenta('varadas'); ctx.gana(14, Math.floor(e.x), Math.floor(e.y), '#ffb0e8'); ctx.texto(e.x, e.y - 1, '¡varada!', '#ffb0e8', 19); }
      return;
    }
    e.seca = 0;
    const dx = ctx.J.x - e.x, dy = ctx.J.y - e.y, d = Math.hypot(dx, dy) || 1, v = 1.4 * dt;
    e.vx = dx / d; e.vy = dy / d;
    if (ctx.leer(Math.floor(e.x + e.vx * 0.6), Math.floor(e.y)) === 'agua') e.x += e.vx * v;
    if (ctx.leer(Math.floor(e.x), Math.floor(e.y + e.vy * 0.6)) === 'agua') e.y += e.vy * v;
  },
  alTocar(ctx, e) {
    e.vivo = false;
    if (ctx.J.furia > 0 || ctx.impulsado()) ctx.gana(12, Math.floor(e.x), Math.floor(e.y), '#fff06a'); else ctx.dano(2, 'medusa');
    ctx.chispas(e.x, e.y, '#ff9ad2', 12, 8);
  },
  alRoca(ctx, e) { e.vivo = false; ctx.cuenta('aplastados'); ctx.gana(12, Math.floor(e.x), Math.floor(e.y), '#fff06a'); },
};

// El charco del Capitán: cuatro filas de agua entre dos paredes blandas, con un pozo seco a cada lado.
// Rompe una pared (mejor por abajo) y el charco se escapa por el pozo.
function charco(pon, y0) {
  for (let y = -2; y <= 1; y++) { for (let x = 3; x <= 11; x++) pon(x, y0 + y, 'agua'); pon(2, y0 + y, 'tierra'); pon(12, y0 + y, 'tierra'); }
  for (let x = 2; x <= 12; x++) pon(x, y0 + 2, 'dura');
  for (let y = -2; y <= 7; y++) for (const x of [0, 1, 13, 14]) pon(x, y0 + y, 'vacio');
}
const aguaCerca = (ctx, e) => { let n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (ctx.leer(Math.floor(e.x) + x, Math.floor(e.y) + y) === 'agua') n++; return n; };
const pulpo = {
  id: 'pulpo', nombre: 'Capitán Tintero', r: 1.4, filas: 24, energia: 14, vida: 3,
  genera(gen, ini, suelo) { charco(gen.pon, suelo - 10); for (let i = 0; i < 4; i++) gen.pon(gen.ci(), suelo - 2, 'burbuja'); },
  alCrear(ctx, e) { e.inv = 1.5; e.varado = 0; e.y0 = e.y; e.cdCria = 7; },
  porPaso(ctx, e, dt) {
    const J = ctx.J;
    e.inv -= dt;
    if (e.varado > 0) {
      if (ctx.leer(Math.floor(e.x), Math.floor(e.y + 1.2)) === 'vacio') e.y = Math.min(e.y0 + 6, e.y + 5 * dt);
      if ((e.varado -= dt) <= 0) pulpo.rellena(ctx, e);
      return;
    }
    if (e.inv <= 0 && aguaCerca(ctx, e) < 8) {
      e.varado = 4.5 * (1 + ctx.V.fuerza.verde); ctx.cuenta('drenado'); ctx.sonido('guardian'); ctx.sacude(8); ctx.texto(e.x, e.y - 2.5, '¡varado! ¡muérdelo!', '#8ffff0', 26);
      return;
    }
    const dx = limita(J.x, 5, 10) - e.x, v = (1.2 + (e.vidaMax - e.vida) * 0.3) * dt;
    e.vx = Math.sign(dx); e.x += Math.abs(dx) > v ? Math.sign(dx) * v : dx;
    if ((e.cdCria -= dt) <= 0) { e.cdCria = 5 + e.vida; ctx.crea('medusa', 3.5 + ctx.azar() * 8, e.y0); }
  },
  rellena(ctx, e) {
    e.y = e.y0; e.inv = 2;
    charco((c, r, id) => ['tierra', 'vacio', 'agua'].includes(ctx.leer(c, r)) && ctx.pon(c, r, id), Math.round(e.y0));
  },
  pista(ctx, g) {
    if (g.varado > 0) return [g.x, g.y];
    const y = Math.floor(g.y0), lados = [2, 12].sort((a, b) => Math.abs(a - ctx.J.x) - Math.abs(b - ctx.J.x));
    for (const x of lados) for (const fila of [y + 1, y]) if (ctx.leer(x, fila) === 'tierra') return [x + 0.5, fila + 0.5];
    return [lados[0] + 0.5, y - 0.5];
  },
  hiere(ctx, e) {
    e.vida--; e.inv = 3; e.varado = 0;
    ctx.energia(4 * (ctx.V.mundo.estratos[ctx.J.estrato].gasto || 1)); ctx.sacude(12); ctx.chispas(e.x, e.y, '#c070ff', 34, 14); ctx.sonido('guardian'); ctx.emite('guardian_golpe', e.vida);
    ctx.texto(e.x, e.y - 3, e.vida ? '¡zas! ' + (e.vidaMax - e.vida) + '/' + e.vidaMax : '¡a pique!', '#fff27a', 34);
    if (e.vida <= 0) { e.vivo = false; ctx.V.guardian = null; ctx.tiraGuardian(); return; }
    pulpo.rellena(ctx, e);
  },
  alTocar(ctx, e) {
    const fuerte = e.varado > 0 || ctx.J.furia > 0;
    ctx.rebota(e.x, e.y);
    if (e.inv > 0) return;
    if (fuerte) pulpo.hiere(ctx, e); else { ctx.dano(2, 'guardian'); e.inv = 1.2; ctx.texto(e.x, e.y - 3, '¡vacíale el charco!', '#8ffff0', 26); }
  },
};

const bolsa = (gen, cx, cy, id, rx = 2, ry = 1) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (Math.abs(x) / (rx + 0.5) + Math.abs(y) / (ry + 0.5) < 1.2) gen.pon(cx + x, cy + y, id); };

export default {
  id: 'mar', activo: false, nombre: 'Mar Hundido', recomienda: 55, elite: 'erizo', profundo: 560, bifurca: true, premioCorazon: 70000, requiere: { corazon: 'panal' },
  lema: 'El agua sigue tus túneles', musica: 'mar',
  mineral: { id: 'perla', nombre: 'Perla', color: '#ff8fa0' },
  escenas: MAR,
  hallazgos: ['brújula sin norte', 'botella con carta', 'ancla de juguete'],
  atajos: [
    { id: 'mar-atajo1', nombre: 'Sumidero', r: 110, record: 180, coste: { gemas: 2500000, perla: 30 } },
    { id: 'mar-atajo2', nombre: 'Campana de buzo', r: 240, record: 310, coste: { gemas: 6000000, perla: 70 } },
  ],
  estratos: [
    { d: 0, n: 'La Playa Enterrada', tierra: ['#b98e52', '#a87e44', '#9c723c'], dura: '#8f6638', hondo: '#4a2a14', gema: '#7dffd8', g2: '#ff9ad2', val: 22, hp: 16, gasto: 24, rocas: 0.8, vetas: 2.6, geoda: 0.5, mineral: 0.9, charcos: 1.6, erizos: 0.4 },
    { d: 120, n: 'El Arrecife', tierra: ['#327f74', '#2a7068', '#24645e'], dura: '#205a58', hondo: '#062c34', gema: '#7dffd8', g2: '#ff9ad2', val: 26, hp: 22, gasto: 32, rocas: 1.4, vetas: 2.8, geoda: 0.5, mineral: 1.1, charcos: 2, erizos: 0.9 },
    { d: 260, n: 'El Pecio', tierra: ['#2a6286', '#245674', '#1f4c68'], dura: '#1b4266', hondo: '#051d38', gema: '#ff9ad2', g2: '#7dffd8', val: 31, hp: 29, gasto: 42, rocas: 2, vetas: 2.8, geoda: 0.6, mineral: 1.3, charcos: 2.2, erizos: 1.3 },
    { d: 410, n: 'La Fosa', tierra: ['#3a4a80', '#32406e', '#2c3862'], dura: '#26305c', hondo: '#0a0e28', gema: '#7dffd8', g2: '#fff06a', val: 37, hp: 36, gasto: 54, rocas: 2, vetas: 3, geoda: 0.6, mineral: 1.6, charcos: 2.6, erizos: 1.6 },
  ],
  celdas: { agua, corriente: corriente(1), corriente_i: corriente(-1), burbuja, almeja },
  enemigos: [erizo, medusa],
  guardian: pulpo,
  regla: {
    alIniciar(ctx) { ctx.V.aliento = ALIENTO; },
    alGema(ctx, yo, c, r, base) { if (ctx.V.mojada > 0) ctx.gana(base * (ctx.st.perlero ? 0.9 : 0.35), c, r, '#7dffd8'); },
    porPaso(ctx, yo, dt) {
      const J = ctx.J, V = ctx.V, c = Math.floor(J.x), r = Math.floor(J.y), k = ctx.leer(c, r);
      if ((V.cdAgua = (V.cdAgua ?? 0) - dt) <= 0) { V.cdAgua = 0.11; fluye(ctx, r - 16, r + 24); }
      const dir = ctx.celda(c, r).dir || 0;
      if (k === 'agua' || dir) {
        if (!(V.mojada > 0)) ctx.emite('chapuzon', J.x, J.y);
        V.mojada = 1.2; ctx.acelera(ctx.st.nado || 1.3);
        V.nado = (V.nado || 0) + dt; ctx.maximo('nadado', Math.floor(V.nado));
        if (!ctx.st.branquias) V.aliento = (V.aliento ?? ALIENTO) - dt;
      } else { if (V.mojada > 0) V.mojada -= dt; V.aliento = Math.min(ALIENTO, (V.aliento ?? ALIENTO) + 3 * dt); }
      if (dir) {
        if (ctx.st.anclado) ctx.acelera(1.25);
        else { const x = limita(J.x + dir * 4.5 * dt, 0.6, COLS - 0.6); if (!ctx.solida(x, J.y)) J.x = x; }
        const marca = r * 99 + c; if (V.ultCorriente !== marca) { V.ultCorriente = marca; ctx.cuenta('corrientes'); }
      }
      if (V.aliento <= 0) {
        J.e -= dt * 0.8 * (V.mundo.estratos[J.estrato].gasto || 1) * ctx.st.gastoMult;
        if ((V.cdAhogo = (V.cdAhogo ?? 0) - dt) <= 0) { V.cdAhogo = 1.5; ctx.cuenta('ahogos'); ctx.texto(J.x, J.y - 1.4, '¡sal a respirar!', '#ff9ab8', 19); }
      }
      // almejas: se abren cuando les llega el agua
      if ((V.cdAlmeja = (V.cdAlmeja ?? 0) - dt) <= 0) {
        V.cdAlmeja = 0.2;
        for (let y = r - 8; y <= r + 10; y++) for (let x = 0; x < COLS; x++) {
          if (ctx.leer(x, y) !== 'almeja' || ![[1, 0], [-1, 0], [0, -1], [0, 1]].some(([a, b]) => ctx.leer(x + a, y + b) === 'agua')) continue;
          ctx.pon(x, y, 'vacio'); ctx.cuenta('almejas'); ctx.gana(30, x, y, '#ff9ad2'); ctx.tiempo(0.5); ctx.chispas(x + 0.5, y + 0.5, '#ffd0dc', 14, 9); ctx.sonido('raro'); ctx.emite('almeja', x, y);
          if (V.cuenta.almejas % 3 === 1) { ctx.mineral(1, x + 0.5, y, 'regla'); ctx.texto(J.x, J.y - 2, '¡perla!', '#ff8fa0', 26); }
        }
      }
      // erizos y medusas
      const e = V.mundo.estratos[J.estrato];
      if (e.erizos && J.y > 30 && !V.guardian && (V.cdErizo = (V.cdErizo ?? 6) - dt) <= 0) {
        V.cdErizo = 9 / (e.erizos * (1 + 0.2 * V.presion));
        const x = 1 + Math.floor(ctx.azar() * (COLS - 2)), y = r + 7 + Math.floor(ctx.azar() * 4);
        ctx.crea(ctx.leer(x, y) === 'agua' ? 'medusa' : 'erizo', x + 0.5, y + 0.5);
      }
    },
  },
  guarda(ctx, c, r) { for (const [dx, dy] of [[-1, -2], [0, -2], [1, -2], [-1, -1], [0, -1], [1, -1]]) ctx.pon(c + dx, r + dy, 'agua'); },
  primera(gen) {
    for (const [c, r] of [[7, 4], [7, 5], [7, 6]]) gen.pon(c, r, 'gema');
    bolsa(gen, 7, 9, 'agua', 3, 1);
    for (const c of [6, 7, 8]) gen.pon(c, 14, 'almeja');
    gen.pon(3, 12, 'burbuja'); gen.disco(11, 14, 2, 'gema'); gen.pon(2, 7, 'luz');
  },
  genera(gen) {
    const e = gen.estrato, a = gen.azar;
    const n = (v) => Math.floor(v) + (a() < v % 1 ? 1 : 0);
    for (let i = 0; i < n(e.charcos); i++) {
      const x = 3 + a.ent(9), y = gen.ri(); bolsa(gen, x, y, 'agua', 2 + a.ent(2), 1);
      if (a() < 0.6) for (let k = -1; k <= 1; k++) if (a() < 0.7) gen.pon(x + k * 2, y + 4, 'almeja');     // almejas a tiro de agua
      else { gen.veta(x, y + 3, 6); }
    }
    for (let i = 0; i < 2; i++) { const x = 2 + a.ent(11), y = gen.ri(); bolsa(gen, x, y, 'vacio', 1, 0); gen.pon(x, y, 'burbuja'); }   // bolsas de aire
    if (gen.r0 > 40 && a() < 0.7) { const d = a() < 0.5 ? 1 : -1, y = gen.ri(), x = d > 0 ? 2 : 12; for (let i = 0; i < 7; i++) { gen.pon(x + i * d, y, d > 0 ? 'corriente' : 'corriente_i'); if (i % 2) gen.pon(x + i * d, y - 1, 'gema'); } }
  },
};
