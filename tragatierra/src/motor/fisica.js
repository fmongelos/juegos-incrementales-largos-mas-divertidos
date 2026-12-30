// Rocas sueltas y gas. Misma física que el prototipo. Sin asignaciones por paso.
import { COLS } from './mundo.js';

export function creaFisica(V) {
  const { g, reg } = V, ID = reg.ids;
  const temblando = new Int32Array(64).fill(-1), mechas = new Int32Array(96).fill(-1);
  const rocas = Array.from({ length: 40 }, () => ({ v: false, c: 0, y: 0, vy: 0, t: ID.roca, id: 'roca' }));

  function afloja(c, r) {
    const i = g.idx(c, r);
    if (g.tiembla[i] > 0) return;
    const k = temblando.indexOf(-1); if (k < 0) return;
    temblando[k] = i; g.tiembla[i] = 0.55;
  }
  function prende(c, r, s) {
    const i = g.idx(c, r);
    if (g.mecha[i] > 0 && g.mecha[i] <= s) return;
    if (mechas.indexOf(i) < 0) { const k = mechas.indexOf(-1); if (k < 0) return; mechas[k] = i; }
    g.mecha[i] = s;
  }
  const cae = (t) => reg.tipos[t].cae;
  const revisaArriba = (c, r) => { if (cae(g.ver(c, r - 1))) afloja(c, r - 1); };

  function explota(x, y, rad, propia) {
    for (let r = Math.floor(y - rad); r <= y + rad; r++) for (let c = Math.floor(x - rad); c <= x + rad; c++) {
      if ((c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 > rad * rad || !g.hay(c, r)) continue;
      if (g.ver(c, r) === ID.gas) prende(c, r, 0.09); else V.rompe(c, r, 'lejos');
    }
    V.bus.emite('explota', x, y, rad, propia);
    const J = V.J;
    if (!propia && Math.hypot(J.x - x, J.y - y) < rad * 0.7) V.dano(1.2, 'gas');
  }

  function paso(dt) {
    const J = V.J, B = V.bus;
    for (let k = 0; k < mechas.length; k++) {
      const i = mechas[k]; if (i < 0) continue;
      if (g.tipo[i] !== ID.gas) { mechas[k] = -1; g.mecha[i] = 0; continue; }
      if ((g.mecha[i] -= dt) <= 0) {
        mechas[k] = -1; g.mecha[i] = 0; const r = g.filaDe[(i / COLS) | 0], c = i % COLS;
        g.tipo[i] = ID.vacio; B.emite('sucia', c, r);
        explota(c + 0.5, r + 0.5, 2.3, false);
        revisaArriba(c, r);
      }
    }
    for (let k = 0; k < temblando.length; k++) {
      const i = temblando[k]; if (i < 0) continue;
      if (!cae(g.tipo[i])) { temblando[k] = -1; g.tiembla[i] = 0; continue; }
      if ((g.tiembla[i] -= dt) <= 0) {
        temblando[k] = -1; g.tiembla[i] = 0;
        const r = g.filaDe[(i / COLS) | 0], c = i % COLS;
        if (g.ver(c, r + 1) !== ID.vacio) continue;
        for (const q of rocas) if (!q.v) { q.v = true; q.c = c; q.y = r; q.vy = 1; q.t = g.tipo[i]; q.id = reg.tipos[q.t].id; g.tipo[i] = ID.vacio; B.emite('sucia', c, r); B.emite('roca_cae', c, r); revisaArriba(c, r); break; }
      }
    }
    for (const q of rocas) {
      if (!q.v) continue;
      q.vy = Math.min(14, q.vy + 20 * dt); q.y += q.vy * dt;
      if (J.inv <= 0 && Math.abs(J.x - q.c - 0.5) < 0.9 && Math.abs(J.y - q.y - 0.5) < 0.9) {
        q.v = false; B.emite('roca_choca', q.c + 0.5, q.y + 0.5);
        if (J.furia > 0 || V.st.cuernoRoca) V.gana(V.st.rocaGana, q.c, q.y | 0, '#fff');
        else if (V.dano(V.st.golpeRoca * (reg.tipos[q.t].golpe || 1), q.id)) { J.aturd = 0.45; }
        continue;
      }
      // tu túnel es tu arma: la roca que sueltas aplasta lo que haya debajo
      let dado = false;
      for (const e of V.ents) if (e.vivo && e.def.alRoca && Math.abs(e.x - q.c - 0.5) < e.r + 0.4 && Math.abs(e.y - q.y - 0.5) < e.r + 0.4) { e.def.alRoca(V.ctx, e, q.id); dado = true; break; }
      if (dado) { q.v = false; B.emite('roca_choca', q.c + 0.5, q.y + 0.5); continue; }
      const r = Math.floor(q.y) + 1;
      if (g.ver(q.c, r) !== ID.vacio || r >= g.genHasta) {
        q.v = false; const rr = r - 1;
        if (g.ver(q.c, r) === ID.gas) prende(q.c, r, 0.05);
        if (reg.tipos[q.t].rompeAlCaer) { if (g.ver(q.c, r) !== ID.vacio) V.rompe(q.c, r, 'lejos'); B.emite('se_rompe', q.c, rr, q.id); }
        else if (g.pon(q.c, rr, q.t)) { B.emite('sucia', q.c, rr); B.emite('roca_para', q.c, rr); }
      }
    }
  }
  return { paso, afloja, prende, explota, revisaArriba, temblando, mechas, rocas };
}
