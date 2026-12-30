// Aliados: se ven, excavan o recogen (quien='aliado': el motor limita su parte al 35 %).
// porPaso(ctx, yo, dt, indice). A nivel 5 y 10 se elige una de dos formas (mods).
const excavadora = {
  id: 'miga', nombre: 'Miga', color: '#ff8ac4', funcion: 'Excava y destapa cofres',
  porPaso(ctx, yo, dt, k) {
    // además abre: de vez en cuando quita la piedra o la cera que guarda un cofre cercano
    if ((yo.abre = (yo.abre ?? 3) - dt) <= 0) {
      yo.abre = Math.max(4, 9 - yo.nivel * 0.4);
      const q = ctx.busca(ctx.J.x, ctx.J.y + 4, 7, (d) => d.cofre);
      if (q) { const { c, r } = q; let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const id = ctx.leer(c + x, r + y); if ((id === 'dura' || id === 'cera') && ctx.rompe(c + x, r + y, 'aliado')) n++; } if (n) { ctx.cuenta('ayudas'); ctx.texto(c + 0.5, r - 1, '¡' + yo.def.nombre + ' lo destapa!', '#ff8ac4', 19); } }
    }
    const J = ctx.J, st = ctx.st, a = ctx.V.t * 2.4 * st.aliadoVel + (k * Math.PI * 2) / 3;
    const lejos = 3.2 + (st.rad - 0.8) * 1.4 + st.iman * 0.4;   // siempre fuera de tu boca: si no, no ayuda
    yo.x += (Math.max(0.5, Math.min(ctx.COLS - 0.5, J.x + Math.cos(a) * lejos)) - yo.x) * dt * 5;
    yo.y += (J.y + 1.6 + Math.sin(a) * 2.6 - yo.y) * dt * 5;
    ctx.muerde(yo.x, yo.y, (0.85 + (st.rad - 0.8) * 0.4 + 0.04 * (yo.nivel - 1)) * st.aliadoAlcance, dt * 1.5 * st.aliadoFuerza * (1 + 0.15 * (yo.nivel - 1)), 'aliado');
  },
  formas: [
    { id: 'miga-grandota', nivel: 5, nombre: 'Grandota', desc: 'Muerde más ancho', mods(st) { st.aliadoAlcance *= 1.35; } },
    { id: 'miga-veloz', nivel: 5, nombre: 'Veloz', desc: 'Da vueltas más rápido', mods(st) { st.aliadoVel *= 1.5; } },
    { id: 'miga-taladro', nivel: 10, nombre: 'Taladro', desc: 'Parte la piedra', mods(st) { st.aliadoFuerza *= 2; } },
    { id: 'miga-golosa', nivel: 10, nombre: 'Golosa', desc: 'Cuida tu racha', mods(st) { st.combo += 0.5; } },
  ],
};

const recolectora = {
  id: 'pelusa', nombre: 'Pelusa', color: '#8df2ff', funcion: 'Trae gemas y encuentra luz',
  porPaso(ctx, yo, dt) {
    const J = ctx.J, st = ctx.st;
    // además encuentra: cada cierto rato te acerca una luz o un mineral que ibas a perderte
    if ((yo.halla = (yo.halla ?? 6) - dt) <= 0) {
      yo.halla = Math.max(7, 14 - yo.nivel * 0.5);
      const q = ctx.busca(J.x, J.y + 3, 8 * st.aliadoAlcance, (d) => d.id === 'luz' || d.id === 'mineral');
      if (q) { const { c, r } = q; ctx.chispas(c + 0.5, r + 0.5, '#8df2ff', 12, 8); ctx.texto(c + 0.5, r - 0.5, '¡' + yo.def.nombre + ' lo trae!', '#8df2ff', 19); ctx.rompe(c, r, 'iman'); ctx.cuenta('ayudas'); }
    }
    let tx = J.x - 1.8, ty = J.y - 1.2;
    yo.esperando -= dt;
    let meta = null;
    if (yo.esperando <= 0) meta = ctx.busca(J.x, J.y + 1, (3.5 + 0.6 * yo.nivel) * st.aliadoAlcance, (k) => k.gema);
    if (meta) { tx = meta.c + 0.5; ty = meta.r + 0.5; }
    const dx = tx - yo.x, dy = ty - yo.y, d = Math.hypot(dx, dy), v = (5 + yo.nivel) * st.aliadoVel * dt;
    if (d > v) { yo.x += (dx / d) * v; yo.y += (dy / d) * v; } else { yo.x = tx; yo.y = ty; }
    if (meta && d < 0.6 && !ctx.rompe(meta.c, meta.r, 'aliado')) yo.esperando = 1.2;
  },
  formas: [
    { id: 'pelusa-larga', nivel: 5, nombre: 'Vista larga', desc: 'Busca más lejos', mods(st) { st.aliadoAlcance *= 1.35; } },
    { id: 'pelusa-rauda', nivel: 5, nombre: 'Rauda', desc: 'Vuela más rápido', mods(st) { st.aliadoVel *= 1.5; } },
    { id: 'pelusa-farol', nivel: 10, nombre: 'Farol', desc: 'La energía que encuentras dura más', mods(st) { st.luz += 1; } },
    { id: 'pelusa-iman', nivel: 10, nombre: 'Imantada', desc: 'Te presta un imán', mods(st) { st.iman += 1.2; } },
  ],
};

// sigue al jefe con retraso
function sigue(yo, x, y, dt, v = 4) { yo.x += (x - yo.x) * Math.min(1, dt * v); yo.y += (y - yo.y) * Math.min(1, dt * v); }
const forma = (id, nivel, nombre, desc, mods) => ({ id, nivel, nombre, desc, mods });

const conchi = {
  id: 'conchi', nombre: 'Conchi', color: '#7fd0a0', funcion: 'Escudo contra rocas',
  porPaso(ctx, yo, dt) { sigue(yo, ctx.J.x, ctx.J.y - 1.7, dt, 6); yo.cd = Math.max(0, (yo.cd || 0) - dt); yo.estado = yo.cd ? 'recarga' : 'lista'; },
  ganchos: {
    alGolpe(ctx, yo, seg, fuente) {
      if (yo.cd > 0 || !(fuente === 'roca' || fuente === 'estalactita' || ctx.st.escudoTodo)) return;
      yo.cd = Math.max(4, 14 - yo.nivel) * (ctx.st.escudoRecarga || 1); ctx.chispas(yo.x, yo.y, '#8df2ff', 14, 9); ctx.texto(ctx.J.x, ctx.J.y - 1.2, '¡Conchi para!', '#8df2ff', 19); return 0;
    },
  },
  formas: [
    forma('conchi-gruesa', 5, 'Gruesa', 'Para el golpe más a menudo', (st) => { st.escudoRecarga = 0.65; }),
    forma('conchi-rebote', 5, 'Rebote', 'Las rocas rotas te pagan más', (st) => { st.rocaGana += 8; }),
    forma('conchi-fortin', 10, 'Fortín', 'Para cualquier golpe', (st) => { st.escudoTodo = true; }),
    forma('conchi-reina', 10, 'Reina', 'Todos los golpes duelen menos', (st) => { st.golpe *= 0.7; }),
  ],
};

const olfa = {
  id: 'olfa', nombre: 'Olfa', color: '#ffb36a', funcion: 'Busca secretos',
  porPaso(ctx, yo, dt) {
    const J = ctx.J;
    sigue(yo, yo.tx ?? J.x + 2, yo.ty ?? J.y + 2, dt, 3);
    if ((yo.cd = (yo.cd ?? 7) - dt) > 0) return;
    yo.cd = Math.max(8, 20 - yo.nivel) * (ctx.st.olfaRitmo || 1);
    const c = 1 + Math.floor(ctx.azar() * (ctx.COLS - 2)), r = Math.floor(J.y + 6 + ctx.azar() * 3);
    if (ctx.leer(c, r) !== 'tierra') return;
    ctx.pon(c, r, ctx.azar() < (ctx.st.olfaRaro || 0.12) ? 'raro' : 'mineral');
    yo.tx = c + 0.5; yo.ty = r - 0.5; ctx.chispas(c + 0.5, r + 0.5, '#fff', 8, 6); ctx.emite('olfa', c, r);
  },
  formas: [
    forma('olfa-fina', 5, 'Nariz fina', 'Halla más a menudo', (st) => { st.olfaRitmo = 0.7; }),
    forma('olfa-cava', 5, 'Escarbadora', 'Las gemas gordas pagan más', (st) => { st.gorda *= 1.15; }),
    forma('olfa-oraculo', 10, 'Oráculo', 'Más hallazgos raros', (st) => { st.olfaRaro = 0.3; st.raro += 0.5; }),
    forma('olfa-guia', 10, 'Guía', 'Más cofres en tu camino', (st) => { st.cofre += 0.15; }),
  ],
};

const lumi = {
  id: 'lumi', nombre: 'Lumi', color: '#fff27a', funcion: 'Da energía',
  porPaso(ctx, yo, dt) {
    const J = ctx.J, a = ctx.V.t * 1.6;
    sigue(yo, J.x + Math.cos(a) * 1.8, J.y - 1 + Math.sin(a), dt, 5);
    if ((yo.cd = (yo.cd ?? 8) - dt) > 0 || (yo.dadas || 0) >= 6 + yo.nivel) return;
    yo.cd = (11 - 0.4 * yo.nivel) * (ctx.st.lumiRitmo || 1); yo.dadas = (yo.dadas || 0) + 1;
    ctx.energia(1); ctx.texto(yo.x, yo.y - 0.6, '+1 s', '#8dffb0', 19);
  },
  formas: [
    forma('lumi-calida', 5, 'Cálida', 'La energía que encuentras dura más', (st) => { st.luz += 0.8; }),
    forma('lumi-fria', 5, 'Fría', 'Da luz más a menudo', (st) => { st.lumiRitmo = 0.75; }),
    forma('lumi-sol', 10, 'Sol', 'Más reserva de energía', (st) => { st.energia += 8; }),
    forma('lumi-aurora', 10, 'Aurora', 'El frenesí dura mucho más', (st) => { st.frenesi += 1.5; }),
  ],
};

const mazo = {
  id: 'mazo', nombre: 'Mazo', color: '#c08a5a', funcion: 'Rompe piedra',
  porPaso(ctx, yo, dt) {
    const J = ctx.J, st = ctx.st;
    if ((yo.cd = (yo.cd || 0) - dt) <= 0) { yo.cd = 0.4; const m = ctx.busca(J.x, J.y + 2, 4.5 * st.aliadoAlcance, (k) => k.dura || k.roca); yo.tx = m ? m.c + 0.5 : null; yo.ty = m ? m.r + 0.5 : null; }
    sigue(yo, yo.tx ?? J.x - 2, yo.ty ?? J.y, dt, 3 * st.aliadoVel);
    if (yo.tx != null) ctx.muerde(yo.x, yo.y, 0.8, dt * (0.6 + 0.12 * yo.nivel) * st.aliadoFuerza, 'aliado');
  },
  formas: [
    forma('mazo-pesado', 5, 'Pesado', 'Rompe con más fuerza', (st) => { st.aliadoFuerza *= 1.5; }),
    forma('mazo-doble', 5, 'Doble', 'Alcanza piedra más lejana', (st) => { st.aliadoAlcance *= 1.3; }),
    forma('mazo-martillo', 10, 'Martillo', 'También tú partes la piedra', (st) => { st.dura *= 1.4; st.roca *= 1.4; }),
    forma('mazo-joyero', 10, 'Joyero', 'Las rocas pagan mucho', (st) => { st.rocaGana += 12; }),
  ],
};

// Hitos visibles: a nivel 3 y 7 cada aliado hace algo nuevo en la partida.
const hito = (def, nivel, desc, cada, haz) => {
  const antes = def.porPaso;
  (def.hitos ||= []).push({ nivel, desc });
  def.porPaso = (ctx, yo, dt, k) => {
    antes(ctx, yo, dt, k);
    const t = 'h' + nivel;
    if (!globalThis.SIN_HITOS && yo.nivel >= nivel && (yo[t] = (yo[t] ?? cada / 2) - dt) <= 0) { yo[t] = cada; if (haz(ctx, yo) !== false) ctx.cuenta('ayudas'); }
  };
};
const avisa = (ctx, yo, s) => ctx.texto(yo.x, yo.y - 0.8, s, yo.def.color, 19);
const abajo = (ctx, filas) => [Math.max(1, Math.min(ctx.COLS - 2, Math.floor(ctx.J.x))), Math.floor(ctx.J.y + filas)];
const hueco = (ctx, c, r) => ['tierra', 'vacio', 'dura'].includes(ctx.leer(c, r));
hito(excavadora, 3, 'Abre un pozo delante de ti', 9, (ctx, yo) => { const [c, r] = abajo(ctx, 3); ctx.muerde(c + 0.5, r + 1.5, 2.2, 9, 'lejos'); avisa(ctx, yo, '¡pozo!'); });
hito(excavadora, 7, 'Deja una gema gorda a tu paso', 8, (ctx) => { const [c, r] = abajo(ctx, 5); if (!hueco(ctx, c, r)) return false; ctx.pon(c, r, 'gorda'); });
hito(recolectora, 3, 'Imán breve para ti', 10, (ctx, yo) => { ctx.atrae(ctx.J.x, ctx.J.y, 4.5, 1); avisa(ctx, yo, '¡todo aquí!'); });
hito(recolectora, 7, 'Trae los cofres cercanos', 12, (ctx) => { const q = ctx.busca(ctx.J.x, ctx.J.y + 3, 8, (d) => d.cofre); if (!q) return false; ctx.rompe(q.c, q.r); });
hito(conchi, 3, 'Parte las rocas de encima', 4, (ctx, yo) => { const q = ctx.busca(ctx.J.x, ctx.J.y - 2, 3, (d) => d.roca); if (!q) return false; ctx.rompe(q.c, q.r, 'lejos'); avisa(ctx, yo, '¡crac!'); });
hito(conchi, 7, 'Burbuja: bloquea un golpe de vez en cuando', 14, (ctx, yo) => { if (ctx.J.escudo >= 1) return false; ctx.J.escudo = 1; avisa(ctx, yo, '¡burbuja!'); });
hito(olfa, 3, 'Desentierra mineral delante', 13, (ctx, yo) => { const [c, r] = abajo(ctx, 6); if (!hueco(ctx, c, r)) return false; ctx.pon(c, r, 'mineral'); avisa(ctx, yo, '¡aquí!'); });
hito(olfa, 7, 'Encuentra un cofre enterrado', 30, (ctx, yo) => { const [c, r] = abajo(ctx, 8); if (yo.cofre || !hueco(ctx, c, r)) return false; yo.cofre = true; ctx.pon(c, r, 'cofre_madera'); avisa(ctx, yo, '¡un cofre!'); });
hito(lumi, 3, 'Planta una luz delante', 12, (ctx, yo) => { const [c, r] = abajo(ctx, 5); if (!hueco(ctx, c, r)) return false; ctx.pon(c, r, 'luz'); avisa(ctx, yo, '¡luz!'); });
hito(lumi, 7, 'Deslumbra a los enemigos cercanos', 10, (ctx, yo) => { let n = 0; for (const e of ctx.V.ents) if (e.tipo !== 'guardian' && Math.hypot(e.x - ctx.J.x, e.y - ctx.J.y) < 6) { e.vivo = false; n++; ctx.gana(8, e.x - 0.5, e.y, '#fff27a'); } if (!n) return false; avisa(ctx, yo, '¡destello!'); });
hito(mazo, 3, 'Abre una columna en la piedra', 8, (ctx, yo) => { const [c, r] = abajo(ctx, 2); for (let y = 0; y < 5; y++) { const id = ctx.leer(c, r + y); if (id === 'dura' || id === 'roca') ctx.rompe(c, r + y, 'lejos'); } avisa(ctx, yo, '¡pum!'); });
hito(mazo, 7, 'Convierte piedra en gemas', 11, (ctx, yo) => { const q = ctx.busca(ctx.J.x, ctx.J.y + 3, 5, (d) => d.dura); if (!q) return false; const { c, r } = q; for (let x = -1; x <= 1; x++) if (ctx.leer(c + x, r) === 'dura') ctx.pon(c + x, r, x ? 'gema' : 'gorda'); avisa(ctx, yo, '¡veta!'); });

export default [excavadora, recolectora, conchi, olfa, lumi, mazo];
