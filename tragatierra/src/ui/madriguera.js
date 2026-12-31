// La casa (pestaña VIAJAR): la madriguera de fondo, tu criatura en medio y un solo botón grande, abajo en la barra.
import { el, boton, marco, pic, ic, barra, mete } from './componentes.js';
import { aliado } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { pintaCriatura, mimos } from './criatura.js';
import { sombraSuave } from '../arte/materiales.js';
import { planeta } from './dibujos.js';
import { equipoPuesto } from './sistemas.js';
import { abierta, premiosMuseo } from './guia.js';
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
  const premios = premiosMuseo(p).length, hayMuseo = p.viajes >= 8 || premios > 0;
  const enseña = leccion(app);   // mientras se enseña, el botón grande es la lección y VIAJAR se calma
  marco(raiz, app, {
    titulo: 'Madriguera', clase: 'casa-p', principal: enseña, lanzar: !enseña, monedas: [],
    arriba: el('div', { class: 'iconillos' },
      hayMuseo ? boton([ic('hallazgo', 28), el('span', {}, 'Museo'), premios ? el('i', { class: 'punto', 'aria-label': 'Hay premio' }) : null], () => app.abrir('museo'), 'llano chico museo-b') : null,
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
  const H = Math.max(150, hueco.clientHeight);
  let contenta = () => false;
  const casa = pic(W - 16, H, (g, w, h, t) => {
    const x = w / 2, lado = Math.min(w, h), alto = Math.min(h * 0.78, w * 0.7), y = h * 0.54;
    pintaCriatura(g, x, y, w * 0.9, alto, t, { id: p.personaje, equipo: equipoPuesto(app), estado: contenta() ? 'feliz' : 'reposo' });
    p.equipo.slice(0, 2).forEach((id, i) => { if (abierta(p, 'aliados')) aliado(g, x + (i ? 1 : -1) * w * 0.33, Math.min(h - lado * 0.12, y + alto * 0.55), lado * 0.2, t + i, { id, ang: Math.PI / 2, estado: contenta() ? 'feliz' : 'reposo', nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }); });
    if (p.mascota) mascota(g, x + w * 0.36, Math.max(lado * 0.12, y - alto * 0.55), lado * 0.16, t, { id: p.mascota });
  }, { vivo: true, clase: 'criatura' });
  casa.agil = true; contenta = mimos(casa, () => app.suena('gema'));
  hueco.append(casa);
}
