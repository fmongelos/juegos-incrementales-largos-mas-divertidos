// Terreno pintado en trozos cacheados; solo se repinta lo que cambia.
import { circulo, poli, gema, mezcla, lienzo, azar, limite, TAU, OSCURO } from './formas.js';
import { COLS } from '../motor/mundo.js';

const CH = 8, GRUESO = 4.5;
const onda = (x) => Math.sin(x * 0.45) * 1.3 + Math.sin(x * 1.25) * 0.35;

// pintores: dibujos de celda que aporta el arte, por id; si no, vale el `pinta` de la celda.
export function creaTerreno(pintores) {
  let CP = 48, V = null, spr = [], comun = {};
  const trozos = Array.from({ length: 9 }, () => ({ n: -1, c: null, g: null }));
  const sucias = new Int32Array(900), marca = new Uint8Array(192 * COLS);
  let nSucias = 0;

  const hazte = (fn) => { const c = lienzo(CP, CP); fn(c.getContext('2d'), CP); return c; };
  function crearSprites() {
    const s = CP;
    spr = V.mundo.estratos.map((cp) => {
      const motas = (q, color, a, n, rr) => { q.fillStyle = color; q.globalAlpha = a; for (let i = 0; i < n; i++) { q.beginPath(); q.ellipse(azar(rr, s - rr), azar(rr, s - rr), azar(rr * 0.4, rr), azar(rr * 0.3, rr * 0.7), azar(0, 3), 0, TAU); q.fill(); } q.globalAlpha = 1; };
      const tierra = [0, 1, 2, 3, 4].map((v) => hazte((q) => { motas(q, '#fff', 0.13, 3, s * 0.11); motas(q, '#000', 0.14, 4, s * 0.13); if (v === 4) motas(q, '#fff', 0.45, 1, s * 0.17); }));
      const dura = [0, 1, 2].map((v) => hazte((q) => {
        const j = () => azar(0, s * 0.12);
        const pts = [s * 0.2 + j(), j() * 0.5, s * 0.75 + j(), j() * 0.5, s - j() * 0.4, s * 0.25 + j(), s - j() * 0.4, s * 0.75 + j(), s * 0.7 + j(), s - j() * 0.4, s * 0.18 + j(), s - j() * 0.4, j() * 0.4, s * 0.7 + j(), j() * 0.4, s * 0.2 + j()];
        poli(q, pts, cp.dura, '#160a20', s * 0.07);
        poli(q, [pts[14], pts[15], pts[0], pts[1], pts[2], pts[3], s * 0.62, s * (0.35 + v * 0.07), s * 0.3, s * 0.45], mezcla(cp.dura, '#ffffff', 0.28));
        poli(q, [pts[6], pts[7], pts[8], pts[9], pts[10], pts[11], s * 0.55, s * (0.62 + v * 0.06)], '#0004');
      }));
      const gm = (r, color, gorda) => hazte((q) => gema(q, s / 2, s / 2, r * s, color, gorda));
      return { tierra, dura, gema: gm(0.33, cp.gema, false), gorda: gm(0.43, cp.g2, true) };
    });
    const mineral = V.mundo.mineral.color;
    comun = {
      roca: hazte((q) => { circulo(q, s / 2, s / 2, s * 0.49, '#2b2233'); poli(q, [s * 0.2, s * 0.12, s * 0.7, s * 0.08, s * 0.93, s * 0.45, s * 0.8, s * 0.86, s * 0.35, s * 0.93, s * 0.07, s * 0.6], '#9a93a8'); poli(q, [s * 0.2, s * 0.12, s * 0.7, s * 0.08, s * 0.5, s * 0.45, s * 0.18, s * 0.5], '#bdb8c9'); circulo(q, s * 0.66, s * 0.64, s * 0.1, '#6e677d'); }),
      muro: hazte((q) => { q.fillStyle = '#2a2338'; q.fillRect(0, 0, s, s); q.fillStyle = '#4a4261'; q.fillRect(s * 0.06, s * 0.06, s * 0.88, s * 0.4); q.fillRect(s * 0.06, s * 0.54, s * 0.4, s * 0.4); q.fillRect(s * 0.54, s * 0.54, s * 0.4, s * 0.4); q.fillStyle = '#ffffff22'; q.fillRect(s * 0.06, s * 0.06, s * 0.88, s * 0.08); }),
      gas: hazte((q) => { q.globalAlpha = 0.45; circulo(q, s / 2, s / 2, s * 0.5, '#c8ff2e'); q.globalAlpha = 1; circulo(q, s / 2, s / 2, s * 0.37, '#234a00'); circulo(q, s / 2, s / 2, s * 0.29, '#a8f000'); circulo(q, s * 0.4, s * 0.4, s * 0.09, '#f4ffc0'); }),
      luz: hazte((q) => { q.globalAlpha = 0.35; circulo(q, s / 2, s / 2, s * 0.5, '#fff6a0'); q.globalAlpha = 1; circulo(q, s / 2, s / 2, s * 0.36, '#123a2a'); circulo(q, s / 2, s / 2, s * 0.3, '#fff27a'); poli(q, [s * 0.56, s * 0.22, s * 0.33, s * 0.55, s * 0.49, s * 0.55, s * 0.43, s * 0.8, s * 0.68, s * 0.43, s * 0.52, s * 0.43], '#12806a'); }),
      raro: hazte((q) => {
        circulo(q, s / 2, s / 2, s * 0.49, '#fff6');
        q.fillStyle = OSCURO; q.beginPath(); q.roundRect(s * 0.1, s * 0.18, s * 0.8, s * 0.66, s * 0.16); q.fill();
        q.fillStyle = '#c8662a'; q.fillRect(s * 0.16, s * 0.44, s * 0.68, s * 0.33);
        q.fillStyle = '#e88a3a'; q.beginPath(); q.roundRect(s * 0.16, s * 0.24, s * 0.68, s * 0.22, [s * 0.14, s * 0.14, 0, 0]); q.fill();
        q.fillStyle = '#ffe14d'; q.fillRect(s * 0.16, s * 0.43, s * 0.68, s * 0.08); q.fillRect(s * 0.42, s * 0.4, s * 0.16, s * 0.2);
      }),
      mineral: hazte((q) => { q.globalAlpha = 0.3; circulo(q, s / 2, s / 2, s * 0.5, mineral); q.globalAlpha = 1; poli(q, [s * 0.5, s * 0.08, s * 0.85, s * 0.35, s * 0.72, s * 0.85, s * 0.28, s * 0.85, s * 0.15, s * 0.35], mineral, OSCURO, s * 0.08); poli(q, [s * 0.5, s * 0.16, s * 0.3, s * 0.4, s * 0.52, s * 0.48], '#fff9'); }),
      huevo: hazte((q) => { q.globalAlpha = 0.45; circulo(q, s / 2, s / 2, s * 0.5, '#fff'); q.globalAlpha = 1; q.fillStyle = '#fff3d6'; q.strokeStyle = OSCURO; q.lineWidth = s * 0.08; q.beginPath(); q.ellipse(s / 2, s * 0.54, s * 0.3, s * 0.4, 0, 0, TAU); q.fill(); q.stroke(); circulo(q, s * 0.42, s * 0.4, s * 0.08, '#ff8ac4'); circulo(q, s * 0.6, s * 0.66, s * 0.1, '#8df2ff'); }),
    };
  }

  let CPactual = 0;
  const hueco = (c, r) => V.g.ver(c, r) === V.reg.ids.vacio;
  function estrato(q, cp, c, r, x, y) {
    const a = onda(c), b = onda(c + 0.5), d = onda(c + 1), k = Math.ceil((r + Math.min(a, b, d)) / GRUESO);
    q.fillStyle = cp.tierra[(k + 2) % 3]; q.fillRect(x, y, CP, CP);
    const corte = k * GRUESO - r;
    if (corte - Math.max(a, b, d) >= 1) return;
    q.fillStyle = cp.tierra[k % 3]; q.beginPath(); q.moveTo(x, y + CP);
    for (let i = 0; i <= 4; i++) q.lineTo(x + (CP * i) / 4, y + CP * limite(corte - onda(c + i / 4), 0, 1));
    q.lineTo(x + CP, y + CP); q.fill();
  }
  let pc = 0, pr = 0;
  const vecina = (dx, dy) => V.g.ver(pc + dx, pr + dy) === V.g.ver(pc, pr);
  function pintaCelda(t, c, r) {
    const q = t.g, x = c * CP, y = (r - t.n * CH) * CP;
    if (y < 0 || y >= CH * CP) return;
    const capa = V.g.estratoDe(r + Math.round(Math.sin(c * 0.55 + r * 0.04) * 2)), cp = V.mundo.estratos[capa], tp = V.g.ver(c, r);
    if (r < 2) { q.clearRect(x, y, CP, CP); return; }
    q.fillStyle = cp.hondo; q.fillRect(x, y, CP, CP);
    if (tp === V.reg.ids.vacio) {
      if ((c * 7 + r * 13) % 11 === 0) { q.fillStyle = '#ffffff12'; q.beginPath(); q.arc(x + CP * 0.5, y + CP * 0.55, CP * 0.14, 0, TAU); q.fill(); }
      if (!hueco(c, r - 1)) { q.fillStyle = '#0006'; q.fillRect(x, y, CP, CP * 0.3); }
      return;
    }
    const d = V.reg.tipos[tp], id = d.id;
    const a = hueco(c, r - 1), b = hueco(c, r + 1), i = hueco(c - 1, r), dr = hueco(c + 1, r), R = CP * 0.46, s = spr[capa];
    estrato(q, cp, c, r, x, y);
    q.drawImage(s.tierra[(c * 31 + r * 17 + ((c * r) % 7)) % 5], x, y);
    if (id === 'dura') q.drawImage(s.dura[(c * 5 + r * 3) % 3], x, y);
    if (id === 'gema') q.drawImage(s.gema, x, y);
    else if (id === 'gorda') q.drawImage(s.gorda, x, y);
    else if (d.pinta || pintores?.[id]) { pc = c; pr = r; q.save(); q.beginPath(); q.rect(x, y, CP, CP); q.clip(); (pintores?.[id] || d.pinta)(q, x, y, CP, vecina, cp); q.restore(); }
    else if (comun[id]) q.drawImage(comun[id], x, y);
    const e = Math.max(2, CP * 0.13);
    if (a) { q.fillStyle = '#ffffff55'; q.fillRect(x, y, CP, e); }
    if (b) { q.fillStyle = '#00000066'; q.fillRect(x, y + CP - e * 1.4, CP, e * 1.4); }
    if (i) { q.fillStyle = '#0000003a'; q.fillRect(x, y, e, CP); }
    if (dr) { q.fillStyle = '#0000003a'; q.fillRect(x + CP - e, y, e, CP); }
    if ((a || b) && (i || dr)) {
      q.fillStyle = cp.hondo; q.beginPath();
      if (a && i) { q.moveTo(x, y); q.lineTo(x + R, y); q.arcTo(x, y, x, y + R, R); }
      if (a && dr) { q.moveTo(x + CP, y); q.lineTo(x + CP, y + R); q.arcTo(x + CP, y, x + CP - R, y, R); }
      if (b && dr) { q.moveTo(x + CP, y + CP); q.lineTo(x + CP - R, y + CP); q.arcTo(x + CP, y + CP, x + CP, y + CP - R, R); }
      if (b && i) { q.moveTo(x, y + CP); q.lineTo(x, y + CP - R); q.arcTo(x, y + CP, x + R, y + CP, R); }
      q.fill();
    }
    if (r === 2) { const cs = V.mundo.paleta.cesped; q.fillStyle = cs[0]; q.fillRect(x, y, CP, CP * 0.3); q.fillStyle = cs[1]; for (let k = 0; k < 3; k++) q.fillRect(x + ((k + 0.2) * CP) / 3, y + CP * 0.25, CP / 6, CP * 0.16); }
  }
  function trozo(n) {
    const t = trozos[n % trozos.length];
    if (t.n !== n) { t.n = n; t.g.clearRect(0, 0, t.c.width, t.c.height); for (let r = n * CH; r < (n + 1) * CH; r++) for (let c = 0; c < COLS; c++) pintaCelda(t, c, r); }
    return t;
  }
  function ensucia(c, r) { if (c < 0 || c >= COLS || r < 0) return; const i = (r % 192) * COLS + c; if (marca[i] || nSucias >= sucias.length) return; marca[i] = 1; sucias[nSucias++] = r * COLS + c; }

  return {
    get sprites() { return { roca: comun.roca, estratos: spr }; },
    repinta(c, r) { ensucia(c, r); ensucia(c - 1, r); ensucia(c + 1, r); ensucia(c, r - 1); ensucia(c, r + 1); },
    // cp: lado de celda en píxeles de dispositivo
    prepara(viaje, cp) {
      const nuevoMundo = !V || V.mundo !== viaje.mundo;
      V = viaje; CP = cp; nSucias = 0; marca.fill(0);
      if (cp !== CPactual) for (const t of trozos) { t.c = lienzo(cp * COLS, cp * CH); t.g = t.c.getContext('2d'); }
      if (cp !== CPactual || nuevoMundo) crearSprites();
      CPactual = cp;
      for (const t of trozos) t.n = -1;
    },
    dibuja(g, camY, yc, H, C) {
      for (let k = 0; k < nSucias; k++) {
        const r = (sucias[k] / COLS) | 0, c = sucias[k] % COLS, n = (r / CH) | 0, t = trozos[n % trozos.length];
        marca[(r % 192) * COLS + c] = 0;
        if (t.n === n) pintaCelda(t, c, r);
      }
      nSucias = 0;
      const r0 = Math.max(0, Math.floor(camY) - 1), r1 = Math.ceil(camY + H / C) + 1;
      V.g.asegurar(r1);
      for (let n = (r0 / CH) | 0; n <= ((r1 / CH) | 0); n++) g.drawImage(trozo(n).c, 0, n * CH * C - yc, COLS * C, CH * C);
      return r0;
    },
  };
}
