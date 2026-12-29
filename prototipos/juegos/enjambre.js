// Enjambre: guía a Brasa y sus luciérnagas con un dedo, devora el jardín y, al final, la Luna.
const TAU = Math.PI * 2, MAX = 4000, RONDA = 45;
const F = 'Fredoka, Rubik, system-ui, sans-serif';
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' mil' : String(Math.floor(n));

// comida de cada jardín: [dibujo, luciérnagas necesarias, color]
const JARDINES = [
  { nombre: 'El huerto', corto: 'Huerto', cielo: ['#171a45', '#0d3430'], suelo: '#061c1a', hoja: '#12463a', paga: 1, cria: 1,
    comida: [['espora', 1, '#d59bff'], ['baya', 15, '#ff5f8f'], ['seta', 60, '#ff8a4c'], ['calabaza', 220, '#ff9d2e']], jefe: 'la calabaza', nom: 'Calabaza' },
  { nombre: 'El estanque', corto: 'Estanque', cielo: ['#0d1f4a', '#06404a'], suelo: '#042634', hoja: '#0f5856', paga: 2.2, cria: 1.5,
    comida: [['espora', 1, '#8ff6ff'], ['loto', 45, '#ff9be0'], ['caracol', 170, '#c9a0ff'], ['rana', 520, '#6fe06a']], jefe: 'el rey sapo', nom: 'Rey sapo' },
  { nombre: 'El bosque hondo', corto: 'Bosque', cielo: ['#24124a', '#0f2038'], suelo: '#0c0a26', hoja: '#2e2468', paga: 4.5, cria: 3,
    comida: [['espora', 1, '#d9b8ff'], ['bellota', 100, '#ffc069'], ['cristal', 380, '#6fd8ff'], ['buho', 1000, '#d8a06a']], jefe: 'el búho', nom: 'Búho' },
  { nombre: 'La aldea dormida', corto: 'Aldea', cielo: ['#2e1444', '#341c34'], suelo: '#1a0c1e', hoja: '#48244a', paga: 7, cria: 3.8,
    comida: [['espora', 1, '#ffe2a0'], ['farolillo', 180, '#ff7a59'], ['pastel', 700, '#ffd0e0'], ['casa', 2000, '#ffcf6b']], jefe: 'la casa', nom: 'Molino' },
  { nombre: 'El cielo', corto: 'Luna', cielo: ['#070824', '#221a58'], suelo: '#110e36', hoja: '#241f62', paga: 11, cria: 6,
    comida: [['espora', 1, '#cfe0ff'], ['estrella', 300, '#ffe66b'], ['planeta', 1200, '#ff9ecb'], ['luna', 3600, '#fff3c4']], jefe: 'LA LUNA', nom: 'La Luna' },
];
const NIVEL = [ // radio, trabajo, crías, luz, frenesí
  { r: 9, w: 1, k: .3, v: .2, f: .03 },
  { r: 21, w: 7, k: 1.8, v: 1.2, f: .055 },
  { r: 31, w: 24, k: 5, v: 4, f: .11 },
  { r: 52, w: 220, k: 40, v: 60, f: 0 },
];
const INICIO = [5, 9, 14, 20, 28, 38, 50, 66, 85, 110, 140, 175, 215, 260, 320];
const MEJORAS = {
  cria: { n: 'Más crías', c: 60, m: 1.65, max: 14, antes: (l) => `${INICIO[l]}`, desp: (l) => `${INICIO[l + 1]}`, que: 'al empezar' },
  camada: { n: 'Camada', c: 80, m: 1.85, max: 10, antes: (l) => `×${(1 + .2 * l).toFixed(1)}`, desp: (l) => `×${(1.2 + .2 * l).toFixed(1)}`, que: 'crías por bocado' },
  alas: { n: 'Alas', c: 70, m: 2.1, max: 6, antes: (l) => `${100 + 13 * l}%`, desp: (l) => `${113 + 13 * l}%`, que: 'velocidad' },
  boca: { n: 'Colmillos', c: 90, m: 1.9, max: 9, antes: (l) => `${100 + 30 * l}%`, desp: (l) => `${130 + 30 * l}%`, que: 'al morder' },
};
const PODERES = [
  { id: 'cadena', n: 'Chispazo', d: 'Cada bocado salta a la comida de al lado', c: 250 },
  { id: 'embestida', n: 'Embestida', d: 'Botón: carga veloz que rompe faroles y caza murciélagos', c: 700 },
  { id: 'aro', n: 'Anillo', d: 'Un aro giratorio muerde más lejos', c: 1600 },
  { id: 'gemelo', n: 'Gemelo', d: 'Un segundo enjambre come en espejo', c: 3500 },
  { id: 'cometa', n: 'Estela', d: 'Tu rastro arde y también devora', c: 8000 },
];

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
function brillo(color, centro = '#fff', s = 64) {
  const c = lienzo(s, s), g = c.getContext('2d'), h = s / 2;
  const gr = g.createRadialGradient(h, h, 0, h, h, h);
  gr.addColorStop(0, centro); gr.addColorStop(.14, color); gr.addColorStop(.4, color + '44'); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  return c;
}
const circ = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const elip = (g, x, y, a, b, f, rot = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const caja = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// ---------- arte: cada criatura centrada en (0,0) con radio 50 ----------
function arte(g, tipo, col) {
  const bola = (x, y, r, c1, c2) => { const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); q.addColorStop(0, c1); q.addColorStop(1, c2); circ(g, x, y, r, q); };
  const forma = (p, f) => { g.fillStyle = f; g.beginPath(); p(); g.closePath(); g.fill(); };
  const ojos = (y, s, sep) => { for (const x of [-sep, sep]) { circ(g, x, y, s, '#fff'); circ(g, x, y + s * .15, s * .55, '#170b20'); circ(g, x - s * .2, y - s * .15, s * .2, '#fff'); } };
  g.lineCap = g.lineJoin = 'round';
  switch (tipo) {
    case 'espora': // gota de néctar con hojita: redonda y facetada, no se confunde con una luciérnaga
      elip(g, 14, -27, 17, 8, '#5fd07a', -.6); bola(0, 3, 30, '#ffffff', col);
      elip(g, -10, -8, 7, 10, '#ffffffcc', .6); break;
    case 'baya':
      elip(g, 16, -34, 20, 9, '#4fbf6a', -.5);
      bola(-20, 8, 25, '#ffc0d4', '#c2185b'); bola(20, 10, 25, '#ffb0c8', '#ad1457'); bola(0, -14, 26, '#ffd5e4', col); break;
    case 'seta':
      forma(() => { g.moveTo(-15, 0); g.quadraticCurveTo(-24, 44, -20, 46); g.lineTo(20, 46); g.quadraticCurveTo(24, 44, 15, 0); }, '#ffe9c9');
      forma(() => { g.moveTo(-48, 6); g.bezierCurveTo(-46, -62, 46, -62, 48, 6); g.quadraticCurveTo(0, 20, -48, 6); }, col);
      circ(g, -22, -18, 9, '#fff3d8'); circ(g, 8, -32, 7, '#fff3d8'); circ(g, 26, -10, 10, '#fff3d8'); ojos(24, 6, 8); break;
    case 'calabaza':
      g.strokeStyle = '#5da94a'; g.lineWidth = 9; g.beginPath(); g.moveTo(2, -30); g.quadraticCurveTo(0, -48, 18, -48); g.stroke();
      for (const [x, a, c] of [[-27, 22, '#c2560f'], [27, 22, '#c2560f'], [-13, 25, '#e8761a'], [13, 25, '#e8761a'], [0, 22, col]]) elip(g, x, 6, a, 39, c);
      elip(g, -22, -12, 6, 14, '#ffffff33', .4);
      for (const s of [-1, 1]) forma(() => { g.moveTo(s * 8, -4); g.lineTo(s * 30, -10); g.lineTo(s * 20, 8); }, '#ffef8a');
      forma(() => { g.moveTo(-26, 16); g.lineTo(-13, 23); g.lineTo(-6, 17); g.lineTo(3, 25); g.lineTo(12, 18); g.lineTo(26, 16); g.quadraticCurveTo(0, 44, -26, 16); }, '#ffef8a'); break;
    case 'loto':
      elip(g, 0, 22, 48, 17, '#1f8a62');
      for (const [a, l] of [[-1.25, 34], [1.25, 34], [-.65, 40], [.65, 40], [0, 44]]) elip(g, Math.sin(a) * l * .55, 14 - Math.cos(a) * l * .55, 13, l * .62, a ? col : '#ffd3f1', a);
      bola(0, 10, 13, '#fff7b0', '#ffb02e'); break;
    case 'caracol':
      elip(g, -4, 28, 46, 13, '#9fe3c0'); elip(g, 30, 12, 13, 22, '#9fe3c0', .3);
      g.strokeStyle = '#9fe3c0'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, -4); g.lineTo(24, -28); g.moveTo(40, -2); g.lineTo(48, -24); g.stroke();
      circ(g, 24, -30, 7, '#fff'); circ(g, 48, -26, 7, '#fff'); circ(g, 25, -29, 3.5, '#170b20'); circ(g, 47, -25, 3.5, '#170b20');
      bola(-14, -2, 33, '#efdcff', '#6b3fb0');
      g.strokeStyle = '#ffffff99'; g.lineWidth = 4; g.beginPath();
      for (let i = 0; i < 60; i++) { const a = i * .23, r = 27 - i * .43; g.lineTo(-14 + Math.cos(a) * r, -2 + Math.sin(a) * r); } g.stroke(); break;
    case 'rana':
      elip(g, -36, 34, 20, 11, '#2f9e48'); elip(g, 36, 34, 20, 11, '#2f9e48');
      elip(g, 0, 10, 46, 37, col); elip(g, 0, 24, 30, 21, '#d8ffb0');
      circ(g, -23, -23, 17, col); circ(g, 23, -23, 17, col); ojos(-25, 11, 23);
      g.strokeStyle = '#155a28'; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, 3); g.quadraticCurveTo(0, 17, 26, 3); g.stroke();
      forma(() => { g.moveTo(-18, -34); g.lineTo(-20, -50); g.lineTo(-9, -40); g.lineTo(0, -52); g.lineTo(9, -40); g.lineTo(20, -50); g.lineTo(18, -34); }, '#ffd447'); break;
    case 'bellota':
      elip(g, 0, 12, 29, 35, col); elip(g, -9, 6, 8, 18, '#ffe0a8', .2);
      forma(() => { g.moveTo(-36, -4); g.bezierCurveTo(-34, -42, 34, -42, 36, -4); }, '#8a5a35');
      g.strokeStyle = '#8a5a35'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -32); g.lineTo(8, -46); g.stroke(); ojos(14, 6, 10); break;
    case 'cristal':
      for (const [x, y, w, h, c] of [[-24, 40, 13, 52, '#3b8ee0'], [24, 40, 14, 60, '#4aa9ee'], [0, 44, 19, 90, col]]) {
        forma(() => { g.moveTo(x - w, y); g.lineTo(x - w, y - h * .7); g.lineTo(x, y - h); g.lineTo(x + w, y - h * .7); g.lineTo(x + w, y); }, c);
        forma(() => { g.moveTo(x, y - h); g.lineTo(x + w, y - h * .7); g.lineTo(x + w, y); g.lineTo(x, y); }, '#ffffff33');
      } break;
    case 'buho':
      elip(g, 0, 8, 38, 44, '#8b5a3c'); elip(g, -36, 14, 12, 30, '#6d422b', .25); elip(g, 36, 14, 12, 30, '#6d422b', -.25);
      forma(() => { g.moveTo(-36, -20); g.lineTo(-34, -52); g.lineTo(-10, -34); }, '#8b5a3c'); forma(() => { g.moveTo(36, -20); g.lineTo(34, -52); g.lineTo(10, -34); }, '#8b5a3c');
      elip(g, 0, 24, 24, 24, col); for (let i = -1; i < 2; i++) for (let j = 0; j < 3; j++) elip(g, i * 13, 14 + j * 12, 5, 3, '#8b5a3c');
      bola(-17, -13, 18, '#fff6c0', '#ffbd2e'); bola(17, -13, 18, '#fff6c0', '#ffbd2e'); circ(g, -17, -13, 8, '#170b20'); circ(g, 17, -13, 8, '#170b20'); circ(g, -20, -16, 3, '#fff'); circ(g, 14, -16, 3, '#fff');
      forma(() => { g.moveTo(-7, -4); g.lineTo(7, -4); g.lineTo(0, 10); }, '#ffb02e'); break;
    case 'farolillo':
      g.strokeStyle = '#7a4a52'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, -36); g.stroke();
      bola(0, 0, 37, '#fff0b0', col); for (const a of [12, 26]) { g.strokeStyle = '#a82a3077'; g.beginPath(); g.ellipse(0, 0, a, 37, 0, 0, TAU); g.stroke(); }
      caja(g, -18, -40, 36, 9, 3, '#5a2438'); caja(g, -18, 31, 36, 9, 3, '#5a2438'); caja(g, -3, 40, 6, 10, 2, '#5a2438'); break;
    case 'pastel':
      caja(g, -40, 0, 80, 34, 6, '#b5653a'); caja(g, -40, -14, 80, 20, 4, col);
      for (let i = 0; i < 6; i++) circ(g, -33 + i * 13.2, 6, 7, col); elip(g, 0, -14, 40, 12, '#fff0f6');
      for (const x of [-20, 0, 20]) { caja(g, x - 3, -36, 6, 22, 2, '#7fd8ff'); elip(g, x, -42, 4, 8, '#ffd447'); } break;
    case 'casa':
      caja(g, -38, -8, 76, 54, 4, '#6a3f55'); caja(g, 16, -46, 12, 26, 2, '#4b2a40');
      forma(() => { g.moveTo(-50, -4); g.lineTo(0, -48); g.lineTo(50, -4); }, '#b8455c');
      for (const x of [-27, 11]) { caja(g, x, 4, 16, 16, 3, col); caja(g, x + 7, 4, 2, 16, 0, '#6a3f55'); caja(g, x, 11, 16, 2, 0, '#6a3f55'); }
      caja(g, -7, 22, 15, 24, 7, '#2c1626'); circ(g, 0, -18, 8, col); break;
    case 'estrella':
      forma(() => { for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i & 1 ? 24 : 49; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }, col); ojos(2, 6, 10); break;
    case 'planeta':
      g.strokeStyle = '#ffe0a0'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 49, 14, -.35, Math.PI, TAU); g.stroke();
      bola(0, 0, 33, '#ffe3f0', '#b03a7a'); g.beginPath(); g.ellipse(0, 0, 49, 14, -.35, 0, Math.PI); g.stroke(); break;
    case 'luna':
      bola(0, 0, 49, '#fffdf0', '#d8c98a');
      for (const [x, y, r] of [[-20, -16, 10], [18, 4, 13], [-6, 26, 8], [22, -26, 6], [-30, 12, 5]]) { circ(g, x, y, r, '#c9b97e88'); circ(g, x + 1.5, y + 2, r * .75, '#e6d9a0'); } break;
  }
}
// Brasa, la reina: el personaje. r = radio del cuerpo; (mx,my) hacia dónde mira.
function brasa(g, x, y, r, t, mx = 0, my = 0, animo = 'normal') {
  g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round';
  const ala = Math.sin(t * 34) * .28;
  for (const s of [-1, 1]) { g.save(); g.rotate(s * (.95 + ala)); elip(g, 0, -r * 1.35, r * .55, r * 1.05, '#cfeaffaa'); elip(g, 0, -r * 1.35, r * .22, r * .7, '#ffffffaa'); g.restore(); }
  g.rotate(clamp(mx * .25, -.25, .25));
  const q = g.createRadialGradient(-r * .35, r * .25, r * .1, 0, r * .45, r * 1.1); q.addColorStop(0, '#fffbe0'); q.addColorStop(.5, '#ffd23f'); q.addColorStop(1, '#f08a1c');
  circ(g, 0, r * .5, r * .9, q);
  g.strokeStyle = '#b8651699'; g.lineWidth = r * .09; g.beginPath(); g.arc(0, -r * .35, r * 1.35, .95, 2.19); g.stroke();
  circ(g, 0, -r * .28, r * .82, '#4a2350'); elip(g, -r * .3, -r * .72, r * .3, r * .16, '#ffffff30', -.5);
  g.strokeStyle = '#4a2350'; g.lineWidth = r * .13;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * .3, -r * .95); g.quadraticCurveTo(s * r * .45, -r * 1.55, s * r * .85, -r * 1.5); g.stroke(); circ(g, s * r * .87, -r * 1.5, r * .17, '#ffd23f'); }
  for (const s of [-1, 1]) {
    const ex = s * r * .34, ey = -r * .3;
    if (animo === 'feliz') { g.strokeStyle = '#fff'; g.lineWidth = r * .14; g.beginPath(); g.arc(ex, ey + r * .08, r * .2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (animo === 'dolor') { g.strokeStyle = '#fff'; g.lineWidth = r * .13; g.beginPath(); g.moveTo(ex - r * .17, ey - r * .14); g.lineTo(ex + r * .12 * -s, ey); g.lineTo(ex - r * .17, ey + r * .14); g.stroke(); }
    else { circ(g, ex, ey, r * .27, '#fff'); circ(g, ex + mx * r * .1, ey + my * r * .1, r * .16, '#1a0b22'); circ(g, ex + mx * r * .1 - r * .06, ey + my * r * .1 - r * .06, r * .06, '#fff'); }
  }
  if (animo === 'dolor') { g.strokeStyle = '#fff'; g.lineWidth = r * .1; g.beginPath(); g.arc(0, r * .24, r * .14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else { g.fillStyle = '#ff9ab5'; g.beginPath(); g.arc(0, r * .06, r * (animo === 'feliz' ? .2 : .13), 0, Math.PI); g.fill(); }
  circ(g, -r * .6, -r * .02, r * .11, '#ff7a9a88'); circ(g, r * .6, -r * .02, r * .11, '#ff7a9a88');
  g.restore();
}
function mosca(g, x, y, z, glow) { g.drawImage(glow, x - z, y - z, z * 2, z * 2); }
// ilustración animada de cada mejora, en un cuadro de 100×100
function dibuMejora(g, id, t, glow, limpia = true) {
  if (limpia) g.clearRect(0, 0, 100, 100); g.lineCap = g.lineJoin = 'round';
  const add = () => { g.globalCompositeOperation = 'lighter'; }, nor = () => { g.globalCompositeOperation = 'source-over'; };
  const m = (x, y, z) => { add(); mosca(g, x, y, z, glow); nor(); circ(g, x, y, z * .16, '#fff8c8'); };
  if (id === 'cria') {
    g.strokeStyle = '#5da94a'; g.lineWidth = 7; g.beginPath(); g.moveTo(12, 82); g.quadraticCurveTo(50, 98, 90, 76); g.stroke();
    for (const [x, y] of [[30, 70], [50, 74], [70, 68]]) elip(g, x, y, 11, 14, '#fff0b8');
    for (let i = 0; i < 5; i++) { const a = t * 1.5 + i * TAU / 5; m(50 + Math.cos(a) * 32, 35 + Math.sin(a) * 18, 15); }
  } else if (id === 'camada') {
    const u = .3 + ((t * .9) % 1) * .7;
    m(50, 50, 22 * (1 - u * .4));
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; m(50 + Math.cos(a) * u * 40, 50 + Math.sin(a) * u * 40, 9 + u * 8); }
    g.strokeStyle = '#ff9ab5'; g.lineWidth = 4; g.beginPath(); g.arc(50, 50, 14 + u * 30, 0, TAU); g.globalAlpha = 1 - u; g.stroke(); g.globalAlpha = 1;
  } else if (id === 'alas') {
    const x = 58 + Math.sin(t * 3) * 5;
    g.strokeStyle = '#bfe8ff'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(8 + i * 5, 36 + i * 18); g.lineTo(30 + i * 4, 36 + i * 18); g.stroke(); }
    brasa(g, x, 52, 20, t, 1, 0);
  } else if (id === 'boca') {
    const a = Math.abs(Math.sin(t * 4)) * 9;
    add(); mosca(g, 50, 52, 40, glow); nor();
    circ(g, 50, 52, 20, '#ff5f8f'); elip(g, 43, 45, 6, 8, '#ffc0d4', .6); elip(g, 62, 32, 12, 6, '#5fd07a', -.6);
    const diente = (x, y, d) => { g.fillStyle = '#fff8e6'; g.strokeStyle = '#4a2350'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y); g.quadraticCurveTo(x - 6, y + d * 18, x + 1, y + d * 28); g.quadraticCurveTo(x + 9, y + d * 14, x + 10, y); g.closePath(); g.fill(); g.stroke(); };
    g.fillStyle = '#4a2350'; g.beginPath(); g.roundRect(14, 4 + a, 72, 15, 8); g.roundRect(14, 83 - a, 72, 15, 8); g.fill();
    diente(31, 18 + a, 1); diente(69, 18 + a, 1); diente(31, 84 - a, -1); diente(69, 84 - a, -1);
  } else if (id === 'cadena') {
    const p = [[18, 68], [42, 30], [64, 66], [86, 28]];
    g.strokeStyle = '#fff3a0'; g.lineWidth = 3.5; g.beginPath();
    for (let i = 0; i < 3; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; g.moveTo(a, b); g.lineTo((a + c) / 2 + Math.sin(t * 30 + i) * 7, (b + d) / 2 + Math.cos(t * 23 + i) * 7); g.lineTo(c, d); } g.stroke();
    for (const [x, y] of p) { m(x, y, 16); circ(g, x, y, 7, '#ff8ab0'); }
  } else if (id === 'embestida') {
    for (let i = 6; i > 0; i--) m(66 - i * 8 + Math.sin(t * 9 + i) * 2, 40 + i * 6, 18 - i * 1.6);
    brasa(g, 68, 40, 19, t, 1, -1, 'feliz');
  } else if (id === 'aro') {
    g.strokeStyle = '#ffd44766'; g.lineWidth = 3; g.beginPath(); g.arc(50, 50, 36, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) { const a = t * 2.4 + i * TAU / 8; m(50 + Math.cos(a) * 36, 50 + Math.sin(a) * 36, 12); }
    brasa(g, 50, 52, 15, t);
  } else if (id === 'gemelo') {
    g.strokeStyle = '#cfd6ff66'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(50, 8); g.lineTo(50, 92); g.stroke(); g.setLineDash([]);
    const y = 50 + Math.sin(t * 2) * 14; brasa(g, 26, y, 13, t, 1, 0); brasa(g, 74, y, 13, t, -1, 0);
  } else if (id === 'cometa') {
    for (let i = 14; i >= 0; i--) { const u = t * 2 - i * .2; m(50 + Math.cos(u) * 32, 50 + Math.sin(u * 2) * 22, 17 - i); }
  }
}
function sprite(tipo, col, r, dpr) {
  const t = r * 3.2 * dpr, c = lienzo(t, t), g = c.getContext('2d');
  g.translate(t / 2, t / 2);
  const halo = g.createRadialGradient(0, 0, r * dpr * .4, 0, 0, t / 2);
  halo.addColorStop(0, col + (tipo === 'espora' ? '50' : '55')); halo.addColorStop(1, col + '00');
  g.fillStyle = halo; g.fillRect(-t / 2, -t / 2, t, t);
  g.scale(r * dpr / 50, r * dpr / 50);
  arte(g, tipo, col);
  return c;
}

function fondo(w, h, j, ji) {
  const c = lienzo(w, h), g = c.getContext('2d');
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, j.cielo[0]); q.addColorStop(.55, j.cielo[1]); q.addColorStop(1, j.suelo);
  g.fillStyle = q; g.fillRect(0, 0, w, h);
  let s = 7 + ji * 131; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const u = w / 390;
  for (let i = 0; i < (ji === 4 ? 180 : 60); i++) { g.fillStyle = `rgba(220,230,255,${.15 + r() * .5})`; g.fillRect(r() * w, r() * h * (ji === 4 ? 1 : .5), 1.6 * u, 1.6 * u); }
  for (let i = 0; i < 14; i++) {
    const x = r() * w, y = h * (.15 + r() * .85), a = (30 + r() * 90) * u;
    const m = g.createRadialGradient(x, y, 0, x, y, a); m.addColorStop(0, j.hoja + '99'); m.addColorStop(1, j.hoja + '00');
    g.fillStyle = m; g.fillRect(x - a, y - a, a * 2, a * 2);
  }
  const hoja = (x, y, l, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .34, l, 0); g.quadraticCurveTo(l * .5, l * .34, 0, 0); g.fill(); g.strokeStyle = '#ffffff12'; g.lineWidth = u * 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .85, 0); g.stroke(); g.restore(); };
  for (let i = 0; i < 54; i++) {
    const lado = i % 2, y = r() * h;
    hoja(lado ? w + 8 * u : -8 * u, y, (25 + r() * 58) * u, (lado ? Math.PI : 0) + (r() - .5) * 1.6, i % 3 ? j.hoja : j.suelo);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 140; i++) {
    const x = r() * w, a = (14 + r() * 52) * u;
    g.strokeStyle = i % 2 ? j.suelo : j.hoja; g.lineWidth = (2 + r() * 3) * u;
    g.beginPath(); g.moveTo(x, h + 2); g.quadraticCurveTo(x, h - a * .6, x + (r() - .5) * 30 * u, h - a); g.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const x = r() * w, y = h * (.2 + r() * .8), col = j.comida[i % 3][2];
    g.fillStyle = col + '38'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * TAU / 5) * 3.4 * u, y + Math.sin(k * TAU / 5) * 3.4 * u, 2.6 * u, 0, TAU); g.fill(); }
  }
  const v = g.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .75); v.addColorStop(0, '#0000'); v.addColorStop(1, '#0009');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  return c;
}

// ---------- sonido ----------
function sonido() {
  let ac = null, out = null, mudo = false, ultimo = 0;
  const tono = (f, dur, tipo = 'sine', vol = .15, fin = f, ret = 0) => {
    if (!ac || mudo) return;
    const t = ac.currentTime + ret, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, fin), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  };
  const nota = (n) => 392 * 2 ** (n / 12);
  return {
    activar() {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
    },
    comer(combo, niv) {
      if (!ac || ac.currentTime - ultimo < .045) return; ultimo = ac.currentTime;
      const f = 330 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, combo >> 1)] / 12);
      tono(f, .13, 'triangle', .13, f * 1.02);
      if (niv) { tono(f * 1.5, .2, 'sine', .12, f * 1.5, .05); tono(110, .18, 'sine', .25, 50); }
    },
    dano() { tono(220, .35, 'sawtooth', .16, 60); },
    aviso() { tono(880, .09, 'square', .05); tono(880, .09, 'square', .05, 880, .16); },
    zap() { tono(1500, .18, 'sawtooth', .07, 90); },
    fiesta() { [0, 4, 7, 12, 16].forEach((n, i) => tono(nota(n), .35, 'triangle', .14, nota(n), i * .07)); },
    cuenta(u) { tono(500 + u * 700, .05, 'triangle', .07); },
    compra() { tono(520, .1, 'triangle', .18, 780); tono(1040, .18, 'sine', .1, 1040, .08); tono(1560, .22, 'sine', .07, 1560, .16); },
    no() { tono(180, .14, 'triangle', .15, 130); },
    mudo(v) { if (v !== undefined) mudo = v; return mudo; },
    cerrar() { ac?.close(); ac = null; },
  };
}

// ---------- interfaz: hojas, pétalos, faroles y gotas de luz ----------
const GOTA = '<svg class="enjambre-gota" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5C8 8 4.5 11.5 4.5 15.5a7.5 7.5 0 0 0 15 0C19.500 11.500 16 8 12 1.500Z" fill="#ffc933" stroke="#8a4b00" stroke-width="1.6"/><ellipse cx="9" cy="15" rx="2" ry="3.400" fill="#fff6c4"/></svg>';
const CANDADO = '<svg class="enjambre-candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#e9dcff" stroke-width="2.800" stroke-linecap="round"/><rect x="4.500" y="10.500" width="15" height="11" rx="3.500" fill="#e9dcff"/><circle cx="12" cy="15.500" r="2" fill="#3a1d4e"/></svg>';
const CSS = `
.enjambre{position:absolute;inset:0;overflow:hidden;background:#0c1a2a;font-family:${F};color:#fff8e6;touch-action:none;user-select:none;-webkit-user-select:none;font-weight:500}
.enjambre *{box-sizing:border-box}
.enjambre canvas.enjambre-mundo{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.enjambre button{font-family:${F};color:#fff8e6;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.enjambre button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.enjambre-mudo{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top));width:48px;height:48px;border-radius:50% 14px 50% 50%;background:linear-gradient(150deg,#2c6b52,#0e3430);border:0;box-shadow:inset 0 2px 0 #ffffff33,0 3px 0 #04141299;z-index:5;padding:11px}
.enjambre-panta{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom));overflow-y:auto;overflow-x:hidden;background:radial-gradient(120% 60% at 50% 0%,#4a1f55f2,#0000 70%),linear-gradient(#0f3a33f4,#0a1f28fa 60%,#1c0f2cfc);animation:enjambre-in .28s cubic-bezier(.2,.9,.3,1) both}
.enjambre-panta[hidden]{display:none}
.enjambre-panta>*{flex:none;animation:enjambre-sube .34s cubic-bezier(.2,1.3,.4,1) both}
.enjambre-panta>:nth-child(2){animation-delay:.05s}.enjambre-panta>:nth-child(3){animation-delay:.1s}.enjambre-panta>:nth-child(4){animation-delay:.15s}.enjambre-panta>:nth-child(5){animation-delay:.2s}
.enjambre-quieta,.enjambre-quieta *{animation:none!important}
@keyframes enjambre-in{from{opacity:0}}
@keyframes enjambre-sube{from{opacity:0;transform:translateY(24px) scale(.94)}}
.enjambre-cinta{margin:0 56px;min-height:48px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:21px;font-weight:700;line-height:1.1;color:#3b1606;background:linear-gradient(#ffd9a0,#f59a5c);padding:8px 22px;border-radius:30px 6px 30px 6px;box-shadow:0 4px 0 #8c3d2c,0 8px 18px #0007}
.enjambre-gota{width:1em;height:1em;vertical-align:-.12em;filter:drop-shadow(0 0 6px #ffbf3a)}
.enjambre-candado{width:22px;height:22px;flex:none}
.enjambre-premio{display:flex;flex-direction:column;align-items:center;margin:auto 0 0}
.enjambre-premio canvas{width:128px;height:104px}
.enjambre-cifra{display:flex;align-items:center;gap:8px;font-size:72px;font-weight:700;line-height:1;color:#ffe27a;text-shadow:0 4px 0 #9a4d10,0 0 34px #ffb02eaa;font-variant-numeric:tabular-nums}
.enjambre-cifra .enjambre-gota{width:52px;height:52px}
.enjambre-leyenda{font-size:19px;color:#ffeec4;margin-top:8px}
.enjambre-sello{font-size:19px;font-weight:700;padding:4px 16px;border-radius:20px;background:linear-gradient(#ff8fb8,#e0457e);color:#2c0316;box-shadow:0 3px 0 #7a1c48;transform:rotate(-3deg)}
.enjambre-datos{display:flex;gap:8px;width:100%;max-width:380px}
.enjambre-datos div{flex:1;text-align:center;padding:8px 4px;border-radius:20px 6px;background:linear-gradient(160deg,#1f5a48,#103630);box-shadow:inset 0 2px 0 #ffffff1f,0 3px 0 #05191799;font-size:15px;color:#c9f5dc}
.enjambre-datos b{display:block;font-size:26px;color:#fff8e6;line-height:1.1}
.enjambre-ruta{width:100%;max-width:380px;border-radius:28px 8px;background:linear-gradient(170deg,#2b1b52,#14102f);box-shadow:inset 0 2px 0 #ffffff1f,0 4px 0 #0a071899;padding:8px 0 4px;text-align:center;font-size:15px;color:#ffe9b0;margin-bottom:auto}
.enjambre-ruta canvas{display:block;width:100%;height:96px}
.enjambre-ruta p{margin:0 8px 4px;line-height:1.2}
.enjambre-principal{width:100%;max-width:380px;min-height:64px;border:0;border-radius:40px 14px 40px 14px;background:linear-gradient(#fff0a0,#ffc02e 55%,#f5901c);font-size:26px;font-weight:700;box-shadow:0 6px 0 #9a4a08,0 0 30px #ffb84777,inset 0 3px 0 #fffbe0;position:relative;transition:transform .08s,box-shadow .08s;margin-bottom:6px;line-height:1.1}
.enjambre button.enjambre-principal{color:#3b1a00}
.enjambre-principal small{display:block;font-size:15px;font-weight:600}
.enjambre-principal:active{transform:translateY(5px) scale(.98);box-shadow:0 1px 0 #9a4a08,0 0 20px #ffb84755,inset 0 3px 0 #fffbe0}
.enjambre-cab{width:100%;max-width:380px;display:flex;justify-content:center;align-items:center;min-height:48px;padding:0 56px}
.enjambre-monedero{display:flex;align-items:center;gap:8px;font-size:26px;font-weight:700;color:#ffe27a;background:#06181acc;border-radius:30px;padding:6px 20px;box-shadow:inset 0 3px 6px #0009,0 1px 0 #ffffff22;white-space:nowrap}
.enjambre-rejilla{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:380px;margin-top:auto}
.enjambre-carta{position:relative;border:0;border-radius:28px 8px 28px 8px;background:linear-gradient(160deg,#1d5443,#0e302d);box-shadow:inset 0 2px 0 #ffffff26,0 4px 0 #04141299;padding:8px 8px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:148px;transition:transform .08s}
.enjambre-carta:active,.enjambre-poder:active,.enjambre-medalla:active{transform:translateY(3px) scale(.97)}
.enjambre-carta.ok{background:linear-gradient(160deg,#2f8a5c,#14493c);box-shadow:inset 0 0 0 3px #ffd447,0 4px 0 #8a5a08,0 0 18px #ffc44766}
.enjambre-carta canvas{width:52px;height:52px}
.enjambre-carta strong{font-size:19px;line-height:1;font-weight:700}
.enjambre-efecto{font-size:15px;line-height:1.1;color:#d6ffe4;text-align:center}
.enjambre-efecto b{color:#ffe27a;font-size:19px}
.enjambre-marcas{display:flex;gap:2px;height:7px}
.enjambre-marcas i{width:6px;height:7px;border-radius:50% 1px;background:#ffffff2e}
.enjambre-marcas i.on{background:#b8ff7a}
.enjambre-precio{margin-top:auto;width:100%;min-height:32px;border-radius:18px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:19px;font-weight:700;position:relative;overflow:hidden;font-style:normal;white-space:nowrap}
.ok .enjambre-precio{background:linear-gradient(#ffe77a,#ffae22);color:#3b1a00;box-shadow:0 3px 0 #9a5208}
.falta .enjambre-precio{background:#06181a;color:#ffe9b0;font-size:15px;font-weight:600}
.falta .enjambre-precio s{position:absolute;left:0;bottom:0;height:5px;background:#ffc933;text-decoration:none}
.max .enjambre-precio{background:#b8ff7a;color:#0c2b10}
.enjambre-rotulo{font-size:19px;font-weight:700;color:#ffd9f0;margin-top:4px;line-height:1}
.enjambre-enred{display:flex;justify-content:space-between;width:100%;max-width:380px;position:relative;padding:0 4px}
.enjambre-enred::before{content:'';position:absolute;left:24px;right:24px;top:50%;height:6px;margin-top:-3px;border-radius:3px;background:#3f7d4a}
.enjambre-medalla{position:relative;width:52px;height:52px;border-radius:50%;border:0;padding:4px;background:linear-gradient(150deg,#4d2a66,#2a1440);box-shadow:inset 0 2px 0 #ffffff2e,0 3px 0 #10061c}
.enjambre-medalla canvas{width:44px;height:44px}
.enjambre-medalla.cerrada canvas{opacity:.35}
.enjambre-medalla .enjambre-candado{position:absolute;right:-3px;bottom:-3px;filter:drop-shadow(0 1px 2px #000)}
.enjambre-medalla.tengo{background:linear-gradient(150deg,#8fdd5a,#2f8a4c)}
.enjambre-medalla.sel{box-shadow:0 0 0 3px #fff8e6,0 0 16px #ffd447}
.enjambre-poder{width:100%;max-width:380px;min-height:88px;border:0;border-radius:10px 30px;background:linear-gradient(100deg,#3f2160,#27143f);box-shadow:inset 0 2px 0 #ffffff26,0 4px 0 #10061c;display:grid;grid-template-columns:56px 1fr 88px;gap:8px;align-items:center;padding:8px;text-align:left;margin-bottom:auto}
.enjambre-poder.ok{background:linear-gradient(100deg,#7a3aa6,#b0457a);box-shadow:inset 0 0 0 3px #ffd447,0 4px 0 #8a5a08}
.enjambre-poder canvas{width:56px;height:56px}
.enjambre-poder strong{display:block;font-size:19px;line-height:1.1}
.enjambre-poder div>span{display:block;font-size:15px;line-height:1.15;color:#f6e4ff}
.enjambre-poder .enjambre-precio{min-height:48px;margin:0;flex-direction:column;gap:0;line-height:1.05;text-align:center}
.enjambre-poder .enjambre-precio .enjambre-gota{margin-right:3px}
.enjambre-poder.falta .enjambre-precio .enjambre-candado{width:16px;height:16px}
.enjambre-aviso{position:absolute;left:16px;right:16px;top:40%;z-index:6;margin:auto;max-width:340px;text-align:center;font-size:19px;line-height:1.25;font-weight:600;color:#2b0f33;background:linear-gradient(#fff6d6,#ffd98a);border-radius:28px 8px;padding:12px 16px;box-shadow:0 5px 0 #9a6a20,0 10px 30px #000a;pointer-events:none;animation:enjambre-aviso 2.400s both}
@keyframes enjambre-aviso{0%{opacity:0;transform:scale(.8)}8%{opacity:1;transform:scale(1.04)}14%{transform:none}85%{opacity:1}100%{opacity:0}}
.enjambre-vuela{position:absolute;left:0;top:0;z-index:6;font-size:26px;pointer-events:none}
.enjambre-comprada{animation:enjambre-pop .45s cubic-bezier(.2,1.6,.4,1)!important}
@keyframes enjambre-pop{30%{transform:scale(1.1);filter:brightness(1.6)}}
@media (max-height:700px){.enjambre-panta{gap:6px}.enjambre-carta{min-height:0;display:grid;grid-template-columns:40px 1fr;grid-template-rows:auto auto auto 1fr;column-gap:4px;row-gap:2px;padding:6px}
.enjambre-carta canvas{width:40px;height:40px;grid-row:1/4;align-self:center}.enjambre-carta strong{font-size:17px;justify-self:start}.enjambre-efecto{justify-self:start;text-align:left;font-size:15px}.enjambre-efecto small{display:none}.enjambre-marcas{justify-self:start}.enjambre-carta .enjambre-precio{grid-column:1/-1;font-size:16px}
.enjambre-medalla{width:46px;height:46px}.enjambre-medalla canvas{width:38px;height:38px}.enjambre-poder{min-height:76px;grid-template-columns:44px 1fr 80px}.enjambre-poder canvas{width:44px;height:44px}
.enjambre-rotulo{display:none}.enjambre-principal{min-height:56px}.enjambre-cifra{font-size:56px}.enjambre-premio canvas{width:104px;height:80px}.enjambre-ruta canvas{height:84px}.enjambre-datos b{font-size:19px}}
@media (prefers-reduced-motion:reduce){.enjambre-panta,.enjambre-panta>*,.enjambre-comprada{animation:none!important}}
`;

function mount(cont, { load, save }) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ab = new AbortController(), sig = { signal: ab.signal };
  const raiz = document.createElement('div'); raiz.className = 'enjambre';
  const estilo = document.createElement('style'); estilo.textContent = CSS;
  const letra = document.createElement('link'); letra.rel = 'stylesheet'; letra.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap';
  const cv = document.createElement('canvas'); cv.className = 'enjambre-mundo';
  const bMudo = document.createElement('button'); bMudo.className = 'enjambre-mudo'; bMudo.setAttribute('aria-label', 'Sonido');
  const fin = document.createElement('div'); fin.className = 'enjambre-panta'; fin.hidden = true;
  raiz.append(letra, estilo, cv, fin, bMudo); cont.append(raiz);
  const g = cv.getContext('2d', { alpha: false });
  const son = sonido();

  const S = Object.assign({ luz: 0, lv: {}, pw: {}, jardin: 0, ronda: 0, noches: 0, luna: false, mudo: false, record: 0 }, load() || {});
  for (const k in MEJORAS) S.lv[k] ||= 0;
  const pintaMudo = () => { bMudo.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 9h4l5-4v14l-5-4H3Z" fill="#fff0b8"/><path d="${S.mudo ? 'm15 9 6 6m0-6-6 6' : 'M15 8.500a5 5 0 0 1 0 7M17.500 6a9 9 0 0 1 0 12'}" stroke="#fff0b8" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>`; };
  son.mudo(S.mudo); pintaMudo();
  bMudo.addEventListener('click', () => { S.mudo = son.mudo(!son.mudo()); pintaMudo(); son.activar(); save(S); }, sig);

  // luciérnagas
  const X = new Float32Array(MAX), Y = new Float32Array(MAX), VX = new Float32Array(MAX), VY = new Float32Array(MAX);
  const AN = new Float32Array(MAX), RA = new Float32Array(MAX), WA = new Float32Array(MAX), KS = new Float32Array(MAX);
  let N = 0, resto = 0;
  function nace(x, y, v = 160) {
    if (N >= MAX) return;
    const i = N++, a = rnd(0, TAU), s = rnd(.3, 1) * v;
    X[i] = x; Y[i] = y; VX[i] = Math.cos(a) * s; VY[i] = Math.sin(a) * s;
    AN[i] = rnd(0, TAU); RA[i] = Math.sqrt(Math.random()); WA[i] = rnd(1.2, 3.4) * (Math.random() < .25 ? -1 : 1); KS[i] = rnd(.55, 1.45);
  }
  function muere(i) {
    chispa(X[i], Y[i], VX[i] * .2 + rnd(-90, 90), VY[i] * .2 + rnd(-90, 90), .5, 2);
    const j = --N; X[i] = X[j]; Y[i] = Y[j]; VX[i] = VX[j]; VY[i] = VY[j];
    AN[i] = AN[j]; RA[i] = RA[j]; WA[i] = WA[j]; KS[i] = KS[j];
  }
  function herir(x, y, r, tope) {
    let n = 0; const r2 = r * r;
    for (let i = N - 1; i >= 0 && n < tope && N > 3; i--) { const dx = X[i] - x, dy = Y[i] - y; if (dx * dx + dy * dy < r2) { muere(i); n++; } }
    return n;
  }

  // piscinas
  const CH = 420, chispas = Array.from({ length: CH }, () => ({ x: 0, y: 0, vx: 0, vy: 0, t: 0, d: 1, c: 0 }));
  let iCh = 0;
  function chispa(x, y, vx, vy, d, c) { const p = chispas[iCh = (iCh + 1) % CH]; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = p.d = d; p.c = c; }
  const textos = Array.from({ length: 24 }, () => ({ x: 0, y: 0, s: '', t: 0, c: '#fff', z: 19 }));
  let iTx = 0;
  function texto(x, y, s, c = '#ffe680', z = 19) { const p = textos[iTx = (iTx + 1) % textos.length]; p.x = clamp(x, 70, W - 70); p.y = Math.max(150, y); p.s = s; p.c = c; p.z = z; p.t = 1; }
  const rayos = Array.from({ length: 24 }, () => ({ x: 0, y: 0, a: 0, b: 0, t: 0 }));
  let iRy = 0;

  // estado
  let ahorro = false, ema = .016, lentos = 0;
  let W = 390, H = 700, dpr = 1, U = 1, safeT = 0, bg = null, spr = [], sprOro = null, iconoJefe = null;
  let fase = 'listo', t = RONDA, reloj = 0, luzRonda = 0, combo = 0, tCombo = 0, mejorCombo = 0, medidor = 0, frenesi = 0, sacude = 0, cartel = '', tCartel = 0;
  let tTxt = 0, tRac = 0, tMed = 0, tGra = 0;
  let pico = 0, comidos = 0, perdidas = 0, jefeCaido = false, jefeHambre = 0, tMurci = 0, fiesta = 0, inicial = 5, avisoCanvas = '', tAviso = 0;
  const presas = [];
  const farol = { x: 0, y: 0, t: 0, on: false, roto: 0 };
  const murci = { fase: 0, t: 0, x: 0, y: 0, vx: 0, vy: 0, comio: 0 };
  const dedo = { x: 0, y: 0, abajo: false, id: null, off: 0 };
  const meta = { x: 0, y: 0 }, centro = { x: 0, y: 0 };
  const reina = { x: 0, y: 0, mx: 0, my: -1, animo: 'normal', t: 0 };
  let dash = 0, dashCd = 0, ddx = 0, ddy = -1;
  const ESTELA = 16, est = new Float32Array(ESTELA * 2); let iEst = 0, tEst = 0;
  const jefe = () => presas.find((p) => p.niv === 3 && p.viva);
  const bDash = { x: 0, y: 0, r: 34 }, bFren = { x: 0, y: 0, r: 34 };

  const luzGlow = brillo('#ffb52e', '#fffbe0'), oroGlow = brillo('#ff7a2e', '#fff3b0'), azulGlow = brillo('#6fd8ff'), rojoGlow = brillo('#ff4a5a', '#ffd0d0'), auraGlow = brillo('#ff9a2e', '#ffc45a', 256);

  const J = () => JARDINES[S.jardin];
  // nadie se atasca: tras varias noches en el mismo jardín, la presa gigante pide menos
  const pideJefe = () => Math.round(J().comida[3][1] * (1 - clamp((S.noches - 3) * .07, 0, .42)) / 10) * 10;
  const pide = (niv) => niv === 3 ? pideJefe() : J().comida[niv][1];
  const icono = (j, s) => sprite(j.comida[3][0], j.comida[3][2], s, 2);
  function medir() {
    const r = raiz.getBoundingClientRect();
    const pw = W, ph = H;
    W = Math.max(280, r.width); H = Math.max(420, r.height); dpr = Math.min(ahorro ? 1.25 : 2, devicePixelRatio || 1); U = clamp(Math.min(W / 390, H / 720), .8, 1.5);
    safeT = Math.max(0, bMudo.offsetTop - 8);
    cv.width = W * dpr; cv.height = H * dpr;
    bDash.x = W - 46; bDash.y = H - 62; bFren.x = 46; bFren.y = H - 62;
    pintarArte();
    for (const p of presas) { p.x *= W / pw; p.y *= H / ph; p.r = NIVEL[p.niv].r * U; }
    farol.x *= W / pw; farol.y *= H / ph;
  }
  function pintarArte() {
    bg = fondo(W * dpr, H * dpr, J(), S.jardin);
    spr = J().comida.map(([tipo, , col], n) => sprite(tipo, col, NIVEL[n].r * U * (S.jardin === 4 && n === 3 ? 1.25 : 1), dpr));
    sprOro = sprite('espora', '#ffd447', 11 * U, dpr);
    iconoJefe = icono(J(), 18);
  }

  const ARRIBA = () => 132 + safeT, ABAJO = () => H - 140;
  function hueco(p, lejos) {
    const top = ARRIBA(), bot = ABAJO();
    let mx = 0, my = 0, mejor = -1e9;
    for (let k = 0; k < 14; k++) {
      const x = rnd(p.r + 12, W - p.r - 12), y = rnd(top + p.r * .5, bot - p.r * .5);
      let d = 90;
      for (const q of presas) if (q !== p && q.viva) d = Math.min(d, Math.hypot(q.x - x, q.y - y) - q.r - p.r);
      if (lejos) d = Math.min(d, Math.hypot(centro.x - x, centro.y - y) - 110);
      if (farol.on) d = Math.min(d, Math.hypot(farol.x - x, farol.y - y) - 80);
      if (d > mejor) { mejor = d; mx = x; my = y; }
    }
    p.x = mx; p.y = my;
  }
  function presa(niv, x, y, oro = false) {
    let p = presas.find((q) => !q.viva && q.niv === niv && q.oro === oro && q.espera <= 0);
    if (!p) { p = { niv, oro, x: 0, y: 0, r: 0, p: 0, c: 0, viva: false, nace: 0, espera: 0, ph: rnd(0, TAU), golpe: 0 }; presas.push(p); }
    p.r = NIVEL[niv].r * U; p.p = 0; p.viva = true; p.nace = 0; p.golpe = 0;
    if (x === undefined) hueco(p, fase === 'juego'); else { p.x = x; p.y = y; }
    return p;
  }
  function racimo(cx, cy, n = 7) {
    if (cx === undefined) { cx = rnd(45, W - 45); cy = rnd(ARRIBA() + 30, ABAJO() - 30); }
    const a = rnd(0, TAU), curva = rnd(-.45, .45);
    for (let i = 0; i < n; i++) presa(0, clamp(cx + Math.cos(a + i * curva) * (i - n / 2) * 22 * U, 16, W - 16), clamp(cy + Math.sin(a + i * curva) * (i - n / 2) * 22 * U, ARRIBA(), ABAJO()));
  }

  function nueva() {
    fin.hidden = true; cancelaUI();
    pintarArte();
    presas.length = 0; N = 0; resto = 0;
    inicial = INICIO[Math.min(S.lv.cria, 14)];
    fase = 'listo'; t = RONDA; reloj = 0; luzRonda = 0; combo = mejorCombo = 0; medidor = 0; frenesi = 0; perdidas = 0; comidos = 0; fiesta = 0; jefeCaido = false; jefeHambre = 0; tRac = tMed = tGra = 1; tTxt = -1; dash = dashCd = 0; tCartel = tAviso = 0;
    for (const p of textos) p.t = 0; for (const p of chispas) p.t = 0;
    centro.x = meta.x = reina.x = W / 2; centro.y = meta.y = reina.y = H * .63; reina.animo = 'normal';
    farol.on = false; farol.roto = 0; murci.fase = 0; tMurci = 17;
    for (let i = 0; i < inicial; i++) nace(centro.x + rnd(-20, 20), centro.y + rnd(-20, 20), 30);
    pico = N;
    const boss = presa(3, W / 2, ARRIBA() + NIVEL[3].r * U + 4);
    if (S.jardin === 4) boss.r = NIVEL[3].r * U * 1.25;
    racimo(W * .5, H * .55, 8); racimo(W * .22, H * .7, 7); racimo(W * .78, H * .47, 7); racimo(); racimo();
    for (let i = 0; i < 6; i++) presa(1);
    for (let i = 0; i < 3; i++) presa(2);
    est.fill(-999);
    dedo.abajo = false; dedo.id = null;
  }

  function sumar(p) {
    const nv = NIVEL[p.niv], j = J();
    p.viva = false; comidos++;
    p.espera = p.niv === 0 ? 1.6 : p.niv === 1 ? 2.5 : p.niv === 2 ? 4 : 1e9;
    combo++; tCombo = 1.5; mejorCombo = Math.max(mejorCombo, combo);
    const mult = 1 + Math.min(combo, 40) * .05;
    const luz = nv.v * j.paga * (p.oro ? 5 : 1) * mult * (frenesi > 0 ? 1.4 : 1);
    pico = Math.max(pico, N);
    luzRonda += luz;
    // cuanto más grande el enjambre respecto a la meta del jardín, más cuesta seguir creciendo
    resto += nv.k * j.cria * (p.oro ? 2 : 1) * (1 + .2 * S.lv.camada) / (1 + N / (j.comida[3][1] * 1.4));
    const n = resto | 0; resto -= n;
    for (let i = 0; i < n; i++) nace(p.x + rnd(-p.r, p.r) * .5, p.y + rnd(-p.r, p.r) * .5, 190);
    pico = Math.max(pico, N);
    if (frenesi <= 0 && p.niv < 3) { medidor += nv.f / (1 + Math.min(S.ronda, 12) * .35); if (medidor >= 1) activarFrenesi(); }
    const m = [6, 16, 28, 90][p.niv];
    for (let i = 0; i < m; i++) { const a = rnd(0, TAU), v = rnd(30, 90 + p.niv * 80); chispa(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, rnd(.3, .8), p.oro ? 0 : p.niv === 0 ? 1 : 0); }
    const habla = p.niv === 3 || reloj - tTxt > .3;
    if (habla && (p.niv || p.oro)) { tTxt = reloj; texto(p.x, p.y - p.r, `+${fmt(luz)} luz`, '#ffe680', 19 + p.niv * 4);
    if (n >= 4) texto(p.x, p.y + 8, `+${n} crías`, '#d9ffb0', 15 + p.niv * 3); }
    son.comer(combo, p.niv);
    if (p.niv >= 1) { sacude = Math.max(sacude, p.niv * 3.5); navigator.vibrate?.(p.niv * 12); reina.animo = 'feliz'; reina.t = .5; }
    if (S.pw.cadena) cadena(p);
    if (p.niv === 3) {
      jefeCaido = true; fiesta = 1; sacude = 16; son.fiesta(); navigator.vibrate?.([60, 40, 120]); reina.t = 3;
      cartel = S.jardin === 4 ? '¡Te comiste la Luna!' : `¡Devoraste ${j.jefe}!`; tCartel = 3;
      luzRonda += Math.round(100 * j.paga);
      t = Math.max(t, 8);
      for (let i = 0; i < 5; i++) { const x = rnd(50, W - 50), y = rnd(ARRIBA() + 30, ABAJO() - 30); for (let k = 0; k < 6; k++) presa(0, x + rnd(-30, 30), y + rnd(-30, 30), true); }
    }
  }
  function cadena(de) {
    let saltos = 0;
    for (const q of presas) {
      if (saltos >= 2) break;
      if (!q.viva || q === de || q.niv === 3 || N < pide(q.niv)) continue;
      const d = Math.hypot(q.x - de.x, q.y - de.y);
      if (d > 110 * U) continue;
      q.p += q.niv === 0 ? 1 : .4; q.golpe = .2; saltos++;
      const r = rayos[iRy = (iRy + 1) % rayos.length]; r.x = de.x; r.y = de.y; r.a = q.x; r.b = q.y; r.t = .2;
    }
  }
  function activarFrenesi() { frenesi = 6; medidor = 1; cartel = '¡Frenesí!'; tCartel = 1.4; son.fiesta(); navigator.vibrate?.(60); }

  // ---------- entrada ----------
  function punto(e) { const r = cv.getBoundingClientRect(); dedo.x = e.clientX - r.left; dedo.y = e.clientY - r.top; }
  function di(txt) { avisoCanvas = txt; tAviso = 2.6; }
  function embestir() {
    if (!S.pw.embestida) { son.no(); di(`Embestida: cómprala entre noches por ${PODERES[1].c} gotas de luz`); return; }
    if (dashCd > 0) { di('Embestida: recargando'); return; }
    dash = .42; dashCd = 3; son.zap(); sacude = 5; reina.animo = 'feliz'; reina.t = .6;
    if (fase === 'listo') fase = 'juego';
  }
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); son.activar();
    if (fase === 'fin') return;
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if (Math.hypot(px - bDash.x, py - bDash.y) < 44) { embestir(); return; }
    if (Math.hypot(px - bFren.x, py - bFren.y) < 44) { di(frenesi > 0 ? '¡Frenesí! Come de todo sin miedo' : 'Frenesí: se llena al comer y estalla solo'); return; }
    if (dedo.id !== null) return;
    dedo.id = e.pointerId; dedo.abajo = true; dedo.off = e.pointerType === 'mouse' ? 0 : 58; punto(e);
    try { cv.setPointerCapture(e.pointerId); } catch { /* puntero sintético */ }
    if (fase === 'listo') fase = 'juego';
  }, sig);
  cv.addEventListener('pointermove', (e) => { if (e.pointerId === dedo.id) punto(e); }, sig);
  const suelta = (e) => { if (e.pointerId === dedo.id) { dedo.abajo = false; dedo.id = null; } };
  cv.addEventListener('pointerup', suelta, sig); cv.addEventListener('pointercancel', suelta, sig);
  cv.addEventListener('contextmenu', (e) => e.preventDefault(), sig);

  // ---------- simulación ----------
  const GC = 48; let cols = 1, filas = 1, rejilla = new Int16Array(1);
  function armarRejilla() {
    cols = Math.ceil(W / GC) + 1; filas = Math.ceil(H / GC) + 1;
    if (rejilla.length < cols * filas * 6) rejilla = new Int16Array(cols * filas * 6);
    rejilla.fill(-1);
    for (let k = 0; k < presas.length; k++) {
      const p = presas[k]; if (!p.viva) continue;
      const R = p.r + 9;
      const x0 = Math.max(0, (p.x - R) / GC | 0), x1 = Math.min(cols - 1, (p.x + R) / GC | 0), y0 = Math.max(0, (p.y - R) / GC | 0), y1 = Math.min(filas - 1, (p.y + R) / GC | 0);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const b = (y * cols + x) * 6;
        for (let s = 0; s < 6; s++) if (rejilla[b + s] < 0) { rejilla[b + s] = k; break; }
      }
    }
  }
  function toca(x, y, peso) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const b = ((y / GC | 0) * cols + (x / GC | 0)) * 6;
    for (let s = 0; s < 6; s++) {
      const k = rejilla[b + s]; if (k < 0) return;
      const p = presas[k], dx = p.x - x, dy = p.y - y, R = p.r + 7;
      if (dx * dx + dy * dy < R * R) p.c += peso;
    }
  }

  function enjambre(dt) {
    const vel = 1 + .13 * S.lv.alas + (frenesi > 0 ? .35 : 0) + (dash > 0 ? 1.6 : 0);
    const R = Math.min(W * .33, (31 + 2.3 * Math.sqrt(N)) * U);
    const sigue = fase === 'listo' || !dedo.abajo;
    const ax = meta.x, ay = meta.y;
    if (dash > 0) { meta.x = clamp(meta.x + ddx * 900 * dt, 0, W); meta.y = clamp(meta.y + ddy * 900 * dt, 70, H - 120); }
    else if (dedo.abajo) { meta.x = dedo.x; meta.y = clamp(dedo.y - dedo.off, 70, H - 116); }
    const mvx = meta.x - ax, mvy = meta.y - ay, md = Math.hypot(mvx, mvy);
    if (md > 2 && dash <= 0) { ddx = mvx / md; ddy = mvy / md; }
    const gem = S.pw.gemelo, aro = S.pw.aro, ra = R + 30 * U;
    const k0 = 75 * vel * vel, amort = 11.5 * vel, vmax = 540 * vel;
    let sx = 0, sy = 0, sn = 0;
    for (let i = 0; i < N; i++) {
      AN[i] += WA[i] * dt;
      let tx = meta.x, ty = meta.y, rad = RA[i] * R;
      let a = AN[i];
      const enAro = aro && i % 6 === 1;
      if (gem && i % 4 === 3) { tx = W - meta.x; rad *= .75; }
      else if (enAro) { rad = ra + Math.sin(a * 3) * 3; a = i * 2.39996 + reloj * 4.2; }
      else if (sigue) rad *= 1.25;
      tx += Math.cos(a) * rad; ty += Math.sin(a) * rad * .85;
      const q = KS[i], k = k0 * q * (enAro ? 2 : 1), d = amort * (.6 + q * .4) * (enAro ? 1.4 : 1);
      let vx = VX[i] + ((tx - X[i]) * k - VX[i] * d) * dt, vy = VY[i] + ((ty - Y[i]) * k - VY[i] * d) * dt;
      const v2 = vx * vx + vy * vy, m = vmax * q;
      if (v2 > m * m) { const f = m / Math.sqrt(v2); vx *= f; vy *= f; }
      VX[i] = vx; VY[i] = vy; X[i] += vx * dt; Y[i] += vy * dt;
      if (!(gem && i % 4 === 3)) { sx += X[i]; sy += Y[i]; sn++; }
    }
    if (sn) { centro.x = sx / sn; centro.y = sy / sn; }
    // Brasa vuela delante del grupo y mira hacia el dedo
    const f = Math.min(1, dt * 14 * vel);
    const ox = reina.x, oy = reina.y;
    reina.x += (meta.x - reina.x) * f; reina.y += (meta.y - reina.y) * f;
    let lx = reina.x - ox, ly = reina.y - oy;
    if (Math.hypot(lx, ly) < .6) { const b = jefe(); if (b) { lx = b.x - reina.x; ly = b.y - reina.y; } }
    const l = Math.hypot(lx, ly) || 1;
    reina.mx += (lx / l - reina.mx) * Math.min(1, dt * 9); reina.my += (ly / l - reina.my) * Math.min(1, dt * 9);
    if (reina.t > 0 && (reina.t -= dt) <= 0) reina.animo = 'normal';
  }

  function peligros(dt) {
    if (farol.roto > 0) farol.roto -= dt;
    if (!farol.on && reloj > (S.ronda ? 7 : 14) && farol.roto <= 0 && !fiesta) {
      let mejor = -1;
      for (let k = 0; k < 8; k++) { const x = rnd(70, W - 70), y = rnd(Math.min(ARRIBA() + 215, ABAJO() - 60), ABAJO() - 50), d = Math.hypot(x - centro.x, y - centro.y); if (d > mejor) { mejor = d; farol.x = x; farol.y = y; } }
      farol.on = true; farol.t = 0;
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9; presa(0, farol.x + Math.cos(a) * 46 * U, farol.y + Math.sin(a) * 46 * U, true); }
    }
    if (farol.on) {
      farol.t += dt;
      const c = farol.t % 3.6, antes = (farol.t - dt) % 3.6;
      if (antes < 2.3 && c >= 2.3) son.aviso();
      if (antes < 3.25 && c >= 3.25) { son.zap(); if (frenesi <= 0 && dash <= 0) { const n = herir(farol.x, farol.y, 74 * U, Math.ceil(N * .16)); if (n) golpe(n, farol.x, farol.y); } }
      if ((dash > 0 || frenesi > 0) && Math.hypot(centro.x - farol.x, centro.y - farol.y) < 46) {
        farol.on = false; farol.roto = 12; const l = Math.round(25 * J().paga); luzRonda += l; texto(farol.x, farol.y, `¡Farol roto! +${fmt(l)}`, '#ffe680', 26); son.comer(10, 2); sacude = 8;
        for (let i = 0; i < 30; i++) chispa(farol.x, farol.y, rnd(-200, 200), rnd(-200, 200), rnd(.4, .9), 2);
      }
    }
    tMurci -= dt;
    if (murci.fase === 0 && tMurci <= 0 && t > 2.5 && !fiesta) {
      const lado = Math.random() < .5 ? -40 : W + 40, y0 = rnd(ARRIBA(), ABAJO());
      const dx = centro.x - lado, dy = centro.y - y0, d = Math.hypot(dx, dy) || 1;
      murci.x = lado; murci.y = y0; murci.vx = dx / d; murci.vy = dy / d; murci.fase = 1; murci.t = S.ronda < 2 ? 1.25 : .95; murci.comio = 0;
      son.aviso();
    } else if (murci.fase === 1) { if ((murci.t -= dt) <= 0) { murci.fase = 2; murci.t = 0; } }
    else if (murci.fase === 2) {
      murci.t += dt; const v = 560 * dt; murci.x += murci.vx * v; murci.y += murci.vy * v;
      if (frenesi > 0 || dash > 0) {
        if (Math.hypot(centro.x - murci.x, centro.y - murci.y) < 70) {
          murci.fase = 0; tMurci = rnd(6, 9); const l = Math.round(30 * J().paga); luzRonda += l; texto(murci.x, murci.y, `¡Cazado! +${fmt(l)}`, '#ffc0ff', 26); son.comer(12, 2); sacude = 9;
          for (let i = 0; i < 26; i++) chispa(murci.x, murci.y, rnd(-220, 220), rnd(-220, 220), rnd(.4, .9), 2);
        }
      } else {
        const n = herir(murci.x, murci.y, 34 * U, Math.ceil(N * .11) + 1 - murci.comio);
        if (n) { if (!murci.comio) golpe(n, murci.x, murci.y); murci.comio += n; }
      }
      if (murci.fase === 2 && murci.t > 1.6) { if (murci.comio) texto(centro.x, centro.y - 60, `−${murci.comio}`, '#ff9a9a', 26); else texto(centro.x, centro.y - 50, '¡Esquivado!', '#bfe8ff'); murci.fase = 0; tMurci = rnd(6, 10) - Math.min(3, S.jardin); }
    }
  }
  function golpe(n, x, y) { perdidas += n; combo = 0; medidor = Math.max(0, medidor - .2); sacude = 11; son.dano(); navigator.vibrate?.(80); texto(x, y - 20, `¡Ay! −${n}`, '#ff9a9a', 26); reina.animo = 'dolor'; reina.t = .9; }

  function paso(dt) {
    reloj += dt;
    if (tCartel > 0) tCartel -= dt; if (tAviso > 0) tAviso -= dt;
    sacude *= Math.exp(-9 * dt);
    for (const p of chispas) if (p.t > 0) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy *= .94; }
    for (const p of textos) if (p.t > 0) { p.t -= dt * .9; p.y -= 34 * dt; }
    for (const p of rayos) if (p.t > 0) p.t -= dt;
    if (fase === 'fin') return;
    if (dash > 0) dash -= dt; if (dashCd > 0) dashCd -= dt;
    enjambre(dt);
    for (const p of presas) { if (p.viva) { p.nace = Math.min(1, p.nace + dt * 4); p.c = 0; if (p.golpe > 0) p.golpe -= dt; } else p.espera -= dt; }
    if (fase !== 'juego') return;
    t -= dt;
    if (tCombo > 0 && (tCombo -= dt) <= 0) combo = 0;
    if (frenesi > 0) { frenesi -= dt; medidor = Math.max(0, frenesi / 6); } else medidor = Math.max(0, medidor - dt * .012);
    peligros(dt);

    armarRejilla();
    for (let i = 0; i < N; i++) toca(X[i], Y[i], 1);
    toca(reina.x, reina.y, 3);
    if (S.pw.cometa) {
      if ((tEst -= dt) <= 0) { tEst = .05; iEst = (iEst + 1) % ESTELA; est[iEst * 2] = centro.x; est[iEst * 2 + 1] = centro.y; }
      const fuerza = 1 + N * .012;
      for (let i = 0; i < ESTELA; i++) toca(est[i * 2], est[i * 2 + 1], fuerza);
    }
    const boca = (1 + .3 * S.lv.boca) * (frenesi > 0 ? 2.5 : 1) * (dash > 0 ? 3 : 1);
    for (let k = 0; k < presas.length; k++) {
      const p = presas[k]; if (!p.viva) continue;
      const need = pide(p.niv);
      const puede = N >= need || (frenesi > 0 && p.niv < 3 && N * 2 >= need);
      if (puede) {
        if (p.c > 0) {
          p.p += dt * boca * p.c / (NIVEL[p.niv].w + need * (p.niv === 3 ? .3 : .1));
          p.golpe = .08;
          if (Math.random() < dt * 14) chispa(p.x + rnd(-p.r, p.r), p.y + rnd(-p.r, p.r), rnd(-60, 60), rnd(-60, 60), .35, 0);
        }
        if (p.p >= 1) sumar(p);
      } else if (p.c > 2 && p.niv && p.niv < 3 && (jefeHambre -= dt) <= 0) { jefeHambre = 1.5; texto(p.x, p.y - p.r - 6, `Te faltan ${need - N}`, '#ffc3c3', 19); }
    }
    let chicos = 0, m1 = 0, m2 = 0;
    for (const p of presas) if (p.viva) { if (p.niv === 0 && !p.oro) chicos++; else if (p.niv === 1) m1++; else if (p.niv === 2) m2++; }
    tRac -= dt; tMed -= dt; tGra -= dt;
    if (chicos < 24 && (tRac <= 0 || chicos < 5)) { tRac = 1.4 - S.jardin * .12; racimo(); }
    if (m1 < 6 && tMed <= 0) { tMed = 1.6 - S.jardin * .2; presa(1); }
    if (m2 < 3 && tGra <= 0) { tGra = 4; presa(2); }
    if (t <= 0) terminar();
  }

  // ---------- resultados y mejoras ----------
  let res = null, sel = 0, temporizadores = [], cuentaRaf = 0, lienzos = [];
  const coste = (k) => Math.round(MEJORAS[k].c * MEJORAS[k].m ** S.lv[k]);
  const luego = (f, ms) => temporizadores.push(setTimeout(f, ms));
  function cancelaUI() { temporizadores.forEach(clearTimeout); temporizadores = []; cancelAnimationFrame(cuentaRaf); lienzos = []; fin.textContent = ''; raiz.querySelectorAll('.enjambre-aviso,.enjambre-vuela').forEach((e) => e.remove()); }
  function aviso(txt) {
    raiz.querySelectorAll('.enjambre-aviso').forEach((e) => e.remove());
    const d = document.createElement('div'); d.className = 'enjambre-aviso'; d.setAttribute('role', 'status'); d.textContent = txt; raiz.append(d);
    luego(() => d.remove(), 2400);
  }
  function terminar() {
    if (fase === 'fin') return;
    fase = 'fin'; dedo.abajo = false; dedo.id = null;
    const ji = S.jardin, j = J(), need = pideJefe();
    const paga = Math.round(Math.max(90 * j.paga, luzRonda));
    luzRonda = paga; const antes = S.luz; S.luz += paga; S.ronda++;
    const record = paga > S.record && S.ronda > 1; S.record = Math.max(S.record, paga);
    let titulo = perdidas > pico * .5 ? 'Noche difícil' : paga > 250 * j.paga ? '¡Gran banquete!' : '¡Buena noche!';
    S.noches = jefeCaido ? 0 : S.noches + 1;
    if (jefeCaido) {
      if (ji === 4) { S.luna = true; titulo = '¡Devoraste la Luna!'; }
      else { S.jardin++; titulo = `¡Nuevo jardín: ${J().corto}!`; }
    } else if (pico >= need) titulo = `¡Ya puedes comerte ${j.jefe}!`;
    res = { ji, need, paga, antes, record, titulo, pico, combo: mejorCombo, perdidas, caido: jefeCaido };
    save(S);
    celebrar();
  }

  function ruta(c) {
    const w = c.clientWidth || 360, h = c.clientHeight || 96; c.width = w * 2; c.height = h * 2;
    const x = c.getContext('2d'); x.scale(2, 2);
    const px = (i) => 34 + i * (w - 78) / 4, py = (i) => h * .44 + (i % 2 ? -9 : 9) - (i === 4 ? 4 : 0);
    x.lineCap = 'round';
    for (let i = 0; i < 4; i++) { x.strokeStyle = i < S.jardin ? '#b8ff7a' : '#8d86c455'; x.lineWidth = 5; x.setLineDash(i < S.jardin ? [] : [2, 9]); x.beginPath(); x.moveTo(px(i), py(i)); x.quadraticCurveTo((px(i) + px(i + 1)) / 2, py(i) + (i % 2 ? -12 : 12), px(i + 1), py(i + 1)); x.stroke(); }
    x.setLineDash([]);
    JARDINES.forEach((j, i) => {
      const hecho = i < S.jardin || (i === 4 && S.luna), aqui = i === S.jardin && !hecho, r = i === 4 ? 24 : 18, a = px(i), b = py(i);
      circ(x, a, b, r + 3, hecho ? '#2f8a4c' : aqui ? '#5a3a1a' : '#25205a');
      x.globalAlpha = hecho || aqui || i === 4 ? 1 : .55;
      const s = icono(j, r * .72), z = s.width / 2; x.drawImage(s, a - z / 2, b - z / 2, z, z); x.globalAlpha = 1;
      if (aqui) {
        const f = res && !res.caido ? Math.min(1, res.pico / res.need) : 0;
        x.strokeStyle = '#ffffff33'; x.lineWidth = 4; x.beginPath(); x.arc(a, b, r + 5, 0, TAU); x.stroke();
        x.strokeStyle = '#ffd447'; x.beginPath(); x.arc(a, b, r + 5, -TAU / 4, -TAU / 4 + TAU * Math.max(.04, f)); x.stroke();
      }
      if (hecho) { circ(x, a + r - 2, b - r + 3, 8, '#b8ff7a'); x.strokeStyle = '#103a18'; x.lineWidth = 3; x.beginPath(); x.moveTo(a + r - 6, b - r + 3); x.lineTo(a + r - 3, b - r + 6); x.lineTo(a + r + 2, b - r); x.stroke(); }
      x.font = `600 15px ${F}`; x.textAlign = 'center'; x.fillStyle = aqui ? '#ffe27a' : '#e6dcff';
      if (w >= 340 || aqui || i === 4) x.fillText(j.corto, clamp(a, 34, w - 24), h - 4);
    });
  }

  function celebrar() {
    cancelaUI(); fin.hidden = false; fin.classList.remove('enjambre-quieta'); fin.scrollTop = 0; fin.dataset.p = 'res';
    const j = JARDINES[res.ji];
    const sig2 = res.caido ? (res.ji === 4 ? 'La noche es tuya. Sigue creciendo.' : `Ahora: junta ${pideJefe()} y devora ${J().jefe}`) : `${j.nom}: llegaste a ${fmt(Math.min(res.pico, res.need))} de ${res.need} luciérnagas`;
    fin.innerHTML = `<div class="enjambre-cinta">${res.titulo}</div>
      <div class="enjambre-premio"><canvas data-fiesta></canvas><div class="enjambre-cifra">${GOTA}<span data-n>+0</span></div><div class="enjambre-leyenda">gotas de luz ganadas</div></div>
      ${res.record ? '<div class="enjambre-sello">¡Récord!</div>' : ''}
      <div class="enjambre-datos"><div><b>${fmt(res.pico)}</b>luciérnagas</div><div><b>×${(1 + Math.min(res.combo, 40) * .05).toFixed(1)}</b>mejor racha</div><div><b>${res.perdidas}</b>perdidas</div></div>
      <div class="enjambre-ruta"><p>Camino a la Luna</p><canvas data-ruta></canvas><p>${sig2}</p></div>
      <button class="enjambre-principal" data-id="mejorar">Mejorar mi enjambre<small>tienes ${fmt(S.luz)} gotas</small></button>`;
    ruta(fin.querySelector('[data-ruta]'));
    lienzos = [{ c: fin.querySelector('[data-fiesta]'), id: 'fiesta' }];
    preparaLienzos();
    const n = fin.querySelector('[data-n]'), t0 = performance.now(), D = 900; let ult = 0;
    const cuenta = (ms) => {
      const u = fin.dataset.ya ? 1 : Math.min(1, (ms - t0) / D);
      n.textContent = `+${fmt(res.paga * (1 - (1 - u) ** 3))}`;
      if (ms - ult > 70 && u < 1) { ult = ms; son.cuenta(u); }
      if (u < 1) cuentaRaf = requestAnimationFrame(cuenta); else son.compra();
    };
    delete fin.dataset.ya; cuentaRaf = requestAnimationFrame(cuenta);
  }
  function volar(desde, hasta, cuantas) {
    if (quieto) return;
    const o = raiz.getBoundingClientRect(), a = desde.getBoundingClientRect(), b = hasta.getBoundingClientRect();
    for (let i = 0; i < cuantas; i++) {
      const d = document.createElement('div'); d.className = 'enjambre-vuela'; d.innerHTML = GOTA; raiz.append(d);
      const x0 = a.x - o.x + a.width / 2 - 13 + rnd(-40, 40), y0 = a.y - o.y + rnd(-20, 20), x1 = b.x - o.x + 14, y1 = b.y - o.y + b.height / 2 - 14;
      const an = d.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.2)` }, { transform: `translate(${(x0 + x1) / 2 + rnd(-70, 70)}px,${(y0 + y1) / 2}px)` }, { transform: `translate(${x1}px,${y1}px) scale(.7)` }], { duration: 420, delay: i * 45, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
      an.onfinish = () => d.remove();
    }
  }

  const precio = (c) => S.luz >= c ? `<i class="enjambre-precio">${GOTA}${fmt(c)} · Comprar</i>` : `<i class="enjambre-precio"><s style="width:${S.luz / c * 100}%"></s>Faltan ${fmt(c - S.luz)} de ${fmt(c)}</i>`;
  const estado = (c) => S.luz >= c ? 'ok' : 'falta';
  function tienda(compraId, desde) {
    cancelaUI(); fin.hidden = false; fin.dataset.p = 'tienda'; fin.classList.toggle('enjambre-quieta', !!compraId);
    const cartas = Object.entries(MEJORAS).map(([k, m]) => {
      const l = S.lv[k], max = l >= m.max, c = coste(k);
      return `<button class="enjambre-carta ${max ? 'max' : estado(c)}" data-id="${k}"><canvas data-art="${k}"></canvas><strong>${m.n}</strong><span class="enjambre-efecto">${max ? `<b>${m.antes(l)}</b>` : `${m.antes(l)} → <b>${m.desp(l)}</b>`}<br><small>${m.que}</small></span><span class="enjambre-marcas">${Array.from({ length: m.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${max ? '<i class="enjambre-precio">Completa</i>' : precio(c)}</button>`;
    }).join('');
    const i = PODERES.findIndex((p) => !S.pw[p.id]);
    const p = PODERES[sel], tengo = !!S.pw[p.id], cerrado = !tengo && i >= 0 && sel > i;
    const medallas = PODERES.map((q, k) => `<button class="enjambre-medalla ${S.pw[q.id] ? 'tengo' : i >= 0 && k > i ? 'cerrada' : ''} ${k === sel ? 'sel' : ''}" data-med="${k}" aria-label="${q.n}"><canvas data-art="${q.id}"></canvas>${!S.pw[q.id] && i >= 0 && k > i ? CANDADO : ''}</button>`).join('');
    const boton = tengo ? '<i class="enjambre-precio">Activo</i>' : cerrado ? `<i class="enjambre-precio">${CANDADO}<span>Antes:</span><span>${PODERES[sel - 1].n}</span></i>` : S.luz >= p.c ? `<i class="enjambre-precio"><span>${GOTA}${fmt(p.c)}</span><span>Comprar</span></i>` : `<i class="enjambre-precio"><s style="width:${S.luz / p.c * 100}%"></s><span>Faltan</span><span>${GOTA}${fmt(p.c - S.luz)}</span></i>`;
    fin.innerHTML = `<div class="enjambre-cab"><div class="enjambre-monedero">${GOTA}<span data-saldo>${fmt(S.luz)}</span></div></div>
      <div class="enjambre-rejilla">${cartas}</div>
      <div class="enjambre-rotulo">Poderes</div>
      <div class="enjambre-enred">${medallas}</div>
      <button class="enjambre-poder ${tengo ? 'max' : cerrado ? 'falta' : estado(p.c)}" data-id="${p.id}"><canvas data-art="${p.id}"></canvas><div><strong>${p.n}</strong><span>${p.d}</span></div>${boton}</button>
      <button class="enjambre-principal" data-id="otra">Otra noche<small>${S.jardin === 4 && S.luna ? 'a seguir creciendo' : `a por ${J().jefe} (${pideJefe()} luciérnagas)`}</small></button>`;
    lienzos = [...fin.querySelectorAll('[data-art]')].map((c) => ({ c, id: c.dataset.art }));
    preparaLienzos();
    if (compraId) {
      const el = fin.querySelector(`[data-id="${compraId}"]`);
      el?.classList.add('enjambre-comprada');
      if (desde) volar(fin.querySelector('.enjambre-monedero'), el, 6);
    }
  }
  function preparaLienzos() {
    for (const l of lienzos) {
      const f = l.id === 'fiesta', w = f ? 128 : 100, h = f ? 104 : 100;
      l.c.width = w * 1.5; l.c.height = h * 1.5; l.x = l.c.getContext('2d'); l.x.scale(1.5, 1.5);
    }
    animaLienzos(performance.now() / 1000);
  }
  function animaLienzos(tt) {
    for (const l of lienzos) {
      if (l.id !== 'fiesta') { dibuMejora(l.x, l.id, tt, luzGlow); continue; }
      const x = l.x; x.clearRect(0, 0, 128, 104);
      x.globalCompositeOperation = 'lighter'; x.drawImage(auraGlow, 14, 6, 100, 100);
      for (let i = 0; i < 12; i++) { const a = tt * 1.8 + i * TAU / 12, r = 42 + Math.sin(tt * 3 + i) * 8; mosca(x, 64 + Math.cos(a) * r * 1.2, 56 + Math.sin(a) * r * .8, 9, luzGlow); }
      x.globalCompositeOperation = 'source-over';
      brasa(x, 64, 56 - Math.abs(Math.sin(tt * 4.5)) * 12, 24, tt, Math.sin(tt * 2), 0, res.perdidas > res.pico * .5 ? 'dolor' : 'feliz');
    }
  }
  let abierto = 0, anterior = null;
  fin.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (performance.now() - abierto < 450) return; // evita toques que venían de jugar
    if (!b) { if (fin.dataset.p === 'res') fin.dataset.ya = '1'; return; }
    son.activar();
    if (b.dataset.med !== undefined) { sel = +b.dataset.med; tienda('-'); return; }
    const id = b.dataset.id;
    if (id === 'otra') { nueva(); return; }
    if (id === 'mejorar') { const i = PODERES.findIndex((p) => !S.pw[p.id]); sel = i < 0 ? 0 : i; tienda(); return; }
    const k = PODERES.findIndex((p) => p.id === id), pod = PODERES[k];
    if (pod && S.pw[id]) return aviso(`${pod.n} ya está activo en tu enjambre`);
    if (pod && k > 0 && !S.pw[PODERES[k - 1].id]) { son.no(); return aviso(`Primero compra ${PODERES[k - 1].n}`); }
    if (!pod && S.lv[id] >= MEJORAS[id].max) return aviso('Ya está al máximo');
    const c = pod ? pod.c : coste(id);
    if (S.luz < c) { son.no(); return aviso(`Te faltan ${fmt(c - S.luz)} gotas de luz. Juega otra noche.`); }
    S.luz -= c; if (pod) S.pw[id] = 1; else S.lv[id]++;
    save(S); son.compra(); navigator.vibrate?.(25);
    const sc = fin.scrollTop;
    tienda(id, true); fin.scrollTop = sc;
  }, sig);

  // ---------- dibujo ----------
  function cifra(s, x, y, z, col, al = 'center') {
    g.font = `700 ${z}px ${F}`; g.textAlign = al; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = z * .22 + 1; g.strokeStyle = '#0a0a20dd'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function gota(x, y, r) {
    g.fillStyle = '#ffc933'; g.strokeStyle = '#7a4200'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y - r * 1.5); g.bezierCurveTo(x + r * .4, y - r * .8, x + r, y - r * .4, x + r, y + r * .2); g.arc(x, y + r * .2, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * .4, x - r * .4, y - r * .8, x, y - r * 1.5); g.fill(); g.stroke();
    elip(g, x - r * .4, y + r * .2, r * .2, r * .4, '#fff6c4');
  }
  const TINTES = ['#ffc23a', '#d9f25a', '#fff0a8'], TINTES_ORO = ['#ff9a2e', '#ffd447', '#fff4c0'];
  function luciernagas() {
    g.globalCompositeOperation = 'lighter';
    const oro = frenesi > 0 || dash > 0, sp = oro ? oroGlow : luzGlow;
    if (N) {
      const a = Math.min(W * .42, 40 + Math.sqrt(N) * 4) * (oro ? 1.3 : 1);
      g.globalAlpha = .22 + Math.min(.1, N / 8000); if (!ahorro) g.drawImage(auraGlow, centro.x - a, centro.y - a, a * 2, a * 2);
    }
    const salto = Math.max(1, Math.ceil(N / (ahorro ? 60 : 150)));
    const z = (19 + S.lv.boca * 1.1) * U * (N < 80 ? 1.45 : N > 600 ? .9 : 1);
    g.globalAlpha = N > 500 ? .42 : .9;
    for (let i = 0; i < N; i += salto) { const f = z * (.8 + .3 * Math.sin(AN[i] * 3)); g.drawImage(sp, X[i] - f / 2, Y[i] - f / 2, f, f); }
    g.globalCompositeOperation = 'source-over';
    // cuerpos en tres tonos: redondos si son pocas; cuadraditos (mucho más baratos) si son muchísimas
    const grueso = (N < 80 ? 5 : N < 400 ? 4.6 : N < 1500 ? 4 : 3.2) * U, tintes = oro ? TINTES_ORO : TINTES, redondo = N < (ahorro ? 400 : 1000);
    for (let c = 0; c < 3; c++) {
      g.fillStyle = tintes[c];
      const d = c === 2 ? grueso * .75 : grueso, m = d / 2;
      if (redondo) {
        g.beginPath();
        for (let i = c; i < N; i += 3) { g.moveTo(X[i] + m, Y[i]); g.arc(X[i], Y[i], m, 0, TAU); }
        g.fill();
      } else for (let i = c; i < N; i += 3) g.fillRect(X[i] - m, Y[i] - m, d, d);
    }
  }

  function dibujar() {
    const q = quieto ? 0 : sacude;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(bg, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, (Math.random() - .5) * q * dpr, (Math.random() - .5) * q * dpr);
    if (S.pw.cometa && fase === 'juego') {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < ESTELA; i++) { const k = (iEst - i + ESTELA) % ESTELA, z = 46 * (1 - i / ESTELA) * U; g.globalAlpha = .5; g.drawImage(oroGlow, est[k * 2] - z / 2, est[k * 2 + 1] - z / 2, z, z); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    for (const p of presas) {
      if (!p.viva) continue;
      const need = pide(p.niv), puede = N >= need || (frenesi > 0 && p.niv < 3 && N * 2 >= need);
      const sp = p.oro ? sprOro : spr[p.niv];
      const lat = 1 + Math.sin(reloj * 3 + p.ph) * (p.niv ? .03 : .08);
      const z = sp.width / dpr * p.nace * lat * (1 - p.p * .25);
      const tx = p.golpe > 0 ? rnd(-2, 2) : 0;
      g.globalAlpha = puede ? 1 : p.niv === 3 ? .95 : .55;
      g.drawImage(sp, p.x - z / 2 + tx, p.y - z / 2 + (p.niv ? Math.sin(reloj * 1.6 + p.ph) * 2 : 0), z, z);
      g.globalAlpha = 1;
      if (p.p > 0 && p.niv) { g.strokeStyle = '#fff6b0'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(p.x, p.y, p.r + 5, -TAU / 4, -TAU / 4 + TAU * Math.min(1, p.p)); g.stroke(); }
      if (p.niv && p.niv < 3 && !puede) {
        const ly = p.y + p.r + 6;
        const an = need > 999 ? 64 : 50;
        caja(g, p.x - an / 2, ly - 11, an, 22, 11, '#1c0c28e6');
        candado(p.x - an / 2 + 12, ly, '#ffc9d2'); cifra(String(need), p.x + 8, ly + 1, 15, '#ffc9d2');
      }
    }
    const b = jefe();
    if (b && !(tCartel > 0)) {
      const need = pideJefe(), ly = b.y + b.r + 12;
      if (N < need) { caja(g, b.x - 72, ly - 13, 144, 27, 13, '#1c0c28ee'); candado(b.x - 56, ly, '#ffd9a0'); cifra(`faltan ${need - N}`, b.x + 10, ly + 1, 19, '#ffd9a0'); }
      else if (b.p === 0) { const s = 1 + Math.sin(reloj * 9) * .08; caja(g, b.x - 58 * s, ly - 15 * s, 116 * s, 31 * s, 16, '#b8ff7a'); g.font = `700 ${19 * s}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0e2a12'; g.fillText('¡Cómela!', b.x, ly + 1); }
    }
    if (farol.on) {
      const c = farol.t % 3.6, x = farol.x, y = farol.y, R = 74 * U;
      const av = c > 2.3 && c < 3.25, zap = c >= 3.25 && c < 3.45;
      g.strokeStyle = av ? '#9fe8ff' : '#8fe4ff55'; g.lineWidth = av ? 3 : 1.5; g.setLineDash([5, 7]); g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.setLineDash([]);
      if (av) circ(g, x, y, R * (c - 2.3) / .95, '#5fc8ff38');
      g.globalCompositeOperation = 'lighter'; const a = zap ? R * 1.5 : av ? 34 + Math.sin(c * 40) * 8 : 24; g.drawImage(azulGlow, x - a, y - a, a * 2, a * 2); g.globalCompositeOperation = 'source-over';
      caja(g, x - 3, y + 8, 6, 22, 2, '#10182c'); caja(g, x - 13, y - 19, 26, 8, 4, '#10182c'); caja(g, x - 10, y + 7, 20, 6, 3, '#10182c');
      g.strokeStyle = '#10182c'; g.lineWidth = 3; g.strokeRect(x - 9, y - 11, 18, 19);
      if (av) cifra('¡Zas!', x, y - 34, 19, '#bfefff');
      if (zap) { g.strokeStyle = '#e8fbff'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + reloj; g.moveTo(x, y); g.lineTo(x + Math.cos(an + .2) * R * .5, y + Math.sin(an + .2) * R * .5); g.lineTo(x + Math.cos(an) * R, y + Math.sin(an) * R); } g.stroke(); }
    }
    if (murci.fase === 1) {
      g.strokeStyle = '#ff5a6a'; g.lineCap = 'round'; g.lineWidth = 34 * U; g.globalAlpha = .2 + .12 * Math.sin(reloj * 25); g.beginPath(); g.moveTo(murci.x, murci.y); g.lineTo(murci.x + murci.vx * 900, murci.y + murci.vy * 900); g.stroke();
      g.globalAlpha = .9; g.lineWidth = 3; g.setLineDash([10, 12]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      const x = clamp(murci.x, 24, W - 24), y = clamp(murci.y, ARRIBA(), ABAJO()); circ(g, x, y, 19, '#ff5a6a'); cifra('!', x, y + 1, 26, '#fff');
    }
    luciernagas();
    if (N) brasa(g, reina.x, reina.y - 2, 13 * U * (frenesi > 0 ? 1.25 : 1), reloj, reina.mx, reina.my, reina.animo);
    if (murci.fase === 2) {
      const x = murci.x, y = murci.y, al = Math.sin(murci.t * 26) * 14;
      g.drawImage(rojoGlow, x - 45, y - 45, 90, 90);
      g.fillStyle = '#1c0f26'; g.strokeStyle = '#ff7a96'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y - 8);
      g.quadraticCurveTo(x + 22, y - 26 - al, x + 48, y - 6 - al); g.quadraticCurveTo(x + 32, y - 2, x + 28, y + 10 - al * .4); g.quadraticCurveTo(x + 18, y, x + 8, y + 12);
      g.lineTo(x - 8, y + 12); g.quadraticCurveTo(x - 18, y, x - 28, y + 10 - al * .4); g.quadraticCurveTo(x - 32, y - 2, x - 48, y - 6 - al); g.quadraticCurveTo(x - 22, y - 26 - al, x, y - 8);
      g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 9, y - 4); g.lineTo(x - 8, y - 18); g.lineTo(x - 2, y - 9); g.lineTo(x + 2, y - 9); g.lineTo(x + 8, y - 18); g.lineTo(x + 9, y - 4); g.fill();
      circ(g, x - 4, y - 2, 2.6, '#ffdf5a'); circ(g, x + 4, y - 2, 2.6, '#ffdf5a');
    }
    g.globalCompositeOperation = 'lighter';
    for (const p of chispas) if (p.t > 0) { const z = 16 * p.t / p.d + 3; g.drawImage(p.c === 2 ? azulGlow : p.c === 1 ? luzGlow : oroGlow, p.x - z / 2, p.y - z / 2, z, z); }
    g.strokeStyle = '#fff3a099'; g.lineWidth = 1.8;
    for (const r of rayos) if (r.t > 0) { g.beginPath(); g.moveTo(r.x, r.y); g.lineTo((r.x + r.a) / 2 + rnd(-10, 10), (r.y + r.b) / 2 + rnd(-10, 10)); g.lineTo(r.a, r.b); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    for (const p of textos) if (p.t > 0) { g.globalAlpha = Math.min(1, p.t * 2); cifra(p.s, p.x, p.y, p.z + (p.t > .85 ? (p.t - .85) * 50 : 0), p.c); }
    g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    hud();
  }
  function candado(x, y, col) {
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 2, 3.500, Math.PI, TAU); g.stroke(); caja(g, x - 5.500, y - 2, 11, 9, 3, col);
  }
  function farolito(b, lleno, activo, nombre, sub) {
    const { x, y, r } = b;
    circ(g, x, y + 4, r, '#04121099');
    const q = g.createRadialGradient(x - 10, y - 12, 4, x, y, r); q.addColorStop(0, activo ? '#fff0a0' : '#3c6b58'); q.addColorStop(1, activo ? '#f59a1c' : '#0f302c');
    circ(g, x, y, r, q);
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = '#ffffff2a'; g.beginPath(); g.arc(x, y, r - 3, 0, TAU); g.stroke();
    if (lleno > .01) { g.strokeStyle = '#ffd447'; g.lineWidth = lleno >= 1 ? 6 : 5; g.beginPath(); g.arc(x, y, r - 3, -TAU / 4, -TAU / 4 + TAU * Math.min(1, lleno)); g.stroke(); }
    cifra(nombre, x, y + r + 14, 15, '#fff0c8');
    if (sub) cifra(sub, x, y + 15, 15, '#fff');
  }
  function hud() {
    const top = safeT;
    if (frenesi > 0) { g.strokeStyle = '#ffb52e'; g.globalAlpha = quieto ? .5 : .55 + .3 * Math.sin(reloj * 14); g.lineWidth = 8; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 24); g.stroke(); g.globalAlpha = 1; }
    // 1. tiempo
    const x0 = 64, w = W - 128, frac = clamp(t / RONDA, 0, 1);
    caja(g, x0, top + 18, w, 28, 14, '#04141299');
    if (frac > 0) caja(g, x0 + 3, top + 21, Math.max(22, (w - 6) * frac), 22, 11, t < 8 && fase === 'juego' ? '#ff7a6a' : '#3f8f6a');
    cifra(`${Math.ceil(Math.max(0, t))} s`, W / 2, top + 33, 19, '#fff8e6');
    // 2. gotas de luz
    caja(g, 8, top + 64, 104, 56, 18, '#0a2a26ee');
    gota(28, top + 93, 9); cifra(fmt(luzRonda), 44, top + 93, 26, '#ffe27a', 'left');
    if (combo > 2) cifra(`racha ×${(1 + Math.min(combo, 40) * .05).toFixed(1)}`, 14, top + 137, 15 + Math.min(8, combo / 4), '#ffc0e8', 'left');
    // 3. meta
    const need = pideJefe(), gx = 120, gw = W - 128, listoJ = N >= need && !jefeCaido;
    caja(g, gx, top + 64, gw, 56, 18, listoJ ? '#285a1eee' : '#2a1442ee');
    const s = iconoJefe.width / 2; g.drawImage(iconoJefe, gx + 27 - s / 2, top + 92 - s / 2, s, s);
    const tx = gx + 54, bw = gw - 64;
    cifra(jefeCaido ? '¡Devorada!' : `${fmt(Math.min(N, 99999))} / ${need}`, tx, top + 81, 22, listoJ ? '#d8ffb0' : '#fff8e6', 'left');
    caja(g, tx, top + 98, bw, 12, 6, '#00000088');
    const f = jefeCaido ? 1 : Math.min(1, N / need);
    if (f > 0) caja(g, tx, top + 98, Math.max(12, bw * f), 12, 6, listoJ || jefeCaido ? '#b8ff7a' : '#ffc933');
    if (fase === 'juego' && t < 6) cifra(String(Math.ceil(t)), W / 2, top + 160, 44, '#ff9a8a');
    // botones fijos
    farolito(bFren, medidor, frenesi > 0, 'Frenesí', frenesi > 0 ? '' : '');
    brasa(g, bFren.x, bFren.y + 2, 13, frenesi > 0 ? reloj * 2 : 0, 0, 0, frenesi > 0 ? 'feliz' : 'normal');
    const tiene = S.pw.embestida;
    farolito(bDash, tiene ? 1 - Math.max(0, dashCd) / 3 : S.luz / PODERES[1].c, false, 'Embestida', '');
        if (tiene) { g.save(); g.translate(bDash.x - 30, bDash.y - 30); g.scale(.6, .6); dibuMejora(g, 'embestida', reloj, luzGlow, false); g.restore(); }
    else { g.strokeStyle = '#e9dcff'; g.lineWidth = 3; g.beginPath(); g.arc(bDash.x, bDash.y - 11, 7, Math.PI, TAU); g.lineTo(bDash.x + 7, bDash.y - 6); g.moveTo(bDash.x - 7, bDash.y - 6); g.lineTo(bDash.x - 7, bDash.y - 11); g.stroke(); caja(g, bDash.x - 11, bDash.y - 7, 22, 16, 5, '#e9dcff'); gota(bDash.x - 14, bDash.y + 18, 4); cifra(String(PODERES[1].c), bDash.x + 6, bDash.y + 19, 15, '#ffe27a'); }
    if (tCartel > 0) { const u = Math.min(1, (3 - tCartel) * 8 + .5); cifra(cartel, W / 2, H * .43, (cartel.length > 16 ? 26 : 44) * Math.min(1, u), '#ffe066'); }
    if (tAviso > 0) {
      const palabras = avisoCanvas.split(' '); g.font = `600 17px ${F}`;
      const lineas = ['']; for (const p of palabras) { const k = lineas.length - 1; if (g.measureText(lineas[k] + p).width > 240) lineas.push(p + ' '); else lineas[k] += p + ' '; }
      const h = lineas.length * 22 + 16, y = H - 130 - h;
      caja(g, W / 2 - 134, y, 268, h, 18, '#fff1c8');
      g.fillStyle = '#2b0f33'; g.textAlign = 'center'; g.textBaseline = 'middle';
      lineas.forEach((l, i) => g.fillText(l.trim(), W / 2, y + 19 + i * 22));
    }
    if (fase === 'listo') {
      // cartel de la misión: qué hacer y qué se gana
      const y = H - 196;
      caja(g, 24, y, W - 48, 62, 24, '#160a2bee');
      cifra('Arrastra: come y multiplícate', W / 2, y + 20, W < 350 ? 17 : 19, '#fff8e6');
      cifra(S.luna ? 'La noche es tuya' : `Meta: ${need} y devora ${J().jefe}`, W / 2, y + 44, W < 350 ? 15 : 17, '#ffd98a');
      const u = (reloj % 2.2) / 2.2, hx = W / 2 + Math.sin(u * TAU) * W * .2, hy = y - 62 - Math.sin(u * TAU * 2) * 14;
      circ(g, hx, hy, 22, '#ffffff33'); mano(hx, hy);
    }
  }
  function mano(x, y) {
    g.fillStyle = '#fff1dc'; g.strokeStyle = '#4a2350'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - 6, y + 2); g.arc(x, y + 2, 6, Math.PI, TAU); g.lineTo(x + 6, y + 17); g.lineTo(x + 20, y + 21); g.quadraticCurveTo(x + 22, y + 40, x + 12, y + 46); g.lineTo(x - 4, y + 46); g.quadraticCurveTo(x - 16, y + 34, x - 16, y + 25); g.quadraticCurveTo(x - 12, y + 20, x - 6, y + 27); g.closePath(); g.fill(); g.stroke();
  }

  // ---------- bucle ----------
  let raf = 0, antes = 0, acum = 0, manual = false, estabaFin = false;
  function cuadro(ms) {
    raf = requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
    if (!manual) paso(dt);
    // celular lento: si no llega a ~40 fps durante un rato, baja nitidez y brillos
    if (!ahorro && !manual && fase === 'juego' && dt > 0) { ema += (dt - ema) * .05; lentos = ema > .025 ? lentos + 1 : 0; if (lentos > 45) { ahorro = true; medir(); } }
    if (fase === 'fin') {
      if (!estabaFin) { abierto = performance.now(); estabaFin = true; }
      if ((acum += dt) < .05) return; // bajo los paneles solo se animan las ilustraciones
      acum = 0; animaLienzos(ms / 1000);
      return;
    }
    estabaFin = false;
    dibujar();
  }
  const visible = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { antes = performance.now(); raf = requestAnimationFrame(cuadro); }
    else { dedo.abajo = false; dedo.id = null; }
  };
  document.addEventListener('visibilitychange', visible, sig);
  let listo = false;
  const ro = new ResizeObserver(() => { const r = raiz.getBoundingClientRect(); if (listo && r.width && (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1)) { medir(); dibujar(); } });
  medir(); nueva(); listo = true; ro.observe(raiz); visible();

  window.__proto = {
    estado: () => ({
      fase, t, n: N, pico, inicial, luz: S.luz, luzRonda, ronda: S.ronda, jardin: S.jardin, luna: S.luna, niveles: { ...S.lv }, poderes: Object.keys(S.pw),
      frenesi, combo, perdidas, comidos, ancho: W, alto: H, centro: { ...centro }, dashCd,
      presas: presas.filter((p) => p.viva).map((p) => ({ x: p.x, y: p.y, niv: p.niv, oro: p.oro, pide: J().comida[p.niv][1] })),
      farol: farol.on ? { x: farol.x, y: farol.y, ciclo: farol.t % 3.6 } : null,
      murci: murci.fase ? { ...murci } : null,
    }),
    saltarRonda: () => { if (fase !== 'fin') { fase = 'juego'; terminar(); } },
    darMonedas: (n) => { S.luz += n; save(S); if (fase === 'fin' && fin.dataset.p === 'tienda') tienda(); },
    // solo pruebas: avanzar la simulación sin esperar al reloj
    _paso: (dt, veces = 1) => { manual = true; for (let i = 0; i < veces; i++) paso(dt); },
    _dibujar: () => dibujar(),
    _auto: () => { manual = false; },
    _plaga: (n) => { while (N < Math.min(n, MAX)) nace(centro.x, centro.y, 200); pico = Math.max(pico, N); },
  };

  return function cerrar() {
    cancelAnimationFrame(raf); raf = 0; cancelaUI(); ab.abort(); ro.disconnect(); son.cerrar(); navigator.vibrate?.(0);
    presas.length = 0; raiz.remove(); delete window.__proto;
  };
}

function portada(c) {
  const r = c.getBoundingClientRect(), w = Math.round(r.width || 390), h = Math.round(r.height || 220);
  c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'), glow = brillo('#ffc23a', '#fffbe0');
  g.scale(2, 2);
  g.drawImage(fondo(w * 2, h * 2, JARDINES[0], 0), 0, 0, w, h);
  g.save(); g.translate(w * .8, h * .3); g.scale(.7, .7); arte(g, 'luna', '#fff3c4'); g.restore();
  g.globalCompositeOperation = 'lighter';
  let s = 3; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++) {
    const u = i / 170, x = w * (.34 + .34 * u) + (az() - .5) * 80 * (1 - u), y = h * (.62 - .3 * u) + Math.sin(u * 7) * 20 + (az() - .5) * 60 * (1 - u), z = 7 + az() * 14;
    g.drawImage(glow, x - z / 2, y - z / 2, z, z);
  }
  g.globalCompositeOperation = 'source-over';
  brasa(g, w * .67, h * .33, 17, .02, 1, -.4, 'feliz');
}

export default { nombre: 'Enjambre', frase: 'Guía tus luciérnagas. Devora la Luna.', fondo: '#10233a', portada, mount };
