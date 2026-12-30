// La Plaza pintada: cada tendero en su puesto y la ruleta en el pozo. Lo cerrado va tapiado, con lo que falta.
import { el, boton, marco, pic, ic, barra, repinta } from './componentes.js';
import { ZONAS, pintaEscena, pintaCerrado, marco as encaje } from '../arte/escenas.js';
import { tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { imagen, alCargar } from '../arte/imagenes.js';
import { puestos } from '../meta/progreso.js';
import { tabla } from '../meta/ruleta.js';

const NOMBRE = { taller: 'Taller', nidal: 'Nidal', armeria: 'Armería', ruleta: 'Ruleta', mascotas: 'Mascotas', bazar: 'Bazar', sastreria: 'Sastrería' };
const DESTINO = { taller: ['mejoras'], nidal: ['equipo', { pestana: 'aliados' }], armeria: ['armeria'], ruleta: ['ruleta'], mascotas: ['mascotas'], bazar: ['bazar'], sastreria: ['sastreria'] };
// orden de los seis puestos de la pintura: dos arriba en las repisas y cuatro en la plaza
const SITIO = ['bazar', 'sastreria', 'taller', 'nidal', 'mascotas', 'armeria'];

let lienzo = null;
alCargar((id) => { if (id === 'plaza' && lienzo?.isConnected) repinta(lienzo); });

export function monta(raiz, app) {
  marco(raiz, app, { titulo: 'La Plaza', clase: 'pintada', cuerpo: [] });
  const cuerpo = raiz.querySelector('.cuerpo'), W = cuerpo.clientWidth, H = cuerpo.clientHeight;
  const lista = puestos(app.perfil), de = (id) => lista.find((x) => x.id === id), rueda = de('ruleta');
  const sectores = tabla(app.perfil).map((s) => ({ tipo: s.sector, p: s.ahora / 100 }));
  const Z = ZONAS.plaza, m0 = encaje('plaza', W, H);
  // en pantallas cortas se sube la pintura para que los puestos de abajo y el pozo queden enteros
  const dy = Math.max(-Math.max(0, m0.al - H) / 2, Math.min(0, H - (m0.y + 0.905 * m0.al)));
  const m = { ...m0, y: m0.y + dy, P: (fx, fy) => [m0.x + fx * m0.an, m0.y + dy + fy * m0.al], R: (r) => { const q = m0.R(r); return { ...q, y: q.y + dy }; } };
  const rx = m.x + Z.rueda.x * m.an, base = m.y + Z.rueda.base * m.al, R = (Z.rueda.diametro * m.an) / 2;

  lienzo = pic(W, H, (g, w, h, t) => {
    g.fillStyle = Z.fondo; g.fillRect(0, 0, W, H);
    g.save(); g.translate(0, dy); pintaEscena(g, 'plaza', W, H, t); g.restore();
    SITIO.forEach((id, i) => {
      const s = de(id), p = Z.puestos[i], [x, y] = m.P(p.x, p.base), alto = m.al * p.tam;
      if (s?.abierto) tendero(g, Math.min(W - alto * 0.6, Math.max(alto * 0.6, x)), y - alto * 0.5, alto * 1.15, t + i * 1.3, { id });
      else pintaCerrado(g, m, p);
    });
    ruleta(g, rx, base - R * 0.9, R, t, { ang: rueda?.abierto ? t * 0.35 : 0, sectores });
  }, { vivo: true });

  const toque = (id, x, y, w, h) => {
    const s = de(id);
    const b = boton([el('span', { class: 'cartel' }, s.abierto ? NOMBRE[id] : [ic('est_candado', 16), NOMBRE[id]]), s.aviso ? el('span', { class: 'globo' }, String(s.aviso).split(' ')[0]) : null],
      () => (s.abierto ? app.abrir(...DESTINO[id]) : app.avisa(s.falta)), 'llano sitio');
    // el cartel de un puesto pegado al borde se alinea hacia dentro
    const medio = x + Math.max(52, w) / 2;
    if (medio < 56 || medio > W - 56) Object.assign(b.firstChild.style, medio < 56 ? { left: '0', transform: 'none' } : { left: 'auto', right: '0', transform: 'none' });
    b.setAttribute('aria-label', NOMBRE[id] + (s.abierto ? (s.aviso ? ', ' + s.aviso : '') : ', cerrado: ' + s.falta));
    Object.assign(b.style, { left: Math.min(x, W - Math.max(52, w) - 4) + 'px', top: y + 'px', width: Math.max(52, w) + 'px', height: Math.max(56, h) + 'px' });
    return b;
  };
  const cerrados = lista.filter((s) => !s.abierto).sort((a, b) => (b.avance || 0) - (a.avance || 0));
  cuerpo.append(el('div', { class: 'casa', style: `height:${H}px` }, lienzo,
    SITIO.map((id, i) => { const t = m.R(Z.puestos[i].toque); return de(id) && toque(id, t.x, t.y, t.w, t.h + 12); }),
    rueda ? toque('ruleta', rx - R * 1.2, base - R * 2.1, R * 2.4, R * 2.4) : null,
    // en la bóveda, vacía en la pintura: qué puesto se abre antes y cuánto falta
    cerrados.length ? el('div', { class: 'proximos' }, cerrados.slice(0, H < 480 ? 1 : 2).map((s) => el('div', {}, el('strong', {}, `${NOMBRE[s.id]} abre pronto`), el('small', {}, s.falta), barra(s.avance || 0)))) : null));
}
