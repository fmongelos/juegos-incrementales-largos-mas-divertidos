// Fin del viaje: cuánto, qué se ha cumplido y qué toca ahora. Viajar otra vez es el botón grande.
import { el, boton, marco, pic, ic, hoja, pon, barra, manoEncima, estaQuieto, conPrecio, ponMonedas, llano } from './componentes.js';
import { fmt } from '../meta/numeros.js';
import { leccion } from './leccion.js';
import { icoPieza, rareza } from './armeria.js';
import { recomendada, iconoNodo } from './mejoras.js';
import { abierta, visita, visitado } from './guia.js';
import { cofre } from '../arte/equipo.js';
import { monta as historia } from './historia.js';
import { NO_CUENTA } from './salir.js';
import { equipoPuesto } from './sistemas.js';
import { icono } from '../arte/iconos.js';
import { planeta } from './dibujos.js';
import { pintaCriatura, mimos, criaturaViva } from './criatura.js';
import { aliado, huevo } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { MASCOTAS } from '../datos/mascotas.js';
import * as P from '../meta/progreso.js';
import { cofresPendientes, piezas, abrirCofre, equipar } from '../meta/botin.js';
import { elige } from './escaparate.js';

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
  let contenta = () => false;
  const escena = pic(Math.min(360, innerWidth - 24), innerHeight < 640 ? 80 : 150, (g, w, h, t) => {
    if (i.gano) planeta(g, w * 0.76, h * 0.5, h * 0.3, t, mundo.id, { despierto: true });
    pintaCriatura(g, i.gano ? w * 0.34 : w / 2, h / 2, i.gano ? w * 0.6 : w * 0.9, h, t, { id: p.personaje, equipo: equipoPuesto(app), estado: i.gano || i.record || i.estrellas.length || contenta() ? 'feliz' : 'reposo' });
    if (i.gano || gesta) for (let k = 0; k < 24; k++) { const u = (t * 0.4 + k * 0.137) % 1; icono(g, 'gema', (k * 47 % 100) / 100 * w + Math.sin(t * 2 + k) * 8, u * h, 8 + (k % 3) * 3); }
  }, { vivo: true, clase: 'criatura' });
  escena.agil = true; contenta = mimos(escena);
  const gem = el('b', {}, '0'), min = el('b', {}, '0');
  const cuenta = () => { if (!gem.isConnected) return; gem.textContent = sube(i.gemas); min.textContent = sube(i.mineral); if (performance.now() - t0 < 950) requestAnimationFrame(cuenta); else { gem.textContent = i.gemas; min.textContent = i.mineral; } };

  const linea = (icono, ...texto) => el('div', { class: 'linea-q' }, ic(icono, 30), el('span', {}, ...texto));
  const mineralIc = ({ huerto: 'ambar', cristal: 'cuarzo', panal: 'cera' })[mundo.id] || 'ambar';
  // lo cumplido se celebra con un toque en Misiones, aunque se abran más tarde
  if (i.estrellas.length && !i.celebrado) { i.celebrado = true; app.cambia((q) => { q.ajustes.celebrar = [...(q.ajustes.celebrar || []), ...i.estrellas.map((s) => ({ id: s.mision, i: s.i }))].slice(-3); }); }
  const paso = el('div', { class: 'siguiente' }), notas = [];
  if (i.noCuenta) notas.push(linea('est_peligro', NO_CUENTA));
  for (const s of i.estrellas.slice(0, 1)) notas.push(linea('estrellaPremio', el('b', {}, '¡Misión cumplida! '), s.texto));
  // cada moneda se presenta la primera vez que se gana, en una frase
  const vistas = p.ajustes.monedas || {};
  const nueva = i.mineral > 0 && !vistas.mineral ? ['mineral', mineralIc, `El ${mundo.mineral.nombre.toLowerCase()} paga las mejoras grandes.`]
    : p.fichas > 0 && !vistas.fichas && abierta(p, 'plaza') ? ['fichas', 'ficha', 'Las fichas hacen girar la Ruleta.'] : p.chatarra > 0 && !vistas.chatarra ? ['chatarra', 'chatarra', 'La chatarra sirve para fabricar piezas.'] : null;
  if (nueva) { notas.push(linea(nueva[1], nueva[2])); app.cambia((q) => { q.ajustes.monedas = { ...q.ajustes.monedas, [nueva[0]]: 1 }; }); }
  if (i.nuevos.some((n) => n.tipo === 'huevo')) notas.push(linea('huevo', 'Hay un huevo enterrado: recógelo en tu próximo viaje.'));

  const cofres = abierta(p, 'equipo') ? cofresPendientes(p).total : 0;
  // un aliado recién llegado se anuncia aquí y ahora, y ya no se vuelve a anunciar
  if (i.nuevos.some((n) => n.tipo === 'aliado')) visita(p, 'aliados');
  const enseña = cofres ? null : leccion(app);
  const porMejorar = enseña?.texto === 'IR A MEJORAS';
  const otraVezQuieto = boton([ic('mision_bajar', 28), el('span', {}, 'Otra vez')], () => app.viajar(), 'quieta corta otra');
  const meta = el('div', { class: 'siguiente' });
  const cuerpo = [
    el('div', { class: 'totales' }, el('div', {}, ic('gema', 40, 'gemas'), gem, el('small', {}, 'gemas')), el('div', {}, ic(mineralIc, 40, mundo.mineral.nombre), min, el('small', {}, mundo.mineral.nombre.toLowerCase())), el('div', {}, ic('mision_bajar', 40, 'profundidad'), el('b', {}, i.prof + ' m'), el('small', {}, 'hondo'))),
    paso, meta, ...notas.slice(0, 2),
  ];
  cuerpo.push(otraVezQuieto);
  if (!enseña && !cofres) otraVezQuieto.hidden = true;
  marco(raiz, app, { titulo, escena, cuerpo, clase: 'calma-cueva', seccion: null, volver: false, monedas: [], principal: enseña || { texto: 'OTRA VEZ', onclick: () => app.viajar() } });
  cuenta();
  const principal = () => raiz.querySelector('footer .principal');
  const rotulo = (...x) => el('span', { class: 'rotulo' }, ...x);
  const manda = (texto, fn, mano) => { const b = principal(); b.className = 'principal'; pon(b, rotulo(texto), mano ? manoEncima() : null); b.onclick = fn; };
  // la tarjeta de la mejora ES el botón de comprar: si alcanza, manda ella; nunca compiten dos llamadas
  const base = enseña && !porMejorar ? enseña : null;
  const ofrece = () => {
    const rec = recomendada(app);
    otraVezQuieto.hidden = false;
    if (!rec) { pon(meta); if (!base) { manda('OTRA VEZ', () => app.viajar()); otraVezQuieto.hidden = true; } return; }
    const puede = rec.estado === 'comprable';
    const tengo = (k) => (k === 'gemas' || k === 'fichas' || k === 'chatarra' ? p[k] : p.minerales[k] || 0);
    const v = Math.min(...Object.entries(rec.coste).map(([k, n]) => Math.min(1, tengo(k) / n)));
    const falta = Object.entries(rec.falta || {}).filter(([, n]) => n);
    const compra = () => { if (app.compra('arbol', rec.id)) { visita(p, 'mejoras'); ofrece(); } };
    const dentro = () => [ic(iconoNodo(rec.id, rec.rama), 52), el('div', { class: 'datos' }, el('strong', {}, rec.nombre),
      puede ? el('small', {}, `${rec.ahora} → ${rec.despues}`) : barra(v, Math.round(v * 100) + ' %'),
      puede ? null : el('small', {}, 'Te faltan ' + falta.map(([k, n]) => `${fmt(n)} ${k === 'gemas' ? 'gemas' : mundo.mineral.nombre.toLowerCase()}`).join(' y ')))];
    if (puede) ponMonedas(raiz, app, Object.keys(rec.coste));
    if (puede && !base) {
      pon(meta); const b = principal(); b.className = 'principal compra';
      pon(b, ...dentro(), rotulo(conPrecio(app, 'COMPRAR', rec.coste)), porMejorar || !Object.keys(p.arbol).length ? manoEncima() : null); b.onclick = compra;
      return;
    }
    if (!base) { manda('OTRA VEZ', () => app.viajar()); otraVezQuieto.hidden = true; }
    pon(meta, boton([...dentro(), puede ? el('span', { class: 'precio-b' }, conPrecio(app, 'COMPRAR', rec.coste)) : null], puede ? compra : () => app.abrir('mejoras'), 'quieta meta-r' + (puede ? ' lista' : '')));
  };
  if (!cofres) ofrece();
  const otraVez = () => ofrece();

  // el cofre se abre aquí mismo y la pieza se puede poner sin salir
  const abre = () => {
    const pend = cofresPendientes(p);
    const r = abrirCofre(p, pend[0].tipo);
    if (!app.haz(r, 'cofre')) return;
    visita(p, 'equipo'); visita(p, 'objetos');
    const o = r.piezas[0], q = o && piezas(p).find((x) => x.id === o.id);
    if (!q) { pon(paso, linea('chatarra', `Chatarra: +${r.chatarra}`)); return otraVez(); }
    pon(paso, el('div', { class: 'destacado aparece pieza-r' }, el('div', { class: 'fila' }, icoPieza(q, 80), el('div', { class: 'datos' }, el('strong', {}, q.nombre), rareza(q.rareza))), el('p', { class: 'bueno' }, 'Sirve para: ' + llano(app, q.desc)), el('p', { class: 'malo' }, '▼ ' + llano(app, q.contra))));
    if (q.puesta) return otraVez();
    manda('PONÉRMELO', () => { if (app.haz(equipar(p, q.id), 'premio')) { paso.querySelector('.destacado').append(el('strong', { class: 'bueno' }, '¡Puesto!')); otraVez(); } }, !Object.keys(p.puesto).length);
  };
  if (cofres) {
    pon(paso, boton([pic(innerHeight < 640 ? 100 : 150, innerHeight < 640 ? 70 : 108, (g, w, h, t) => cofre(g, w / 2, h * 0.62, w * 0.7, t, { tipo: cofresPendientes(p)[0]?.tipo || 'madera', estado: 'tiembla' }), { vivo: true }), el('strong', {}, '¡Un cofre!')], abre, 'llano cofre-r'));
    manda('ABRIR COFRE', abre, !visitado(p, 'objetos'));
  }
  estrenos(raiz, app, i, !!(enseña || cofres));
}

export const PUESTO = { nidal: ['El Nidal', ['equipo', { pestana: 'aliados' }]], armeria: ['La Armería', ['equipo', { pestana: 'objetos' }]], ruleta: ['La Ruleta del Topo', ['ruleta']], mascotas: ['Las Mascotas', ['mascotas']], bazar: ['El Bazar viajero', ['bazar']], sastreria: ['La Sastrería', ['sastreria']] };

// Una novedad cada vez, con su momento y su dibujo. Si ya se está enseñando algo, espera al próximo viaje.
/** El huevo tiembla, se rompe y sale el aliado. */
function nace(app, id) {
  const t0 = performance.now();
  const c = pic(200, 200, (g, w, h, t) => {
    const s = estaQuieto() ? 9 : (performance.now() - t0) / 1000;
    if (s < 1.6) huevo(g, 100, 110, 140, t, { mundo: app.mundo().id, estado: s < 1.1 ? 'tiembla' : 'roto' });
    else aliado(g, 100, 108, 164, t, { id, ang: Math.PI / 2, estado: 'feliz' });
  }, { vivo: true });
  c.agil = true;
  return c;
}
function estrenos(raiz, app, i, ocupado) {
  if (i.visto) return;
  i.visto = true;
  const datos = app.datos, busca = (l, id) => l.find((x) => x.id === id)?.nombre;
  const nuevas = i.nuevos.filter((n) => ['aliado', 'personaje', 'mascota'].includes(n.tipo)).map((n) => [n.tipo, n.id]);
  for (const a of i.abiertos || []) { const [t, id] = a.split(':'); if (t === 'mundo') nuevas.push(['mundo', id]); }
  const cola = [...(app.perfil.ajustes.presentar || []), ...nuevas];
  const k = cola.findIndex((n) => n[0] === 'aliado');   // el aliado no espera
  const x = k >= 0 ? cola.splice(k, 1)[0] : ocupado ? null : cola.shift();
  if (cola.length || app.perfil.ajustes.presentar?.length) app.cambia((q) => { q.ajustes.presentar = cola.slice(-6); });
  if (!x) return;
  const [tipo, id] = x;
  const [antes, nombre, dibujo, destino] = tipo === 'aliado' ? ['Nuevo aliado', busca(datos.ALIADOS, id), nace(app, id), ['equipo', { pestana: 'aliados', id }]]
    : tipo === 'personaje' ? ['Nuevo personaje', busca(datos.PERSONAJES, id), criaturaViva(260, 200, { id, estado: 'feliz' }), ['equipo', { pestana: 'personajes', id }]]
      : tipo === 'mascota' ? ['Nueva mascota', busca(MASCOTAS, id), pic(200, 200, (g, w, h, t) => mascota(g, 100, 108, 170, t, { id, estado: 'feliz' }), { vivo: true }), ['mascotas']]
        : ['Planeta abierto', busca(datos.MUNDOS, id), pic(200, 200, (g, w, h, t) => planeta(g, 100, 100, 72, t, id), { vivo: true }), ['mapa']];
  const cierra = hoja(raiz, [el('div', { class: 'destacado' }, el('p', {}, '¡' + antes + '!'), dibujo, el('h2', {}, nombre || ''))],
    [boton('LUEGO', () => cierra(), 'quieta corta'), boton('VER', () => { if (tipo === 'mascota') elige('Mascotas', id); if (tipo === 'mundo') elige('Planetas', id); app.abrir(...destino); }, 'principal')], { sinX: true });
}
