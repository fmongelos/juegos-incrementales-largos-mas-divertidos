// Estado y reglas de un viaje. Sin DOM ni canvas; con la misma semilla se repite igual.
// El contenido entra por `ganchos` y `ctx`; este archivo no conoce ningún mundo ni personaje.
import { creaAzar, limite, TAU } from './azar.js';
import { registraCeldas } from './celdas.js';
import { creaRejilla, COLS } from './mundo.js';
import { creaFisica } from './fisica.js';
import { creaBus } from './eventos.js';
import { aplicaBonos } from './bonos.js';

export const PASO = 1 / 60;
export const TECHO_VALOR = 8;       // tope de las mejoras permanentes sobre lo que paga una celda
export const TECHO_ALIADOS = 0.2;  // parte máxima de lo comido que aportan los aliados
const PAGA_SALTADO = 0.25, PAGA_QUIETO = 0.15;
// El mineral se gana jugando: cada fuente tiene un tope por viaje. El jornal es solo el suelo para que nadie se atasque.
export const JORNAL = { base: 1.6, hondo: 1.4 };
export const TOPE_MINERAL = { suelto: 3, regla: 4, elite: 3, secreto: 2 };
export const TIEMPO_REGLA = 22;
export const RECORD_CADA = 40, RECORD_PAGA = 2;     // bajar por primera vez paga mineral   // mineral por viaje: fijo + por profundidad + lo desenterrado (con tope)
export const VIAJE_VALE = 30;
export const PAGA_METRO = 5;       // gemas por metro jugado (x valor del estrato): que llegar hondo pague aunque comas regular

// Ritmo del viaje: avanza y gasta a la vez un 25 % más deprisa, así cada metro cuesta la misma energía.
export const AVANCE = 1.25;
export const statsBase = () => ({
  energia: 38, tope: 6, vel: 3.1, giro: 13, rad: 0.8, iman: 0, fuerza: 1, dura: 1, roca: 1, rocaGana: 2, golpeRoca: 1.5, golpe: 1,
  valor: 1, gorda: 1, mineral: 1, minerales: 0, veta: 0, geoda: 0, raro: 0, luz: 3.4, combo: 1.3, frenesi: 3.6, meta: 28,
  aliados: 1, aliadoFuerza: 1, aliadoVel: 1, aliadoAlcance: 1, mutaMeta: 30, opciones: 3, bono: 1, empuja: false, cuernoRoca: false, escudo: 0, carga: 1,
  cuelga: false, subir: 1, hilo: 1, gastoMult: 1, cofre: 0,
});

export function creaViaje(cfg) {
  const bus = cfg.bus || creaBus(), mundo = cfg.mundo;
  const azar = creaAzar(cfg.semilla ?? 1);
  const reg = registraCeldas(mundo.celdas), ID = reg.ids;
  const V = { bus, mundo, reg, azar, cfg, fase: 'listo', t: 0, mascota: cfg.mascota || null };
  const P = V.presion = limite(cfg.presion | 0, 0, 5);   // Presión 1-5: más peligro, más premio

  // ---------- estadísticas: base -> mejoras permanentes -> (tope) -> mutaciones ----------
  const fuente = (def, extra) => ({ def, yo: { def, ...extra } });
  const permanentes = [];
  for (const m of cfg.mejoras || []) permanentes.push({ ...fuente(m.def, { nivel: m.nivel }), nivel: m.nivel });
  const per = cfg.personaje;
  if (per) permanentes.push({ ...fuente(per, { nivel: cfg.nivel || 1 }), nivel: cfg.nivel || 1 });
  for (const t of cfg.talentos || []) permanentes.push({ ...fuente(t), nivel: 1 });
  const aliados = (cfg.aliados || []).map((a) => ({ ...fuente(a.def, { nivel: a.nivel || 1, formas: a.formas || {}, x: COLS / 2, y: 1.4, esperando: 0 }), nivel: a.nivel || 1 }));
  for (const a of aliados) permanentes.push(a);
  // piezas de armería puestas (dientes, coraza, linterna, amuleto): mismos ganchos que personajes y aliados
  for (const q of cfg.piezas || []) permanentes.push({ ...fuente(q.def, { nivel: q.nivel || 1 }), nivel: q.nivel || 1 });
  for (const a of aliados) for (const f of Object.values(a.yo.formas)) { const d = (a.def.formas || []).find((x) => x.id === f); if (d) permanentes.push({ ...fuente(d), nivel: a.nivel }); }
  const sellos = (cfg.sellos || []).map((d) => ({ ...fuente(d), nivel: 1 }));
  for (const s of sellos) permanentes.push(s);
  const mutas = [];

  const st = {};
  function recalcula() {
    for (const k in st) delete st[k];          // el contenido puede añadir campos propios
    Object.assign(st, statsBase());
    for (const p of permanentes) { p.def.mods?.(st, p.nivel, p.yo); p.def.desventaja?.mods?.(st, p.nivel, p.yo); }
    cfg.evento?.mods?.(st);
    if (cfg.animo) { st.energia = Math.round(st.energia * (1 + 0.06 * cfg.animo)); st.bono *= 1 + 0.12 * cfg.animo; st.golpe *= 1 - 0.06 * cfg.animo; }
    aplicaBonos(st, cfg.bonos);                 // conjuntos, museo, constelación...
    st.golpe *= 1 + 0.15 * P; st.gastoMult *= 1 + 0.08 * P;
    st.valorPermanente = st.valor = Math.min(cfg.techoValor || TECHO_VALOR, st.valor);
    st.gorda = Math.min(st.gorda, (cfg.techoValor || TECHO_VALOR) / st.valor);
    for (const m of mutas) m.def.mods?.(st, 1, m.yo);
  }
  recalcula();
  V.st = st;

  const g = V.g = creaRejilla(mundo, reg, azar, {
    stats: st, guardianCaido: cfg.guardianCaido,
  });
  let huevoPuesto = false;
  const inicio = cfg.inicio || 0;
  const J = V.J = {
    x: COLS / 2, y: 1.4, ang: Math.PI / 2, rad: 0.8, e: st.energia, emax: st.energia, max: 1.4, combo: 0, tc: 0, furia: 0, carga: 0, meta: st.meta,
    aturd: 0, inv: 0, muerde: false, mult: 1, estrato: 0, luces: 0, feliz: 0, escudo: st.escudo,
  };
  const dedo = V.dedo = { activo: false, x: 0, y: 0 };
  Object.assign(V, {
    gan: 0, mineral: 0, comido: 0, comidoAliado: 0, dur: 0, lento: 0, gano: false, barra: 0, barraMeta: st.mutaMeta, opciones: [], mutaciones: mutas,
    carga: 0, impulsos: [], cola: [{ x: J.x, y: 0.9 }, { x: J.x, y: 0.9 }, { x: J.x, y: 0.9 }], ents: [], aliados: aliados.map((a) => a.yo),
    rastro: [{ x: J.x, y: J.y }], hallazgos: [], huevos: [], cofres: [], estrellas: [], guardian: null, guardianCaido: !!cfg.guardianCaido, sinDedo: 0, sinMover: 0, tActivo: 0, ultimaBoca: null,
    cuenta: { prof: 0, golpes: 0, gemas: 0, topos: 0, impulsos: 0, cadena: 0, combo: 0, frenesis: 0, ambar: 0, riesgo: 0, seguro: 0, guardian: 0, corazon: 0, rocas: 0, habilidades: 0, mutaciones: 0, evoluciones: 0, huevos: 0, raros: 0, energia: 0, cofres: 0, subidas: 0, resonancia: 0, elites: 0, miel: 0, atrapadas: 0, esquivadas: 0, esquirlas: 0, escenas: 0, geodas: 0, colmenas: 0, ayudas: 0, escala: 0, porAbajo: 0 },
  });
  const impulso = (clave) => ({ clave, t: 0, vel: 1, rad: 0, fuerza: 1, fijo: null });
  V.impulsos = [impulso('mundo'), impulso('habilidad')];
  V.dano = (s, f) => dano(s, f); V.gana = (b, c, r, col) => gana(b, c, r, col); V.rompe = (c, r, q) => rompe(c, r, q);
  const fis = V.fis = creaFisica(V);

  // Fuerza recomendada para el guardián: mejoras de su mundo. Se le puede retar siempre; sin ellas pega y aguanta más.
  const llevas = (cfg.mejoras || []).reduce((s, m) => s + ((m.def.mundo || 'huerto') === mundo.id ? m.nivel : 0), 0), pide = mundo.recomienda || 0;
  const verde = pide ? Math.max(0, 1 - llevas / pide) : 0;     // 0 preparado, 1 sin nada
  V.fuerza = { pide, llevas, verde };

  // ---------- ganchos ----------
  const G = { alIniciar: [], porPaso: [], alRomper: [], alGema: [], alGolpe: [], alEstrato: [], alImpulso: [], alMoverse: [], alCofre: [] };
  const conecta = (ganchos, yo) => { if (ganchos) for (const k in G) if (ganchos[k]) G[k].push([ganchos[k], yo]); };
  const reglaYo = { def: mundo };
  for (const r of [].concat(mundo.regla || [], mundo.reglas || [])) conecta(r, { def: mundo });   // un mundo puede combinar varias
  if (per) conecta(per.ganchos, permanentes.find((p) => p.def === per).yo);
  for (const p of permanentes) if (p.def !== per) conecta(p.def.ganchos, p.yo);
  if (cfg.evento) conecta(cfg.evento.ganchos, { def: cfg.evento });
  const misiones = V.misiones = (cfg.misiones || []).map((m) => ({ def: m.def, hechas: m.estrellas || [], total: m.total || {} }));
  for (const m of misiones) conecta(m.def.ganchos, m);
  function corre(nombre, a, b, c, d) { const l = G[nombre]; for (let i = 0; i < l.length; i++) l[i][0](ctx, l[i][1], a, b, c, d); }

  const chispas = (x, y, color, n, f = 6) => bus.emite('chispas', x, y, color, n, f);
  const texto = (x, y, s, color = '#fff', tam = 19) => bus.emite('texto', x, y, s, color, tam);
  const sacude = (v) => bus.emite('sacude', v);

  // ---------- economía del viaje ----------
  const quieto = () => V.sinDedo > 1.5 || V.sinMover > 3;
  function valorDe(base, r, gorda) {
    const e = mundo.estratos[g.estratoDe(r)];
    const combo = 1 + Math.min(2, J.combo / 20) * 0.5;
    return base * (e.val || 1) * st.valor * (gorda ? st.gorda : 1) * st.bono * combo * (J.furia > 0 ? 1.5 : 1) * (V.fase === 'canon' ? PAGA_SALTADO : 1) * (quieto() ? PAGA_QUIETO : 1);
  }
  function suma(v) { V.gan += v; V.comido += v; }
  function gana(base, c, r, color, gorda) {
    const v = valorDe(base, r, gorda); suma(v);
    if (base >= 4) { texto(c + 0.5, r, '+' + Math.max(1, Math.round(v)), color, 19); J.feliz = 0.5; }
    return v;
  }
  function sumaCombo() {
    J.combo++; J.tc = st.combo; V.cuenta.gemas++;
    if (J.combo > V.cuenta.combo) V.cuenta.combo = J.combo;
    if (J.furia <= 0) { J.carga += 1; if (J.carga >= J.meta) frenesi(); }
    if (J.combo % 10 === 0) { texto(J.x, J.y - 1.6, 'x' + J.combo, '#fff27a', 26); bus.emite('vibra', 15); }
  }
  function frenesi() {
    J.carga = 0; J.meta = Math.round(J.meta * 1.8); J.furia = st.frenesi; J.aturd = 0; V.cuenta.frenesis++;
    texto(COLS / 2, J.y - 3, '¡FRENESÍ!', '#fff27a', 34); bus.emite('destello', 0.45); bus.emite('frenesi');
  }
  const sacado = V.sacado = {};
  function mineral(n, x, y, fuente = 'suelto') {
    n = Math.min(n, (TOPE_MINERAL[fuente] ?? Infinity) - (sacado[fuente] || 0));
    if (n <= 0) return;
    sacado[fuente] = (sacado[fuente] || 0) + n; V.cuenta.ambar += n;
    if (cfg.pepita) { suma(n * cfg.pepita); texto(x, y - 0.4, '+' + n * cfg.pepita, mundo.mineral.color, 19); }   // una sola moneda: la pepita son gemas
    else { V.mineral += n; texto(x, y - 0.4, '+' + n + ' ' + mundo.mineral.nombre.toLowerCase(), mundo.mineral.color, 19); }
    bus.emite('sonido', 'mineral');
  }

  function dano(seg, fuenteD) {
    if (J.furia > 0 || J.inv > 0 || V.fase !== 'juego') return false;
    if (J.escudo > 0) { J.escudo--; J.inv = 0.8; chispas(J.x, J.y, '#8df2ff', 14, 10); texto(J.x, J.y - 1.2, '¡bloqueado!', '#8df2ff', 19); return false; }
    // en lo hondo un golpe también duele más (la raíz del gasto, para que no pese igual que el tiempo)
    seg *= st.golpe * (fuenteD === 'guardian' ? 1 + 2.5 * verde : 1) * Math.sqrt(mundo.estratos[J.estrato].gasto || 1);
    for (let i = 0; i < G.alGolpe.length; i++) { const r = G.alGolpe[i][0](ctx, G.alGolpe[i][1], seg, fuenteD); if (r !== undefined) seg = r; }
    if (seg <= 0) return false;
    J.e -= seg; J.inv = 0.8; V.cuenta.golpes++; sacude(10); bus.emite('golpe', fuenteD, seg); bus.emite('vibra', 90);
    texto(J.x, J.y - 1.2, '¡pum! −' + Math.max(1, Math.round(seg / (mundo.estratos[J.estrato].gasto || 1))) + ' s', '#ffb26a', 19);
    return true;
  }

  // Romper una celda: todo lo que se cobra pasa por aquí. quien: undefined (la boca), 'lejos', 'iman' o 'aliado'.
  function rompe(c, r, quien) {
    if (!g.hay(c, r)) return false;
    const i = g.idx(c, r), t = g.tipo[i], d = reg.tipos[t];
    if (t === ID.vacio || d.solida) return false;
    if (d.gas) { fis.prende(c, r, g.mecha[i] || 0.45); return false; }
    const x = c + 0.5, y = r + 0.5, aliado = quien === 'aliado';
    if (aliado) {
      if (d.gema) {
        const v = valorDe(d.base, r, d.base > 1);
        if (quieto() || V.comidoAliado + v > TECHO_ALIADOS * (V.comido + v)) return false;
        V.comidoAliado += v;
      } else if (d.atraible || d.cofre || d.caja || t === ID.raro || t === ID.huevo) return false;
    }
    g.tipo[i] = ID.vacio; g.hp[i] = 0; g.tiembla[i] = 0;
    const e = mundo.estratos[g.estratoDe(r)];
    if (d.gema) {
      const gorda = d.base > 1, col = gorda ? e.g2 : e.gema;
      sumaCombo(); gana(d.base, c, r, col, gorda);
      V.barra += gorda ? 2 : 1;
      if (per?.habilidad) V.carga = Math.min(1, V.carga + st.carga / per.habilidad.carga);
      bus.emite('vuela', x, y, g.estratoDe(r), gorda); bus.emite('gema', x, y, gorda, J.combo);
      chispas(x, y, col, gorda ? 9 : 3);
      if (gorda) sacude(3);
      corre('alGema', c, r, d.base);
    } else if (t === ID.luz) {
      const extra = st.luz * Math.max(0, 1 - J.luces * 0.14); J.luces++; J.feliz = 0.7;
      J.e = Math.min(J.emax + st.tope, J.e + extra);
      if (extra >= 0.5) texto(x, y - 0.5, '+' + Math.round(extra) + ' s', '#8dffb0', 26); else gana(4, c, r, '#fff27a');
      chispas(x, y, '#fff27a', 18, 10); bus.emite('sonido', 'luz'); bus.emite('vibra', 25);
    } else if (t === ID.raro) {
      const lista = mundo.hallazgos, nombre = lista[azar.ent(lista.length)], nuevo = !(cfg.album || []).includes(nombre) && !V.hallazgos.includes(nombre);
      if (nuevo) V.hallazgos.push(nombre);
      V.cuenta.raros++; mineral(2, x, y - 1, 'secreto');
      gana(nuevo ? 30 : 18, c, r, '#ff9ad2'); texto(limite(x, 3, COLS - 3), y - 2.8, '¡' + nombre + '!', '#fff', 26); J.feliz = 1;
      chispas(x, y, '#ff9ad2', 20, 10); bus.emite('sonido', 'raro'); sacude(6);
    } else if (t === ID.mineral) {
      mineral(azar() < st.mineral - 1 ? 2 : 1, x, y); chispas(x, y, mundo.mineral.color, 10, 8); J.feliz = 0.5;
    } else if (d.caja) {                    // caja de chatarra: se abre en el sitio
      V.chatarra = (V.chatarra || 0) + d.caja; J.feliz = 0.7; sacude(4); chispas(x, y, d.color, 18, 10);
      texto(limite(x, 4, COLS - 4), y - 1, '+' + d.caja + ' chatarra', '#e8d8c0', 24); bus.emite('caja', d.caja, x, y); bus.emite('sonido', 'raro');
    } else if (d.cofre) {
      V.cofres.push(d.cofre); ctx.cuenta('cofres'); J.feliz = 1; sacude(6);
      chispas(x, y, '#ffe14d', 24, 11); bus.emite('cofre', d.cofre, x, y); bus.emite('sonido', 'raro'); corre('alCofre', d.cofre, x, y);
    } else if (t === ID.huevo) {
      const h = cfg.huevos?.[V.huevos.length];
      if (h) { V.huevos.push(h.id); V.cuenta.huevos++; texto(limite(x, 4, COLS - 4), y - 2, '¡Un huevo!', '#fff', 34); bus.emite('huevo', h.id); }
      chispas(x, y, '#fff', 24, 11); J.feliz = 1.2; sacude(6); bus.emite('sonido', 'raro');
    } else {
      const col = d.color || (d.dura ? e.dura : e.tierra[(r >> 2) % 3]);
      chispas(x, y, col, t === ID.tierra ? 2 : 7, t === ID.tierra ? 5 : 8);
      if (quien !== 'lejos') bus.emite('crunch', t === ID.tierra);
      if (d.roca) { gana(st.rocaGana, c, r, '#fff'); V.cuenta.rocas++; sacude(4); }
      if (t === ID.tierra) V.barra += 0.08;
    }
    bus.emite('sucia', c, r); bus.emite('rompe', c, r, d.id, quien);
    d.alRomper?.(ctx, c, r, quien);
    corre('alRomper', c, r, d.id, quien);
    fis.revisaArriba(c, r);
    return true;
  }

  // Muerde alrededor de un punto. Devuelve la dureza que aún frena.
  function muerde(x, y, rad, fuerza, quien) {
    let freno = 0;
    const propio = quien === undefined, rr = (rad + 0.15) ** 2;
    for (let r = Math.floor(y - rad); r <= y + rad; r++) for (let c = Math.floor(x - rad); c <= x + rad; c++) {
      if (c < 0 || c >= COLS || !g.hay(c, r)) continue;
      const i = g.idx(c, r), t = g.tipo[i];
      if (t === ID.vacio || (c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 > rr) continue;
      const d = reg.tipos[t];
      if (d.solida) continue;
      if (d.alMorder && d.alMorder(ctx, c, r, quien)) continue;
      let f = fuerza;
      if (propio) { f *= st.fuerza; if (J.furia > 0) f *= 20; }
      if (d.dura) f *= st.dura; else if (d.roca) f *= st.roca;
      g.hp[i] -= f;
      if (g.hp[i] <= 0 || d.gas) rompe(c, r, quien);
      else if (propio) { freno = Math.max(freno, g.hp[i]); J.muerde = true; if (azar() < 0.12) chispas(x, y, '#ddd', 1, 5); }
    }
    return freno;
  }

  const solida = (x, y) => reg.tipos[g.ver(Math.floor(x), Math.floor(y))].solida;
  const bloquea = (x, y) => solida(x, y) && !solida(J.x, J.y);      // si ya estás dentro, puedes salir
  const hallada = { c: 0, r: 0 };
  function busca(x, y, R, sirve) {
    let mejor = R * R, ok = false;
    for (let r = Math.floor(y - R); r <= y + R; r++) for (let c = Math.floor(x - R); c <= x + R; c++) {
      const d = (c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2;
      if (d < mejor && c >= 0 && c < COLS && sirve(reg.tipos[g.ver(c, r)])) { mejor = d; hallada.c = c; hallada.r = r; ok = true; }
    }
    return ok ? hallada : null;
  }
  // «Sin comer»: el imán duerme mientras haya una estrella de ayuno pendiente y sin romper (si no, comería por ti).
  let ayunos = null;
  const imanDormido = () => (ayunos ||= misiones.flatMap((m) => m.def.estrellas.filter((s, i) => s.como?.ayuno && !m.hechas[i]))).some((s) => s.si(V.cuenta, V));
  function atrae(x, y, R, prob) {
    if (imanDormido()) return;
    for (let r = Math.floor(y - R); r <= y + R; r++) for (let c = Math.floor(x - R); c <= x + R; c++) {
      if (c < 0 || c >= COLS) continue;
      if (reg.tipos[g.ver(c, r)].atraible && (c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 < R * R && azar() < prob) rompe(c, r, 'iman');
    }
  }

  // ---------- contexto para el contenido ----------
  const ctx = V.ctx = {
    V, J, st, azar, bus, COLS,
    leer: (c, r) => reg.tipos[g.ver(c, r)].id,
    celda: (c, r) => reg.tipos[g.ver(c, r)],
    pon: (c, r, id) => { if (cfg.caja && (id === 'cofre_madera' || id === 'cofre_hierro')) id = 'caja' + id.slice(5);   // viaje sin cofre de pieza
      const ok = g.pon(c, r, id); if (ok) bus.emite('sucia', c | 0, r | 0); return ok; },
    rompe, muerde, busca, atrae, dano, gana, mineral, chispas, texto, sacude, solida,
    emite: (ev, a, b, c) => bus.emite(ev, a, b, c),
    sonido: (n) => bus.emite('sonido', n),
    tiraRoca(c, r, id = 'roca') { const q = fis.rocas.find((x) => !x.v); if (q && c >= 0 && c < COLS) { q.v = true; q.c = c | 0; q.y = r; q.vy = 1; q.t = ID[id]; q.id = id; bus.emite('roca_cae', q.c, r); } },
    acelera(f) { J.mult *= f; },                 // multiplica la velocidad del paso siguiente (miel, línea recta...)
    rebota(x, y) {                               // sale despedido lejos de (x,y)
      const a = Math.atan2(J.y - y, J.x - x); J.ang = a; J.aturd = 0.2;
      const nx = limite(J.x + Math.cos(a) * 1.2, 0.6, COLS - 0.6), ny = Math.max(1.2, J.y + Math.sin(a) * 1.2);
      if (!solida(nx, J.y)) J.x = nx; if (!solida(J.x, ny)) J.y = ny; bus.emite('rebote', x, y);
    },
    energia(seg) { J.e = Math.min(J.emax + st.tope, J.e + seg); },
    tiempo(seg) {                               // segundos de viaje que devuelve una regla, gaste lo que gaste el estrato
      seg = Math.min(seg, TIEMPO_REGLA - (V.regalado || 0));      // con tope: ningún viaje se hace eterno
      if (seg > 0) { V.regalado = (V.regalado || 0) + seg; ctx.energia(seg * (mundo.estratos[J.estrato].gasto || 1)); }
    },
    cuenta(k, n = 1) { V.cuenta[k] = (V.cuenta[k] || 0) + n; },
    maximo(k, v) { if (v > (V.cuenta[k] || 0)) V.cuenta[k] = v; },
    // empujón temporal: {clave:'mundo'|'habilidad', seg, vel, rad, fuerza, fijo: ángulo|null}
    impulsa({ clave = 'mundo', seg, vel = 1, rad = 0, fuerza = 1, fijo = null }) {
      const b = V.impulsos.find((i) => i.clave === clave);
      b.t = seg; b.vel = vel; b.rad = rad; b.fuerza = fuerza; b.fijo = fijo; J.aturd = 0;
      bus.emite('impulso', clave); corre('alImpulso', clave);
    },
    impulsado: () => V.impulsos[0].t > 0 || V.impulsos[1].t > 0,
    crea(tipo, x, y, props) {
      if (V.ents.length >= 40) return null;
      const def = tipo === 'guardian' ? mundo.guardian : mundo.enemigos.find((e) => e.id === tipo);
      const e = { tipo, def, x, y, vx: 0, vy: 0, r: def.r || 0.6, t: 0, vivo: true, ...props };
      def.alCrear?.(ctx, e); if (tipo === 'guardian') e.vida = e.vidaMax = Math.max(1, (def.vida || 3) + (P >> 1) + Math.round(verde * 6) - (st.piedad || 0) - (cfg.heridas || 0));
      V.ents.push(e); bus.emite('entidad', e);
      return e;
    },
    tiraGuardian() {
      if (V.guardianCaido) return;
      V.guardianCaido = true; V.cuenta.guardian++;
      const suelo = g.fondo - 6;
      for (let c = 0; c < COLS; c++) { if (g.pon(c, suelo, ID.vacio)) bus.emite('sucia', c, suelo); chispas(c + 0.5, suelo, '#fff27a', 4, 10); }
      sacude(14); bus.emite('destello', 0.8); bus.emite('guardian_cae');
      texto(COLS / 2, J.y - 4, '¡Abierto!', '#fff27a', 34);
    },
  };

  // ---------- mandos ----------
  V.apunta = (x, y) => {
    dedo.activo = true; dedo.x = x; dedo.y = y;
    if (V.fase === 'listo') arranca();
  };
  V.mueveDedo = () => { V.sinMover = 0; V.sinDedo = 0; };
  V.suelta = () => { dedo.activo = false; };
  V.usaHabilidad = () => {
    if (V.fase !== 'juego' || !per?.habilidad || V.carga < 1) return false;
    V.carga = 0; V.cuenta.habilidades++; V.mueveDedo();
    per.habilidad.usa(ctx, permanentes.find((p) => p.def === per).yo);
    bus.emite('habilidad', per.id);
    return true;
  };
  function aterriza() {
    V.aterrizado = true;
    // lo que quedó atrás o encima del punto de caída no se regala: ni bichos ni apariciones
    V.ents.length = 0;
    for (let i = g.apariciones.length - 1; i >= 0; i--) if (g.apariciones[i].y < J.y + 10) g.apariciones.splice(i, 1);
    for (const k in V.cuenta) if (k !== 'prof') V.cuenta[k] = 0;
    J.combo = 0; V.cadena = 0; V.ultimaRaiz = -9; for (const b of V.impulsos) b.t = 0; if (V.res?.q) V.res.q.length = 0;
  }
  function arranca() {
    V.fase = inicio > 4 ? 'canon' : 'juego';
    V.mueveDedo();
    if (V.fase === 'canon') { bus.emite('sonido', 'canon'); texto(COLS / 2, 8, '¡ATAJO!', '#fff', 34); }
    corre('alIniciar');
    if (cfg.evento) { texto(COLS / 2, 5.5, '¡Hoy: ' + cfg.evento.nombre + '!', '#fff27a', 26); texto(COLS / 2, 7, cfg.evento.desc, '#ffffff', 19); }
    bus.emite('inicio');
  }
  V.elige = (k) => {
    const def = V.opciones[k];
    if (V.fase !== 'mutacion' || !def) return false;
    ponMutacion(def);
    V.fase = 'juego'; J.inv = Math.max(J.inv, 0.6); V.mueveDedo();
    return true;
  };
  function ponMutacion(def) {
    const yo = { def };
    const metaAntes = st.meta;
    mutas.push({ def, yo }); V.cuenta.mutaciones++;
    conecta(def.ganchos, yo); recalcula(); aplicaTopes(metaAntes);
    def.alElegir?.(ctx, yo);
    for (const ev of cfg.evoluciones || []) {
      if (mutas.some((m) => m.def === ev) || !ev.requiere.every((id) => mutas.some((m) => m.def.id === id))) continue;
      V.cuenta.evoluciones++; bus.emite('evoluciona', ev);
      texto(COLS / 2, J.y - 3, '¡' + ev.nombre + '!', '#fff27a', 34); bus.emite('destello', 0.5);
      ponMutacion(ev);
    }
  }
  function aplicaTopes(metaAntes) {
    const antes = J.emax; J.emax = st.energia; J.e += Math.max(0, J.emax - antes);
    if (metaAntes !== st.meta) J.meta = Math.max(8, Math.round((J.meta * st.meta) / metaAntes));
  }
  function ofrece() {
    if (mutas.filter((m) => !(cfg.evoluciones || []).includes(m.def)).length >= (cfg.maxMutaciones ?? Infinity)) return;
    // nunca cartas que no hacen nada aquí (miel fuera del Panal, mando sin aliados)
    const libres = (cfg.mutaciones || []).filter((m) => !mutas.some((x) => x.def === m) && (!m.si || m.si(V)));
    V.barra = 0; V.barraMeta += 40;
    if (!libres.length) return;
    V.opciones.length = 0;
    // una de las cartas sigue tu combinación: desde la 3.ª siempre; en la 2.ª, más veces que no
    const tengo = mutas.map((x) => x.def.id), sigue = [];
    for (const ev of cfg.evoluciones || []) {
      if (tengo.includes(ev.id) || !ev.requiere.some((id) => tengo.includes(id))) continue;
      for (const m of libres) if (ev.requiere.includes(m.id) && !sigue.includes(m)) sigue.push(m);
    }
    const concha = libres.find((m) => m.id === 'caparazon');
    if (concha && V.cuenta.golpes >= 2) V.opciones.push(...libres.splice(libres.indexOf(concha), 1));
    const quedan = sigue.filter((m) => libres.includes(m));
    if (quedan.length && V.opciones.length < st.opciones && (tengo.length > 1 || azar() < 0.4)) V.opciones.push(...libres.splice(libres.indexOf(quedan[azar.ent(quedan.length)]), 1));
    while (V.opciones.length < st.opciones && libres.length) V.opciones.push(libres.splice(azar.ent(libres.length), 1)[0]);
    for (let i = V.opciones.length - 1; i > 0; i--) { const k = azar.ent(i + 1); [V.opciones[i], V.opciones[k]] = [V.opciones[k], V.opciones[i]]; }
    V.fase = 'mutacion'; V.suelta(); bus.emite('mutacion', V.opciones);
  }

  // ---------- cofres: ~0,8 por viaje, a la vista, a veces guardados; mejor cuanto más hondo y en la boca arriesgada ----------
  const TIPOS_COFRE = ['madera', 'hierro', 'cristal'];
  let cofreEn = azar() < 0.85 + st.cofre ? inicio + Math.max(14, (cfg.recordPrevio ? (cfg.recordPrevio - inicio) : 80) * azar.entre(0.2, 0.75)) : Infinity;
  function ponCofre(c, r, nivel, guardado) {
    const tipo = TIPOS_COFRE[limite(nivel, 0, 2)];
    c = limite(c | 0, 1, COLS - 2);
    if (!ctx.pon(c, r, 'cofre_' + tipo)) return false;
    if (guardado) { if (mundo.guarda) mundo.guarda(ctx, c, r); else for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0]]) ctx.pon(c + dx, r + dy, 'dura'); }
    bus.emite('cofre_aparece', tipo, c + 0.5, r + 0.5, !!guardado);
    return true;
  }
  function cofres() {
    if (J.y < cofreEn || V.guardian || J.y > g.fondo - 60) return;
    cofreEn = Infinity;
    const e = g.estratoDe(J.y), nivel = Math.floor(e * 0.6 + azar() * 0.9);
    ponCofre(J.x + (azar() < 0.5 ? -1 : 1) * azar.entre(1.5, 4), Math.floor(J.y + 7), nivel, azar() < 0.35);
  }

  // ---------- escenas: tres por viaje, sin avisar; las del viaje siguiente son otras ----------
  const escenas = [];
  if (mundo.escenas) {
    const L = mundo.escenas.lista, k = (cfg.viajeMundo || 0) * 3;
    let d = inicio + 24 + azar() * 16;
    for (let i = 0; i < 3; i++) { escenas.push({ def: L[(k + i) % L.length], d: Math.round(d), fila: 0, visto: false }); d += 80 + azar() * 70; }
    // estrella de cámara oculta pendiente: la cámara sale siempre
    const oculta = L.find((x) => x.id.endsWith('escondite'));
    if (oculta && !escenas.some((s) => s.def === oculta) && misiones.some((m) => m.def.estrellas.some((s, i) => s.como?.busca === 'porAbajo' && !m.hechas[i]))) escenas[0].def = oculta;
  }
  V.escenas = escenas;
  if (escenas.some((s) => s.def.mapa.some((l) => l.includes('C')))) cofreEn = Infinity;     // la cámara ya trae el cofre del viaje
  function ponEscena(s) {
    const mapa = s.def.mapa, alto = mapa.length, ley = mundo.escenas.ley;
    let r = Math.max(s.d, Math.floor(J.y + 18));
    for (const b of g.bifurcaciones) if (r < b.r + 18 && r + alto > b.r - 3) r = b.r + 18;
    mundo.estratos.forEach((e, i) => { if (i && r < e.d + 18 && r + alto > e.d - 3) r = e.d + 18; });
    if (r + alto > g.fondo - (mundo.guardian ? mundo.guardian.filas + 8 : 8)) { s.fila = -1; return; }
    if (r + alto >= g.genHasta) return;                     // aún sin generar: se intenta en el paso siguiente
    s.fila = r;
    const espejo = azar() < 0.5, X = (c) => (espejo ? COLS - 2 - c : c + 1);
    const comun = { '#': 'muro', d: 'dura', R: 'roca', g: 'gema', G: 'gorda', L: 'luz', '?': 'raro', M: 'mineral', '.': 'vacio', t: 'tierra' };
    mapa.forEach((linea, y) => {
      for (let c = 0; c < COLS - 2; c++) {
        const ch = linea[c] || ' ';
        if (ch === 'C') ponCofre(X(c), r + y, Math.floor(g.estratoDe(r) * 0.6 + azar()), false);
        else if (ch !== ' ') ctx.pon(X(c), r + y, ley[ch] || comun[ch]);
        else ctx.pon(X(c), r + y, 'tierra');
      }
    });
    for (const [c, y] of s.def.bichos || []) g.apariciones.push({ tipo: mundo.escenas.bicho, x: X(c) + 0.5, y: r + y + 0.5 });
  }
  function revisaEscenas() {
    for (const s of escenas) {
      if (!s.fila && J.y + 24 > s.d) ponEscena(s);
      if (s.fila > 0 && !s.visto && J.y > s.fila + 1) { s.visto = true; ctx.cuenta('escenas'); bus.emite('escena', s.def.id); }
      // cámara oculta: entrar en ella desde abajo (subiendo)
      if (s.fila > 0 && !s.abajo && s.def.id.endsWith('escondite')) {
        const dentro = J.y > s.fila + 2 && J.y < s.fila + s.def.mapa.length - 0.5 && Math.abs(J.x - COLS / 2) < 3.6;
        if (dentro && !s.dentro && J.y < s.antes) { s.abajo = true; ctx.cuenta('porAbajo'); texto(J.x, J.y - 2, '¡desde abajo!', '#ffe14d', 26); }
        s.dentro = dentro; s.antes = J.y;
      }
    }
  }

  // ---------- el momento fuerte: pasado el 70 % de tu récord, una veta madre y frenesí de regalo ----------
  function vetaMadre() {
    const meta = J.meta; frenesi(); J.meta = meta;
    const y0 = Math.floor(J.y + 4), c0 = limite(Math.floor(J.x), 4, COLS - 5);
    for (let y = 0; y < 9; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.abs(y - 4) <= 4 && ['tierra', 'dura', 'roca', 'vacio'].includes(ctx.leer(c0 + x, y0 + y))) ctx.pon(c0 + x, y0 + y, Math.abs(x) + Math.abs(y - 4) < 2 ? 'gorda' : 'gema');
    texto(COLS / 2, J.y - 4.5, '¡VETA MADRE!', '#ffe14d', 34); sacude(8); bus.emite('veta_madre');
  }

  // ---------- paso ----------
  function sigueCola() {
    let px = J.x, py = J.y;
    for (const c of V.cola) { const dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy) || 1, L = 0.48; if (d > L) { c.x = px + (dx / d) * L; c.y = py + (dy / d) * L; } px = c.x; py = c.y; }
  }
  function entidades(dt) {
    const ap = g.apariciones;
    for (let i = ap.length - 1; i >= 0; i--) if (ap[i].y < J.y + 16) { const a = ap[i]; ap[i] = ap[ap.length - 1]; ap.pop(); if (a.y > J.y - 20) { ctx.crea(a.tipo, a.x, a.y); if (P && azar() < 0.2 * P) ctx.crea(a.tipo, COLS - a.x, a.y + 2); } }
    const l = V.ents;
    for (let i = l.length - 1; i >= 0; i--) {
      const e = l[i];
      if (e.tipo !== 'guardian' && Math.abs(e.y - J.y) > 30) { if (e.y < J.y - 45) e.vivo = false; }
      else if (e.vivo) {
        const ritmo = e.tipo === 'guardian' ? dt * (1 + verde) : dt;
        e.t += ritmo; e.def.porPaso(ctx, e, ritmo);
        const boca = J.rad + e.r + 0.15;
        if (e.vivo && (J.x - e.x) ** 2 + (J.y - e.y) ** 2 < boca * boca) { e.def.alTocar?.(ctx, e); if (!e.vivo) e.cazado = true; }
      }
      if (!e.vivo) { l[i] = l[l.length - 1]; l.pop(); if (e.elite && e.cazado) { mineral(4, e.x, e.y, 'elite'); texto(e.x, e.y - 2, '¡presa dorada!', '#ffe14d', 26); ctx.cuenta('elites'); } }
    }
  }
  // las estrellas solo cuentan lo jugado: con atajo, nada de lo que pasa en el cañón, y los metros son los que excavas tú
  function revisaMisiones() {
    if (inicio > 4 && !V.aterrizado) return;
    const c = inicio > 4 ? { ...V.cuenta, prof: Math.max(0, Math.round(J.max - inicio)) } : V.cuenta;
    for (const m of misiones) for (let i = 0; i < m.def.estrellas.length; i++) {
      if (m.hechas[i] || V.estrellas.some((s) => s[0] === m.def.id && s[1] === i)) continue;
      const s = m.def.estrellas[i], v = (c[s.cuenta] || 0) + (s.total ? m.total[s.cuenta] || 0 : 0);
      if (v >= s.meta && (!s.si || s.si(c, V))) {
        V.estrellas.push([m.def.id, i]); bus.emite('estrella', m.def, i);
        texto(COLS / 2, J.y - 2.5, '★ ' + m.def.nombre, '#ffe14d', 26); bus.emite('sonido', 'estrella');
      }
    }
  }
  function termina() {
    if (V.fase === 'fin') return;
    V.fase = 'fin'; dedo.activo = false; V.cuenta.energia = Math.max(0, J.e);
    revisaMisiones();
    bus.emite('fin', V.resumen());
  }
  V.resumen = () => {
    if (V.fase === 'listo') return null;
    const prof = V.gano ? g.fondo : Math.min(g.fondo, Math.round(J.max));
    const saltado = Math.min(inicio, prof);
    // Jornal de mineral: es lo que marca el ritmo de compras y depende poco de la destreza (y nada si no se juega).
    const activo = V.dur ? Math.max(0, V.tActivo / V.dur - 0.15) / 0.85 : 0;      // dejar el dedo quieto no cobra
    // cada metro paga según su estrato, y solo en la parte del viaje en la que hubo dedo en juego
    let metros = 0;
    for (let y = 0; y < prof; y += 5) metros += Math.min(5, prof - y) * (mundo.estratos[g.estratoDe(y)].val || 1) * (y < saltado ? PAGA_SALTADO : 1);
    const bonoProf = prof > 3 ? Math.round(metros * PAGA_METRO * st.valor * st.bono * activo) + 10 : 0;
    const jornal = prof > 15 && !cfg.pepita ? Math.round(activo * Math.min(1, V.dur / 30) * (JORNAL.base + JORNAL.hondo * prof / g.fondo) * (1 + 0.1 * (cfg.animo || 0))) : 0;
    // Jugar paga, abandonar no: a medias (al salir o si se corta) se cobra lo comido, medio mineral y nada de jornal;
    // y el viaje solo «vale» (cofres, Oficio, puestos...) si acabó jugando o llevaba 30 s de excavación activa.
    const entero = V.gano || (V.fase === 'fin' && !V.abandonado), vale = entero || V.tActivo >= VIAJE_VALE;
    const mineralTotal = entero ? Math.round(V.mineral * (1 + 0.15 * P)) + jornal : Math.floor(V.mineral / 2);
    const premioSellos = (cfg.sellos || []).reduce((s, x) => s + (x.premio || 0), 0);
    return {
      mundo: mundo.id, presion: P, prof, gemas: Math.round((V.gan + bonoProf) * (1 + premioSellos) * (1 + 0.2 * P)), comido: V.comido, comidoAliado: V.comidoAliado, bonoProf,
      visto: !!V.visto, mineral: mineralTotal, jornal: entero ? jornal : 0, entero, vale, desenterrado: V.mineral, fuentes: { ...V.sacado }, dur: V.dur, gano: V.gano, guardianCaido: V.guardianCaido, hallazgos: V.hallazgos.slice(), huevos: V.huevos.slice(), cofres: V.cofres.slice(), chatarra: V.chatarra || 0,
      cuenta: { ...V.cuenta, prof }, estrellas: V.estrellas.map((s) => s.slice()), valorPermanente: st.valorPermanente, semilla: cfg.semilla,
    };
  };
  V.abandona = () => { if (V.fase !== 'fin') V.abandonado = V.fase !== 'gloria'; termina(); };

  let proxMision = 0, proxElite = inicio + 18 + azar() * 40, proxRecord = Math.max(inicio, cfg.recordPrevio || 0) + RECORD_CADA;
  V.paso = (dt = PASO) => {
    if (V.fase === 'mutacion') return;
    V.t += dt; J.feliz -= dt;
    if (V.fase === 'fin' || V.fase === 'listo') return;
    if (V.fase === 'gloria') { V.lento -= dt; if (azar() < 0.3) chispas(azar.entre(1, COLS - 1), g.fondo - azar.entre(1, 8), ['#ff5f8f', '#fff27a', '#59f3ff'][(V.t * 9 | 0) % 3], 12, 12); if (V.lento <= 0) termina(); return; }
    if (V.fase === 'canon') {
      const antes = J.y; J.y = Math.min(inicio, J.y + dt * Math.max(70, inicio / 1.4)); J.ang = Math.PI / 2;
      g.asegurar(Math.ceil(J.y) + 48);
      for (let y = antes; y <= J.y; y += 0.8) muerde(J.x + Math.sin(y * 0.12) * 2.5, y, 2.1, 99);
      J.x = COLS / 2 + Math.sin(J.y * 0.12) * 2.5; J.combo = 0; J.e = J.emax; sacude(5); J.max = J.y; sigueCola();
      if (J.y >= inicio) { V.fase = 'juego'; J.carga = 0; V.barra = 0; J.estrato = g.estratoDe(J.y); for (const a of V.aliados) { a.x = J.x; a.y = J.y; } fis.explota(J.x, J.y, 3.5, true); aterriza(); }
      fis.paso(dt);
      return;
    }
    // ----- juego (movimiento idéntico al del prototipo) -----
    V.dur += dt; if (!quieto()) V.tActivo += dt;
    V.sinMover += dt; if (!dedo.activo) V.sinDedo += dt; else V.sinDedo = 0;
    const est = mundo.estratos[J.estrato];
    J.inv -= dt; J.tc -= dt; if (J.tc <= 0) J.combo = 0;
    if (J.furia > 0) J.furia -= dt; else J.e -= dt * (est.gasto || 1) * st.gastoMult * AVANCE;
    J.muerde = false;
    let vel = 1, extraRad = 0, extraF = 1, fijo = null;
    for (const b of V.impulsos) if (b.t > 0) { b.t -= dt; vel = Math.max(vel, b.vel); extraRad = Math.max(extraRad, b.rad); extraF = Math.max(extraF, b.fuerza); if (b.fijo !== null) fijo = b.fijo; }
    let quiere = Math.PI / 2, marcha = V.sinDedo > 1.5 ? 0.2 : 0.45;
    if (dedo.activo) {
      const dx = dedo.x - J.x, dy = dedo.y - J.y, d = Math.hypot(dx, dy);
      if (d > 0.25) { quiere = Math.atan2(dy, dx); marcha = Math.min(1, 0.35 + d / 3); } else marcha = 0.15;
    }
    if (st.cuelga && !dedo.activo) marcha = 0;        // colgada de su hilo
    if (fijo !== null) quiere = fijo;
    if (vel > 1) marcha = 1;
    let da = quiere - J.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); J.ang += da * Math.min(1, dt * (vel > 1 ? st.giro * 0.5 : st.giro));
    let v = st.vel * AVANCE * marcha * (J.furia > 0 ? 1.55 : 1) * vel;
    const rad = J.rad = st.rad + (J.furia > 0 ? 0.8 : 0) + extraRad, cx = Math.cos(J.ang), cy = Math.sin(J.ang);
    if (J.aturd > 0) { J.aturd -= dt; v *= 0.25; }
    v *= J.mult; J.mult = 1;
    if (cy < -0.3) v *= st.subir;
    if (st.hilo !== 1 && !reg.tipos[g.ver(Math.floor(J.x + cx), Math.floor(J.y + cy))].hp) v *= st.hilo;
    const freno = muerde(J.x + cx * 0.45, J.y + cy * 0.45, rad, dt * extraF);
    if (freno > 0) v *= 0.16; else if (J.muerde) v *= 0.6;
    const ax = J.x, ay = J.y;
    const nx = limite(J.x + cx * v * dt, 0.6, COLS - 0.6);
    if (!bloquea(nx + Math.sign(cx) * 0.4, J.y)) J.x = nx;
    const ny = limite(J.y + cy * v * dt, Math.max(1.2, J.max - 40), g.fondo);
    if (!bloquea(J.x, ny + Math.sign(cy) * 0.4)) J.y = ny;
    corre('alMoverse', J.x - ax, J.y - ay);
    J.max = Math.max(J.max, J.y); if (J.max > V.cuenta.prof) V.cuenta.prof = Math.round(J.max);
    g.asegurar(Math.ceil(J.y) + 48);
    sigueCola();
    if (J.y < ay) V.cuenta.subidas += ay - J.y;
    const u = V.rastro[V.rastro.length - 1];
    if ((J.x - u.x) ** 2 + (J.y - u.y) ** 2 > 0.36) { V.rastro.push({ x: J.x, y: J.y }); if (V.rastro.length > 160) V.rastro.shift(); }
    cofres();
    revisaEscenas();
    if (!V.pico && !V.guardian && cfg.recordPrevio >= 60 && J.y > inicio + (cfg.recordPrevio - inicio) * 0.7 && J.y < g.fondo - 70) { V.pico = true; vetaMadre(); }
    // huevo pendiente: aparece en tu camino, imposible perdérselo
    const hv = !huevoPuesto && cfg.huevos?.[0];
    if (hv && J.y > hv.desde) huevoPuesto = ctx.pon(Math.max(1, Math.min(COLS - 2, Math.round(J.x + Math.cos(J.ang) * 4))), Math.floor(J.y + 5), 'huevo');
    if (st.iman) atrae(J.x, J.y, st.iman, dt * 9);
    for (let k = 0; k < V.aliados.length; k++) V.aliados[k].def.porPaso(ctx, V.aliados[k], dt, k);
    entidades(dt);
    fis.paso(dt);
    corre('porPaso', dt);
    for (const b of g.bifurcaciones) if (!b.usada && J.y > b.r + 1) {
      b.usada = true; const lado = J.x < COLS / 2 ? 0 : 1;
      if (lado === b.riesgo) { V.cuenta.riesgo++; if (azar() < 0.2) ponCofre(lado ? 11 : 3, b.r + 11, g.estratoDe(b.r) + 1, true); } else V.cuenta.seguro++;
    }
    const e = g.estratoDe(J.y);
    if (e > J.estrato) {
      J.estrato = e; texto(COLS / 2, J.y + 3, mundo.estratos[e].n, '#fff', 26); chispas(J.x, J.y, mundo.estratos[e].gema, 30, 14);
      bus.emite('estrato', e); J.e = Math.min(J.emax + st.tope, J.e + 1); texto(J.x, J.y - 1.5, '+1 s', '#8dffb0', 26);
      corre('alEstrato', e);
    }
    const gd = mundo.guardian;
    if (gd && !V.guardianCaido && !V.guardian && J.y > g.fondo - gd.filas - 2) {
      V.guardian = ctx.crea('guardian', COLS / 2, g.fondo - gd.filas / 2 - 4);
      ctx.energia((gd.energia || 8) * (1 - 0.3 * verde) * (mundo.estratos[g.estratoDe(J.y)].gasto || 1));     // en segundos
      V.visto = true;
      if (cfg.heridas) texto(COLS / 2, J.y + 6, 'Sigue herido de la última vez', '#8dffb0', 19);
      bus.emite('guardian_llega', pide, llevas); texto(COLS / 2, J.y + 3, gd.nombre, '#ff9ab8', 34);
      if (verde) texto(COLS / 2, J.y + 4.5, 'Fuerza recomendada ' + pide + ' · tienes ' + llevas, '#ffd0ea', 19);
    }
    // presas doradas: una o dos por viaje, sueltan mineral al cazarlas
    if (mundo.elite && !V.guardian && J.y > proxElite) {
      proxElite = J.y + 90 + azar() * 80;
      const e = ctx.crea(mundo.elite, J.x < COLS / 2 ? COLS - 3 : 3, J.y + 7, { elite: true });
      if (e) { e.r *= 1.3; bus.emite('elite', e); texto(e.x, e.y - 1.5, '¡dorado!', '#ffe14d', 19); }
    }
    // récord: cada tramo nuevo de este mundo paga mineral
    if (J.max > proxRecord) { proxRecord += RECORD_CADA; mineral(RECORD_PAGA, J.x, J.y - 2, 'record'); texto(COLS / 2, J.y - 3, '¡nunca tan hondo!', '#fff27a', 19); }
    if ((proxMision -= dt) <= 0) { proxMision = 0.25; revisaMisiones(); }
    if (V.barra >= V.barraMeta) ofrece();
    if (J.y >= g.fondo - 3.5) {
      V.gano = true; V.cuenta.corazon++; V.cofres.push('corazon'); bus.emite('cofre', 'corazon', J.x, J.y); V.fase = 'gloria'; V.lento = 3.2; suma(mundo.premioCorazon || 1500); J.y = g.fondo - 3.5; bus.emite('destello', 1); sacude(14);
      texto(COLS / 2, g.fondo - 10, '¡EL CORAZÓN!', '#fff', 34); bus.emite('corazon'); bus.emite('vibra', [80, 60, 80, 60, 200]);
    } else if (J.e <= 0) { J.e = 0; termina(); }
  };

  g.asegurar(48);
  for (const c of V.cola) { c.x = J.x; c.y = J.y - 0.5; }
  return V;
}
export { COLS, TAU };
