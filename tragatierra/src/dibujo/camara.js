// Cámara del prototipo: mira hacia abajo y se adelanta al subir.
export function creaCamara() {
  const c = {
    y: 0,
    centra(V, vista) { c.y = V.J.y - (vista.H * 0.34) / vista.C; },
    sigue(V, vista, dt) {
      const J = V.J, H = vista.H, C = vista.C;
      if (V.fase === 'canon') { c.centra(V, vista); return; }
      if (V.fase !== 'juego') return;
      const meta = J.y - (H * (Math.sin(J.ang) < -0.2 ? 0.55 : 0.34)) / C;
      c.y += (Math.min(meta, V.g.fondo + 3 - H / C) - c.y) * Math.min(1, dt * 6);
    },
  };
  return c;
}
