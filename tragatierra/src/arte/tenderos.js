// Los 6 tenderos de La Plaza y sus puestos.
import { trazo, TAU, TINTA, mezcla, alfa, pieza, destello, disco, linea, halo, sombraSuave, superficie, sprite, estampa, pCirculo, pElipse, pPoli, pBlando, estrella } from './materiales.js';
import { imagen, cabe } from './imagenes.js';
import { ojo, volumen } from './personajes.js';

const sen = Math.sin, abs = Math.abs, NADA = {};
const vol = (g, path, color, lin, d = 8, extra = NADA) => volumen(g, path, color, lin, d, extra, 3);
const brazo = (g, pts, lin, col, a) => { linea(g, pts, lin, a + 5); linea(g, pts, col, a); };
const caja = (x, y, w, h, r) => { const p = trazo(); p.roundRect(x, y, w, h, r); return p; };

export const TENDEROS = {
  taller: { nombre: 'Yunque', puesto: 'Taller', frase: '¡Dale fuerte!', color: '#ff8a3d', pared: '#5a2f2a', toldo: ['#ff8a3d', '#ffe0b0'] },
  nidal: { nombre: 'Doña Clueca', puesto: 'Nidal', frase: 'Con mimo, que laten.', color: '#ffc23d', pared: '#5a3a5a', toldo: ['#ffd23a', '#fff4d0'] },
  mascotas: { nombre: 'Rulo', puesto: 'Mascotas', frase: '¿Uno pequeñito?', color: '#4ff0d8', pared: '#1f4a58', toldo: ['#2fc8b0', '#e0fff8'] },
  armeria: { nombre: 'Sir Cascote', puesto: 'Armería', frase: 'Acero del bueno.', color: '#7aa8ff', pared: '#2c3660', toldo: ['#5a7ae0', '#dfe8ff'] },
  sastreria: { nombre: 'Madame Hilván', puesto: 'Sastrería', frase: '¡Qué percha!', color: '#ff6ab8', pared: '#4a2050', toldo: ['#ff5fa8', '#ffe0f0'] },
  bazar: { nombre: 'Trotamundos', puesto: 'Bazar viajero', frase: 'Siempre guardo algo para ti.', color: '#8ae83f', pared: '#2f4a2a', toldo: ['#7ac83a', '#f0ffd8'] },
};
export const IDS_TENDEROS = Object.keys(TENDEROS);

// cuerpos en caja 140x140, pies en y=60
const CUERPO = {
  taller(g, t, o) { // topo herrero, ancho, con mandil y martillo
    const lin = '#2a0f08', golpe = abs(sen(t * 3));
    vol(g, pBlando([0, -40, 36, -28, 46, 24, 34, 58, -34, 58, -46, 24, -36, -28]), '#8a5a44', lin, 14);
    vol(g, pBlando([-26, 6, 26, 6, 30, 56, -30, 56]), '#c98a4a', lin, 6); vol(g, caja(-11, 26, 22, 14, 4), '#a86a34', lin, 3); disco(g, -20, 10, 3, '#ffd23a'); disco(g, 20, 10, 3, '#ffd23a');
    for (const s of [-1, 1]) ojo(g, s * 14, -18, 9, o.mx, o.my, o.cara, s, lin);
    vol(g, pElipse(0, -2, 13, 10), '#ff9a90', lin, 4); vol(g, pBlando([-26, 2, -10, 0, 0, 10, 10, 0, 26, 2, 16, 14, 4, 12, 0, 15, -4, 12, -16, 14]), '#e8e0d8', lin, 4);
    for (const s of [-1, 1]) { g.strokeStyle = lin; g.lineWidth = 9; g.beginPath(); g.arc(s * 15, -37, 11, 0, TAU); g.stroke(); g.strokeStyle = '#ffc23d'; g.lineWidth = 5; g.stroke(); disco(g, s * 15, -37, 8, '#8df2ff'); destello(g, s * 15 - 3, -40, 3, 1); }
    brazo(g, [-36, 14, -50, 34], lin, '#8a5a44', 15); vol(g, pElipse(-52, 38, 12, 11), '#ffb0a0', lin, 3);
    g.save(); g.translate(38, 16); g.rotate(-0.9 * golpe); brazo(g, [0, 0, 18, -4], lin, '#8a5a44', 14); brazo(g, [20, 6, 26, -34], lin, '#b0723a', 7); vol(g, caja(10, -52, 34, 20, 5), '#8ea0c4', '#19203d', 6); disco(g, 18, -2, 11, '#ffb0a0'); g.restore();
  },
  nidal(g, t, o) { // gallina de cueva clueca, redonda, sentada en el nido
    const lin = '#4a2604', ala = sen(t * 2.2) * 0.12;
    for (const x of [-11, 0, 11]) vol(g, pElipse(x, -46 - (x ? 0 : 6), 8, 13), '#ff4f5e', lin, 3);
    vol(g, pElipse(0, 6, 42, 46), '#fff4e0', lin, 16);
    for (const s of [-1, 1]) { g.save(); g.translate(s * 34, 6); g.rotate(s * (0.25 + ala)); vol(g, pBlando([0, -18, s * 18, -4, s * 20, 20, s * 8, 14, s * 6, 28, -s * 2, 16]), '#ffd8a0', lin, 6); g.restore(); }
    for (const s of [-1, 1]) { ojo(g, s * 13, -17, 9, o.mx, o.my, o.cara, s, lin); g.strokeStyle = lin; g.lineWidth = 4; g.beginPath(); g.arc(s * 13, -17, 14, 0, TAU); g.stroke(); disco(g, s * 24, -4, 5, 'rgba(255,90,130,.5)'); } linea(g, [-1, -17, 1, -17], lin, 4);
    vol(g, pPoli([-10, -6, 0, -10, 10, -6, 0, 9]), '#ffa51f', lin, 3);
    for (const [x, c] of [[-24, '#dce6ff'], [24, '#7ed43f']]) vol(g, pElipse(x, 36, 11, 14), c, lin, 4);
    vol(g, pBlando([-56, 40, -30, 34, 0, 46, 30, 34, 56, 40, 42, 60, 0, 66, -42, 60]), '#c98a2a', lin, 8, { textura: (q) => { for (let i = 0; i < 16; i++) linea(q, [-56 + i * 7, 34 + (i % 3) * 8, -40 + i * 7, 52 + (i % 2) * 9], 'rgba(90,40,0,.6)', 2.5); } });
  },
  mascotas(g, t, o) { // ajolote joven con gorra y bichito al hombro
    const lin = '#0a2a30', c = '#ffb0c8';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) brazo(g, [s * 28, -22 + i * 11, s * (52 - i * 3), -38 + i * 18 + sen(t * 3 + i) * 3], lin, '#ff5f90', 7);
    vol(g, pBlando([0, 6, 28, 16, 32, 58, -32, 58, -28, 16]), '#2fc8b0', lin, 10); vol(g, caja(-14, 30, 28, 18, 6), '#e0fff8', lin, 3); disco(g, 0, 38, 5, '#ff5f90'); for (const x of [-7, 0, 7]) disco(g, x, 33, 2.4, '#ff5f90');
    vol(g, pElipse(0, -14, 40, 31), c, lin, 12);
    for (const s of [-1, 1]) { ojo(g, s * 18, -14, 9.5, o.mx, o.my, o.cara, s, lin); disco(g, s * 29, -2, 5, 'rgba(255,60,120,.45)'); }
    g.fillStyle = '#4a0730'; g.strokeStyle = lin; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -2); g.quadraticCurveTo(0, 16, 10, -2); g.closePath(); g.fill(); g.stroke();
    const gorra = trazo(); gorra.moveTo(-28, -36); gorra.bezierCurveTo(-24, -62, 24, -62, 28, -36); gorra.closePath(); vol(g, gorra, '#ffd23a', '#5a3000', 6); vol(g, pElipse(14, -36, 26, 6), '#ffb02e', '#5a3000', 3);
    g.save(); g.translate(38, 14 + sen(t * 5) * 2); vol(g, pCirculo(0, 0, 13), '#8df2ff', lin, 5); for (const s of [-1, 1]) ojo(g, s * 5, -2, 4.5, o.mx, o.my, '', s, lin); g.restore();
    for (const s of [-1, 1]) vol(g, pElipse(s * 24, 34, 9, 8), c, lin, 3);
  },
  armeria(g, t, o) { // escarabajo caballero, anguloso, con yelmo
    const lin = '#0c1230';
    vol(g, pPoli([-42, -4, -20, -14, 20, -14, 42, -4, 32, 58, -32, 58]), '#6c7894', lin, 14, { textura: (q) => { linea(q, [0, -14, 0, 58], alfa(lin, 0.6), 3); linea(q, [-40, 22, 40, 22], '#ffc23d', 6); } });
    for (const s of [-1, 1]) { vol(g, pElipse(s * 40, 0, 17, 15), '#8ea0c4', lin, 7); disco(g, s * 40, 0, 4, '#ffc23d'); }
    const y = trazo(); y.moveTo(-28, -8); y.lineTo(-28, -34); y.bezierCurveTo(-28, -64, 28, -64, 28, -34); y.lineTo(28, -8); y.quadraticCurveTo(0, 2, -28, -8); vol(g, y, '#a8b8d8', lin, 12);
    g.fillStyle = '#0a0a20'; g.fill(caja(-22, -34, 44, 16, 7));
    for (const s of [-1, 1]) { ojo(g, s * 10, -26, 6.5, o.mx, o.my, o.cara, s, lin, '#ffd23a'); }
    linea(g, [-20, -37, -4, -34], lin, 5); linea(g, [20, -37, 4, -34], lin, 5); for (const x of [-9, 0, 9]) linea(g, [x, -14, x, -5], lin, 3);
    for (const s of [-1, 1]) vol(g, pPoli([s * 10, -52, s * 36, -68, s * 26, -40]), '#f2e6c8', lin, 4);
    vol(g, pBlando([0, -56, 4, -72, 18, -74 + sen(t * 4) * 3, 26, -62, 14, -64, 8, -54]), '#ff4f5e', '#4a0410', 4);
    brazo(g, [42, 10, 52, 30], lin, '#6c7894', 12); vol(g, pPoli([46, 22, 58, -40, 66, -44, 66, -34, 56, 24]), '#dfe8ff', lin, 4); vol(g, caja(40, 22, 24, 8, 3), '#ffc23d', lin, 3);
    vol(g, pPoli([-66, 4, -34, 4, -34, 30, -50, 48, -66, 30]), '#5a7ae0', lin, 6); disco(g, -50, 20, 7, '#ffc23d');
  },
  sastreria(g, t, o) { // araña modista elegante, alta, con sombrero y muchas patas
    const lin = '#2a0420';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = sen(t * 2.5 + i * 2 + s) * 3; brazo(g, [s * 14, 6 + i * 10, s * (40 + i * 6), -8 + i * 20 + u, s * (50 + i * 4), 8 + i * 22 + u], lin, '#5a3a8a', 5); }
    vol(g, pElipse(0, 28, 27, 31), '#5a3a8a', lin, 11); vol(g, pBlando([-18, 8, 0, 18, 18, 8, 26, 56, 0, 62, -26, 56]), '#ff5fa8', lin, 6); for (const y of [30, 42]) disco(g, 0, y, 3.4, '#ffe45c');
    vol(g, pCirculo(0, -16, 27), '#6a4a9a', lin, 10);
    for (const s of [-1, 1]) { ojo(g, s * 11, -15, 9.5, o.mx, o.my, o.cara, s, lin); disco(g, s * 21, -26, 3.6, '#fff'); disco(g, s * 21, -26, 1.8, lin); linea(g, [s * 15, -25, s * 22, -31], lin, 3); }
    g.fillStyle = '#ff3f8a'; g.fill(pBlando([-7, 0, -3, -3, 0, -1, 3, -3, 7, 0, 0, 6]));
    vol(g, pElipse(0, -40, 36, 9), '#ff5fa8', lin, 3); vol(g, pBlando([-18, -42, -14, -62, 14, -62, 18, -42]), '#ff5fa8', lin, 6); linea(g, [-17, -47, 17, -47], '#ffe45c', 5);
    g.save(); g.translate(16, -58); g.rotate(sen(t * 2) * 0.2); vol(g, pBlando([0, 0, 8, -18, 24, -24, 18, -10, 8, -2]), '#8df2ff', lin, 3); g.restore();
    brazo(g, [24, 20, 46, 26], lin, '#5a3a8a', 6); linea(g, [44, 34, 62, 4], '#dfe8ff', 4); disco(g, 63, 2, 4, '#ff3f8a'); linea(g, [62, 3, 30, 52, 12, 44], '#ff3f8a', 1.8);
  },
  bazar(g, t, o) { // rana viajera con mochila gigante
    const lin = '#122a08', garg = 1 + sen(t * 3) * 0.06;
    vol(g, caja(-52, -58, 104, 100, 30), '#b0723a', '#3a1a04', 14); for (const x of [-30, 30]) linea(g, [x, -56, x, 30], '#ffc23d', 7);
    vol(g, caja(-44, -74, 88, 20, 10), '#e86a4a', '#4a0a04', 6); for (const x of [-18, 18]) linea(g, [x, -73, x, -56], '#3a1a04', 5);
    halo(g, 58, -12, 20, '#fff27a'); linea(g, [46, -40, 58, -24], '#3a1a04', 4); vol(g, caja(50, -24, 16, 22, 5), '#ffe45c', '#6a3404', 3);
    brazo(g, [-50, -20, -62, 4], '#19203d', '#8ea0c4', 4); vol(g, pElipse(-62, 14, 13, 11), '#8ea0c4', '#19203d', 5);
    vol(g, pElipse(0, 34, 31, 26), '#7ac83a', lin, 10); vol(g, pElipse(0, 42, 19 * garg, 17 * garg), '#f0ffb0', lin, 4);
    vol(g, pElipse(0, 6, 37, 24), '#8ae83f', lin, 10);
    for (const s of [-1, 1]) { vol(g, pCirculo(s * 19, -12, 15), '#8ae83f', lin, 5); ojo(g, s * 19, -13, 10.5, o.mx, o.my, o.cara, s, lin, '#ff9a2a'); vol(g, pElipse(s * 28, 58, 15, 7), '#7ac83a', lin, 3); }
    g.strokeStyle = lin; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-20, 8); g.quadraticCurveTo(0, 22, 20, 8); g.stroke();
    brazo(g, [-24, 30, -6, 20], lin, '#8ae83f', 6); brazo(g, [24, 30, 8, 46], lin, '#8ae83f', 6);
  },
};

/** Tendero centrado en (x,y); alto aprox. = tam. o: {id, estado:'reposo'|'feliz', mx, my, sombra} */
export function tendero(g, x, y, tam, t, o = NADA) {
  const id = TENDEROS[o.id] ? o.id : 'taller', feliz = o.estado === 'feliz';
  g.save(); g.translate(x, y); g.scale(tam / 140, tam / 140); g.lineJoin = g.lineCap = 'round';
  if (o.sombra !== false) sombraSuave(g, 0, 60, 62, 14, 0.5);
  const salto = feliz ? abs(sen(t * 8)) * 6 : sen(t * 2) * 1.5;
  g.translate(0, 60); g.scale(1 + sen(t * 2) * 0.008, 1 - sen(t * 2) * 0.012); g.translate(0, -60 - salto);
  const foto = imagen(`tend_${id}`); // lámina pintada (tools/traer.py e3)
  if (foto) cabe(g, foto, 0, -4, 140, 134); else CUERPO[id](g, t, { mx: o.mx ?? sen(t * 0.7) * 0.6, my: o.my ?? 0.2, cara: feliz ? 'feliz' : (t % 3.7) < 0.12 ? 'cerrado' : '' });
  g.restore();
}

// ---------- puestos ----------
const ADORNOS = {
  taller(g, w) { for (let i = 0; i < 3; i++) { const x = w * 0.12 + i * 22; linea(g, [x, 58, x, 92], '#b0723a', 5); vol(g, caja(x - 9, 84 + i * 3, 18, 12, 3), '#8ea0c4', '#19203d', 3); } halo(g, w * 0.85, 100, 50, '#ff7a1c', 0.9); vol(g, caja(w * 0.85 - 20, 90, 40, 36, 8), '#4a3038', '#1a0a10', 5); g.fillStyle = '#ffb02e'; g.fill(pBlando([w * 0.85, 98, w * 0.85 + 11, 118, w * 0.85 - 11, 118])); },
  nidal(g, w) { for (const [x, y, c] of [[0.1, 72, '#7ed43f'], [0.2, 80, '#59c8ff'], [0.83, 70, '#ff8fa0'], [0.91, 82, '#e8821a']]) vol(g, pElipse(w * x, y, 10, 13), c, '#3a1a20', 4); linea(g, [w * 0.04, 95, w * 0.28, 95], '#b0723a', 6); linea(g, [w * 0.74, 96, w * 0.98, 96], '#b0723a', 6); },
  mascotas(g, w) { for (const x of [0.13, 0.86]) { const p = caja(w * x - 17, 62, 34, 40, 16); g.fillStyle = 'rgba(150,240,255,.25)'; g.fill(p); g.strokeStyle = '#ffc23d'; g.lineWidth = 3; g.stroke(p); disco(g, w * x, 88, 8, x < 0.5 ? '#ffd23a' : '#ff8fc0'); disco(g, w * x - 3, 86, 1.8, TINTA); disco(g, w * x + 3, 86, 1.8, TINTA); linea(g, [w * x, 50, w * x, 62], '#ffc23d', 3); } },
  armeria(g, w) { for (const s of [-1, 1]) linea(g, [w * 0.13 - s * 18, 62, w * 0.13 + s * 18, 104], '#dfe8ff', 6); vol(g, pPoli([w * 0.13 - 14, 70, w * 0.13 + 14, 70, w * 0.13 + 14, 90, w * 0.13, 102, w * 0.13 - 14, 90]), '#ff4f5e', '#3a0410', 5); vol(g, pElipse(w * 0.86, 84, 19, 22), '#8ea0c4', '#19203d', 7); linea(g, [w * 0.86, 64, w * 0.86, 104], '#ffc23d', 4); },
  sastreria(g, w) { for (const [x, c] of [[0.07, '#4ff0d8'], [0.16, '#ffd23a'], [0.84, '#8ae83f'], [0.93, '#c070ff']]) { vol(g, caja(w * x - 8, 78, 16, 34, 5), c, '#2a0420', 5); vol(g, pElipse(w * x, 78, 11, 4), '#b0723a', '#2a0420', 2); } linea(g, [0, 56, w * 0.3, 66, w * 0.7, 62, w, 54], '#ff5fa8', 2); },
  bazar(g, w) { for (const [x, l, c] of [[0.09, 30, '#ffe45c'], [0.18, 46, '#ff8a3d'], [0.84, 40, '#4ff0d8'], [0.93, 26, '#ff5fa8']]) { linea(g, [w * x, 40, w * x, 40 + l], '#3a1a04', 2.5); halo(g, w * x, 50 + l, 17, c, 0.9); vol(g, pCirculo(w * x, 50 + l, 8), c, '#3a1a04', 3); } },
};
/** Puesto completo como fondo, en (x,y) arriba-izquierda. o: {id}. El tendero se dibuja aparte. */
export function puesto(g, x, y, w, h, t, o = NADA) {
  const id = TENDEROS[o.id] ? o.id : 'taller', P = TENDEROS[id], W = Math.round(w), H = Math.round(h);
  const s = sprite(`puesto|${id}|${W}|${H}`, W, H, (q) => {
    q.translate(-W / 2, -H / 2); q.beginPath(); q.rect(0, 0, W, H); q.clip();
    const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mezcla(P.pared, '#000000', 0.45)); gr.addColorStop(1, P.pared); q.fillStyle = gr; q.fillRect(0, 0, W, H);
    for (let j = 0, k = 0; j < H; j += 26, k++) for (let i = -30 + (k % 2) * 26; i < W; i += 52) { q.fillStyle = alfa('#ffffff', 0.04 + ((i * 7 + j) % 5) * 0.008); q.beginPath(); q.roundRect(i + 2, j + 2, 48, 22, 8); q.fill(); }
    halo(q, W / 2, H * 0.55, H * 0.6, mezcla(P.color, '#ffffff', 0.2), 0.45);
    ADORNOS[id](q, W);
  });
  estampa(g, s, x + w / 2, y + h / 2);
}
/** Parte delantera: toldo, postes y mostrador. Se dibuja después del tendero. */
export function mostrador(g, x, y, w, h, t, o = NADA) {
  const id = TENDEROS[o.id] ? o.id : 'taller', P = TENDEROS[id], W = Math.round(w), H = Math.round(h);
  const s = sprite(`mostr|${id}|${W}|${H}`, W, H, (q) => {
    q.translate(-W / 2, -H / 2);
    for (const px of [4, W - 18]) superficie(q, 'madera', px, 14, 14, H - 14, { radio: 4 });
    superficie(q, 'madera', 0, H - 38, W, 38, { radio: 8 });
    const n = 8, a = W / n;
    for (let i = 0; i < n; i++) { const p = trazo(); p.moveTo(i * a, 0); p.lineTo((i + 1) * a, 0); p.lineTo((i + 1) * a, 30); p.quadraticCurveTo(i * a + a / 2, 46, i * a, 30); p.closePath(); pieza(q, p, { color: P.toldo[i % 2], contorno: TINTA, grosor: 2.5, d: 6 }); }
    pieza(q, caja(W / 2 - 66, H - 30, 132, 22, 8), { color: P.color, contorno: TINTA, grosor: 2.5, d: 4 });
    q.fillStyle = TINTA; q.font = "900 13px 'Dela Gothic One','Arial Black',system-ui,sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(P.puesto.toUpperCase(), W / 2, H - 18);
  });
  estampa(g, s, x + w / 2, y + h / 2);
}
export function galeria({ escena, rotulo }) {
  escena('tenderos', 'La Plaza · tenderos y puestos', 390, IDS_TENDEROS.length * 190, (g, t) => IDS_TENDEROS.forEach((id, i) => {
    const y = i * 190, P = TENDEROS[id];
    puesto(g, 0, y, 390, 186, t, { id });
    tendero(g, 195, y + 104, 120, t, { id, estado: (t % 6) > 4.5 ? 'feliz' : 'reposo', sombra: false });
    mostrador(g, 0, y, 390, 186, t, { id });
    rotulo(g, `${P.nombre}: «${P.frase}»`, 102, y + 56, '#fff4e0', 10);
  }));
}
