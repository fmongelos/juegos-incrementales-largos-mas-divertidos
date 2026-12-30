// La Plaza pintada: cada tendero en su puesto con el cartel bajo sus pies y la ruleta en medio.
// Lo cerrado va tapiado; arriba, una línea por cada puesto que abre pronto.
import { el, boton, marco, pic, ic, barra, repinta } from './componentes.js';
import { pintaEscena, marco as encaje, ZONAS } from '../arte/escenas.js';
import { tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { alCargar } from '../arte/imagenes.js';
import { superficie } from '../arte/materiales.js';
import { icono } from '../arte/iconos.js';
import { puestos } from '../meta/progreso.js';
import { tabla } from '../meta/ruleta.js';

const NOMBRE = { taller: 'Taller', nidal: 'Nidal', armeria: 'Armería', ruleta: 'Ruleta', mascotas: 'Mascotas', bazar: 'Bazar', sastreria: 'Sastrería' };
const DESTINO = { taller: ['mejoras'], nidal: ['equipo', { pestana: 'aliados' }], armeria: ['armeria'], ruleta: ['ruleta'], mascotas: ['mascotas'], bazar: ['bazar'], sastreria: ['sastreria'] };
// tres alturas, de dos en dos, con la ruleta entre las de en medio y las de abajo
const SITIO = ['bazar', 'sastreria', 'taller', 'nidal', 'mascotas', 'armeria'];

// puesto cerrado: mostrador con tejadillo, dos tablones cruzados y candado
function tapiado(g, x, pies, alto) {
  const w = alto * 1.05, h = alto * 0.78;
  superficie(g, 'madera', Math.round(x - w / 2), Math.round(pies - h), Math.round(w), Math.round(h), { radio: 10, semilla: 7 });
  g.fillStyle = '#14052a80'; g.beginPath(); g.roundRect(x - w * 0.4, pies - h * 0.86, w * 0.8, h * 0.72, 8); g.fill();
  g.lineCap = 'round';
  for (const s of [1, -1]) for (const [grosor, color] of [[alto * 0.15, '#1d0926'], [alto * 0.1, '#b0723a']]) {
    g.lineWidth = grosor; g.strokeStyle = color; g.beginPath(); g.moveTo(x - w * 0.42, pies - h * (0.5 + 0.3 * s)); g.lineTo(x + w * 0.42, pies - h * (0.5 - 0.3 * s)); g.stroke();
  }
  icono(g, 'est_candado', x, pies - h * 0.5, alto * 0.42);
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
      if (s?.abierto) tendero(g, x, pies - alto * 0.5, alto * 1.12, t + i * 1.3, { id });
      else tapiado(g, x, pies, alto);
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
