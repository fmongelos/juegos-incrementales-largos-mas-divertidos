// 12 conjuntos de la primera entrega. `bono`: mejora permanente con las 4 piezas HALLADAS (25 % con 2, 50 % con 3).
// `dos` y `cuatro`: efecto activo al LLEVAR 2 o 4 piezas puestas. De épico en adelante cambian cómo se excava.
// id, material, motivo, color y formas los usa el arte (arte/equipo.js: registraConjuntos).
import { delante, lado, dobleToque, libre, saltaRoca, empujaRoca, racimo, frenaTopos, cose, pagaMineral, casco } from './verbos.js';

export const NOMBRE_BONO = { iman: 'Imán', suerte: 'Suerte', boca: 'Boca', giro: 'Giro', regla: 'Regla del mundo', racha: 'Racha', perforacion: 'Perforación', energia: 'Energía máxima', arranque: 'Arranque sin gasto', guardian: 'Avance ante guardianes', velocidad: 'Velocidad', agua: 'Agua y miel', golpe: 'Menos daño por golpes', ayuda: 'Ayuda de aliados' };
const c = (id, nombre, rareza, mundo, fuente, tipo, valor, arte, dos, cuatro) => ({ id, nombre, rareza, mundo, fuente, bono: { tipo, valor }, ...arte, dos, cuatro });

export const CONJUNTOS = [
  c('topo', 'Topo de Terciopelo', 'raro', 'huerto', 'cofre', 'giro', 0.045, { material: 'piedra', motivo: 'garra', color: '#ff9a6a' },
    { desc: 'Giro cerrado', mods(st) { st.giro *= 1.35; } },
    { desc: 'Insiste contra una roca y te sumerges para salir al otro lado', mods(st) { st.giro *= 1.35; }, ganchos: { porPaso(ctx, yo, dt) { saltaRoca(ctx, yo, dt, 1.2); } } }),
  c('raiz', 'Raíz Vieja', 'epico', 'huerto', 'cofre', 'regla', 0.04, { material: 'madera', motivo: 'hoja', color: '#8ae83f' },
    { desc: 'Las lianas te agarran: los impulsos duran un 20 % más', ganchos: { alImpulso(ctx, yo, clave) { if (clave === 'mundo') ctx.V.impulsos[0].t *= 1.2; } } },
    { desc: 'Suelta y vuelve a tocar: lanzas una liana y te balanceas en arco, abriendo un tajo ancho (cada 9 s; nada te toca mientras dura)', ganchos: { porPaso(ctx, yo, dt) {
      yo.cd = (yo.cd || 0) - dt;
      if (dobleToque(ctx, yo, dt) && yo.cd <= 0) { yo.cd = 16; yo.arco = 0.45; ctx.J.inv = Math.max(ctx.J.inv, 1.5); const m = ctx.busca(ctx.J.x, ctx.J.y + 2, 6, (k) => k.gema); yo.giro = (m ? Math.sin(Math.atan2(m.r + 0.5 - ctx.J.y, m.c + 0.5 - ctx.J.x) - ctx.J.ang) : Math.cos(ctx.J.ang)) >= 0 ? 1 : -1; ctx.sonido('raiz'); ctx.texto(ctx.J.x, ctx.J.y - 2, '¡Liana!', '#8ae83f', 26); }
      if (yo.arco > 0) {
        yo.arco -= dt; ctx.J.ang += yo.giro * dt * 0.8;
        const [x, y] = delante(ctx, 1.6); ctx.muerde(x, y, 1.1, dt * 9, 'lejos');
      }
    } } }),
  c('hojalatero', 'Hojalatero del Huerto', 'comun', 'huerto', 'cofre', 'racha', 0.05, { material: 'metal', motivo: 'engrane', color: '#59c8ff' },
    { desc: 'La racha perdona una pausa breve', mods(st) { st.combo += 0.35; } },
    { desc: 'La racha aguanta rodeos, y cada racha de 25 gemas suelta mineral (hasta 3 por viaje)', mods(st) { st.combo += 0.8; }, ganchos: { alGema(ctx, yo) { if (ctx.J.combo % 25 === 0) pagaMineral(ctx, yo, 3); } } }),
  c('granjero', 'Granjero Testarudo', 'comun', 'cristal', 'cofre', 'perforacion', 0.03, { material: 'madera', motivo: 'trebol', color: '#d6ff4a' },
    { desc: 'Empujas rocas hacia los lados', ganchos: { porPaso(ctx) { empujaRoca(ctx, false); } } },
    { desc: 'Arrastras cualquier roca, también hacia abajo, y la sueltas donde quieras', ganchos: { porPaso(ctx) { empujaRoca(ctx, true); } } }),
  c('despensa', 'Despensa de Barro', 'comun', 'cristal', 'cofre', 'energia', 0.03, { material: 'piedra', motivo: 'espiral', color: '#ff8a3d' },
    { desc: 'Una gema gorda se lleva de un bocado una gema pegada', ganchos: { alGema(ctx, yo, x, y, base) { if (base > 1) racimo(ctx, yo, x, y, 1); } } },
    { desc: 'Cada gema gorda se lleva de un bocado dos gemas pegadas', ganchos: { alGema(ctx, yo, x, y, base) { if (base > 1) racimo(ctx, yo, x, y, 2); } } }),
  c('madriguero', 'Madriguero Novato', 'comun', 'huerto', 'mision', 'arranque', 1, { material: 'hueso', motivo: 'corazon', color: '#ff4fa8' },
    { desc: 'El primer segundo del viaje no gasta energía', ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.dur < 1) ctx.J.e = Math.min(ctx.J.emax, ctx.J.e + dt); } } },
    { desc: 'Los primeros 2 s del viaje no gastan energía', ganchos: { porPaso(ctx, yo, dt) { if (ctx.V.dur < 2) ctx.J.e = Math.min(ctx.J.emax, ctx.J.e + dt); } } }),
  c('cazador', 'Cazador de Ladrones', 'raro', 'huerto', 'guardian', 'guardian', 0.045, { material: 'oro', motivo: 'ojo', color: '#ffe14d' },
    { desc: 'Los topos van más lentos', ganchos: { porPaso(ctx) { frenaTopos(ctx, 0.35, false, 'topo'); } } },
    { desc: 'Un topo que cruza tu túnel tropieza y suelta lo robado', ganchos: { porPaso(ctx) {
      frenaTopos(ctx, 0.35, false, 'topo');
      for (const e of ctx.V.ents) if (e.tipo === 'topo' && e.botin > 0 && ctx.leer(Math.floor(e.x), Math.floor(e.y)) === 'vacio') { ctx.gana(Math.ceil(e.botin / 4), e.x - 0.5, e.y | 0, '#fff27a'); ctx.texto(e.x, e.y - 1, '¡tropezón!', '#fff27a', 19); e.botin = 0; e.cd = 1.5; }
    } } }),
  c('cantor', 'Cantor de Cristal', 'epico', 'cristal', 'cofre', 'regla', 0.04, { material: 'cristal', motivo: 'cristal', color: '#c070ff' },
    { desc: 'Cada duodécima gema seguida resuena y rompe las de al lado', ganchos: { alGema(ctx, yo, x, y) { if (ctx.J.combo % 12 === 0) racimo(ctx, yo, x, y, 3); } } },
    { desc: 'Cada veinticinco gemas tienden una cadena: un túnel fino salta solo hasta la veta más cercana', ganchos: { alGema(ctx, yo) {
      if (yo.dentro || (yo.n = (yo.n || 0) + 1) < 25) return;
      const m = ctx.busca(ctx.J.x, ctx.J.y + 2, 4.5, (k) => k.gema);
      if (!m) return;
      yo.n = 0; yo.dentro = true;
      const dx = m.c + 0.5 - ctx.J.x, dy = m.r + 0.5 - ctx.J.y, pasos = Math.ceil(Math.hypot(dx, dy) / 0.7), mx = m.c, mr = m.r;
      for (let i = 1; i <= pasos; i++) ctx.muerde(ctx.J.x + (dx * i) / pasos, ctx.J.y + (dy * i) / pasos, 0.4, 2, 'lejos');
      racimo(ctx, { dentro: false }, mx, mr, 2); ctx.chispas(mx + 0.5, mr + 0.5, '#c070ff', 12, 9); yo.dentro = false;
    } } }),
  c('costurera', 'Costurera Fina', 'raro', 'cristal', 'cofre', 'velocidad', 0.025, { material: 'sombra', motivo: 'nudo', color: '#4ff0d8' },
    { desc: 'Tu túnel estorba a quien te sigue', ganchos: { porPaso(ctx) { frenaTopos(ctx, 0.25, true); } } },
    { desc: 'Coses el paso: el túnel se cierra detrás de ti', ganchos: { porPaso(ctx, yo, dt) { cose(ctx, yo, dt, 'tierra', 1); } } }),
  c('zangano', 'Zángano Perezoso', 'comun', 'panal', 'cofre', 'agua', 0.035, { material: 'oro', motivo: 'hexagono', color: '#ffb02e' },
    { desc: 'La miel te frena la mitad', ganchos: { alMoverse(ctx, yo, dx, dy) { if (ctx.leer(Math.floor(ctx.J.x), Math.floor(ctx.J.y)) === 'miel') ctx.acelera(1.5); } } },
    { desc: 'En línea recta nada te frena: coges un 8 % más de carrerilla', ganchos: { alMoverse(ctx, yo) {
      const d = Math.abs(Math.atan2(Math.sin(ctx.J.ang - (yo.a ?? ctx.J.ang)), Math.cos(ctx.J.ang - (yo.a ?? ctx.J.ang))));
      yo.a = ctx.J.ang; yo.recto = d < 0.03 ? (yo.recto || 0) + 1 : 0;
      if (ctx.leer(Math.floor(ctx.J.x), Math.floor(ctx.J.y)) === 'miel') ctx.acelera(2); else if (yo.recto > 30) ctx.acelera(1.08);
    } } }),
  c('cerero', 'Cerero', 'raro', 'panal', 'cofre', 'golpe', 0.06, { material: 'oro', motivo: 'gota', color: '#ff5f6c' },
    { desc: 'La cera amortigua: los golpes quitan un 8 % menos', mods(st) { st.golpe *= 0.92; } },
    { desc: 'Dejas un tapón de cera detrás que corta el paso', mods(st) { st.golpe *= 0.92; }, ganchos: { porPaso(ctx, yo, dt) { cose(ctx, yo, dt, 'dura', 3); } } }),
  c('corona', 'Corona de Obreras', 'legendario', 'panal', 'cofre', 'ayuda', 0.05, { material: 'oro', motivo: 'sol', color: '#ffc23d' },
    { desc: 'Tus aliados siguen los bordes de tu trazo', ganchos: { porPaso(ctx, yo, dt) {
      // en los bordes de tu trazo, donde aún queda algo que morder
      ctx.V.aliados.forEach((a, i) => { const q = ctx.V.cola[Math.min(2, i)], s = (i % 2 ? 1 : -1) * (ctx.J.rad + 0.7); a.x += (q.x - Math.sin(ctx.J.ang) * s - a.x) * dt * 6; a.y += (q.y + Math.cos(ctx.J.ang) * s - a.y) * dt * 6; });
    } } },
    { desc: 'Dos obreras van a tus costados y ensanchan el túnel', ganchos: { porPaso(ctx, yo, dt) {
      for (const s of [-1, 1]) { const [x, y] = lado(ctx, s, ctx.J.rad + 0.35); ctx.muerde(x, y, 0.4, dt * 0.5, 'aliado'); }
      ctx.V.aliados.forEach((a, i) => { const [x, y] = lado(ctx, i % 2 ? 1 : -1, ctx.J.rad + 0.6); a.x += (x - a.x) * dt * 1.5; a.y += (y - a.y) * dt * 1.5; });
    } } }),
];

// La mejora permanente, en palabras de quien juega.
const PREMIO = {"topo": "Giras más rápido siempre", "raiz": "Las raíces rinden más", "hojalatero": "La racha dura más", "granjero": "Rompes piedra antes", "despensa": "Cada viaje dura más", "madriguero": "Empiezas sin gastar energía", "cazador": "Aguantas ante los guardianes", "cantor": "Los cristales rinden más", "costurera": "Excavas más rápido", "zangano": "La miel frena menos", "cerero": "Los golpes quitan menos", "corona": "Tus aliados muerden más"};
for (const x of CONJUNTOS) x.premio = PREMIO[x.id];

// Con las cuatro puestas, estos conjuntos se quedan sin las pegas de sus piezas.
const porId = (id) => CONJUNTOS.find((c) => c.id === id);
for (const id of ['topo', 'raiz', 'hojalatero', 'granjero', 'cazador']) { porId(id).sinPegas = true; porId(id).cuatro.desc += '. Sus piezas pierden las pegas'; }
// Premios que no son gemas: casco, mineral o cofre. Se suman al efecto que ya tiene cada conjunto.
function ademas(id, desc, ganchos) {
  const e = porId(id).cuatro, antes = e.ganchos || {};
  e.desc += '. ' + desc;
  e.ganchos = { ...antes };
  for (const k in ganchos) e.ganchos[k] = antes[k] ? (...a) => { antes[k](...a); ganchos[k](...a); } : ganchos[k];
}
ademas('raiz', 'Al bajar de estrato estrenas casco', { alEstrato(ctx) { casco(ctx); } });
ademas('granjero', 'Al bajar de estrato estrenas casco', { alEstrato(ctx) { casco(ctx); } });
ademas('cerero', 'Al bajar de estrato estrenas casco', { alEstrato(ctx) { casco(ctx); } });
ademas('corona', 'Cada estrato nuevo, las obreras traen mineral (hasta 3 por viaje)', { alEstrato(ctx, yo) { pagaMineral(ctx, yo, 3); } });
ademas('zangano', 'Cada estrato nuevo trae mineral (hasta 2 por viaje)', { alEstrato(ctx, yo) { pagaMineral(ctx, yo, 2); } });
ademas('cazador', 'Cada topo cazado deja mineral (hasta 3 por viaje)', { porPaso(ctx, yo) { const n = ctx.V.cuenta.topos || 0; if (n > (yo.topos || 0)) { yo.topos = n; pagaMineral(ctx, yo, 3); } } });
ademas('madriguero', 'Al llegar al tercer estrato te llevas un cofre de madera', { alEstrato(ctx, yo, e) { if (e >= 2 && !yo.cofre) { yo.cofre = true; const caja = ctx.V.cfg.caja; if (caja) ctx.V.chatarra = (ctx.V.chatarra || 0) + 10; else ctx.V.cofres.push('madera'); ctx.texto(ctx.J.x, ctx.J.y - 2, caja ? '+10 chatarra' : '¡Cofre!', '#ffe14d', 26); } } });
// El novato cambia parte de sus gemas por mineral: gemas un 8 % más baratas y mineral en cada estrato nuevo.
ademas('madriguero', 'Cada estrato nuevo trae mineral (hasta 3 por viaje) a cambio de un 8 % de las gemas', { alEstrato(ctx, yo) { pagaMineral(ctx, yo, 3); } });
porId('madriguero').cuatro.mods = (st) => { st.valor *= 0.92; };
