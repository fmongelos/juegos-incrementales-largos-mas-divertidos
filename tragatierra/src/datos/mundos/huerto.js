// Mundo 1. Regla: las raíces elásticas te impulsan. Peligros: rocas sueltas y topos ladrones. Guardián: Don Nabo.
import { HUERTO } from '../escenas.js';
const pila = [], vistas = [];

// La raíz entera se parte y te lanza hacia donde miras.
function tensa(ctx, c, r) {
  pila.length = 0; vistas.length = 0; pila.push(c, r);
  let rota = 0;
  while (pila.length && rota < 14) {
    const y = pila.pop(), x = pila.pop();
    if (ctx.leer(x, y) !== 'raiz') continue;
    ctx.rompe(x, y, 'lejos'); rota++;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) pila.push(x + dx, y + dy);
  }
}

const topo = {
  id: 'topo', nombre: 'Topo ladrón', r: 0.7,
  alCrear(ctx, e) { e.botin = 0; e.cd = 0; e.tx = e.x; e.ty = e.y; },
  porPaso(ctx, e, dt) {
    const J = ctx.J, dx = e.x - J.x, dy = e.y - J.y, d = Math.hypot(dx, dy) || 1;
    let vel = 1.8;
    const enTunel = ctx.leer(Math.floor(e.x), Math.floor(e.y)) === 'vacio';   // en tu túnel corre; en tierra cava despacio
    if (d < 4.5) { e.tx = e.x + (dx / d) * 3; e.ty = e.y + (dy / d) * 3; vel = 2.2; if (e.tx < 1 || e.tx > ctx.COLS - 1) e.tx = e.x - Math.sign(dx) * 4; }
    else if ((e.cd -= dt) <= 0) {
      e.cd = 0.5;
      const g = ctx.busca(e.x, e.y, 6, (k) => k.gema);
      if (g) { e.tx = g.c + 0.5; e.ty = g.r + 0.5; } else { e.tx = 1 + ctx.azar() * (ctx.COLS - 2); e.ty = e.y + ctx.azar.entre(-2, 3); }
    }
    const mx = e.tx - e.x, my = e.ty - e.y, m = Math.hypot(mx, my);
    vel *= enTunel ? 1.15 : 0.75;
    if (m > 0.2) { e.vx = mx / m; e.vy = my / m; e.x = Math.max(0.7, Math.min(ctx.COLS - 0.7, e.x + e.vx * vel * dt)); if (!ctx.solida(e.x, e.y + e.vy * 0.5)) e.y += e.vy * vel * dt; }
    const c = Math.floor(e.x), r = Math.floor(e.y), k = ctx.celda(c, r);
    if (k.gema) { ctx.pon(c, r, 'vacio'); e.botin++; ctx.chispas(e.x, e.y, '#ffffff', 3, 4); ctx.sonido('roba'); ctx.emite('topo_roba'); }
    else if (k.id === 'tierra' || k.id === 'dura') ctx.pon(c, r, 'vacio');
  },
  alRoca(ctx, e) { ctx.cuenta('aplastados'); ctx.texto(e.x, e.y - 2, '¡derrumbe!', '#d6ff4a', 26); topo.alTocar(ctx, e); },
  alTocar(ctx, e) {
    e.vivo = false; ctx.cuenta('topos');
    ctx.gana(8 + e.botin * 3, e.x - 0.5, e.y, '#fff27a');
    if (e.botin >= 3) ctx.mineral(1, e.x, e.y - 1);
    ctx.texto(e.x, e.y - 1.2, e.botin ? '¡devuelto!' : '¡cazado!', '#fff', 26);
    ctx.chispas(e.x, e.y, '#c9a27a', 18, 10); ctx.sacude(5); ctx.sonido('topo'); ctx.emite('topo_atrapado');
  },
};

// Raíces que rodean al guardián y vuelven a brotar.
const BROTES = [[-5, -6], [4, -6], [-6, 0], [5, 1], [-3, 5], [2, 5]];
const nabo = {
  id: 'nabo', nombre: 'Don Nabo', r: 2, filas: 24, energia: 7, vida: 3,
  genera(gen, ini, suelo) {
    const cy = suelo - 10;
    for (const [dx, dy] of BROTES) gen.linea(7 + dx, cy + dy, 3, 0.7, 0.7, 'raiz');
    for (let i = 0; i < 4; i++) gen.pon(gen.ci(), cy - 8 + gen.azar.ent(16), 'luz');
    for (let c = 2; c < 13; c += 2) gen.pon(c, cy - 7, 'roca');          // muerde debajo y se le caen encima
  },
  alCrear(ctx, e) { e.vida = 3; e.inv = 1; e.cdRoca = 4; e.cdBrote = 2; e.brote = 0; e.y0 = e.y; },
  porPaso(ctx, e, dt) {
    e.inv -= dt; e.x = ctx.COLS / 2 + Math.sin(e.t * 0.55) * 3.5; e.y = e.y0 + Math.sin(e.t * 1.3) * 0.5;
    const cx = Math.floor(e.x), cy = Math.floor(e.y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (ctx.leer(cx + dx, cy + dy) === 'tierra') ctx.pon(cx + dx, cy + dy, 'vacio');
    if ((e.cdRoca -= dt) <= 0 && Math.abs(ctx.J.y - e.y) < 14) { e.cdRoca = 2 + e.vida * 0.6; ctx.tiraRoca(ctx.J.x + ctx.azar.entre(-2, 2), ctx.J.y - 9); }
    if ((e.cdBrote -= dt) <= 0) {
      e.cdBrote = 1.6; const [dx, dy] = BROTES[e.brote++ % BROTES.length], bx = 7 + dx, by = Math.round(e.y0) + dy;
      for (let i = 0; i < 3; i++) if (Math.hypot(ctx.J.x - bx - i, ctx.J.y - by - i) > 2) ctx.pon(bx + i, by + i, 'raiz');
    }
  },
  // dónde debería ir quien juega bien (lo usan los bots y puede usarlo una flecha de ayuda)
  pista(ctx, G) {
    const J = ctx.J;
    if (ctx.impulsado() || J.furia > 0) return [G.x, G.y];
    let mejor = 1e9, meta = [G.x < 7.5 ? 13 : 2, G.y - 7];
    for (let r = Math.floor(G.y - 11); r < G.y + 9; r++) for (let c = 0; c < 15; c++) if (ctx.leer(c, r) === 'raiz') {
      const dg = Math.hypot(c + 0.5 - G.x, r + 0.5 - G.y), d = Math.hypot(c + 0.5 - J.x, r + 0.5 - J.y) + dg * 0.6;
      if (dg > G.r + 1.5 && d < mejor) { mejor = d; meta = [c + 0.5, r + 0.5]; }
    }
    return meta;
  },
  hiere(ctx, e) {
    e.vida--; e.inv = 1;
    ctx.energia(2 * (ctx.V.mundo.estratos[ctx.J.estrato].gasto || 1)); ctx.sacude(12); ctx.chispas(e.x, e.y, '#ffd0ea', 30, 14); ctx.sonido('guardian'); ctx.emite('guardian_golpe', e.vida);
    ctx.texto(e.x, e.y - 3, e.vida ? '¡toma! ' + (e.vidaMax - e.vida) + '/' + e.vidaMax : '¡KO!', '#fff27a', 34);
    if (e.vida <= 0) { e.vivo = false; ctx.V.guardian = null; ctx.tiraGuardian(); }
  },
  alRoca(ctx, e) { if (e.inv <= 0) { ctx.cuenta('derrumbes'); nabo.hiere(ctx, e); } },
  alTocar(ctx, e) {
    const J = ctx.J, dx = J.x - e.x, dy = J.y - e.y, d = Math.hypot(dx, dy) || 1;
    const fuerte = ctx.impulsado() || J.furia > 0;
    J.x = Math.max(0.6, Math.min(ctx.COLS - 0.6, e.x + (dx / d) * (e.r + J.rad + 0.8))); J.y = e.y + (dy / d) * (e.r + J.rad + 0.8);
    if (e.inv > 0) return;
    if (!fuerte) { ctx.dano(2, 'guardian'); ctx.texto(e.x, e.y - 3, '¡usa una raíz!', '#d6ff4a', 26); e.inv = 0.6; return; }
    for (const b of ctx.V.impulsos) b.t = 0;
    nabo.hiere(ctx, e);
  },
};

export default {
  id: 'huerto', nombre: 'El Huerto', recomienda: 70, elite: 'topo', profundo: 480, bifurca: true, premioCorazon: 2000,
  lema: 'Las raíces elásticas te lanzan', musica: 'huerto', paleta: { cielo: ['#2b1d6e', '#e8679b', '#ffc56b'], colinas: ['#6b3b8f', '#3f8f52'], cesped: ['#6fdc3c', '#4bb52a'] },
  mineral: { id: 'ambar', nombre: 'Ámbar', color: '#ffb02e' },
  escenas: HUERTO,
  hallazgos: ['regadera', 'llave vieja', 'dedal'],
  atajos: [
    { id: 'huerto-atajo1', nombre: 'Tobogán de raíces', r: 100, record: 150, coste: { gemas: 4000, ambar: 30 } },
    { id: 'huerto-atajo2', nombre: 'Pozo del tejón', r: 200, record: 260, coste: { gemas: 10000, ambar: 70 } },
  ],
  estratos: [
    { d: 0, n: 'El Huerto', tierra: ['#c47a3e', '#b36b37', '#a86034'], dura: '#7c5a50', hondo: '#4a2720', gema: '#5dff8a', g2: '#ffe14d', val: 1, hp: 1.16, gasto: 1.16, rocas: 2, raices: 1.4, topos: 0.2, mineral: 0.8 },
    { d: 80, n: 'Raizal', tierra: ['#a8663a', '#94562f', '#874c2b'], dura: '#5c5a30', hondo: '#33291a', gema: '#d6ff4a', g2: '#fff1a8', val: 1.1, hp: 2.68, gasto: 2.55, rocas: 2.5, raices: 3.4, topos: 0.4, mineral: 1.1 },
    { d: 180, n: 'Pedregal', tierra: ['#d8693f', '#c65935', '#b84d33'], dura: '#8d3440', hondo: '#521a20', gema: '#ffd23a', g2: '#59f3ff', val: 1.25, hp: 4.97, gasto: 4.66, rocas: 6.5, raices: 2, topos: 0.55, mineral: 1.3 },
    { d: 300, n: 'La Despensa', tierra: ['#8a4a86', '#763c78', '#68356e'], dura: '#3d2350', hondo: '#2a1036', gema: '#ff8df0', g2: '#7dfff0', val: 1.4, hp: 8.28, gasto: 7.56, rocas: 4.5, raices: 2.6, topos: 0.75, mineral: 1.6, vetas: 3.5 },
  ],
  celdas: {
    raiz: {
      hp: 0.05, color: '#c9e070',
      alMorder(ctx, c, r, quien) {
        if (quien !== undefined) return true;         // los aliados no tiran de las raíces
        tensa(ctx, c, r);
        ctx.V.cadena = ctx.V.t - (ctx.V.ultimaRaiz ?? -9) < 1.8 ? ctx.V.cadena + 1 : 1; ctx.V.ultimaRaiz = ctx.V.t;
        ctx.cuenta('impulsos'); ctx.maximo('cadena', ctx.V.cadena);
        if (ctx.V.cuenta.impulsos <= 24) ctx.tiempo(0.45);        // tensar raíces alarga el viaje: merece desviarse
        if (ctx.V.cadena >= 2) {                                   // y encadenarlas paga, también en ámbar
          ctx.gana(10 * Math.min(6, ctx.V.cadena), c, r, '#d6ff4a'); ctx.mineral(1, ctx.J.x, ctx.J.y - 1, 'regla');
        }
        ctx.impulsa({ seg: 0.7, vel: 2.2, rad: 0.35, fuerza: 8 });
        ctx.sonido('raiz'); ctx.sacude(4); ctx.chispas(ctx.J.x, ctx.J.y, '#d6ff4a', 10, 9);
        return true;
      },
      // dibujo: brazo leñoso que enlaza con las raíces vecinas
      pinta(q, x, y, s, vecina) {
        q.lineCap = 'round';
        for (const [ancho, color] of [[0.56, '#2c3a10'], [0.38, '#8fae2e'], [0.12, '#d9f26a']]) {
          q.strokeStyle = color; q.lineWidth = s * ancho; q.beginPath();
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && vecina(dx, dy)) { q.moveTo(x + s / 2, y + s / 2); q.lineTo(x + s * (0.5 + dx * 0.5), y + s * (0.5 + dy * 0.5)); n++; }
          if (!n) { q.moveTo(x + s * 0.3, y + s * 0.3); q.lineTo(x + s * 0.7, y + s * 0.7); }
          q.stroke();
        }
      },
    },
  },
  enemigos: [topo],
  guardian: nabo,
  regla: {
    // tirachinas: lo que comes volando paga doble
    alGema(ctx, yo, c, r, base) { if (ctx.V.impulsos[0].t > 0) ctx.gana(base, c, r, '#d6ff4a'); },
  },
  primera(gen) { // primera pantalla: veta guiada, una raíz y unas piedras para aprender sin leer
    for (const [c, r] of [[7, 4], [7, 5], [7, 6], [8, 7], [8, 8], [9, 9], [8, 10], [7, 11], [6, 11], [5, 12], [5, 13]]) gen.pon(c, r, 'gema');
    gen.pon(5, 14, 'gorda');
    gen.veta(2, 7, 5); gen.veta(12, 6, 5);
    gen.disco(10.5, 14, 2, 'gema');
    gen.linea(7, 14, 5, -1, -0.6, 'raiz');
    gen.pon(2, 13, 'luz'); gen.pon(12, 9, 'roca'); gen.pon(13, 9, 'roca');
  },
  genera(gen) {
    const e = gen.estrato, a = gen.azar;
    const raices = Math.floor(e.raices) + (a() < e.raices % 1 ? 1 : 0);
    for (let i = 0; i < raices; i++) { const c = gen.ci(), r = gen.ri(); gen.linea(c, r, 4 + a.ent(3), c < 7 ? 0.75 : -0.75, 0.7, 'raiz'); }
    if (gen.r0 > 20 && a() < e.topos) gen.aparece('topo', gen.ci() + 0.5, gen.ri() + 0.5);
  },
};
