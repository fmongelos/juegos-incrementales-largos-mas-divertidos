// Pinta un viaje. Lee el estado, no lo cambia. Usa src/arte si está; si no, dibujo sencillo.
import { circulo, poli, criatura, corazon, mezcla, azar, TAU, OSCURO } from './formas.js';
import { creaTerreno } from './terreno.js';
import { creaParticulas } from './particulas.js';
import { creaCamara } from './camara.js';
import { COLS } from '../motor/mundo.js';

const PUNTOS = [3, 9], SIN = [];

export function creaRender(cv, arte = {}) {
  const g = cv.getContext('2d', { alpha: false });
  const terreno = creaTerreno(arte.mundos?.pintaRaiz && { raiz: arte.mundos.pintaRaiz }), fx = creaParticulas(), camara = creaCamara();
  const vista = { W: 0, H: 0, C: 24, CP: 48, ox: 0, dpr: 1, tope: 2 };
  let V = null, t = 0, cielo = null, cieloH = 0;
  const colaPx = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }], colaRel = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  const opc = {}, opcArte = {}, opcAliado = {}, OPC_CRIA = { mordiendo: true };

  function medir() {
    const b = cv.getBoundingClientRect();
    const W = vista.W = Math.max(280, b.width), H = vista.H = Math.max(400, b.height), dpr = vista.dpr = Math.min(devicePixelRatio || 1, vista.tope);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const C = Math.min(W, 480, H * 0.62) / COLS; vista.CP = Math.ceil(C * dpr); vista.C = vista.CP / dpr;
    vista.ox = Math.round(((W - vista.C * COLS) / 2) * dpr) / dpr;
    cieloH = 0;
    if (V) terreno.prepara(V, vista.CP);
  }

  function carga(viaje) {
    V = viaje; cieloH = 0;
    fx.limpia(); terreno.prepara(V, vista.CP); camara.centra(V, vista);
    fx.conecta(V.bus, () => terreno.sprites);
    V.bus.on('sucia', terreno.repinta);
  }

  function actualiza(dt) {
    t += dt;
    fx.actualiza(V.J, dt);
    camara.sigue(V, vista, dt);
  }

  function dibujaCielo(yc) {
    const C = vista.C, H = vista.H, W = vista.W, ox = vista.ox, p = V.mundo.paleta, suelo = 2 * C - yc;
    if (cieloH !== H) { cielo = g.createLinearGradient(0, 0, 0, H * 0.45); cielo.addColorStop(0, p.cielo[0]); cielo.addColorStop(0.6, p.cielo[1]); cielo.addColorStop(1, p.cielo[2]); cieloH = H; }
    g.fillStyle = cielo; g.fillRect(-ox - 9, -20, W + 18, suelo + 20);
    circulo(g, W * 0.82, suelo - C * 3, C * 1.4, '#ffe9a0');
    g.fillStyle = p.colinas[0]; g.beginPath(); g.moveTo(-ox, suelo); for (let x = 0; x <= COLS; x++) g.lineTo(x * C, suelo - C * (1.6 + Math.sin(x * 0.9) * 0.9)); g.lineTo(W, suelo); g.fill();
    g.fillStyle = p.colinas[1]; g.beginPath(); g.moveTo(-ox, suelo); for (let x = 0; x <= COLS; x++) g.lineTo(x * C, suelo - C * (0.55 + Math.sin(x * 1.7 + 2) * 0.35)); g.lineTo(W, suelo); g.fill();
  }

  function dibujaCorazon(X, Y) {
    const C = vista.C, x = X(COLS / 2), y = Y(V.g.fondo + 1);
    if (arte.mundos?.corazon) { arte.mundos.corazon(g, x, y - C * 1.5, C * 8, t, { mundo: V.mundo.id, despierto: V.fase === 'gloria' }); return; }
    const lat = 1 + Math.pow(Math.max(0, Math.sin(t * 4)), 6) * 0.14;
    for (let k = 5; k > 0; k--) { g.globalAlpha = 0.13; circulo(g, x, y - C, C * k * 2 * lat, '#ffd36a'); }
    g.globalAlpha = 1;
    g.fillStyle = '#ff2f6d'; corazon(g, x, y - C, C * 4.2 * lat);
    g.fillStyle = '#ff7aa0'; corazon(g, x, y - C * 1.2, C * 2.8 * lat);
    g.fillStyle = '#fff3c4'; corazon(g, x, y - C * 1.4, C * 1.2 * lat);
  }

  // carteles de las bocas: qué lado es seguro y qué promete el arriesgado
  function carteles(X, Y) {
    const C = vista.C;
    for (const b of V.g.bifurcaciones) {
      const y = Y(b.r - 2.2);
      if (y < -60 || y > vista.H + 60) continue;
      for (let lado = 0; lado < 2; lado++) {
        const x = X(lado ? 11.5 : 3.5), riesgo = lado === b.riesgo, w = C * 5.2;
        g.fillStyle = OSCURO; g.beginPath(); g.roundRect(x - w / 2 - 2, y - 20, w + 4, 40, 8); g.fill();
        g.fillStyle = riesgo ? '#b3302f' : '#2f8a55'; g.beginPath(); g.roundRect(x - w / 2, y - 18, w, 36, 7); g.fill();
        if (riesgo) poli(g, [x - w / 2 + 12, y - 11, x - w / 2 + 21, y + 6, x - w / 2 + 3, y + 6], '#ffe14d', OSCURO, 2);
        else circulo(g, x - w / 2 + 12, y - 1, 7, '#8dffb0');
        fx.rotulo(g, riesgo ? 'RIESGO' : 'SEGURO', x + 8, y - 6, 15, '#fff');
        fx.rotulo(g, riesgo ? b.premio : 'sin trampas', x + 8, y + 10, 15, riesgo ? '#ffe14d' : '#d8ffe4');
      }
    }
  }

  function entidades(X, Y) {
    const C = vista.C;
    for (const e of V.ents) {
      const x = X(e.x), y = Y(e.y), r = e.r * C;
      if (y < -r * 2 || y > vista.H + r * 2) continue;
      const jefe = e.tipo === 'guardian', propio = arte.mundos?.[jefe ? 'guardian' : 'enemigo'];
      if (propio) {
        propio(g, x, y, r * 2, t, { id: jefe ? V.mundo.id : e.def.id, mundo: V.mundo.id, estado: e.inv > 0 ? 'herido' : 'activo', vx: e.vx, botin: e.botin });
        if (jefe) for (let i = 0; i < 3; i++) circulo(g, x + (i - 1) * 14, y - r - 16, 5, i < e.vida ? '#ff3b78' : '#0008');
        continue;
      }
      if (e.def.dibuja) { e.def.dibuja(g, x, y, r * 2, t, e); continue; }
      if (e.tipo === 'guardian') { // nabo dormilón
        if (e.inv > 0 && ((t * 14) | 0) % 2) continue;
        for (let s = -1; s <= 1; s++) { g.strokeStyle = '#3f8f3a'; g.lineWidth = r * 0.28; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 0.7); g.quadraticCurveTo(x + s * r * 0.3, y - r * 1.3, x + s * r * 0.8 + Math.sin(t * 2 + s) * 4, y - r * 1.5); g.stroke(); }
        circulo(g, x, y, r + 3, OSCURO); circulo(g, x, y, r, '#f4e3ff'); g.fillStyle = '#c05fc0'; g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.fill();
        for (let s = -1; s <= 1; s += 2) { circulo(g, x + s * r * 0.38, y + r * 0.1, r * 0.2, '#fff'); circulo(g, x + s * r * 0.38, y + r * 0.14, r * 0.11, OSCURO); g.strokeStyle = OSCURO; g.lineWidth = 3; g.beginPath(); g.moveTo(x + s * r * 0.6, y - r * 0.22); g.lineTo(x + s * r * 0.18, y - r * 0.08); g.stroke(); }
        g.strokeStyle = OSCURO; g.lineWidth = 3; g.beginPath(); g.arc(x, y + r * 0.66, r * 0.22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        for (let i = 0; i < 3; i++) circulo(g, x + (i - 1) * 14, y - r - 16, 5, i < e.vida ? '#ff3b78' : '#0008');
      } else { // topo
        circulo(g, x, y, r + 2, OSCURO); circulo(g, x, y, r, '#7a5238'); circulo(g, x, y + r * 0.3, r * 0.5, '#c9a27a');
        circulo(g, x + e.vx * r * 0.5, y + r * 0.15, r * 0.2, '#ff7aa0');
        for (let s = -1; s <= 1; s += 2) { circulo(g, x + s * r * 0.35, y - r * 0.25, r * 0.17, '#fff'); circulo(g, x + s * r * 0.35 + e.vx * 2, y - r * 0.25, r * 0.09, OSCURO); }
        if (e.botin) { circulo(g, x + r * 0.8, y - r * 0.8, 9, OSCURO); fx.rotulo(g, '' + e.botin, x + r * 0.8, y - r * 0.8, 15, '#ffe14d'); }
      }
    }
  }

  function aliados(X, Y) {
    const C = vista.C, J = V.J;
    for (let k = 0; k < V.aliados.length; k++) {
      const a = V.aliados[k], x = X(a.x), y = Y(a.y), tam = C * (0.95 + a.nivel * 0.03);
      const propio = arte.aliados?.aliado;
      if (propio) { opcAliado.id = a.def.id; opcAliado.ang = J.ang; opcAliado.estado = J.furia > 0 ? 'furia' : 'muerde'; opcAliado.nivel = a.nivel; opcAliado.formas = a.formas; propio(g, x, y, tam, t + k, opcAliado); continue; }
      if (a.def.id === 'miga') { criatura(g, x, y, tam / 2, J.ang, t + k, OPC_CRIA); continue; }
      const al = Math.sin(t * 30) * 3;
      g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(x - tam * 0.45, y - 4 + al, tam * 0.28, tam * 0.18, -0.5, 0, TAU); g.ellipse(x + tam * 0.45, y - 4 + al, tam * 0.28, tam * 0.18, 0.5, 0, TAU); g.fill();
      circulo(g, x, y, tam * 0.42 + 2, OSCURO); circulo(g, x, y, tam * 0.42, a.def.color);
      circulo(g, x - tam * 0.14, y - 2, 3, OSCURO); circulo(g, x + tam * 0.14, y - 2, 3, OSCURO);
    }
  }

  // dedo: {activo, x, y (px del lienzo), ax, ay (punto al que apunta)}
  function dibuja(dedo) {
    const { W, H, C, CP, dpr, ox } = vista, J = V.J, camY = camara.y;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const est = V.mundo.estratos[V.g.estratoDe(J.y)];
    g.fillStyle = est.hondo; g.fillRect(0, 0, W, H);
    const sx = !fx.reducido && fx.sacude ? azar(-fx.sacude, fx.sacude) * 0.5 : 0, sy = !fx.reducido && fx.sacude ? azar(-fx.sacude, fx.sacude) * 0.5 : 0;
    g.save();
    g.translate(ox + sx, sy);
    const yc = Math.round(camY * CP) / dpr, X = (x) => x * C, Y = (y) => y * C - yc;
    if (camY < 2.2) dibujaCielo(yc);
    const r0 = terreno.dibuja(g, camY, yc, H, C), r1 = Math.ceil(camY + H / C) + 1;
    if (ox > 1) { g.fillStyle = '#0009'; g.fillRect(-ox - 9, 2 * C - yc, ox + 9, H - 2 * C + yc + 20); g.fillRect(COLS * C, 2 * C - yc, ox + 9, H - 2 * C + yc + 20); }
    const gr = V.g, roca = terreno.sprites.roca, ID = V.reg.ids;
    for (const i of V.fis.mechas) if (i >= 0) { const r = gr.filaDe[(i / COLS) | 0], c = i % COLS; g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 40); circulo(g, X(c + 0.5), Y(r + 0.5), C * (0.9 - gr.mecha[i] * 0.5), '#fff27a'); g.globalAlpha = 1; }
    for (const i of V.fis.temblando) if (i >= 0 && gr.tipo[i] === ID.roca) { const r = gr.filaDe[(i / COLS) | 0], c = i % COLS; g.drawImage(roca, X(c) + Math.sin(t * 60) * 2.5, Y(r), C, C); }
    for (const q of V.fis.rocas) if (q.v) g.drawImage(roca, X(q.c), Y(q.y), C, C);
    // destellos sobre las gemas: brillan; la piedra es mate
    g.fillStyle = '#fff';
    for (let k = 0; k < 14; k++) {
      const u = t * 1.4 + k * 0.37, paso = u | 0, f01 = u - paso;
      const c = (paso * 7 + k * 5) % COLS, r = r0 + ((paso * 13 + k * 11) % Math.max(1, r1 - r0));
      const d = V.reg.tipos[gr.ver(c, r)];
      if (!d.atraible) continue;
      const s = Math.sin(f01 * Math.PI) * C * 0.45, px = X(c + 0.65), py = Y(r + 0.3);
      g.fillRect(px - s, py - 1, s * 2, 2); g.fillRect(px - 1, py - s, 2, s * 2);
    }
    carteles(X, Y);
    if (J.y > gr.fondo - 45) dibujaCorazon(X, Y);
    entidades(X, Y);
    let mira;
    if (dedo.activo) mira = Math.atan2(dedo.ay - Y(J.y), dedo.ax - ox - X(J.x));
    if (dedo.activo && V.fase === 'juego') {
      const fxx = dedo.x - ox, fy = dedo.y;
      g.strokeStyle = '#ffffff88'; g.lineWidth = 3; g.setLineDash(PUNTOS); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(X(J.x), Y(J.y)); g.lineTo(dedo.ax - ox, dedo.ay); g.stroke(); g.setLineDash(SIN);
      g.lineWidth = 2.5; g.beginPath(); g.arc(fxx, fy, 30, 0, TAU); g.stroke();
    }
    const st = V.st;
    if (st.iman && V.fase !== 'fin') { g.strokeStyle = '#8df2ff30'; g.lineWidth = 2; g.beginPath(); g.arc(X(J.x), Y(J.y), st.iman * C * (0.93 + 0.07 * Math.sin(t * 7)), 0, TAU); g.stroke(); }
    // la boca se ve del tamaño que muerde
    const RC = C * (0.66 + Math.max(0, st.rad - 0.8) * 0.34) * (J.furia > 0 ? 1.25 : 1) * (V.impulsos[1].t > 0 && V.impulsos[1].rad > 0.8 ? 1.5 : 1);
    aliados(X, Y);
    for (let k = 0; k < 3; k++) { colaPx[k].x = X(V.cola[k].x); colaPx[k].y = Y(V.cola[k].y); colaRel[k].x = colaPx[k].x - X(J.x); colaRel[k].y = colaPx[k].y - Y(J.y); }
    if (st.energia > 38) { g.globalAlpha = 0.18; circulo(g, X(J.x), Y(J.y), RC * (1.5 + Math.min(0.4, (st.energia - 38) / 100)), '#fff27a'); g.globalAlpha = 1; }
    const mordiendo = J.muerde || J.feliz > 0, dolor = J.inv > 0 || J.aturd > 0, feliz = J.feliz > 0 || V.fase === 'gloria' || V.fase === 'canon';
    const ang = V.fase === 'listo' ? Math.PI / 2 : J.ang;
    if (J.inv <= 0 || (t * 20 | 0) % 2) {
      if (arte.personajes?.personaje) {
        opcArte.id = V.cfg.personaje.id; opcArte.ang = ang; opcArte.cola = colaRel; opcArte.mira = mira;
        opcArte.estado = J.furia > 0 ? 'furia' : dolor ? 'dolor' : V.ctx.impulsado() ? 'habilidad' : mordiendo ? 'muerde' : feliz ? 'feliz' : 'reposo';
        opcArte.vel = V.ctx.impulsado() ? 1 : undefined;
        arte.personajes.personaje(g, X(J.x), Y(J.y), RC * 2, t, opcArte);
      } else {
        opc.cola = colaPx; opc.mordiendo = mordiendo; opc.furia = J.furia > 0; opc.cuerno = st.roca > 2 ? 2 : 0; opc.mira = mira;
        opc.cara = dolor ? 'dolor' : feliz ? 'feliz' : '';
        criatura(g, X(J.x), Y(J.y), RC, ang, t, opc);
      }
    }
    if (J.escudo > 0) { g.strokeStyle = '#8df2ffcc'; g.lineWidth = 3; g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 1.55, 0, TAU); g.stroke(); }
    // medidor de frenesí como anillo
    if (V.fase === 'juego' && J.carga > 5 && J.furia <= 0) { g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = '#1d092699'; g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 2.1, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff27a'; g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 2.1, -Math.PI / 2, -Math.PI / 2 + (TAU * J.carga) / J.meta); g.stroke(); }
    fx.dibuja(g, C, yc, COLS);
    g.restore();
    if (J.furia > 0) { g.strokeStyle = (t * 10 | 0) % 2 ? '#fff27a' : '#ff4fa8'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
    if (fx.destello > 0) { g.globalAlpha = fx.destello * 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    return yc;
  }

  return { g, vista, camara, particulas: fx, medir, carga, actualiza, dibuja, get tiempo() { return t; } };
}
