// Jugadores simulados sobre el motor real. Deterministas: misma semilla, mismo viaje.
//   node tools/bot.mjs [viajes]
import { creaViaje, PASO } from '../src/motor/viaje.js';
import { creaAzar } from '../src/motor/azar.js';
import { SIGUIENTE } from '../src/datos/mundos/cristal.js';

const VALOR = { gema: 1, gorda: 5, luz: 7, raro: 14, mineral: 9, huevo: 40, raiz: 6, roca: -2, muro: -1,
  cofre_madera: 25, cofre_hierro: 30, cofre_cristal: 40, cristal_r: 1, cristal_v: 1, cristal_a: 1, cristal_negro: -4, estalactita: -1.5, miel: -0.3, cera: -0.25, sello: 0, colmena: 0,
  agua: 0, corriente: 0, corriente_i: 0, burbuja: 6, almeja: 1 };
const CRISTAL = /^cristal_[rva]$/;

// Tamaño (hasta 30) de la veta de cada cristal cercano; cada veta se recorre una sola vez.
function vetas(nombre, desde, hasta) {
  const de = new Map();
  for (let r = desde; r <= hasta; r++) for (let c = 0; c < 15; c++) {
    const id = nombre(c, r);
    if (!CRISTAL.test(id) || de.has(c + r * 99)) continue;
    const q = [c, r], suyas = [c + r * 99]; de.set(c + r * 99, 0);
    while (q.length && suyas.length < 30) {
      const y = q.pop(), x = q.pop();
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = x + dx + (y + dy) * 99; if (!de.has(k) && nombre(x + dx, y + dy) === id) { de.set(k, 0); suyas.push(k); q.push(x + dx, y + dy); } }
    }
    for (const k of suyas) de.set(k, suyas.length);
  }
  return de;
}

const cerca = (nombre, c, r, que) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([x, y]) => nombre(c + x, r + y) === que);

// ¿Hay piedra madre o un sello entre la boca y la meta?
function tapado(V, x, y) {
  const J = V.J, n = Math.ceil(Math.hypot(x - J.x, y - J.y) * 2);
  for (let i = 1; i <= n; i++) { const c = Math.floor(J.x + ((x - J.x) * i) / n), r = Math.floor(J.y + ((y - J.y) * i) / n); if (V.reg.tipos[V.g.ver(c, r)].solida) return true; }
  return false;
}

// ciego=true: juega igual en todos los mundos, sin hacer caso de la regla (para medir cuánto pesa la regla).
function bueno(V, ciego) {
  const J = V.J, g = V.g, tipos = V.reg.tipos;
  let ox = J.x, oy = J.y + 4;
  const nombre = (c, r) => tipos[g.ver(c, r)].id;
  const G = V.guardian;
  if (G) {
    [ox, oy] = G.def.pista(V.ctx, G);
  } else {
    let mejor = -1e9;
    V.colmenaCerca = false;
    for (let r = Math.floor(J.y) - 2; r <= J.y + 9 && !V.colmenaCerca; r++) for (let c = 0; c < 15; c++) if (nombre(c, r) === 'colmena') { V.colmenaCerca = true; break; }
    const tam = ciego ? null : vetas(nombre, Math.floor(J.y) - 3, Math.floor(J.y) + 9);
    const como = V.como || {};
    for (let r = Math.floor(J.y) - 3; r <= J.y + 9; r += 1) for (let c = 0; c < 15; c++) {
      let v = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += (ciego && nombre(c + dx, r + dy) === 'raiz' ? 0 : VALOR[nombre(c + dx, r + dy)] || 0) * (dx || dy ? 0.35 : 1);
      const id = nombre(c, r), miel = id === 'miel';
      if (V.mundo.id === 'mar' && !ciego) {
        if (id === 'burbuja' && V.aliento < 3) v += 30;
        // regar: abrir la tierra que separa el agua de una almeja
        if (id === 'tierra' && nombre(c, r - 1) === 'agua' && [1, 2, 3, 4].some((k) => nombre(c, r + k) === 'almeja' || nombre(c - 2, r + k) === 'almeja' || nombre(c + 2, r + k) === 'almeja')) v += 8;
        if (V.aliento < 1.5 && id === 'agua') v -= 6;
      }
      if (!ciego) {
        // maestría: cantar otro color junto a una geoda sellada; rebozarse y abrir colmenas
        if (V.res?.arpegio >= 2 && SIGUIENTE[V.res.ultimo] === id && cerca(nombre, c, r, 'sello')) v += 14;
        if (V.azucar > 0.6 && cerca(nombre, c, r, 'colmena')) v += 6;
        if (miel && !(V.azucar > 0.6) && V.colmenaCerca) v += 3;
      }
      if (!ciego && V.res?.q.length && CRISTAL.test(id)) continue;      // ya está sonando
      if (!ciego && !(miel && r < J.y)) {
        // cristal: apuntar a la veta grande. miel: merece la pena con poca energía o con abejas detrás
        if (CRISTAL.test(id)) v += Math.min(20, tam.get(c + r * 99) || 0) * (r < J.y ? 0.05 : 0.22) * (V.res?.ultimo && SIGUIENTE[V.res.ultimo] === id ? 3 : 1);
        if (miel) v += (g.hp[g.idx(c, r)] > 0 ? (J.e < J.emax * 0.5 ? 3 : 1.2) : 0) + (V.azucar > 0 && V.azucar < 1.8 && !V.enMiel ? 4 : 0);
        if (miel && V.ents.some((e) => e.tipo === 'abeja' && !e.pegada && Math.abs(e.y - J.y) < 9)) v += 3;
      } else if (CRISTAL.test(id) || miel) v = CRISTAL.test(id) ? v : 0;
      if (como.dieta && /gema|gorda/.test(id)) v = -1;
      if (como.dieta && (id === 'tierra' || id === 'vacio')) v = 0.6;
      if (como.raiz === false && id === 'raiz') v = -3;
      if (como.sinMiel && id === 'miel') v = -5;
      if (como.sinMiel && id === 'tierra') v = Math.max(v, 0.5);
      if (como.cuida && /roca|estalactita|cristal_negro/.test(id)) v = -3;
      if (como.veta && CRISTAL.test(id) && (V.res?.n || (vetas(nombre, r, r).get(c + r * 99) || 0) > como.veta - 3)) v = -4;
      if (v <= 0.3 || tapado(V, c + 0.5, r + 0.5)) continue;
      const d = Math.hypot(c + 0.5 - J.x, r + 0.5 - J.y);
      const p = v / (d + 2.5) + (r + 0.5 - J.y) * 0.035;
      if (p > mejor && d > 0.8) { mejor = p; ox = c + 0.5; oy = r + 0.5; }
    }
    if (mejor < 0.2) { ox = 7.5 + Math.sin(V.t) * 5; oy = J.y + 5; }
    // contra un techo macizo: rodearlo
    if (tapado(V, J.x, J.y + 1.6)) { let paso = 0; for (let k = 1; k < 8 && !paso; k++) for (const s of [1, -1]) if (!paso && J.x + s * k > 0.6 && J.x + s * k < 14.4 && !V.reg.tipos[g.ver(Math.floor(J.x + s * k), Math.floor(J.y + 1.6))].solida) paso = s * k; ox = J.x + paso; oy = J.y; }
    for (const e of V.ents) if ((e.tipo === 'topo' || e.pegada > 0) && Math.hypot(e.x - J.x, e.y - J.y) < 6) { ox = e.x; oy = e.y; }
    // bocas: la arriesgada si queda energía
    for (const b of g.bifurcaciones) if (J.y > b.r - 9 && J.y < b.r + 1) {
      const lado = como.boca === 'riesgo' ? b.riesgo : como.boca === 'seguro' ? 1 - b.riesgo : J.e > J.emax * 0.35 ? b.riesgo : 1 - b.riesgo;
      ox = lado ? 11.5 : 3.5; oy = b.r + 2;
      if (Math.abs(J.x - ox) > 2.3 && J.y > b.r - 3) oy = J.y;
    } else if (J.y >= b.r + 1 && J.y < b.r + 16 && (ox < 7.5) !== (J.x < 7.5)) { ox = J.x; oy = Math.max(oy, J.y + 4); }
  }
  if (!G) {
    const como = V.como || {};
    // subir: de vez en cuando, un buen rato hacia arriba por su propio túnel
    if (como.sube && V.t % 7 < 2.2 && J.e > 8) return [J.x + Math.sin(V.t) * 2, J.y - 6];
    if (como.busca === 'topo') { const e = V.ents.find((x) => x.tipo === 'topo'); if (e && Math.hypot(e.x - J.x, e.y - J.y) < 11) return [e.x, e.y]; }
    // cámara oculta: pasar por debajo y entrar subiendo
    if (como.busca === 'porAbajo') { const s = V.escenas?.find((x) => x.fila > 0 && !x.abajo && x.def.id.endsWith('escondite')); if (s && Math.abs(s.fila + 4 - J.y) < 12) { const fondo = s.fila + s.def.mapa.length + 1.5; if (s.entra === undefined && J.y > fondo - 0.8 && Math.abs(J.x - 7.5) < 1.5) s.entra = true; if (!s.entra) return Math.abs(J.x - 7.5) > 5 || J.y > fondo - 1 ? [7.5, fondo] : [J.x < 7.5 ? 1 : 14, J.y + 3]; return [7.5, s.fila + 3]; } }
  }
  return [ox, oy];
}

export function creaBot(tipo, semilla = 1, ciego = false) {
  const azar = creaAzar(semilla * 7919 + 1);
  let n = 0, meta = [7.5, 6], rel = [0, 4], suelta = false;
  return (V) => {
    const J = V.J;
    n++;
    if (tipo === 'nada') { if (V.fase === 'listo') { V.apunta(J.x, J.y + 4); } V.suelta(); return; }
    if (tipo === 'quieto') { V.apunta(J.x, J.y + 4); return; }
    if (tipo === 'normal') {   // reacciona a ~0,5 s, con la puntería suelta y una de cada cuatro veces sin plan
      if (n % 30 === 1) { meta = bueno(V, ciego).map((v) => v + azar.entre(-2, 2)); if (!V.guardian && azar() < 0.25) meta = [azar.entre(1, 14), J.y + azar.entre(1, 7)]; V.mueveDedo(); }
      if (V.carga >= 1 && azar() < 0.05) V.usaHabilidad();
    } else if (tipo === 'bueno') {
      if (n % 9 === 1) { meta = bueno(V, ciego); V.mueveDedo(); }
      if (V.carga >= 1 && (!V.guardian || V.cfg.personaje.id !== 'mordi' || Math.hypot(V.guardian.x - J.x, V.guardian.y - J.y) < 9)) V.usaHabilidad();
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

export function juega(cfg, tipo, ciego = false, gustos = ['mandibula', 'olfato', 'estomago', 'ritmo', 'dientes', 'brasa', 'sifon', 'patas', 'eco', 'antimiel', 'piel', 'caparazon', 'gula', 'manadita', 'cola']) {
  const V = creaViaje(cfg), bot = creaBot(tipo, cfg.semilla, ciego);
  V.como = cfg.como;
  if (cfg.como?.mut) gustos = [...cfg.como.mut, ...gustos];
  if (cfg.como?.hab === false) V.usaHabilidad = () => false;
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

// node tools/bot.mjs regla <mundo> : mismo perfil y semillas, haciendo caso o no de la regla del mundo
if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === 'regla') {
  const { default: datos } = await import('../src/datos/index.js');
  const { nuevoPerfil, configViaje } = await import('../src/meta/progreso.js');
  const id = process.argv[3] || 'cristal', nivel = process.argv[4] !== undefined ? +process.argv[4] : 1;
  for (const ciego of [false, true]) {
    let ab = 0, es = 0, g = 0, d = 0, t = 0, extra = 0, N = 40;
    for (let i = 1; i <= N; i++) {
      const p = nuevoPerfil(); p.huevos = [];
      // los mundos anteriores, ya mejorados (3 niveles); el propio, al nivel pedido
      const orden = ['huerto', 'cristal', 'panal'];
      for (const n of datos.ARBOL) { const k = orden.indexOf(n.mundo || 'huerto'), aqui = orden.indexOf(id); if (k <= aqui) p.arbol[n.id] = Math.min(n.max, k < aqui ? 3 : nivel); }
      const r = juega(configViaje(p, datos, { mundo: id, semilla: i }), 'bueno', ciego);
      ab += (r.cuenta.geodas || 0) + (r.cuenta.colmenas || 0); es += r.cuenta.escenas || 0; g += r.gemas; d += r.prof; t += r.dur; extra += { huerto: r.cuenta.impulsos, cristal: r.cuenta.resonancia, panal: r.cuenta.miel }[id];
    }
    console.log(id, ciego ? 'sin usar la regla' : 'usando la regla ', `gemas/s ${(g / t).toFixed(1)} · prof ${(d / N) | 0} m · ${(t / N).toFixed(0)} s · ${{ huerto: 'raíces', cristal: 'veta máx', panal: 'miel' }[id]} ${(extra / N).toFixed(1)} · abiertos ${(ab / N).toFixed(1)} · escenas ${(es / N).toFixed(1)}`);
  }
} else if (import.meta.url === `file://${process.argv[1]}`) {
  const { default: datos } = await import('../src/datos/index.js');
  const { nuevoPerfil, configViaje } = await import('../src/meta/progreso.js');
  const N = +process.argv[2] || 10;
  for (const tipo of ['bueno', 'normal', 'torpe', 'quieto', 'nada']) {
    const t = { prof: 0, gemas: 0, dur: 0, mineral: 0, comido: 0, aliado: 0, muta: 0, golpes: 0 };
    for (let i = 1; i <= N; i++) {
      const p = nuevoPerfil(); p.aliados.miga = { nivel: 1, formas: {} }; p.equipo = ['miga']; p.huevos = [];
      const r = juega(configViaje(p, datos, { semilla: i }), tipo);
      t.prof += r.prof; t.gemas += r.gemas; t.dur += r.dur; t.mineral += r.mineral; t.comido += r.comido; t.aliado += r.comidoAliado; t.muta += r.cuenta.mutaciones; t.golpes += r.cuenta.golpes;
    }
    console.log(tipo.padEnd(7), `prof ${(t.prof / N) | 0} m · ${(t.gemas / N) | 0} gemas · ${(t.dur / N).toFixed(0)} s · ámbar ${(t.mineral / N).toFixed(1)} · mutaciones ${(t.muta / N).toFixed(1)} · golpes ${(t.golpes / N).toFixed(1)} · aliados ${(100 * t.aliado / Math.max(1, t.comido)).toFixed(0)} %`);
  }
}
