// Vida pintada en la tierra: raíces, cristales o celdillas grandes y el filo de cada estrato.
// Se hornea dentro de los trozos de terreno (no cuesta nada por fotograma) y siempre más apagado que las gemas.
import { lienzo } from '../arte/materiales.js';
import { imagen } from '../arte/imagenes.js';
import { COLS } from '../motor/mundo.js';

const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const APAGA = { cristal: 'rgba(14,6,44,.26)', panal: 'rgba(60,20,8,.26)' };   // suelo en calma donde costaba leer
const PASO_FILAS = 5;

function raices(q, w, h, n) {
  q.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const x0 = azar(n + k) * w * 0.3, y0 = h * (0.15 + azar(n + k + 9) * 0.3), x1 = w * (0.7 + azar(n + k + 3) * 0.28), y1 = h * (0.45 + azar(n + k + 5) * 0.45);
    for (const [ancho, color, dy] of [[h * 0.09, '#3a1c10', 3], [h * 0.065, '#c9925a', 0], [h * 0.018, '#f0c48a', -h * 0.018]]) {
      q.lineWidth = ancho * (1 - k * 0.25); q.strokeStyle = color; q.beginPath(); q.moveTo(x0, y0 + dy); q.bezierCurveTo(w * 0.35, y1 + dy, w * 0.6, y0 - h * 0.1 + dy, x1, y1 + dy); q.stroke();
    }
  }
}
function cristales(q, w, h, n) {
  const gr = q.createRadialGradient(w / 2, h * 0.7, 2, w / 2, h * 0.6, w * 0.45); gr.addColorStop(0, 'rgba(150,230,255,.65)'); gr.addColorStop(1, 'rgba(150,230,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
  for (let k = 0; k < 6; k++) {
    const x = w * (0.22 + k * 0.11), a = (k - 2.5) * 0.22 + (azar(n + k) - 0.5) * 0.3, L = h * (0.3 + azar(n + k + 4) * 0.45), A = w * 0.05;
    q.save(); q.translate(x, h * 0.85); q.rotate(a);
    q.fillStyle = '#7a5cc8'; q.beginPath(); q.moveTo(-A, 0); q.lineTo(-A, -L * 0.75); q.lineTo(0, -L); q.lineTo(A, -L * 0.75); q.lineTo(A, 0); q.fill();
    q.fillStyle = '#cfeeff'; q.beginPath(); q.moveTo(-A, 0); q.lineTo(-A, -L * 0.75); q.lineTo(0, -L); q.lineTo(0, 0); q.fill();
    q.restore();
  }
}
function celdillas(q, w, h, n) {
  const r = w * 0.09;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    if (azar(n + i * 7 + j * 13) < 0.3) continue;
    const x = w * 0.14 + i * r * 1.75 + (j % 2) * r * 0.87, y = h * 0.16 + j * r * 1.5;
    q.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; q.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } q.closePath();
    q.fillStyle = azar(n + i + j * 31) < 0.35 ? '#ffc04a' : '#8a4a14'; q.fill(); q.lineWidth = r * 0.22; q.strokeStyle = '#ffd98a'; q.stroke();
  }
  q.fillStyle = '#ffb83a';
  for (let k = 0; k < 3; k++) { const x = w * (0.25 + k * 0.22), L = h * (0.14 + azar(n + k) * 0.22), a = w * 0.022; q.beginPath(); q.roundRect(x - a / 2, h * 0.7, a, L, a / 2); q.fill(); q.beginPath(); q.arc(x, h * 0.7 + L, a * 0.95, 0, Math.PI * 2); q.fill(); }
}
// un recorte de la pintura de fondo del mundo, con los bordes fundidos
function recorte(q, w, h, n, id) {
  const img = imagen('banda_' + id);
  if (!img) return false;
  const sw = img.width * 0.34, sh = sw * (h / w);
  q.drawImage(img, azar(n) * (img.width - sw), Math.max(0, (img.height - sh) * azar(n + 1)), sw, Math.min(sh, img.height), 0, 0, w, h);
  q.globalCompositeOperation = 'destination-in';
  q.save(); q.translate(w / 2, h / 2); q.scale(w / 2, h / 2);
  const gr = q.createRadialGradient(0, 0, 0.35, 0, 0, 1); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); q.fillStyle = gr; q.fillRect(-1, -1, 2, 2);
  q.restore(); q.globalCompositeOperation = 'source-over';
  return true;
}

export function creaAdornos() {
  let V = null, id = 'huerto', C = 24, sellos = [];
  const pintor = () => ({ cristal: cristales, panal: celdillas }[id] || raices);
  return {
    prepara(viaje, mundo, celda, dpr) {
      V = viaje; id = mundo; C = celda;
      const w = C * 7, h = C * 5;
      sellos = [0, 1, 2, 3].map((k) => {
        const c = lienzo(w * dpr, h * dpr), q = c.getContext('2d'); q.scale(dpr, dpr);
        if (k !== 3 || !recorte(q, w, h, k * 17 + 2, id)) pintor()(q, w, h, k * 17 + 5);
        return c;
      });
    },
    /** q ya está en coordenadas del trozo: (0,0) es la celda (x0,y0). */
    pinta(q, x0, y0, w, h) {
      q.save(); q.beginPath(); q.rect(0, 0, w * C, h * C); q.clip();
      if (APAGA[id]) { q.fillStyle = APAGA[id]; q.fillRect(0, 0, w * C, h * C); }
      // en 'overlay' los túneles oscuros casi no cambian: lo pintado queda en la tierra
      q.globalCompositeOperation = 'overlay'; q.globalAlpha = 0.7;
      for (let k = Math.max(1, Math.floor((y0 - 5) / PASO_FILAS)); k <= (y0 + h) / PASO_FILAS; k++) {
        const fila = k * PASO_FILAS + azar(k) * 2, col = (k % 2 ? 0 : COLS - 8) + azar(k + 40) * 2;
        q.drawImage(sellos[(azar(k + 7) * 4) | 0], (col - x0) * C, (fila - y0) * C, C * 7, C * 5);
      }
      q.globalCompositeOperation = 'source-over';
      // filo de estrato: luz arriba, sombra debajo
      for (let r = Math.max(3, y0 - 1); r <= y0 + h + 1; r++) {
        if (V.g.estratoDe(r) === V.g.estratoDe(r - 1)) continue;
        for (const [dy, ancho, color] of [[C * 0.22, C * 0.4, 'rgba(20,5,30,.55)'], [0, C * 0.14, 'rgba(255,236,190,.75)']]) {
          q.globalAlpha = 0.8; q.strokeStyle = color; q.lineWidth = ancho; q.beginPath();
          for (let c = -1; c <= COLS; c++) q.lineTo((c + 0.5 - x0) * C, (r - y0) * C + dy + Math.sin(c * 1.3 + r) * C * 0.22);
          q.stroke();
        }
      }
      q.restore();
    },
  };
}
