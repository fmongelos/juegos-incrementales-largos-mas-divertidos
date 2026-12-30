// La caja de chatarra: cajón de listones ABIERTO, con tuercas, un muelle y un engranaje asomando.
// Sin tapa, sin candado y sin brillo dorado: la silueta irregular de arriba la separa de un cofre a 30 px.
// Se pinta en la capa del terreno (una vez), en la casilla (x, y) de lado s. Sin dependencias.
const LIN = '#2e1a2c', TAU = Math.PI * 2;

function caja(g, x, y, s, m) {
  g.save(); g.translate(x, y); g.scale(s / 32, s / 32); g.lineJoin = g.lineCap = 'round';
  const forma = (pts, color, gr = 1.8) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); g.lineWidth = gr * 1.6; g.strokeStyle = LIN; g.stroke(); g.fillStyle = color; g.fill(); };
  const trazo = (pts, color, gr) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.lineWidth = gr; g.strokeStyle = color; g.stroke(); };
  const rueda = (cx, cy, r, n, color, diente) => {
    const pts = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + 0.3, rr = i % 2 ? r * (1 - diente) : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    forma(pts, color, 1.4); g.beginPath(); g.arc(cx, cy, r * 0.34, 0, TAU); g.fillStyle = LIN; g.fill();
  };
  // el hueco, oscuro, detrás de la chatarra
  forma([[3, 14], [29, 14], [28, 20], [4, 20]], '#4a2a30');
  // lo que asoma
  rueda(22, 11, 7.5, 8, '#c9d2dc', 0.3);
  const muelle = [[9, 16], [6, 13.5], [12, 11.5], [6, 9], [12, 7], [7, 4.5], [11, 3]];
  trazo(muelle, LIN, 4.4); trazo(muelle, '#eef3f7', 2);
  rueda(15.5, 14, 4.8, 3, '#d98a52', 0.14);
  // el cajón: listones con rendija, dos montantes
  for (const [y0, y1, a] of [[16.5, 22.5, 2.5], [24, 30, 3.8]]) {
    forma([[a, y0], [32 - a, y0], [31 - a, y1], [a + 1, y1]], m.tabla);
    trazo([[a + 2, y0 + 1.6], [30 - a, y0 + 1.6]], m.luz, 1.4);
  }
  for (const px of [7.5, 24.5]) { forma([[px - 2.6, 15], [px + 2.6, 15], [px + 2.2, 31], [px - 2.2, 31]], m.montante, 1.4); for (const py of [19.5, 27]) { g.beginPath(); g.arc(px, py, 1.3, 0, TAU); g.fillStyle = m.clavo; g.fill(); } }
  // una tuerca caída delante
  rueda(28.5, 28.5, 3.8, 3, '#c9d2dc', 0.12);
  g.restore();
}
const MADERA = { tabla: '#c98d52', luz: '#ecc084', montante: '#8d5a36', clavo: '#ded7d0' };
const HIERRO = { tabla: '#7f97ad', luz: '#c3d6e6', montante: '#4d6077', clavo: '#e8f2fa' };

export const pintaCajaMadera = (g, x, y, s) => caja(g, x, y, s, MADERA);
export const pintaCajaHierro = (g, x, y, s) => caja(g, x, y, s, HIERRO);
