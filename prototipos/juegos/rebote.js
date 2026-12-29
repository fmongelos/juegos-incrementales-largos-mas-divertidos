// Cometa Travieso: un cometa suelto en un taller de cristal. Arrastra, suelta, rompe todo.
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const TINTA = '#2a1840';
const FUENTE = '"Lilita One","Arial Rounded MT Bold",system-ui,sans-serif';
const DURACION = 45;

const SALAS = [
  { nom: 'El Taller', jefe: 'Don Botellón', obj: 'a Don Botellón', hp: 260, mult: 1, pared: '#ffe9bd', cielo: '#9fe0ff', madera: '#e8a05a', col: ['#00b8a9', '#ff4f8b', '#5bbf21'], jc: '#14b8c8' },
  { nom: 'La Nevera', jefe: 'Abuela Escarcha', obj: 'a Abuela Escarcha', hp: 900, mult: 1.5, pared: '#d9f4ee', cielo: '#c4ecff', madera: '#7fc4cf', col: ['#1f8fff', '#7a5cff', '#00a896'], jc: '#3d9bff' },
  { nom: 'La Fragua', jefe: 'Don Fuelle', obj: 'a Don Fuelle', hp: 2600, mult: 2.2, pared: '#ffdcc2', cielo: '#ffd36b', madera: '#c96a45', col: ['#ff8a00', '#e8304f', '#d6a000'], jc: '#ff7a1a' },
  { nom: 'La Mina', jefe: 'Gólem Cuarzo', obj: 'al Gólem Cuarzo', hp: 7000, mult: 3.2, pared: '#ffe0ea', cielo: '#ffc2d6', madera: '#b0718f', col: ['#c73ad9', '#4a5cff', '#e8366a'], jc: '#c94fd0' },
  { nom: 'La Cúpula', jefe: 'Gran Corazón', obj: 'el Gran Corazón', hp: 15000, mult: 4.5, pared: '#e2f6ff', cielo: '#6fcbff', madera: '#f2c14e', col: ['#00b36b', '#ff5aa5', '#2a9dff'], jc: '#ff3f6c' },
];

// k: 0 gema, 1 frasco, 2 geoda, 3 pólvora, 4 rayo, 5 prisma
const TIPOS = [
  { r: 18, hp: 1, val: 2 }, { r: 21, hp: 2, val: 4 }, { r: 29, hp: 4, val: 9 },
  { r: 20, hp: 1, val: 4 }, { r: 20, hp: 1, val: 4 }, { r: 20, hp: 1, val: 5 },
];

// orden fijo en la tienda: siempre en el mismo sitio
const coma = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const MEJORAS = [
  { id: 'fuerza', n: 'Golpe', c: '#ff5c8a', p: [60, 140, 300, 600, 1100, 1900, 3200, 5000], ef: (l) => `Daño ${1 + l}`, ex: 'Cada golpe quita más: rompe cristales y jefes antes.' },
  { id: 'gemelo', n: 'Gemelos', c: '#ff9f1c', p: [150, 900, 3000, 7000], ef: (l) => `Cometas ${1 + l}`, ex: 'Más cometas salen disparados en cada tiro.' },
  { id: 'valor', n: 'Oro', c: '#ffcf1f', p: [80, 160, 300, 550, 950, 1600, 2600, 4200], ef: (l) => `Paga ×${coma(1 + .2 * l)}`, ex: 'Todo lo que rompes da más monedas.' },
  { id: 'bomba', n: 'Explosión', c: '#ff4757', p: [300, 1200, 3000, 6000], ef: (l) => (l ? `Bum cada ${7 - l}` : 'Sin bum'), ex: 'Tu cometa explota cada pocos golpes. El bum crece con el nivel.', cond: { rotos: 250 } },
  { id: 'recarga', n: 'Recarga', c: '#2ec4b6', p: [100, 350, 900, 2200], ef: (l) => `Anillo ${coma(1.15 / (1 + .22 * l))} s`, ex: 'El anillo se llena antes: más tiros súper.' },
  { id: 'rayo', n: 'Rayos', c: '#ffd60a', p: [900, 2500, 5500], ef: (l) => (l ? `Saltan a ${1 + l}` : 'Sin rayos'), ex: 'Al golpear, un rayo salta a los cristales cercanos.', cond: { sala: 1 } },
  { id: 'chispas', n: 'Astillas', c: '#4cc9f0', p: [1600, 4000, 8000], ef: (l) => (l ? `Lanza ${1 + l}` : 'Sin astillas'), ex: 'Lo que rompes dispara astillas que rompen más.', cond: { rotos: 1500 } },
  { id: 'gigante', n: 'Gigante', c: '#9b5de5', p: [2500, 5500, 10000], ef: (l) => (l ? `Dura ${coma(3 + l * 1.3)} s` : 'Sin gigante'), ex: 'Con combo de 14 tu cometa se vuelve enorme y arrasa.', cond: { sala: 2 } },
];

const CSS = `
.rebote-raiz{position:absolute;inset:0;overflow:hidden;background:#ffe9bd;font-family:${FUENTE};color:${TINTA};font-weight:400}
.rebote-raiz *{box-sizing:border-box}
.rebote-raiz canvas.rebote-lienzo{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.rebote-mudo{position:absolute;right:calc(6px + env(safe-area-inset-right));top:calc(6px + env(safe-area-inset-top));width:48px;height:48px;border-radius:16px;background:#fff;border:3px solid ${TINTA};box-shadow:0 4px 0 ${TINTA};z-index:5;padding:8px;cursor:pointer}
.rebote-mudo canvas{width:100%;height:100%;display:block}
.rebote-mudo:active{transform:translateY(3px);box-shadow:0 1px 0 ${TINTA}}
.rebote-capa{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;gap:8px;padding:calc(62px + env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom));animation:rebote-entra .28s ease-out both}
.rebote-capa[hidden]{display:none}
.rebote-col{width:100%;max-width:480px;margin:0 auto}
@keyframes rebote-entra{from{opacity:0;transform:translateY(40px)}}
@keyframes rebote-pop{from{opacity:0;transform:scale(.6)}70%{opacity:1;transform:scale(1.05)}}
@keyframes rebote-late{50%{transform:scale(1.04)}}
.rebote-pieza{border:3px solid ${TINTA};border-radius:22px;background:#fff;box-shadow:0 5px 0 ${TINTA},inset 0 4px 0 #ffffffaa}
.rebote-grande{position:relative;flex:none;min-height:64px;border:4px solid ${TINTA};border-radius:24px;background:#35d46a;color:#fff;font:400 26px ${FUENTE};letter-spacing:.5px;text-shadow:-2px 0 ${TINTA},2px 0 ${TINTA},0 -2px ${TINTA},0 3px ${TINTA};box-shadow:0 6px 0 ${TINTA},inset 0 6px 0 #9bf0b4,inset 0 -6px 0 #1fa84d;cursor:pointer;transition:transform .08s}
.rebote-grande:active{transform:translateY(5px) scale(1.02,.94);box-shadow:0 1px 0 ${TINTA},inset 0 6px 0 #9bf0b4}
.rebote-cinta{align-self:center;padding:4px 24px 6px;background:#ff4f8b;color:#fff;font-size:26px;border:3px solid ${TINTA};border-radius:16px;box-shadow:0 5px 0 ${TINTA};text-shadow:0 3px 0 ${TINTA};animation:rebote-pop .35s .05s both;white-space:nowrap}
.rebote-premio{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.rebote-premio canvas{flex:1 1 0;min-height:0;max-height:250px;max-width:100%;aspect-ratio:1}
.rebote-cifra{flex:none;display:flex;align-items:center;gap:8px;font-size:clamp(56px,11vh,72px);line-height:1;color:#ffcf1f;-webkit-text-stroke:10px ${TINTA};paint-order:stroke fill;animation:rebote-pop .35s .12s both}
.rebote-cifra i,.rebote-moneda{width:40px;height:40px;border-radius:50%;background:#ffcf1f;border:4px solid ${TINTA};box-shadow:inset 0 0 0 5px #ffe878,inset 0 0 0 8px #e39b00;flex:none;display:inline-block}
.rebote-record{flex:none;font-size:19px;padding:4px 16px;border-radius:99px;border:3px solid ${TINTA};background:#fff;white-space:nowrap;animation:rebote-pop .35s .25s both}
.rebote-record.rebote-nuevo{background:#ffcf1f;animation:rebote-pop .35s .7s both,rebote-late .8s 1.1s infinite}
.rebote-mapa{flex:none;padding:8px 8px 8px;animation:rebote-entra .3s .2s both}
.rebote-mapa h3{margin:0;font:400 19px/1.2 ${FUENTE};text-align:center}
.rebote-mapa canvas{display:block;width:100%;height:84px;cursor:pointer}
.rebote-mapa p{margin:0;font-size:15px;line-height:1.2;text-align:center}
.rebote-capa>.rebote-grande{animation:rebote-pop .3s .3s both}
.rebote-cima{display:flex;justify-content:space-between;align-items:center;gap:8px;position:absolute;left:62px;right:62px;top:calc(8px + env(safe-area-inset-top));height:44px}
.rebote-cartera{margin:0 auto;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 6px;font-size:26px;border-radius:99px}
.rebote-cartera .rebote-moneda{width:30px;height:30px;border-width:3px;box-shadow:inset 0 0 0 4px #ffe878,inset 0 0 0 6px #e39b00}
.rebote-cartas{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:10px 8px;max-height:640px;margin-top:auto;margin-bottom:auto}
.rebote-carta{position:relative;min-width:0;min-height:0;border:3px solid ${TINTA};border-radius:18px;background:#fff;box-shadow:0 5px 0 ${TINTA};color:${TINTA};font:400 15px/1.1 ${FUENTE};display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;gap:2px;padding:4px 6px 6px;cursor:pointer;animation:rebote-pop .28s both;transition:transform .08s;overflow:hidden}
.rebote-carta:active{transform:translateY(4px) scale(1.03,.94);box-shadow:0 1px 0 ${TINTA}}
.rebote-carta .rebote-alto{display:flex;gap:4px;align-items:center;flex:1;min-height:0;text-align:left}
.rebote-carta canvas{width:44px;height:44px;flex:none}
.rebote-carta b{display:block;font-weight:400;font-size:19px;line-height:1.05;white-space:nowrap}
.rebote-carta .rebote-ef{display:block;font-size:15px;line-height:1.15}
.rebote-carta .rebote-ef u{display:block;text-decoration:none;color:#08773a;white-space:nowrap}
.rebote-marcas{display:flex;gap:3px;justify-content:center;height:7px;flex:none}
.rebote-marcas s{flex:1;max-width:14px;border-radius:4px;border:2px solid ${TINTA};background:#fff}
.rebote-marcas s.rebote-si{background:${TINTA}}
.rebote-precio{position:relative;flex:none;height:30px;border-radius:11px;border:3px solid ${TINTA};display:flex;align-items:center;justify-content:center;gap:5px;font-size:15px;overflow:hidden;white-space:nowrap}
.rebote-precio>span{position:relative;display:flex;align-items:center;gap:5px}
.rebote-precio .rebote-moneda{width:15px;height:15px;border-width:2px;box-shadow:inset 0 0 0 3px #ffe878}
.rebote-precio i.rebote-lleno{position:absolute;left:0;top:0;bottom:0;background:#ffe27a}
.rebote-puede .rebote-precio{background:#35d46a;box-shadow:inset 0 4px 0 #9bf0b4;font-size:19px}
.rebote-puede{background:#fffbe8}
.rebote-puede .rebote-precio{animation:rebote-late .9s infinite}
.rebote-falta .rebote-precio{background:#fff}
.rebote-cerrada{background:repeating-linear-gradient(-45deg,#e6dccd 0 9px,#f3ece0 9px 18px);box-shadow:0 3px 0 ${TINTA};border-style:dashed}
.rebote-cerrada .rebote-precio{background:#fff}
.rebote-cerrada .rebote-precio i.rebote-lleno{background:#8fd8ff}
.rebote-llena{background:#d9f7e2}
.rebote-llena .rebote-precio{background:${TINTA};color:#fff}
.rebote-aviso{position:absolute;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:6;max-width:440px;margin:auto;padding:12px 16px;background:${TINTA};color:#fff;border-radius:18px;border:3px solid #fff;font-size:19px;line-height:1.2;text-align:center;animation:rebote-pop .2s both;pointer-events:none}
.rebote-aviso[hidden]{display:none}
.rebote-vuela{position:absolute;z-index:7;width:24px!important;height:24px!important;pointer-events:none;left:0;top:0}
@media (min-height:700px){.rebote-carta canvas{width:54px;height:54px}}
@media (min-height:760px){
 .rebote-carta .rebote-alto{flex-direction:column;justify-content:center;text-align:center;gap:2px}
 .rebote-carta canvas{width:56px;height:56px}
 .rebote-carta .rebote-ef,.rebote-carta .rebote-ef u{display:inline}
 .rebote-carta .rebote-ef u{margin-left:4px}
 .rebote-precio{height:32px}
}
@media (max-height:620px){
 .rebote-capa{gap:8px;padding-bottom:12px}
 .rebote-carta canvas{width:36px;height:36px}
 .rebote-carta b{font-size:17px}
 .rebote-carta .rebote-ef{font-size:15px;line-height:1.05}
 .rebote-marcas{height:5px}.rebote-precio{height:26px}
 .rebote-grande{min-height:54px;font-size:23px}
 .rebote-premio{gap:4px}
 .rebote-cifra{font-size:48px}.rebote-mapa canvas{height:72px}.rebote-mapa h3{font-size:17px}
}
@media (max-width:350px){.rebote-carta canvas{width:34px;height:34px}.rebote-carta b{font-size:16px}.rebote-cinta{font-size:19px}.rebote-puede .rebote-precio{font-size:16px}}
@media (prefers-reduced-motion:reduce){.rebote-raiz *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;

// ---------- Dibujo (arte propio) ----------
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function poli(g, pts) { g.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1]); g.closePath(); }
function circ(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
function redondo(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function esmalte(g, c, w = 3) { g.fillStyle = c; g.fill(); g.lineWidth = w; g.strokeStyle = TINTA; g.lineJoin = 'round'; g.stroke(); }
function rotulo(g, s, x, y, px, c, max) {
  g.font = `${px}px ${FUENTE}`; g.lineJoin = 'round'; g.lineWidth = Math.max(4, px * .24); g.strokeStyle = TINTA;
  g.strokeText(s, x, y, max); g.fillStyle = c; g.fillText(s, x, y, max);
}
function grietas(g, r, n) {
  g.strokeStyle = TINTA; g.lineWidth = Math.max(2, r * .09); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + .7;
    g.beginPath(); g.moveTo(Math.cos(a) * r * .15, Math.sin(a) * r * .15);
    g.lineTo(Math.cos(a + .35) * r * .5, Math.sin(a + .35) * r * .5);
    g.lineTo(Math.cos(a - .1) * r * .9, Math.sin(a - .1) * r * .9); g.stroke();
  }
}

function dibujaObjeto(g, k, r, color, dano) {
  g.lineJoin = 'round';
  if (k === 0) { // gema
    poli(g, [0, -r * 1.12, r * .9, -r * .35, r * .62, r * .82, 0, r * 1.08, -r * .62, r * .82, -r * .9, -r * .35]); esmalte(g, color);
    poli(g, [0, -r * .9, r * .28, -r * .2, 0, r * .85, -r * .28, -r * .2]); g.fillStyle = '#ffffff55'; g.fill();
    poli(g, [-r * .1, -r * .88, -r * .66, -r * .32, -r * .28, -r * .22]); g.fillStyle = '#fff'; g.fill();
  } else if (k === 1) { // frasco
    redondo(g, -r * .34, -r * 1.18, r * .68, r * .42, 4); esmalte(g, '#d9954f');
    redondo(g, -r * .42, -r * .84, r * .84, r * .42, 3); esmalte(g, '#fff');
    redondo(g, -r * .88, -r * .55, r * 1.76, r * 1.6, r * .55); esmalte(g, '#ffffffd0');
    redondo(g, -r * .7, -r * .08, r * 1.4, r * .96, r * .4); g.fillStyle = color; g.fill();
    circ(g, -r * .46, -r * .24, r * .14, '#fff'); circ(g, r * .22, r * .42, r * .12, '#ffffffaa');
  } else if (k === 2) { // geoda
    g.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = r * (i % 2 ? .93 : 1.08); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); esmalte(g, '#b99a86', 3.5);
    circ(g, 0, 0, r * .68, '#5b3a55');
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate(i / 5 * TAU - 1.2); poli(g, [r * .04, -r * .22, r * .68, 0, r * .04, r * .22]); esmalte(g, color, 2); g.restore();
    }
    circ(g, 0, 0, r * .18, '#fff');
  } else if (k === 3) { // bomba de pólvora
    g.strokeStyle = TINTA; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .8); g.quadraticCurveTo(r * .1, -r * 1.35, r * .62, -r * 1.12); g.stroke();
    circ(g, 0, r * .08, r); esmalte(g, '#4a3560'); circ(g, -r * .34, -r * .3, r * .22, '#ffffffaa');
    redondo(g, -r * .34, -r * 1.08, r * .68, r * .34, 3); esmalte(g, '#8d7aa8', 2.5);
    poli(g, [0, -r * .34, r * .2, r * .02, r * .62, r * .1, r * .28, r * .34, r * .4, r * .76, 0, r * .52, -r * .4, r * .76, -r * .28, r * .34, -r * .62, r * .1, -r * .2, r * .02]); g.fillStyle = '#ff4757'; g.fill();
    circ(g, 0, r * .26, r * .2, '#ffd60a');
    circ(g, r * .66, -r * 1.1, r * .24, '#ff8a00'); circ(g, r * .66, -r * 1.1, r * .11, '#fff27a');
  } else if (k === 4) { // tarro de rayos
    redondo(g, -r * .62, -r * 1.12, r * 1.24, r * .42, 4); esmalte(g, '#d9954f');
    redondo(g, -r * .86, -r * .74, r * 1.72, r * 1.8, r * .42); esmalte(g, '#ffd60a');
    poli(g, [r * .2, -r * .6, -r * .5, r * .28, -r * .04, r * .24, -r * .24, r * .92, r * .54, -r * .1, r * .08, -r * .08]); esmalte(g, '#fff', 2.5);
  } else { // prisma
    poli(g, [0, -r * 1.18, r * 1.1, r * .76, -r * 1.1, r * .76]); g.fillStyle = '#fff'; g.fill();
    poli(g, [0, -r * 1.18, 0, r * .18, -r * 1.1, r * .76]); g.fillStyle = '#ff5ab4'; g.fill();
    poli(g, [0, r * .18, r * 1.1, r * .76, -r * 1.1, r * .76]); g.fillStyle = '#2fb8ff'; g.fill();
    poli(g, [0, -r * 1.18, r * 1.1, r * .76, -r * 1.1, r * .76]); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke();
  }
  if (dano) grietas(g, r, dano * 2);
}

function cara(g, r, etapa) {
  for (const s of [-1, 1]) {
    circ(g, s * r * .3, -r * .02, r * .19, '#fff'); g.lineWidth = r * .045; g.strokeStyle = TINTA; g.stroke();
    circ(g, s * r * .27, r * .02, r * .09, TINTA); circ(g, s * r * .25, -r * .02, r * .03, '#fff');
    g.lineWidth = r * .1; g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * r * .5, -r * (.34 + etapa * .04)); g.lineTo(s * r * .13, -r * (.22 - etapa * .05)); g.stroke();
  }
  g.beginPath(); g.lineWidth = r * .08; g.strokeStyle = TINTA;
  if (etapa > 1) { g.ellipse(0, r * .42, r * .15, r * .18, 0, 0, TAU); g.fillStyle = TINTA; g.fill(); }
  else { g.moveTo(-r * .24, r * .46); g.quadraticCurveTo(0, r * (.28 + etapa * .02), r * .24, r * .46); g.stroke(); }
}

function dibujaJefe(g, i, r, etapa) {
  const c = SALAS[i].jc, w = Math.max(3, r * .085); g.lineJoin = 'round';
  if (i === 0) { // botellón
    redondo(g, -r * .3, -r * 1.24, r * .6, r * .36, 6); esmalte(g, '#d9954f', w);
    redondo(g, -r * .36, -r * .96, r * .72, r * .52, 6); esmalte(g, c, w);
    redondo(g, -r, -r * .62, r * 2, r * 1.64, r * .64); esmalte(g, c, w);
  } else if (i === 1) { // escarcha
    g.beginPath();
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, q = r * (k % 2 ? .88 : 1.16); g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); esmalte(g, c, w); circ(g, 0, 0, r * .72, '#eaf8ff'); g.lineWidth = w * .7; g.stroke();
  } else if (i === 2) { // fuelle / horno
    redondo(g, -r * .32, -r * 1.3, r * .64, r * .42, 4); esmalte(g, '#8a5a44', w);
    poli(g, [-r * .56, -r * .96, r * .56, -r * .96, r * 1.14, r * .2, r * .72, r, -r * .72, r, -r * 1.14, r * .2]); esmalte(g, c, w);
    redondo(g, -r * .86, r * .6, r * 1.72, r * .24, 6); esmalte(g, '#8a5a44', w * .6);
  } else if (i === 3) { // gólem
    for (const s of [-1, 1]) { poli(g, [s * r * .55, -r * .7, s * r * 1.3, -r * 1.18, s * r, -r * .2]); esmalte(g, '#ff8fd0', w); }
    poli(g, [-r * .7, -r * .92, r * .7, -r * .92, r * 1.12, -r * .1, r * .8, r * .92, -r * .8, r * .92, -r * 1.12, -r * .1]); esmalte(g, c, w);
    g.fillStyle = '#ffffff44'; poli(g, [-r * .7, -r * .85, 0, -r * .85, -r * .8, r * .2, -r * 1.04, -r * .1]); g.fill();
  } else { // corazón
    g.beginPath(); g.moveTo(0, r * 1.12); g.bezierCurveTo(-r * 1.78, r * .05, -r * .95, -r * 1.36, 0, -r * .55);
    g.bezierCurveTo(r * .95, -r * 1.36, r * 1.78, r * .05, 0, r * 1.12); g.closePath(); esmalte(g, c, w);
  }
  g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(-r * .62, -r * .28, r * .1, r * .24, .5, 0, TAU); g.fill();
  cara(g, r, etapa);
  if (etapa) grietas(g, r * 1.05, etapa * 3);
}

// Pizca, el cometa. animo: 0 pícaro, 1 eufórico, 2 ¡ay!
function dibujaCometa(g, x, y, r, dx, dy, t, principal, grande, animo = 0) {
  g.save(); g.translate(x, y);
  const a = Math.atan2(dy, dx), borde = Math.max(2, r * .17);
  g.save(); g.rotate(a);
  poli(g, [r * .15, -r * 1.14, -r * (1.9 + Math.sin(t * 23) * .25), -r * .8, -r * 1.2, -r * .3, -r * (2.5 + Math.sin(t * 17) * .3), r * .05, -r * 1.22, r * .36, -r * (1.85 + Math.cos(t * 19) * .25), r * .92, r * .15, r * 1.14]);
  esmalte(g, principal ? '#ff4d2e' : '#ff3fa4', borde);
  g.restore();
  circ(g, 0, 0, r * 1.14, principal ? '#ff8a00' : '#ff7cc6'); g.lineWidth = borde; g.strokeStyle = TINTA; g.stroke();
  circ(g, 0, 0, r * .9, grande ? '#e6d4ff' : principal ? '#ffd60a' : '#ffd0ea');
  const ox = Math.cos(a) * r * .2, oy = Math.sin(a) * r * .1;
  g.lineCap = 'round'; g.strokeStyle = TINTA;
  for (const s of [-1, 1]) {
    const ex = s * r * .36 + ox, ey = -r * .16 + oy;
    if (animo === 1) { g.lineWidth = r * .14; g.beginPath(); g.arc(ex, ey + r * .1, r * .22, Math.PI + .2, TAU - .2); g.stroke(); continue; }
    circ(g, ex, ey, r * .31, '#fff'); g.lineWidth = Math.max(1, r * .07); g.stroke();
    circ(g, ex + ox * .6, ey + oy * .6, animo === 2 ? r * .09 : r * .17, TINTA);
    if (animo !== 2) circ(g, ex + ox * .6 - r * .06, ey + oy * .6 - r * .06, r * .05, '#fff');
  }
  g.lineWidth = r * .13;
  if (animo) {
    g.beginPath(); if (animo === 1) g.arc(ox, r * .22 + oy, r * .34, 0, Math.PI); else g.ellipse(ox, r * .42 + oy, r * .17, r * .2, 0, 0, TAU);
    g.closePath(); g.fillStyle = TINTA; g.fill(); circ(g, ox, r * .46 + oy, r * .12, '#ff5c8a');
  } else {
    g.beginPath(); g.arc(ox, r * .18 + oy, r * .36, .25, Math.PI - .25); g.stroke();
    circ(g, r * .14 + ox, r * .6 + oy, r * .13, '#ff4f7a');
  }
  g.restore();
}

// ilustración de cada mejora; t (0..1) muestra el efecto al comprar. Lienzo de -36 a 36.
function icono(g, m, t, cerrada) {
  g.clearRect(-36, -36, 72, 72);
  redondo(g, -33, -33, 66, 66, 18); esmalte(g, cerrada ? '#cfc4b4' : m.c, 4);
  redondo(g, -27, -28, 54, 14, 8); g.fillStyle = '#ffffff55'; g.fill();
  const pulso = Math.sin(Math.min(1, t) * Math.PI), e = t > 0 ? t : 0;
  if (m.id === 'fuerza') {
    g.save(); g.translate(8, 6); dibujaObjeto(g, 0, 17, '#7fe0ff', e > .3 ? 2 : 1); g.restore();
    dibujaCometa(g, -13 + pulso * 14, -12 + pulso * 11, 10, 1, .8, 0, true, false, 1);
  } else if (m.id === 'gemelo') {
    dibujaCometa(g, -7 - pulso * 6, 10 + pulso * 4, 13, 1, -1, t * 9, true); dibujaCometa(g, 14 + pulso * 7, -9 - pulso * 5, 10, 1, -1, t * 9 + 1, false);
  } else if (m.id === 'valor') {
    for (const [x, y, r] of [[-11, 11, 13], [12, 6, 11], [1, -12, 14]]) { circ(g, x, y - pulso * 9, r, '#ffcf1f'); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke(); circ(g, x, y - pulso * 9, r * .5, '#ffe878'); }
  } else if (m.id === 'bomba') {
    if (e > 0) { g.strokeStyle = '#fff'; g.lineWidth = 6 * (1 - e) + 1; g.beginPath(); g.arc(0, 0, 10 + e * 24, 0, TAU); g.stroke(); }
    dibujaObjeto(g, 3, 18 * (1 + pulso * .3), '', 0);
  } else if (m.id === 'recarga') {
    dibujaCometa(g, 0, 0, 12, 1, -.4, 0, true);
    g.lineWidth = 9; g.strokeStyle = TINTA; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.stroke();
    g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 23, -1.57, -1.57 + TAU * (t > 0 ? e : .72)); g.stroke();
  } else if (m.id === 'rayo') {
    g.save(); g.scale(1 + pulso * .2, 1 + pulso * .2); poli(g, [8, -27, -17, 5, -2, 3, -9, 27, 18, -7, 3, -5]); esmalte(g, '#fff', 4); g.restore();
  } else if (m.id === 'chispas') {
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU + .3); g.translate(pulso * 7, 0); poli(g, [8, -6, 27, 0, 8, 6]); esmalte(g, '#fff', 3); g.restore(); }
    circ(g, 0, 0, 6, '#fff');
  } else dibujaCometa(g, 3, 1, 16 + pulso * 8, 1, -.35, t * 9, true, true, 1);
  if (cerrada) { // candado
    g.lineWidth = 9; g.strokeStyle = TINTA; g.beginPath(); g.arc(12, 8, 10, Math.PI, 0); g.lineTo(22, 16); g.moveTo(2, 8); g.lineTo(2, 16); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#fff'; g.beginPath(); g.arc(12, 8, 10, Math.PI, 0); g.stroke();
    redondo(g, -3, 13, 30, 21, 5); esmalte(g, '#ffcf1f', 3); circ(g, 12, 23, 4, TINTA);
  }
}

function portada(canvas) {
  const w = canvas.clientWidth || 390, h = canvas.clientHeight || 220, d = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * d; canvas.height = h * d;
  const g = canvas.getContext('2d'); g.scale(d, d);
  const s = SALAS[0];
  g.fillStyle = s.pared; g.fillRect(0, 0, w, h);
  g.beginPath(); g.arc(w * .75, h * .5, w * .28, Math.PI, 0); g.lineTo(w * 1.03, h); g.lineTo(w * .47, h); g.closePath(); esmalte(g, s.cielo, 4);
  const at = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
  at(w * .82, h * .5, () => dibujaJefe(g, 0, Math.min(46, h * .24), 0));
  [[.56, .2, 0], [.62, .74, 3], [.94, .84, 4], [.5, .48, 1]].forEach(([x, y, k], i) => at(w * x, h * y, () => dibujaObjeto(g, k, 15, s.col[i % 3], 0)));
  dibujaCometa(g, w * .68, h * .34, 18, 1, .55, 0, true, false, 1);
  // velo claro bajo el texto blanco del menú
  const v = g.createLinearGradient(0, 0, w * .8, 0); v.addColorStop(0, '#2a1840f2'); v.addColorStop(.55, '#2a1840aa'); v.addColorStop(.8, '#2a184000'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  const u = g.createLinearGradient(0, h * .4, 0, h); u.addColorStop(0, '#2a184000'); u.addColorStop(.75, '#2a1840e6'); g.fillStyle = u; g.fillRect(0, 0, w, h);
}

// ---------- Juego ----------
function mount(cont, { load, save }) {
  const g0 = load() || {};
  const S = { monedas: g0.monedas || 0, up: g0.up || {}, sala: g0.sala || 0, hp: g0.hp ?? null, ronda: g0.ronda || 0, mudo: !!g0.mudo, gano: !!g0.gano, rotos: g0.rotos || 0, record: g0.record || 0 };
  const guardar = () => { S.hp = jefe.hp; save(S); };
  const niv = (id) => S.up[id] || 0;
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const raiz = el('div', 'rebote-raiz');
  const estilo = el('style'); estilo.textContent = CSS;
  const letra = el('link'); letra.rel = 'stylesheet'; letra.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&display=swap';
  const cv = el('canvas', 'rebote-lienzo');
  const bMudo = el('button', 'rebote-mudo'); bMudo.setAttribute('aria-label', 'Sonido');
  const capa = el('div', 'rebote-capa'); capa.hidden = true;
  const avisoUI = el('div', 'rebote-aviso'); avisoUI.hidden = true; avisoUI.setAttribute('role', 'status');
  raiz.append(estilo, letra, cv, capa, avisoUI, bMudo); cont.append(raiz);
  const g = cv.getContext('2d', { alpha: false });
  let W = 390, H = 844, dpr = 1, esc = 1, tope = 2, sumaDt = 0, marcos = 0; const arriba = 102;

  // ----- audio -----
  let ac = null, master = null, ruido = null;
  const ult = { ping: 0, bum: 0, zap: 0 };
  function audio() {
    if (S.mudo) return;
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); master = ac.createGain(); master.gain.value = .35;
      const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function tono(f, dur, tipo, vol, f2, cuando = 0) {
    if (!ac || S.mudo) return;
    const t = ac.currentTime + cuando, o = ac.createOscillator(), a = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(a); a.connect(master); o.start(t); o.stop(t + dur);
  }
  function golpeRuido(f, dur, vol) {
    if (!ac || S.mudo) return;
    const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), a = ac.createGain();
    s.buffer = ruido; fi.type = 'lowpass'; fi.frequency.value = f; a.gain.value = vol;
    a.gain.setTargetAtTime(.001, ac.currentTime, dur / 3); s.connect(fi); fi.connect(a); a.connect(master); s.start();
  }
  const PENTA = [0, 2, 4, 7, 9];
  function ping() {
    if (!ac || ac.currentTime - ult.ping < .045) return; ult.ping = ac.currentTime;
    const n = Math.min(combo, 24), f = 392 * 2 ** ((PENTA[n % 5] + 12 * Math.floor(n / 5) * .5) / 12);
    tono(f, .16, 'triangle', .5); tono(f * 2.01, .09, 'sine', .25);
  }
  function sonBum() { if (!ac || ac.currentTime - ult.bum < .07) return; ult.bum = ac.currentTime; golpeRuido(900, .35, .9); tono(130, .25, 'sine', .7, 40); }
  function sonZap() { if (!ac || ac.currentTime - ult.zap < .09) return; ult.zap = ac.currentTime; tono(1400, .12, 'sawtooth', .16, 180); }
  const vibra = (ms) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); } catch { /* no hay */ } };
  const cvMudo = lienzo(64, 64); bMudo.append(cvMudo);
  function pintaMudo() {
    const x = cvMudo.getContext('2d'); x.clearRect(0, 0, 64, 64);
    poli(x, [8, 22, 20, 22, 36, 8, 36, 56, 20, 42, 8, 42]); esmalte(x, '#ffcf1f', 5);
    x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = TINTA; x.beginPath();
    if (S.mudo) { x.moveTo(44, 22); x.lineTo(60, 42); x.moveTo(60, 22); x.lineTo(44, 42); }
    else { x.arc(36, 32, 12, -.9, .9); x.moveTo(36 + 22 * .62, 32 - 22 * .78); x.arc(36, 32, 22, -.9, .9); }
    x.stroke();
  }
  pintaMudo();
  bMudo.onclick = () => { S.mudo = !S.mudo; pintaMudo(); if (!S.mudo) audio(); save(S); };

  // ----- reservas -----
  const NP = 420;
  const P = Array.from({ length: NP }, () => ({ v: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, d: 1, r: 3, c: '#fff', k: 0 }));
  let ip = 0;
  function chispa(x, y, c, n, vel, r = 4, k = 0) {
    for (let i = 0; i < n; i++) {
      const p = P[ip = (ip + 1) % NP], a = Math.random() * TAU, s = vel * (.3 + Math.random() * .7);
      p.v = 1; p.x = x; p.y = y; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; p.d = p.t = rnd(.25, .65); p.r = r * rnd(.6, 1.4); p.c = c; p.k = k;
    }
  }
  const textos = Array.from({ length: 20 }, () => ({ t: 0, x: 0, y: 0, s: '', c: '#fff', px: 16 })); let it = 0;
  function texto(x, y, s, c, px, dur = .8) { if (px >= 22) for (const q of textos) if (q.px >= 22 && q.px <= px && Math.abs(q.y - y) < (q.px + px) / 2 + 4) q.t = 0; const o = textos[it = (it + 1) % textos.length]; o.t = dur; o.x = clamp(x, px * 2.2, W - px * 2.2); o.y = y; o.s = s; o.c = c; o.px = px; }
  const ondas = Array.from({ length: 24 }, () => ({ t: 0, x: 0, y: 0, r: 0, c: '#fff' })); let io = 0;
  function onda(x, y, r, c) { const o = ondas[io = (io + 1) % ondas.length]; o.t = .3; o.x = x; o.y = y; o.r = r; o.c = c; }
  const rayos = Array.from({ length: 32 }, () => ({ t: 0, x1: 0, y1: 0, x2: 0, y2: 0 })); let ir = 0;
  function arco(x1, y1, x2, y2) { const o = rayos[ir = (ir + 1) % rayos.length]; o.t = .2; o.x1 = x1; o.y1 = y1; o.x2 = x2; o.y2 = y2; }
  const astillas = Array.from({ length: 60 }, () => ({ t: 0, x: 0, y: 0, vx: 0, vy: 0 })); let ia = 0;
  const colaEv = Array.from({ length: 80 }, () => ({ on: false, t: 0, x: 0, y: 0, r: 0, d: 0, zap: false }));
  function programa(t, x, y, r, d, zap) { for (const e of colaEv) if (!e.on) { e.on = true; e.t = t; e.x = x; e.y = y; e.r = r; e.d = d; e.zap = zap; return; } }

  const objs = Array.from({ length: 70 }, () => ({ on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, hp: 0, max: 0, col: 0, cd: 0, nace: 0, fase: 0, golpe: 0 }));
  const cometas = Array.from({ length: 16 }, (_, i) => ({ on: false, i, x: 0, y: 0, vx: 0, vy: 0, vida: 0, cdj: 0, hits: 0, rastro: new Float32Array(32), ir: 0, tr: 0, sup: false }));
  const jefe = { x: 0, y: 0, r: 60, hp: 1, max: 1, golpe: 0, etapa: 0, muerto: 0 };

  // ----- estado de ronda -----
  let fase = 'juego', tiempo = DURACION, ganado = 0, combo = 0, comboT = 0, comboMax = 0, rotos = 0, carga = 1, gigante = 0, gigCd = 0;
  let sacude = 0, destello = 0, reloj = 0, empezado = false, spawnT = 0, finT = 0, rafaga = 0, ola = 0, hpInicio = 0, salaInicio = 0, tiros = 0, ultimo = null, avisoT = 0, aviso = '', alegre = 0, susto = 0, ensenaAnillo = false, rotosJefes = 0;
  const ap = { on: false, id: -1, x0: 0, y0: 0, x: 0, y: 0 };

  // ----- sprites -----
  let fondo = null, mini = null; const sprites = []; let jefeSpr = [];
  function creaSprites() {
    const s = SALAS[S.sala], k0 = esc * dpr;
    sprites.length = 0;
    for (let k = 0; k < 6; k++) {
      const r = TIPOS[k].r, por = [];
      for (let c = 0; c < 3; c++) {
        const est = [];
        for (let d = 0; d < 3; d++) {
          const l = lienzo(r * 3 * k0, r * 3 * k0), x = l.getContext('2d');
          x.scale(k0, k0); x.translate(r * 1.5, r * 1.5);
          x.beginPath(); x.ellipse(3, r * 1.12, r * .72, r * .2, 0, 0, TAU); x.fillStyle = '#2a184026'; x.fill();
          dibujaObjeto(x, k, r, s.col[c], d);
          est.push(l);
        }
        por.push(est);
      }
      sprites.push(por);
    }
    mini = lienzo(70 * esc * dpr, 70 * esc * dpr); // cometa pequeño ya dibujado: barato en plena locura
    { const x = mini.getContext('2d'); x.scale(esc * dpr, esc * dpr); dibujaCometa(x, 46, 35, 10, 1, 0, 0, false, false, 1); }
    jefeSpr = [0, 1, 2].map((e) => {
      const l = lienzo(jefe.r * 3 * dpr, jefe.r * 3 * dpr), x = l.getContext('2d');
      x.scale(dpr, dpr); x.translate(jefe.r * 1.5, jefe.r * 1.5); dibujaJefe(x, S.sala, jefe.r, e); return l;
    });
    pintaFondo(s);
  }
  function pintaFondo(s) { // taller a plena luz: pared, ventanal, estantes
    fondo = lienzo(W * dpr, H * dpr);
    const x = fondo.getContext('2d'); x.scale(dpr, dpr);
    x.fillStyle = s.pared; x.fillRect(0, 0, W, H);
    let semilla = 11 + S.sala * 17; const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    // ventanal
    const cy = arriba + W * .46, rv = W * .4;
    const vano = () => { x.beginPath(); x.arc(W / 2, cy, rv, Math.PI, 0); x.lineTo(W / 2 + rv, H * .66); x.lineTo(W / 2 - rv, H * .66); x.closePath(); };
    vano(); x.fillStyle = s.cielo; x.fill();
    x.save(); x.clip();
    circ(x, W * .76, cy - rv * .45, 30, '#fff3a6');
    x.fillStyle = '#ffffffcc';
    for (let i = 0; i < 5; i++) { const px = az() * W, py = arriba + 20 + az() * H * .4; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(px + j * 17, py + (j % 2) * -7, 14 + (j % 3) * 4, 0, TAU); x.fill(); } }
    x.restore();
    x.strokeStyle = '#fff'; x.lineWidth = 10; vano(); x.stroke();
    x.lineWidth = 6; x.beginPath(); x.moveTo(W / 2, cy - rv); x.lineTo(W / 2, H * .66); x.moveTo(W / 2 - rv, cy); x.lineTo(W / 2 + rv, cy); x.stroke();
    // suelo y estantes con cacharros de fondo, apagados para que no compitan
    for (let fila = 0; fila < 2; fila++) {
      const y = fila ? H - 16 : H * .66;
      x.globalAlpha = .4;
      for (let px = 10; px < W - 20; px += 34 + az() * 40) {
        if (fila) break;
        const h = 18 + az() * 30, w = 14 + az() * 14;
        x.fillStyle = s.col[(az() * 3) | 0];
        redondo(x, px, y - h, w, h, w * .4); x.fill(); x.fillRect(px + w * .3, y - h - 7, w * .4, 9);
      }
      x.globalAlpha = 1; x.fillStyle = s.madera; x.fillRect(0, y, W, fila ? 16 : 12);
      x.fillStyle = '#ffffff55'; x.fillRect(0, y, W, 3); x.fillStyle = '#2a184030'; x.fillRect(0, y + (fila ? 13 : 12), W, 5);
    }
    x.fillStyle = '#2a18400d';
    for (let px = 0; px < W; px += 52) x.fillRect(px, H * .66 + 17, 3, H);
  }

  function mide() {
    const b = raiz.getBoundingClientRect();
    const nW = Math.max(280, b.width || 390), nH = Math.max(420, b.height || 700);
    const fx = nW / W, fy = nH / H;
    W = nW; H = nH; dpr = Math.min(tope, devicePixelRatio || 1);
    esc = clamp(Math.min(W / 390, H / 760), .76, 1.3);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    for (const o of objs) { o.x *= fx; o.y *= fy; }
    for (const c of cometas) { c.x *= fx; c.y *= fy; rastroA(c); }
    jefe.r = 54 * esc; jefe.y = arriba + jefe.r * 1.4;
    creaSprites();
  }
  const rastroA = (c) => { for (let i = 0; i < 16; i++) { c.rastro[i * 2] = c.x; c.rastro[i * 2 + 1] = c.y; } };

  // ----- sala y ronda -----
  function nuevoJefe(hp) {
    jefe.max = SALAS[S.sala].hp; jefe.hp = hp == null || hp <= 0 ? jefe.max : Math.min(hp, jefe.max);
    jefe.muerto = 0; jefe.golpe = 0; jefe.x = W / 2; jefe.etapa = etapaJefe();
  }
  const etapaJefe = () => (jefe.hp > jefe.max * .66 ? 0 : jefe.hp > jefe.max * .33 ? 1 : 2);
  const poder = () => niv('gemelo') + niv('bomba') + niv('rayo') + niv('chispas'); // a más poder, más cristal
  const cupo = () => Math.round(clamp(W * (H - arriba) / 13000, 15, 28) + S.sala * 2 + poder());

  function nace(k, x, y, rapido) {
    let o = null; for (const q of objs) if (!q.on) { o = q; break; }
    if (!o) return null;
    const t = TIPOS[k], r = t.r * esc;
    if (x == null) {
      for (let n = 0; n < 14; n++) {
        x = rnd(r + 8, W - r - 8); y = rnd(arriba + r + 8, H - r - 30);
        let libre = Math.hypot(x - jefe.x, y - jefe.y) > jefe.r + r + 14;
        if (libre) for (const q of objs) if (q.on && Math.abs(q.x - x) < q.r + r + 4 && Math.abs(q.y - y) < q.r + r + 4) { libre = false; break; }
        if (libre && !empezado && Math.abs(x - W / 2) < 150 + r && y > H * .77 - 112 - r && y < H * .77 - 30 + r) libre = false;
        if (libre) for (const c of cometas) if (c.on && Math.hypot(c.x - x, c.y - y) < r + 70) { libre = false; break; }
        if (libre) break;
        if (n === 13) return null;
      }
    }
    o.on = true; o.k = k; o.r = r; o.x = x; o.y = y; o.vx = 0; o.vy = 0;
    o.max = o.hp = k >= 3 ? 1 : Math.max(1, Math.round(t.hp * (1 + S.sala * .85)));
    o.col = Math.random() * 3 | 0; o.cd = 0; o.golpe = 0; o.nace = rapido ? .15 : .3; o.fase = Math.random() * TAU;
    return o;
  }
  function tipoAzar() {
    const q = Math.random();
    return q < .48 ? 0 : q < .65 ? 1 : q < .74 ? 2 : q < .86 ? 3 : q < .94 ? 4 : 5;
  }
  function creaCometa(x, y, vida) {
    if (vida > 0) { let n = 0; for (const c of cometas) if (c.on && c.vida > 0) n++; if (n >= 7) return null; }
    for (const c of cometas) if (!c.on) { c.on = true; c.x = x; c.y = y; c.vx = 0; c.vy = 0; c.vida = vida; c.cdj = 0; c.hits = 0; c.sup = false; rastroA(c); return c; }
    return null;
  }

  function nuevaRonda() {
    fase = 'juego'; tiempo = DURACION; ganado = 0; combo = 0; comboT = 0; comboMax = 0; rotos = 0; carga = 1; gigante = 0; gigCd = 0; finT = 0; tiros = 0; rotosJefes = 0; alegre = 0; susto = 0;
    empezado = S.ronda > 0; ap.on = false; capa.hidden = true; avisoUI.hidden = true; limpiaDemo(); S.ronda++;
    marcos = sumaDt = 0;
    for (const o of objs) o.on = false; for (const c of cometas) c.on = false; for (const e of colaEv) e.on = false; for (const a of astillas) a.t = 0;
    for (const p of P) p.v = 0; for (const t of textos) t.t = 0; for (const o of ondas) o.t = 0; for (const o of rayos) o.t = 0;
    const cy = H * .77;
    for (let i = 0; i <= niv('gemelo'); i++) { const c = creaCometa(W / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 36, cy + (i ? 18 : 0), -1); if (c) { c.vx = 0; c.vy = -1; } }
    nuevoJefe(S.hp); hpInicio = jefe.hp; salaInicio = S.sala;
    for (let i = -1; i <= 1; i++) nace(i ? 0 : 3, W / 2 + i * 62 * esc, H * .56, false); // blanco fácil de entrada
    for (let i = 3, n = 0; i < cupo() && n < 60; n++) if (nace(tipoAzar())) i++;
    avisoT = 1.6; aviso = `Sala ${S.sala + 1} · ${SALAS[S.sala].nom}`;
  }

  // ----- daño -----
  const mult = () => 1 + Math.min(combo, 60) / 30;
  const danoBase = () => 1 + niv('fuerza');
  const radioBum = () => (80 + niv('bomba') * 12) * esc;
  function paga(v, x, y, grande) {
    const n = Math.max(1, Math.round(.11 * v * SALAS[S.sala].mult * (1 + .2 * niv('valor')) * mult()));
    ganado += n;
    if (grande || Math.random() < .22) texto(x, y, '+' + corto(n), '#ffcf1f', grande ? 26 : 19);
  }
  function sumaCombo() {
    combo++; comboT = 1.05; alegre = .35; if (combo > comboMax) comboMax = combo;
    if (combo <= 60 ? combo % 10 === 0 : combo % 100 === 0) { if (!jefe.muerto) texto(W / 2, H * .47, `¡Combo ${combo}! paga ×${coma(mult())}`, '#fff', 26, 1.1); vibra(25); tono(660, .2, 'square', .2, 1320); }
    if (niv('gigante') && gigante <= 0 && gigCd <= 0 && combo >= 14) {
      gigante = 3 + niv('gigante') * 1.3; gigCd = gigante + 7; texto(W / 2, H * .53, '¡GIGANTE!', '#d9b8ff', 44, 1.2); tono(120, .5, 'sawtooth', .35, 700); sacude = Math.max(sacude, 9);
    }
  }
  function dana(o, d, cadena) {
    if (!o.on || o.nace > .2) return false;
    o.hp -= d; o.golpe = .15;
    if (o.hp > 0) { chispa(o.x, o.y, TINTA, 3, 160, 3); ping(); return false; }
    rompe(o, cadena); return true;
  }
  function rompe(o, cadena) {
    o.on = false; rotos++; S.rotos++; sumaCombo(); ping();
    const col = SALAS[S.sala].col[o.col], k = o.k, cc = k === 3 ? '#ff4757' : k === 4 ? '#ffc300' : col;
    carga = Math.min(1, carga + .05);
    paga(TIPOS[k].val, o.x, o.y);
    chispa(o.x, o.y, cc, 9, 290, 5.5 * esc, 1);
    chispa(o.x, o.y, '#fff', 3, 210, 4);
    onda(o.x, o.y, o.r * 1.8, cc);
    if (k === 2) { // la geoda se abre en tres gemas
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * TAU + o.fase, q = nace(0, o.x + Math.cos(a) * 8, o.y + Math.sin(a) * 8, true);
        if (q) { q.vx = Math.cos(a) * 190; q.vy = Math.sin(a) * 190; q.cd = .25; q.col = o.col; }
      }
      sacude = Math.max(sacude, 4);
    } else if (k === 3) programa(.07, o.x, o.y, radioBum(), 2 + danoBase(), false);
    else if (k === 4) programa(.05, o.x, o.y, 3 + niv('rayo'), 1 + danoBase(), true);
    else if (k === 5) {
      for (let i = 0; i < 3; i++) {
        const c = creaCometa(o.x, o.y, 3.2), a = i / 3 * TAU - 1.57;
        if (c) { c.vx = Math.cos(a) * 640; c.vy = Math.sin(a) * 640; }
      }
      texto(o.x, o.y - 20, '¡Triple!', '#ff9be6', 22);
    }
    if (niv('chispas') && !cadena) {
      const n = 1 + niv('chispas');
      for (let i = 0; i < n; i++) { const a = astillas[ia = (ia + 1) % astillas.length], q = Math.random() * TAU; a.t = .4; a.x = o.x; a.y = o.y; a.vx = Math.cos(q) * 520; a.vy = Math.sin(q) * 520; }
    }
  }
  function danaJefe(d, x, y) {
    if (jefe.muerto || jefe.hp <= 0) return;
    d = Math.min(d, jefe.hp); jefe.hp -= d; jefe.golpe = .18;
    paga(d * .8 / (1 + S.sala * 1.2), x, y);
    chispa(x, y, SALAS[S.sala].jc, 6, 240, 5, 1);
    const e = etapaJefe();
    if (e > jefe.etapa && jefe.hp > 0) { // se agrieta y suelta trozos
      jefe.etapa = e; sacude = 12; sonBum(); texto(jefe.x, jefe.y + jefe.r + 24, '¡Se agrieta!', '#fff', 26, 1.2);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, q = nace(i % 3 ? 0 : 3, jefe.x + Math.cos(a) * jefe.r * .6, jefe.y + Math.sin(a) * 10, true); if (q) { q.vx = Math.cos(a) * 320; q.vy = Math.abs(Math.sin(a)) * 260 + 90; q.cd = .4; } }
    }
    if (jefe.hp <= 0) derribaJefe();
  }
  function derribaJefe() {
    jefe.muerto = 2.2; sacude = 18; destello = .5; vibra(200); rotosJefes++;
    const bono = Math.round(150 * SALAS[S.sala].mult * (1 + .2 * niv('valor')));
    ganado += bono; texto(W / 2, H * .4, `¡Rompiste ${SALAS[S.sala].obj}!`, '#fff', 24, 2.2); texto(W / 2, H * .4 + 44, '+' + corto(bono), '#ffcf1f', 44, 2.2);
    for (let i = 0; i < 7; i++) chispa(jefe.x + rnd(-40, 40), jefe.y + rnd(-40, 40), i % 2 ? SALAS[S.sala].jc : '#ffcf1f', 40, 520, 8, 1);
    for (let i = 0; i < 6; i++) programa(.1 + i * .13, jefe.x + rnd(-110, 110), jefe.y + rnd(-30, 170), radioBum(), 3 + danoBase(), false);
    [523, 659, 784, 1047].forEach((f, i) => tono(f, .3, 'square', .25, 0, i * .1));
    tiempo = Math.min(DURACION, tiempo + 6);
  }
  function pasaSala() {
    if (S.sala < SALAS.length - 1) S.sala++; else S.gano = true;
    S.hp = null; nuevoJefe(null); creaSprites();
    for (const o of objs) o.on = false;
    destello = .5; avisoT = 2; aviso = `Sala ${S.sala + 1} · ${SALAS[S.sala].nom}`;
    for (let i = 0, n = 0; i < cupo() && n < 60; n++) if (nace(tipoAzar())) i++;
  }
  function explota(x, y, R, d) {
    onda(x, y, R, '#ff8a00'); chispa(x, y, '#ff8a00', 12, 360, 8); chispa(x, y, '#ffd60a', 6, 250, 6);
    sonBum(); sacude = Math.max(sacude, 7); destello = Math.max(destello, .1);
    for (const o of objs) if (o.on && Math.hypot(o.x - x, o.y - y) < R + o.r) dana(o, d, true);
    if (Math.hypot(jefe.x - x, jefe.y - y) < R + jefe.r) danaJefe(d, x + (jefe.x - x) * .6, y + (jefe.y - y) * .6);
  }
  const usados = new Set();
  function electrocuta(x, y, n, d) {
    sonZap(); usados.clear();
    let px = x, py = y;
    for (let i = 0; i < n; i++) {
      let mejor = null, md = (190 * esc) ** 2;
      for (const o of objs) if (o.on && o.nace <= .2 && !usados.has(o)) { const q = (o.x - px) ** 2 + (o.y - py) ** 2; if (q < md) { md = q; mejor = o; } }
      const qj = (jefe.x - px) ** 2 + (jefe.y - py) ** 2;
      if (!jefe.muerto && !usados.has(jefe) && qj < (190 * esc + jefe.r) ** 2 && (!mejor || i === 1)) { usados.add(jefe); arco(px, py, jefe.x, jefe.y); danaJefe(d, jefe.x, jefe.y + jefe.r * .5); continue; }
      if (!mejor) break;
      usados.add(mejor); arco(px, py, mejor.x, mejor.y); px = mejor.x; py = mejor.y; dana(mejor, d, true);
    }
  }
  function alGolpear(c) { // poderes comprados
    c.hits++;
    const b = niv('bomba'), z = niv('rayo');
    if (b && c.hits % (7 - b) === 0) explota(c.x, c.y, radioBum(), 1 + danoBase());
    if (z && c.hits % (5 - z) === 0) electrocuta(c.x, c.y, 1 + z, danoBase());
  }

  // ----- tiro -----
  const radioCometa = (c) => (c.vida > 0 ? 10 : c.i === 0 ? 17 : 13) * esc * (gigante > 0 && c.vida < 0 ? 2.4 : 1);
  const principal = () => { for (const c of cometas) if (c.on && c.vida < 0) return c; return cometas[0]; };
  const tiro = { dx: 0, dy: -1, v: 0, ok: false };
  function calculaTiro() {
    const dx = ap.x0 - ap.x, dy = ap.y0 - ap.y, l = Math.hypot(dx, dy);
    tiro.ok = l > 14; if (!tiro.ok) return tiro;
    tiro.dx = dx / l; tiro.dy = dy / l;
    tiro.v = (600 + 620 * carga) * (.72 + .28 * Math.min(l / 80, 1)) * esc;
    return tiro;
  }
  function lanza() {
    const t = calculaTiro(); if (!t.ok) return;
    const lleno = carga >= .98; let n = 0;
    for (const c of cometas) {
      if (!c.on || c.vida >= 0) continue;
      const a = Math.atan2(t.dy, t.dx) + (n ? (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .2 : 0);
      c.vx = Math.cos(a) * t.v; c.vy = Math.sin(a) * t.v; c.sup = lleno; n++;
      chispa(c.x, c.y, lleno ? '#ffd60a' : '#ff8a00', lleno ? 14 : 6, 260, 5);
    }
    const c = principal();
    if (lleno) { onda(c.x, c.y, 58 * esc, '#ff4d2e'); if (tiros) texto(c.x, c.y - 36, '¡Súper!', '#ffd60a', 22, .6); sacude = Math.max(sacude, 4); }
    carga = 0; tiros++; empezado = true;
    tono(lleno ? 220 : 180, .18, 'sawtooth', .18, lleno ? 880 : 520); golpeRuido(2500, .12, .25); vibra(lleno ? 18 : 8);
  }
  function pos(e) { const b = cv.getBoundingClientRect(); ap.x = e.clientX - b.left; ap.y = e.clientY - b.top; }
  const abajo = (e) => {
    if (fase !== 'juego' || ap.on) return; e.preventDefault(); audio();
    try { cv.setPointerCapture(e.pointerId); } catch { /* evento sintético */ }
    pos(e); ap.on = true; ap.id = e.pointerId; ap.x0 = ap.x; ap.y0 = ap.y;
  };
  const mueve = (e) => { if (ap.on && e.pointerId === ap.id) pos(e); };
  const suelta = (e) => { if (!ap.on || e.pointerId !== ap.id) return; pos(e); ap.on = false; if (fase === 'juego') lanza(); };
  const anula = () => { ap.on = false; };
  const sinMenu = (e) => e.preventDefault();
  cv.addEventListener('pointerdown', abajo); cv.addEventListener('pointermove', mueve);
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', anula); cv.addEventListener('contextmenu', sinMenu);

  // ----- simulación -----
  function mueveCometa(c, dt) {
    const sp = Math.hypot(c.vx, c.vy), r = radioCometa(c);
    const roce = Math.exp(-(sp > 420 ? .55 : sp > 130 ? 1.1 : 0) * dt); // frena pronto: conviene relanzar
    c.vx *= roce; c.vy *= roce;
    const pasos = Math.min(8, Math.max(1, Math.ceil(sp * dt / (9 * esc)))), h = dt / pasos;
    const dmg = (danoBase() + (c.sup && sp > 500 ? 1 : 0)) * (gigante > 0 && c.vida < 0 ? 3 : 1);
    for (let s = 0; s < pasos; s++) {
      c.x += c.vx * h; c.y += c.vy * h;
      let pared = false;
      if (c.x < r) { c.x = r; c.vx = Math.abs(c.vx); pared = true; } else if (c.x > W - r) { c.x = W - r; c.vx = -Math.abs(c.vx); pared = true; }
      if (c.y < arriba + r) { c.y = arriba + r; c.vy = Math.abs(c.vy); pared = true; } else if (c.y > H - r - 16) { c.y = H - r - 16; c.vy = -Math.abs(c.vy); pared = true; }
      if (pared && sp > 300) { chispa(c.x, c.y, '#ff8a00', 3, 150, 3); susto = .12; }
      for (const o of objs) {
        if (!o.on || o.cd > 0 || o.nace > .2) continue;
        const dx = c.x - o.x, dy = c.y - o.y, rr = r + o.r * .95;
        if (dx * dx + dy * dy > rr * rr) continue;
        o.cd = .14;
        const roto = dana(o, dmg, false);
        alGolpear(c);
        if (roto) { c.vx *= .965; c.vy *= .965; } else {
          const d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, vn = c.vx * nx + c.vy * ny;
          if (vn < 0) { c.vx -= 2 * vn * nx; c.vy -= 2 * vn * ny; }
          c.x = o.x + nx * rr; c.y = o.y + ny * rr; susto = .15;
        }
      }
      if (!jefe.muerto) {
        const dx = c.x - jefe.x, dy = c.y - jefe.y, rr = r + jefe.r, q = dx * dx + dy * dy;
        if (q < rr * rr) {
          const d = Math.sqrt(q) || 1, nx = dx / d, ny = dy / d, vn = c.vx * nx + c.vy * ny;
          if (vn < 0) { c.vx -= 2 * vn * nx; c.vy -= 2 * vn * ny; }
          c.x = jefe.x + nx * rr; c.y = jefe.y + ny * rr;
          if (c.cdj <= 0 && sp > 90) { c.cdj = .2; sumaCombo(); ping(); danaJefe(sp > 450 ? dmg * 2 : dmg, jefe.x + nx * jefe.r, jefe.y + ny * jefe.r); alGolpear(c); sacude = Math.max(sacude, 3); susto = .2; }
        }
      }
    }
    c.cdj -= dt;
    c.tr += dt;
    if (c.tr > .016) { c.tr = 0; c.ir = (c.ir + 1) % 16; c.rastro[c.ir * 2] = c.x; c.rastro[c.ir * 2 + 1] = c.y; }
  }

  function paso(dtReal) {
    reloj += dtReal;
    const dt = dtReal * (ap.on && fase === 'juego' ? .2 : 1);
    sacude *= Math.exp(-9 * dtReal); destello = Math.max(0, destello - dtReal * 1.6); avisoT -= dtReal; alegre -= dtReal; susto -= dtReal;
    for (const p of P) if (p.v) { p.t -= dt; if (p.t <= 0) p.v = 0; else { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .93; p.vy = p.vy * .93 + p.k * 700 * dt; } }
    for (const t of textos) if (t.t > 0) { t.t -= dtReal; t.y -= 34 * dtReal; }
    for (const o of ondas) if (o.t > 0) o.t -= dt;
    for (const o of rayos) if (o.t > 0) o.t -= dt;
    if (fase !== 'juego') { if (fase === 'cierre') { finT -= dtReal; if (finT <= 0) resultados(); } return; }
    if (empezado) tiempo -= dtReal;
    carga = Math.min(1, carga + dtReal * (1 / 1.15) * (1 + .22 * niv('recarga')));
    if (!ensenaAnillo && S.ronda === 1 && tiros === 2 && carga >= 1) { ensenaAnillo = true; const c = principal(); texto(c.x, c.y - 44, 'Anillo lleno: ¡tiro súper!', '#fff', 19, 2.2); }
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
    gigante -= dt; gigCd -= dt;
    for (const e of colaEv) if (e.on) { e.t -= dt; if (e.t <= 0) { e.on = false; e.zap ? electrocuta(e.x, e.y, e.r, e.d) : explota(e.x, e.y, e.r, e.d); } }
    const p = principal();
    for (const c of cometas) {
      if (!c.on) continue;
      if (c.vida > 0) { c.vida -= dt; if (c.vida <= 0) { c.on = false; chispa(c.x, c.y, '#ff5ab4', 8, 150, 4); continue; } }
      else if (c !== p) { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1; if (d > 90) { c.vx += dx / d * 260 * dt; c.vy += dy / d * 260 * dt; } }
      mueveCometa(c, dt);
    }
    for (const a of astillas) if (a.t > 0) {
      a.t -= dt; a.x += a.vx * dt; a.y += a.vy * dt;
      for (const o of objs) if (o.on && o.nace <= 0 && Math.abs(o.x - a.x) < o.r && Math.abs(o.y - a.y) < o.r) { dana(o, Math.ceil(danoBase() / 2), true); a.t = 0; break; }
      if (a.t > 0 && !jefe.muerto && Math.hypot(a.x - jefe.x, a.y - jefe.y) < jefe.r) { danaJefe(1, a.x, a.y); a.t = 0; }
    }
    let vivos = 0;
    for (const o of objs) {
      if (!o.on) continue; vivos++;
      if (o.nace > 0) o.nace -= dt; if (o.cd > 0) o.cd -= dt; if (o.golpe > 0) o.golpe -= dt;
      if (o.vx || o.vy) {
        o.x = clamp(o.x + o.vx * dt, o.r, W - o.r); o.y = clamp(o.y + o.vy * dt, arriba + o.r, H - o.r - 16);
        o.vx *= Math.exp(-4 * dt); o.vy *= Math.exp(-4 * dt); if (Math.abs(o.vx) + Math.abs(o.vy) < 6) o.vx = o.vy = 0;
      }
    }
    jefe.golpe -= dt;
    if (jefe.muerto) { jefe.muerto -= dt; if (jefe.muerto <= 0) pasaSala(); }
    else jefe.x = W / 2 + Math.sin(reloj * .55) * (W / 2 - jefe.r - 26);
    spawnT -= dt; ola -= dt;
    if (!jefe.muerto) {
      if (vivos < cupo() * .45 && ola <= 0) { ola = 3; rafaga = Math.ceil(cupo() * .6); texto(W / 2, H * .9, '¡Más cristal!', '#8ff5ff', 26, 1); tono(500, .2, 'sine', .3, 1000); }
      if (spawnT <= 0 && vivos < cupo()) { spawnT = rafaga > 0 ? .03 : .32 / (1 + .3 * poder()); if (nace(tipoAzar())) rafaga--; }
    }
    if (tiempo <= 0) { fase = 'cierre'; finT = 1; ap.on = false; texto(W / 2, H * .45, '¡Tiempo!', '#fff', 56, 1.2); tono(880, .4, 'triangle', .4, 220); }
  }

  // ----- resultado -----
  function corto(n) { return n >= 1e4 ? (n / 1000).toFixed(n >= 1e5 ? 0 : 1).replace('.', ',') + ' mil' : String(n); }
  const anim = { cara: null, mapa: null, cifra: null, monedero: null, t: 0, mostrada: 0, sello: 0, vuelo: null, demo: null, demoT: 0, demoM: null };
  function limpiaDemo() { anim.demo = null; anim.cara = anim.mapa = anim.cifra = null; raiz.querySelectorAll('.rebote-vuela').forEach((e) => e.remove()); }
  let avisoId = 0;
  function explica(s, arribaDe) { avisoUI.style.top = arribaDe ? 'calc(60px + env(safe-area-inset-top))' : ''; avisoUI.style.bottom = arribaDe ? 'auto' : ''; avisoUI.textContent = s; avisoUI.hidden = false; avisoUI.style.animation = 'none'; void avisoUI.offsetWidth; avisoUI.style.animation = ''; clearTimeout(avisoId); avisoId = setTimeout(() => { avisoUI.hidden = true; }, 2600); }

  function resultados() {
    if (fase === 'resultado' || fase === 'tienda') return;
    fase = 'resultado';
    if (jefe.muerto) pasaSala();
    const quitado = S.sala === salaInicio ? Math.max(0, hpInicio - jefe.hp) / jefe.max : 1;
    const record = ganado > S.record, antes = S.record;
    S.monedas += ganado; S.record = Math.max(S.record, ganado);
    ultimo = { ronda: S.ronda, monedas: ganado, rotos, combo: comboMax, tiros, jefe: quitado, sala: S.sala };
    guardar(); audio();
    const s = SALAS[S.sala], queda = Math.ceil(jefe.hp / jefe.max * 100);
    capa.innerHTML = ''; capa.hidden = false;
    const cinta = el('div', 'rebote-cinta'); cinta.textContent = rotosJefes && S.gano ? '¡Salvaste el taller!' : rotosJefes ? '¡Jefe roto!' : record && antes ? '¡Gran ronda!' : `¡Ronda ${S.ronda} superada!`;
    const premio = el('div', 'rebote-premio rebote-col');
    anim.cara = lienzo(400, 400);
    anim.cifra = el('div', 'rebote-cifra', '<i></i><span>0</span>');
    const rec = el('div', 'rebote-record' + (record && antes ? ' rebote-nuevo' : ''));
    rec.textContent = record && antes ? `¡Nuevo récord! Antes ${corto(antes)}` : antes ? `Tu récord: ${corto(S.record)}` : 'Monedas para mejoras';
    premio.append(anim.cara, anim.cifra, rec);
    const mapa = el('div', 'rebote-mapa rebote-pieza rebote-col');
    const h = el('h3'); h.textContent = rotosJefes && S.gano ? '¡Corazón roto! Vuelve a por más' : rotosJefes ? `Nueva sala: ${s.nom}` : `${s.jefe}: queda ${queda} %`;
    anim.mapa = lienzo(10, 10);
    const pie = el('p'); pie.textContent = S.gano ? '¡Has salvado el taller!' : `Meta: romper el Gran Corazón (sala ${SALAS.length})`;
    mapa.append(h, anim.mapa, pie);
    anim.mapa.onclick = (e) => {
      const b = anim.mapa.getBoundingClientRect(), i = clamp(Math.floor((e.clientX - b.left) / b.width * SALAS.length), 0, SALAS.length - 1);
      explica(i < S.sala ? `${SALAS[i].nom}: ya rompiste ${SALAS[i].obj}.` : i === S.sala ? `${SALAS[i].nom}: rompe ${SALAS[i].obj} para seguir.` : `${SALAS[i].nom}: se abre al romper ${SALAS[i - 1].obj}.`);
    };
    const b = el('button', 'rebote-grande rebote-col', 'Mejorar mi cometa'); b.onclick = () => tienda();
    capa.append(cinta, premio, mapa, b);
    anim.t = 0; anim.mostrada = 0;
    capa.style.animation = 'none'; void capa.offsetWidth; capa.style.animation = '';
    [392, 523, 659, 784].forEach((f, i) => tono(f, .22, 'triangle', .4, 0, i * .09));
    const m = anim.mapa; m.width = Math.round(m.clientWidth * dpr); m.height = Math.round(m.clientHeight * dpr);
  }
  capa.addEventListener('pointerdown', (e) => { if (fase === 'resultado' && !e.target.closest('button,canvas')) anim.t = 9; });

  function pintaResultado(dt) {
    anim.t += dt;
    if (anim.cifra && ultimo) {
      const f = clamp((anim.t - .2) / 1.1, 0, 1), v = Math.round(ultimo.monedas * (1 - (1 - f) ** 3));
      if (v !== anim.mostrada) { anim.mostrada = v; anim.cifra.lastChild.textContent = corto(v); if (Math.random() < .3) tono(900 + f * 700, .05, 'square', .12); }
    }
    if (anim.cara) { // Pizca celebra
      const x = anim.cara.getContext('2d'), t = anim.t;
      x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 200, 200);
      x.save(); x.translate(100, 100); x.rotate(t * .25);
      x.fillStyle = '#fff8'; for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); poli(x, [0, 0, 98, -13, 98, 13]); x.fill(); }
      x.restore();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .7, q = 72 + Math.sin(t * 3 + i) * 8; x.save(); x.translate(100 + Math.cos(a) * q, 100 + Math.sin(a) * q); x.rotate(a * 2); dibujaObjeto(x, 0, 9, SALAS[S.sala].col[i % 3], 0); x.restore(); }
      const salto = Math.abs(Math.sin(t * 4)) * 16;
      x.beginPath(); x.ellipse(100, 160, 38 - salto, 7, 0, 0, TAU); x.fillStyle = '#2a184033'; x.fill();
      dibujaCometa(x, 100, 108 - salto, 38, .25 + Math.sin(t * 2) * .2, -1, t, true, false, Math.sin(t * 1.7) > -.6 ? 1 : 0);
    }
    if (anim.mapa) pintaMapa(anim.mapa, anim.t);
  }
  function pintaMapa(c, t) {
    const x = c.getContext('2d'), w = c.width / dpr, n = SALAS.length, ky = (c.clientHeight || 84) / 84;
    x.setTransform(dpr * Math.min(1, ky), 0, 0, dpr * Math.min(1, ky), 0, 0); x.translate(w * (1 - Math.min(1, ky)) / 2 / Math.min(1, ky), 0); x.clearRect(0, 0, w, 84);
    const px = (i) => w * (i + .5) / n, py = (i) => (i === n - 1 ? 42 : i % 2 ? 34 : 50);
    x.lineCap = 'round';
    for (let i = 1; i < n; i++) {
      x.lineWidth = 8; x.strokeStyle = TINTA; x.setLineDash(i <= S.sala ? [] : [1, 12]); x.beginPath(); x.moveTo(px(i - 1), py(i - 1)); x.lineTo(px(i), py(i)); x.stroke();
      if (i <= S.sala) { x.lineWidth = 3; x.strokeStyle = '#35d46a'; x.stroke(); }
    }
    x.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const r = i === n - 1 ? 24 : 20;
      circ(x, px(i), py(i), r, i < S.sala ? '#35d46a' : i === S.sala ? '#fff' : '#d8cec0'); x.lineWidth = 3; x.strokeStyle = TINTA; x.stroke();
      x.save(); x.translate(px(i), py(i) + 1);
      if (i > S.sala) x.globalAlpha = i === n - 1 ? .75 : .45;
      dibujaJefe(x, i, r * .56, 0); x.restore();
      if (i === S.sala) { // vida del jefe actual en anillo
        const f = 1 - jefe.hp / jefe.max;
        x.lineWidth = 9; x.strokeStyle = TINTA; x.beginPath(); x.arc(px(i), py(i), r + 5, 0, TAU); x.stroke();
        x.lineWidth = 5; x.strokeStyle = '#ffcf1f'; x.beginPath(); x.arc(px(i), py(i), r + 5, -1.57, -1.57 + TAU * f * clamp((t - .3) / .7, 0, 1)); x.stroke();
        dibujaCometa(x, px(i) - r + 2, py(i) - r - 2 + Math.sin(t * 5) * 3, 7, 1, .7, t, true);
      } else if (i < S.sala) { x.lineWidth = 4; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(px(i) + 8, py(i) + 14); x.lineTo(px(i) + 13, py(i) + 19); x.lineTo(px(i) + 22, py(i) + 8); x.stroke(); }
      else if (i < n - 1) { redondo(x, px(i) + 6, py(i) + 8, 14, 11, 3); esmalte(x, '#ffcf1f', 2); x.lineWidth = 2.5; x.beginPath(); x.arc(px(i) + 13, py(i) + 8, 4, Math.PI, 0); x.stroke(); }
    }
  }

  // ----- tienda -----
  const abierta = (m) => !m.cond || niv(m.id) > 0 || (m.cond.sala != null ? S.sala >= m.cond.sala : S.rotos >= m.cond.rotos);
  const condicion = (m) => (m.cond.sala != null ? `Llega a sala ${m.cond.sala + 1}` : `Rompe ${m.cond.rotos}`);
  const avance = (m) => (m.cond.sala != null ? clamp((S.sala + (1 - jefe.hp / jefe.max)) / m.cond.sala, 0, 1) : clamp(S.rotos / m.cond.rotos, 0, 1));

  function tienda() {
    if (fase !== 'resultado') return;
    // las monedas vuelan al monedero
    fase = 'tienda'; anim.cara = anim.mapa = anim.cifra = null; avisoUI.hidden = true;
    capa.innerHTML = '';
    const cima = el('div', 'rebote-cima');
    anim.monedero = el('div', 'rebote-cartera rebote-pieza', '<i class="rebote-moneda"></i><span></span>');
    cima.append(anim.monedero);
    const caja = el('div', 'rebote-cartas rebote-col');
    MEJORAS.forEach((m, i) => {
      const b = el('button'); b.dataset.id = m.id; b.style.animationDelay = i * 35 + 'ms';
      b.onclick = () => toca(m);
      caja.append(b); pintaCarta(b, m);
    });
    const jugar = el('button', 'rebote-grande rebote-col', `¡Jugar ronda ${S.ronda + 1}!`);
    jugar.onclick = () => { if (fase !== 'tienda') return; audio(); tono(440, .15, 'square', .25, 880); nuevaRonda(); guardaRonda(); };
    capa.append(cima, caja, jugar);
    capa.style.animation = 'none'; void capa.offsetWidth; capa.style.animation = '';
    saldo();
    if (!calma) for (let i = 0; i < 8; i++) {
      const c = el('i', 'rebote-moneda rebote-vuela'); raiz.append(c);
      const x = W / 2 + rnd(-80, 80), y = H * .55 + rnd(-60, 60);
      const a = c.animate([{ transform: `translate(${x}px,${y}px) scale(1.3)` }, { transform: `translate(${W / 2 - 50}px,18px) scale(.9)` }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.5,-.3,.8,1)', fill: 'backwards' });
      a.onfinish = () => { c.remove(); tono(1100 + i * 90, .06, 'square', .12); };
    }
  }
  const saldo = () => { anim.monedero.lastChild.textContent = corto(S.monedas); };
  function pintaCarta(b, m) {
    const n = niv(m.id), tope = n >= m.p.length, ab = abierta(m), precio = m.p[n], puede = ab && !tope && S.monedas >= precio;
    b.className = 'rebote-carta ' + (!ab ? 'rebote-cerrada' : tope ? 'rebote-llena' : puede ? 'rebote-puede' : 'rebote-falta');
    let pie;
    if (!ab) pie = `<i class="rebote-lleno" style="width:${avance(m) * 100}%"></i><span>${m.cond.rotos ? `${S.rotos} de ${m.cond.rotos} rotos` : condicion(m)}</span>`;
    else if (tope) pie = '<span>¡Al máximo!</span>';
    else if (puede) pie = `<span>Comprar <i class="rebote-moneda"></i>${corto(precio)}</span>`;
    else pie = `<i class="rebote-lleno" style="width:${clamp(S.monedas / precio, 0, 1) * 100}%"></i><span>Faltan <i class="rebote-moneda"></i>${corto(precio - S.monedas)}</span>`;
    const ahora = m.ef(n), luego = tope ? '' : m.ef(n + 1);
    b.innerHTML = `<div class="rebote-alto"><span class="rebote-ico"></span><div><b>${m.n}</b><span class="rebote-ef">${ahora}${tope ? '' : `<u>→ ${corto2(luego, ahora)}</u>`}</span></div></div><div class="rebote-marcas">${m.p.map((_, i) => `<s class="${i < n ? 'rebote-si' : ''}"></s>`).join('')}</div><div class="rebote-precio">${pie}</div>`;
    const ic = lienzo(144, 144), x = ic.getContext('2d'); x.translate(72, 72); x.scale(2, 2); icono(x, m, 0, !ab);
    b.querySelector('.rebote-ico').replaceWith(ic);
    b.setAttribute('aria-label', `${m.n}: ${m.ex} ${!ab ? 'Bloqueada, ' + condicion(m) : tope ? 'Al máximo' : 'Precio ' + precio}`);
  }
  // «Cometas 1 → 2»: en la segunda línea basta con lo que cambia
  const corto2 = (luego, ahora) => { const a = ahora.split(' '), l = luego.split(' '); return a.length > 1 && a[0] === l[0] ? l.slice(1).join(' ') : luego; };
  const abajoEs = (b) => b.offsetTop + b.offsetHeight / 2 > H / 2;
  function toca(m) {
    if (fase !== 'tienda') return;
    const b = capa.querySelector(`[data-id="${m.id}"]`), n = niv(m.id), precio = m.p[n];
    if (!abierta(m) || precio == null || S.monedas < precio) {
      tono(160, .12, 'square', .2, 110);
      b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }], 220);
      explica(!abierta(m) ? `${m.ex} Se abre: ${m.cond.sala != null ? `llega a la sala ${m.cond.sala + 1}` : `rompe ${m.cond.rotos} cristales (llevas ${S.rotos})`}.` : precio == null ? `${m.n} ya está al máximo.` : `${m.ex} Te faltan ${corto(precio - S.monedas)} monedas.`, abajoEs(b));
      return;
    }
    S.monedas -= precio; S.up[m.id] = n + 1; guardar(); audio();
    tono(523, .12, 'square', .25); tono(784, .18, 'square', .25, 0, .09); tono(1047, .25, 'triangle', .3, 0, .18); vibra(30);
    saldo();
    for (const o of MEJORAS) { const x = capa.querySelector(`[data-id="${o.id}"]`); x.style.animation = 'none'; pintaCarta(x, o); }
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-2deg)' }, { transform: 'scale(.96) rotate(1deg)' }, { transform: 'scale(1)' }], 380);
    anim.demo = b.querySelector('canvas'); anim.demoM = m; anim.demoT = 0;
    explica(`¡${m.n}! ${m.ef(n)} → ${m.ef(n + 1)}`, abajoEs(b));
  }
  const guardaRonda = () => { S.ronda--; guardar(); S.ronda++; }; // la ronda cuenta al terminarla

  // ----- pintado -----
  function pinta() {
    const s = SALAS[S.sala];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(fondo, 0, 0, W, H);
    if (fase === 'resultado' || fase === 'tienda') return;
    if (sacude > .4 && !calma) g.translate(rnd(-sacude, sacude), rnd(-sacude, sacude));
    if (!jefe.muerto) {
      const q = jefe.r * 3 * (1 + Math.max(0, jefe.golpe) * .5);
      g.drawImage(jefeSpr[jefe.etapa], jefe.x - q / 2, jefe.y - q / 2 + Math.sin(reloj * 2.1) * 3, q, q);
    }
    for (const o of objs) {
      if (!o.on) continue;
      const crece = o.nace > 0 ? Math.max(.1, 1 - o.nace / .3) : 1;
      const q = o.r * 3 * crece * (1 + Math.max(0, o.golpe) * 1.4 + (o.k >= 3 ? Math.sin(reloj * 6 + o.fase) * .06 : 0));
      const d = o.max > 1 ? Math.min(2, Math.ceil((1 - o.hp / o.max) * 2)) : 0;
      g.drawImage(sprites[o.k][o.col][d], o.x - q / 2, o.y - q / 2 + Math.sin(reloj * 2 + o.fase) * 1.5, q, q);
    }
    // estelas
    g.lineCap = 'round';
    for (const c of cometas) {
      if (!c.on) continue;
      const r = radioCometa(c);
      g.strokeStyle = c.vida > 0 ? '#ff5ab4' : gigante > 0 ? '#9b5de5' : '#ff8a00';
      let ax = c.x, ay = c.y;
      for (let k = 0, sal = c.vida > 0 || c.i ? 5 : 2; k < 15; k += sal) {
        const j = (c.ir - k + 16) % 16, x = c.rastro[j * 2], y = c.rastro[j * 2 + 1], f = 1 - k / 16;
        g.globalAlpha = f * .7; g.lineWidth = r * 1.6 * f;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(x, y); g.stroke(); ax = x; ay = y;
      }
    }
    g.globalAlpha = 1;
    for (const o of ondas) if (o.t > 0) {
      const f = 1 - o.t / .3;
      g.globalAlpha = 1 - f * .8; g.strokeStyle = o.c; g.lineWidth = 2 + 10 * (1 - f); g.beginPath(); g.arc(o.x, o.y, o.r * (.3 + f * .7), 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
    for (const o of rayos) if (o.t > 0) {
      g.beginPath(); g.moveTo(o.x1, o.y1);
      for (let i = 1; i < 5; i++) g.lineTo(o.x1 + (o.x2 - o.x1) * i / 5 + rnd(-12, 12), o.y1 + (o.y2 - o.y1) * i / 5 + rnd(-12, 12));
      g.lineTo(o.x2, o.y2);
      g.lineJoin = 'round'; g.strokeStyle = TINTA; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#ffd60a'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
    }
    for (const a of astillas) if (a.t > 0) { circ(g, a.x, a.y, 5, TINTA); circ(g, a.x, a.y, 3, '#8ff5ff'); }
    for (const p of P) if (p.v) {
      const q = p.r * Math.min(1, p.t / p.d * 1.6);
      g.fillStyle = p.c;
      if (p.k) g.fillRect(p.x - q, p.y - q, q * 2, q * 1.4); else { g.beginPath(); g.arc(p.x, p.y, q, 0, TAU); g.fill(); }
    }
    const pr = principal();
    if (ap.on && fase === 'juego') pintaPunteria(pr);
    for (const c of cometas) {
      if (!c.on) continue;
      let dx = c.vx, dy = c.vy;
      if (c.vida > 0) {
        const q = 70 * esc; g.save(); g.translate(c.x, c.y); g.rotate(Math.atan2(dy, dx)); g.drawImage(mini, -46 * esc, -q / 2, q, q); g.restore(); continue;
      }
      g.globalAlpha = gigante > 0 && c !== pr ? .55 : 1;
      if (ap.on && c.vida < 0) { const t = calculaTiro(); if (t.ok) { dx = t.dx; dy = t.dy; } else { dx = ap.x - c.x; dy = ap.y - c.y; } } // mira hacia el dedo
      else if (Math.hypot(dx, dy) < 40) { dx = .2; dy = -1; }
      dibujaCometa(g, c.x, c.y, radioCometa(c), dx, dy, reloj, c.vida < 0, gigante > 0 && c.vida < 0, ap.on ? 0 : susto > 0 ? 2 : alegre > 0 || combo >= 8 ? 1 : 0);
    }
    g.globalAlpha = 1;
    if (fase === 'juego') { // anillo de carga
      const R = radioCometa(pr) * 1.14 + 8;
      g.lineWidth = 8; g.strokeStyle = TINTA; g.beginPath(); g.arc(pr.x, pr.y, R, 0, TAU); g.stroke();
      g.lineWidth = 4; g.strokeStyle = carga >= .98 ? (Math.sin(reloj * 14) > 0 ? '#fff' : '#ffd60a') : '#35c8ff';
      g.beginPath(); g.arc(pr.x, pr.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * carga); g.stroke();
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (combo >= 4 && fase === 'juego' && !ap.on) rotulo(g, '×' + coma(mult()), clamp(pr.x + 34, 30, W - 30), Math.max(arriba + 16, pr.y - 30), 19 + Math.min(combo, 40) * .2, combo >= 20 ? '#ff9be6' : '#fff');
    for (const t of textos) if (t.t > 0) { g.globalAlpha = Math.min(1, t.t * 3); rotulo(g, t.s, t.x, t.y, t.px, t.c, W - 20); }
    g.globalAlpha = 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (destello > 0 && !calma) { g.globalAlpha = Math.min(.4, destello); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    pintaMarcador(s);
    if (!empezado && fase === 'juego') pintaMano(pr);
  }
  function pintaPunteria(c) {
    const t = calculaTiro(); if (!t.ok) return;
    const r = radioCometa(c), dmg = danoBase() + (carga >= .98 ? 1 : 0);
    let x = c.x, y = c.y, dx = t.dx, dy = t.dy, rebotes = 0, golpes = 0, d = 0;
    const largo = 640 * esc * (.6 + .4 * carga), pas = 7;
    g.lineWidth = 2; g.strokeStyle = TINTA; g.fillStyle = carga >= .98 ? '#ffd60a' : '#fff';
    while (d < largo && rebotes < 3 && golpes < 4) {
      x += dx * pas; y += dy * pas; d += pas;
      if (x < r || x > W - r) { dx = -dx; rebotes++; x = clamp(x, r, W - r); }
      if (y < arriba + r || y > H - r - 16) { dy = -dy; rebotes++; y = clamp(y, arriba + r, H - r - 16); }
      if (d % 21 === 0) { g.beginPath(); g.arc(x, y, 5.5 - 2.5 * d / largo, 0, TAU); g.fill(); g.stroke(); }
      if (!jefe.muerto && Math.hypot(x - jefe.x, y - jefe.y) < jefe.r + r) { marca(jefe.x, jefe.y, jefe.r); break; }
      let chocado = null;
      for (const o of objs) if (o.on && Math.abs(o.x - x) < o.r + r && Math.abs(o.y - y) < o.r + r && Math.hypot(o.x - x, o.y - y) < o.r * .95 + r) { chocado = o; break; }
      if (chocado) {
        marca(chocado.x, chocado.y, chocado.r); golpes++; g.strokeStyle = TINTA; g.lineWidth = 2;
        if (chocado.hp > dmg) break;
        const salto = Math.ceil(chocado.r * 2 / pas) * pas; d += salto; x += dx * salto; y += dy * salto;
      }
    }
    g.strokeStyle = '#2a1840aa'; g.lineWidth = 5; g.setLineDash([2, 10]);
    g.beginPath(); g.moveTo(ap.x0, ap.y0); g.lineTo(ap.x, ap.y); g.stroke(); g.setLineDash([]);
    circ(g, ap.x0, ap.y0, 7, '#2a184066'); circ(g, ap.x, ap.y, 22, '#ffffffaa'); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke();
  }
  function marca(x, y, r) {
    g.beginPath(); g.arc(x, y, r + 8, 0, TAU); g.lineWidth = 6; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
  }
  function pastilla(x, y, w, h, c) { redondo(g, x, y + 4, w, h, h / 2); g.fillStyle = TINTA; g.fill(); redondo(g, x, y, w, h, h / 2); esmalte(g, c); }
  function pintaMarcador(s) { // tres datos: meta, monedas, tiempo
    const x0 = 62, an = W - x0 - 62, f = clamp(jefe.hp / jefe.max, 0, 1);
    g.textBaseline = 'middle'; g.textAlign = 'center';
    redondo(g, x0, 11, an, 44, 16); g.fillStyle = TINTA; g.fill(); redondo(g, x0, 7, an, 44, 16); esmalte(g, '#fff');
    g.fillStyle = TINTA; g.font = `15px ${FUENTE}`; g.fillText(jefe.muerto ? '¡Roto!' : `Rompe ${s.obj}`, x0 + an / 2, 19, an - 16);
    redondo(g, x0 + 8, 30, an - 16, 14, 7); g.fillStyle = '#e6dccd'; g.fill();
    if (f > 0) { redondo(g, x0 + 8, 30, Math.max(14, (an - 16) * f), 14, 7); g.fillStyle = s.jc; g.fill(); }
    redondo(g, x0 + 8, 30, an - 16, 14, 7); g.lineWidth = 2; g.strokeStyle = TINTA; g.stroke();
    const wm = 122;
    pastilla(10, 62, wm, 32, '#fff');
    circ(g, 27, 78, 11, '#ffcf1f'); g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke(); circ(g, 27, 78, 5, '#ffe878');
    g.textAlign = 'left'; g.fillStyle = TINTA; g.font = `19px ${FUENTE}`; g.fillText(corto(ganado), 44, 79, wm - 42);
    const apura = tiempo < 8 && empezado;
    pastilla(W - 88, 62, 78, 32, apura ? '#ff4757' : '#fff');
    g.textAlign = 'center';
    circ(g, W - 70, 78, 10, '#e6dccd'); g.beginPath(); g.moveTo(W - 70, 78); g.arc(W - 70, 78, 10, -1.57, -1.57 + TAU * clamp(tiempo / DURACION, 0, 1)); g.fillStyle = apura ? '#fff' : '#35c8ff'; g.fill(); g.beginPath(); g.arc(W - 70, 78, 10, 0, TAU); g.lineWidth = 2.5; g.stroke();
    g.fillStyle = apura ? '#fff' : TINTA; g.fillText(Math.max(0, Math.ceil(tiempo)) + ' s', W - 35, 79);
    if (avisoT > 0 && empezado) { g.globalAlpha = Math.min(1, avisoT * 2); rotulo(g, aviso, W / 2, H * .66, 26, '#fff', W - 24); g.globalAlpha = 1; }
  }
  function pintaMano(c) {
    if (ap.on) return;
    const f = (reloj % 1.5) / 1.5, k = clamp(f * 1.6, 0, 1), x = c.x + k * 18, y = Math.min(H - 62, c.y + 34 + k * 64);
    g.textAlign = 'center';
    rotulo(g, 'Arrastra y suelta', W / 2, c.y - 84, 30, '#ffd60a', W - 20);
    rotulo(g, '¡rompe todo el cristal!', W / 2, c.y - 54, 19, '#fff', W - 20);
    g.strokeStyle = TINTA; g.lineWidth = 6; g.setLineDash([2, 11]); g.beginPath(); g.moveTo(c.x, c.y + 32); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(x, y); g.rotate(-.3);
    redondo(g, -7, -2, 15, 34, 7); esmalte(g, '#fff'); redondo(g, -15, 20, 36, 32, 13); esmalte(g, '#fff');
    g.restore();
  }

  // ----- bucle -----
  let raf = 0, antes = 0, vivo = true;
  function cuadro(t) {
    if (!vivo) return;
    raf = requestAnimationFrame(cuadro);
    const dt = antes ? Math.min(.05, (t - antes) / 1000) : .016; antes = t;
    if (fase === 'resultado') { pintaResultado(dt); return; }
    if (fase === 'tienda') {
      if (anim.demo) { anim.demoT += dt; const x = anim.demo.getContext('2d'); x.setTransform(2, 0, 0, 2, 72, 72); icono(x, anim.demoM, anim.demoT > 1.6 ? 0 : (anim.demoT / .8) % 1, false); if (anim.demoT > 1.6) anim.demo = null; }
      return;
    }
    paso(dt);
    pinta();
    sumaDt += dt; // si el celular no llega, se baja la nitidez en la siguiente ronda
    if (++marcos >= 120) { if (sumaDt / marcos > .024 && dpr > 1.25) { tope = Math.max(1.25, dpr - .375); mide(); } marcos = sumaDt = 0; }
  }
  const visible = () => {
    cancelAnimationFrame(raf); antes = 0; ap.on = false;
    if (document.hidden) ac?.suspend(); else { if (!S.mudo) ac?.resume(); raf = requestAnimationFrame(cuadro); }
  };
  document.addEventListener('visibilitychange', visible);
  const ro = new ResizeObserver(() => { const b = raiz.getBoundingClientRect(); if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) { mide(); if (fase !== 'juego') pinta(); } });

  mide(); ro.observe(raiz); nuevaRonda(); raf = requestAnimationFrame(cuadro);

  const proto = {
    estado: () => ({
      fase, ronda: S.ronda, tiempo, monedas: S.monedas, ganado, sala: S.sala, jefeHp: jefe.hp, jefeMax: jefe.max, mejoras: { ...S.up }, combo, comboMax, carga, ultimo, gano: S.gano, rotosTotal: S.rotos, record: S.record, W, H,
      cometas: cometas.filter((c) => c.on).map((c) => ({ x: c.x, y: c.y, v: Math.hypot(c.vx, c.vy), temp: c.vida > 0 })),
      objetos: objs.filter((o) => o.on).map((o) => ({ x: o.x, y: o.y, k: o.k })), jefe: { x: jefe.x, y: jefe.y },
    }),
    saltarRonda: () => { if (fase === 'juego' || fase === 'cierre') { resultados(); pinta(); } },
    darMonedas: (n) => { S.monedas += n; guardar(); if (fase === 'tienda') { saldo(); for (const m of MEJORAS) pintaCarta(capa.querySelector(`[data-id="${m.id}"]`), m); } },
    avanzar: (seg) => { for (let i = Math.round(seg * 60); i > 0 && (fase === 'juego' || fase === 'cierre'); i--) paso(1 / 60); if (fase === 'resultado') pinta(); },
  };
  window.__proto = proto;

  return function cerrar() {
    vivo = false; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(avisoId);
    document.removeEventListener('visibilitychange', visible);
    cv.removeEventListener('pointerdown', abajo); cv.removeEventListener('pointermove', mueve);
    cv.removeEventListener('pointerup', suelta); cv.removeEventListener('pointercancel', anula); cv.removeEventListener('contextmenu', sinMenu);
    ac?.close(); ac = null;
    if (window.__proto === proto) delete window.__proto;
    raiz.remove();
  };
}

export default { nombre: 'Cometa Travieso', frase: 'Lánzalo y destroza el taller de cristal', fondo: '#2a1840', portada, mount };
