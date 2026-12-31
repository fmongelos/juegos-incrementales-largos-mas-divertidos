// Pinta un viaje con el arte. Lee el estado, no lo cambia.
import { TAU } from './formas.js';
import { creaTerreno } from './terreno.js';
import { creaParticulas } from './particulas.js';
import { creaCamara } from './camara.js';
import { creaInterpola } from './interpola.js';
import { COLS } from '../motor/mundo.js';
import * as M from '../arte/materiales.js';
import { alCargar, precarga } from '../arte/imagenes.js';
import * as W from '../arte/mundos.js';
import { personaje } from '../arte/personajes.js';
import { aliado, huevo } from '../arte/aliados.js';
import { creaAdornos } from './adornos.js';
import { cofre } from '../arte/equipo.js';
import * as FX from '../arte/efectos.js';
import { mascota } from '../arte/mascotas.js';
import { icono } from '../arte/iconos.js';

const FH = 390;
// media anchura de la cabeza respecto a su talla (medida sobre el dibujo)
const ANCHURA = { brasa: 1.38, nox: 1.29 };
// el cuerpo sigue el camino de verdad: puntos cada tanto (en casillas) por detrás de la cabeza
const TRAMO = 0.6, ANILLOS = 5;
const SUELO = new Set(['vacio', 'tierra', 'dura']);
const { min, max } = Math;

export function creaRender(cv) {
  const g = cv.getContext('2d', { alpha: false });
  const adornos = creaAdornos();
  const terreno = creaTerreno((q, c, r, x, y) => fija(q, c, r, x, y), (q, x0, y0, w, h) => adornos.pinta(q, x0, y0, w, h)), fx = creaParticulas(), camara = creaCamara();
  const vista = { W: 0, H: 0, C: 24, CP: 36, ox: 0, dpr: 1, tope: 1.5 };
  let V = null, t = 0, fondo = null, cielo = null, gemas = null, raices = new Map(), golpe = 0, mascotaId = null;
  const cola = Array.from({ length: ANILLOS }, () => ({ x: 0, y: 0 })), huellas = [], pet = { x: 7, y: 0 };
  const opc = {}, opcAliado = { perezoso: true }, opcCelda = {};
  const trozos = FX.creaTrozos(), atados = new Float64Array(24); let iman = 0, ultTrozo = 0;
  const arteDe = () => (W.MUNDOS[V.mundo.id] ? V.mundo.id : W.MUNDOS[V.mundo.base] ? V.mundo.base : 'huerto');

  function medir(prepara = true) {
    const b = cv.getBoundingClientRect();
    const Wd = vista.W = Math.max(280, b.width), H = vista.H = Math.max(400, b.height), dpr = vista.dpr = Math.min(devicePixelRatio || 1, vista.tope);
    cv.width = Math.round(Wd * dpr); cv.height = Math.round(H * dpr);
    const C = Math.min(Wd, 480, H * 0.62) / COLS; vista.CP = Math.ceil(C * dpr); vista.C = vista.CP / dpr;
    vista.ox = Math.round(((Wd - vista.C * COLS) / 2) * dpr) / dpr;
    M.configura({ escala: dpr });
    if (V && prepara) preparaTodo();
  }

  // El fondo entero se hornea en una sola imagen: un solo blit opaco por fotograma.
  let colorFondo = '#000';
  function horneaFondo() {
    const id = arteDe(), A = W.MUNDOS[id], { W: w, H, dpr } = vista;
    fondo = M.lienzo(w * dpr, (H + FH) * dpr);
    const q = fondo.getContext('2d', { alpha: false });
    q.scale(dpr, dpr);
    q.fillStyle = colorFondo = M.mezcla(A.hondo[0], A.hondo[1], 0.55); q.fillRect(0, 0, w, H + FH);
    const orig = q.drawImage.bind(q); let n = 0;
    q.drawImage = (...a) => { if (n++) orig(...a); };          // sin el degradado, que no casa al repetir
    W.pintaFondo(q, id, { w, h: H + FH, camY: 0, t: 0 });
    delete q.drawImage;
    const p = V.mundo.paleta;
    cielo = null;
    document.documentElement.style.setProperty('--vin', A.hondo[1] + '99');
    if (p?.cielo) {
      cielo = M.lienzo(w * dpr, 300 * dpr);
      const k = cielo.getContext('2d'), C = vista.C, ox = vista.ox, s = 300;
      k.scale(dpr, dpr);
      const gr = k.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, p.cielo[0]); gr.addColorStop(0.6, p.cielo[1]); gr.addColorStop(1, p.cielo[2]);
      k.fillStyle = gr; k.fillRect(0, 0, w, s);
      M.halo(k, w * 0.82, s - C * 3.4, C * 4, '#fff6c0', 1); M.disco(k, w * 0.82, s - C * 3.4, C * 1.3, '#fff3b0');
      for (let capa = 0; capa < 2; capa++) {
        k.fillStyle = p.colinas[capa]; k.beginPath(); k.moveTo(0, s);
        for (let x = 0; x <= COLS + 1; x++) k.quadraticCurveTo(x * C + ox - C / 2, s - C * (capa ? 0.6 + M.hash(x, 2) * 0.7 : 1.6 + M.hash(x, 1) * 1.8), x * C + ox, s - C * (capa ? 0.5 : 1.4));
        k.lineTo(w, s); k.fill();
      }
    }
  }
  function horneaGemas() {
    const C = vista.C, dpr = vista.dpr;
    gemas = { estratos: V.mundo.estratos.map((e) => {
      const hz = (color, gorda) => { const L = C * (gorda ? 1.7 : 1.3), c = M.lienzo(L * dpr, L * dpr), q = c.getContext('2d'); q.scale(dpr, dpr); W.dibujaGema(q, L / 2, L / 2, C * (gorda ? 0.48 : 0.36), color, gorda); return c; };
      return { gema: hz(e.gema, false), gorda: hz(e.g2, true) };
    }) };
  }
  function preparaTodo() { caliente = false; telon = V.fase === 'listo' || V.fase === 'mutacion'; raices = new Map(); horneaFondo(); horneaGemas(); adornos.prepara(V, arteDe(), vista.C, vista.dpr); terreno.prepara(V, vista, { fondo, cielo, alto: FH }); }

  let estela = null, migas = 0, reloj = 0, caliente = false, telon = false, tareas = [], resto = 0; const rastro = [];
  const ESTADOS = ['reposo', 'muerde', 'furia', 'dolor', 'feliz', 'habilidad'];
  // Todo lo que costaría un tirón (dibujos de cada gesto, aliados, fondo, gemas) se crea a trocitos,
  // tras un telón del color de la tierra, antes del primer toque.
  function calienta() {
    const C = vista.C, usa = (c) => g.drawImage(c, 0, 0, 1, 1, 0, 0, 1, 1);   // usar un lienzo obliga a rasterizarlo ya
    tareas = [() => usa(fondo), () => { if (cielo) usa(cielo); }, () => { for (const e of gemas.estratos) { usa(e.gema); usa(e.gorda); } }];
    // las texturas de cada estrato, antes de que se llegue a él
    const muestra = M.lienzo(8, 8).getContext('2d');
    for (let e = 0; e < V.mundo.estratos.length; e++) tareas.push(() => { W.pintaTerreno(muestra, V.mundo.id, { C, cols: 1, filas: 1, x0: 0, y0: 0, solido: () => true, dura: () => true, estrato: () => e }); usa(muestra.canvas); });
    for (const estado of ['muerde', 'reposo', 'feliz', 'furia', 'habilidad', 'dolor']) for (const tk of [0.01, 0.26, 0.51, 0.76]) tareas.push(() => {
      personaje(g, C * 3, C * 6, talla(estado === 'furia' ? 1.25 : 1), tk, { id: V.cfg.personaje.id, ang: Math.PI / 2, cola, estado });
    });
    for (const a of V.aliados) for (const estado of ['muerde', 'furia']) for (const k0 of [0, 4]) tareas.push(() => {
      for (let k = k0; k < k0 + 4; k++) aliado(g, C * 3, C * 6, C * (1.25 + a.nivel * 0.03), k / 8, { id: a.def.id, ang: Math.PI / 2, estado, nivel: a.nivel, formas: a.formas });
    });
    resto = Math.max(0, tareas.length - 9);
    caliente = true;
  }
  // se dibuja más grande que su colisión, para que se le lea la cara; Bocaza agranda la cabeza de forma clara, del
  // nivel 0 (C*1,7) al máximo (C*3,1)
  const talla = (f = 1) => vista.C * min(3.4, min(3.1, 1.69 + max(0, V.st.rad - 0.8)) * f);   // con tope también en frenesí: sin él la cabeza llegaba a 5 casillas
  alCargar((id) => { if (V && /^(fondo_|parte_)/.test(id)) preparaTodo(); }); // personajes, guardianes y aliados se pintan cada cuadro: no hay que rehornear
  function carga(viaje, extra = {}) {
    V = viaje; estela = extra.estela || null; rastro.length = 0; huellas.length = 0; mascotaId = extra.mascota || null; // las piezas de equipo no se cuelgan encima del bicho en la partida
    iman = 0; trozos.limpia();
    M.configura({ escala: vista.dpr });
    precarga([`fondo_${V.mundo.id}`, `pj_${V.cfg.personaje.id}`, 'pj_mordi']); // pj_mordi: sus primos usan su dibujo; pedidas al empezar, llegan antes de verse
    const suyo = `guardian_${V.mundo.id}`; setTimeout(() => precarga([suyo]), 1200); // el guardián entra justo detrás del fondo, antes de que se le pueda ver
    fx.limpia(); camara.centra(V, vista); preparaTodo(); camara.centra(V, vista); golpe = 0; pet.x = V.J.x - 2; pet.y = V.J.y - 1;
    fx.conecta(V.bus, () => gemas);
    V.bus.on('sucia', terreno.repinta);
    V.bus.on('golpe', (fuente, seg, info) => { golpe = 1; senala(fuente, seg, info); });
    vistos = extra.vistos || null; cartelitos.length = 0; pegon = null;
    V.bus.on('rompe', (c, r, que, quien) => {
      if (quien === 'iman') iman = 1;
      else if (que === 'roca' || que === 'dura') trozos.salta(c + 0.5, r + 0.5, Math.max(0, Math.round(V.st.roca - 1)), que === 'roca' ? '#948ca8' : V.mundo.estratos[V.J.estrato]?.tierra[0] || '#9b6038');
    });
    caliente = false;
  }

  // qué te ha golpeado: lo más cercano de su clase destella, con lo perdido al lado
  let pegon = null, vistos = null, cabeza = null; const cartelitos = [];
  function senala(fuente, seg, info) {
    const J = V.J, cerca = (l) => l.reduce((a, b) => (!a || Math.hypot(b.x - J.x, b.y - J.y) < Math.hypot(a.x - J.x, a.y - J.y) ? b : a), null);
    const e = cerca(V.ents.filter((q) => q.def.id === fuente || q.tipo === fuente)) || cerca(V.fis.rocas.filter((q) => q.v).map((q) => ({ x: q.c + 0.5, y: q.y + 0.5 })));
    const lejos = !e || Math.hypot(e.x - J.x, e.y - J.y) > 5;
    pegon = { e: lejos ? { x: J.x + Math.cos(J.ang), y: J.y + Math.sin(J.ang) } : e, s: `${info?.que ? info.que + ' ' : ''}−${seg} s`, v: 1.1 };
  }
  // la primera vez que sale algo, dos o tres palabras a su lado y no vuelve más
  const PRIMERA = { topo: 'Topo: ¡cómelo!', raiz: 'Raíz: rebota', frenesi: '¡Cómelo todo!' };
  function presenta(clave, donde) { vistos['visto_' + clave] = true; cartelitos.push({ clave, donde, v: 2.8 }); }
  function senales(X, Y, juego) {
    const C = vista.C, J = V.J, an = COLS * C;
    // solo dentro del hueco libre (bajo la barra de energía y la pausa, a la izquierda de la de metros): fuera, no se pinta
    const tam = document.documentElement.classList.contains('grande') ? 24 : 18, libre = fx.libre;
    const pon = (s, x, y, color, v) => {
      const medio = fx.ancho(s, color, tam) / 2 + 2, derecha = Math.min(an, (libre?.derecha ?? vista.W) - vista.ox);
      if (y - tam * 0.8 < (libre?.arriba ?? 0) || y + tam * 0.8 > vista.H || medio * 2 > derecha) return;
      fx.rotulo(g, s, Math.max(medio, Math.min(derecha - medio, x)), y, tam, color, Math.min(1, v * 3));
    };
    if (pegon) {
      const x = X(pegon.e.x), y = Y(pegon.e.y);
      g.strokeStyle = '#fff'; g.lineWidth = 3 + 3 * Math.abs(Math.sin(pegon.v * 18)); g.beginPath(); g.arc(x, y, C * (0.9 + (1.1 - pegon.v) * 0.4), 0, TAU); g.stroke();
      pon(pegon.s, x + (pegon.e.x < COLS / 2 ? 2.4 : -2.4) * C, y - C * 0.6, '#fff', pegon.v);
    }
    if (!juego) return;
    if (vistos && !cartelitos.length) {
      const topo = !vistos.visto_topo && V.ents.find((e) => e.def.id === 'topo' && Y(e.y) > 200 && Y(e.y) < vista.H - 80);
      if (J.furia > 0 && !vistos.visto_frenesi) presenta('frenesi', () => ({ x: J.x, y: J.y + 3 }));
      else if (topo) presenta('topo', () => ({ x: topo.x, y: topo.y - 1.3 }));
      else if (!vistos.visto_raiz && V.reg.ids.raiz !== undefined) {
        busca: for (let r = Math.floor(J.y) + 2; r < J.y + 7; r++) for (let c = 2; c < COLS - 2; c++) if (V.g.ver(c, r) === V.reg.ids.raiz) { presenta('raiz', () => ({ x: c + 0.5, y: r - 0.6 })); break busca; }
      }
    }
    for (const k of cartelitos) { const d = k.donde(); pon(PRIMERA[k.clave], X(d.x), Y(d.y), '#fff', k.v); }
  }
  const interpola = creaInterpola(), propios = [camara, pet];
  const antes = () => interpola.antes(V, propios);
  function anota() {
    const J = V.J, h = huellas[0];
    if (h && Math.abs(J.y - h.y) > 4) { huellas.length = 0; return; }
    if (h && (J.x - h.x) ** 2 + (J.y - h.y) ** 2 < 0.04) return;
    const n = huellas.length >= 40 ? huellas.pop() : {};
    n.x = J.x; n.y = J.y; huellas.unshift(n);
  }
  function actualiza(dt) {
    anota();
    // velocidad que se note: migas de tierra que quedan atrás cuando corre
    const h = huellas[3];
    if (h && V.fase === 'juego' && !fx.reducido && (migas += dt) > 0.09 && Math.hypot(V.J.x - h.x, V.J.y - h.y) > 0.5) {
      migas = 0; const e = V.mundo.estratos[V.J.estrato];
      if (e) fx.chispas(V.J.x - Math.cos(V.J.ang) * 0.7, V.J.y - Math.sin(V.J.ang) * 0.7, e.tierra[0], 2, 3);
    }
    t += dt; golpe = Math.max(0, golpe - dt * 2.5);
    fx.actualiza(V.J, dt);
    if (pegon && (pegon.v -= dt) <= 0) pegon = null;
    if (cartelitos.length && (cartelitos[0].v -= dt) <= 0) cartelitos.length = 0;
    trozos.actualiza(dt); iman = Math.max(0, iman - dt * 2.2);
    if (estela && (reloj += dt) > 0.045) { reloj = 0; rastro.unshift({ x: V.J.x, y: V.J.y }); if (rastro.length > 10) rastro.pop(); }
    camara.sigue(V, vista, dt);
    if (mascotaId) { pet.x += (V.J.x - 2.2 - pet.x) * dt * 2.5; pet.y += (V.J.y - 2 - pet.y) * dt * 2.5; }
  }

  function raiz(q0, c, r, x, y) {
    const C = vista.C, gr = V.g, k = gr.ver(c, r);
    let m = 0, b = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { if (gr.ver(c + dx, r + dy) === k) m |= 1 << b; b++; }
    const clave = m * 4 + ((c + r) & 3);
    let s = raices.get(clave);
    if (!s) {
      s = M.lienzo(C * 2 * vista.dpr, C * 2 * vista.dpr); const q = s.getContext('2d'); q.scale(vista.dpr, vista.dpr);
      W.pintaRaiz(q, C / 2, C / 2, C, (dx, dy) => !!(m & (1 << ((dy + 1) * 3 + (dx + 1) - (dy > 0 || (dy === 0 && dx > 0) ? 1 : 0)))));
      raices.set(clave, s);
    }
    q0.drawImage(s, x - C, y - C, C * 2, C * 2);
  }

  // Lo quieto se hornea dentro del terreno; lo que se mueve se estampa cada fotograma.
  const VIVAS = new Set(['luz', 'huevo', 'gas', 'burbuja', 'llave', 'geiser', 'lava', 'corriente', 'agua']);
  // lo que hace daño lleva la misma marca en todos los mundos: pinchos rojos
  const PELIGRO = new Set(['estalactita', 'cristal_negro', 'esquirla', 'abeja']);
  function marca(q, x, y, r) {
    q.fillStyle = '#ff2f4e'; q.strokeStyle = '#2a0410'; q.lineWidth = 2; q.beginPath();
    for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU, R = k % 2 ? r * 0.72 : r; q.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
    q.closePath(); q.fill(); q.stroke();
  }
  function fija(q, c, r, x, y) {
    const d = V.reg.tipos[V.g.ver(c, r)], C = vista.C, n = c * 31 + r;
    if (SUELO.has(d.id) || d.cofre || VIVAS.has(d.id)) return;
    if (d.id === 'gema' || d.id === 'gorda') { const gorda = d.id === 'gorda'; W.dibujaGema(q, x, y, C * (gorda ? 0.48 : 0.36), W.MUNDOS[arteDe()].gema[n % 5 === 0 ? 1 : 0], gorda); return; }
    if (d.id === 'raiz') return raiz(q, c, r, x, y);
    if (PELIGRO.has(d.id)) marca(q, x, y, C * 0.6);
    if (W.CELDAS.includes(d.id)) W.pintaCelda(q, arteDe(), d.id, x, y, C, d.id === 'mineral' ? (((1 - n * 0.53) % 1.6) + 1.6) % 1.6 : 0, n);
    else if (d.pinta) d.pinta(q, x - C / 2, y - C / 2, C, () => false, V.mundo.estratos[V.g.estratoDe(r)]);
  }
  function cosas(X, Y, r0, r1) {
    const C = vista.C, gr = V.g, tipos = V.reg.tipos, id = arteDe();
    g.fillStyle = '#fff';
    for (let r = Math.max(2, r0); r <= r1; r++) for (let c = 0; c < COLS; c++) {
      const d = tipos[gr.ver(c, r)];
      if (SUELO.has(d.id)) continue;
      const n = c * 31 + r;
      if (d.cofre) { opcCelda.tipo = d.cofre; cofre(g, X(c + 0.5), Y(r + 0.45), C * 1.35, t + n, opcCelda); continue; }
      if (d.id === 'huevo') { huevo(g, X(c + 0.5), Y(r + 0.4), C * 1.5, t, { mundo: id, estado: 'tiembla' }); continue; }
      if (VIVAS.has(d.id)) { if (W.CELDAS.includes(d.id)) W.pintaCelda(g, id, d.id, X(c + 0.5), Y(r + 0.5), C, t, n); else d.pinta?.(g, X(c), Y(r), C, () => false, V.mundo.estratos[gr.estratoDe(r)]); continue; }
      if ((d.id === 'gema' || d.id === 'gorda') && (t * 0.9 + n * 0.37) % 2 < 0.25) { const x = X(c + 0.72), y = Y(r + 0.26); g.fillRect(x - C * 0.2, y - 1, C * 0.4, 2); g.fillRect(x - 1, y - C * 0.2, 2, C * 0.4); }
    }
  }

  function entidades(X, Y) {
    const C = vista.C, id = arteDe();
    for (const e of V.ents) {
      const x = X(e.x), y = Y(e.y), r = e.r * C;
      if (y < -r * 2 || y > vista.H + r * 2) continue;
      if (PELIGRO.has(e.def.id)) marca(g, x, y, r * 1.35);
      if (e.tipo === 'guardian') W.guardian(g, x, y, r * 2.5, t, { mundo: V.mundo.base || id, estado: e.inv > 0 ? 'herido' : e.vida === 1 && e.vidaMax > 1 ? 'furioso' : 'activo', aviso: e.pegada > 0 ? 0 : Math.max(0, 1 - Math.min(e.cdRoca ?? 9, e.cdCae ?? 9, e.cdCria ?? 9) / 0.45) });
      else if (W.ENEMIGOS.some((q) => q.id === e.def.id)) W.enemigo(g, x, y, r * 2.3, t, { id: e.def.id, vx: e.vx });
      else e.def.dibuja?.(g, x, y, r * 2, t, e);
    }
  }

  // dedo: {activo, x, y (px del lienzo), ax, ay (punto al que apunta)}
  function dibuja(dedo, alfa = 1) {
    interpola.pon(V, propios, alfa);
    try { escena(dedo); } finally { interpola.quita(); }
  }
  function escena(dedo) {
    const { W: ancho, H, C, CP, dpr, ox } = vista, J = V.J, camY = camara.y;
    const juego = V.fase === 'juego', impulso = V.ctx.impulsado();
    g.setTransform(1, 0, 0, 1, 0, 0);
    // la sacudida va en píxeles enteros: a medias, cada trozo se remuestrea entero
    const mueve = fx.reducido ? 0 : fx.sacude * 0.5;
    const sx = mueve ? Math.round((Math.random() - 0.5) * mueve * 2 * dpr) / dpr : 0, sy = mueve ? Math.round((Math.random() - 0.5) * mueve * 2 * dpr) / dpr : 0;
    // los dibujos de calentamiento van antes que el fondo, que los tapa: después se veía un segundo gusano en el cielo
    if (!telon && caliente && V.fase !== 'juego') tareas.shift()?.();
    // el terreno ya trae el fondo; solo se rellena lo que los trozos no cubren (al sacudir, los filos)
    g.fillStyle = colorFondo;
    if (camY < 0) {
      // sobre la fila 0: en el Huerto sigue el color alto del cielo; en las cuevas, la pintura del fondo, casada con la del suelo
      if (cielo) g.fillStyle = V.mundo.paleta.cielo[0];
      g.fillRect(0, 0, cv.width, cv.height);
      const h = Math.min(cv.height, Math.round(sy * dpr) - Math.round(camY * CP)), P = Math.round(FH * dpr), x = Math.round(ox * dpr), an = COLS * CP;
      if (!cielo && h > 0) g.drawImage(fondo, x, ((-h % P) + P) % P, an, h, x + Math.round(sx * dpr), 0, an, h);
    }
    else {
      const izq = Math.ceil((ox + sx) * dpr), der = Math.floor((ox + sx + COLS * C) * dpr), arriba = Math.ceil(sy * dpr);
      if (izq > 0) g.fillRect(0, 0, izq, cv.height);
      if (der < cv.width) g.fillRect(der, 0, cv.width - der, cv.height);
      if (sy) g.fillRect(0, sy > 0 ? 0 : cv.height + arriba, cv.width, Math.abs(arriba));
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.save();
    g.translate(ox + sx, sy);
    const yc = Math.round(camY * CP) / dpr, X = (x) => x * C, Y = (y) => y * C - yc;
    if (camY < 0 && cielo) g.drawImage(cielo, -ox, 2 * C - yc - 300, ancho, 300);
    if (!caliente) calienta();
    if (telon && V.fase !== 'listo' && V.fase !== 'mutacion') telon = false;   // ya está jugando: se enseña todo
    if (telon) {
      // el terreno de la primera pantalla y los gestos de arranque; lo demás, uno por fotograma ya a la vista
      let tiras = 0;
      while (tiras < 2 && terreno.adelanta(g, camY, H + C * 8)) tiras++;
      if (!tiras) { if (tareas.length > resto) tareas.shift()(); else telon = false; }
      g.fillStyle = colorFondo; g.fillRect(-ox - 20, -20, ancho + 40, H + 40); g.restore(); return;
    }
    const vuelo = V.fase === 'canon';
    if (vuelo) {
      terreno.adelanta(g, V.cfg.inicio - (H * 0.34) / C, H);
      const e = V.mundo.estratos[V.g.estratoDe(Math.max(2, J.y | 0))];
      g.fillStyle = e.tierra[0]; g.fillRect(-ox, Math.max(0, 2 * C - yc), ancho, H);
      g.fillStyle = e.tierra[2];
      for (let k = 0; k < 22; k++) { const u = (k * 0.618 + t * (fx.reducido ? 0 : 3)) % 1; g.fillRect((Math.abs(Math.sin(k * 91.7)) % 1) * COLS * C, (1 - u) * H, C * 0.3, C * (1.5 + (k % 3))); }
    } else terreno.dibuja(g, camY, yc, H);
    const r0 = Math.max(0, Math.floor(camY) - 1), r1 = Math.ceil(camY + H / C) + 1;
    const gr = V.g, ID = V.reg.ids, id = arteDe();
    if (!vuelo) cosas(X, Y, r0, r1);
    for (const i of V.fis.mechas) if (i >= 0) { const r = gr.filaDe[(i / COLS) | 0], c = i % COLS; M.halo(g, X(c + 0.5), Y(r + 0.5), C * (1.6 - gr.mecha[i]), '#fff27a', 0.6 + 0.4 * Math.sin(t * 40)); }
    for (const i of V.fis.temblando) if (i >= 0 && gr.tipo[i] === ID.roca) { const r = gr.filaDe[(i / COLS) | 0], c = i % COLS; W.pintaCelda(g, id, 'roca', X(c + 0.5) + Math.sin(t * 60) * 2.5, Y(r + 0.5), C, t, 0); }
    for (const q of V.fis.rocas) if (q.v) W.pintaCelda(g, id, 'roca', X(q.c + 0.5), Y(q.y + 0.5), C, t, 0);
    if (J.y > gr.fondo - 45) W.corazon(g, X(COLS / 2), Y(gr.fondo + 1) - C * 2.4, C * 8, t, { mundo: V.mundo.base || id, despierto: V.fase === 'gloria' || V.fase === 'fin' });
    entidades(X, Y);
    let mira;
    if (dedo.activo) mira = Math.atan2(dedo.ay - Y(J.y), dedo.ax - ox - X(J.x));
    const st = V.st;
    const RC = C * (0.66 + Math.max(0, st.rad - 0.8) * 0.34);
    if (estela) { g.fillStyle = estela; for (let k = 2; k < rastro.length; k++) { g.globalAlpha = 0.45 * (1 - k / 10); g.beginPath(); g.arc(X(rastro[k].x) + Math.sin(k * 2.3 + t * 6) * C * 0.25, Y(rastro[k].y) + Math.cos(k * 1.7 + t * 5) * C * 0.25, C * (0.3 - k * 0.018), 0, TAU); g.fill(); } g.globalAlpha = 1; }
    for (let k = 0; k < V.aliados.length; k++) {
      const a = V.aliados[k];
      opcAliado.id = a.def.id; opcAliado.ang = J.ang; opcAliado.estado = J.furia > 0 ? 'furia' : 'muerde'; opcAliado.nivel = a.nivel; opcAliado.formas = a.formas;
      aliado(g, X(a.x), Y(a.y), C * (1.25 + a.nivel * 0.03), t + k, opcAliado);
    }
    if (mascotaId) mascota(g, X(pet.x), Y(pet.y), C * 1.1, t, { id: mascotaId, estado: 'viaje' });
    // se recorre lo andado hacia atrás y se deja un punto cada TRAMO casillas
    // la cabeza va interpolada: las huellas que aún le quedan por delante no cuentan (la cola temblaba)
      let i0 = 0;
      while (i0 < 3 && huellas[i0] && (huellas[i0].x - J.x) * Math.cos(J.ang) + (huellas[i0].y - J.y) * Math.sin(J.ang) > 0) i0++;
      for (let k = 0, i = i0, px = J.x, py = J.y, falta = TRAMO; k < ANILLOS; ) {
      const h = huellas[i];
      if (!h) { cola[k].x = X(px) - X(J.x); cola[k].y = Y(py) - Y(J.y); k++; continue; }
      const d = Math.hypot(h.x - px, h.y - py);
      if (d < falta) { falta -= d; px = h.x; py = h.y; i++; continue; }
      px += ((h.x - px) / d) * falta; py += ((h.y - py) / d) * falta; falta = TRAMO;
      cola[k].x = X(px) - X(J.x); cola[k].y = Y(py) - Y(J.y); k++;
    }
    const mordiendo = J.muerde || J.feliz > 0, dolor = J.inv > 0 || J.aturd > 0, feliz = J.feliz > 0 || V.fase === 'gloria' || V.fase === 'canon';
    // Hilda: un hilo a cada gema que tira hacia sí (ninguno suelto); las chispas y los trozos, 12 como mucho
    fx.lento = juego && J.furia > 0 && V.cfg.personaje.id === 'hilda';
    if (fx.lento) { let n = 0; fx.vuelos((x, y) => { atados[2 * n] = X(x); atados[2 * n + 1] = Y(y); n++; }, 12); FX.hilos(g, X(J.x), Y(J.y), atados, n, t); }
    fx.tope = 12 - trozos.vivos();
    fx.dibuja(g, C, yc, COLS, 'debajo');
    trozos.dibuja(g, X, Y, C);
    let tam = talla((J.furia > 0 ? 1.25 : 1) * (V.impulsos[1].t > 0 && V.impulsos[1].rad > 0.8 ? 1.3 : 1));
    const quien = V.cfg.personaje.id, frenesi = juego && J.furia > 0, jx = X(J.x), jy = Y(J.y);
    // la cabeza entera a la vista: junto a los lados encoge un poco y se corre hacia dentro (se cava donde siempre)
    const medio = ANCHURA[quien] || 1.16, barra = C * 1.4 * Math.max(0, Math.min(1, (tam / C - 1.9) / 1.2)), libre = Math.min(jx, COLS * C - barra - jx);
    tam = Math.max(Math.min(tam, C * 1.8), Math.min(tam, (libre + C * 1.2) / medio));
    const hx = Math.max(tam * medio, Math.min(jx, COLS * C - barra - tam * medio));
    // lo recién comprado se enseña los tres primeros segundos: cada mejora con lo suyo, sin letras
    const estreno = juego && V.dur < 3 ? V.estreno : null;
    fx.grande = !!estreno?.has('valor');
    if (estreno?.has('boca')) { g.strokeStyle = '#fff27a'; g.lineWidth = 3 + 3 * Math.abs(Math.sin(t * 6)); g.beginPath(); g.arc(jx, jy, (J.rad + 0.35) * C, 0, TAU); g.stroke(); }
    if (estreno?.has('taladro') && Math.floor(t * 5) !== ultTrozo) { ultTrozo = Math.floor(t * 5); trozos.salta(J.x + Math.cos(J.ang), J.y + Math.sin(J.ang), 5, '#948ca8'); }
    if (juego) {
      FX.anilloIman(g, jx, jy, st.iman * C, estreno?.has('iman') ? 1 - (t * 1.4) % 1 * 0.7 : iman);
      if (frenesi) FX.frenesiDetras(g, quien, huellas, X, Y, hx, jy, tam, C, t, J.ang);
      else FX.estelaRapidez(g, huellas, X, Y, hx, jy, tam, C, Math.round((st.vel / 3.1 - 1) / 0.11) + (estreno?.has('rapidez') ? 4 : 0));
    }
    { // siempre visible: el golpe se cuenta con un destello y un retroceso, no desapareciendo
      opc.x = J.x * C; opc.y = J.y * C; // recorrido real, para animar al paso
      opc.id = quien; opc.ang = V.fase === 'listo' ? Math.PI / 2 : J.ang; opc.cola = cola; opc.mira = mira;
      opc.estado = J.furia > 0 ? 'furia' : dolor ? 'dolor' : impulso ? 'habilidad' : mordiendo ? 'muerde' : feliz ? 'feliz' : 'reposo';
      opc.vel = impulso ? 1 : undefined;
      // topa con algo duro (roca, tierra dura o muro justo delante): el dibujo rebota, entorna los ojos y echa chispas
      const delante = V.reg.tipos[V.g.ver(Math.floor(J.x + Math.cos(J.ang) * 0.7), Math.floor(J.y + Math.sin(J.ang) * 0.7))];
      opc.choque = V.fase === 'juego' && J.furia <= 0 && ((J.muerde && (delante.roca || delante.dura)) || !!delante.solida);
      personaje(g, hx, jy, tam, t, opc);
    }
    if (frenesi) FX.frenesiDelante(g, quien, hx, jy, J.ang, tam, t);
    if (V.azucar > 0) { g.fillStyle = '#ffb02a40'; g.strokeStyle = '#ffd23a'; g.lineWidth = 2 + (V.dulce || 1); g.beginPath(); g.arc(hx, jy, RC * 1.35, 0, TAU); g.fill(); g.stroke(); }     // rebozada en miel
    if (J.escudo > 0) { g.strokeStyle = '#8df2ffcc'; g.lineWidth = 3; g.beginPath(); g.arc(hx, jy, tam * 0.68, 0, TAU); g.stroke(); }
    if (vuelo) fx.rotulo(g, '¡ATAJO!', (COLS * C) / 2, H * 0.62, 34, '#fff');
    else fx.dibuja(g, C, yc, COLS, 'encima', J);
    senales(X, Y, juego);
    cabeza = juego || vuelo ? { x: ox + hx, y: jy, r: tam * medio } : null;
    // dormido: tres zetas subiendo de la cabeza
    if (juego && V.dormido) for (let k = 0; k < 3; k++) {
      const u = vistos?.quieto ? k / 3 : (t * 0.55 + k / 3) % 1, lado = hx > (COLS * C) / 2 ? -1 : 1;
      fx.rotulo(g, 'z', ox + hx + lado * (tam * 0.3 + u * 26), jy - tam * medio - 6 - u * 44, 16 + u * 14, '#cfe3ff', Math.min(1, (1 - u) * 2.5));
    }
    g.restore();
    // la viñeta de cada mundo va en CSS (gratis); solo el mundo a oscuras necesita luz en el lienzo
    if (W.MUNDOS[id].oscuro) W.ambiente(g, id, { w: ancho, h: H, jx: ox + X(J.x), jy: Y(J.y), t });
    if (ox > 1) { g.fillStyle = '#0009'; g.fillRect(0, 0, ox, H); g.fillRect(ancho - ox, 0, ox, H); }
    if (golpe > 0) { g.strokeStyle = `rgba(255,30,70,${golpe * 0.7})`; g.lineWidth = 26; g.strokeRect(0, 0, ancho, H); }
    if (fx.destello > 0) { g.globalAlpha = fx.destello * 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, ancho, H); g.globalAlpha = 1; }
    if (dedo.activo) { g.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0); g.fillStyle = '#ffffff1f'; g.strokeStyle = '#ffffff73'; g.lineWidth = 3; g.beginPath(); g.arc(dedo.x, dedo.y, 30, 0, TAU); g.fill(); g.stroke(); }
  }

  return { g, vista, camara, particulas: fx, medir, carga, antes, actualiza, dibuja, get tiempo() { return t; }, get templando() { return telon; }, get cabeza() { return cabeza; } };
}
