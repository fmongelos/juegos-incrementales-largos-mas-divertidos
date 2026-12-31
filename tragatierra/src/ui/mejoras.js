// LA pantalla (v4.0): metros y gemas, camino al corazón, tarjetas de tres en tres y un botón rosa.
// Se ve al acabar cada viaje y al abrir el juego. Jugar → aquí → jugar.
import { cifra, el, boton, pic, ic, pon, estaQuieto, bloquea, hoja } from './componentes.js';
import { ilustra } from './ilustra.js';
import { pintaCriatura, criaturaViva } from './criatura.js';
import { corazonRosa, planeta } from './dibujos.js';
import { corazon } from '../arte/criaturas-mundo.js';
import { MUNDOS as ARTE } from '../arte/mundos.js';
import { aliado } from '../arte/aliados.js';
import { icono } from '../arte/iconos.js';
import * as T from '../meta/tarjetas.js';
import * as B from '../meta/botin.js';
import { icoPieza } from './armeria.js';
import * as P from '../meta/progreso.js';
import { monta as historia } from './historia.js';
import { PERSONAJES as ARTE_P } from '../arte/personajes.js';
import { mundoAbierto } from '../meta/progreso.js';

function casita(g, w, h) {   // engranaje
  g.translate(w / 2, h / 2); g.fillStyle = '#fff4e0'; g.beginPath();
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, r = k % 4 < 2 ? 12 : 8.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.fillStyle = '#1d0926'; g.beginPath(); g.arc(0, 0, 3.6, 0, Math.PI * 2); g.fill();
}

/** Corte del planeta tumbado, hasta el corazón. */
function mapaZonas(g, w, h, mundo, record, despierto) {
  const x0 = 6, L = w - 52, y = h - 40, fin = mundo.profundo;
  if (despierto) record = fin;   // corazón ya despierto: camino entero hecho, sea cual sea su récord en metros
  const X = (d) => x0 + (L * Math.min(d, fin)) / fin;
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
  if (record > 0 && !despierto) { g.fillStyle = '#1d0926'; g.fillRect(rx - 3, y - 8, 6, 30); g.fillStyle = '#fff'; g.fillRect(rx - 1, y - 7, 2, 28); }
  g.font = '900 13px Rubik,system-ui'; g.textBaseline = 'bottom'; g.lineWidth = 4; g.strokeStyle = '#1d0926'; g.lineJoin = 'round';
  const rot = (s, x, al, c) => { g.textAlign = al; g.strokeText(s, x, h - 1); g.fillStyle = c; g.fillText(s, x, h - 1); };
  const sig = est.find((e) => e.d > record);
  rot(despierto ? '¡Despierto!' : sig ? `Zona nueva: ${sig.d} m` : `Faltan ${Math.max(0, fin - record)} m`, x0, 'left', '#fff');
  if (!despierto) rot(`Corazón ${fin} m`, w - 2, 'right', '#ff9ab8');
}

/** Mantener pulsado nunca compra: enseña para qué sirve, dos segundos. Tampoco compra si el dedo se va. */
function frase(b, texto) {
  let reloj = 0, nocompra = false, x = 0, y = 0;
  const suelta = () => clearTimeout(reloj);
  const lejos = (e) => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - x, e.clientY - y) > 12 || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  b.addEventListener('pointerdown', (e) => { nocompra = false; x = e.clientX; y = e.clientY; suelta(); reloj = setTimeout(() => { nocompra = true; if (!texto || !b.isConnected) return; const q = el('em', { class: 'p-que' }, texto); b.append(q); setTimeout(() => q.remove(), 2000); }, 420); });
  b.addEventListener('pointerup', (e) => { suelta(); if (lejos(e)) nocompra = true; });
  b.addEventListener('pointercancel', suelta);
  b.addEventListener('pointermove', (e) => { if (e.buttons && lejos(e)) { nocompra = true; suelta(); } });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  return (e) => { const si = nocompra && e?.detail !== 0; nocompra = false; return si; };   // ¿este toque no era para comprar?
}
/** La tarjeta recién comprada enseña su «antes ▸ después» donde está, sin tapar su nombre ni nada más. */
function salto(c, baja, antes, despues, espera = 0) {
  c.style.animationDelay = espera + 'ms'; c.classList.add('p-ya');
  const s = el('em', { class: 'p-salto', style: `animation-delay:${espera}ms` }, el('span', {}, `${junto(antes)} ▸`), el('b', {}, junto(despues)));
  c.append(s);
  const n = c.querySelector('strong');
  if (baja) s.style.top = n.offsetTop + n.offsetHeight + 'px'; else s.style.bottom = c.clientHeight - n.offsetTop + 'px';
  setTimeout(() => s.remove(), 1500 + espera);
}
// «0 m ▸ 2 m»: el nuevo valor sin repetir la palabra
const nuevo = (t) => (/^(nivel|cada) |^0$/.test(t.antes) ? String(t.despues).replace(/^(nivel|cada) /, '') : t.despues);
// lo comprado brilla una vez al empezar el viaje siguiente (lo lee el dibujo)
const estrena = (app, id) => (app.estreno ||= new Set()).add(id);
// «4,6 s» y «2 m» no se parten en dos renglones
const junto = (s) => String(s).replace(/ (?=[sm]$)/, '\u00a0');
/** Rayitas de nivel, como las del piloto: hasta diez, llenas en amarillo. */
function rayas(t) {
  const n = Math.min(t.max, 10), llenas = t.nivel ? Math.max(1, Math.round((t.nivel / t.max) * n)) : 0;
  return el('span', { class: 'p-niv', 'aria-label': `nivel ${t.nivel} de ${t.max}` }, Array.from({ length: n }, (_, k) => el('i', { class: k < llenas ? 'si' : '' })));
}
/** Se ha despertado un corazón: pantalla entera y un solo botón. Nada más encima; el resultado viene después. */
function celebra(raiz, app, despierta, sigue) {
  bloquea(); raiz.dataset.pantalla = 'celebra';
  const p = app.perfil, { mundo, siguiente } = despierta, id = mundo.id, baja = innerHeight < 640, lado = baja ? 130 : 200;
  const nuevo = siguiente?.id;
  const boton1 = boton(el('span', {}, nuevo === 'cristal' ? 'IR A LAS GRUTAS' : nuevo === 'panal' ? 'IR AL PANAL' : 'SEGUIR'), () => {
    if (nuevo) app.cambia((q) => { q.mundo = nuevo; });   // (el perfil ya viene en el nuevo)
    sigue();
  }, 'p-otra principal');
  app.suena('premio');
  pon(raiz, el('section', { class: 'pantalla principal-p p-fiesta' + (baja ? ' baja' : '') },
    el('div', { class: 'p-medio' }, el('h1', {}, `¡Despertaste ${ARTE[id].nombre}!`),
      pic(lado, lado, (g, w, h, t) => corazon(g, w / 2, h / 2, w * 0.36, t, { mundo: id, despierto: true }), { vivo: true }),
      nuevo ? [el('h2', {}, `Nuevo mundo: ${ARTE[nuevo].nombre}`), pic(lado * 0.8, lado * 0.8, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.4, t, nuevo), { vivo: true })] : null),
    el('div', { class: 'p-pie' }, boton1)));
}
/** Personaje ganado: fiesta corta. «¡Pruébalo!» lo elige y juega; cerrar deja el de ahora. */
function presenta(raiz, app, id, sigue) {
  bloquea(); raiz.dataset.pantalla = 'celebra';
  const baja = innerHeight < 640, lado = baja ? 190 : 260, visto = () => app.cambia((q) => { q.ajustes['fiesta_' + id] = true; });
  const cierra = boton(ic('est_cerrar', 26), () => { visto(); sigue(); }, 'p-redondo p-cierra'); cierra.setAttribute('aria-label', 'Cerrar');
  app.suena('premio');
  pon(raiz, el('section', { class: 'pantalla principal-p p-fiesta' + (baja ? ' baja' : '') }, cierra,
    el('div', { class: 'p-medio' }, el('h1', {}, '¡Nuevo personaje!'),
      criaturaViva(lado, lado, { id, estado: 'feliz' }), el('h2', {}, ARTE_P[id].nombre)),
    el('div', { class: 'p-pie' }, boton(el('span', {}, '¡Pruébalo!'), () => { visto(); app.cambia((q) => { q.personaje = id; }); app.viajar(); }, 'p-otra principal'))));
}
// en móvil bajo la escena queda en una rendija: cada tarjeta enseña solo su símbolo
const SIMBOLO = { boca: 'mandibula', iman: 'iman', rapidez: 'ritmo', energia: 'energia', valor: 'gema', furia: 'explosivo', taladro: 'taladro', canon: 'estrellafugaz', eco: 'eco', onda: 'explosivo', escudo: 'est_escudo', turbo: 'rayo', farol: 'brujula', olfa: 'olfato', llave: 'mision_cofre', veta: 'gema', aguijon: 'dientes', surco: 'patas', flor: 'doble_boca', sorbo: 'estomago', gigante: 'gigante', ariete: 'trituradora', alas: 'estrellafugaz', racha: 'estrellaPremio', brote: 'mini', festin: 'cuchara' };
function simbolo(g, w, h, t) {
  if (SIMBOLO[t.id]) icono(g, SIMBOLO[t.id], w / 2, h / 2, Math.min(w, h));
  else aliado(g, w / 2, h * 0.58, h * 0.95, 0.2, { id: t.id, ang: Math.PI / 2, sombra: false });
}
let ultimo = null, de = [];   // el informe del viaje que se está enseñando, y de qué partida y mundo
let leida = null;    // la meta que ya tuvo su turno entera en móvil bajo
export function monta(raiz, app, extra) {
  if (extra?.informe) { ultimo = extra.informe; de = [app.perfil, app.perfil.mundo]; }
  else if (ultimo && (de[0] !== app.perfil || (de[1] !== app.perfil.mundo && !ultimo.despierta))) ultimo = null;
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), i = ultimo, rm = p.mundos[mundo.id] || {};
  // la fiesta queda guardada en la partida hasta que se toca su botón: recargar no se la come
  const fiesta = p.porCelebrar || (i && !i.celebrado && i.despierta);
  if (fiesta) return celebra(raiz, app, fiesta, () => { if (i) i.celebrado = true; P.celebrado?.(p); app.persiste(); monta(raiz, app); });
  const ganadoYa = (p.sinVer || []).find((x) => x.tipo === 'personaje' && !p.ajustes['fiesta_' + x.id]);
  if (ganadoYa) return presenta(raiz, app, ganadoYa.id, () => monta(raiz, app));
  // al despertar el tercer corazón (y el octavo) se ve su lámina una sola vez
  const lamina = P.historiaPendiente(p);
  if (lamina) return historia(raiz, app, () => { app.cambia((q) => { q.ajustes[lamina.marca] = true; }); monta(raiz, app); }, 0, lamina.serie);
  const baja = innerHeight < 700, W = Math.min(innerWidth, 480);   // hasta 667 de alto, símbolo al lado: la ilustración no cabe
  const antes = raiz.dataset.pantalla === 'principal' ? raiz.querySelector('.p-medio')?.scrollTop || 0 : 0;
  if (raiz.dataset.pantalla !== 'principal' || extra !== undefined) bloquea();   // el dedo que venía del viaje no compra
  raiz.dataset.pantalla = 'principal';
  const todas = T.tarjetas(p, datos), lista = todas.filter((t) => t.mundo === 'huerto' || mundoAbierto(p, datos, t.mundo)).slice(0, 9);   // nueve huecos fijos

  const redondo = (dibujo, texto, fn) => boton([dibujo, el('span', {}, texto)], fn, 'p-redondo');
  const hayEquipo = Object.keys(p.piezas).length > 0;
  const hayMapa = mundoAbierto(p, datos, 'cristal') || p.mundo !== 'huerto';
  const ajustes = boton(pic(28, 28, casita), () => app.abrir('ajustes'), 'p-redondo p-ajustes'); ajustes.setAttribute('aria-label', 'Ajustes');
  const barra = el('div', { class: 'p-barra' }, hayEquipo ? redondo([ic('caparazon', 26), p.sinVer?.length ? el('i', { class: 'p-punto', 'aria-label': 'hay cosas nuevas' }) : null], 'Equipo', () => app.abrir('equipo')) : null,
    hayMapa ? redondo(ic('brujula', 26), 'Mapa', () => app.abrir('mapa')) : null, ajustes);

  const titulo = !i ? mundo.nombre : i.noCuenta ? 'Saliste pronto' : i.gano ? '¡Llegaste al corazón!' : i.record ? '¡Nuevo récord!' : 'Has bajado';
  const logro = p.viajes >= 6 ? i?.meta : null;   // antes del viaje 6 no hay línea de meta: su premio va en lo ganado
  const ganado = i ? i.ganadas ?? i.gemas : 0;
  // de dónde salen: las dos partes mayores y «otros»; al tocar la cifra, la lista entera
  const partes = i?.partes || [], regalo = partes.find((x) => x.aparte && x.gemas > 0), otras = partes.filter((x) => !x.aparte);   // el regalo va en su propia pastilla
  const orden = [...otras].sort((a, b) => b.gemas - a.gemas), mayores = otras.filter((x) => orden.indexOf(x) < 2);
  const resto = ganado - (regalo?.gemas || 0) - mayores.reduce((n, x) => n + x.gemas, 0);
  const trozos = otras.length > 1 ? [...mayores.map((x) => `${x.texto} ${cifra(x.gemas)}`), resto > 0 && `otros ${cifra(resto)}`].filter(Boolean) : [];
  const desglose = () => hoja(app.capa(), [el('h2', {}, `+${cifra(ganado)} gemas`), el('div', { class: 'p-cuentas' }, partes.map((x) => el('p', {}, el('span', {}, x.texto, x.razon ? el('small', {}, x.razon) : null), el('b', {}, `+${cifra(x.gemas)}`))))]);
  const metros = el('b', {}, String(i ? i.prof : rm.record || 0)), gemas = el('span', {}, i ? cifra(ganado) : '');
  const cuatro = (i ? i.prof : rm.record || 0) >= 1000;   // cuatro cifras: criatura y números ceden sitio
  const nena = criaturaViva(baja ? (cuatro ? 60 : 72) : cuatro ? 104 : 150, baja ? 46 : 128, { id: p.personaje, estado: i?.record ? 'feliz' : 'reposo' });
  const cifras = el('div', { class: 'p-cifra' + (trozos.length ? ' toca' : ''), onclick: trozos.length ? desglose : null }, el('h1', {}, titulo),
    el('div', { class: 'p-metros' }, metros, el('small', {}, 'm')),
    trozos.length && !regalo ? el('div', { class: 'p-partes' }, trozos.join(' · ')) : null,   // con regalo, su pastilla ocupa ese renglón (el detalle, al tocar)
    i ? el('div', { class: 'p-mas' }, '+', gemas, ic('gema', 20, 'gemas'), el('i', {}, ' ganadas')) : el('div', { class: 'p-mas' }, el('i', {}, rm.record ? 'tu récord' : 'arrastra y baja')),
    regalo ? el('div', { class: 'p-regalo' }, `¡Regalo +${cifra(regalo.gemas)}!`) : null);
  if (regalo) cifras.onclick = desglose;
  const cab = el('div', { class: 'p-cab' + (cuatro ? ' cuatro' : '') }, nena, cifras);

  const mapa = pic(W - 20, baja ? 46 : 66, (g, w, h) => mapaZonas(g, w, h, mundo, rm.record || 0, !!rm.corazon), { clase: 'p-mapa' });
  // una sola meta: estrella, texto y cuánto va; si se acaba de cumplir, se dice (ya está cobrada)
  const m = p.viajes >= 6 ? T.meta(p, datos) : null;
  const linea = logro ? el('div', { class: 'p-meta lograda' }, ic('estrellaPremio', 22), el('span', {}, el('strong', {}, '¡Meta cumplida!'), ` ${logro.texto || ''}`), el('em', {}, `+${cifra(logro.premio)}`, ic('gema', 16, 'gemas')))
    : m ? el('div', { class: 'p-meta' }, ic('estrellaPremio', 22), el('span', {}, m.texto), el('b', {}, m.suma === false ? el('small', {}, 'mejor') : null, `${cifra(Math.floor(m.hay))}/${cifra(m.de)}`)) : el('span', { class: 'p-meta vacia' });
  const total = el('b', {}, cifra(p.gemas)), bolsa = el('div', { class: 'p-bolsa' }, ic('gema', 24, 'gemas'), total);

  const ancho = Math.floor((W - 16 - 14) / 3);
  let alto = 150, arte = 74;   // se miden al montar: las tres filas caben enteras
  const carta = (t) => {
    const cerrada = t.estado === 'cerrada', llena = t.estado === 'llena', cara = t.estado === 'cara';
    const lado = baja && !p.ajustes.grande;   // móvil bajo: símbolo grande a la izquierda y las cifras a su lado
    const dibujo = pic(lado ? 36 : ancho - 8, lado ? 34 : llena ? (baja ? arte : 34) : arte, (g, w, h) => (baja ? simbolo(g, w, h, t) : ilustra(g, w, h, t, p.personaje, datos)));
    // «750 ▸ 900 m»: la unidad, una vez; y en móvil estrecho la «k» pegada
    const corta = (s) => (baja || p.ajustes.grande ? String(s).replace(/ (?=[kMBT]\b)/, '') : String(s)), antes = String(t.antes), despues = llena ? '' : String(nuevo(t));
    const unidad = / (m|s|gemas)$/.exec(antes)?.[0], sinUnidad = unidad && despues.endsWith(unidad) ? antes.slice(0, -unidad.length) : antes;
    let noCompra = null;
    const b = boton([dibujo, cerrada ? el('i', { class: 'p-candado' }, ic('est_candado', 30)) : null, cerrada ? null : rayas(t),
      el('strong', {}, t.nombre),
      el('span', { class: 'p-cambio' }, llena ? el('b', {}, t.antes) : t.id === 'miga' && !t.nivel ? el('b', { class: 'p-texto' }, 'ayuda a excavar') : [`${junto(corta(sinUnidad))} ▸ `, el('b', {}, junto(corta(despues)))]),
      cara ? el('span', { class: 'p-precio p-faltan' }, `faltan ${corta(cifra(t.faltan ?? t.precio - p.gemas))}`, el('i', { style: `--p:${Math.round(100 * Math.min(1, p.gemas / t.precio))}%` }))
        : el('span', { class: 'p-precio' }, cerrada ? String(t.cierre).replace(/^viaje (\d+)$/, 'en el viaje $1') : llena ? 'Máximo' : [ic('gema', 16, 'gemas'), corta(cifra(t.precio))])],
    (e) => {
      if (noCompra?.(e)) return;
      if (t.estado === 'comprable') { if (app.haz(T.comprar(p, t.id), 'compra')) { if (i) i.totalAntes = undefined; monta(raiz, app); estrena(app, t.id); const c = raiz.querySelector(`[data-t="${t.id}"]`); if (c) salto(c, baja, t.antes, nuevo(t)); } return; }
      app.suena('no'); b.classList.add('p-no'); setTimeout(() => b.classList.remove('p-no'), 400);
      app.avisa(cerrada ? `Se abre: ${t.cierre}` : llena ? 'Ya está al máximo' : `Te faltan ${cifra(t.precio - p.gemas)} gemas`);
    }, 'p-carta p-' + t.estado);
    b.dataset.t = t.id;
    noCompra = frase(b, t.que);
    if (!llena) b.style[p.ajustes.grande ? 'minHeight' : 'height'] = alto + 'px';   // con letra grande crecen: nada se corta
    return b;
  };
  // solo con diez o más compras al alcance: un toque las hace todas
  const previo = T.previoTodo(p, datos);
  let guardaTodo = null;
  const todo = previo.n > 0 ? boton([el('span', {}, `Comprar ${previo.n}`), el('span', {}, ic('gema', 16, 'gemas'), cifra(previo.coste))], (e) => {
    if (guardaTodo?.(e)) return;
    const antesDe = { ...p.cartas }, { n } = T.comprarTodo(p, datos);
    if (!n) return;
    const hechas = lista.filter((t) => p.cartas[t.id] > (antesDe[t.id] || 0));
    app.suena('compra'); app.persiste();
    if (i) i.totalAntes = undefined;
    monta(raiz, app); bloquea();
    // las compradas destellan una detrás de otra, cada una con su antes ▸ después
    const ahora = T.tarjetas(p, datos);
    hechas.forEach((t, k) => {
      estrena(app, t.id);
      const c = raiz.querySelector(`[data-t="${t.id}"]`), x = ahora.find((y) => y.id === t.id);
      if (c) salto(c, baja, t.antes, x ? x.antes : t.despues, k * 180);
    });
  }, 'p-todo') : null;
  if (todo) guardaTodo = frase(todo);
  // no caben enteros los dos (pasa poco: diez compras de golpe): primero se lee la meta y luego se encoge a estrella y cuenta junto al botón
  let turno = 0;
  if (todo && !p.ajustes.grande && !linea.classList.contains('vacia')) {
    const clave = p.viajes + linea.textContent;
    if (leida?.clave !== clave) leida = { clave, hasta: performance.now() + 2600 };
    turno = Math.max(0, leida.hasta - performance.now());
  }
  const rejilla = el('div', { class: 'p-cartas' });
  const fila = el('div', { class: 'p-fila' + (turno ? ' turno' : '') }, linea, todo, p.ajustes.grande ? null : bolsa);
  if (p.ajustes.grande) cifras.append(bolsa);
  if (turno) setTimeout(() => fila.classList.remove('turno'), turno);
  const medio = el('div', { class: 'p-medio' }, mapa, fila, rejilla);
  const otra = boton([pic(44, 44, (g) => { pintaCriatura(g, 22, 22, 44, 44, 0.4, { id: p.personaje, estado: 'feliz' }); }), el('span', {}, p.viajes ? 'OTRA VEZ' : 'EXCAVAR')], () => app.viajar(), 'p-otra principal');

  // la pieza del viaje ya viene puesta (o vendida): una tira con su dibujo y cinco palabras, que se va sola
  const c = i?.cofre && !i.cofreVisto ? i.cofre : null;
  if (c) {
    i.cofreVisto = true;
    const ids = i.cofres || [], varias = ids.length > 1, puestas = varias ? ids.filter((id) => B.piezas(p).some((x) => x.id === id && x.puesta)).length : c.puesta ? 1 : 0;
    const que = varias ? `${ids.length} piezas` : c.nombre;
    const texto = c.aviso && !c.nueva ? c.aviso : !puestas ? `Guardado · ${que}` : puestas === (varias ? ids.length : 1) ? `✓ Puesto · ${que}` : `✓ ${puestas} puesta${puestas > 1 ? 's' : ''} · ${que}`;
    i.linea = { id: c.id, texto, vuela: puestas > 0, hasta: performance.now() + 1500 };
  }
  const queda = i?.linea ? i.linea.hasta - performance.now() : 0, pieza = queda > 0 && B.piezas(p).find((x) => x.id === i.linea.id);
  const aviso = queda > 0 ? el('span', { class: 'p-linea', role: 'status' }, pieza ? icoPieza(pieza, 16) : null, el('strong', {}, i.linea.texto)) : null;
  pon(raiz, el('section', { class: 'pantalla principal-p' + (baja ? ' baja' : '') }, barra, el('div', { class: 'p-arriba' }, cab), medio, el('div', { class: 'p-pie' }, otra)));
  // el desglose cabe siempre: primero «otros N» se queda en «+N»; si aún no, en dos renglones
  const linea1 = cifras.querySelector('.p-partes');
  if (linea1) {
    const fuera = () => { const r = linea1.getBoundingClientRect(); return r.left < 4 || r.right > W - 4 || linea1.scrollWidth > linea1.clientWidth + 1; };
    if (fuera()) linea1.textContent = linea1.textContent.replace('otros ', '+');
    if (fuera()) linea1.classList.add('dos');
  }
  // tres filas en el hueco que queda (con letra grande se puede desplazar, pero nada se corta)
  const libre = medio.getBoundingClientRect().bottom - rejilla.getBoundingClientRect().top;
  alto = Math.max(baja ? 80 : 104, Math.min(150, Math.floor((libre - 14 - 6) / 3)));
  arte = Math.max(baja ? 24 : 34, alto - (baja ? 62 : 76));
  rejilla.append(...lista.map(carta), ...Array.from({ length: 9 - lista.length }, () => { const h = el('div', { class: 'p-vacia' }); h.style.height = alto + 'px'; return h; }));
  // si aún sobra algo (letra del sistema, márgenes del móvil), las tarjetas ceden esos píxeles
  const sobra = medio.scrollHeight - medio.clientHeight;
  if (sobra > 0 && !p.ajustes.grande) for (const n of rejilla.children) if (n.style.height) {
    const menos = Math.ceil(sobra / 3), dib = n.querySelector('canvas');
    n.style.height = alto - menos + 'px'; if (dib && !baja) { dib.style.height = Math.max(14, arte - menos) + 'px'; dib.style.objectFit = 'contain'; }   // cede el dibujo, no el texto
  }
  for (const n of rejilla.querySelectorAll('.p-precio')) for (let px = parseFloat(getComputedStyle(n).fontSize); px > 10 && n.scrollWidth > n.clientWidth + 1; px--) n.style.fontSize = px - 1 + 'px';
  medio.scrollTop = antes;
  // la pastilla ocupa 1,5 s el renglón de la cuenta (o el hueco bajo los metros): encima, sin mover nada
  if (aviso) {
    const metrosBajo = cab.querySelector('.p-metros').getBoundingClientRect().bottom;
    const mas = cab.querySelector('.p-mas'), deja = cab.querySelector('.p-partes') || (mas.getBoundingClientRect().top >= metrosBajo - 4 ? mas : null);
    // cuelga de la pantalla, no de lo de arriba: así no le añade alto
    const pantalla = cab.closest('section');
    pantalla.append(aviso);
    // con letra grande la pastilla es más alta que un renglón: ocupa el del desglose y el de «ganadas»
    const dejan = (p.ajustes.grande ? [cab.querySelector('.p-partes'), mas.getBoundingClientRect().top >= metrosBajo - 4 ? mas : null] : [deja]).filter(Boolean);
    const cajas = dejan.map((n) => n.getBoundingClientRect()), alto1 = aviso.offsetHeight;
    const hueco = cajas.length ? { top: Math.min(...cajas.map((r) => r.top)), height: Math.max(...cajas.map((r) => r.bottom)) - Math.min(...cajas.map((r) => r.top)) } : null;
    aviso.style.top = (hueco ? hueco.top + (hueco.height - alto1) / 2 : metrosBajo - 1) - pantalla.getBoundingClientRect().top + 'px';
    const bajo = cab.querySelector('.p-bolsa');   // con letra grande la bolsa va debajo: no se pisa
    if (bajo) { const tope = bajo.getBoundingClientRect().top - pantalla.getBoundingClientRect().top - alto1 - 1; aviso.style.top = Math.min(parseFloat(aviso.style.top), tope) + 'px'; }
    for (let px = parseFloat(getComputedStyle(aviso).fontSize); px > 11 && aviso.scrollWidth > aviso.clientWidth; px--) aviso.style.fontSize = px - 1 + 'px';
    dejan.forEach((n) => { n.style.visibility = 'hidden'; });
    setTimeout(() => { aviso.remove(); dejan.forEach((n) => { n.style.visibility = ''; }); }, queda);
  }
  // lo que se ha puesto solo vuela hasta «Equipo»: se ve dónde ha ido
  const dibujo1 = pieza && i.linea.vuela && !estaQuieto() && aviso.querySelector('canvas'), destino = barra.querySelector('.p-redondo');
  if (dibujo1 && destino) {
    i.linea.vuela = false;
    // se mide cuando los números ya no mueven la pastilla, y el original se esconde: nunca hay dos
    setTimeout(() => {
      if (!dibujo1.isConnected) return;
      const a = dibujo1.getBoundingClientRect(), z = destino.getBoundingClientRect(), v = el('div', { class: 'p-vuela', style: `left:${a.left}px;top:${a.top}px` }, icoPieza(pieza, 16));
      const fin = `translate(${z.left + 14 - a.left}px,${z.top + z.height / 2 - 8 - a.top}px)`;
      dibujo1.style.visibility = 'hidden';
      document.body.append(v);
      v.animate([{ transform: 'none' }, { transform: fin + ' scale(2)', offset: 0.8 }, { transform: fin + ' scale(.5)' }], { duration: 500, easing: 'ease-in-out', fill: 'both' }).onfinish = () => v.remove();
    }, 950);
  }

  // las cifras suben contando: el total, desde lo que había antes
  if (extra?.informe && !estaQuieto()) {
    const t0 = performance.now();
    // las tarjetas se activan al acabar la cuenta; tocar la salta (y ese toque en una tarjeta no compra)
    const sec = cab.closest('section'); let salta = false, traga = false;
    sec.classList.add('p-contando');
    sec.addEventListener('pointerdown', (e) => {
      traga = sec.classList.contains('p-contando') && !!e.target.closest('.p-cartas, .p-todo');
      if (sec.classList.contains('p-contando')) { salta = true; cuenta(); }
    }, true);
    sec.addEventListener('click', (e) => { if (traga) { traga = false; e.stopPropagation(); } }, true);
    const cuenta = () => { if (!metros.isConnected || !sec.classList.contains('p-contando')) return; const k = salta ? 1 : Math.min(1, (performance.now() - t0) / 900), s = 1 - (1 - k) ** 3; metros.textContent = Math.round(i.prof * s); gemas.textContent = cifra(Math.round(ganado * s)); if (i.totalAntes !== undefined) total.textContent = cifra(Math.round(i.totalAntes + (p.gemas - i.totalAntes) * s)); if (k < 1) requestAnimationFrame(cuenta); else sec.classList.remove('p-contando'); };
    cuenta();
  }
}
