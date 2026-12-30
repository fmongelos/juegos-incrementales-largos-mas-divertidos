import { imagen } from '../arte/imagenes.js';
// Ruleta del Topo: cada sector mide exactamente su probabilidad de este giro.
// El premio se decide y se guarda antes de girar; tocar la rueda salta la animación.
import { el, boton, marco, pic, ic, hoja, conPrecio, estaQuieto, repinta } from './componentes.js';
import { PREMIOS } from '../arte/ruleta.js';
import { icono } from '../arte/iconos.js';
import { pieza, pCirculo, TINTA, disco, sombraSuave } from '../arte/materiales.js';
import * as R from '../meta/ruleta.js';

const TAU = Math.PI * 2, PCT = (v) => String(Math.round(v * 10) / 10).replace('.', ',') + ' %';
const ICONO = { gemas: 'gema', mineral: 'ambar', mutacion: 'mandibula', especial: 'estrellaPremio' };

export function monta(raiz, app) {
  const p = app.perfil, tabla = R.tabla(p), c = R.contador(p), precio = R.precioFicha(p);
  const L = Math.min(innerWidth - 24, innerHeight < 640 ? 210 : 340);
  let ang = 0, giro = null;
  const tramos = []; let a = 0;
  for (const s of tabla) { const w = (s.ahora / 100) * TAU; if (w) tramos.push({ s, a, w }); a += w; }

  const rueda = pic(L, L, (g, W) => {
    const x = W / 2, y = W / 2 + 6, R0 = W * 0.42;
    if (giro) { const u = Math.min(1, (performance.now() - giro.t0) / giro.dur), k = 1 - (1 - u) ** 3; const antes = ang; ang = giro.desde + (giro.hasta - giro.desde) * k; if (Math.floor(ang * 5) !== Math.floor(antes * 5) && u < 0.98) app.sonido.toca('tic'); if (u >= 1) acaba(); }
    sombraSuave(g, x + 8, y + 10, R0 * 1.2, R0 * 1.2, 0.45);
    pieza(g, pCirculo(x, y, R0 * 1.12), { color: '#b0723a', contorno: TINTA, grosor: 3, d: R0 * 0.08 });
    g.save(); g.translate(x, y); g.rotate(ang);
    for (const { s, a: a0, w } of tramos) {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R0, a0 - Math.PI / 2, a0 + w - Math.PI / 2); g.closePath(); g.fillStyle = PREMIOS[s.sector].color; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 3; g.stroke();
      g.save(); g.rotate(a0 + w / 2); const t = Math.min(R0 * 0.34, Math.max(16, w * R0 * 0.55)); icono(g, ICONO[s.sector], 0, -R0 * 0.66, t); g.restore();
      disco(g, Math.cos(a0 - Math.PI / 2) * R0 * 1.04, Math.sin(a0 - Math.PI / 2) * R0 * 1.04, 4, '#fff4e0');
    }
    g.restore();
    pieza(g, pCirculo(x, y, R0 * 0.24), { color: '#8a5a44', contorno: TINTA, grosor: 3, d: 6 });
    const cara = imagen('tend_feria'); // el topo feriante pintado; hasta que llega, la carita de siempre
    if (cara) { const an = R0 * 0.6, w = cara.naturalWidth * 0.83, h = cara.naturalHeight * 0.56; disco(g, x, y, R0 * 0.22, '#ffe9b0'); g.drawImage(cara, cara.naturalWidth * 0.17, 0, w, h, x - an / 2, y - (an * h) / w / 2 - 3, an, (an * h) / w); }
    else {
      for (const s of [-1, 1]) { disco(g, x + s * R0 * 0.08, y - 3, R0 * 0.045, '#fff'); disco(g, x + s * R0 * 0.08, y - 2, R0 * 0.025, TINTA); }
      disco(g, x, y + R0 * 0.07, R0 * 0.05, '#ff9a90');
    }
    g.fillStyle = '#fffaf0'; g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 14, y - R0 * 1.17); g.lineTo(x + 14, y - R0 * 1.17); g.lineTo(x, y - R0 * 0.86); g.closePath(); g.fill(); g.stroke();
  }, { vivo: true });

  function acaba() {
    if (!giro) return;
    const g = giro; giro = null; ang = g.hasta; app.suena('premio');
    const pr = g.r.premio;
    const texto = pr.tipo === 'gemas' ? `${pr.cantidad} gemas` : pr.tipo === 'mineral' ? `${pr.cantidad} de ${pr.elegir ? 'mineral' : R.opcionesMineral(p)[0].nombre.toLowerCase()}` : pr.tipo === 'mutacion' ? pr.nombre : pr.nombre;
    const elegir = pr.tipo === 'mineral' && pr.elegir;
    hoja(raiz, [ic(ICONO[pr.tipo], 100), el('h2', {}, '¡' + texto + '!'),
      el('p', {}, pr.tipo === 'mutacion' ? 'Empiezas el próximo viaje con ella: ' + pr.desc : pr.tipo === 'especial' ? 'Premio único: no se repite.' : elegir ? '¿Qué mineral quieres?' : 'Ya está en tu bolsa.'),
      elegir ? el('div', { class: 'fila' }, R.opcionesMineral(p).map((m) => boton(m.nombre, () => { app.haz(R.elegirMineral(p, m.id)); monta(raiz, app); }, 'verde'))) : null,
    ], elegir ? [] : boton('¡BIEN!', () => monta(raiz, app), 'principal'));
  }
  const gira = () => {
    if (giro) { giro.t0 = 0; return; }
    const r = R.girar(p);
    if (!app.haz(r, 'abre')) return;
    const t = tramos.find((x) => x.s.sector === r.sector) || { a: 0, w: TAU };
    const destino = -(t.a + t.w * (0.2 + Math.random() * 0.6));
    const este = giro = { r, t0: performance.now(), dur: estaQuieto() ? 1 : 2600, desde: ang, hasta: destino + TAU * (Math.ceil(ang / TAU) + 4) };
    const b = raiz.querySelector('.principal .rotulo'); b.textContent = 'SALTAR';
    // el final no depende de la animación: con movimiento reducido (o la pestaña a medias) también llega
    if (estaQuieto()) { ang = este.hasta; repinta(rueda); acaba(); } else setTimeout(() => { if (giro === este && rueda.isConnected) acaba(); }, este.dur + 120);
  };
  rueda.style.pointerEvents = 'auto'; rueda.onclick = gira;

  const premios = () => hoja(raiz, [el('h2', {}, 'Premios'),
    el('div', { class: 'leyenda' }, tabla.map((s) => el('div', {}, el('i', { style: 'background:' + PREMIOS[s.sector].color }), ic(ICONO[s.sector], 22), el('span', {}, s.nombre), el('b', {}, PCT(s.ahora))))),
    c.faltan ? el('p', {}, c.faltan === 1 ? '¡Especial seguro en este giro!' : `Especial seguro en ${c.faltan} giros`) : null]);
  const cambia = !p.fichas && p.chatarra >= precio;
  marco(raiz, app, {
    titulo: 'Ruleta del Topo', volver: 'plaza', monedas: ['fichas', 'chatarra'], clase: 'calma-plaza',
    cuerpo: [
      el('div', { class: 'destacado' }, rueda, el('h2', {}, p.fichas === 1 ? 'Tienes 1 ficha' : p.fichas ? `Tienes ${p.fichas} fichas` : 'Sin fichas'),
        p.fichas || cambia ? null : el('p', {}, 'Se ganan con las misiones y excavando.')),
      c.mineralPendiente ? el('div', { class: 'fila' }, R.opcionesMineral(p).map((m) => boton(m.nombre, () => { app.haz(R.elegirMineral(p, m.id)); monta(raiz, app); }, 'quieta corta'))) : null,
      boton([ic('estrellaPremio', 24), el('span', {}, 'Premios y probabilidades')], premios, 'quieta corta'),
      p.fichas && p.chatarra >= precio ? boton(el('span', {}, conPrecio(app, 'Otra ficha', { chatarra: precio })), () => { app.haz(R.comprarFicha(p)); monta(raiz, app); }, 'quieta corta') : null,
    ],
    principal: p.fichas ? { texto: 'GIRAR', icono: 'ficha', onclick: gira } : cambia ? { texto: conPrecio(app, 'UNA FICHA', { chatarra: precio }), onclick: () => { app.haz(R.comprarFicha(p)); monta(raiz, app); } } : { texto: 'VIAJAR', onclick: () => app.viajar() },
  });
}
