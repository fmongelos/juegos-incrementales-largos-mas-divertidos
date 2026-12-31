// Chispas, rótulos, gemas que vuelan, sacudida y destello. Escucha el bus; reserva fija, sin asignar.
import { circulo, azar, limite, TAU, TIT, OSCURO } from './formas.js';

export function creaParticulas() {
  const P = Array.from({ length: 260 }, () => ({ v: 0, x: 0, y: 0, vx: 0, vy: 0, s: 0, c: '' })); let pi = 0;
  const T = Array.from({ length: 16 }, () => ({ v: 0, x: 0, y: 0, s: '', c: '', t: 20 })); let ti = 0;
  const F = Array.from({ length: 60 }, () => ({ v: 0, x: 0, y: 0, k: 0, spr: null })); let fi = 0;
  const fuentes = [], porColor = new Map();
  let aviso = null;
  const e = { sacude: 0, destello: 0, reducido: false, franja: 156, ignora: '', tope: 12, lento: false }; // tope: chispas en pantalla a la vez
  const suma = { v: 0, n: 0 };   // las gemas ganadas se cuentan en un solo número sobre la cabeza

  function chispas(x, y, color, n, fuerza = 6) { for (let i = 0; i < n; i++) { const p = P[(pi = (pi + 1) % P.length)], a = azar(0, TAU), v = azar(1, fuerza); p.v = azar(0.25, 0.6); p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 2; p.s = azar(0.1, 0.27); p.c = color; } }
  // Un solo letrero a la vez, y solo de lo que cambia la jugada; las gemas, sumadas; los segundos, a un lado.
  const GRITOS = /FRENESÍ|¡Abierto|¡ATAJO/;
  function texto(x, y, s, color = '#fff', tam = 19) {
    if (/^\+\d+$/.test(s)) { if (suma.v <= 0) suma.n = 0; suma.n += +s.slice(1); suma.v = 0.9; return; }
    if (/^\+\d+ s$/.test(s)) { const t = T[0]; if (t.v <= 0.45) t.n = 0; t.n = (t.n || 0) + parseInt(s.slice(1), 10); t.v = 0.9; t.s = `+${t.n} s`; t.c = color; t.t = 19; return; }
    if (GRITOS.test(s)) aviso = { s, c: color, t: Math.min(tam, 28), v: 1.2 };
  }
  function vuela(x, y, spr) { const f = F[(fi = (fi + 1) % F.length)]; f.v = 1; f.x = x; f.y = y; f.k = 0; f.spr = spr; }

  // El texto con contorno es caro: cada rótulo se pinta una vez y luego se estampa.
  const sellos = new Map();
  function sello(s, color) {
    const clave = color + s; let c = sellos.get(clave);
    if (c) return c;
    const T0 = 22, k = 2, lienzoT = document.createElement('canvas'), q = lienzoT.getContext('2d');
    q.font = fuentes[0] || (fuentes[0] = `400 ${T0}px ${TIT}`);
    const w = Math.ceil(q.measureText(s).width) + 12, h = T0 + 14;
    lienzoT.width = w * k; lienzoT.height = h * k; q.scale(k, k);
    q.font = fuentes[0]; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
    q.lineWidth = 5.5; q.strokeStyle = OSCURO; q.strokeText(s, w / 2, h / 2 + 2); q.fillStyle = color; q.fillText(s, w / 2, h / 2);
    if (sellos.size >= 80) sellos.delete(sellos.keys().next().value);
    sellos.set(clave, c = { img: lienzoT, w, h });
    return c;
  }
  function rotulo(g, s, x, y, tam, color, alfa = 1) {
    const c = sello(s, color), e = tam / 22;
    g.globalAlpha = alfa; g.drawImage(c.img, x - (c.w * e) / 2, y - (c.h * e) / 2, c.w * e, c.h * e); g.globalAlpha = 1;
  }

  Object.assign(e, {
    rotulo, chispas, texto,
    ancho: (s, color, tam) => (sello(s, color).w * tam) / 22,
    /** Las gemas que vienen volando, para los hilos de Hilda: llama a fn(x, y) con cada una (como mucho n). */
    vuelos(fn, n) { for (let i = 0; i < F.length && n > 0; i++) { const f = F[i]; if (f.v > 0 && f.spr) { fn(f.x, f.y); n--; } } },
    olvidaFuentes() { fuentes.length = 0; sellos.clear(); },
    conecta(bus, sprites) {
      bus.on('chispas', chispas); bus.on('texto', texto);
      bus.on('vuela', (x, y, estrato, gorda) => { const s = sprites().estratos[estrato]; vuela(x, y, gorda ? s.gorda : s.gema); });
      bus.on('sacude', (v) => { e.sacude = Math.max(e.sacude, v); });
      bus.on('destello', (v) => { if (!e.reducido) e.destello = v; });
      bus.on('explota', (x, y, rad, propia) => { chispas(x, y, '#fff27a', 14, 14); chispas(x, y, propia ? '#ff8a3a' : '#a8f000', 12, 11); const f = F[(fi = (fi + 1) % F.length)]; f.v = 1; f.x = x; f.y = y; f.k = -rad; f.spr = null; e.sacude = Math.max(e.sacude, 9); });
      bus.on('roca_choca', (x, y) => chispas(x, y, '#bdb8c9', 14, 10));
      bus.on('roca_para', (c, r) => { chispas(c + 0.5, r + 1, '#ddd', 6, 5); e.sacude = Math.max(e.sacude, 3); });
    },
    // al abrir la mutación no quedan rótulos detrás de las cartas
    calla() { for (const l of [T, P]) for (const x of l) x.v = 0; suma.v = 0; aviso = null; e.sacude = e.destello = 0; },
    limpia() { for (const l of [P, T, F]) for (const x of l) x.v = 0; suma.v = 0; aviso = null; e.sacude = e.destello = 0; },
    actualiza(J, dt) {
      if (aviso && (aviso.v -= dt) <= 0) aviso = null;
      if (suma.v > 0) suma.v -= dt;
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.v > 0) { p.v -= dt; p.vy += 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } }
      if (T[0].v > 0) T[0].v -= dt;
      for (let i = 0; i < F.length; i++) {
        const f = F[i]; if (f.v <= 0) continue;
        if (!f.spr) { f.v -= dt * 3.5; continue; }
        f.k += dt * (e.lento ? 1.5 : 3.2); const q = Math.min(1, f.k * f.k * 0.35 + dt * (e.lento ? 1.5 : 6));
        f.x += (J.x - f.x) * q; f.y += (J.y - f.y) * q; if (f.k > 1 || Math.hypot(J.x - f.x, J.y - f.y) < 0.4) f.v = 0;
      }
      e.sacude = Math.max(0, e.sacude - dt * 30); e.destello = Math.max(0, e.destello - dt * 2);
    },
    // parte 'debajo' (restos y gemas que vuelan) va bajo el personaje; 'encima', solo los rótulos
    dibuja(g, C, yc, COLS, parte, J) {
      const X = (x) => x * C, Y = (y) => y * C - yc;
      // las chispas se juntan por color: un relleno por color en vez de uno por chispa
      if (parte === 'debajo') {
      for (const l of porColor.values()) l.length = 0;
      for (let i = 0, n = 0; i < P.length && n < e.tope; i++) { const p = P[(pi - i + P.length) % P.length]; if (p.v > 0) { n++; let l = porColor.get(p.c); if (!l) porColor.set(p.c, l = []); l.push(p); } }
      for (const [color, l] of porColor) {
        if (!l.length) continue;
        g.fillStyle = color; g.beginPath();
        for (const p of l) { const s = p.s * C * Math.min(1, p.v * 4); const x = X(p.x), y = Y(p.y), q = s * 0.56; g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); }
        g.fill();
      }
      for (let i = 0; i < F.length; i++) {
        const f = F[i]; if (f.v <= 0) continue;
        if (f.spr) g.drawImage(f.spr, X(f.x) - C / 2, Y(f.y) - C / 2, C, C);
        else { g.strokeStyle = '#fff'; g.globalAlpha = Math.max(0, f.v); g.lineWidth = 6 * f.v; g.beginPath(); g.arc(X(f.x), Y(f.y), -f.k * C * (1.2 - f.v * 0.8), 0, TAU); g.stroke(); g.globalAlpha = 1; }
      }
      return;
      }
      if (J && suma.v > 0) rotulo(g, '+' + suma.n, limite(X(J.x) + (J.x < COLS / 2 ? 1.5 : -1.5) * C, 34, COLS * C - 80), Math.max(190, Y(J.y) - C * 2.4), Math.round(21 * (e.grande ? 1.7 : 1) * (1 + Math.max(0, suma.v - 0.75) * 2)), '#fff27a', Math.min(1, suma.v * 3));
      if (J && T[0].v > 0) rotulo(g, T[0].s, limite(X(J.x) + (J.x < COLS / 2 ? 3.2 : -3.2) * C, 30, COLS * C - 30), Math.max(214, Y(J.y)), 19, T[0].c, Math.min(1, T[0].v * 3));
      if (aviso) {
        const ancho = COLS * C, w = (sello(aviso.s, aviso.c).w * aviso.t) / 22;
        rotulo(g, aviso.s, ancho / 2, e.franja, w > ancho - 16 ? (aviso.t * (ancho - 16)) / w : aviso.t, aviso.c, Math.min(1, aviso.v * 4));
      }
    },
  });
  return e;
}
