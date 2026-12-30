// Arranque, pantallas, bucle y pausa.
import datos from './datos/index.js';
import { creaViaje, PASO, COLS } from './motor/viaje.js';
import * as P from './meta/progreso.js';
import { creaGuardado, parejaNube } from './meta/guardado.js';
import { creaRender } from './dibujo/render.js';
import { creaSonido } from './sonido/sonido.js';
import { creaHud } from './ui/hud.js';
import { el, boton } from './ui/componentes.js';
import * as madriguera from './ui/madriguera.js';
import * as mejoras from './ui/mejoras.js';
import * as equipo from './ui/equipo.js';
import * as misiones from './ui/misiones.js';
import * as resultado from './ui/resultado.js';
import * as mutacion from './ui/mutacion.js';
import * as ajustes from './ui/ajustes.js';

const PANTALLAS = { madriguera, mejoras, equipo, misiones, resultado, ajustes };
const cv = document.getElementById('lienzo'), ui = document.getElementById('ui');
const capa = el('div'), dialogos = el('div');

// el arte es opcional: lo que falte se dibuja en sencillo
const arte = {};
await Promise.all(['personajes', 'aliados', 'mundos', 'iconos', 'materiales'].map(async (n) => { try { arte[n] = await import(`./arte/${n}.js`); } catch { /* todavía no está */ } }));

let almacen; try { almacen = window.localStorage; almacen.getItem('x'); } catch { almacen = { getItem: () => null, setItem: () => { throw new Error('sin almacén'); } }; }
let avisoT = 0;
function avisa(texto) { const a = el('div', { class: 'aviso', role: 'status' }, texto); ui.append(a); clearTimeout(avisoT); avisoT = setTimeout(() => a.remove(), 4000); }
let colaDialogo = Promise.resolve();
function pregunta(titulo, texto, opciones) {
  const p = colaDialogo.then(() => new Promise((ok) => {
    ui.append(dialogos);
    dialogos.replaceChildren(el('div', { class: 'dialogo', role: 'dialog' }, el('h2', {}, titulo), el('p', {}, texto), ...opciones.map(([t, v]) => boton(t, () => { dialogos.replaceChildren(); ok(v); }))));
  }));
  colaDialogo = p;
  return p;
}
const guardado = creaGuardado({
  almacen, nube: parejaNube(window.claude), avisa,
  conflicto: (local, suyo, cuando) => pregunta('Hay dos partidas distintas', `Aquí: ${local.viajes} viajes, ${local.gemas} gemas. En la nube (${new Date(cuando).toLocaleString('es')}): ${suyo.viajes} viajes, ${suyo.gemas} gemas.`, [['Usar la de aquí', 'local'], ['Usar la de la nube', 'nube']]),
  pasiva: () => pregunta('Abierto en otra pestaña', 'Para no perder nada, solo una puede guardar.', [['Jugar aquí', true]]).then(() => { V = null; perfil = guardado.tomar(); abrir('madriguera'); }),
});
let perfil = guardado.carga();
P.recuperaViaje(perfil, datos);          // un viaje interrumpido paga lo comido
guardado.guarda(perfil);

const render = creaRender(cv, arte), sonido = creaSonido();
sonido.mudo = perfil.ajustes.mudo;
let V = null, pantalla = '', pausado = false, forzada = null;
const dedo = { activo: false, x: 0, y: 0, ax: 0, ay: 0, id: -1 }, ancla = { x: 0, y: 0, jx: 0, jy: 0 };
let subida = 0, subX = 0, subY = 0;

function persiste(forzar = false) {
  guardado.guarda(perfil);
  guardado.sincroniza(perfil, forzar).then(adopta);
}
function adopta(otro) {
  if (!otro) return;
  perfil = otro; sonido.mudo = perfil.ajustes.mudo; guardado.guarda(perfil);
  if (pantalla !== 'juego') abrir('madriguera');
}

const app = {
  datos, arte, sonido,
  get perfil() { return perfil; },
  get viaje() { return V; },
  abrir, viajar,
  cambia(fn) { fn(perfil); sonido.mudo = perfil.ajustes.mudo; persiste(); },
  compra(tipo, id) {
    const ok = P.comprar(perfil, datos, tipo, id);
    sonido.audio(); sonido.toca(ok ? 'compra' : 'no');
    if (ok) persiste(); else { const a = P.catalogo(perfil, datos).find((x) => x.tipo === tipo && x.id === id); avisa(a.estado === 'bloqueado' ? a.condicion : a.estado === 'max' ? 'Ya está al máximo' : 'Todavía no te alcanza: excava otra vez'); }
    return ok;
  },
  elige(i) { if (V?.elige(i)) { capa.replaceChildren(); hud.muestra(true, V); } },
  habilidad() { sonido.audio(); V?.usaHabilidad(); },
};

const bSon = el('button', { type: 'button', class: 'icono', 'aria-label': 'Sonido' });
const bCasa = el('button', { type: 'button', class: 'icono casa', 'aria-label': 'La Madriguera' }, '⌂');
const pintaSon = () => { bSon.textContent = perfil.ajustes.mudo ? '✕' : '♪'; };
bSon.onclick = () => { app.cambia((p) => { p.ajustes.mudo = !p.ajustes.mudo; }); pintaSon(); sonido.audio(); };
bCasa.style.cssText = 'right:auto;left:8px';
bCasa.onclick = () => abrir('madriguera');
pintaSon();
ui.append(capa, bSon, bCasa);
const hud = creaHud(ui, app);

function abrir(nombre, extra) {
  if (nombre === 'juego') return viajar();
  if (V && V.fase !== 'fin' && V.fase !== 'listo') V.abandona();
  V = null; pantalla = nombre; pausado = false; dedo.activo = false;
  hud.muestra(false); bSon.hidden = bCasa.hidden = true;
  (PANTALLAS[nombre] || madriguera).monta(capa, app, extra);
}

function viajar(semilla) {
  V = creaViaje(P.configViaje(perfil, datos, { semilla: semilla ?? forzada ?? undefined }));
  pantalla = 'juego'; pausado = false; dedo.activo = false;
  capa.replaceChildren(); bSon.hidden = false; bCasa.hidden = perfil.viajes === 0;   // la primera vez, directo a morder
  render.carga(V); sonido.conecta(V.bus); hud.muestra(true, V);
  V.bus.on('inicio', () => { bCasa.hidden = true; });
  V.bus.on('mutacion', () => { dedo.activo = false; hud.muestra(false); mutacion.monta(capa, app, V); });
  V.bus.on('fin', (r) => {
    const informe = P.aplicaViaje(perfil, datos, r);
    persiste(true); sonido.toca('fin');
    const este = V; hud.muestra(false);
    setTimeout(() => { if (V === este) abrir('resultado', informe); }, 450);
  });
}

// ---------- entrada ----------
const toque = (e) => { const b = cv.getBoundingClientRect(); dedo.x = e.clientX - b.left; dedo.y = e.clientY - b.top; };
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); sonido.audio(); toque(e);
  if (pantalla !== 'juego' || !V) return;
  if (pausado) { pausado = false; capa.replaceChildren(); }
  if (performance.now() - subida < 300 && Math.hypot(dedo.x - subX, dedo.y - subY) < 48) V.usaHabilidad();   // soltar y tocar dos veces
  dedo.activo = true; dedo.id = e.pointerId;
  ancla.x = dedo.x; ancla.y = dedo.y; ancla.jx = V.J.x; ancla.jy = V.J.y - render.camara.y;
  V.mueveDedo();
  try { cv.setPointerCapture(e.pointerId); } catch { /* evento sintético */ }
});
cv.addEventListener('pointermove', (e) => { if (dedo.activo && e.pointerId === dedo.id) { toque(e); V?.mueveDedo(); } });
const suelta = (e) => { if (e.pointerId === dedo.id) { dedo.activo = false; subida = performance.now(); subX = dedo.x; subY = dedo.y; V?.suelta(); } };
cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// La criatura apunta algo por encima del dedo para que no la tape. Con timón relativo, el dedo es una palanca.
const ALZA = 40;
function apunta() {
  if (!dedo.activo) return;
  const { C, ox } = render.vista, cam = render.camara.y;
  let x, y;
  if (perfil.ajustes.relativo) {
    x = V.J.x + ((dedo.x - ancla.x) / C) * 1.6; y = V.J.y + ((dedo.y - ancla.y) / C) * 1.6;
    if (Math.hypot(dedo.x - ancla.x, dedo.y - ancla.y) < 6) y = V.J.y + 3;
  } else { x = (dedo.x - ox) / C; y = (dedo.y - ALZA) / C + cam; }
  dedo.ax = x * C + ox; dedo.ay = (y - cam) * C;
  V.apunta(x, y);
}

// ---------- bucle ----------
let raf = 0, antes = 0, resto = 0, sumaDt = 0, marcos = 0, chequeo = 0;
function paso() {
  apunta();
  V.paso(PASO);
  render.actualiza(PASO);
}
function cuadro(ms) {
  raf = requestAnimationFrame(cuadro);
  const dt = antes ? Math.min(0.05, (ms - antes) / 1000) : PASO; antes = ms; resto += dt;
  if (!V) { resto = 0; return; }
  let n = 0; while (resto >= PASO * 0.75 && n++ < 3) { if (!pausado) paso(); resto -= PASO; }
  render.dibuja(dedo);
  if (V.fase !== 'fin') hud.dibuja(render.g, V, render.vista, render.tiempo, render.particulas.rotulo);
  if (V.fase !== 'juego') { sumaDt = marcos = 0; return; }
  if ((chequeo += dt) > 4) { chequeo = 0; perfil.enCurso = V.resumen(); guardado.guarda(perfil); }
  sumaDt += dt;
  if (++marcos >= 90) { if (sumaDt / marcos > 0.024 && render.vista.dpr > 1.25) { render.vista.tope = Math.max(1.25, render.vista.dpr - 0.375); render.medir(); } sumaDt = marcos = 0; }
}

function alOcultar() {
  cancelAnimationFrame(raf); raf = 0; dedo.activo = false; V?.suelta(); sonido.pausa(true);
  if (V && V.fase !== 'fin' && V.fase !== 'listo') { perfil.enCurso = V.resumen(); if (V.fase !== 'mutacion') pausado = true; }
  persiste(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) alOcultar();
  else if (!raf) {
    antes = 0; sonido.pausa(false); raf = requestAnimationFrame(cuadro);
    if (pausado) capa.replaceChildren(el('div', { class: 'aviso' }, 'En pausa. Toca para seguir.'));
  }
});
window.addEventListener('pagehide', () => { if (V && V.fase !== 'fin' && V.fase !== 'listo') perfil.enCurso = V.resumen(); guardado.guarda(perfil); });

let medida = '';
new ResizeObserver(() => { const m = cv.clientWidth + 'x' + cv.clientHeight; if (m === medida) return; medida = m; render.medir(); }).observe(cv);
render.medir(); medida = cv.clientWidth + 'x' + cv.clientHeight;
document.fonts?.load(`30px 'Dela Gothic One'`).then(() => render.particulas.olvidaFuentes(), () => {});
render.particulas.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (perfil.viajes === 0) viajar(); else abrir('madriguera');
raf = requestAnimationFrame(cuadro);
guardado.arranca(perfil).then(adopta);

if (location.hash.includes('debug')) {
  window.__tt = {
    get estado() {
      return {
        pantalla, pausado, perfil, guardado: guardado.estado(), vista: render.vista, camara: render.camara.y,
        viaje: V && { fase: V.fase, x: V.J.x, y: V.J.y, e: V.J.e, gan: V.gan, mineral: V.mineral, combo: V.J.combo, carga: V.carga, cuenta: V.cuenta, ents: V.ents.map((e) => [e.tipo, e.x, e.y]), opciones: V.opciones.map((m) => m.id), prof: V.J.max },
      };
    },
    mandos: { apunta: (x, y) => V?.apunta(x, y), suelta: () => V?.suelta(), habilidad: () => app.habilidad(), elige: (i) => app.elige(i), viajar },
    avanzar(seg) { for (let i = 0; i < seg * 60 && V && V.fase !== 'fin' && V.fase !== 'mutacion'; i++) paso(); },
    dar(recurso, n) { if (recurso === 'gemas') perfil.gemas += n; else if (recurso === 'fichas') perfil.fichas += n; else perfil.minerales[recurso] = (perfil.minerales[recurso] || 0) + n; persiste(); },
    abrir, semilla: (n) => { forzada = n; },
    get V() { return V; }, COLS,
  };
}
