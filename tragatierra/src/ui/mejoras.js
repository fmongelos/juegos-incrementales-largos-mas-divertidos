// LA pantalla (v4.0): metros y gemas, camino al corazón, tarjetas de tres en tres y un botón rosa.
// Se ve al acabar cada viaje y al abrir el juego. Jugar → aquí → jugar.
import { el, boton, pic, ic, pon, estaQuieto, bloquea } from './componentes.js';
import { fmt } from '../meta/numeros.js';
import { ilustra } from './ilustra.js';
import { pintaCriatura, criaturaViva } from './criatura.js';
import { corazonRosa } from './dibujos.js';
import { icono } from '../arte/iconos.js';
import * as T from '../meta/tarjetas.js';
import * as B from '../meta/botin.js';
import { icoPieza } from './armeria.js';
import { PIEZAS } from '../datos/sistemas.js';
import { monta as historia } from './historia.js';
import { mundoAbierto } from '../meta/progreso.js';

function casita(g, w, h) {   // engranaje
  g.translate(w / 2, h / 2); g.fillStyle = '#fff4e0'; g.beginPath();
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, r = k % 4 < 2 ? 12 : 8.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.fillStyle = '#1d0926'; g.beginPath(); g.arc(0, 0, 3.6, 0, Math.PI * 2); g.fill();
}

/** Corte del planeta tumbado, hasta el corazón. */
function mapaZonas(g, w, h, mundo, record, despierto) {
  const x0 = 6, L = w - 52, y = h - 40, fin = mundo.profundo, X = (d) => x0 + (L * Math.min(d, fin)) / fin;
  g.fillStyle = '#1d0926'; g.beginPath(); g.roundRect(x0 - 4, y - 4, L + 8, 26, 9); g.fill();
  const est = mundo.estratos.filter((e) => e.d < fin);
  est.forEach((e, i) => {
    const a = X(e.d), b = X(est[i + 1]?.d ?? fin), vista = record >= e.d;
    g.fillStyle = e.tierra[0]; g.globalAlpha = vista ? 1 : 0.38; g.fillRect(a, y, b - a - 2, 18); g.globalAlpha = 1;
    g.fillStyle = '#ffffff40'; g.fillRect(a, y, b - a - 2, 4);
    if (vista) icono(g, 'gema', (a + b) / 2, y + 10, 14);
    else if (b - a > 20) { g.fillStyle = '#fff'; g.font = '900 13px Rubik,system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', (a + b) / 2, y + 10); }
  });
  corazonRosa(g, X(fin) + 27, y + 9, 17, despierto);
  const rx = X(record);
  if (record > 0) { g.fillStyle = '#1d0926'; g.fillRect(rx - 3, y - 8, 6, 30); g.fillStyle = '#fff'; g.fillRect(rx - 1, y - 7, 2, 28); }
  g.font = '900 13px Rubik,system-ui'; g.textBaseline = 'bottom'; g.lineWidth = 4; g.strokeStyle = '#1d0926'; g.lineJoin = 'round';
  const rot = (s, x, al, c) => { g.textAlign = al; g.strokeText(s, x, h - 1); g.fillStyle = c; g.fillText(s, x, h - 1); };
  const sig = est.find((e) => e.d > record);
  rot(despierto ? '¡Despierto!' : sig ? `Zona nueva: ${sig.d} m` : `Faltan ${Math.max(0, fin - record)} m`, x0, 'left', '#fff');
  rot(`Corazón ${fin} m`, w - 2, 'right', '#ff9ab8');
}

/** El cartel de lo recién comprado: sobre los metros, nunca sobre las tarjetas, 1,2 s y sin estorbar. */
function anuncia(raiz, texto) {
  raiz.querySelector('.p-anuncio')?.remove();
  const c = el('div', { class: 'p-anuncio', role: 'status' }, el('span', {}, texto));
  raiz.querySelector('.p-arriba')?.append(c); setTimeout(() => c.remove(), 1200);
}
// «0 m ▸ 2 m»: el nuevo valor sin repetir la palabra
const nuevo = (t) => (/^(nivel|cada) |^0$/.test(t.antes) ? String(t.despues).replace(/^(nivel|cada) /, '') : t.despues);
// lo comprado brilla una vez al empezar el viaje siguiente (lo lee el dibujo)
const estrena = (app, id) => (app.estreno ||= new Set()).add(id);
// compra todo lo que alcance, lo más barato primero; devuelve las tarjetas tocadas en orden
function compraTodo(p) {
  const hechas = [];
  for (let k = 0; k < 400; k++) {
    const t = T.tarjetas(p).filter((x) => x.estado === 'comprable').sort((a, b) => a.precio - b.precio)[0];
    if (!t || !T.comprar(p, t.id).ok) break;
    hechas.push(t.id);
  }
  return hechas;
}
/** Rayitas de nivel, como las del piloto: hasta diez, llenas en amarillo. */
function rayas(t) {
  const n = Math.min(t.max, 10), llenas = t.nivel ? Math.max(1, Math.round((t.nivel / t.max) * n)) : 0;
  return el('span', { class: 'p-niv', 'aria-label': `nivel ${t.nivel} de ${t.max}` }, Array.from({ length: n }, (_, k) => el('i', { class: k < llenas ? 'si' : '' })));
}
let ultimo = null;   // el informe del viaje que se está enseñando
export function monta(raiz, app, extra) {
  if (extra !== undefined) ultimo = extra?.informe || null;
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), i = ultimo, rm = p.mundos[mundo.id] || {};
  // al despertar el tercer corazón (y el octavo) se ve su lámina una sola vez
  const despiertos = Object.values(p.mundos).filter((m) => m.corazon).length;
  for (const [n, serie, marca] of [[3, 'sueno', 'historia3'], [8, 'final', 'historiaFin']]) {
    if (i?.gano && despiertos >= n && !p.ajustes[marca]) return historia(raiz, app, () => { app.cambia((q) => { q.ajustes[marca] = true; }); monta(raiz, app); }, 0, serie);
  }
  const baja = innerHeight < 640, W = Math.min(innerWidth, 480);
  const antes = raiz.dataset.pantalla === 'principal' ? raiz.querySelector('.p-medio')?.scrollTop || 0 : 0;
  if (raiz.dataset.pantalla !== 'principal' || extra !== undefined) bloquea();   // el dedo que venía del viaje no compra
  raiz.dataset.pantalla = 'principal';
  const lista = T.tarjetas(p, datos).filter((t) => t.mundo === 'huerto' || mundoAbierto(p, datos, t.mundo)).slice(0, 9);   // nueve huecos fijos

  const redondo = (dibujo, texto, fn) => boton([dibujo, el('span', {}, texto)], fn, 'p-redondo');
  const hayEquipo = Object.keys(p.piezas).length > 0;
  const hayMapa = mundoAbierto(p, datos, 'cristal') || p.mundo !== 'huerto';
  const ajustes = boton(pic(28, 28, casita), () => app.abrir('ajustes'), 'p-redondo p-ajustes'); ajustes.setAttribute('aria-label', 'Ajustes');
  const barra = el('div', { class: 'p-barra' }, hayEquipo ? redondo(ic('caparazon', 26), 'Equipo', () => app.abrir('equipo')) : null,
    hayMapa ? redondo(ic('brujula', 26), 'Mapa', () => app.abrir('mapa')) : null, ajustes);

  const titulo = !i ? mundo.nombre : i.noCuenta ? 'Saliste pronto' : i.gano ? '¡Llegaste al corazón!' : i.record ? '¡Nuevo récord!' : 'Has bajado';
  const logro = p.viajes >= 6 ? i?.meta : null;   // antes del viaje 6 no hay línea de meta: su premio va en lo ganado
  const aparte = (logro?.premio || 0) + (i?.ayuda?.gemas || 0);   // lo que ya se dice en su línea
  const ganado = i ? (i.totalAntes === undefined ? i.gemas : (i.total ??= p.gemas) - i.totalAntes - aparte) : 0;
  const metros = el('b', {}, String(i ? i.prof : rm.record || 0)), gemas = el('span', {}, i ? fmt(ganado) : '');
  const nena = criaturaViva(baja ? 72 : 150, baja ? 46 : 128, { id: p.personaje, estado: i?.record ? 'feliz' : 'reposo' });
  const cab = el('div', { class: 'p-cab' }, nena, el('div', { class: 'p-cifra' }, el('h1', {}, titulo),
    el('div', { class: 'p-metros' }, metros, el('small', {}, 'm')),
    i ? el('div', { class: 'p-mas' }, '+', gemas, ic('gema', 20, 'gemas'), el('i', {}, ' ganadas')) : el('div', { class: 'p-mas' }, el('i', {}, rm.record ? 'tu récord' : 'arrastra y baja'))));

  const mapa = pic(W - 20, baja ? 46 : 66, (g, w, h) => mapaZonas(g, w, h, mundo, rm.record || 0, !!rm.corazon), { clase: 'p-mapa' });
  // una sola meta: estrella, texto y cuánto va; si se acaba de cumplir, se dice (ya está cobrada)
  const m = p.viajes >= 6 ? T.meta(p, datos) : null;
  const linea = logro ? el('div', { class: 'p-meta lograda' }, ic('estrellaPremio', 22), el('span', {}, '¡Meta cumplida!'), el('em', {}, `+${fmt(logro.premio)}`, ic('gema', 16, 'gemas')))
    : i?.ayuda ? el('div', { class: 'p-meta lograda' }, ic('gema', 22, 'gemas'), el('span', {}, i.ayuda.texto), el('em', {}, `+${fmt(i.ayuda.gemas)}`, ic('gema', 16, 'gemas')))
    : m ? el('div', { class: 'p-meta' }, ic('estrellaPremio', 22), el('span', {}, m.texto), el('b', {}, `${fmt(Math.floor(m.hay))}/${fmt(m.de)}`)) : el('span', { class: 'p-meta vacia' });
  const total = el('b', {}, fmt(p.gemas)), bolsa = el('div', { class: 'p-bolsa' }, ic('gema', 24, 'gemas'), total);

  const ancho = Math.floor((W - 16 - 14) / 3);
  let alto = 150, arte = 74;   // se miden al montar: las tres filas caben enteras
  const carta = (t) => {
    const cerrada = t.estado === 'cerrada', llena = t.estado === 'llena', cara = t.estado === 'cara';
    const dibujo = pic(ancho - 8, llena ? 34 : arte, (g, w, h) => ilustra(g, w, h, t, p.personaje, datos));
    const b = boton([dibujo, cerrada ? el('i', { class: 'p-candado' }, ic('est_candado', 30)) : null, cerrada ? null : rayas(t),
      el('strong', {}, t.nombre),
      el('span', { class: 'p-cambio' }, llena ? el('b', {}, t.antes) : [`${t.antes} ▸ `, el('b', {}, nuevo(t))]),
      cara ? el('span', { class: 'p-precio p-faltan' }, `faltan ${fmt(t.faltan ?? t.precio - p.gemas)}`, el('i', { style: `--p:${Math.round(100 * Math.min(1, p.gemas / t.precio))}%` }))
        : el('span', { class: 'p-precio' }, cerrada ? t.cierre : llena ? 'Máximo' : [ic('gema', 16, 'gemas'), fmt(t.precio)])],
    () => {
      if (t.estado === 'comprable') { if (app.haz(T.comprar(p, t.id), 'compra')) { if (i) i.total = undefined, i.totalAntes = undefined, i.gemas = ganado; monta(raiz, app); raiz.querySelector(`[data-t="${t.id}"]`)?.classList.add('p-ya'); estrena(app, t.id); anuncia(raiz, `${t.cartel || `¡${t.nombre}!`} · ${t.antes} ▸ ${nuevo(t)}`); } return; }
      app.suena('no'); b.classList.add('p-no'); setTimeout(() => b.classList.remove('p-no'), 400);
      app.avisa(cerrada ? `Se abre: ${t.cierre}` : llena ? 'Ya está al máximo' : `Te faltan ${fmt(t.precio - p.gemas)} gemas`);
    }, 'p-carta p-' + t.estado);
    b.dataset.t = t.id;
    if (!llena) b.style[p.ajustes.grande ? 'minHeight' : 'height'] = alto + 'px';   // con letra grande crecen: nada se corta
    return b;
  };
  // con cinco o más al alcance, un toque las compra todas
  const todo = lista.filter((t) => t.estado === 'comprable').length >= 5 ? boton('Comprar todo', () => {
    const hechas = compraTodo(p);
    if (!hechas.length) return;
    app.suena('compra'); app.persiste();
    if (i) i.total = undefined, i.totalAntes = undefined, i.gemas = ganado;
    monta(raiz, app); bloquea();
    [...new Set(hechas)].forEach((id, k) => { estrena(app, id); const c = raiz.querySelector(`[data-t="${id}"]`); if (c) { c.style.animationDelay = k * 90 + 'ms'; c.classList.add('p-ya'); } });
    anuncia(raiz, hechas.length === 1 ? '¡1 mejora!' : `¡${hechas.length} mejoras!`);
  }, 'p-todo') : null;
  const meta = todo && baja ? el('span', { class: 'p-meta vacia' }) : linea;   // a 320 no caben los dos: manda el botón
  const rejilla = el('div', { class: 'p-cartas' });
  const medio = el('div', { class: 'p-medio' }, mapa, el('div', { class: 'p-fila' }, meta, todo, bolsa), rejilla);
  const otra = boton([pic(44, 44, (g) => { pintaCriatura(g, 22, 22, 44, 44, 0.4, { id: p.personaje, estado: 'feliz' }); }), el('span', {}, p.viajes ? 'OTRA VEZ' : 'EXCAVAR')], () => app.viajar(), 'p-otra principal');

  // la pieza del viaje: si mejora lo puesto se ofrece (con su pega); si no, una línea que se va sola
  const c = i?.cofre && !i.cofreVisto ? i.cofre : null, q = c && B.piezas(p).find((x) => x.id === c.id);
  const def = q && PIEZAS.find((x) => x.id === c.id), ofrece = q && c.mejor && p.puesto[c.hueco] !== c.id;
  if (q && !ofrece) { i.cofreVisto = true; i.linea = { hasta: performance.now() + 2600, texto: !c.nueva ? (i.vendido ? `Repetida: vendida por ${fmt(i.vendido)} gemas` : 'Repetida: ya la tenías') : `Pieza nueva: ${q.nombre}, en Equipo` }; }
  const queda = i?.linea ? i.linea.hasta - performance.now() : 0;
  const aviso = queda > 0 ? el('div', { class: 'p-linea', role: 'status' }, i.linea.texto) : null;
  if (aviso) setTimeout(() => aviso.remove(), queda);
  const hallazgo = ofrece ? [el('div', { class: 'p-corto' }, el('b', {}, `${i.prof} m`), ' · ', el('span', {}, `+${fmt(i.gemas)}`), ic('gema', 18, 'gemas')),
    el('div', { class: 'p-hallazgo' }, icoPieza(q, baja ? 34 : 48), el('div', { class: 'datos' }, el('strong', {}, q.nombre), el('small', {}, def.corto), def.contra ? el('small', { class: 'p-pega' }, '▼ ' + def.contra) : null),
      boton('PONÉRMELO', () => { if (app.haz(T.ponerse(p, c.id), 'premio')) { i.cofreVisto = true; monta(raiz, app); } }, 'p-pon'))] : null;
  pon(raiz, el('section', { class: 'pantalla principal-p' + (baja ? ' baja' : '') + (ofrece ? ' con-cofre' : '') }, barra, el('div', { class: 'p-arriba' }, hallazgo || cab, aviso), medio, el('div', { class: 'p-pie' }, otra)));
  // tres filas en el hueco que queda (con letra grande se puede desplazar, pero nada se corta)
  const libre = medio.getBoundingClientRect().bottom - rejilla.getBoundingClientRect().top;
  alto = Math.max(baja ? 88 : 104, Math.min(150, Math.floor((libre - 14 - 6) / 3)));
  arte = Math.max(baja ? 18 : 34, alto - 76);
  rejilla.append(...lista.map(carta), ...Array.from({ length: 9 - lista.length }, () => { const h = el('div', { class: 'p-hueco' }); h.style.height = alto + 'px'; return h; }));
  // si aún sobra algo (letra del sistema, márgenes del móvil), las tarjetas ceden esos píxeles
  const sobra = medio.scrollHeight - medio.clientHeight;
  if (sobra > 0 && !p.ajustes.grande) for (const n of rejilla.children) if (n.style.height) n.style.height = alto - Math.ceil(sobra / 3) + 'px';
  medio.scrollTop = antes;

  // las cifras suben contando: el total, desde lo que había antes
  if (i && extra !== undefined && !estaQuieto()) {
    const t0 = performance.now();
    const cuenta = () => { if (!metros.isConnected) return; const k = Math.min(1, (performance.now() - t0) / 900), s = 1 - (1 - k) ** 3; metros.textContent = Math.round(i.prof * s); gemas.textContent = fmt(Math.round(ganado * s)); if (i.totalAntes !== undefined) total.textContent = fmt(Math.round(i.totalAntes + (p.gemas - i.totalAntes) * s)); if (k < 1) requestAnimationFrame(cuenta); };
    cuenta();
  }
}
