// Partida completa de completista: viaja, compra, abre, equipa, fabrica, gira, reclama, persigue misiones.
import datos from '../src/datos/index.js';
import * as P from '../src/meta/progreso.js';
import * as B from '../src/meta/botin.js';
import * as R from '../src/meta/ruleta.js';
import * as Z from '../src/meta/bazar.js';
import * as L from '../src/meta/logros.js';
import * as M from '../src/meta/museo.js';
import * as AS from '../src/meta/aspectos.js';
import { juega } from './bot.mjs';
import { writeFileSync } from 'node:fs';
const SAL = process.env.SALIDA || '.';
// prueba de precios sin tocar los datos: COSTE=gemas,mineral
if (process.env.COSTE) { const [g, m] = process.env.COSTE.split(',').map(Number); for (const n of datos.ARBOL) if (n.mundo) { n.gemas = Math.round(n.gemas * g); n.ambar = Math.round(n.ambar * m); } else { n.gemas = Math.round(n.gemas * Math.sqrt(g)); n.ambar = Math.round(n.ambar * Math.sqrt(m)); } }
if (process.env.DURO) { const d = +process.env.DURO; for (const m of datos.MUNDOS.slice(1)) for (const e of m.estratos) { e.gasto *= d; e.hp = (e.hp ?? 1) * d; } }
const tipo = process.argv[2] || 'normal', semilla = +process.argv[3] || 1, MAXH = +process.argv[4] || 25, MENU = 15;
const p = P.nuevoPerfil(); p.semilla = semilla * 40503 + 1; p.botin.porDefecto = 'chatarra';
const log = []; let tiempo = 0; const hitos = {}; const hito = (k) => { if (!hitos[k]) hitos[k] = { viaje: p.viajes, h: +(tiempo / 3600).toFixed(2) }; };
const orden = ['huerto', 'cristal', 'panal'];
let fr = 0, bz = 0;
const MAXV = 1500;
for (let i = 1; i <= MAXV && tiempo < MAXH * 3600; i++) {
  const abiertos = datos.MUNDOS.filter((m) => P.mundoAbierto(p, datos, m.id));
  const fin = !!p.mundos.panal?.corazon;
  const pend = (w) => datos.MISIONES.filter((m) => m.mundo === w).flatMap((m) => m.estrellas.map((s, k) => ({ m, s, k }))).filter((x) => !p.misiones[x.m.id]?.estrellas[x.k]);
  let mundo = abiertos.at(-1).id, obj = null;
  // uno de cada tres viajes persigue una misión; después del tercer corazón, todos
  if (fin || i % 3 === 0) {
    const cand = abiertos.map((m) => m.id).flatMap((w) => pend(w).map((x) => ({ ...x, w }))).filter((x) => x.s.como || fin);
    if (cand.length) { obj = fin ? cand[i % cand.length] : cand[0]; mundo = obj.w; }
  }
  p.mundo = mundo;
  const como = obj?.s.como || {};
  // equipo
  const huecos = Math.floor(P.statsDe(p, datos).aliados), tengo = Object.keys(p.aliados);
  p.equipo = tengo.length ? Array.from({ length: Math.min(como.aliados ?? huecos, huecos, tengo.length) }, (_, k) => tengo[(Math.floor(i / 7) + k) % tengo.length]) : [];
  const pers = Object.keys(p.personajes);
  p.personaje = !obj && i % 4 === 0 ? pers[(i / 4) % pers.length] : 'mordi';
  const cfg = P.configViaje(p, datos, { mundo, semilla: semilla * 100000 + i, presion: como.presion || 0 });
  if (como.presion && p.mundos[mundo]?.corazon) cfg.presion = como.presion;
  cfg.como = obj?.s.como;
  const antesEstr = P.estrellasTotales(p), antesPiezas = Object.keys(p.piezas).length;
  const r = juega(cfg, tipo);
  const g0 = p.gemas;
  const inf = P.aplicaViaje(p, datos, r);
  tiempo += r.dur + MENU;
  // cofres, equipo
  const ab = B.abrirTodos(p);
  for (const q of datos.PIEZAS) if (p.piezas[q.id] && !p.puesto[q.hueco]) B.equipar(p, q.id);
  // reclamar logros y museo
  let recl = [];
  for (const l of L.lista(p)) if (l.puede) { L.reclamar(p, l.id); recl.push('logro ' + l.id); }
  for (const s of M.lista(p)) if (s.puede) { M.reclamar(p, s.id); recl.push('museo ' + s.id); }
  B.abrirTodos(p);
  // chatarra: fabricar lo más barato que falte; si nada falta, subir piezas; las sobras, fichas
  for (;;) {
    const c = datos.PIEZAS.filter((q) => !p.piezas[q.id]).map((q) => ({ q, c: B.costeFabricar(p, q.id) })).filter((x) => x.c.puede).sort((a, b) => a.c.chatarra - b.c.chatarra)[0];
    if (!c) break; B.fabricar(p, c.q.id); fr++;
  }
  if (Object.keys(p.piezas).length === 48) for (;;) {
    const c = datos.PIEZAS.map((q) => ({ q, c: B.costeSubir(p, q.id) })).filter((x) => x.c.puede).sort((a, b) => a.c.chatarra - b.c.chatarra)[0];
    if (!c) break; B.subir(p, c.q.id);
  }
  if (datos.PIEZAS.every((q) => p.piezas[q.id]?.nivel === 4)) while (p.chatarra >= R.precioFicha(p)) R.comprarFicha(p);
  // ruleta
  let giros = 0;
  while (p.fichas > 0 && giros++ < 50) { R.girar(p); if (p.ruleta.mineral) { const l = R.opcionesMineral(p); R.elegirMineral(p, l.at(-1).id); } }
  // compras
  const compras = [];
  for (;;) {
    const precio = (x) => x.coste.gemas * (x.tipo === 'atajo' ? 3 : 1);
    const a = P.catalogo(p, datos).filter((x) => x.estado === 'comprable').sort((x, y) => precio(x) - precio(y))[0];
    if (a) { P.comprar(p, datos, a.tipo, a.id); compras.push(a.tipo === 'arbol' ? a.id : a.tipo + ':' + a.id); continue; }
    const q = P.catalogo(p, datos).filter((x) => x.estado === 'falta' && !x.falta.gemas).sort((x, y) => precio(x) - precio(y))[0];
    const min = q && Object.keys(q.falta).find((k) => q.falta[k]);
    const o = min && P.fragua(p, datos).find((x) => x.id === min && x.abierto);
    if (o && o.coste <= p.gemas - q.coste.gemas && P.forjar(p, datos, min).ok) continue;
    break;
  }
  // bazar, ropa y maestría con lo que sobra
  if (p.viajes >= 18 || p.mundos.huerto?.corazon) for (const o of Z.lista(p)) if (o.puede && (o.coste.gemas || 0) < p.gemas * 0.2) { if (Z.comprar(p, o.id).ok) bz++; }
  for (const a of AS.lista(p)) if (a.coste && !a.tengo && a.puede && a.coste.gemas < p.gemas * 0.2) AS.comprar(p, a.id);
  for (;;) { const m = P.fragua(p, datos).at(-1); if (m.coste < p.gemas * 0.25) P.forjar(p, datos, 'maestria'); else break; }
  B.abrirTodos(p);
  for (const id in p.aliados) for (const f of P.formasPendientes(p, datos, id)) P.elegirForma(p, datos, id, f.opciones[0].id);
  for (const d of datos.PERSONAJES) while (P.huecosTalento(p, d.id) > 0) P.elegirTalento(p, datos, d.id, d.talentos.find((t) => !p.personajes[d.id].talentos.includes(t.id)).id);
  const cj = B.conjuntos(p).filter((c) => c.completo).length;
  for (let k = 1; k <= cj; k++) hito('conjunto' + k);
  for (const w of orden) if (p.mundos[w]?.corazon) hito('corazon_' + w);
  const est = P.estrellasTotales(p); for (const k of [25, 50, 75, 100, 110, 126]) if (est >= k) hito('estrellas' + k);
  const arbol = datos.ARBOL.reduce((s, n) => s + (p.arbol[n.id] || 0), 0);
  for (const k of [25, 50, 100, 150, 204]) if (arbol >= k) hito('arbol' + k);
  const np = Object.keys(p.piezas).length; for (const k of [12, 24, 36, 48]) if (np >= k) hito('piezas' + k);
  if (datos.PIEZAS.every((q) => p.piezas[q.id]?.nivel === 4)) hito('todoTemplado');
  if (L.lista(p).every((l) => l.reclamado)) hito('logros15');
  if (M.lista(p).every((l) => l.reclamado)) hito('museo3');
  if (Object.keys(p.mascotas).length === 4) hito('mascotas4');
  if (Object.keys(p.aliados).length === 6) hito('aliados6');
  if (p.aspectos.tenidos.length === 8) hito('aspectos8');
  log.push({ i, h: tiempo / 3600, w: mundo, obj: obj ? obj.m.id + (obj.k + 1) : null, prof: r.prof, dur: Math.round(r.dur), gan: r.gemas, min: inf.mineral, compras, est: est - antesEstr, pz: np - antesPiezas, nuevos: (inf.nuevos || []).map((n) => n.tipo + ':' + n.id), recl, gemas: p.gemas, mins: { ...p.minerales }, chat: p.chatarra, arbol, gano: r.gano, piezasTotal: np, estTotal: est, conj: cj });
  if (i % 25 === 0) writeFileSync(`${SAL}/completista-${tipo}-${semilla}.json`, JSON.stringify({ hitos, log, falt: null, perfil: p, fr, bz }));
  if (fin && arbol === 204 && est === 126 && np === 48) break;
}
const falt = datos.MISIONES.flatMap((m) => m.estrellas.map((s, k) => p.misiones[m.id]?.estrellas[k] ? null : m.id + (k + 1))).filter(Boolean);
writeFileSync(`${SAL}/completista-${tipo}-${semilla}.json`, JSON.stringify({ hitos, log, falt, perfil: p, fr, bz }));
console.log(tipo, semilla, 'viajes', p.viajes, 'h', (tiempo / 3600).toFixed(1), JSON.stringify(hitos), 'faltan', falt.length, 'fabricadas', fr, 'bazar', bz);
