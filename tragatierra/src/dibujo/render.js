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
import { personajeEquipado, cofre } from '../arte/equipo.js';
import { mascota } from '../arte/mascotas.js';
import { icono } from '../arte/iconos.js';

const FH = 390;
// el cuerpo sigue el camino de verdad: puntos cada tanto (en casillas) por detrás de la cabeza
const TRAMO = 0.6, ANILLOS = 5;
const SUELO = new Set(['vacio', 'tierra', 'dura']);

export function creaRender(cv) {
  const g = cv.getContext('2d', { alpha: false });
  const adornos = creaAdornos();
  const terreno = creaTerreno((q, c, r, x, y) => fija(q, c, r, x, y), (q, x0, y0, w, h) => adornos.pinta(q, x0, y0, w, h)), fx = creaParticulas(), camara = creaCamara();
  const vista = { W: 0, H: 0, C: 24, CP: 36, ox: 0, dpr: 1, tope: 1.5 };
  let V = null, t = 0, fondo = null, cielo = null, gemas = null, raices = new Map(), golpe = 0, mascotaId = null, equipo = null;
  const cola = Array.from({ length: ANILLOS }, () => ({ x: 0, y: 0 })), huellas = [], pet = { x: 7, y: 0 };
  const opc = {}, opcAliado = { perezoso: true }, opcCelda = {};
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
      const o = { id: V.cfg.personaje.id, ang: Math.PI / 2, cola, equipo: enViaje, estado };
      (enViaje ? personajeEquipado : personaje)(g, C * 3, C * 6, talla(estado === 'furia' ? 1.25 : 1), tk, o);
    });
    for (const a of V.aliados) for (const estado of ['muerde', 'furia']) for (const k0 of [0, 4]) tareas.push(() => {
      for (let k = k0; k < k0 + 4; k++) aliado(g, C * 3, C * 6, C * (1.25 + a.nivel * 0.03), k / 8, { id: a.def.id, ang: Math.PI / 2, estado, nivel: a.nivel, formas: a.formas });
    });
    resto = Math.max(0, tareas.length - 9);
    caliente = true;
  }
  // se dibuja más grande que su colisión, para que se le lea la cara
  const talla = (f = 1) => Math.min(vista.C * 2.9, vista.C * (0.66 + Math.max(0, V.st.rad - 0.8) * 0.34) * 2.9 * f);
  let enViaje = null;
  alCargar((id) => { if (V && /^(fondo_|parte_)/.test(id)) preparaTodo(); }); // personajes, guardianes y aliados se pintan cada cuadro: no hay que rehornear
  function carga(viaje, extra = {}) {
    V = viaje; estela = extra.estela || null; rastro.length = 0; huellas.length = 0; mascotaId = extra.mascota || null; equipo = extra.equipo && Object.keys(extra.equipo).length ? extra.equipo : null;
    // en la partida solo va el farolillo, que flota aparte: el resto taparía la cara
    enViaje = equipo?.linterna ? { linterna: equipo.linterna } : null;
    M.configura({ escala: vista.dpr });
    precarga([`fondo_${V.mundo.id}`, `pj_${V.cfg.personaje.id}`, 'pj_mordi']); // pj_mordi: sus primos usan su dibujo; pedidas al empezar, llegan antes de verse
    const suyo = `guardian_${V.mundo.id}`; setTimeout(() => precarga([suyo]), 1200); // el guardián entra justo detrás del fondo, antes de que se le pueda ver
    fx.limpia(); camara.centra(V, vista); preparaTodo(); camara.centra(V, vista); golpe = 0; pet.x = V.J.x - 2; pet.y = V.J.y - 1;
    fx.conecta(V.bus, () => gemas);
    V.bus.on('sucia', terreno.repinta);
    V.bus.on('golpe', () => { golpe = 1; });
    caliente = false;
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

  function cartel(x, y, w, h, material) { M.superficie(g, material, Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), h, { radio: 10, semilla: 4 }); }
  // carteles de las bocas: qué lado es seguro y qué promete el arriesgado
  function carteles(X, Y) {
    const C = vista.C;
    for (const b of V.g.bifurcaciones) {
      const y = Y(b.r - 2.4);
      if (y < -60 || y > vista.H + 60) continue;
      for (let lado = 0; lado < 2; lado++) {
        const x = X(lado ? 11.4 : 3.6), riesgo = lado === b.riesgo, w = Math.min(150, C * 6.4);
        cartel(x, y, w, 56, riesgo ? 'magenta' : 'gema');
        icono(g, riesgo ? 'est_peligro' : 'est_hecho', x - w / 2 + 20, y - 3, 28);
        fx.rotulo(g, riesgo ? 'RIESGO' : 'SEGURO', x + 14, y - 11, 14, '#fff');
        fx.rotulo(g, riesgo ? b.premio : 'tranquilo', x + 14, y + 8, 12, riesgo ? '#ffe14d' : '#e8fff0');
      }
    }
  }

  function entidades(X, Y) {
    const C = vista.C, id = arteDe();
    for (const e of V.ents) {
      const x = X(e.x), y = Y(e.y), r = e.r * C;
      if (y < -r * 2 || y > vista.H + r * 2) continue;
      if (PELIGRO.has(e.def.id)) marca(g, x, y, r * 1.35);
      if (e.tipo === 'guardian') W.guardian(g, x, y, r * 2.5, t, { mundo: V.mundo.base || id, estado: e.inv > 0 ? 'herido' : e.vida === 1 && e.vidaMax > 1 ? 'furioso' : 'activo', aviso: e.pegada > 0 ? 0 : Math.max(0, 1 - Math.min(e.cdRoca ?? 9, e.cdCae ?? 9, e.cdCria ?? 9) / 0.45) });
      else if (W.ENEMIGOS.some((q) => q.id === e.def.id)) W.enemigo(g, x, y, r * 2.3, t, { id: e.def.id, vx: e.vx, botin: e.botin });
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
    // el terreno ya trae el fondo; solo se rellena lo que los trozos no cubren (al sacudir, los filos)
    g.fillStyle = colorFondo;
    if (camY < 0) g.fillRect(0, 0, cv.width, cv.height);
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
    if (V.fase !== 'juego') tareas.shift()?.();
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
    carteles(X, Y);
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
    fx.dibuja(g, C, yc, COLS, 'debajo');
    const tam = talla((J.furia > 0 ? 1.25 : 1) * (V.impulsos[1].t > 0 && V.impulsos[1].rad > 0.8 ? 1.3 : 1));
    if (st.energia > 38) M.halo(g, X(J.x), Y(J.y), RC * (2.2 + Math.min(0.6, (st.energia - 38) / 80)), '#fff27a', 0.5);
    { // siempre visible: el golpe se cuenta con un destello y un retroceso, no desapareciendo
      opc.x = J.x * C; opc.y = J.y * C; // recorrido real, para animar al paso
      opc.id = V.cfg.personaje.id; opc.ang = V.fase === 'listo' ? Math.PI / 2 : J.ang; opc.cola = cola; opc.mira = mira;
      opc.estado = J.furia > 0 ? 'furia' : dolor ? 'dolor' : impulso ? 'habilidad' : mordiendo ? 'muerde' : feliz ? 'feliz' : 'reposo';
      opc.vel = impulso ? 1 : undefined; opc.equipo = enViaje;
      // topa con algo duro (roca, tierra dura o muro justo delante): el dibujo rebota, entorna los ojos y echa chispas
      const delante = V.reg.tipos[V.g.ver(Math.floor(J.x + Math.cos(J.ang) * 0.7), Math.floor(J.y + Math.sin(J.ang) * 0.7))];
      opc.choque = V.fase === 'juego' && J.furia <= 0 && ((J.muerde && (delante.roca || delante.dura)) || !!delante.solida);
      (enViaje ? personajeEquipado : personaje)(g, X(J.x), Y(J.y), tam, t, opc);
    }
    // la combinación se ve: una chispa en órbita por cada mutación y un aro por cada evolución
    for (let i = 0, k = 0; i < V.mutaciones.length; i++) {
      const m = V.mutaciones[i].def;
      // evolución: un collar de cuentas que gira (un aro a rayas parecía un fallo de pantalla)
      if (m.requiere) { const R = RC * (1.75 + 0.3 * k), v = t * (0.9 + k * 0.5); k++; g.fillStyle = m.color; g.beginPath(); for (let j = 0; j < 7; j++) { const x = X(J.x) + Math.cos(v + (j * TAU) / 7) * R, y = Y(J.y) + Math.sin(v + (j * TAU) / 7) * R; g.moveTo(x + C * 0.12, y); g.arc(x, y, C * 0.12, 0, TAU); } g.fill(); continue; }
      const a = t * 2.2 + (i * TAU) / V.mutaciones.length;
      g.fillStyle = m.color; g.beginPath(); g.arc(X(J.x) + Math.cos(a) * RC * 1.45, Y(J.y) + Math.sin(a) * RC * 1.45, C * 0.2, 0, TAU); g.fill();
    }
    if (V.azucar > 0) { g.fillStyle = '#ffb02a40'; g.strokeStyle = '#ffd23a'; g.lineWidth = 2 + (V.dulce || 1); g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 1.35, 0, TAU); g.fill(); g.stroke(); }     // rebozada en miel
    if (J.escudo > 0) { g.strokeStyle = '#8df2ffcc'; g.lineWidth = 3; g.beginPath(); g.arc(X(J.x), Y(J.y), tam * 0.68, 0, TAU); g.stroke(); }
    // el aro de carga solo aparece cuando la habilidad está a punto (lo demás ya lo dice el botón)
    if (juego && J.furia <= 0 && J.carga > J.meta * 0.6) { g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = '#fff27a'; g.beginPath(); g.arc(X(J.x), Y(J.y), tam * 0.66, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, J.carga / J.meta)); g.stroke(); }
    if (vuelo) fx.rotulo(g, '¡ATAJO!', (COLS * C) / 2, H * 0.62, 34, '#fff');
    else fx.dibuja(g, C, yc, COLS, 'encima', J);
    g.restore();
    // la viñeta de cada mundo va en CSS (gratis); solo el mundo a oscuras necesita luz en el lienzo
    if (W.MUNDOS[id].oscuro) W.ambiente(g, id, { w: ancho, h: H, jx: ox + X(J.x), jy: Y(J.y), t });
    if (ox > 1) { g.fillStyle = '#0009'; g.fillRect(0, 0, ox, H); g.fillRect(ancho - ox, 0, ox, H); }
    if (J.furia > 0) { g.strokeStyle = (t * 10 | 0) % 2 ? '#fff27a' : '#ff4fa8'; g.lineWidth = 8; g.strokeRect(4, 4, ancho - 8, H - 8); }
    if (golpe > 0) { g.strokeStyle = `rgba(255,30,70,${golpe * 0.7})`; g.lineWidth = 26; g.strokeRect(0, 0, ancho, H); }
    if (fx.destello > 0) { g.globalAlpha = fx.destello * 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, ancho, H); g.globalAlpha = 1; }
  }

  return { g, vista, camara, particulas: fx, medir, carga, antes, actualiza, dibuja, get tiempo() { return t; }, get templando() { return telon; } };
}
