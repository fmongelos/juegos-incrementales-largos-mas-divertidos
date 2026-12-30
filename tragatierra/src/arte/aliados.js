// Los 12 aliados, sus formas de nivel 5 y 10, y los huevos de cada mundo.
import { pintaArticulado } from './articulado.js';
import { mordisco } from './pintados.js';
import { trazo, TAU, TINTA, mezcla, alfa, pieza, destello, disco, linea, halo, sombraSuave, sprite, hay, estampa, pCirculo, pElipse, pPoli, pBlando, estrella , acabadoPintado, escala } from './materiales.js';
import { imagen, cabe } from './imagenes.js';
import { ojo, personaje, volumen } from './personajes.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, NADA = {};
const vol = (g, path, color, lin, d = 7, extra = NADA) => volumen(g, path, color, lin, d, extra, 3.2);
const miembro = (g, pts, lin, col, a) => { linea(g, pts, lin, a + 5.5); linea(g, pts, col, a); };

// formas: [id, nombre, accesorio, color]; las dos primeras son de nivel 5, las otras de nivel 10
const F = (id, a5, b5, a10, b10) => [a5, b5, a10, b10].map(([suf, nombre, acc, color], i) => ({ id: `${id}-${suf}`, nivel: i < 2 ? 5 : 10, nombre, acc, color }));
export const ALIADOS = {
  miga: { nombre: 'Miga', funcion: 'Excava a tu lado', color: '#ff8ac4', formas: F('miga', ['grandota', 'Grandota', 'colmillazos', '#ff5fa0'], ['veloz', 'Veloz', 'aletas', '#ff9a5a'], ['taladro', 'Taladro', 'taladro', '#e070ff'], ['golosa', 'Golosa', 'corona', '#ffc23d']) },
  pelusa: { nombre: 'Pelusa', funcion: 'Trae las gemas', color: '#8df2ff', formas: F('pelusa', ['larga', 'Vista larga', 'lentes', '#6fd0ff'], ['rauda', 'Rauda', 'aletas', '#8dffc8'], ['farol', 'Farol', 'farol', '#ffe27a'], ['iman', 'Imantada', 'iman', '#c79bff']) },
  conchi: { nombre: 'Conchi', funcion: 'Escudo contra rocas', color: '#63c96a', formas: F('conchi', ['gruesa', 'Gruesa', 'casco', '#3fae7a'], ['rebote', 'Rebote', 'cuernos', '#8ac83a'], ['fortin', 'Fortín', 'puas', '#2f9ab0'], ['reina', 'Reina', 'corona', '#c8d84a']) },
  olfa: { nombre: 'Olfa', funcion: 'Busca secretos', color: '#c99a7a', formas: F('olfa', ['fina', 'Nariz fina', 'lentes', '#d8a0b8'], ['cava', 'Cavadora', 'casco', '#b88a5a'], ['oraculo', 'Oráculo', 'ojo3', '#9a7ad8'], ['guia', 'Guía', 'farol', '#e8c060']) },
  lumi: { nombre: 'Lumi', funcion: 'Da energía', color: '#ffe45c', formas: F('lumi', ['calida', 'Cálida', 'aura', '#ffb02e'], ['fria', 'Constante', 'antenas', '#b0ff6a'], ['sol', 'Solecito', 'rayos', '#ffd23a'], ['aurora', 'Aurora', 'corona', '#7df0ff']) },
  mazo: { nombre: 'Mazo', funcion: 'Rompe piedra', color: '#ff7a4a', formas: F('mazo', ['pesado', 'Pesado', 'casco', '#e8523a'], ['doble', 'Dos pinzas', 'pinza2', '#ff9a3a'], ['martillo', 'Martillo', 'puas', '#a85ad8'], ['joyero', 'Joyero', 'corona', '#ffc23d']) },
  trino: { nombre: 'Trino', funcion: 'Alarga la racha', color: '#5ab0ff', formas: F('trino', ['eco', 'Eco', 'antenas', '#7a8cff'], ['brio', 'Brío', 'aletas', '#4fe0c8'], ['coro', 'Coro', 'aura', '#c070ff'], ['fenix', 'Fénix', 'rayos', '#ff7a3a']) },
  gorgo: { nombre: 'Gorgo', funcion: 'Espanta enemigos', color: '#a6d83a', formas: F('gorgo', ['rugido', 'Rugido', 'colmillazos', '#d8b83a'], ['gola', 'Gran gola', 'puas', '#3ac8a0'], ['terror', 'Terror', 'ojo3', '#e8524a'], ['rey', 'Rey', 'corona', '#58b84a']) },
  baba: { nombre: 'Baba', funcion: 'Marca rutas', color: '#ff9ad8', formas: F('baba', ['brillo', 'Brillante', 'aura', '#c79bff'], ['larga', 'Memoriosa', 'lentes', '#ffb08a'], ['faro', 'Faro', 'farol', '#8df2ff'], ['mapa', 'Cartógrafa', 'casco', '#8dffb0']) },
  polo: { nombre: 'Polo', funcion: 'Imán', color: '#ff4a5a', formas: F('polo', ['amplio', 'Amplio', 'antenas', '#ff4ab0'], ['fino', 'Selectivo', 'lentes', '#4a8aff'], ['tormenta', 'Tormenta', 'rayos', '#8a5aff'], ['rey', 'Magnate', 'corona', '#ff9a2a']) },
  eco: { nombre: 'Eco', funcion: 'Copia tu habilidad', color: '#c9b8ff', formas: F('eco', ['nitido', 'Nítido', 'antenas', '#8ae8ff'], ['largo', 'Largo', 'aura', '#ffa8d8'], ['doble', 'Doble', 'pinza2', '#a8ffb0'], ['maestro', 'Maestro', 'ojo3', '#fff0a0']) },
  petardo: { nombre: 'Petardo', funcion: 'Explota (el único)', color: '#4a4468', formas: F('petardo', ['gordo', 'Gordo', 'casco', '#6a3a5a'], ['mecha', 'Mecha corta', 'antenas', '#3a5a78'], ['racimo', 'Racimo', 'puas', '#4a6a3a'], ['cometa', 'Cometa', 'aletas', '#3a3a8a']) },
};
export const IDS_ALIADOS = Object.keys(ALIADOS);

// ojos grandes de frente
const ojos = (g, o, x, y, sep, r, lin, iris) => { for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,80,130,.38)'; g.fill(pElipse(x + s * (sep + r * 0.7), y + r * 0.95, r * 0.55, r * 0.34)); } for (const s of [-1, 1]) ojo(g, x + s * sep, y, r, o.mx, o.my, o.cara, s, lin, iris); };
const boquita = (g, x, y, w, lin, abierta) => { g.strokeStyle = lin; g.lineWidth = 3; if (abierta) { g.fillStyle = '#4a0730'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * 1.9, x + w, y); g.closePath(); g.fill(); g.stroke(); } else { g.beginPath(); g.arc(x, y - w * 0.5, w, 0.6, Math.PI - 0.6); g.stroke(); } };

// cuerpos en caja de 100x100 (cabeza y cuerpo de frente)
const CUERPO = {
  pelusa(g, t, c, lin, o) { // bolita peluda voladora
    for (const s of [-1, 1]) { g.save(); g.translate(s * 27, -6); g.rotate(s * (-0.45 + sen(t * 30) * 0.3)); vol(g, pElipse(s * 12, 0, 18, 10), '#eaffff', lin, 4); g.restore(); }
    const p = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 2 ? 35 : 28; p.push(cos(a) * r, sen(a) * r); }
    vol(g, pBlando(p), c, lin, 9); ojos(g, o, 0, -4, 11, 9.5, lin); boquita(g, 0, 11, 6, lin, o.abre); linea(g, [-2, -30, -8, -42], lin, 4); disco(g, -8, -43, 5, '#fff');
  },
  conchi(g, t, c, lin, o) { // tortuga con caparazón de cúpula
    for (const s of [-1, 1]) vol(g, pElipse(s * 24, 34, 12, 9), '#d8e88a', lin, 4);
    const cup = trazo(); cup.moveTo(-42, 14); cup.bezierCurveTo(-44, -48, 44, -48, 42, 14); cup.closePath(); vol(g, cup, c, lin, 11, { textura: (q) => { for (const [x, y, r] of [[0, -22, 13], [-25, -4, 9], [25, -4, 9]]) { const p = []; for (let i = 0; i < 6; i++) p.push(x + cos((i / 6) * TAU) * r, y + sen((i / 6) * TAU) * r); q.strokeStyle = alfa(lin, 0.7); q.lineWidth = 3; q.stroke(pPoli(p)); } } });
    vol(g, pElipse(0, 17, 23, 19), '#e4f29a', lin, 6); ojos(g, o, 0, 13, 9, 7.5, lin); boquita(g, 0, 27, 5, lin, o.abre);
  },
  olfa(g, t, c, lin, o) { // topo nariz de estrella
    for (const s of [-1, 1]) { vol(g, pElipse(s * 32, 24, 14, 10, s * 0.6), '#ffc0b0', lin, 4); for (let k = -1; k <= 1; k++) linea(g, [s * 40, 27 + k * 5, s * 47, 30 + k * 7], '#fff', 3); }
    vol(g, pBlando([0, -36, 27, -28, 33, 14, 22, 36, -22, 36, -33, 14, -27, -28]), c, lin, 11);
    ojos(g, o, 0, -14, 12, 6.5, lin);
    vol(g, estrella(0, 8 + sen(t * 6), 17 + sen(t * 9) * 1.5, 9, 0.55, t * 0.6), '#ff7a9c', lin, 4); disco(g, -4, 7, 2.6, lin); disco(g, 4, 7, 2.6, lin); boquita(g, 0, 29, 5, lin, o.abre);
  },
  lumi(g, t, c, lin, o) { // luciérnaga bombilla
    halo(g, 0, 16, 55, c, 0.85 + sen(t * 5) * 0.15);
    for (const s of [-1, 1]) { g.save(); g.translate(s * 16, -14); g.rotate(s * (-0.6 + sen(t * 34) * 0.25)); g.fillStyle = 'rgba(225,248,255,.85)'; g.strokeStyle = lin; g.lineWidth = 3; g.beginPath(); g.ellipse(s * 18, 0, 20, 10, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    vol(g, pElipse(0, 17, 24, 25), c, mezcla(c, '#5a2a00', 0.8), 8, { claro: '#fffbe0' }); destello(g, -9, 9, 7, 0.95);
    for (const s of [-1, 1]) { linea(g, [s * 8, -30, s * 17, -43], lin, 3.5); disco(g, s * 17, -44, 4.5, lin); }
    vol(g, pElipse(0, -15, 23, 20), '#5a3a6e', lin, 7); ojos(g, o, 0, -17, 10, 8, lin); boquita(g, 0, -4, 4.5, lin, o.abre);
  },
  mazo(g, t, c, lin, o) { // cangrejo ermitaño con una pinza enorme
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) miembro(g, [s * 16, 24 + i * 6, s * (30 + i * 4), 30 + i * 4 + sen(t * 9 + i) * 2, s * (32 + i * 4), 42], lin, c, 5);
    vol(g, pBlando([-2, -38, 26, -28, 30, 0, 14, 8, -14, 8, -28, -4, -22, -30]), '#d8c0a0', lin, 9); linea(g, [-18, -20, 2, -28, 16, -16, 6, -6, -4, -14], alfa(lin, 0.7), 3.5);
    vol(g, pElipse(-4, 18, 25, 20), c, lin, 8); ojos(g, o, -5, 10, 9.5, 8, lin, '#ffd23a'); boquita(g, -5, 27, 5, lin, o.abre);
    const golpe = o.abre ? abs(sen(t * 9)) * 0.5 : 0;
    g.save(); g.translate(22, 16); g.rotate(-golpe); miembro(g, [0, 0, 10, -4], lin, c, 9); vol(g, pBlando([6, -4, 12, -28, 30, -34, 42, -22, 30, -18, 40, -8, 30, 6, 14, 6]), c, lin, 7); destello(g, 20, -20, 4); g.restore();
  },
  trino(g, t, c, lin, o) { // pájaro cantor con cresta
    for (const [a, L] of [[-0.5, 20], [0, 26], [0.5, 20]]) { g.save(); g.translate(0, -26); g.rotate(a + sen(t * 4) * 0.08); vol(g, pElipse(0, -L * 0.55, 6, L * 0.55), '#ffd23a', lin, 3); g.restore(); }
    for (const s of [-1, 1]) { g.save(); g.translate(s * 27, 8); g.rotate(s * (0.3 - sen(t * 20) * 0.5)); vol(g, pBlando([0, -8, s * 22, 2, s * 18, 10, s * 8, 14, 0, 10]), mezcla(c, '#10205a', 0.3), lin, 4); g.restore(); }
    vol(g, pElipse(0, 5, 31, 32), c, lin, 10, { textura: (q) => { q.fillStyle = '#eaf6ff'; q.fill(pElipse(0, 26, 20, 18)); } }); ojos(g, o, 0, -5, 12, 9.5, lin);
    const ab = o.abre ? abs(sen(t * 11)) * 7 : 1; vol(g, pPoli([-9, 8, 0, 4, 9, 8, 0, 14]), '#ffb02e', lin, 3); vol(g, pPoli([-6, 11 + ab * 0.3, 0, 19 + ab, 6, 11 + ab * 0.3, 0, 14 + ab * 0.3]), '#e8821a', lin, 2);
    for (const s of [-1, 1]) linea(g, [s * 8, 36, s * 11, 45], '#e8821a', 4);
    const u = (t * 0.8) % 1; if (o.abre) { g.globalAlpha = 1 - u; miembro(g, [28 + u * 12, 4 - u * 26, 28 + u * 12, -12 - u * 26, 36 + u * 12, -9 - u * 26], lin, '#fff', 3); disco(g, 25 + u * 12, 4 - u * 26, 4.5, '#fff'); g.globalAlpha = 1; }
  },
  gorgo(g, t, c, lin, o) { // lagarto de gola
    const ab = o.abre ? 1 + sen(t * 14) * 0.06 : 0.9;
    g.save(); g.scale(ab, ab); vol(g, estrella(0, -4, 46, 11, 0.74, -Math.PI / 2), '#ff8a3a', lin, 8); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i / 11) * TAU; linea(g, [0, -4, cos(a) * 37, -4 + sen(a) * 37], alfa(lin, 0.45), 2); } g.restore();
    vol(g, pElipse(0, 30, 17, 14), c, lin, 5);
    vol(g, pBlando([0, -26, 25, -18, 26, 6, 12, 24, -12, 24, -26, 6, -25, -18]), c, lin, 9); ojos(g, o, 0, -10, 13, 9, lin, '#ffd23a'); disco(g, -4, 4, 2, lin); disco(g, 4, 4, 2, lin); boquita(g, 0, 11, 10, lin, o.abre); if (o.abre) { g.fillStyle = '#fff'; g.fill(pPoli([-8, 11, -5, 17, -2, 11])); g.fill(pPoli([2, 11, 5, 17, 8, 11])); }
  },
  baba(g, t, c, lin, o) { // caracol que deja luz
    for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; halo(g, -30 - u * 22, 36 - u * 3, 9 * (1 - u), '#fff27a', 1); }
    vol(g, pBlando([-40, 36, -20, 24, 10, 22, 34, 14, 40, 34, 20, 42, -24, 42]), '#ffd8b8', lin, 6);
    vol(g, pCirculo(-12, 4, 28), c, lin, 10); g.strokeStyle = lin; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i * 0.36, r = 22 - i * 0.7; g[i ? 'lineTo' : 'moveTo'](-12 + cos(a) * r, 4 + sen(a) * r); } g.stroke(); destello(g, -26, -12, 6);
    vol(g, pElipse(24, 14, 17, 20), '#ffd8b8', lin, 6);
    for (const s of [-1, 1]) { const x = 24 + s * 11 + sen(t * 3 + s) * 1.5; miembro(g, [24 + s * 7, -2, x, -22], lin, '#ffd8b8', 5); ojo(g, x, -25, 8.5, o.mx, o.my, o.cara, s, lin); }
    boquita(g, 25, 22, 5, lin, o.abre);
  },
  polo(g, t, c, lin, o) { // imán de herradura con cara
    for (const s of [-1, 1]) { g.strokeStyle = 'rgba(160,240,255,.85)'; g.lineWidth = 3.5; for (let i = 0; i < 2; i++) { const u = (t * 1.2 + i / 2) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(s * 24, 38, 8 + u * 14, 0.5, Math.PI - 0.5); g.stroke(); } g.globalAlpha = 1; }
    const p = trazo(); p.moveTo(-40, 34); p.lineTo(-40, -2); p.bezierCurveTo(-40, -52, 40, -52, 40, -2); p.lineTo(40, 34); p.lineTo(14, 34); p.lineTo(14, 2); p.bezierCurveTo(14, -14, -14, -14, -14, 2); p.lineTo(-14, 34); p.closePath();
    vol(g, p, c, lin, 10, { textura: (q) => { q.fillStyle = '#eef2ff'; q.fillRect(-44, 18, 88, 20); } }); linea(g, [-40, 18, -14, 18], lin, 3); linea(g, [14, 18, 40, 18], lin, 3);
    ojos(g, o, 0, -25, 13, 8.5, lin); boquita(g, 0, -12, 5, lin, o.abre);
  },
  eco(g, t, c, lin, o) { // camaleón-fantasma traslúcido
    g.globalAlpha = 0.35; vol(g, pCirculo(-12 + sen(t * 2) * 5, -6, 27), c, lin, 6); g.globalAlpha = 1;
    const p = trazo(), w = sen(t * 5) * 3; p.moveTo(-28, 4); p.bezierCurveTo(-32, -44, 32, -44, 28, 4); p.lineTo(30, 32 + w); p.quadraticCurveTo(20, 22, 12, 36 - w); p.quadraticCurveTo(2, 24, -8, 37 + w); p.quadraticCurveTo(-18, 24, -30, 34 - w); p.closePath();
    vol(g, p, c, lin, 10, { claro: '#ffffff' }); ojos(g, o, 0, -10, 11.5, 10, lin, ['#ff4fa8', '#2fa6e0', '#3fae3a', '#ffa51f'][(t * 0.7 | 0) % 4]); boquita(g, 0, 9, 5.5, lin, o.abre); destello(g, -15, -24, 6);
  },
  petardo(g, t, c, lin, o) { // bicho bomba con mecha
    for (const s of [-1, 1]) miembro(g, [s * 16, 32, s * 22, 43 + sen(t * 10 + s) * 2], lin, '#ffb02e', 7);
    miembro(g, [0, -24, 6, -36, 17, -34], lin, '#d8a86a', 5);
    const u = 0.85 + sen(t * 23) * 0.15; halo(g, 19, -35, 22 * u, '#ff9a2a'); g.fillStyle = '#ff5a1c'; g.fill(estrella(19, -35, 11 * u, 6, 0.45, t * 7)); g.fillStyle = '#fff6b0'; g.fill(estrella(19, -35, 6 * u, 6, 0.5, -t * 5));
    vol(g, pCirculo(0, 8, 31), c, lin, 11, { claro: '#a8a0d0' }); destello(g, -15, -8, 8);
    const tap = trazo(); tap.roundRect(-10, -27, 20, 11, 3); vol(g, tap, '#8ea0c4', lin, 3);
    ojos(g, o, 0, 6, 11, 9, lin); for (const s of [-1, 1]) linea(g, [s * 5, -4, s * 19, -9], '#fff', 3.5); boquita(g, 0, 21, 8, '#fff', o.abre);
  },
};

// accesorios que cuentan la evolución: se dibujan sobre (o bajo) el cuerpo
const DETRAS = {
  aura(g, t, col) { halo(g, 0, 0, 66, col, 0.8); g.strokeStyle = alfa('#ffffff', 0.7); g.lineWidth = 2.5; g.setLineDash([8, 10]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(0, 2, 47, 0, TAU); g.stroke(); g.setLineDash([]); },
  rayos(g, t, col, lin) { g.save(); g.rotate(t * 0.8); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); vol(g, pPoli([36, -7, 52, 0, 36, 7]), '#ffe04a', lin, 3); } g.restore(); },
  aletas(g, t, col, lin) { for (const s of [-1, 1]) { g.save(); g.translate(s * 26, 2); g.rotate(s * sen(t * 18) * 0.25); vol(g, pBlando([0, -6, s * 28, -24, s * 22, -4, s * 30, 4, s * 14, 10, 0, 8]), '#fff4e0', lin, 4); g.restore(); } },
  puas(g, t, col, lin) { for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; vol(g, pPoli([cos(a - 0.2) * 30, sen(a - 0.2) * 30, cos(a) * 50, sen(a) * 50, cos(a + 0.2) * 30, sen(a + 0.2) * 30]), '#fff0d0', lin, 3); } },
  pinza2(g, t, col, lin) { for (const s of [-1, 1]) { g.save(); g.translate(s * 38, 12 + sen(t * 6 + s) * 3); vol(g, pBlando([-s * 8, 6, -s * 2, -14, s * 10, -18, s * 13, -6, s * 4, -4, s * 12, 4, s * 4, 12]), col, lin, 4); g.restore(); } },
};
const DELANTE = {
  corona(g, t, col, lin) { vol(g, pPoli([-20, -30, -23, -52, -10, -41, 0, -56, 10, -41, 23, -52, 20, -30]), '#ffd23a', '#6a3404', 4); for (const x of [-11, 0, 11]) disco(g, x, -36, 3, '#ff3f8a'); },
  casco(g, t, col, lin) { const p = trazo(); p.moveTo(-27, -23); p.bezierCurveTo(-28, -55, 28, -55, 27, -23); p.quadraticCurveTo(0, -31, -27, -23); vol(g, p, '#8ea0c4', '#19203d', 6); linea(g, [-30, -23, 0, -30, 30, -23], '#ffc23d', 6); },
  cuernos(g, t, col, lin) { for (const s of [-1, 1]) vol(g, pPoli([s * 12, -26, s * 38, -52, s * 34, -30, s * 26, -20]), '#fff0d0', lin, 4); },
  antenas(g, t, col, lin) { for (const s of [-1, 1]) { const x = s * 24 + sen(t * 5 + s) * 3; miembro(g, [s * 10, -28, x, -50], lin, col, 4); halo(g, x, -52, 13, '#fff27a'); disco(g, x, -52, 7, lin); disco(g, x, -52, 5, '#ffe45c'); } },
  lentes(g, t, col, lin) { for (const s of [-1, 1]) { g.strokeStyle = lin; g.lineWidth = 8; g.beginPath(); g.arc(s * 13, -8, 12.5, 0, TAU); g.stroke(); g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.stroke(); linea(g, [s * 13 - 5, -13, s * 13 - 1, -17], '#fff', 3); } linea(g, [-2, -10, 2, -10], '#ffd23a', 4); },
  farol(g, t, col, lin) { miembro(g, [22, -22, 36, -44, 44, -32], lin, '#d8a86a', 4); halo(g, 44, -24, 26, '#fff27a'); const p = trazo(); p.roundRect(36, -32, 16, 18, 4); vol(g, p, '#ffe45c', '#6a3404', 3); },
  iman(g, t, col, lin) { g.save(); g.translate(0, -44 + sen(t * 4) * 2); const p = trazo(); p.arc(0, 0, 15, Math.PI, 0); p.lineTo(15, 10); p.lineTo(6, 10); p.arc(0, 0, 6, 0, Math.PI, true); p.lineTo(-6, 10); p.lineTo(-15, 10); p.closePath(); vol(g, p, '#ff4a5a', '#4a0410', 3); g.fillStyle = '#fff'; g.fillRect(-14, 4, 7, 5); g.fillRect(7, 4, 7, 5); g.restore(); },
  ojo3(g, t, col, lin) { halo(g, 0, -36, 17, '#c8ff5a'); ojo(g, 0, -36, 9, 0, 0.2, '', 1, lin, '#8a2aff'); },
  colmillazos(g, t, col, lin) { for (const s of [-1, 1]) vol(g, pPoli([s * 7, 17, s * 19, 17, s * 15, 36]), '#fffaf0', lin, 3); for (const s of [-1, 1]) vol(g, pPoli([s * 20, -26, s * 34, -46, s * 34, -18]), col, lin, 4); },
  taladro(g, t, col, lin) { vol(g, pPoli([-16, -28, 0, -58, 16, -28]), '#dfe9ff', '#19203d', 6); for (let i = 0; i < 3; i++) { const u = (i + ((t * 4) % 1)) / 3, y = -28 - u * 27, w = 15 * (1 - u); linea(g, [-w, y + 3, w, y - 3], '#6f7fb8', 3); } },
};
// dónde caen la coronilla, los ojos y la boca de cada lámina (caja de 100): [coronilla x, y, ojos x, y, media separación, boca y]
const ANCLAS = {
  miga: [-20, -20, -23, 0, 12, 12], pelusa: [0, -20, 0, 3, 9, 17], conchi: [0, -41, 0, 10, 10, 26], olfa: [0, -40, 0, -19, 12, 22],
  lumi: [0, -36, 0, -17, 11, -1], mazo: [-9, -37, -16, 5, 9, 22], trino: [0, -24, 0, -2, 11, 14], gorgo: [-2, -38, -2, -12, 13, 7],
  baba: [-18, -34, 25, -33, 13, 20], polo: [0, -44, 0, -25, 15, -10], eco: [0, -45, 0, -16, 15, 8], petardo: [0, -32, 0, 4, 11, 20],
};
// los accesorios están dibujados para el cuerpo de código (coronilla en -28, ojos en -8, boca en 17): se recolocan sobre la lámina
function accesorio(g, t, f, id, espejo) {
  const d = DELANTE[f.acc]; if (!d) return;
  const [tx, ty, ex, ey, dx, by] = ANCLAS[id], m = espejo ? -1 : 1;
  g.save();
  if (f.acc === 'lentes') { g.translate(ex * m, ey); g.scale(dx / 13, dx / 13); g.translate(0, 8); }
  else if (f.acc === 'colmillazos') { g.translate(ex * m, by); g.scale(0.7, 0.7); g.translate(0, -17); }
  else { g.translate(tx * m, ty); g.scale(0.82, 0.82); g.translate(0, 28); }
  d(g, t, f.color, mezcla(f.color, TINTA, 0.78)); g.restore();
}
/** Formas activas a partir de lo que guarda la partida (ids en cualquier clave). */
function formasDe(A, formas) {
  const v = formas ? (Array.isArray(formas) ? formas : Object.values(formas)) : [];
  const out = [];
  for (const f of v) { const x = A.formas.find((y) => y.id === f || y === f); if (x) out.push(x); }
  return out.sort((a, b) => a.nivel - b.nivel);
}
const ULTIMOS = new Map(); let pintado = -1e9;
/**
 * Aliado centrado en (x,y). o: {id, ang, estado:'muerde'|'furia'|'feliz'|'reposo'|'dolor', nivel, formas, sombra}
 * formas: ids de evolución (p. ej. {5:'miga-grandota',10:'miga-taladro'}).
 */
export function aliado(g, x, y, tam, t, o = NADA) {
  // fotogramas cacheados (8 por ciclo, 8 direcciones), con el acabado de las pinturas
  const k = Math.floor(t * 8) & 7, a = Math.round((o.ang ?? Math.PI / 2) / (TAU / 8)) & 7, L = Math.round(tam);
  const f = o.formas ? (Array.isArray(o.formas) ? o.formas : Object.values(o.formas)).map((v) => v?.id || v).join() : '';
  const clave = `al|${imagen(`al_${o.id}`) ? 'p' : ''}${o.id}|${f}|${o.estado}|${L}|${a}|${k}|${o.sombra !== false}`;
  // pintar un fotograma nuevo cuesta un tirón: en partida, como mucho uno cada décima y mientras tanto se repite el último
  const gemelo = `${o.id}|${f}|${L}|${o.sombra !== false}`, previo = ULTIMOS.get(gemelo), nuevo = !hay(clave);
  if (nuevo && o.perezoso && previo?.c.width && performance.now() - pintado < 100) return estampa(g, previo, x, y + sen(t * 5) * tam * 0.04);
  if (nuevo) pintado = performance.now();
  const s = sprite(clave, L * 2.2, L * 2.2, (q) => {
    pintaAliado(q, 0, 0, L, k * 0.157, { u: k / 8, id: o.id, formas: o.formas, estado: o.estado, sombra: false, ang: a * (TAU / 8) });
    if (!imagen(`al_${o.id}`)) acabadoPintado(q.canvas, Math.max(1.5, L * 0.022 * escala()));
    if (o.sombra !== false) { q.globalCompositeOperation = 'destination-over'; sombraSuave(q, 0, L * 0.45, L * 0.45, L * 0.14, 0.35); }
  });
  ULTIMOS.set(gemelo, s);
  estampa(g, s, x, y + sen(t * 5) * tam * 0.04);
}
function pintaAliado(g, x, y, tam, t, o) {
  const id = ALIADOS[o.id] ? o.id : 'miga', A = ALIADOS[id], fs = formasDe(A, o.formas);
  const col = fs.length ? fs[fs.length - 1].color : A.color, f10 = fs.some((f) => f.nivel === 10);
  const e = o.estado || 'reposo', a = o.ang ?? Math.PI / 2;
  const tm = tam * (f10 ? 1.18 : fs.length ? 1.08 : 1);
  g.save(); g.translate(x, y + sen(t * 5) * tam * 0.04); g.lineJoin = g.lineCap = 'round';
  if (o.sombra !== false) sombraSuave(g, 0, tm * 0.45, tm * 0.45, tm * 0.14, 0.35);
  g.scale(tm / 100, tm / 100);
  for (const f of fs) DETRAS[f.acc]?.(g, t, f.color, mezcla(f.color, TINTA, 0.78));
  const lin = mezcla(col, TINTA, 0.8);
  const foto = imagen(`al_${id}`); // lámina pintada (tools/traer.py e1/e2): mira a la izquierda
  if (foto && id === 'lumi') halo(g, 0, 16, 52, '#ffe45c', 0.75 + sen(t * 4) * 0.15);
  if (foto && id === 'petardo') halo(g, 16, -38, 18, '#ffb02e', 0.6 + sen(t * 11) * 0.4);
  if (foto) { // extremidades recortadas y articuladas: cavando dan dos golpes por ciclo
    const cava = e === 'muerde' || e === 'furia', u = o.u ?? (t % 1);
    g.save(); if (cos(a) > 0.3) g.scale(-1, 1);
    pintaArticulado(g, foto, `al_${id}`, -50, -50, 100, 100, u, cava ? (e === 'furia' ? 1.25 : 1) : 0.6, cava ? 2 : 1, cava ? (q, x, y, w, ab) => mordisco(q, x, y, w, ab, lin) : null);
    g.restore();
  }
  else if (id === 'miga') personaje(g, 0, 6, 46, t, { id: 'mordi', ang: a, estado: e, sombra: false });
  else {
    g.rotate(cos(a) * 0.14); if (e === 'furia') halo(g, 0, 0, 60, '#ffd23a', 0.8);
    CUERPO[id](g, t, col, lin, { mx: cos(a) * 0.8, my: sen(a) * 0.8, cara: e === 'dolor' ? 'dolor' : e === 'feliz' ? 'feliz' : (t % 3.4) < 0.12 ? 'cerrado' : '', abre: e === 'muerde' || e === 'furia' || e === 'feliz' });
  }
  for (const f of fs) { if (foto) accesorio(g, t, f, id, cos(a) > 0.3); else DELANTE[f.acc]?.(g, t, f.color, mezcla(f.color, TINTA, 0.78)); }
  if (f10) for (let i = 0; i < 3; i++) { const u = t * 1.6 + (i * TAU) / 3; g.fillStyle = '#fff'; g.fill(estrella(cos(u) * 46, sen(u) * 40, 7, 4, 0.25)); }
  g.restore();
}
/** Huevo de un mundo. o: {mundo, estado:'quieto'|'tiembla'|'roto'} */
export const HUEVOS = { huerto: ['#fff1d0', '#7ed43f', 'manchas'], cristal: ['#dce6ff', '#59c8ff', 'rombos'], panal: ['#ffe9a0', '#e8821a', 'franjas'], mar: ['#d8fff6', '#ff8fa0', 'ondas'], fragua: ['#5a2a36', '#ff8a2a', 'grietas'], reloj: ['#e8c87a', '#2a9a8a', 'puntos'], luna: ['#e8e4ff', '#8a80c0', 'manchas'], bostezo: ['#3a2460', '#c8ff5a', 'ondas'] };
export function huevo(g, x, y, tam, t, o = NADA) {
  const [base, c, dibujo] = HUEVOS[o.mundo] || HUEVOS.huerto, lin = mezcla(base, TINTA, 0.8);
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100); g.lineJoin = 'round';
  sombraSuave(g, 2, 42, 34, 9, 0.45);
  if (o.estado === 'tiembla' || o.estado === 'roto') { g.translate(0, 40); g.rotate(sen(t * 24) * 0.12 * abs(sen(t * 2.4))); g.translate(0, -40); }
  const p = trazo(); p.moveTo(0, -44); p.bezierCurveTo(36, -42, 44, 40, 0, 43); p.bezierCurveTo(-44, 40, -36, -42, 0, -44); p.closePath();
  vol(g, p, base, lin, 11, { textura: (q) => {
    q.fillStyle = c; q.strokeStyle = c; q.lineWidth = 7;
    if (dibujo === 'manchas') for (const [a, b, r] of [[-12, -16, 10], [16, 4, 13], [-10, 24, 8], [10, -28, 5]]) disco(q, a, b, r, c);
    if (dibujo === 'puntos') for (let i = 0; i < 16; i++) disco(q, ((i % 4) - 1.5) * 16 + (i % 8 < 4 ? 0 : 8), ((i / 4) | 0) * 19 - 28, 4.5, c);
    if (dibujo === 'franjas') for (const b of [-18, 6, 30]) q.fillRect(-45, b, 90, 10);
    if (dibujo === 'ondas') for (const b of [-16, 6, 28]) { q.beginPath(); for (let i = -5; i <= 5; i++) q.lineTo(i * 8, b + (i % 2 ? -6 : 6)); q.stroke(); }
    if (dibujo === 'rombos') for (const [a, b] of [[0, -18], [-17, 6], [17, 6], [0, 28]]) q.fill(pPoli([a, b - 11, a + 8, b, a, b + 11, a - 8, b]));
    if (dibujo === 'grietas') for (const l of [[-30, -10, -12, -2, -18, 18], [10, -34, 6, -10, 26, 4], [0, 14, 12, 26, 6, 40]]) linea(q, l, c, 5);
  } });
  destello(g, -13, -22, 8);
  if (o.estado === 'roto') { linea(g, [-26, -4, -14, -13, -4, -2, 8, -15, 17, -3, 28, -10], lin, 4); halo(g, 0, -8, 40, '#fff6c0', 0.8); for (const s of [-1, 1]) ojo(g, s * 9, -5, 5, 0, 0, '', s, lin); }
  g.restore();
}

export function galeria({ escena, rotulo, M }) {
  const ids = IDS_ALIADOS;
  escena('aliados', 'Aliados · base, nivel 5 (2) y nivel 10 (2)', 5 * 78, ids.length * 82, (g, t) => ids.forEach((id, i) => {
    g.fillStyle = i % 2 ? '#8a4f33' : '#4656a8'; g.fillRect(0, i * 82, 390, 82);
    const F5 = ALIADOS[id].formas;
    [null, [F5[0].id], [F5[1].id], [F5[0].id, F5[2].id], [F5[1].id, F5[3].id]].forEach((formas, j) => aliado(g, j * 78 + 39, i * 82 + 40, 46, t, { id, formas, estado: (t % 4) < 2 ? 'muerde' : 'reposo', ang: 1.2 }));
    rotulo(g, `${ALIADOS[id].nombre} · ${ALIADOS[id].funcion}`, 195, i * 82 + 78, '#fff4e0', 10);
  }));
  escena('aliadosreal', 'Aliados a tamaño de juego y huevos', 390, 190, (g, t) => {
    g.fillStyle = '#b06c1c'; g.fillRect(0, 0, 390, 110);
    ids.forEach((id, i) => aliado(g, 36 + (i % 6) * 64, 28 + Math.floor(i / 6) * 52, 28, t, { id, estado: 'muerde', ang: 0.6 }));
    g.fillStyle = '#3b2352'; g.fillRect(0, 110, 390, 80);
    Object.keys(HUEVOS).forEach((mundo, i) => huevo(g, 27 + i * 48, 150, 44, t + i, { mundo, estado: i === 1 ? 'tiembla' : i === 2 ? 'roto' : 'quieto' }));
  });
}
