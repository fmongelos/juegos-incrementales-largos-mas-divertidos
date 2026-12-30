// Fin del viaje: cuánto, qué se ha cumplido y qué toca ahora. Viajar otra vez es el botón grande.
import { el, boton, marco, pic, ic, hoja, iconoMoneda } from './componentes.js';
import { monta as historia } from './historia.js';
import { NO_CUENTA } from './salir.js';
import { premio } from './misiones.js';
import { equipoPuesto } from './sistemas.js';
import { siguienteMeta, conjuntoCasi, bajada, paraCuantas } from './metas.js';
import { icono } from '../arte/iconos.js';
import { planeta } from './dibujos.js';
import { retrato } from '../arte/personajes.js';
import { retratoEquipado } from '../arte/equipo.js';
import { aliado } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { MASCOTAS } from '../datos/mascotas.js';
import { ASPECTOS } from '../datos/aspectos.js';
import { tendero, IDS_TENDEROS } from '../arte/tenderos.js';
import { tarjetasProximo } from './proximo.js';
import * as P from '../meta/progreso.js';
import { cofresPendientes, piezas } from '../meta/botin.js';

export function monta(raiz, app, i) {
  if (!i) return app.abrir('madriguera');
  // al despertar el tercer corazón (y el octavo, cuando los haya) se ve su lámina una sola vez, antes del recuento
  const despiertos = Object.values(app.perfil.mundos).filter((m) => m.corazon).length;
  for (const [n, serie, marca] of [[3, 'sueno', 'historia3'], [8, 'final', 'historiaFin']]) {
    if (i.gano && despiertos >= n && !app.perfil.ajustes[marca]) return historia(raiz, app, () => { app.cambia((q) => { q.ajustes[marca] = true; }); monta(raiz, app, i); }, 0, serie);
  }
  const p = app.perfil, datos = app.datos, mundo = app.mundo();
  const t0 = performance.now(), sube = (n, dur = 900) => Math.round(n * Math.min(1, (performance.now() - t0) / dur) ** 0.6);
  // el récord solo se celebra si es de verdad: un 10 % más hondo o una capa nueva
  const capa = (m) => mundo.estratos.filter((e) => e.d <= m).length;
  const gesta = i.record && i.antes > 0 && (i.prof >= i.antes * 1.1 || capa(i.prof) > capa(i.antes));
  const titulo = i.noCuenta ? 'Saliste pronto' : i.gano ? '¡Corazón despierto!' : gesta ? '¡Nuevo récord!' : '¡Buen viaje!';
  const escena = pic(Math.min(360, innerWidth - 24), innerHeight < 640 ? 110 : 170, (g, w, h, t) => {
    if (i.gano) planeta(g, w * 0.76, h * 0.5, h * 0.3, t, mundo.id, { despierto: true });
    retratoEquipado(g, i.gano ? w * 0.34 : w / 2, h * 0.52, h * 0.82, t, { id: p.personaje, equipo: equipoPuesto(app), estado: 'feliz' });
    if (i.gano || gesta) for (let k = 0; k < 24; k++) { const u = (t * 0.4 + k * 0.137) % 1; icono(g, 'gema', (k * 47 % 100) / 100 * w + Math.sin(t * 2 + k) * 8, u * h, 8 + (k % 3) * 3); }
  }, { vivo: true });
  const gem = el('b', {}, '0'), min = el('b', {}, '0');
  const cuenta = () => { if (!gem.isConnected) return; gem.textContent = sube(i.gemas); min.textContent = sube(i.mineral); if (performance.now() - t0 < 950) requestAnimationFrame(cuenta); else { gem.textContent = i.gemas; min.textContent = i.mineral; } };

  const cuerpo = [
    el('div', { class: 'totales' }, el('div', {}, ic('gema', 40, 'gemas'), gem, el('small', {}, 'gemas')), el('div', {}, ic(({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[mundo.id] || 'ambar', 40, mundo.mineral.nombre), min, el('small', {}, mundo.mineral.nombre.toLowerCase())), el('div', {}, ic('mision_bajar', 40, 'profundidad'), el('b', {}, i.prof + ' m'), el('small', {}, 'hondo'))),
  ];
  // el marcador solo cuenta lo comido: aquí se ve de dónde sale el resto
  if (i.hondo > 0 && i.hondo < i.gemas) cuerpo.push(el('div', { class: 'desglose' }, el('span', {}, `${i.gemas - i.hondo} comiendo`), '+', el('span', {}, `${i.hondo} por llegar hondo`)));
  if (i.noCuenta) cuerpo.push(el('div', { class: 'tarjeta entero' }, ic('est_peligro', 40), el('div', { class: 'datos' }, el('strong', {}, 'Este viaje no cuenta'), el('small', {}, NO_CUENTA))));
  if (i.antiguo) { const viejo = datos.MUNDOS.find((m) => m.mineral.id === i.antiguo.id); cuerpo.push(el('div', { class: 'desglose' }, ic(iconoMoneda(datos, i.antiguo.id), 22), el('span', {}, `+${i.antiguo.n} ${viejo?.mineral.nombre.toLowerCase() || ''} de ${viejo?.nombre || 'antes'}`.replace('de El ', 'del ')))); }
  if (i.retoMineral || i.retoFichas) cuerpo.push(el('div', { class: 'desglose' }, 'Por tus retos:', i.retoMineral ? el('span', {}, `+${i.retoMineral} ${mundo.mineral.nombre.toLowerCase()}`) : null, i.retoFichas ? el('span', {}, `+${i.retoFichas} ficha${i.retoFichas > 1 ? 's' : ''}`) : null));
  if (i.regalo) cuerpo.push(el('div', { class: 'tarjeta oro' }, ic('estrellaPremio', 36), el('div', { class: 'datos' }, `Regalo de bienvenida: +${i.regalo} gemas`)));
  // primero lo que se puede hacer ahora, a la vista sin desplazar
  const cofres = cofresPendientes(p).total;
  const mejoras = paraCuantas(app), puede = mejoras.n;
  if (puede) cuerpo.push(boton([ic('rama_boca', 40), el('div', { class: 'datos' }, el('strong', {}, mejoras.texto))], () => app.abrir('mejoras'), 'tarjeta gema'));
  if (cofres) cuerpo.push(boton([ic('mision_cofre', 44), el('div', { class: 'datos' }, el('strong', {}, cofres === 1 ? 'Abrir tu cofre' : `Abrir ${cofres} cofres`))], () => app.abrir('cofre'), 'tarjeta arena'));
  if (i.estrellas.length) cuerpo.push(el('div', { class: 'tarjeta oro columna-t' }, i.estrellas.map((s) => el('div', { class: 'logro' }, ic('estrellaPremio', 34), el('div', { class: 'datos' }, el('strong', {}, s.nombre), el('small', {}, s.texto)), premio(app, s.premio, mundo.id)))));
  const ev = P.eventoDe(p, datos);
  if (ev) cuerpo.push(el('div', { class: 'tarjeta oro' }, ic('estrellafugaz', 36), el('div', { class: 'datos' }, el('small', {}, 'En tu próximo viaje'), el('strong', {}, ev.nombre), el('small', {}, ev.desc))));
  // cada pocos viajes, en lugar de la meta suelta, lo que está a punto de salir
  if (p.viajes % 4 === 0) cuerpo.push(...tarjetasProximo(app));
  else if (!cofres && !puede) cuerpo.push(...[bajada(app) || siguienteMeta(app)].filter(Boolean));
  else cuerpo.push(...[siguienteMeta(app) || conjuntoCasi(app)].filter(Boolean));
  marco(raiz, app, { titulo, escena, cuerpo, clase: 'f-cueva' });
  raiz.querySelector('.principal .rotulo').textContent = 'OTRA VEZ';
  cuenta();
  estrenos(raiz, app, i);
}

export const PUESTO = { nidal: ['El Nidal', ['equipo', { pestana: 'aliados' }]], armeria: ['La Armería', ['armeria']], ruleta: ['La Ruleta del Topo', ['ruleta']], mascotas: ['Las Mascotas', ['mascotas']], bazar: ['El Bazar viajero', ['bazar']], sastreria: ['La Sastrería', ['sastreria']] };

// Lo nuevo se presenta de uno en uno, con su nombre y un botón que lleva allí.
function estrenos(raiz, app, i) {
  if (i.visto) return;
  i.visto = true;
  const datos = app.datos, busca = (l, id) => l.find((x) => x.id === id)?.nombre;
  const cola = [];
  // un solo puesto nuevo por viaje (los demás esperan su turno) y va el primero
  if (PUESTO[i.sistema]) cola.push(['Se ha abierto', PUESTO[i.sistema][0], IDS_TENDEROS.includes(i.sistema) ? pic(150, 130, (g, w, h, t) => tendero(g, 75, 72, 120, t, { id: i.sistema }), { vivo: true }) : ic('ficha', 100), PUESTO[i.sistema][1]]);
  for (const n of i.nuevos) {
    if (n.tipo === 'aliado') cola.push(['Nuevo aliado', busca(datos.ALIADOS, n.id), pic(120, 120, (g, w, h, t) => aliado(g, 60, 64, 100, t, { id: n.id, ang: Math.PI / 2, estado: 'feliz' }), { vivo: true }), ['equipo', { pestana: 'aliados' }]]);
    else if (n.tipo === 'personaje') cola.push(['Nuevo personaje', busca(datos.PERSONAJES, n.id), pic(120, 120, (g) => retrato(g, 60, 64, 110, 1, { id: n.id })), ['equipo', { pestana: 'personajes' }]]);
    else if (n.tipo === 'mascota') cola.push(['Nueva mascota', busca(MASCOTAS, n.id), pic(120, 120, (g, w, h, t) => mascota(g, 60, 64, 105, t, { id: n.id, estado: 'feliz' }), { vivo: true }), ['mascotas']]);
    else if (n.tipo === 'huevo') cola.push(['Has encontrado', 'Un huevo', ic('huevo', 100), ['equipo', { pestana: 'aliados' }]]);
    else if (n.tipo === 'pieza') cola.push(['Pieza nueva', piezas(app.perfil).find((q) => q.id === n.id)?.nombre || 'Una pieza', ic('caparazon', 100), ['armeria']]);
    else if (n.tipo === 'aspecto') cola.push(['Nuevo aspecto', busca(ASPECTOS, n.id) || 'Para tu criatura', ic('estrellaPremio', 100), ['sastreria']]);
  }
  for (const a of i.abiertos || []) {
    const [tipo, id] = a.split(':');
    if (tipo === 'mundo') cola.push(['Planeta abierto', busca(datos.MUNDOS, id), ic('estrellafugaz', 100), ['mapa']]);
  }
  const sigue = () => {
    const x = cola.shift();
    if (!x) return;
    const [antes, nombre, dibujo, destino] = x;
    const cierra = hoja(raiz, [dibujo, el('small', {}, '¡' + antes + '!'), el('h2', {}, nombre || '')],
      [boton('SEGUIR', () => { cierra(); sigue(); }, ''), boton('VER', () => app.abrir(...destino), 'principal')], { sinX: true });
  };
  sigue();
}
