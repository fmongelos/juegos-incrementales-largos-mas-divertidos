// Jugadores simulados sobre el motor real. Deterministas: misma semilla, mismo viaje.
//   node tools/bot.mjs [viajes]
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { creaAzar } from '../src/motor/azar.js';

const VALOR = { gema: 1, gorda: 5, luz: 7, raro: 14, mineral: 9, huevo: 40, raiz: 1.5, roca: -2, muro: -1 };

function bueno(V) {
  const J = V.J, g = V.g, tipos = V.reg.tipos;
  let ox = J.x, oy = J.y + 4;
  const nombre = (c, r) => tipos[g.ver(c, r)].id;
  const G = V.guardian;
  if (G) {
    const hacia = () => [G.x, G.y];
    if (V.ctx.impulsado() || J.furia > 0) [ox, oy] = hacia();
    else { // ir a una raíz por el lado contrario al guardián
      let mejor = 1e9;
      for (let r = Math.floor(G.y - 11); r < G.y + 9; r++) for (let c = 0; c < 15; c++) if (nombre(c, r) === 'raiz') {
        const dg = Math.hypot(c + 0.5 - G.x, r + 0.5 - G.y), d = Math.hypot(c + 0.5 - J.x, r + 0.5 - J.y) + dg * 0.6;
        if (dg > G.r + 1.5 && d < mejor) { mejor = d; ox = c + 0.5; oy = r + 0.5; }
      }
      if (mejor === 1e9) { ox = G.x < 7.5 ? 13 : 2; oy = G.y - 7; }
    }
  } else {
    let mejor = -1e9;
    for (let r = Math.floor(J.y) - 3; r <= J.y + 9; r += 1) for (let c = 0; c < 15; c++) {
      let v = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += (VALOR[nombre(c + dx, r + dy)] || 0) * (dx || dy ? 0.35 : 1);
      if (v <= 0.3) continue;
      const d = Math.hypot(c + 0.5 - J.x, r + 0.5 - J.y);
      const p = v / (d + 2.5) + (r + 0.5 - J.y) * 0.035;
      if (p > mejor && d > 0.8) { mejor = p; ox = c + 0.5; oy = r + 0.5; }
    }
    if (mejor < 0.2) { ox = 7.5 + Math.sin(V.t) * 5; oy = J.y + 5; }
    for (const e of V.ents) if (e.tipo === 'topo' && Math.hypot(e.x - J.x, e.y - J.y) < 6) { ox = e.x; oy = e.y; }
    // bocas: la arriesgada si queda energía
    for (const b of g.bifurcaciones) if (J.y > b.r - 9 && J.y < b.r + 1) {
      const lado = J.e > J.emax * 0.35 ? b.riesgo : 1 - b.riesgo;
      ox = lado ? 11.5 : 3.5; oy = b.r + 2;
      if (Math.abs(J.x - ox) > 2.3 && J.y > b.r - 3) oy = J.y;
    } else if (J.y >= b.r + 1 && J.y < b.r + 16 && (ox < 7.5) !== (J.x < 7.5)) { ox = J.x; oy = Math.max(oy, J.y + 4); }
  }
  return [ox, oy];
}

export function creaBot(tipo, semilla = 1) {
  const azar = creaAzar(semilla * 7919 + 1);
  let n = 0, meta = [7.5, 6], rel = [0, 4], suelta = false;
  return (V) => {
    const J = V.J;
    n++;
    if (tipo === 'nada') { if (V.fase === 'listo') { V.apunta(J.x, J.y + 4); } V.suelta(); return; }
    if (tipo === 'quieto') { V.apunta(J.x, J.y + 4); return; }
    if (tipo === 'bueno') {
      if (n % 9 === 1) { meta = bueno(V); V.mueveDedo(); }
      if (V.carga >= 1 && (!V.guardian || Math.hypot(V.guardian.x - J.x, V.guardian.y - J.y) < 9)) V.usaHabilidad();
    } else { // torpe: reacciona tarde, va sin plan y a veces levanta el dedo
      if (n % 45 === 1) {
        suelta = azar() < 0.1;
        if (V.guardian) meta = bueno(V);
        else if (azar() < 0.45) meta = bueno(V).map((v) => v + azar.entre(-2.5, 2.5));
        else meta = [azar.entre(1, 14), J.y + azar.entre(-1, 7)];
        V.mueveDedo();
      }
      if (V.carga >= 1 && azar() < 0.01) V.usaHabilidad();
      if (suelta) { V.suelta(); if (V.fase !== 'listo') return; }
    }
    V.apunta(meta[0], meta[1]);
  };
}

export function juega(cfg, tipo, gustos = ['mandibula', 'olfato', 'estomago', 'ritmo', 'dientes', 'patas', 'eco', 'caparazon']) {
  const V = creaViaje(cfg), bot = creaBot(tipo, cfg.semilla);
  let pasos = 0;
  while (V.fase !== 'fin' && pasos++ < 60 * 600) {
    if (V.fase === 'mutacion') {
      let k = 0, mejor = 99;
      V.opciones.forEach((o, i) => { const p = gustos.indexOf(o.id); if (p >= 0 && p < mejor) { mejor = p; k = i; } });
      V.elige(tipo === 'torpe' ? 0 : k);
    }
    bot(V);
    V.paso(PASO);
  }
  const r = V.resumen();
  r.colgado = V.fase !== 'fin';
  return r;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { default: datos } = await import('../src/datos/index.js');
  const { nuevoPerfil, configViaje } = await import('../src/meta/progreso.js');
  const N = +process.argv[2] || 10;
  for (const tipo of ['bueno', 'torpe', 'quieto', 'nada']) {
    const t = { prof: 0, gemas: 0, dur: 0, mineral: 0, comido: 0, aliado: 0, muta: 0, golpes: 0 };
    for (let i = 1; i <= N; i++) {
      const p = nuevoPerfil(); p.aliados.miga = { nivel: 1, formas: {} }; p.equipo = ['miga']; p.huevos = [];
      const r = juega(configViaje(p, datos, { semilla: i }), tipo);
      t.prof += r.prof; t.gemas += r.gemas; t.dur += r.dur; t.mineral += r.mineral; t.comido += r.comido; t.aliado += r.comidoAliado; t.muta += r.cuenta.mutaciones; t.golpes += r.cuenta.golpes;
    }
    console.log(tipo.padEnd(7), `prof ${(t.prof / N) | 0} m · ${(t.gemas / N) | 0} gemas · ${(t.dur / N).toFixed(0)} s · ámbar ${(t.mineral / N).toFixed(1)} · mutaciones ${(t.muta / N).toFixed(1)} · golpes ${(t.golpes / N).toFixed(1)} · aliados ${(100 * t.aliado / Math.max(1, t.comido)).toFixed(0)} %`);
  }
}
