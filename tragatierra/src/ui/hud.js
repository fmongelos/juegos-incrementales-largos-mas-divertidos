// HUD del prototipo (energía, gemas, cinta métrica) en el lienzo, y el botón de habilidad abajo.
import { poli, corazon, losa, gema, lienzo, limite, TAU, OSCURO } from '../dibujo/formas.js';
import { el } from './componentes.js';
import { fmt } from '../meta/numeros.js';

const RAYO = [4, -13, -8, 3, -1, 3, -4, 13, 8, -3, 1, -3];

export function creaHud(raiz, app) {
  let img = null, gemaC = null, sGan = '', hudGan = -1, sSeg = '', hudSeg = -1, sProf = '', hudProf = -1, ultimoBoton = '';
  const relleno = el('i'), nombre = el('span');
  const boton = el('button', { type: 'button', class: 'habilidad' }, relleno, nombre);
  boton.hidden = true;
  boton.onpointerdown = (ev) => { ev.preventDefault(); app.habilidad(); };
  raiz.append(boton);
  const nuevaImg = (w, h, base) => { const i = new Image(); i.src = losa(w, h, base); return i; };
  function prepara(W) {
    img = { barra: nuevaImg(Math.round(W - 128), 36, '#6a4a92'), bolsa: nuevaImg(136, 36, '#59326e'), cinta: nuevaImg(64, 34, '#b98a2e'), W };
    if (!gemaC) { gemaC = lienzo(48, 48); gema(gemaC.getContext('2d'), 24, 24, 19, '#ffe14d', true); }
  }
  return {
    boton,
    muestra(si, V) { boton.hidden = !si || !V?.cfg.personaje.habilidad; },
    dibuja(g, V, vista, t, rotulo) {
      const { W, H } = vista, J = V.J, fondo = V.g.fondo;
      if (!img || img.W !== W) prepara(W);
      g.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const bx = 64, bw = W - 128, by = 14, p = J.e / J.emax, poco = J.e < 6 && V.fase === 'juego';
      g.drawImage(img.barra, bx, by, bw, 36);
      g.fillStyle = OSCURO; g.beginPath(); g.roundRect(bx + 36, by + 8, bw - 46, 18, 6); g.fill();
      if (p > 0) {
        const lw = Math.max(8, (bw - 50) * Math.min(1, p));
        g.fillStyle = J.furia > 0 ? '#fff27a' : poco ? (((t * 6) | 0) % 2 ? '#ff3b4f' : '#ff9d2e') : '#3fe0a0'; g.beginPath(); g.roundRect(bx + 38, by + 10, lw, 14, 4); g.fill();
        g.fillStyle = '#ffffff66'; g.fillRect(bx + 41, by + 12, lw - 6, 3);
      }
      g.save(); g.translate(bx + 20, by + 17); poli(g, RAYO, '#fff27a', OSCURO, 2.5); g.restore();
      const seg = Math.max(0, Math.ceil(J.e)); if (seg !== hudSeg) { hudSeg = seg; sSeg = seg + ' s'; }
      rotulo(g, sSeg, bx + 36 + (bw - 46) / 2, by + 18, 15, '#fff');
      const gan = Math.floor(V.gan); if (gan !== hudGan) { hudGan = gan; sGan = fmt(gan); }
      g.drawImage(img.bolsa, W / 2 - 68, 58, 136, 36);
      g.drawImage(gemaC, W / 2 - 58, 63, 24, 24);
      rotulo(g, sGan, W / 2 + 14, 75, sGan.length > 5 ? 15 : 19, '#ffe14d');
      // barra de tragar: al llenarse, mutación
      g.fillStyle = OSCURO; g.beginPath(); g.roundRect(W / 2 - 60, 97, 120, 9, 4); g.fill();
      g.fillStyle = '#ff6fba'; g.fillRect(W / 2 - 58, 99, 116 * Math.min(1, V.barra / V.barraMeta), 5);
      if (V.mineral) { g.fillStyle = V.mundo.mineral.color; g.beginPath(); g.arc(W / 2 + 90, 76, 8, 0, TAU); g.fill(); rotulo(g, '' + V.mineral, W / 2 + 108, 76, 15, '#fff'); }
      // cinta métrica hasta el corazón
      const gx = W - 18, gy = 112, gh = Math.min(H * 0.56, H - 270), est = V.mundo.estratos;
      g.fillStyle = OSCURO; g.beginPath(); g.roundRect(gx - 10, gy - 6, 20, gh + 12, 8); g.fill();
      for (let i = 0; i < est.length; i++) { const a = est[i].d / fondo, b = (est[i + 1]?.d ?? fondo) / fondo; g.fillStyle = est[i].tierra[0]; g.fillRect(gx - 7, gy + a * gh, 14, (b - a) * gh - 2); }
      g.fillStyle = '#fff'; for (let i = 1; i < 30; i++) g.fillRect(gx - 7, gy + (i * gh) / 30, i % 5 ? 4 : 8, 1);
      g.fillStyle = OSCURO; corazon(g, gx - 1, gy + gh + 22, 17); g.fillStyle = '#ff3b78'; corazon(g, gx - 1, gy + gh + 22, 14);
      rotulo(g, '' + fondo, gx - 6, gy + gh + 48, 15, '#ff9ab8');
      const record = app.perfil.mundos[V.mundo.id]?.record || 0;
      if (record && record < fondo) { const ry = gy + (record / fondo) * gh; g.fillStyle = OSCURO; g.fillRect(gx - 14, ry - 3, 28, 6); g.fillStyle = '#fff'; g.fillRect(gx - 12, ry - 1, 24, 2); }
      const py = limite(gy + (limite(J.y, 0, fondo) / fondo) * gh, gy + 8, gy + gh);
      const d = J.max > 2 ? Math.round(J.max) : 0; if (d !== hudProf) { hudProf = d; sProf = d + ' m'; }
      g.drawImage(img.cinta, gx - 78, py - 17, 64, 34);
      poli(g, [gx - 16, py - 8, gx - 4, py, gx - 16, py + 8], '#ffd86a', OSCURO, 2);
      rotulo(g, sProf, gx - 46, py - 2, 15, '#fff');
      if (V.fase === 'listo') {
        const u = (t * 0.7) % 1, hx = W / 2 + Math.sin(u * TAU) * W * 0.18, hy = H * 0.52 + u * H * 0.14;
        g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 18 + Math.sin(t * 6) * 3, 0, TAU); g.stroke();
        g.fillStyle = '#ffe2c4'; g.strokeStyle = OSCURO;
        g.beginPath(); g.roundRect(hx - 9, hy - 4, 18, 44, 9); g.fill(); g.stroke();
        g.beginPath(); g.roundRect(hx - 17, hy + 26, 44, 36, 15); g.fill(); g.stroke();
        rotulo(g, 'ARRASTRA', W / 2, H - 128, 26, '#fff');
        rotulo(g, 'y llega al corazón', W / 2, H - 98, 19, '#ffe14d');
      } else if (poco) rotulo(g, '¡Poca energía!', W / 2, 122, 19, '#ffb26a');
      const h = V.cfg.personaje.habilidad;
      if (h) {
        const lista = V.carga >= 1, clave = h.id + (lista ? '!' : Math.round(V.carga * 20));
        if (clave !== ultimoBoton) { ultimoBoton = clave; nombre.textContent = h.nombre; relleno.style.height = V.carga * 100 + '%'; boton.classList.toggle('lista', lista); }
      }
    },
  };
}
