// Bolo, Hilda y Zumbo en partida: LITERALMENTE el dibujo de Mordi (misma cabeza de grande, cuatro anillos que se
// afinan sobre el rastro, patitas, cola y bocado; la rama de Mordi en pintados.js) con otra piel. La cara, los ojos
// y los emblemas salen de la pintura de Gemini de cada uno. Devuelve una hoja con la misma forma que la de Mordi.
import { TAU } from './materiales.js';
import { hornea, parpado, cejas, tenir, tono } from './pintados.js';

const sen = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, PI = Math.PI;
const RADIOS = [27.5, 24, 20.5, 16.5]; // los anillos de Mordi

// k: unidades del títere por píxel de su pintura; centro: el de la cabeza; espejo: la cara mira como la de Mordi (a la izquierda)
const PRIMOS = {
  bolo: { propio: '#2f9fdc', k: 0.37, centro: [22, -84], espejo: -1, piel: '#4792cb', linea: '#1a1440', boca: [30, -55], tapaBoca: [38, -46, 50, 22], cuerpo: '#3f8cc6', claro: '#a9dcf2',
    // de frente como Mordi: el ojo grande, dos veces (el del fondo de la pintura no se leía)
    ojos: [[-23, -105, 25.5, 28.4, 0], [76, -103, 22, 25, 0]], tapaOjo: [102.6, -99.9, 15, 25] },
  hilda: { propio: '#9563d8', k: 0.48, centro: [-5, -72], espejo: 1, piel: '#9a6cc4', parpado: '#b892d2', linea: '#2a0f36', boca: [-5.4, -59], tapaBoca: [-5, -52, 22, 9], cuerpo: '#74429f', claro: '#b183d8', luz: 'rgba(255,232,255,.26)' },
  zumbo: { propio: '#ffc52e', k: 0.355, centro: [-19, -72], espejo: 1, piel: '#f8cf5c', linea: '#2a1408', boca: [-32.4, -34], tapaBoca: [-32, -26, 34, 20], cuerpo: '#f8c63a', claro: '#ffe68a' },
};
export const HAY_PRIMO = PRIMOS;

const ovalo = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
function relleno(g, color, linea, grosor) { g.fillStyle = color; g.fill(); g.lineWidth = grosor; g.strokeStyle = linea; g.stroke(); }
const trozo = (g, img, d, n) => { const r = d.partes[n]; g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); };
/** Borra un rasgo pintado con la piel de alrededor, con el borde difuminado. */
function tapa(g, x, y, rx, ry, color) {
  g.save(); g.translate(x, y); g.scale(rx, ry);
  const s = g.createRadialGradient(0, 0, 0.65, 0, 0, 1.15); s.addColorStop(0, color); s.addColorStop(1, `${color}00`);
  g.fillStyle = s; ovalo(g, 0, 0, 1.15, 1.15); g.fill(); g.restore();
}

/** La pieza r del atlas, teñida de oro (su contorno y su volumen se conservan). */
function dorado(img, r) {
  const c = document.createElement('canvas'); c.width = r[2]; c.height = r[3];
  const q = c.getContext('2d'); q.drawImage(img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,196,0,.62)'; q.fillRect(0, 0, r[2], r[3]);
  return c;
}

// ---------- anillos ----------
function patitas(g, id, P, r, paso) {
  for (const l of [-1, 1]) {
    const x = l * r * 0.42, y = r * 0.8 + l * paso * 0.6;
    if (id === 'hilda') { // dos patitas curvas
      g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 0.1); g.quadraticCurveTo(x + l * r * 0.45, y + r * 0.12, x + l * r * 0.34, y + r * 0.5);
      g.lineWidth = r * 0.34; g.strokeStyle = P.linea; g.stroke(); g.lineWidth = r * 0.17; g.strokeStyle = P.cuerpo; g.stroke();
    } else {
      ovalo(g, x, y + r * 0.14, r * 0.19, r * 0.27); relleno(g, id === 'zumbo' ? '#5a3a28' : '#2f6fae', P.linea, r * 0.17);
    }
  }
}
function volumen(g, r) { // la luz de arriba a la izquierda, como en Mordi
  const s = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.3, -r * 0.1, -r * 0.1, r * 1.4);
  s.addColorStop(0, 'rgba(255,255,255,.16)'); s.addColorStop(0.55, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(30,6,50,.42)');
  g.fillStyle = s; g.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
  g.fillStyle = 'rgba(255,255,255,.7)'; ovalo(g, -r * 0.42, -r * 0.5, r * 0.22, r * 0.12); g.fill();
}
function anillo(g, img, d, id, P, i, r, paso, pies) {
  if (pies) patitas(g, id, P, r, paso);
  const forma = () => {
    if (id === 'bolo' && i === 0) { g.beginPath(); g.moveTo(0, -r * 1.14); g.bezierCurveTo(r * 0.8, -r * 1.14, r * 1.24, -r * 0.5, r * 1.14, r * 0.2); g.bezierCurveTo(r * 1.02, r * 0.86, r * 0.55, r, 0, r); g.bezierCurveTo(-r * 0.55, r, -r * 1.02, r * 0.86, -r * 1.14, r * 0.2); g.bezierCurveTo(-r * 1.24, -r * 0.5, -r * 0.8, -r * 1.14, 0, -r * 1.14); g.closePath(); }
    else ovalo(g, 0, 0, r, r * 0.97);
  };
  const oscuro = id === 'zumbo' && i % 2 === 1;
  forma(); g.fillStyle = oscuro ? '#55321f' : P.cuerpo; g.fill();
  g.save(); g.clip();
  if (id === 'bolo') { // placa azul con sus motas amarillas, canto dorado y barriga clara
    for (const [x, y, q] of [[-0.45, -0.3, 0.27], [0.38, -0.46, 0.2], [0.5, 0.08, 0.17]]) { ovalo(g, x * r, y * r, q * r, q * r * 0.86); relleno(g, '#f6d166', '#b98128', r * 0.05); }
    ovalo(g, 0, r * 1.12, r * 1.2, r * 0.7); relleno(g, P.claro, '#e0a43e', r * 0.14);
  } else if (id === 'hilda') { // marcas naranjas, distintas en cada anillo
    g.fillStyle = '#eda652';
    g.beginPath(); g.moveTo(0, -r * 0.75); g.quadraticCurveTo(r * 0.16, -r * 0.2, r * 0.52, -r * 0.08); g.quadraticCurveTo(r * 0.14, 0, 0, r * 0.3); g.quadraticCurveTo(-r * 0.14, 0, -r * 0.52, -r * 0.08); g.quadraticCurveTo(-r * 0.16, -r * 0.2, 0, -r * 0.75); g.fill();
    ovalo(g, 0, r * 1.12, r * 1.1, r * 0.62); relleno(g, P.claro, '#6a3c94', r * 0.08);
  } else if (!oscuro) { ovalo(g, 0, r * 1.12, r * 1.15, r * 0.66); relleno(g, P.claro, '#b97d14', r * 0.08); g.fillStyle = '#55321f'; g.fillRect(-r * 0.16, -r * 1.2, r * 0.32, r * 1.75); }
  else { g.fillStyle = P.cuerpo; g.fillRect(-r * 0.14, -r * 1.2, r * 0.28, r * 1.6); ovalo(g, 0, r * 1.12, r * 1.15, r * 0.66); relleno(g, '#7a5236', P.linea, r * 0.06); }
  volumen(g, r);
  g.restore();
  forma(); g.lineWidth = r * 0.14; g.lineJoin = 'round'; g.strokeStyle = P.linea; g.stroke();
  if (id === 'zumbo' && i === 0) for (const l of [-1, 1]) { // las dos posturas del paso las baten
    const a = d.partes.ala, k = (r * 0.82) / a[3];
    g.save(); g.translate(l * r * 0.3, -r * 0.62); g.scale(l, 1); g.rotate(paso > 0 ? -0.2 : 0.14); g.globalAlpha = 0.95;
    g.drawImage(img, a[0], a[1], a[2], a[3], -a[2] * k * 0.12, -a[3] * k * 0.92, a[2] * k, a[3] * k); g.restore();
    ovalo(g, l * r * 0.3, -r * 0.62, r * 0.09, r * 0.09); relleno(g, '#5a3a28', P.linea, r * 0.06);
  }
  if (id === 'hilda') { // pelusa clara por el borde de arriba
    g.lineCap = 'round'; g.strokeStyle = 'rgba(214,182,244,.75)'; g.lineWidth = r * 0.06; g.beginPath();
    for (let j = 0; j <= 7; j++) { const a = PI * (1.08 + j * 0.12); g.moveTo(cos(a) * r * 0.84, sen(a) * r * 0.82); g.quadraticCurveTo(cos(a + 0.1) * r * 0.95, sen(a + 0.1) * r * 0.93, cos(a + 0.05) * r * 0.98, sen(a + 0.05) * r * 0.96); }
    g.stroke();
  }
}
/** La punta de la cola (apunta a +x; la rama de Mordi la orienta hacia atrás). */
function cola(g, id, P) {
  g.lineJoin = g.lineCap = 'round';
  if (id === 'hilda') { // hilera redonda con su hebra
    g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(17, -4, 24, 1); g.lineWidth = 2; g.strokeStyle = '#f4ecff'; g.stroke();
    ovalo(g, 0, 0, 11, 11); relleno(g, P.cuerpo, P.linea, 3.4); ovalo(g, 2.5, 0, 5.6, 5.6); relleno(g, P.claro, P.linea, 1.8); ovalo(g, 3, 0, 1.8, 1.8); g.fillStyle = P.linea; g.fill();
  } else if (id === 'zumbo') { // aguijón
    g.beginPath(); g.moveTo(-6, -10); g.quadraticCurveTo(8, -9, 22, 0); g.quadraticCurveTo(8, 9, -6, 10); g.closePath(); relleno(g, P.cuerpo, P.linea, 3.4);
    g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(16, -3, 22, 0); g.quadraticCurveTo(16, 3, 8, 5); g.closePath(); relleno(g, '#3a2318', P.linea, 2);
  } else {
    g.beginPath(); g.moveTo(-6, -10); g.quadraticCurveTo(12, -9, 17, 0); g.quadraticCurveTo(12, 9, -6, 10); g.closePath(); relleno(g, P.cuerpo, P.linea, 3.4);
    ovalo(g, 4, -2, 3.6, 3); relleno(g, '#f6d166', '#b98128', 1.2);
  }
}

/** img/d: atlas del primo; boca: {img, d} de Mordi. qa: píxeles por unidad. Misma forma que hojaMordi. */
export function hojaPrimo(img, d, id, mordi, q, col) {
  let P = PRIMOS[id];
  if (col && col !== P.propio) { P = { ...P }; for (const c of ['piel', 'parpado', 'cuerpo', 'claro']) if (P[c]) P[c] = tono(P[c], P.propio, col); }
  const e = mordi.d.escala, a = q * e, k = P.k / e, m = P.espejo, [cx, cy] = P.centro;
  const aqui = (g) => { g.scale(m * k, k); g.translate(-cx, -cy); }; // de píxeles de su pintura a los de Mordi
  const punto = (x, y) => [m * k * (x - cx), k * (y - cy)];
  const ojos = P.ojos || d.ojos, [sx, sy, srx] = d.ojos[0];
  /** El ojo i de la pintura; si el primo pone los suyos (P.ojos), es el primero copiado en ese sitio. */
  const ojo = (g, i, x, y, rx, ry, dx = 0, dy = 0) => {
    g.save(); ovalo(g, x, y, rx, ry); g.clip();
    if (P.ojos && i) { g.translate(x, y); g.scale(rx / srx, rx / srx); g.translate(-sx, -sy); } else g.translate(dx, dy);
    trozo(g, img, d, 'r_cabeza'); g.restore();
  };
  const H = { q, anillo: [], ojos: {} };
  H.anillo = RADIOS.map((r, i) => [false, true].map((pies) => [-3, 3].map((paso) => hornea(q, -r * 1.9, -r * 2, r * 3.8, r * 3.9, (g) => anillo(g, img, d, id, P, i, r, paso, pies)))));
  H.bola = hornea(q, -28, -28, 56, 56, (g) => cola(g, id, P)); H.punta = true;
  const cabeza = (oro) => hornea(a, -82 / e, -84 / e, 160 / e, 136 / e, (g) => {
    aqui(g);
    if (id === 'hilda') { // cabeza redonda: sin las garras pintadas sobre la boca
      g.save(); ovalo(g, -5, -82, 74, 63); g.clip(); trozo(g, img, d, 'r_cabeza'); tapa(g, -5, -40, 62, 25, P.piel); g.restore();
    } else trozo(g, img, d, 'r_cabeza');
    for (const [x, y, rx, ry] of d.ojos) tapa(g, x, y, rx * 1.12, ry * 1.1, P.piel);
    if (P.tapaOjo) tapa(g, ...P.tapaOjo, P.piel);
    tapa(g, ...P.tapaBoca, P.piel);
    if (id === 'bolo') { // un cuerno corto y centrado en la frente
      const [hx, hy] = d.rig.cuerno;
      g.save(); g.translate(20, -147); g.rotate(-0.16); g.scale(oro ? 0.624 : 0.39, oro ? 0.624 : 0.39); g.translate(-hx, -hy); // en frenesí, 1,6 veces y de oro
      if (oro) { const r = d.partes.r_cuerno; g.drawImage(dorado(img, r), r[4], r[5], r[2], r[3]); } else trozo(g, img, d, 'r_cuerno');
      g.restore();
    }
    if (id === 'hilda') { // más clara que el cuerpo, con su borde, mejillas y las garritas debajo de la boca
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = P.luz; g.fillRect(-90, -160, 180, 180); g.globalCompositeOperation = 'source-over';
      ovalo(g, -5, -82, 74, 63); g.lineWidth = 7; g.strokeStyle = P.linea; g.stroke();
      for (const l of [-1, 1]) { ovalo(g, -5 + l * 48, -56, 11, 7); g.fillStyle = 'rgba(240,170,80,.85)'; g.fill(); }
      for (const l of [-1, 1]) {
        g.save(); g.translate(-5 + l * 27, -18); g.scale(l, 1);
        g.beginPath(); g.moveTo(-7, -7); g.bezierCurveTo(14, -12, 22, 8, 4, 22); g.bezierCurveTo(6, 9, -2, 8, -11, 5); g.closePath(); g.lineJoin = 'round'; relleno(g, P.claro, P.linea, 5.5); g.restore();
      }
    }
  });
  const base = cabeza(false);
  H.base = [base, base];
  if (id === 'bolo') H.oro = cabeza(true);
  // el bocado es el de Mordi, puesto en su sitio
  const [bx, by] = punto(...P.boca), [mx, my] = mordi.d.boca, p = mordi.d.partes.boca, S = 0.58;
  H.boca = hornea(a, p[4] * S + bx - mx * S, p[5] * S + by + 6 - (my + 6) * S, p[2] * S, p[3] * S, (g) => { g.translate(bx - mx * S, by + 6 - (my + 6) * S); g.scale(S, S); trozo(g, mordi.img, mordi.d, 'boca'); });
  H.d = { escala: e, linea: P.linea, boca: [bx, by] };
  const esquinas = ojos.flatMap(([x, y, rx, ry]) => [punto(x - rx * 1.6, y - ry * 2), punto(x + rx * 1.6, y + ry * 1.5)]);
  const xs = esquinas.map((v) => v[0]), ys = esquinas.map((v) => v[1]), caja = [min(...xs), min(...ys), max(...xs) - min(...xs), max(...ys) - min(...ys)];
  H.gesto = (clave) => (H.ojos[clave] ||= hornea(a, ...caja, (g) => {
    const cerrado = clave === 'parp' || clave === 'feliz' || clave === 'dolor', [gx, gy] = cerrado || clave === 'furia' ? [0, 0] : clave.split(',').map(Number);
    aqui(g);
    ojos.forEach(([x, y, rx, ry], i) => {
      if (cerrado) { parpado(g, x, y, rx, ry, P.parpado || P.piel, P.linea, clave === 'parp' ? 'cierra' : clave, i ? -1 : 1); return; }
      ojo(g, i, x, y, rx * 1.1, ry * 1.08);
      ovalo(g, x, y, rx * 1.1, ry * 1.08); g.lineWidth = rx * 0.14; g.strokeStyle = P.linea; g.stroke();
      if (gx || gy) { // la pintura del ojo, corrida hacia donde mira
        g.save(); ovalo(g, x, y, rx * 0.86, ry * 0.86); g.clip(); g.fillStyle = '#fbf8ff'; g.fill(); ojo(g, i, x + gx * m * rx * 0.2, y + gy * ry * 0.17, rx * 0.84, ry * 0.84, gx * m * rx * 0.2, gy * ry * 0.17); g.restore();
      }
    });
    if (clave === 'furia') cejas(g, ojos, P.linea);
  }));
  for (const c of ['-1,-1', '-1,0', '-1,1', '0,-1', '0,0', '0,1', '1,-1', '1,0', '1,1', 'parp', 'feliz', 'dolor', 'furia']) H.gesto(c);
  return H;
}
