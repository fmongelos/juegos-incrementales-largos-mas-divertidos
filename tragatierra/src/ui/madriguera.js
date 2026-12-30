// La Madriguera: la casa en corte, tres cuevas pintadas con quien vive en ellas. Cada sitio es un botón grande.
import { el, boton, marco, pic, ic, repinta } from './componentes.js';
import { cueva, planeta, mesa, ORDEN_MUNDOS } from './dibujos.js';
import { personaje } from '../arte/personajes.js';
import { aliado, huevo } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { tendero } from '../arte/tenderos.js';
import { icono } from '../arte/iconos.js';
import { sombraSuave } from '../arte/materiales.js';
import { imagen, alCargar } from '../arte/imagenes.js';
import * as P from '../meta/progreso.js';
import { avisos } from './sistemas.js';
import { cintaProximo } from './proximo.js';

// cuevas de la pintura en fracciones de la imagen (x, y, ancho, alto)
const SITIOS = {
  mapa: [0.03, 0.04, 0.47, 0.25], equipo: [0.5, 0.04, 0.47, 0.25],
  mejoras: [0.02, 0.37, 0.43, 0.25], misiones: [0.45, 0.37, 0.43, 0.25],
  plaza: [0.05, 0.68, 0.55, 0.27], museo: [0.6, 0.68, 0.37, 0.27],
};

let fondo = null;
alCargar((id) => { if (id === 'madriguera' && fondo?.isConnected) repinta(fondo); });

function engranaje(g) {
  g.translate(16, 16); g.fillStyle = '#fff4e0'; g.strokeStyle = '#1d0926'; g.lineWidth = 2.5; g.lineJoin = 'round';
  g.beginPath(); for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, r = k % 4 < 2 ? 14 : 10; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1d0926'; g.beginPath(); g.arc(0, 0, 4.5, 0, Math.PI * 2); g.fill();
}

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo();
  const n = ORDEN_MUNDOS.indexOf(mundo.id) + 1;
  const puedes = (tipos) => P.catalogo(p, datos).filter((a) => a.estado === 'comprable' && tipos.includes(a.tipo)).length;
  const extra = avisos(app);
  marco(raiz, app, { titulo: 'Madriguera', volver: false, clase: 'madriguera', cuerpo: [] });
  const cuerpo = raiz.querySelector('.cuerpo'), W = cuerpo.clientWidth, hoy = P.eventoDe(p, datos), cinta = cintaProximo(raiz, app), H = cuerpo.clientHeight - (cinta || hoy ? 52 : 0);

  fondo = pic(W, H, (g) => {
    const img = imagen('madriguera');
    if (img) { g.drawImage(img, 0, 0, W, H); return; }
    g.fillStyle = '#7a4a30'; g.fillRect(0, 0, W, H);
    for (const [y, color, s] of [[0.04, '#3a2a6a', 3], [0.37, '#8a4a2a', 7], [0.68, '#6a3a5a', 17]]) { g.save(); g.translate(W * 0.03, H * y); cueva(g, W * 0.94, H * 0.27, color, s); g.restore(); }
  }, { clase: 'casa-fondo' });

  const sitio = (nombre, destino, dibuja, aviso) => {
    const [x, y, a, b] = SITIOS[destino], w = Math.round(W * a), h = Math.round(H * b);
    const bt = boton([pic(w, h, (g, ww, hh, t) => dibuja(g, ww, hh, t), { vivo: true }), el('span', { class: 'cartel' }, nombre), aviso ? el('span', { class: 'globo' }, String(aviso)) : null], () => app.abrir(destino), 'llano sitio');
    bt.setAttribute('aria-label', nombre);
    Object.assign(bt.style, { left: x * 100 + '%', top: y * 100 + '%', width: w + 'px', height: h + 'px' });
    return bt;
  };
  const suelo = (g, x, y, r) => sombraSuave(g, x, y, r, r * 0.35, 0.4);

  cuerpo.append(el('div', { class: 'casa', style: `height:${H}px` }, fondo,
    sitio(`Planetas · ${n}`, 'mapa', (g, w, h, t) => {
      planeta(g, w * 0.56, h * 0.42, Math.min(w, h) * 0.27, t, mundo.id, { despierto: !!p.mundos[mundo.id]?.corazon });
      const u = Math.sin(t * 0.5), x = w * (0.36 + u * 0.16);
      suelo(g, x, h * 0.78, h * 0.16);
      personaje(g, x, h * 0.68 + Math.abs(Math.sin(t * 4)) * -3, h * 0.26, t, { id: p.personaje, ang: Math.cos(t * 0.5) > 0 ? 0 : Math.PI, estado: (t % 6) > 5 ? 'feliz' : 'reposo' });
      if (p.mascota) mascota(g, x - w * 0.2, h * 0.7, h * 0.22, t, { id: p.mascota });
    }),
    sitio('Equipo', 'equipo', (g, w, h, t) => {
      const ids = p.equipo.slice(0, 3);
      if (!ids.length) { suelo(g, w * 0.45, h * 0.76, h * 0.14); huevo(g, w * 0.45, h * 0.63, h * 0.32, t, { mundo: 'huerto', estado: p.huevos.length ? 'tiembla' : '' }); }
      ids.forEach((id, i) => { const x = w * (0.25 + i * 0.24), y = h * (0.66 + (i % 2) * 0.08); suelo(g, x, y + h * 0.1, h * 0.11); aliado(g, x, y, h * 0.3, t + i, { id, ang: Math.PI / 2, nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }); });
    }, puedes(['personaje', 'aliado'])),
    sitio('Mejoras', 'mejoras', (g, w, h, t) => {
      suelo(g, w * 0.55, h * 0.8, h * 0.24);
      tendero(g, w * 0.55, h * 0.56, h * 0.52, t, { id: 'taller' });
    }, puedes(['arbol'])),
    sitio('Misiones', 'misiones', (g, w, h, t) => {
      g.fillStyle = '#c98a4a'; g.strokeStyle = '#1d0926'; g.lineWidth = 3; g.beginPath(); g.roundRect(w * 0.14, h * 0.3, w * 0.72, h * 0.42, 8); g.fill(); g.stroke();
      ['mision_bajar', 'mision_cazar', 'mision_guardian'].forEach((k, i) => { const x = w * (0.3 + i * 0.2), y = h * (0.5 + Math.sin(t * 1.5 + i * 2) * 0.01); g.fillStyle = '#fff4e0'; g.fillRect(x - w * 0.085, y - h * 0.13, w * 0.17, h * 0.26); icono(g, k, x, y, w * 0.16); });
    }, p.fijadas.length ? 0 : '!'),
    sitio('La Plaza', 'plaza', (g, w, h, t) => {
      ['nidal', 'armeria', 'mascotas', 'bazar', 'sastreria'].forEach((id, i) => { const x = w * (0.14 + i * 0.18), y = h * (0.5 + (i % 2) * 0.14); suelo(g, x, y + h * 0.18, h * 0.14); tendero(g, x, y, h * 0.34, t + i, { id }); });
    }, extra.plaza),
    sitio('Museo', 'museo', (g, w, h, t) => {
      suelo(g, w / 2, h * 0.72, w * 0.3);
      mesa(g, w / 2, h * 0.62, w * 0.64);
      icono(g, 'hallazgo', w * 0.36, h * 0.5, w * 0.3); icono(g, 'estrellaPremio', w * 0.66, h * 0.5 + Math.sin(t * 2) * 2, w * 0.28);
    }, extra.museo),
  ));
  if (cinta || hoy) cuerpo.append(el('div', { class: 'bajocasa' }, cinta,
    hoy ? boton([ic('estrellafugaz', 26), el('span', {}, hoy.nombre)], () => app.abrir('previo'), 'proximo') : null));
  const acciones = raiz.querySelector('.acciones');
  const ajustes = boton(pic(32, 32, engranaje), () => app.abrir('ajustes'), 'cuadrado');
  ajustes.setAttribute('aria-label', 'Ajustes');
  acciones.prepend(ajustes);
  if (app.sinGuardar) cuerpo.append(el('div', { class: 'sin-guardar', role: 'alert', onclick: () => app.abrir('ajustes') }, ic('est_peligro', 26), el('span', {}, 'No se está guardando. Copia tu partida.')));
  acciones.append(boton(el('span', { class: 'columna' }, ic('mision_llevar', 30, 'Preparar viaje'), el('small', {}, 'Preparar')), () => app.abrir('previo'), 'cuadrado irse'));
}
