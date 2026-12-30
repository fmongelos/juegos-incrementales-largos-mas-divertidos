// La casa (pestaña VIAJAR): la madriguera de fondo, tu criatura en medio y un solo botón grande, abajo en la barra.
import { el, boton, marco, pic, ic, barra, mete } from './componentes.js';
import { aliado } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { retratoEquipado } from '../arte/equipo.js';
import { sombraSuave } from '../arte/materiales.js';
import { planeta } from './dibujos.js';
import { equipoPuesto, avisos } from './sistemas.js';
import { abierta } from './guia.js';
import { leccion } from './leccion.js';
import * as P from '../meta/progreso.js';

function engranaje(g) {
  g.translate(14, 14); g.fillStyle = '#fff4e0';
  g.beginPath(); for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, r = k % 4 < 2 ? 13 : 9; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = '#1d0926'; g.beginPath(); g.arc(0, 0, 4, 0, Math.PI * 2); g.fill();
}
const chico = (dibujo, nombre, fn) => { const b = boton(dibujo, fn, 'llano chico'); b.setAttribute('aria-label', nombre); return b; };

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), rm = p.mundos[mundo.id] || {};
  const hayMuseo = p.viajes >= 8 || avisos(app).museo > 0;
  const enseña = leccion(app);   // mientras se enseña, el botón grande es la lección y VIAJAR se calma
  marco(raiz, app, {
    titulo: 'Madriguera', clase: 'casa-p', principal: enseña, lanzar: !enseña, monedas: ['gemas', 'mineral'],
    arriba: el('div', { class: 'iconillos' },
      hayMuseo ? chico(ic('hallazgo', 30), 'Museo', () => app.abrir('museo')) : null,
      chico(pic(28, 28, engranaje), 'Ajustes', () => app.abrir('ajustes'))),
    cuerpo: [],
  });
  const cuerpo = raiz.querySelector('.cuerpo'), W = cuerpo.clientWidth;
  const meta = boton([pic(46, 46, (g, w, h, t) => planeta(g, 23, 23, 19, t, mundo.id, { despierto: !!rm.corazon })),
    el('div', { class: 'datos' }, el('strong', {}, mundo.nombre),
      rm.corazon ? el('small', {}, 'Corazón despierto') : barra((rm.record || 0) / mundo.profundo, `corazón a ${Math.max(0, mundo.profundo - (rm.record || 0))} m`))],
  () => app.abrir('mapa'), 'quieta meta');
  const hueco = el('div', { class: 'quien' });
  const hoy = rm.corazon || p.mundos.huerto?.corazon ? P.eventoDe(p, datos) : null;
  mete(cuerpo, meta, hueco,
    p.mundos.huerto?.corazon ? boton([ic('mision_llevar', 28), el('span', {}, hoy ? 'Preparar: ' + hoy.nombre : 'Preparar el viaje')], () => app.abrir('previo'), 'quieta') : null,
    app.sinGuardar ? boton([ic('est_peligro', 26), el('span', {}, 'No se está guardando. Copia tu partida.')], () => app.abrir('ajustes'), 'quieta') : null);
  const H = Math.max(150, hueco.clientHeight), R = Math.min(H * 0.7, W * 0.66);
  hueco.append(pic(W - 16, H, (g, w, h, t) => {
    const x = w / 2, y = h * 0.62;
    sombraSuave(g, x, y + R * 0.46, R * 0.55, R * 0.14, 0.55);
    retratoEquipado(g, x, y, R, t, { id: p.personaje, equipo: equipoPuesto(app), estado: (t % 6) > 5 ? 'feliz' : 'reposo' });
    p.equipo.slice(0, 2).forEach((id, i) => { if (abierta(p, 'aliados')) aliado(g, x + (i ? 1 : -1) * R * 0.52, y + R * 0.22, R * 0.34, t + i, { id, ang: Math.PI / 2, nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }); });
    if (p.mascota) mascota(g, x + R * 0.55, y - R * 0.45, R * 0.26, t, { id: p.mascota });
  }, { vivo: true }));
}
