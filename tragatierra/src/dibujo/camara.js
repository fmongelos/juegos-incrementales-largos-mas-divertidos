// Cámara del prototipo: mira hacia abajo y se adelanta al subir.
export function creaCamara() {
  const c = {
    y: 0, f: 0.34,
    centra(V, vista) { c.y = V.J.y - (vista.H * 0.34) / vista.C; },
    sigue(V, vista, dt) {
      const J = V.J, H = vista.H, C = vista.C;
      if (V.fase === 'canon') { c.centra(V, vista); return; }
      if (V.fase !== 'juego') return;
      // cuánto se adelanta al subir cambia poco a poco: de golpe, el mundo saltaba bajo el dedo
      // en frenesí la cabeza crece: se mira más allá, hacia donde va, para que no tape lo que viene
      const sube = Math.sin(J.ang) < -0.2, frenesi = J.furia > 0;
      c.f += ((sube ? (frenesi ? 0.65 : 0.55) : frenesi ? 0.24 : 0.34) - c.f) * Math.min(1, dt * 1.5);
      const meta = J.y - (H * c.f) / C;
      c.y += (Math.min(meta, V.g.fondo + 3 - H / C) - c.y) * Math.min(1, dt * 6);
    },
  };
  return c;
}
