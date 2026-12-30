// Secciones de mundos (y las que aporta cada módulo con `galeria`) de la galería.
export function monta({ escena, rotulo, M, PJ, mundos: W, ...resto }) {
  if (W) {
    const C = 26, COLS = 15, FILAS = 26;
    const hueco = (c, r) => {
      if (c < 0 || c >= COLS) return false;
      const camino = 7 + Math.sin(r * 0.33) * 4.2;
      return r < 2 || (Math.abs(c - camino) < 1.35 && r < 19) || (c - 3.5) ** 2 + (r - 14) ** 2 < 5.5 || (c - 11) ** 2 * 0.6 + (r - 22) ** 2 < 6 || (r === 9 && c > 8 && c < 13);
    };
    const dura = (c, r) => !hueco(c, r) && c >= 0 && c < COLS && ((c - 12) ** 2 + (r - 4) ** 2 < 4 || (c - 2) ** 2 + (r - 21) ** 2 < 3.4);
    const propias = { huerto: ['raiz', 'raiz'], cristal: ['cristal_r', 'cristal_v', 'cristal_a', 'cristal_negro', 'estalactita'], panal: ['miel', 'miel', 'cera'], mar: ['burbuja', 'agua', 'corriente'], fragua: ['lava', 'lava', 'geiser'], reloj: ['llave', 'puerta', 'palanca'], luna: ['meteorito'], bostezo: ['suelo_vivo', 'lucerna'] };
    const terrenos = new Map();
    const terreno = (id) => {
      let t = terrenos.get(id); if (t) return t;
      const c = M.lienzo(COLS * C * M.escala(), FILAS * C * M.escala()), q = c.getContext('2d'); q.scale(M.escala(), M.escala());
      W.pintaTerreno(q, id, { C, cols: COLS, filas: FILAS, x0: 0, y0: 0, solido: (c2, r) => !hueco(c2, r), dura, estrato: (r) => (r < 8 ? 0 : r < 16 ? 1 : r < 22 ? 2 : 3) });
      terrenos.set(id, c); return c;
    };
    const escenaMundo = (g, id, t, x0 = 0) => {
      const w = COLS * C, h = FILAS * C;
      g.save(); g.translate(x0, 0); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      W.pintaFondo(g, id, { w, h, camY: t * 8, t });
      g.drawImage(terreno(id), 0, 0, w, h);
      const celdas = [], pon = (tipo, c, r, n) => { celdas.push({ tipo, x: (c + 0.5) * C, y: (r + 0.5) * C, C, n }); W.pintaCelda(g, id, tipo, (c + 0.5) * C, (r + 0.5) * C, C, t, n); };
      for (let i = 0; i < 26; i++) { const c = (i * 7 + 3) % 15, r = 3 + ((i * 11) % 22); if (!hueco(c, r)) pon(i % 9 === 0 ? 'gorda' : i % 7 === 3 ? 'roca' : 'gema', c, r, i); }
      [[2, 5], [12, 12], [5, 24]].forEach(([c, r], i) => pon('mineral', c, r, i));
      pon('luz', 13, 17, 1); pon('huevo', 3, 14, 2); pon('raro', 11, 22, 3); pon('gas', 1, 9, 4);
      (propias[W.MUNDOS[id].base || id] || []).forEach((tipo, i) => pon(tipo, 1 + ((i * 3) % 13), 17 + (i % 2), i));
      const jy = 12 * C, jx = (7 + Math.sin(12 * 0.33) * 4.2 + 0.5) * C;
      PJ.personaje(g, jx, jy, 30, t, { id: 'mordi', ang: 1.9, estado: 'muerde', vel: 1 });
      W.ENEMIGOS.filter((e) => e.mundo === id && !W.MUNDOS[id].oscuro).forEach((e, i) => W.enemigo(g, (4 + i * 6) * C, (i ? 9 : 3) * C, 30, t, { id: e.id, ang: 0.3 }));
      W.ambiente(g, id, { w, h, jx, jy, t, radio: 170, celdas });
      g.restore();
    };
    for (const id of W.IDS_MUNDOS) escena('m_' + id, `Mundo ${W.MUNDOS[id].n} · ${W.MUNDOS[id].nombre}`, COLS * C, FILAS * C, (g, t) => escenaMundo(g, id, t));
    escena('mundos13', 'Mundos 1-3', 3 * 390 + 16, FILAS * C, (g, t) => ['huerto', 'cristal', 'panal'].forEach((id, i) => escenaMundo(g, id, t, i * 398)));
    escena('mundos48', 'Mundos 4-8', 3 * 390 + 16, 2 * FILAS * C + 8, (g, t) => ['mar', 'fragua', 'reloj', 'luna', 'bostezo'].forEach((id, i) => { g.save(); g.translate(0, Math.floor(i / 3) * (FILAS * C + 8)); escenaMundo(g, id, t, (i % 3) * 398); g.restore(); }));
    // prueba de lectura v1.3: gema, gorda, mineral, roca, dura, gas y peligro sobre cada estrato, en color y en gris
    const CL = 26, tipos = ['gema', 'gorda', 'mineral', 'roca', 'dura', 'gas', 'peligro', 'huevo', 'luz'];
    const parches = new Map();
    const parche = (id, e) => {
      const k = id + e; let c = parches.get(k);
      if (!c) { c = M.lienzo(360 * M.escala(), 34 * M.escala()); const q = c.getContext('2d'); q.scale(M.escala(), M.escala()); W.pintaTerreno(q, id, { C: CL, cols: 15, filas: 2, y0: 4, solido: () => true, estrato: () => e }); parches.set(k, c); }
      return c;
    };
    const propio = { huerto: 'gas', cristal: 'estalactita', panal: 'gas', mar: 'gas', fragua: 'lava', reloj: 'gas', luna: 'meteorito', bostezo: 'suelo_vivo' };
    let gris = null;
    escena('lectura', 'Lectura v1.3: color y gris (gema · gorda · mineral · roca · dura · gas · peligro · huevo · luz)', 788, 8 * 2 * 36, (g, t) => {
      W.IDS_MUNDOS.forEach((id, i) => [0, 2].forEach((e, j) => {
        const y = (i * 2 + j) * 36;
        g.drawImage(parche(id, e), 0, y, 390, 34 * 390 / 360);
        tipos.forEach((tipo, k) => W.pintaCelda(g, id, tipo === 'peligro' ? propio[id] : tipo, 22 + k * 42, y + 17, CL, t, k + 1));
      }));
      const k = M.escala(), w = 390 * k, h = 8 * 72 * k;
      if (!gris) gris = M.lienzo(w, h);
      const q = gris.getContext('2d'); q.filter = 'grayscale(1)'; q.drawImage(g.canvas, 0, 0, w, h, 0, 0, w, h); q.filter = 'none';
      g.drawImage(gris, 398, 0, 390, 8 * 72);
    });
    escena('celdas', 'Celdas de cada mundo', 390 * 2, 8 * 56, (g, t) => W.IDS_MUNDOS.forEach((id, i) => {
      g.fillStyle = W.MUNDOS[id].estratos[0][0]; g.fillRect(0, i * 56, 780, 56);
      ['gema', 'gorda', 'mineral', 'luz', 'roca', 'dura', 'muro', 'huevo', 'raro', 'gas', ...new Set(propias[id])].forEach((tipo, j) => W.pintaCelda(g, id, tipo, 30 + j * 50, i * 56 + 28, 30, t, j));
    }));
    if (W.generaMundo) { const planetas = [9, 14, 23].map((n) => W.generaMundo(n)); escena('planetas', 'Universo sin fin: planetas generados', 3 * 390 + 16, FILAS * C, (g, t) => planetas.forEach((id, i) => escenaMundo(g, id, t, i * 398))); }
  }
  if (W) criaturas({ escena, rotulo, PJ, W });
  if (M) escena('ui', 'Superficies de interfaz y barras', 390, 330, (g) => {
    g.fillStyle = '#3b2352'; g.fillRect(0, 0, 390, 330);
    Object.keys(M.MATERIALES).forEach((m, i) => { const x = 10 + (i % 3) * 126, y = 10 + Math.floor(i / 3) * 72; M.superficie(g, m, x, y, 118, 62, {}); rotulo(g, m, x + 59, y + 32); });
    [0.15, 0.6, 1].forEach((v, i) => M.barra(g, 12, 232 + i * 30, 366, 20, v, ['#ff5f6c', '#35d977', '#ffc23d'][i]));
  });
  for (const m of [W, ...Object.values(resto)]) m?.galeria?.({ escena, rotulo, M, PJ });
}

function criaturas({ escena, rotulo, PJ, W }) {
  escena('enemigos', 'Enemigos (real y x2)', 780, 5 * 130, (g, t) => W.ENEMIGOS.forEach((e, i) => {
    const x = (i % 2) * 390, y = Math.floor(i / 2) * 130;
    g.fillStyle = W.MUNDOS[e.mundo].estratos[0][0]; g.fillRect(x, y, 390, 130);
    W.enemigo(g, x + 90, y + 65, 80, t, { id: e.id, ang: 0.3, botin: e.id === 'topo' ? 3 : 0 });
    g.fillStyle = W.MUNDOS[e.mundo].hondo[0]; g.fillRect(x + 190, y, 80, 130);
    W.enemigo(g, x + 230, y + 65, 34, t, { id: e.id, ang: Math.PI });
    PJ.personaje(g, x + 330, y + 65, 30, t, { id: 'mordi', ang: Math.PI, estado: 'dolor' });
    rotulo(g, e.id + (e.dana ? ' · daña' : ''), x + 90, y + 124);
  }));
  const ids = W.IDS_MUNDOS;
  escena('guardianes', 'Guardianes · activo, dormido, herido', 3 * 260, 8 * 230, (g, t) => ids.forEach((id, i) => ['activo', 'duerme', 'herido'].forEach((estado, j) => {
    g.fillStyle = W.MUNDOS[id].hondo[0]; g.fillRect(j * 260, i * 230, 260, 230);
    W.guardian(g, j * 260 + 130, i * 230 + 125, 150, t, { mundo: id, estado, vida: 2 });
    rotulo(g, W.GUARDIANES[id] + ' · ' + estado, j * 260 + 130, i * 230 + 222);
  })));
  escena('corazones', 'Corazones · dormido y despierto', 4 * 195, 4 * 200, (g, t) => ids.forEach((id, i) => [false, true].forEach((despierto, j) => {
    const x = (i % 4) * 195, y = (Math.floor(i / 4) * 2 + j) * 200;
    g.fillStyle = W.MUNDOS[id].hondo[1]; g.fillRect(x, y, 195, 200);
    W.corazon(g, x + 97, y + 104, 118, t, { mundo: id, despierto, progreso: despierto ? 0 : 0.3 });
    rotulo(g, W.MUNDOS[id].nombre, x + 97, y + 192);
  })));
}
