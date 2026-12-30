// Fin del viaje: cuánto, qué se ha cumplido y qué toca ahora. Viajar otra vez es el botón grande.
import { el, boton, marco, pic, ic } from './componentes.js';
import { premio } from './misiones.js';
import { equipoPuesto } from './sistemas.js';
import { siguienteMeta, conjuntoCasi, bajada } from './metas.js';
import { planeta } from './dibujos.js';
import { retratoEquipado } from '../arte/equipo.js';
import { aliado } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import * as P from '../meta/progreso.js';
import { cofresPendientes } from '../meta/botin.js';

export function monta(raiz, app, i) {
  if (!i) return app.abrir('madriguera');
  const p = app.perfil, datos = app.datos, mundo = app.mundo();
  const t0 = performance.now(), sube = (n, dur = 900) => Math.round(n * Math.min(1, (performance.now() - t0) / dur) ** 0.6);
  const titulo = i.gano ? '¡Corazón despierto!' : i.record ? '¡Nuevo récord!' : '¡Buen bocado!';
  const escena = pic(Math.min(360, innerWidth - 24), innerHeight < 640 ? 110 : 170, (g, w, h, t) => {
    if (i.gano) planeta(g, w * 0.76, h * 0.5, h * 0.3, t, mundo.id, { despierto: true });
    retratoEquipado(g, i.gano ? w * 0.34 : w / 2, h * 0.52, h * 0.82, t, { id: p.personaje, equipo: equipoPuesto(app), estado: 'feliz' });
    if (i.gano || i.record) for (let k = 0; k < 24; k++) { const u = (t * 0.4 + k * 0.137) % 1; g.fillStyle = ['#ffe14d', '#ff4fa8', '#4ff0d8'][k % 3]; g.fillRect((k * 47 % 100) / 100 * w + Math.sin(t * 2 + k) * 8, u * h, 5, 9); }
  }, { vivo: true });
  const gem = el('b', {}, '0'), min = el('b', {}, '0');
  const cuenta = () => { if (!gem.isConnected) return; gem.textContent = sube(i.gemas); min.textContent = sube(i.mineral); if (performance.now() - t0 < 950) requestAnimationFrame(cuenta); else { gem.textContent = i.gemas; min.textContent = i.mineral; } };

  const cuerpo = [
    el('div', { class: 'totales' }, el('div', {}, ic('gema', 40, 'gemas'), gem, el('small', {}, 'gemas')), el('div', {}, ic(({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[mundo.id] || 'ambar', 40, mundo.mineral.nombre), min, el('small', {}, mundo.mineral.nombre.toLowerCase())), el('div', {}, ic('mision_bajar', 40, 'profundidad'), el('b', {}, i.prof + ' m'), el('small', {}, 'hondo'))),
  ];
  if (i.regalo) cuerpo.push(el('div', { class: 'tarjeta oro aparece' }, ic('estrellaPremio', 36), el('div', { class: 'datos' }, `Regalo de bienvenida: +${i.regalo} gemas`)));
  for (const s of i.estrellas) cuerpo.push(el('div', { class: 'tarjeta oro aparece' }, ic('estrellaPremio', 40), el('div', { class: 'datos' }, el('strong', {}, s.nombre), el('small', {}, s.texto), premio(app, s.premio, mundo.id))));
  for (const n of i.nuevos) {
    const def = n.tipo === 'aliado' ? datos.ALIADOS.find((x) => x.id === n.id) : n.tipo === 'personaje' ? datos.PERSONAJES.find((x) => x.id === n.id) : null;
    const dib = n.tipo === 'aliado' ? pic(56, 56, (g, w, h, t) => aliado(g, 28, 30, 46, t, { id: n.id, ang: Math.PI / 2, estado: 'feliz' }), { vivo: true })
      : n.tipo === 'mascota' ? pic(56, 56, (g, w, h, t) => mascota(g, 28, 30, 50, t, { id: n.id, estado: 'feliz' }), { vivo: true }) : ic(n.tipo === 'huevo' ? 'huevo' : n.tipo === 'pieza' ? 'caparazon' : 'estrellaPremio', 56);
    cuerpo.push(el('div', { class: 'tarjeta magenta aparece' }, dib, el('div', { class: 'datos' }, el('strong', {}, { aliado: '¡Nuevo aliado!', personaje: '¡Nuevo personaje!', huevo: '¡Un huevo!', pieza: '¡Pieza nueva!', mascota: '¡Nueva mascota!', cofre: '¡Un cofre!', aspecto: '¡Nuevo aspecto!' }[n.tipo] || '¡Algo nuevo!'), def ? el('small', {}, def.nombre) : null)));
  }
  const cofres = cofresPendientes(p).total;
  if (cofres) cuerpo.push(boton([ic('mision_cofre', 44), el('div', { class: 'datos' }, el('strong', {}, cofres === 1 ? 'Abrir tu cofre' : `Abrir ${cofres} cofres`))], () => app.abrir('cofre'), 'tarjeta arena'));
  const puede = P.catalogo(p, datos).filter((a) => a.estado === 'comprable' && a.tipo === 'arbol').length;
  if (puede) cuerpo.push(boton([ic('rama_boca', 40), el('div', { class: 'datos' }, el('strong', {}, puede === 1 ? 'Puedes mejorar 1 cosa' : `Puedes mejorar ${puede} cosas`), el('small', {}, 'Toca para ir al Taller'))], () => app.abrir('mejoras'), 'tarjeta gema'));
  else {
    const sig = P.catalogo(p, datos).filter((a) => a.tipo === 'arbol' && a.estado === 'falta').sort((a, b) => (a.coste.gemas || 0) - (b.coste.gemas || 0))[0];
    if (sig) cuerpo.push(el('div', { class: 'tarjeta' }, ic('rama_boca', 40), el('div', { class: 'datos' }, el('strong', {}, `Cerca: ${sig.nombre}`), el('div', { class: 'barra' }, el('i', { style: `width:${Math.round(Math.min(1, p.gemas / sig.coste.gemas) * 100)}%` }), el('span', {}, `${p.gemas}/${sig.coste.gemas}`)))));
  }
  const NOMBRE = { nidal: 'el Nidal', armeria: 'la Armería', ruleta: 'la Ruleta del Topo', mascotas: 'las Mascotas', bazar: 'el Bazar viajero', sastreria: 'la Sastrería', taller: 'el Taller' };
  for (const a of i.abiertos || []) {
    const [tipo, id] = a.split(':');
    cuerpo.push(boton([ic(tipo === 'mundo' ? 'estrellafugaz' : 'est_hecho', 48), el('div', { class: 'datos' }, el('small', {}, 'Se ha abierto'), el('strong', {}, tipo === 'mundo' ? datos.MUNDOS.find((m) => m.id === id).nombre : NOMBRE[id] || id))], () => app.abrir(tipo === 'mundo' ? 'mapa' : 'plaza'), 'tarjeta magenta aparece'));
  }
  cuerpo.push(...[bajada(app), siguienteMeta(app), conjuntoCasi(app)].filter(Boolean));
  marco(raiz, app, { titulo, escena, cuerpo });
  raiz.querySelector('.principal .rotulo').textContent = 'OTRA VEZ';
  cuenta();
}
