// Las 48 piezas. Cada una hace algo (`desc`) a cambio de algo (`contra`). `k` crece con el nivel (1; 1,12; 1,24; 1,36).
import { CONJUNTOS } from './conjuntos.js';
import { delante, lado, dobleToque, libre, saltaRoca, empujaRoca, racimo, frenaTopos, cose } from './verbos.js';

export const HUECOS = ['dientes', 'coraza', 'linterna', 'amuleto'];
export const NOMBRE_HUECO = { dientes: 'Dientes', coraza: 'Coraza', linterna: 'Linterna', amuleto: 'Amuleto' };
export const fuerzaNivel = (n) => 1 + 0.12 * ((n || 1) - 1);
const k = (yo) => fuerzaNivel(yo?.nivel);
const M = (f) => (st, n) => f(st, fuerzaNivel(n));          // mods que escalan con el nivel
const paso = (f) => ({ porPaso: f });
const giroDe = (ctx, yo) => { const d = Math.abs(Math.atan2(Math.sin(ctx.J.ang - (yo.a ?? ctx.J.ang)), Math.cos(ctx.J.ang - (yo.a ?? ctx.J.ang)))); yo.a = ctx.J.ang; return d; };
const quietoDedo = (ctx, yo, dt) => { const d = Math.hypot(ctx.V.dedo.x - ctx.J.x, ctx.V.dedo.y - ctx.J.y); yo.q = !ctx.V.dedo.activo || d < 0.4 ? (yo.q || 0) + dt : 0; return yo.q; };
// avisa cada cierto tiempo de algo cercano (señales de linterna)
const senal = (cada, radio, sirve, marca, color) => paso((ctx, yo, dt) => {
  if ((yo.t = (yo.t || 0) - dt) > 0) return;
  yo.t = cada;
  const m = ctx.busca(ctx.J.x, ctx.J.y + 2, radio * k(yo), sirve);
  if (m) ctx.texto(m.c + 0.5, m.r + 0.5, marca, color, 22);
});

const p = (nombre, desc, contra, mods, ganchos) => ({ nombre, desc, contra, mods: mods || undefined, ganchos });
// el efecto en cuatro palabras como mucho, para la tarjeta del cofre
const CORTO = {
  topo: ["Giras, muerdes doble", "Tu túnel te impulsa", "Ves cuevas cercanas", "Doble toque: saltas"],
  raiz: ["Tu estela frena enemigos", "La raíz te cubre", "Ves la raíz cercana", "Un último aliento"],
  hojalatero: ["Cortas raíces al lado", "Rebotas en los bordes", "Señala los hallazgos", "Atrae las gemas"],
  granjero: ["Arrastras las rocas", "Girando apartas enemigos", "Las luces dan más", "Bifurcación da energía"],
  despensa: ["Gema gorda arrastra vecinas", "En recto, más rápido", "Recoge luz cercana", "Mutas antes"],
  madriguero: ["Bocado más ancho", "Primer golpe gratis", "Cada estrato da energía", "Poca energía, gastas menos"],
  cazador: ["Topo cazado da energía", "Los topos roban menos", "Ves a los topos", "Parado, atraes topos"],
  cantor: ["La roca abre lados", "Cada golpe deja energía", "Ves las gemas gordas", "Cuarta gema quiebra otra"],
  costurera: ["Vas más rápido", "Las rocas duelen menos", "Parado, ves gemas ocultas", "La racha aguanta golpes"],
  zangano: ["La miel da energía", "Enemigos te ven tarde", "Ves cuevas cerradas", "Quieto recuperas energía"],
  cerero: ["Muerdes más ancho", "La piedra se ablanda", "Las luces dan más", "Sellas tu túnel"],
  corona: ["Quinto bocado, doble gema", "Aliados muerden más", "Aliados llegan más lejos", "Tu habilidad anima aliados"],
};
const TABLA = {
  topo: [
    p('Palas', 'Al girar muerdes el doble de ancho', 'En recto vas algo más lento', M((st) => { st.vel *= 0.99; }), paso((ctx, yo, dt) => { if (giroDe(ctx, yo) > 0.04) { const [x, y] = delante(ctx, 0.5); ctx.muerde(x, y, ctx.J.rad * 1.1, dt * 0.3 * k(yo)); } })),
    p('Terciopelo', 'Cruzar tu propio túnel te impulsa', 'La piedra dura te frena más', M((st) => { st.dura *= 0.93; }), paso((ctx, yo, dt) => {
      yo.cd = (yo.cd || 0) - dt; const [x, y] = delante(ctx, ctx.J.rad + 0.8), hueco = ctx.leer(Math.floor(x), Math.floor(y)) === 'vacio';
      if (hueco && yo.antes === false && yo.cd <= 0) { yo.cd = 5; ctx.impulsa({ seg: 0.25 * k(yo), vel: 1.2 }); }
      yo.antes = hueco;
    })),
    p('Hocico', 'Marca las cuevas cercanas', 'Las luces dan algo menos de energía', M((st) => { st.luz *= 0.9; }), senal(1.5, 6, (c) => c.id === 'vacio', '○', '#ffd0a0')),
    p('Montículo', 'Suelta y toca: das un salto corto', 'Cada salto gasta energía', null, paso((ctx, yo, dt) => { if (dobleToque(ctx, yo, dt) && ctx.J.e > 2) { libre(ctx, Math.cos(ctx.J.ang) * 0.8 * k(yo), Math.sin(ctx.J.ang) * 0.8 * k(yo)); ctx.chispas(ctx.J.x, ctx.J.y, '#ff9a6a', 8, 7); } })),
  ],
  raiz: [
    p('Zarzas', 'Tu estela atrapa a los enemigos', 'Boca más estrecha', M((st) => { st.rad *= 0.99; }), paso((ctx, yo, dt) => {
      for (const e of ctx.V.ents) if (e.tipo !== 'guardian' && ctx.V.cola.some((q) => (q.x - e.x) ** 2 + (q.y - e.y) ** 2 < 2.2 * k(yo))) { e.x -= (e.vx || 0) * dt; e.y -= (e.vy || 0) * dt; }
    })),
    p('Corteza', 'Parado junto a una raíz te cubres del siguiente golpe', 'Vas algo más lento', M((st) => { st.vel *= 0.99; }), paso((ctx, yo, dt) => {
      if (quietoDedo(ctx, yo, dt) > 1 / k(yo) && ctx.J.escudo < 1 && ctx.busca(ctx.J.x, ctx.J.y, 2, (c) => c.id === 'raiz')) { ctx.J.escudo = 1; ctx.texto(ctx.J.x, ctx.J.y - 1.5, 'corteza', '#8ae83f', 19); }
    })),
    p('Brote', 'Señala la raíz más cercana', 'La racha dura algo menos', M((st) => { st.combo *= 0.97; }), senal(2, 9, (c) => c.id === 'raiz', '↟', '#8ae83f')),
    p('Semilla', 'Una vez por viaje, al quedarte sin fuerzas, la semilla brota y te da un último aliento', 'Empiezas con menos energía', M((st) => { st.energia = Math.round(st.energia * 0.97); }), paso((ctx, yo) => {
      const J = ctx.J;
      if (!yo.x && ctx.V.dur > 8) { yo.x = 1; ctx.texto(J.x, J.y - 1.5, 'semilla plantada', '#8ae83f', 19); }
      if (yo.x && !yo.usada && J.e < 1.5) { yo.usada = true; J.e = Math.min(J.emax, 2 * k(yo)); J.inv = 1; ctx.texto(J.x, J.y - 1.5, '¡brota!', '#8ae83f', 26); }
    })),
  ],
  hojalatero: [
    p('Sierra', 'Corta raíces a los lados', 'Muerde menos de frente', M((st) => { st.fuerza *= 0.92; }), paso((ctx, yo) => { for (const s of [-1, 1]) { const [x, y] = lado(ctx, s, ctx.J.rad + 0.6 * k(yo)), c = Math.floor(x), r = Math.floor(y); if (ctx.leer(c, r) === 'raiz') ctx.rompe(c, r, 'lejos'); } })),
    p('Muelle', 'Rebotas en los bordes con impulso', 'El rebote no se controla', null, paso((ctx, yo, dt) => {
      yo.cd = (yo.cd || 0) - dt; const J = ctx.J;
      if (yo.cd <= 0 && (J.x < 0.75 || J.x > ctx.COLS - 0.75) && Math.abs(Math.cos(J.ang)) > 0.5) { yo.cd = 1.5; ctx.impulsa({ seg: 0.5 * k(yo), vel: 1.8, fijo: Math.PI - J.ang }); }
    })),
    p('Brújula ósea', 'Apunta a los hallazgos enterrados', 'Las luces dan algo menos de energía', M((st) => { st.luz *= 0.92; }), senal(1.5, 10, (c) => c.id === 'raro', '✚', '#ff9ad2')),
    p('Imán tozudo', 'Atrae gemas cercanas', 'Los golpes de roca duelen más', M((st, f) => { st.iman += 0.7 * f; st.golpeRoca *= 1.15; })),
  ],
  granjero: [
    p('Tenaza', 'Arrastras rocas con la boca', 'Muerde algo menos fuerte', M((st) => { st.fuerza *= 0.92; }), paso((ctx) => empujaRoca(ctx, false))),
    p('Erizo', 'Al girar apartas a los enemigos', 'Girar gasta un poco de energía', null, paso((ctx, yo, dt) => {
      if (giroDe(ctx, yo) < 0.05) return;
      ctx.J.e -= dt * 0.1;
      for (const e of ctx.V.ents) if (e.tipo !== 'guardian') { const dx = e.x - ctx.J.x, dy = e.y - ctx.J.y, d = Math.hypot(dx, dy) || 1; if (d < 2.5 * k(yo)) { e.x += (dx / d) * dt * 4; e.y += (dy / d) * dt * 4; } }
    })),
    p('Farol gemelo', 'Las luces dan más energía', 'La racha dura algo menos', M((st, f) => { st.luz *= 1 + 0.12 * f; st.combo *= 0.93; })),
    p('Moneda torcida', 'En las bifurcaciones ganas energía', 'La barra de mutación llena más despacio', M((st) => { st.mutaMeta *= 1.08; }), paso((ctx, yo) => {
      const n = ctx.V.cuenta.riesgo + ctx.V.cuenta.seguro;
      if (n > (yo.n || 0)) { yo.n = n; ctx.energia(3 * k(yo)); }
    })),
  ],
  despensa: [
    p('Cuchara', 'Cada gema gorda arrastra a sus vecinas', 'La piedra te cuesta más', M((st) => { st.roca *= 0.8; }), { alGema(ctx, yo, c, r, base) { if (base > 1) racimo(ctx, yo, c, r, Math.round(k(yo))); } }),
    p('Caparazón', 'Bajando en recto ruedas más deprisa', 'Subiendo vas más lento', null, paso((ctx, yo) => { const s = Math.sin(ctx.J.ang); if (s > 0.9) ctx.acelera(1 + 0.01 * k(yo)); else if (s < -0.3) ctx.acelera(0.8); })),
    p('Luciérnaga', 'Recoge sola la luz que tengas cerca', 'Las luces dan algo menos de energía', M((st) => { st.luz *= 0.92; }), paso((ctx, yo, dt) => {
      if ((yo.t = (yo.t || 0) - dt) > 0) return;
      yo.t = 3; const m = ctx.busca(ctx.J.x, ctx.J.y, 2 * k(yo), (c) => c.id === 'luz');
      if (m) ctx.rompe(m.c, m.r, 'lejos');
    })),
    p('Dado de barro', 'Las mutaciones llegan antes', 'Se ofrece una opción menos', M((st, f) => { st.mutaMeta *= 1 - 0.01 * f; st.opciones -= 1; })),
  ],
  madriguero: [
    p('Dientes de leche', 'Tu bocado es bien más ancho', 'La piedra te cuesta algo más', M((st, f) => { st.rad *= 1 + 0.12 * f; st.roca /= 1 + 0.01 * f; st.dura /= 1 + 0.01 * f; })),
    p('Babero grueso', 'El primer golpe del viaje no hace daño', 'Giras algo más lento', M((st) => { st.escudo += 1; st.giro *= 0.97; })),
    p('Farolillo de cuna', 'Cada estrato nuevo te devuelve energía', 'La barra empieza algo más corta', M((st) => { st.energia = Math.round(st.energia * 0.99); }), { alEstrato(ctx, yo) { ctx.energia(0.8 * k(yo)); } }),
    p('Botón de abrigo', 'Cuando te queda poca energía, avisa y gastas menos', 'La barra es algo menor', M((st) => { st.energia = Math.round(st.energia * 0.99); }), paso((ctx, yo, dt) => {
      if (ctx.J.e < 5) { ctx.J.e += dt * 0.12 * k(yo); if (!yo.dicho) { yo.dicho = true; ctx.texto(ctx.J.x, ctx.J.y - 2, '¡queda poco!', '#ffb26a', 26); } }
    })),
  ],
  cazador: [
    p('Cepo romo', 'Cazar un topo te devuelve energía', 'Boca algo estrecha', M((st) => { st.rad *= 0.98; }), paso((ctx, yo) => { const n = ctx.V.cuenta.topos; if (n > (yo.n || 0)) { yo.n = n; ctx.energia(0.3 * k(yo)); } })),
    p('Zurrón cosido', 'Los topos roban mucho menos', 'Vas algo más lento', M((st) => { st.vel *= 0.99; }), paso((ctx, yo) => { for (const e of ctx.V.ents) if (e.tipo === 'topo' && e.botin > 1 + (2 - k(yo))) e.botin = 1; })),
    p('Ojo de cerradura', 'Marca dónde están los topos', 'Las luces dan algo menos de energía', M((st) => { st.luz *= 0.98; }), paso((ctx, yo, dt) => {
      if ((yo.t = (yo.t || 0) - dt) > 0) return;
      yo.t = 1.6;
      for (const e of ctx.V.ents) if (e.tipo === 'topo' && Math.abs(e.y - ctx.J.y) < 9 * k(yo)) ctx.texto(e.x, e.y - 1, '◉', '#ffe14d', 22);
    })),
    p('Cascabel', 'Parado, llamas a los topos hacia ti', 'Vienen todos, también cuando no conviene', null, paso((ctx, yo, dt) => {
      if (quietoDedo(ctx, yo, dt) < 0.6) return;
      for (const e of ctx.V.ents) if (e.tipo === 'topo') { const dx = ctx.J.x - e.x, dy = ctx.J.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 9 * k(yo)) { e.x += (dx / d) * dt * 4; e.y += (dy / d) * dt * 4; } }
    })),
  ],
  cantor: [
    p('Prisma', 'Al chocar con roca el mordisco rebota y abre a los lados', 'El rebote te desvía', null, paso((ctx, yo, dt) => {
      yo.cd = (yo.cd || 0) - dt; const [x, y] = delante(ctx, ctx.J.rad + 0.4);
      if (yo.cd <= 0 && ctx.leer(Math.floor(x), Math.floor(y)) === 'roca') { yo.cd = 1; for (const s of [-1, 1]) { const [a, b] = lado(ctx, s, 1.4); ctx.muerde(a, b, 1.1 * k(yo), 1, 'lejos'); } ctx.J.ang += 0.5; }
    })),
    p('Geoda', 'Cada golpe deja una gota de energía', 'El golpe aturde un instante', null, { alGolpe(ctx, yo, seg) { ctx.energia(0.3 * k(yo)); ctx.J.aturd = Math.max(ctx.J.aturd, 0.25); return seg; } }),
    p('Espectro', 'Las gemas gordas se ven desde lejos', 'La racha dura algo menos', M((st) => { st.combo *= 0.93; }), senal(1.5, 9, (c) => c.id === 'gorda', '✦', '#c070ff')),
    p('Diapasón', 'Cada cuarta gema seguida quiebra la de al lado', 'Perder la racha pesa más: dura algo menos', M((st) => { st.combo *= 0.9; }), { alGema(ctx, yo, c, r) { if (ctx.J.combo % 8 === 0) racimo(ctx, yo, c, r, Math.round(k(yo))); } }),
  ],
  costurera: [
    p('Aguja', 'Vas más rápido', 'Túnel fino: recoge menos', M((st, f) => { st.vel *= 1 + 0.03 * f; st.rad *= 0.86; })),
    p('Gelatina', 'Las rocas que caen te hacen menos daño', 'Rebotas: giras peor', M((st, f) => { st.golpeRoca *= 1 - 0.25 * f; st.giro *= 0.9; })),
    p('Lupa', 'Al detenerte marcas las gemas gordas ocultas', 'En marcha no ves nada de más', null, paso((ctx, yo, dt) => {
      if (quietoDedo(ctx, yo, dt) < 0.5) return;
      yo.q = -1; const m = ctx.busca(ctx.J.x, ctx.J.y + 3, 8 * k(yo), (c) => c.id === 'gorda' || c.id === 'mineral');
      if (m) ctx.texto(m.c + 0.5, m.r + 0.5, '✦', '#4ff0d8', 26);
    })),
    p('Nudo', 'La racha sobrevive a un choque', 'La racha dura algo menos', M((st) => { st.combo *= 0.92; }), { alGolpe(ctx, yo, seg) { if (ctx.J.combo > 1) ctx.J.tc = ctx.st.combo * k(yo) + 1; return seg; } }),
  ],
  zangano: [
    p('Trompa de cera', 'Sorbe energía de la miel al pasar', 'Muerde menos la roca', M((st) => { st.roca *= 0.85; }), paso((ctx, yo) => { const [x, y] = delante(ctx, ctx.J.rad), c = Math.floor(x), r = Math.floor(y); if (ctx.leer(c, r) === 'miel') ctx.J.e = Math.min(ctx.J.emax, ctx.J.e + 0.004 * k(yo)); })),
    p('Chaleco de polen', 'Los enemigos tardan en verte', 'Vas algo más lento', M((st) => { st.vel *= 0.99; }), paso((ctx, yo) => frenaTopos(ctx, 0.2 * k(yo)))),
    p('Vela de panal', 'Marca las cuevas cerradas', 'La racha dura algo menos', M((st) => { st.combo *= 0.98; }), senal(2, 8, (c) => c.id === 'vacio', '⬡', '#ffb02e')),
    p('Gota quieta', 'Quedarte quieto en un hueco devuelve energía (una vez por estrato)', 'Parado quedas expuesto', null, paso((ctx, yo, dt) => {
      if (yo.e !== ctx.J.estrato && quietoDedo(ctx, yo, dt) > 0.8 && ctx.leer(Math.floor(ctx.J.x), Math.floor(ctx.J.y)) === 'vacio') { yo.e = ctx.J.estrato; ctx.energia(3 * k(yo)); ctx.texto(ctx.J.x, ctx.J.y - 1.5, 'descanso', '#ffb02e', 19); }
    })),
  ],
  cerero: [
    p('Molde', 'Muerdes en hexágono, algo más ancho a los lados', 'Las esquinas quedan sin recoger: avanzas más lento', M((st) => { st.vel *= 0.99; }), paso((ctx, yo, dt) => { for (const s of [-1, 1]) { const [x, y] = lado(ctx, s, ctx.J.rad * 0.9); ctx.muerde(x, y, 0.4, dt * 1.5 * k(yo)); } })),
    p('Delantal tibio', 'La piedra dura se ablanda', 'Vas algo más lento', M((st, f) => { st.dura *= 1 + 0.04 * f; st.vel *= 0.99; })),
    p('Pabilo', 'Las luces dan más energía', 'Barra algo menor', M((st, f) => { st.luz *= 1 + 0.12 * f; st.energia = Math.round(st.energia * 0.99); })),
    p('Sello de cera', 'Al bajar de estrato sellas el túnel a tu espalda', 'No puedes volver por él', null, { alEstrato(ctx, yo) { for (let c = 0; c < ctx.COLS; c++) { const r = Math.floor(ctx.J.y - 3); if (ctx.leer(c, r) === 'vacio') ctx.pon(c, r, 'dura'); } ctx.energia(1 * k(yo)); } }),
  ],
  corona: [
    p('Mandíbula real', 'Cada quinto bocado se lleva también la gema de al lado', 'El resto, algo más estrecho', M((st) => { st.rad *= 0.98; }), { alGema(ctx, yo, c, r) { if ((yo.n = (yo.n || 0) + 1) % 5 === 0) racimo(ctx, yo, c, r, Math.round(k(yo))); } }),
    p('Manto de jalea', 'Tus aliados muerden con más fuerza', 'Tú atraes a los enemigos: golpes más duros', M((st, f) => { st.aliadoFuerza *= 1 + 0.2 * f; st.golpe *= 1.08; })),
    p('Ámbar encendido', 'Tus aliados alcanzan más lejos', 'Las luces dan menos energía', M((st, f) => { st.aliadoAlcance *= 1 + 0.15 * f; st.luz *= 0.97; })),
    p('Corona enana', 'Usar tu habilidad anima a los aliados', 'La habilidad carga más despacio', M((st) => { st.carga *= 0.85; }), paso((ctx, yo, dt) => {
      if (ctx.V.cuenta.habilidades > (yo.n || 0)) { yo.n = ctx.V.cuenta.habilidades; yo.t = 4 * k(yo); }
      if ((yo.t || 0) > 0) { yo.t -= dt; for (const a of ctx.V.aliados) ctx.muerde(a.x, a.y, 1.2, dt * 2, 'aliado'); }
    })),
  ],
};

export const PIEZAS = CONJUNTOS.flatMap((c) => TABLA[c.id].map((q, i) => ({
  id: c.id + '-' + HUECOS[i], corto: CORTO[c.id][i], conjunto: c.id, hueco: HUECOS[i], ranura: HUECOS[i], rareza: c.rareza, mundo: c.mundo, fuente: c.id === 'corona' && HUECOS[i] === 'amuleto' ? 'jefe' : c.fuente, ...q,
})));
