// Vida en la tierra, del mismo tono que el suelo: vetas que siguen los estratos, filo de cada capa y
// pocos motivos grandes (raíces, cristales o celdillas) de borde limpio y poco contraste.
// Se hornea dentro de los trozos de terreno: no cuesta nada por fotograma.
import { COLS } from '../motor/mundo.js';

const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// en 'overlay' el negro y el blanco oscurecen y aclaran el color que haya debajo; los túneles casi no cambian
const OSC = 'rgba(0,0,0,.42)', CLARO = 'rgba(255,255,255,.34)';
const PASO_FILAS = 9;

// raíz que cuelga y se afina, con dos ramitas
function raiz(q, C, n) {
  const rama = (x, y, dx, dy, ancho) => {
    for (const [color, d] of [[OSC, 0], [CLARO, -ancho * 0.28]]) {
      q.fillStyle = color; q.beginPath(); q.moveTo(x - ancho / 2 + d, y);
      q.quadraticCurveTo(x + dx * 0.9 + d, y + dy * 0.35, x + dx * 0.5 + d, y + dy);
      q.quadraticCurveTo(x + dx * 0.9 + ancho * (color === OSC ? 0.7 : 0.25) + d, y + dy * 0.35, x + ancho / 2 * (color === OSC ? 1 : 0) + d, y);
      q.fill();
    }
  };
  const s = azar(n) < 0.5 ? -1 : 1;
  rama(0, 0, s * C * 1.4, C * (3 + azar(n + 1) * 1.6), C * 0.62);
  rama(C * 0.1 * s, C * 0.6, -s * C * 1.5, C * 1.8, C * 0.3);
  rama(s * C * 0.5, C * 1.5, s * C * 1.2, C * 1.3, C * 0.2);
}
// racimo de tres puntas planas: media cara clara, media oscura
function cristal(q, C, n) {
  [[-1, -0.45, 1.6], [0, 0.05, 2.7], [1.05, 0.5, 1.9]].forEach(([dx, a, l], k) => {
    const L = C * l * (0.85 + azar(n + k) * 0.3), A = C * 0.42;
    q.save(); q.translate(dx * C * 0.75, 0); q.rotate(a * 0.7);
    for (const [s, color] of [[-1, CLARO], [1, OSC]]) { q.fillStyle = color; q.beginPath(); q.moveTo(0, C * 0.2); q.lineTo(s * A, 0); q.lineTo(s * A, -L * 0.72); q.lineTo(0, -L); q.fill(); }
    q.restore();
  });
}
// unas pocas celdillas grandes, solo el borde
function celdillas(q, C, n) {
  const r = C * 0.95;
  [[0, 0], [1.73, 0], [0.87, 1.5], [-0.87, 1.5], [2.6, 1.5]].forEach(([i, j], k) => {
    if (k > 1 && azar(n + k) < 0.35) return;
    q.beginPath(); for (let v = 0; v <= 6; v++) { const a = (v / 6) * Math.PI * 2 + Math.PI / 6; q.lineTo(i * r + Math.cos(a) * r * 0.92, j * r + Math.sin(a) * r * 0.92); }
    q.lineWidth = C * 0.2; q.strokeStyle = CLARO; q.stroke();
    if (azar(n + k + 9) < 0.4) { q.fillStyle = OSC; q.fill(); }
  });
}
// piedra plana: polígono con la cara de arriba iluminada
function piedra(q, C, n) {
  const R = C * (0.8 + azar(n) * 0.5), p = Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * Math.PI * 2, r = R * (0.8 + azar(n + k + 2) * 0.35); return [Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.75]; });
  const traza = (dy, e) => { q.beginPath(); for (const [x, y] of p) q.lineTo(x * e, y * e + dy); q.closePath(); };
  traza(C * 0.14, 1); q.fillStyle = OSC; q.fill(); traza(-C * 0.06, 0.86); q.fillStyle = CLARO; q.fill();
}

export function creaAdornos() {
  let V = null, id = 'huerto', C = 24;
  return {
    prepara(viaje, mundo, celda) { V = viaje; id = mundo; C = celda; },
    /** q ya está en coordenadas del trozo: (0,0) es la celda (x0,y0). */
    pinta(q, x0, y0, w, h) {
      q.save(); q.beginPath(); q.rect(0, 0, w * C, h * C); q.clip();
      q.globalCompositeOperation = 'overlay'; q.lineJoin = 'round';
      const onda = (c, r) => Math.sin(c * 1.3 + r) * 0.22 + Math.sin(c * 0.5 + r * 3) * 0.12;
      const linea = (r, dy, ancho, color) => { q.strokeStyle = color; q.lineWidth = ancho; q.beginPath(); for (let c = -1; c <= COLS; c++) q.lineTo((c + 0.5 - x0) * C, (r - y0 + onda(c, r)) * C + dy); q.stroke(); };
      // vetas de sedimento, paralelas a las capas
      for (let r = Math.max(4, Math.floor(y0 / 4) * 4 - 4); r <= y0 + h + 4; r += 4) {
        const f = r + azar(r) * 1.5;
        linea(f, 0, C * (0.1 + azar(r + 3) * 0.22), 'rgba(0,0,0,.22)'); linea(f, -C * 0.2, C * 0.08, 'rgba(255,255,255,.18)');
      }
      // un motivo grande cada tanto, alternando de lado; las piedras entre medias
      for (let k = Math.max(1, Math.floor((y0 - 8) / PASO_FILAS)); k <= (y0 + h + 4) / PASO_FILAS; k++) {
        const fila = k * PASO_FILAS + azar(k) * 2, col = k % 2 ? 1.5 + azar(k + 40) * 2.5 : COLS - 4 + azar(k + 40) * 2.5;
        q.save(); q.translate((col - x0) * C, (fila - y0) * C);
        if (id === 'cristal') cristal(q, C, k * 17); else if (id === 'panal') celdillas(q, C, k * 17); else raiz(q, C, k * 17);
        q.restore();
        q.save(); q.translate((COLS - col + azar(k + 5) * 2 - x0) * C, (fila + 4 - y0) * C); piedra(q, C, k * 31); q.restore();
      }
      q.globalCompositeOperation = 'source-over';
      // filo de estrato: luz arriba, sombra debajo
      for (let r = Math.max(3, y0 - 1); r <= y0 + h + 1; r++) {
        if (V.g.estratoDe(r) === V.g.estratoDe(r - 1)) continue;
        linea(r, C * 0.22, C * 0.4, 'rgba(20,5,30,.45)'); linea(r, 0, C * 0.14, 'rgba(255,236,190,.65)');
      }
      q.restore();
    },
  };
}
