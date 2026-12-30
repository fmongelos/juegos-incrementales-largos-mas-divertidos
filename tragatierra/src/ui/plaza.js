// La Plaza pintada: cada tendero en su puesto con el cartel bajo sus pies y la ruleta en medio.
// Lo cerrado va tapiado; arriba, una línea por cada puesto que abre pronto.
import { el, boton, marco, pic, ic, barra, repinta } from './componentes.js';
import { pintaEscena, marco as encaje, ZONAS } from '../arte/escenas.js';
import { tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { alCargar, imagen } from '../arte/imagenes.js';
import { icono } from '../arte/iconos.js';
import { puestos } from '../meta/progreso.js';
import { tabla } from '../meta/ruleta.js';

const NOMBRE = { taller: 'Taller', nidal: 'Nidal', armeria: 'Armería', ruleta: 'Ruleta', mascotas: 'Mascotas', bazar: 'Bazar', sastreria: 'Sastrería' };
const DESTINO = { taller: ['mejoras'], nidal: ['equipo', { pestana: 'aliados' }], armeria: ['armeria'], ruleta: ['ruleta'], mascotas: ['mascotas'], bazar: ['bazar'], sastreria: ['sastreria'] };
// tres alturas, de dos en dos, con la ruleta entre las de en medio y las de abajo
const SITIO = ['bazar', 'sastreria', 'taller', 'nidal', 'mascotas', 'armeria'];

// puesto cerrado: el mismo puesto de la pintura, a oscuras y con candado
function cerrado(g, x, pies, alto, i) {
  const img = imagen('plaza'), w = alto * 1.2, h = alto * 0.95, [fx, fy, fw, fh] = ZONAS.plaza.puestos[i % 2 ? 5 : 2].toque;
  g.save(); g.beginPath(); g.roundRect(x - w / 2, pies - h, w, h, [w * 0.45, w * 0.45, 10, 10]); g.clip();
  if (img) g.drawImage(img, fx * img.width, fy * img.height, fw * img.width, fh * img.height, x - w / 2, pies - h, w, h);
  else { g.fillStyle = '#6a4030'; g.fillRect(x - w / 2, pies - h, w, h); }
  g.fillStyle = 'rgba(20,5,42,.66)'; g.fillRect(x - w / 2, pies - h, w, h);
  g.restore();
  icono(g, 'est_candado', x, pies - h * 0.45, alto * 0.38);
}

// el tendero recibe la luz de la plaza: cálido arriba, en sombra abajo
const tela = new Map();
function alumbrado(g, x, pies, alto, t, id) {
  const L = Math.ceil(alto * 1.5), k = g.getTransform().a || 1;
  let c = tela.get(id);
  if (!c || c.width !== Math.ceil(L * k)) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(L * k); tela.set(id, c); }
  const q = c.getContext('2d');
  q.setTransform(k, 0, 0, k, 0, 0); q.clearRect(0, 0, L, L);
  tendero(q, L / 2, L * 0.55, alto * 1.12, t, { id });
  q.globalCompositeOperation = 'source-atop';
  const gr = q.createLinearGradient(0, L * 0.15, L * 0.3, L * 0.95); gr.addColorStop(0, 'rgba(255,196,110,.16)'); gr.addColorStop(0.55, 'rgba(80,30,40,.12)'); gr.addColorStop(1, 'rgba(30,8,40,.45)');
  q.fillStyle = gr; q.fillRect(0, 0, L, L);
  q.globalCompositeOperation = 'source-over';
  g.drawImage(c, x - L / 2, pies - alto * 0.5 - L * 0.55, L, L);
}

let lienzo = null;
alCargar((id) => { if (id === 'plaza' && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app) {
  marco(raiz, app, { titulo: 'La Plaza', clase: 'pintada', cuerpo: [] });
  const cuerpo = raiz.querySelector('.cuerpo'), W = cuerpo.clientWidth, H = cuerpo.clientHeight;
  const lista = puestos(app.perfil), de = (id) => lista.find((x) => x.id === id);
  const sectores = tabla(app.perfil).map((s) => ({ tipo: s.sector, p: s.ahora / 100 }));
  const cerrados = lista.filter((s) => !s.abierto).sort((a, b) => (b.avance || 0) - (a.avance || 0)).slice(0, H < 480 ? 1 : 2);
  const arriba = cerrados.length ? cerrados.length * 40 + 12 : 8;

  // rejilla propia: el fondo pintado se desplaza detrás; los puestos no se pisan nunca
  const fila = (H - arriba) / 3, alto = Math.min(fila - 30, W * 0.34, 150);
  const sitios = SITIO.map((id, i) => ({ id, x: i % 2 ? W - W * 0.22 : W * 0.22, pies: arriba + fila * ((i / 2) | 0) + Math.max(alto, fila - 30) }));
  const R = Math.min(W * 0.17, fila * 0.55), rx = W / 2, ry = arriba + fila * 2;
  const m = encaje('plaza', W, H), dy = Math.min(0, Math.max(H - m.al - m.y, -H * 0.12));

  lienzo = pic(W, H, (g, w, h, t) => {
    g.fillStyle = ZONAS.plaza.fondo; g.fillRect(0, 0, W, H);
    g.save(); g.translate(0, dy); pintaEscena(g, 'plaza', W, H, t); g.restore();
    g.fillStyle = '#14052a40'; g.fillRect(0, 0, W, H);
    sitios.forEach(({ id, x, pies }, i) => {
      const s = de(id);
      // tarima bajo cada puesto: da suelo a quien esté en el aire
      g.fillStyle = '#1d0926b0'; g.beginPath(); g.ellipse(x, pies, alto * 0.62, alto * 0.14, 0, 0, Math.PI * 2); g.fill();
      if (s?.abierto) alumbrado(g, x, pies, alto, t + i * 1.3, id);
      else cerrado(g, x, pies, alto, i);
    });
    const rueda = de('ruleta');
    ruleta(g, rx, ry - R * 0.15, R, t, { ang: rueda?.abierto ? t * 0.35 : 0, sectores });
  }, { vivo: true });

  const toque = (id, x, y, w, h) => {
    const s = de(id);
    const b = boton([el('span', { class: 'cartel' }, s.abierto ? NOMBRE[id] : [ic('est_candado', 16), NOMBRE[id]]), s.aviso ? el('span', { class: 'globo' }, String(s.aviso).split(' ')[0]) : null],
      () => (s.abierto ? app.abrir(...DESTINO[id]) : app.avisa(s.falta)), 'llano sitio');
    b.setAttribute('aria-label', NOMBRE[id] + (s.abierto ? (s.aviso ? ', ' + s.aviso : '') : ', cerrado: ' + s.falta));
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    return b;
  };
  const ancho = Math.min(W * 0.38, 150);
  cuerpo.append(el('div', { class: 'casa', style: `height:${H}px` }, lienzo,
    sitios.map(({ id, x, pies }) => de(id) && toque(id, x - ancho / 2, pies - alto, ancho, alto + 28)),
    de('ruleta') ? toque('ruleta', rx - R, ry - R * 1.15, R * 2, R * 2 + 28) : null,
    cerrados.length ? el('div', { class: 'proximos' }, cerrados.map((s) => el('div', { onclick: () => app.avisa(s.falta) }, el('strong', {}, NOMBRE[s.id]), barra(s.avance || 0, s.falta)))) : null));
}
