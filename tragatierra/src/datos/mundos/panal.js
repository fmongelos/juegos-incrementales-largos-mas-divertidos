// Mundo 3. Regla: cámaras hexagonales de cera que se vuelve a cerrar, y charcos de miel que frenan pero alimentan.
// Peligros: abejas que siguen TU túnel (los rodeos las acercan; la miel las pega) y la cera que se cierra.
// Guardián: La Reina Zángana; solo se la puede morder cuando se queda pegada en la miel.
import { PANAL } from '../escenas.js';
const dentro = (v, a, b) => Math.max(a, Math.min(b, v));

const miel = {
  hp: 0.2, color: '#ffc21a',
  alMorder: (ctx, c, r, quien) => quien !== 'lejos',     // la miel no se come: se atraviesa
};

const abeja = {
  id: 'abeja', nombre: 'Abeja', r: 0.5,
  alCrear(ctx, e) { e.pegada = 0; e.vida = 11; },
  porPaso(ctx, e, dt) {
    const t = ctx.V.rastro;
    if ((e.vida -= dt) <= 0) { e.vivo = false; ctx.cuenta('esquivadas'); return; }
    const enMiel = ctx.leer(Math.floor(e.x), Math.floor(e.y)) === 'miel';
    e.pringue = enMiel ? (e.pringue || 0) + dt : 0;                        // un charco pequeño solo la frena; uno hondo la pega
    if (e.pegada || e.pringue > 1.2) {
      if (!e.pegada) {   // trampa: una abeja pegada paga y devuelve tiempo
        ctx.cuenta('atrapadas'); ctx.tiempo(1); ctx.mineral(1, e.x, e.y - 1.5, 'regla'); ctx.gana(14, Math.floor(e.x), Math.floor(e.y), '#ffd23a'); ctx.texto(e.x, e.y - 1, '¡pegada! +1 s', '#ffd23a', 19);
      }
      e.pegada += dt; return;
    }
    // sigue el rastro: salta al punto más avanzado que tenga a mano (atajo por tus propios rodeos)
    let i = t.length - 1;
    while (i > 0 && (t[i].x - e.x) ** 2 + (t[i].y - e.y) ** 2 > 1.4) i--;
    const meta = i > 0 ? t[Math.min(t.length - 1, i + 1)] : t[0];
    const tx = i >= t.length - 2 ? ctx.J.x : meta.x, ty = i >= t.length - 2 ? ctx.J.y : meta.y;
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1, v = (enMiel ? 2.6 : 5) * dt;
    e.vx = dx / d; e.vy = dy / d;
    if (d > v) { e.x += e.vx * v; e.y += e.vy * v; } else { e.x = tx; e.y = ty; }
  },
  alTocar(ctx, e) {
    e.vivo = false;
    const rebozada = ctx.V.azucar > 0;                       // rebozada en miel no te pueden picar: se quedan pegadas a ti
    if (e.pegada || rebozada || ctx.J.furia > 0 || ctx.impulsado()) { ctx.gana(10 * (ctx.V.dulce || 1), e.x - 0.5, e.y, '#fff06a'); if (rebozada) ctx.cuenta('esquivadas'); }
    else ctx.dano(2.5, 'abeja');
    ctx.chispas(e.x, e.y, '#ffd23a', 12, 8); ctx.sonido('abeja');
  },
  alRoca(ctx, e) { e.vivo = false; ctx.cuenta('aplastados'); ctx.gana(10, e.x - 0.5, e.y, '#fff06a'); },
};

const POZOS = [[3, -5], [11, -5], [3, 4], [11, 4], [7, 7]];
const llena = (pon, cx, cy) => { for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (Math.abs(x) + Math.abs(y) < 2 || x === 0) pon(cx + x, cy + y, 'miel'); };

const reina = {
  id: 'reina', nombre: 'La Reina Zángana', r: 1.6, filas: 24, energia: 11, vida: 3,
  genera(gen, ini, suelo) {
    const cy = suelo - 10;
    for (const [x, y] of POZOS) llena(gen.pon, x, cy + y);
    for (let i = 0; i < 6; i++) gen.pon(gen.ci(), cy - 8 + gen.azar.ent(16), 'luz');
  },
  alCrear(ctx, e) { e.inv = 1.5; e.pegada = 0; e.y0 = e.y; e.cdCria = 6; e.x = 1.8; },
  porPaso(ctx, e, dt) {
    const J = ctx.J;
    e.inv -= dt;
    if (e.pegada > 0) { e.pegada -= dt; return; }
    const c = Math.floor(e.x), r = Math.floor(e.y);
    if (e.inv <= 0 && ctx.leer(c, r) === 'miel') {
      e.pegada = 3.8 * (1 + ctx.V.fuerza.verde); ctx.sonido('guardian');     // 3,8 s reales aunque vaya acelerada ctx.texto(e.x, e.y - 2.5, '¡pegada! ¡muérdela!', '#ffd23a', 26); ctx.sacude(6);
      return;
    }
    const dx = J.x - e.x, dy = J.y - e.y, d = Math.hypot(dx, dy) || 1, v = Math.min(2 + (e.vidaMax - e.vida) * 0.2, 2.6) * dt / (1 + ctx.V.fuerza.verde);     // nunca más rápida que tú
    e.vx = dx / d; e.vy = dy / d; e.x += e.vx * v; e.y = dentro(e.y + e.vy * v, e.y0 - 9, e.y0 + 9);
    const k = ctx.leer(c, r); if (k === 'tierra' || k === 'cera') ctx.pon(c, r, 'vacio');
    if ((e.cdCria -= dt) <= 0) { e.cdCria = 4 + e.vida; ctx.crea('abeja', e.x, e.y); }
  },
  pista(ctx, g) {
    const J = ctx.J;
    if (g.pegada > 0) return [g.x, g.y];
    let mejor = 1e9, pozo = null;
    for (let r = Math.floor(g.y0 - 9); r < g.y0 + 9; r++) for (let c = 1; c < 14; c++) if (ctx.leer(c, r) === 'miel') {
      const d = Math.hypot(c + 0.5 - g.x, r + 0.5 - g.y);
      if (d < mejor && d > 1) { mejor = d; pozo = [c + 0.5, r + 0.5]; }
    }
    if (!pozo) return [J.x < 7.5 ? 13 : 2, J.y];
    const dx = pozo[0] - g.x, dy = pozo[1] - g.y, d = Math.hypot(dx, dy) || 1;
    return [dentro(pozo[0] + (dx / d) * 3, 1, 14), pozo[1] + (dy / d) * 3];
  },
  hiere(ctx, e) {
    e.vida--; e.inv = 3; e.pegada = 0;
    ctx.energia(3 * (ctx.V.mundo.estratos[ctx.J.estrato].gasto || 1)); ctx.sacude(12); ctx.chispas(e.x, e.y, '#ffd23a', 34, 14); ctx.sonido('guardian'); ctx.emite('guardian_golpe', e.vida);
    ctx.texto(e.x, e.y - 3, e.vida ? '¡zas! ' + (e.vidaMax - e.vida) + '/' + e.vidaMax : '¡destronada!', '#fff27a', 34);
    if (e.vida <= 0) { e.vivo = false; ctx.V.guardian = null; ctx.tiraGuardian(); return; }
    e.x = e.x < 7.5 ? 13 : 2; e.y = e.y0;
    for (const [x, y] of POZOS) llena((c, r, id) => ['tierra', 'vacio'].includes(ctx.leer(c, r)) && ctx.pon(c, r, id), x, Math.round(e.y0) + y);
  },
  alTocar(ctx, e) {
    const fuerte = e.pegada > 0 || ctx.J.furia > 0;
    ctx.rebota(e.x, e.y);
    if (e.inv > 0) return;
    if (fuerte) reina.hiere(ctx, e); else { ctx.dano(2, 'guardian'); e.inv = 1.2; ctx.texto(e.x, e.y - 3, '¡llévala a la miel!', '#ffd23a', 26); }
  },
};

export default {
  id: 'panal', nombre: 'El Panal', recomienda: 20, elite: 'abeja', profundo: 640, bifurca: true, premioCorazon: 30000, requiere: { corazon: 'cristal' },
  lema: 'La miel frena, alimenta y atrapa', musica: 'panal',
  mineral: { id: 'jalea', nombre: 'Jalea', color: '#ff7ad0' },
  escenas: PANAL,
  hallazgos: ['abeja de latón', 'cuchara de miel', 'corona diminuta'],
  atajos: [
    { id: 'panal-atajo1', nombre: 'Conducto de cera', r: 110, record: 170, coste: { gemas: 600000, jalea: 30 } },
    { id: 'panal-atajo2', nombre: 'Ascensor de zánganos', r: 230, record: 300, coste: { gemas: 1500000, jalea: 70 } },
  ],
  estratos: [
    { d: 0, n: 'Cera tierna', tierra: ['#c8791a', '#b56c14', '#a86210'], dura: '#8a4a10', hondo: '#4a1d0c', gema: '#fff06a', g2: '#ff6fae', val: 9, hp: 17.55, gasto: 9.61, rocas: 0.8, vetas: 2.4, geoda: 0.5, mineral: 0.9, pozos: 1.8, abejas: 7 },
    { d: 110, n: 'Las Celdillas', tierra: ['#b0600f', '#9e550c', '#924e0a'], dura: '#6e380a', hondo: '#3a1608', gema: '#ffd23a', g2: '#ff6fae', val: 10.5, hp: 57.51, gasto: 14.54, rocas: 1.6, vetas: 2.6, geoda: 0.5, mineral: 1.1, pozos: 2, abejas: 5 },
    { d: 250, n: 'La Guardería', tierra: ['#a04a2a', '#8e4024', '#823a20'], dura: '#5c2410', hondo: '#2e1008', gema: '#ff9ad2', g2: '#fff06a', val: 12, hp: 173.05, gasto: 20.09, rocas: 2, vetas: 2.8, geoda: 0.6, mineral: 1.3, pozos: 2.2, abejas: 3 },
    { d: 390, n: 'Sala del Trono', tierra: ['#7a2e4a', '#6c2840', '#622438'], dura: '#461428', hondo: '#220a14', gema: '#fff06a', g2: '#7dfff0', val: 14, hp: 495, gasto: 27.3, rocas: 2, vetas: 3, geoda: 0.6, mineral: 1.6, pozos: 2.4, abejas: 4 },
  ],
  celdas: {
    // colmena sellada: solo se abre si vas rebozada en miel
    colmena: {
      hp: 1, color: '#ffb02a', alMorder: () => true,     // no se muerde: o la abres rebozada, o pasas de largo
      pinta(g, x, y, s) {
        const hexa = (k) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.lineTo(x + s / 2 + Math.cos(a) * s * k, y + s / 2 + Math.sin(a) * s * k); } g.closePath(); };
        hexa(0.58); g.fillStyle = '#a85a12'; g.fill(); hexa(0.4); g.fillStyle = '#ffcf4a'; g.fill(); g.strokeStyle = '#fff3c0'; g.lineWidth = Math.max(1, s * 0.08); g.stroke();
      },
    },
    miel, cera: { hp: 0.32, color: '#ffe0a0' },
  },
  enemigos: [abeja],
  guardian: reina,
  regla: {
    alGema(ctx, yo, c, r, base) { if (ctx.V.azucar > 0) ctx.gana(base * (ctx.V.dulce || 1) * 1.6, c, r, '#ffd23a'); },     // con azúcar en el cuerpo, cada gema paga de más
    alRomper(ctx, yo, c, r, id) { if (id === 'cera') (ctx.V.ceras ||= []).push({ c, r, t: ctx.V.t + 5 }); },
    porPaso(ctx, yo, dt) {
      const J = ctx.J, c = Math.floor(J.x), r = Math.floor(J.y), V = ctx.V;
      if (ctx.leer(c, r) === 'miel') {
        if (J.furia <= 0 && !ctx.st.sinMiel) ctx.acelera(0.75);
        // subidón: volver a la miel antes de que se pase sube el multiplicador (hasta x3)
        if (!V.enMiel) { V.dulce = V.azucar > 0 ? Math.min(3, (V.dulce || 1) + 1) : 1; if (V.dulce > 1) { ctx.texto(J.x, J.y - 2.4, '¡subidón x' + V.dulce + '!', '#fff27a', 26); ctx.emite('subidon', V.dulce); } ctx.maximo('subidon', V.dulce); }
        V.enMiel = true; V.azucar = 3;
        const i = V.g.idx(c, r);
        if (V.g.hp[i] > 0) { V.g.hp[i] = 0; ctx.tiempo(0.4 * (ctx.st.mielAlimenta || 1)); ctx.gana(14, c, r, '#ffd23a'); ctx.cuenta('miel'); ctx.emite('miel', c, r);
          if (V.cuenta.miel % 9 === 0) ctx.mineral(1, J.x, J.y - 1.8, 'regla'); if (V.cuenta.miel % 4 === 1) ctx.texto(J.x, J.y - 1.4, '+miel', '#8dffb0', 19); }
      }
      else { V.enMiel = false; if (V.azucar > 0) { V.azucar -= dt; ctx.acelera(1.3); } }
      // rebozada en miel, las colmenas que rozas se abren
      if (V.azucar > 0) for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (ctx.leer(x, y) === 'colmena') {
        const k = V.mundo.estratos[J.estrato].val * (V.dulce || 1);
        ctx.pon(x, y, 'vacio'); ctx.cuenta('colmenas'); ctx.gana(4 * k, x, y, '#ffd23a'); ctx.tiempo(0.8); ctx.chispas(x + 0.5, y + 0.5, '#ffd23a', 14, 9); ctx.sonido('luz'); ctx.emite('colmena', x, y);
        if (V.cuenta.colmenas % 4 === 1) { ctx.mineral(1, x + 0.5, y, 'regla'); ctx.texto(J.x, J.y - 2, '¡colmena!', '#ffd23a', 26); }
      }
      // la cera se cierra detrás
      const l = V.ceras;
      if (l) while (l.length && l[0].t <= V.t) {
        const q = l.shift();
        if (Math.hypot(q.c + 0.5 - J.x, q.r + 0.5 - J.y) > 2.6 && ctx.leer(q.c, q.r) === 'vacio') { ctx.pon(q.c, q.r, 'cera'); ctx.emite('cera_cierra', q.c, q.r); }
      }
      // abejas: salen por donde viniste
      const e = V.mundo.estratos[J.estrato];
      if (e.abejas && J.y > 25 && !V.guardian && (V.cdAbeja = (V.cdAbeja ?? e.abejas) - dt) <= 0) {
        V.cdAbeja = e.abejas / (1 + 0.2 * V.presion);
        const p = V.rastro[Math.max(0, V.rastro.length - 9)];
        if (p && Math.hypot(p.x - J.x, p.y - J.y) > 3) { ctx.crea('abeja', p.x, p.y); ctx.sonido('abeja'); }
      }
    },
  },
  guarda(ctx, c, r) { for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]) ctx.pon(c + dx, r + dy, 'cera'); },
  primera(gen) {
    for (const [c, r] of [[7, 4], [7, 5], [7, 6], [8, 7], [8, 8], [7, 9]]) gen.pon(c, r, 'gema');
    for (let c = 2; c <= 12; c++) if (c < 6 || c > 8) gen.pon(c, 11, 'cera');
    llena(gen.pon, 4, 14); gen.disco(10.5, 14, 2, 'gema'); gen.pon(7, 14, 'gorda'); gen.pon(2, 8, 'luz');
  },
  genera(gen) {
    const e = gen.estrato, a = gen.azar;
    const n = (v) => Math.floor(v) + (a() < v % 1 ? 1 : 0);
    // paredes hexagonales de cera con huecos
    for (let r = gen.r0; r < gen.r0 + 16; r++) {
      const fila = Math.floor(r / 6), y = r % 6, des = (fila % 2) * 3;
      for (let c = 0; c < 15; c++) {
        const x = (c + des) % 6;
        const pared = (y === 0 && x >= 1 && x <= 3) || ((y === 1 || y === 5) && (x === 0 || x === 4)) || (y >= 2 && y <= 4 && x === 5) || (y === 3 && x === 5);
        if (pared && a() < 0.75) gen.pon(c, r, 'cera');
      }
    }
    for (let i = 0; i < n(e.pozos); i++) {
      const x = 2 + a.ent(11), y = gen.ri(), lado = x < 7 ? 1 : -1; llena(gen.pon, x, y); llena(gen.pon, x + 2 * lado, y + 1);
      if (gen.r0 > 30 && a() < 0.35) for (let k = 0; k < 3; k++) gen.pon(x + lado * (k - 1), y + 3, 'colmena');     // colmenas a un paso de la miel
    }
  },
};
