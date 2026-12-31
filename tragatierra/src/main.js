import { fmt } from './meta/numeros.js';
// Arranque, pantallas, bucle y pausa.
import datos from './datos/index.js';
import { creaViaje, PASO, COLS } from './motor/viaje.js';
import * as P from './meta/progreso.js';
import { creaGuardado, parejaNube, deserializa } from './meta/guardado.js';
import { creaRender } from './dibujo/render.js';
import { creaSonido } from './sonido/sonido.js';
import { creaHud } from './ui/hud.js';
import { cifra, el, boton, ic, pic, hoja, reduce, vistePiel, bloquea } from './ui/componentes.js';
import { graba, repite } from './ui/relevo.js';
import * as mapa from './ui/mapa.js';
import * as mejoras from './ui/mejoras.js';
import * as equipo from './ui/equipo.js';
import * as ajustes from './ui/ajustes.js';
import { confirmaSalida } from './ui/salir.js';
import { datosDeViaje, visteAspectos } from './ui/aspecto.js';
import { migrar } from './meta/tarjetas.js';
import { PRONTO } from './datos/pronto.js';
import { configura } from './arte/materiales.js';
import { icono } from './arte/iconos.js';

// v4.0: jugar → Mejoras → jugar. Aparte solo están Equipo, Mapa y los ajustes.
const PANTALLAS = { mejoras, equipo, mapa, ajustes };
const cv = document.getElementById('lienzo'), ui = document.getElementById('ui');
const capa = el('div'), dialogos = el('div');

let almacen; try { almacen = window.localStorage; almacen.getItem('x'); } catch { almacen = { getItem: () => null, setItem: () => { throw new Error('sin almacén'); } }; }
let avisoT = 0, avisoN = null;
// un solo aviso a la vez: el nuevo sustituye al anterior
function avisa(texto) { avisoN?.remove(); const a = avisoN = el('div', { class: 'aviso', role: 'status', onclick: () => a.remove() }, texto); ui.append(a); clearTimeout(avisoT); avisoT = setTimeout(() => a.remove(), 3500); }
let colaDialogo = Promise.resolve();
function pregunta(titulo, texto, opciones) {
  const p = colaDialogo.then(() => new Promise((ok) => {
    ui.append(dialogos); bloquea();
    dialogos.replaceChildren(el('div', { class: 'dialogo', role: 'dialog' }, el('h2', {}, titulo), el('p', {}, texto), ...opciones.map(([t, v, clase]) => boton(t, () => { dialogos.replaceChildren(); bloquea(); ok(v); }, clase))));
  }));
  colaDialogo = p;
  return p;
}
const guardado = creaGuardado({
  almacen, nube: parejaNube(window.claude), avisa,
  conflicto: (local, suyo, cuando) => pregunta('Hay dos partidas distintas', `Aquí: ${fmt(local.viajes)} viajes, ${fmt(local.gemas)} gemas. En la nube (${new Date(cuando).toLocaleString('es')}): ${fmt(suyo.viajes)} viajes, ${fmt(suyo.gemas)} gemas.`, [['Usar la de aquí', 'local'], ['Usar la de la nube', 'nube']]),
  pasiva: () => (pausado = true, dedo.activo = false, pregunta('Abierto en otra pestaña', 'Para no perder nada, solo una puede guardar.', [['Jugar aquí', true]]).then(() => { V = null; perfil = guardado.tomar(); abrir('mejoras'); })),
});
let perfil = guardado.carga();
window.addEventListener('storage', () => { if (guardado.estado().activa) guardado.guarda(perfil); });

const render = creaRender(cv), sonido = creaSonido();
// en iPhone de tres píxeles por punto sobra máquina para empezar en 2; si va justo, juzga() baja
const NITIDEZ = /iPhone|iPad/.test(navigator.userAgent) && devicePixelRatio >= 2.5 ? 2 : 1.25;
render.vista.tope = NITIDEZ;
const AJUSTES = { mudo: false, relativo: false, efectos: 0.8, musica: 0.6, grande: false, quieto: false };
const calmado = matchMedia('(prefers-reduced-motion: reduce)').matches;
function aplicaAjustes() {
  const a = { ...AJUSTES, ...perfil.ajustes };
  visteAspectos(perfil); sonido.mudo = a.mudo; sonido.sinVibrar = !!a.sinVibrar; sonido.volumen(a.efectos, a.musica);
  document.documentElement.classList.toggle('grande', a.grande); document.documentElement.classList.toggle('quieto', a.quieto);
  render.particulas.reducido = a.quieto || calmado; reduce(a.quieto || calmado);
}
let calidad = NITIDEZ, V = null, pantalla = '', pausado = false, forzada = null, cinta = null;
const dedo = { activo: false, x: 0, y: 0, ax: 0, ay: 0, id: -1 }, ancla = { x: 0, y: 0, jx: 0, jy: 0 };
let subida = 0, subX = 0, subY = 0;

// una partida de antes de la v4 pasa a una sola moneda, con un único aviso
let corteEnCola = false;
/** El aviso de vuelta: cuatro líneas con icono. Sigue en la partida (también tras recargar) hasta tocar VALE. */
function avisaV4() {
  if (!perfil.avisoVuelta?.length || pantalla !== 'mejoras' || capa.querySelector('.velo') || ui.querySelector('.p-fiesta')) return;
  const cierra = hoja(capa, [el('h2', {}, '¡Hay cambios!'), el('div', { class: 'vuelta' }, perfil.avisoVuelta.map((l) => el('p', {}, ic(l.icono, 32), el('span', {}, l.texto))))],
    boton('VALE', () => { perfil.avisoVuelta = []; persiste(); cierra(); }, 'principal'), { sinX: true });
}
function migra() {
  if (migrar(perfil, datos)) guardado.guarda(perfil);
  if (PRONTO.includes(perfil.personaje)) perfil.personaje = 'mordi';   // sigue siendo suyo: solo se guarda para más adelante
}
function persiste(forzar = false) {
  guardado.guarda(perfil);
  guardado.sincroniza(perfil, forzar).then(adopta);
}
function adopta(otro) {
  if (!otro) return;
  perfil = otro; migra(); aplicaAjustes(); guardado.guarda(perfil);
  if (pantalla !== 'juego') abrir('mejoras');
}

const app = {
  capa: () => capa,   // donde suben las hojas
  datos, sonido, ui: null,
  get perfil() { return perfil; },
  get viaje() { return V; },
  abrir, viajar, avisa, persiste, icono, pregunta,
  get sinGuardar() { return guardado.estado().fallo; },
  // partida pegada desde Ajustes
  importa(otra) { perfil = { ...otra, enCurso: null }; migra(); aplicaAjustes(); persiste(true); abrir('mejoras'); avisa('Partida cargada.'); },
  mundo: () => P.mundoDe(datos, perfil.mundo) || datos.MUNDOS[0],
  cambia(fn) { const r = fn(perfil); aplicaAjustes(); persiste(); return r; },
  suena(n) { sonido.audio(); sonido.toca(n); },
  // acción del contrato de src/meta: {ok, motivo?}
  haz(r, sonidoOk = 'compra') { app.suena(r.ok ? sonidoOk : 'no'); if (r.ok) persiste(); else if (r.motivo) avisa(r.motivo); return r.ok; },
  compra(tipo, id) {
    const ok = P.comprar(perfil, datos, tipo, id);
    app.suena(ok ? 'compra' : 'no');
    if (ok) persiste(); else { const a = P.catalogo(perfil, datos).find((x) => x.tipo === tipo && x.id === id); avisa(a.estado === 'bloqueado' ? a.condicion : a.estado === 'max' ? 'Ya está al máximo' : 'Todavía no te alcanza: excava otra vez'); }
    return ok;
  },
};

const bCasa = el('button', { type: 'button', class: 'esquina ir-mejoras' }, 'MEJORAS');
const bSon = el('button', { type: 'button', class: 'esquina', style: 'left:8px', 'aria-label': 'Pausa' }, pic(30, 30, (g) => { g.fillStyle = '#fff4e0'; g.fillRect(7, 5, 6, 20); g.fillRect(18, 5, 6, 20); }));
bCasa.onclick = () => abrir('mejoras');
bSon.onclick = () => pausa();
ui.append(capa);
const hud = creaHud(ui, app);
ui.append(bCasa, bSon);
app.ui = ui;

function pausa() {
  if (!V || V.fase !== 'juego' || pausado) return;
  pausado = true; dedo.activo = false; V.suelta();
  capa.replaceChildren(el('div', { class: 'velo', style: 'justify-content:center;gap:14px;padding:24px' },
    el('h1', { style: 'text-align:center' }, 'EN PAUSA'),
    boton('SEGUIR', () => { pausado = false; capa.replaceChildren(); }, 'principal'),
    boton(el('span', {}, sonido.mudo ? 'Activar sonido' : 'Silenciar'), () => { app.cambia((p) => { p.ajustes.mudo = !p.ajustes.mudo; }); pausado = false; pausa(); }),
    boton('Salir del viaje', () => {
      const este = V;
      confirmaSalida(app, este, () => { pausado = false; capa.replaceChildren(); este.abandona(); })
        .then(() => { if (V === este && V.fase === 'juego' && pausado) { pausado = false; capa.replaceChildren(); } });   // «Seguir excavando»
    })));
  capa.firstChild.querySelector('.principal').style.flex = 'none'; bloquea();
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && pausado && !dialogos.firstChild) { pausado = false; capa.replaceChildren(); } }, { once: true });
}

function abrir(nombre, extra) {
  avisoN?.remove();   // el aviso es de la pantalla en la que salió
  if (nombre === 'juego') return viajar();
  if (nombre === 'resultado') { extra = { informe: extra }; nombre = 'mejoras'; }
  else if (nombre === 'mejoras' && extra === undefined) extra = {};
  if (!PANTALLAS[nombre]) nombre = 'mejoras';
  if (V && V.fase !== 'fin' && V.fase !== 'listo') V.abandona();
  V = null; pantalla = nombre; pausado = false; dedo.activo = false;
  bloquea(); hud.muestra(false); bSon.hidden = bCasa.hidden = true; cv.style.visibility = 'hidden';
  configura({ escala: Math.min(2, devicePixelRatio || 1) });
  sonido.musica('casa');
  PANTALLAS[nombre].monta(capa, app, extra);
  if (!corteEnCola) avisaV4();
}

function viajar(semilla, antes) {
  const cfg = P.configViaje(perfil, datos, { semilla: semilla ?? forzada ?? undefined });
  V = creaViaje(cfg);
  cinta = graba(V);
  aplicaCalidad(false);
  V.estreno = app.estreno; app.estreno = null;   // lo recién comprado brilla al salir
  if (antes) repite(V, antes);   // relevo: se rehace el viaje antes de conectar dibujo y sonido
  pantalla = 'juego'; pausado = false; dedo.activo = false;
  bloquea(); capa.replaceChildren(); cv.style.visibility = ''; bSon.hidden = false; bCasa.hidden = perfil.viajes === 0;   // la primera vez, directo a morder
  render.carga(V, { ...datosDeViaje(app), vistos: perfil.ajustes }); sonido.conecta(V.bus); sonido.musica(V.mundo.id); hud.muestra(true, V);
  V.bus.on('inicio', () => { bCasa.hidden = true; });
  if (antes) {
    bCasa.hidden = V.fase !== 'listo';
  }
  V.bus.on('cofre', () => sonido.toca('cofre'));
  V.bus.on('guardian_llega', () => hud.llega(V));
  render.particulas.ignora = V.mundo.guardian?.nombre;   // su nombre ya va en el cartel
  V.bus.on('fin', (r) => {
    const totalAntes = perfil.gemas, informe = P.aplicaViaje(perfil, datos, r);
    if (informe) informe.totalAntes = totalAntes;   // el resultado cuenta desde aquí
    persiste(true); sonido.toca('fin');
    const este = V; hud.muestra(false); bSon.hidden = bCasa.hidden = true;   // nada que tocar hasta el resultado
    setTimeout(() => { if (V === este) abrir('resultado', informe); }, 650);
  });
}

// ---------- entrada ----------
// en la app del iPhone el juego va en un iframe: sin esto, arrastrar puede mover la página de fuera
for (const t of ['touchstart', 'touchmove']) cv.addEventListener(t, (e) => e.preventDefault(), { passive: false });
let caja = null;   // medir el lienzo en cada movimiento del dedo obliga a recalcular la página
const toque = (e) => { const b = caja ||= cv.getBoundingClientRect(); dedo.x = e.clientX - b.left; dedo.y = e.clientY - b.top; };
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); sonido.audio();
  if (dedo.activo && !e.isPrimary) return;   // un segundo dedo no le quita el mando al primero
  caja = null; toque(e);
  if (pantalla !== 'juego' || !V) return;
  if (pausado) return;
  perfil.ajustes.arrastrado = true;
  dedo.activo = true; dedo.id = e.pointerId; llegada = null; sube = null; marca.x = dedo.x; marca.y = dedo.y; marca.t = performance.now();
  ancla.x = dedo.x; ancla.y = dedo.y; ancla.jx = V.J.x; ancla.jy = V.J.y - render.camara.y;
  V.mueveDedo();
  try { cv.setPointerCapture(e.pointerId); } catch { /* evento sintético */ }
});
cv.addEventListener('pointermove', (e) => { if (dedo.activo && e.pointerId === dedo.id) { toque(e); if (V) gesto(); V?.mueveDedo(); } });
const suelta = (e) => { if (e.pointerId === dedo.id) { dedo.activo = false; subida = performance.now(); subX = dedo.x; subY = dedo.y; V?.suelta(); } };
cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
ui.addEventListener('contextmenu', (e) => { if (!e.target.closest('textarea')) e.preventDefault(); });   // mantener pulsado no saca el menú del móvil

// La criatura apunta algo por encima del dedo para que no la tape. Con timón relativo, el dedo es una palanca.
// el destino es donde está el dedo, como en el prototipo. Al alcanzar un dedo quieto no da vueltas a su
// alrededor: sigue recto (tirando hacia abajo) hasta que el dedo se mueva
let llegada = null;
// Subir sin poner el dedo por encima: si sube deprisa estando por debajo de la criatura, manda la dirección del gesto
// hasta que baje o se ponga por encima. Bajar y los lados siguen como siempre.
let sube = null; const marca = { x: 0, y: 0, t: 0 };
function gesto() {
  const t = performance.now(), dx = dedo.x - marca.x, dy = dedo.y - marca.y, d = Math.hypot(dx, dy), dt = t - marca.t;
  if (d < 36 && dt < 240) return;
  if (d >= 36 && d / dt > 0.15 && !perfil.ajustes.relativo) {
    if (sube) sube = dy > Math.abs(dx) * 0.5 ? null : { x: dx / d, y: dy / d };
    else if (dy < -Math.abs(dx) * 0.6 && dedo.y > (V.J.y - render.camara.y) * render.vista.C) sube = { x: dx / d, y: dy / d };
  }
  marca.x = dedo.x; marca.y = dedo.y; marca.t = t;
}
function apunta() {
  if (!dedo.activo) return;
  const { C, ox } = render.vista, cam = render.camara.y;
  let x, y;
  if (perfil.ajustes.relativo) {
    x = V.J.x + ((dedo.x - ancla.x) / C) * 1.6; y = V.J.y + ((dedo.y - ancla.y) / C) * 1.6;
    if (Math.hypot(dedo.x - ancla.x, dedo.y - ancla.y) < 6) y = V.J.y + 3;
  } else {
    x = (dedo.x - ox) / C; y = dedo.y / C + cam;
    if (llegada && Math.hypot(dedo.x - llegada.x, dedo.y - llegada.y) > 12) llegada = null;
    if (!llegada && Math.hypot(x - V.J.x, y - V.J.y) < 0.7 && V.fase === 'juego') llegada = { x: dedo.x, y: dedo.y, a: V.J.ang };
    if (sube && y < V.J.y - 1) sube = null;
    if (sube) { llegada = null; x = V.J.x + sube.x * 4; y = V.J.y + sube.y * 4; }
    else if (llegada) {
      const d = Math.PI / 2 - llegada.a; llegada.a += Math.atan2(Math.sin(d), Math.cos(d)) * 0.03;
      x = V.J.x + Math.cos(llegada.a) * 4; y = V.J.y + Math.sin(llegada.a) * 4;
    }
  }
  x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100;
  dedo.ax = x * C + ox; dedo.ay = (y - cam) * C;
  V.apunta(x, y);
}

// ---------- bucle ----------
let raf = 0, quietos = 0, antes = 0, resto = 0, chequeo = 0;
function paso() {
  apunta();
  render.antes();
  V.paso(PASO);
  render.actualiza(PASO);
}
function aplicaCalidad(prepara) {
  if (render.vista.dpr === Math.min(devicePixelRatio || 1, calidad)) return false;
  render.vista.tope = calidad; render.medir(prepara); return true;
}
// Se empieza con la nitidez de un móvil flojo y se sube si sobra: se baja tapado por las cartas y solo se sube
// entre viajes. Un tope del navegador a 30 (bajo consumo, iframes) no cuenta como ir lento.
const NIVELES = [1, 1.25, 1.5, 2], tramos = [];
let trabajo = 0;
function juzga(intervalo, ms) {
  tramos.push(intervalo); trabajo += ms;
  if (tramos.length < 90) return;
  tramos.sort((a, b) => a - b);
  const periodo = tramos[9], lentos = tramos.filter((x) => x > periodo * 1.6).length / 90, media = trabajo / 90, i = NIVELES.indexOf(calidad);
  if ((lentos > 0.2 || media > 12 || periodo > 40) && i > 0) calidad = NIVELES[i - 1];
  else if (lentos < 0.03 && media < 5 && i < NIVELES.length - 1) calidad = NIVELES[Math.min(i + (media < 3 ? 2 : 1), NIVELES.length - 1)];
  tramos.length = 0; trabajo = 0;
  try { almacen.setItem('tt-nitidez2', calidad); } catch { /* sin almacén */ }
}
// lectura para mandar en una captura (Ajustes > Ver FPS)
const motor = /Chrom|Edg/.test(navigator.userAgent) ? 'Chromium' : /AppleWebKit/.test(navigator.userAgent) ? 'WebKit' + (/iPhone|iPad/.test(navigator.userAgent) ? ' iOS' : '') : 'otro';
const lectura = el('div', { style: 'position:fixed;left:4px;right:48px;top:calc(156px + var(--sr));z-index:20;font:700 11px/1.4 monospace;color:#fff;background:#000c;padding:2px 6px;border-radius:6px;pointer-events:none;text-align:center' });
let vistos = 0, peor = 0, desde = 0, obra = 0;
function mideFps(ms, intervalo, coste) {
  if (!perfil.ajustes.fps || !location.hash.includes('debug')) { lectura.remove(); return; }
  if (!lectura.isConnected) document.body.append(lectura);
  vistos++; peor = Math.max(peor, intervalo); obra += coste;
  if (ms - desde < 500) return;
  lectura.textContent = `${Math.round((vistos * 1000) / (ms - desde))} fps · peor ${Math.round(peor)} ms · js ${(obra / vistos).toFixed(1)} ms · dpr ${render.vista.dpr}/${devicePixelRatio} · ${cv.width}x${cv.height} · ${motor}`;
  vistos = 0; peor = 0; obra = 0; desde = ms;
}
function cuadro(ms) {
  raf = requestAnimationFrame(cuadro);
  const t0 = performance.now(), intervalo = antes ? ms - antes : PASO * 1000;
  // sin cámara lenta hasta 15 fps: cada fotograma da los pasos que le tocan y dibuja el punto intermedio
  const dt = Math.max(0, Math.min(0.1, intervalo / 1000)); antes = ms; resto += dt;
  if (!V) { resto = 0; mideFps(ms, intervalo, 0); return; }
  if (pausado) { resto = 0; if (quietos++ > 1) return; } else quietos = 0;
  let n = 0; while (resto >= PASO - 1e-4 && n++ < 7) { if (!pausado) paso(); resto -= PASO; }
  if (resto >= PASO) resto = 0;
  render.particulas.franja = hud.franja; render.particulas.libre = hud.libre;
  render.dibuja(dedo, pausado ? 1 : Math.max(0, resto / PASO));
  hud.actualiza(V);
  hud.cerca(render.cabeza);
  const coste = performance.now() - t0;
  mideFps(ms, intervalo, coste);
  // en el instante del corazón se guarda: recargar durante la gloria lo paga igual
  if (V.gano && !V.ganoGuardado) { V.ganoGuardado = true; perfil.enCurso = V.resumen(); guardado.guarda(perfil); }
  if (V.fase !== 'juego') return;
  if ((chequeo += dt) > 4) { chequeo = 0; perfil.enCurso = V.resumen(); guardado.guarda(perfil); }
  if (!pausado) juzga(intervalo, coste);
}

function alOcultar() {
  perfil.ajustes.visto = Date.now();
  cancelAnimationFrame(raf); raf = 0; dedo.activo = false; V?.suelta(); sonido.pausa(true);
  if (V && V.fase !== 'fin' && V.fase !== 'listo') { perfil.enCurso = V.resumen(); pausado = true; }
  persiste(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) alOcultar();
  else if (!raf) {
    antes = 0; sonido.pausa(false); raf = requestAnimationFrame(cuadro);
    if (pausado) { pausado = false; pausa(); }
  }
});
window.addEventListener('pagehide', () => { if (V && V.fase !== 'fin' && V.fase !== 'listo') perfil.enCurso = V.resumen(); guardado.guarda(perfil); });

let medida = '';
addEventListener('scroll', () => { caja = null; }, true); addEventListener('resize', () => { caja = null; });
new ResizeObserver(() => { caja = null; const m = cv.clientWidth + 'x' + cv.clientHeight; if (m === medida) return; const giro = medida && (cv.clientWidth > cv.clientHeight) !== (+medida.split('x')[0] > +medida.split('x')[1]); medida = m; render.medir(); if (giro) pausa(); }).observe(cv);
{ let n = 0; try { n = +almacen.getItem('tt-nitidez2'); } catch { /* sin almacén */ } if ([1, 1.25, 1.5, 2].includes(n)) calidad = render.vista.tope = n; }
render.medir(); medida = cv.clientWidth + 'x' + cv.clientHeight;
document.fonts?.load(`30px 'Dela Gothic One'`).then(() => render.particulas.olvidaFuentes(), () => {});
vistePiel(); aplicaAjustes();

const entra = () => { migra(); abrir('mejoras'); };

// Relevo entre versiones de la página publicada: la vieja entrega partida y viaje, la nueva los retoma.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ perfil: JSON.stringify({ ...perfil, enCurso: null }), viaje: V && V.fase !== 'fin' && V.fase !== 'listo' ? cinta : null }));
// El sistema cerró la app a medio viaje: se dice qué se ha cobrado.
function viajeCortado(r) {
  const cierra = hoja(capa, [
    el('h2', {}, 'Tu viaje se cortó'), el('p', {}, 'Lo que comiste ya es tuyo:'),
    el('div', { class: 'totales' }, el('div', {}, ic('gema', 40), el('b', {}, '+' + cifra(r.gemas)), el('small', {}, 'gemas')),
      el('div', {}, ic('mision_bajar', 40), el('b', {}, r.prof + ' m'), el('small', {}, 'hondo'))),
  ], [boton('SEGUIR', () => { cierra(); avisaV4(); }, 'principal')], { sinX: true });
}
async function arranca() {
  let relevo = null, cortado = null;
  if (hot?.ready) {
    try { relevo = await Promise.race([new Promise((ok) => hot.ready(ok)), new Promise((ok) => setTimeout(ok, 1500))]); } catch { /* sin relevo */ }
    relevo = relevo?.perfil ? relevo : hot.data?.perfil ? hot.data : null;
  }
  const heredado = relevo && deserializa(relevo.perfil);
  if (heredado) perfil = heredado;
  migra();
  if (!heredado) {
    const r = P.recuperaViaje(perfil, datos);   // un viaje interrumpido paga lo comido
    cortado = r;
  }
  guardado.guarda(perfil); aplicaAjustes();
  if (heredado && relevo.viaje) {
    try { viajar(relevo.viaje.semilla, relevo.viaje); if (V.fase === 'juego') pausa(); }
    catch (e) { console.warn('relevo', e); perfil.enCurso = V?.resumen() || null; V = null; P.recuperaViaje(perfil, datos); entra(); }
  } else {
    if (perfil.porCelebrar) cortado = null;   // llegó al corazón: se celebra, no «se cortó»
    // en un mundo ya despierto no hay fiesta, pero tampoco «se cortó»: llegó, y ve su resultado
    const llego = cortado?.gano ? cortado : null;
    if (llego) cortado = null;
    if (perfil.viajes === 0) viajar(); else { corteEnCola = !!cortado; entra(); if (llego) abrir('resultado', llego); }
  }
  if (cortado) viajeCortado(cortado);
  corteEnCola = false;
  perfil.ajustes.visto = Date.now();
  raf = requestAnimationFrame(cuadro);
  guardado.arranca(perfil).then(adopta);
}
arranca();

if (location.hash.includes('debug')) {
  window.__tt = {
    get estado() {
      return {
        pantalla, pausado, perfil, guardado: guardado.estado(), vista: render.vista, camara: render.camara.y,
        viaje: V && { fase: V.fase, x: V.J.x, y: V.J.y, e: V.J.e, gan: V.gan, mineral: V.mineral, combo: V.J.combo, carga: V.carga, cuenta: V.cuenta, ents: V.ents.map((e) => [e.tipo, e.x, e.y]), prof: V.J.max },
      };
    },
    mandos: { apunta: (x, y) => V?.apunta(x, y), suelta: () => V?.suelta(), viajar },
    avanzar(seg) { for (let i = 0; i < seg * 60 && V && V.fase !== 'fin'; i++) paso(); },
    dar(recurso, n) { if (recurso === 'gemas') perfil.gemas += n; else if (recurso === 'fichas') perfil.fichas += n; else perfil.minerales[recurso] = (perfil.minerales[recurso] || 0) + n; persiste(); },
    abrir, semilla: (n) => { forzada = n; },
    get V() { return V; }, COLS,
  };
}
