// Mutaciones: temporales, solo duran el viaje. mods(st) y/o ganchos. El dinero extra va en st.bono.
export const MUTACIONES = [
  { id: 'mandibula', nombre: 'Mandíbula', desc: 'Boca más ancha', color: '#ff4fa8', mods(st) { st.rad += 0.3; } },
  { id: 'olfato', nombre: 'Olfato', desc: 'Atraes gemas lejanas', color: '#8df2ff', mods(st) { st.iman += 2.2; } },
  { id: 'patas', nombre: 'Patas rápidas', desc: 'Excavas más rápido', color: '#d6ff4a', mods(st) { st.vel *= 1.18; } },
  { id: 'estomago', nombre: 'Estómago hondo', desc: '+8 s de energía', color: '#8dffb0', mods(st) { st.energia += 8; } },
  { id: 'caparazon', nombre: 'Caparazón', desc: 'Aguantas 3 golpes', color: '#bdb8c9', alElegir(ctx) { ctx.J.escudo += 3; } },
  { id: 'ritmo', nombre: 'Buen ritmo', desc: 'Frenesí antes y racha más larga', color: '#fff27a', mods(st) { st.combo += 0.9; st.meta *= 0.7; } },
  { id: 'dientes', nombre: 'Dientes de piedra', desc: 'Rompes piedra y roca enseguida', color: '#dfe9ff', mods(st) { st.dura *= 3; st.roca *= 3; } },
  {
    id: 'eco', nombre: 'Eco', desc: 'Cada gema gorda atrae a sus vecinas', color: '#ff8df0',
    ganchos: { alGema(ctx, yo, c, r, base) { if (base > 1) { ctx.atrae(c + 0.5, r + 0.5, 3.2, 1); ctx.chispas(c + 0.5, r + 0.5, '#ff8df0', 8, 9); } } },
  },
  { id: 'cola', nombre: 'Cola larga', desc: 'Subes y corres por tus túneles', color: '#8dffb0', mods(st) { st.subir *= 1.3; st.hilo *= 1.3; } },
  { id: 'brasa', nombre: 'Brasa', desc: 'El frenesí dura mucho más', color: '#ff8a3a', mods(st) { st.frenesi += 2; } },
  { id: 'gula', desde: 78, nombre: 'Gula', desc: 'Las gemas gordas pagan más', color: '#ffe14d', mods(st) { st.gorda *= 1.3; } },
  { id: 'cuernos', nombre: 'Cuernos', desc: 'Las rocas no te dañan y pagan', color: '#e0c9a0', mods(st) { st.cuernoRoca = true; } },
  { id: 'linterna', desde: 68, nombre: 'Luciérnaga', desc: 'La energía que encuentras dura el doble', color: '#fff6a0', mods(st) { st.luz *= 2; } },
  { id: 'piel', nombre: 'Piel dura', desc: 'Los golpes quitan la mitad', color: '#a0b0d0', mods(st) { st.golpe *= 0.5; } },
  { id: 'manadita', desde: 90, si: (V) => V.aliados.length > 0, nombre: 'Voz de mando', desc: 'Tus aliados rinden el doble', color: '#ff9ad2', mods(st) { st.aliadoFuerza *= 2; st.aliadoVel *= 1.3; } },
  {
    id: 'sifon', desde: 58, nombre: 'Sifón', desc: '+1 s cada 25 gemas', color: '#6ae0ff',
    ganchos: { alGema(ctx, yo) { if ((yo.n = (yo.n || 0) + 1) % 25 === 0) { ctx.energia(1); ctx.texto(ctx.J.x, ctx.J.y - 1.5, '+1 s', '#8dffb0', 19); } } },
  },
  {
    id: 'muelle', desde: 28, nombre: 'Muelle', desc: 'Cada gema gorda te da un empujón', color: '#d6ff4a',
    ganchos: { alGema(ctx, yo, c, r, base) { if (base > 1) ctx.impulsa({ seg: 0.5, vel: 1.7, rad: 0.3, fuerza: 4 }); } },
  },
  {
    id: 'temblor', desde: 38, nombre: 'Temblor', desc: 'Cada golpe parte la piedra de alrededor', color: '#c08a5a',
    ganchos: { alGolpe(ctx) { ctx.muerde(ctx.J.x, ctx.J.y + 1, 2.4, 9, 'lejos'); ctx.sacude(8); } },
  },
  {
    id: 'guia', desde: 48, nombre: 'Bigotes', desc: 'Encuentras más cofres y rarezas', color: '#ffd0ea',
    ganchos: { alElegir() {}, porPaso(ctx, yo, dt) { if ((yo.t = (yo.t ?? 6) - dt) > 0) return; yo.t = 9; const c = 2 + Math.floor(ctx.azar() * 11), r = Math.floor(ctx.J.y) + 8; if (ctx.leer(c, r) === 'tierra') ctx.pon(c, r, ctx.azar() < 0.2 ? 'raro' : 'gorda'); } },
  },
  {
    id: 'antimiel', si: (V) => V.mundo.id === 'panal', nombre: 'Patas de cera', desc: 'La miel no te frena y alimenta más', color: '#ffc21a',
    mods(st) { st.sinMiel = true; st.mielAlimenta = 1.7; },
  },
];
export const EVOLUCIONES = [
  { id: 'trituradora', nombre: 'Trituradora', desc: 'Boca enorme que cobra cada roca', requiere: ['mandibula', 'dientes'], color: '#ffa13d', mods(st) { st.rad += 0.3; st.rocaGana += 6; st.bono *= 1.2; } },
  {
    id: 'aspiradora', nombre: 'Aspiradora', desc: 'Todo lo brillante viene a ti', requiere: ['olfato', 'eco'], color: '#8df2ff',
    mods(st) { st.iman += 2; st.bono *= 1.15; },
  },
  { id: 'cohete', nombre: 'Cohete', desc: 'Velocidad de vértigo por todas partes', requiere: ['patas', 'cola'], color: '#d6ff4a', mods(st) { st.vel *= 1.2; st.giro *= 1.4; st.fuerza *= 1.5; } },
  { id: 'latido', nombre: 'Latido', desc: 'Las gemas alargan el viaje', requiere: ['estomago', 'sifon'], color: '#6ae0ff', ganchos: { alGema(ctx, yo) { if ((yo.n = (yo.n || 0) + 1) % 20 === 0) ctx.energia(1.5); } } },
  { id: 'corte', nombre: 'Corte Real', desc: 'Frenesí casi sin fin', secreta: true, requiere: ['ritmo', 'brasa'], color: '#fff27a', mods(st) { st.meta *= 0.7; st.frenesi += 1.5; st.bono *= 1.15; } },
  { id: 'terremoto', nombre: 'Terremoto', desc: 'A tu paso cede toda la piedra', secreta: true, requiere: ['caparazon', 'temblor'], color: '#c08a5a', alElegir(ctx) { ctx.J.escudo += 3; }, mods(st) { st.dura *= 3; st.roca *= 3; st.rocaGana += 4; } },
];
