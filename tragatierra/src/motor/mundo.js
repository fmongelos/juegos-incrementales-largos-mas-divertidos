// Rejilla en anillo y generación por bandas. Sin DOM.
import { limite } from './azar.js';

export const COLS = 15, RING = 192, GEN = 16;

export function creaRejilla(def, reg, azar, opciones = {}) {
  const N = RING * COLS, ID = reg.ids, fondo = def.profundo;
  const tipo = new Uint8Array(N), hp = new Float32Array(N), tiembla = new Float32Array(N), mecha = new Float32Array(N);
  const filaDe = new Int32Array(RING).fill(-1);
  const g = {
    tipo, hp, tiembla, mecha, filaDe, genHasta: 0, fondo,
    bifurcaciones: [], apariciones: [],
  };
  const idx = (c, r) => (r % RING) * COLS + c;
  const hay = (c, r) => c >= 0 && c < COLS && r >= 0 && r < g.genHasta && filaDe[r % RING] === r;
  const ver = (c, r) => (hay(c, r) ? tipo[idx(c, r)] : r < 0 ? ID.vacio : c < 0 || c >= COLS ? ID.tierra : ID.vacio);
  const estratoDe = (r) => { const e = def.estratos; let i = e.length - 1; while (i && r < e[i].d) i--; return i; };

  let dureza = 1;
  function pon(c, r, id) {
    c |= 0; r |= 0;
    if (!hay(c, r) || r < 2) return false;
    const t = typeof id === 'string' ? ID[id] : id;
    if (t === undefined) throw new Error('celda desconocida: ' + id);
    const i = idx(c, r), d = reg.tipos[t];
    tipo[i] = t; hp[i] = d.hp * (t === ID.tierra || d.dura || d.roca ? dureza : 1); tiembla[i] = 0; mecha[i] = 0;
    return true;
  }

  // Utilidades que reciben los generadores de los mundos, limitadas a su banda.
  let r0 = 0, r1 = 0;
  const gen = {
    azar, estrato: null, r0: 0, r1: 0,
    ci: () => 1 + azar.ent(COLS - 2),
    ri: () => r0 + azar.ent(r1 - r0),
    entre: azar.entre,
    ver: (c, r) => reg.tipos[ver(c, r)].id,
    pon: (c, r, id) => r >= r0 && r < r1 && pon(c, r, id),
    disco(c, r, rad, id) { for (let y = Math.floor(r - rad); y <= r + rad; y++) for (let x = Math.floor(c - rad); x <= c + rad; x++) if ((x - c) ** 2 + (y - r) ** 2 <= rad * rad) gen.pon(x, y, id); },
    veta(c, r, n, id = 'gema', fin = 'gorda') {
      let dx = azar() < 0.5 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        gen.pon(c, r, i === n - 1 ? fin : id);
        if (azar() < 0.5) r++; else c += dx;
        if (c < 1 || c > COLS - 2) { dx = -dx; c += 2 * dx; r++; }
        if (r >= r1) r = r0;
      }
    },
    // línea de celdas (raíces, grietas...): paso dx,dy con algo de temblor
    linea(c, r, n, dx, dy, id) { let x = c, y = r; for (let i = 0; i < n; i++) { gen.pon(Math.round(x), Math.round(y), id); x += dx; y += dy; } },
    aparece(tipoEnemigo, x, y) { g.apariciones.push({ tipo: tipoEnemigo, x, y }); },
  };

  function comunes(e) {
    const { ci, ri } = gen, st = opciones.stats || {};
    const n = (v) => Math.floor(v) + (azar() < v % 1 ? 1 : 0);
    for (let i = 0; i < n(e.dura ?? 2); i++) gen.disco(ci(), ri(), azar.entre(1, 2.1), 'dura');
    for (let i = 0; i < n((e.vetas ?? 3) * (1 + (st.veta || 0))); i++) gen.veta(ci(), ri(), 5 + azar.ent(4));
    // ruta rica: geoda con coraza y premio dentro
    if (azar() < (e.geoda ?? 0.85)) {
      const c = azar() < 0.5 ? 3 : COLS - 4, r = r0 + 5 + azar.ent(6);
      gen.disco(c, r, 3.3, 'dura'); gen.disco(c, r, 2.2, 'gema'); gen.disco(c, r, 1, 'gorda');
      gen.pon(c + (c < 7 ? 3 : -3), r, 'tierra');
      if (azar() < 0.45) gen.pon(c, r, 'luz');
    }
    if (azar() < (st.geoda || 0)) { const c = ci(), r = ri(); gen.disco(c, r, 2, 'gema'); gen.pon(c, r, 'gorda'); }
    for (let i = 0; i < n(e.gas ?? 0); i++) { const c = ci(), r = ri(); gen.pon(c, r, 'gas'); gen.pon(c + 1, r, 'gas'); gen.pon(c - 1, r, 'gema'); gen.pon(c + 2, r, 'gema'); }
    for (let i = 0; i < n(e.rocas ?? 4); i++) { const c = ci(), r = ri(); gen.pon(c, r, 'roca'); if (azar() < 0.5) gen.pon(c + 1, r, 'roca'); }
    for (let i = 0; i < n(e.luz ?? 1.35); i++) gen.pon(ci(), ri(), 'luz');
    for (let i = 0; i < n((e.mineral ?? 1) + (st.minerales || 0)); i++) gen.pon(ci(), ri(), 'mineral');
    if (azar() < (e.raro ?? 0.12) * (1 + (st.raro || 0))) gen.pon(ci(), ri(), 'raro');
  }

  // Cambio de estrato: dos bocas, una segura y otra arriesgada, separadas por piedra madre.
  const LARGO = 16;
  function bifurcacion(d) {
    const riesgoIzq = azar() < 0.5, fin = d + LARGO;
    for (let c = 0; c < COLS; c++) { const boca = (c >= 1 && c <= 5) || (c >= 9 && c <= 13); gen.pon(c, d, boca ? 'tierra' : 'muro'); gen.pon(c, d - 1, 'tierra'); gen.pon(c, d - 2, 'tierra'); }
    for (let r = d + 1; r < fin; r++) gen.pon(7, r, 'muro');
    const a = riesgoIzq ? 0 : 8; // primera columna del lado arriesgado
    for (let i = 0; i < 3; i++) gen.veta(a + 1 + azar.ent(4), d + 2 + i * 4, 6);
    gen.disco(a + 3, d + 9, 1, 'gorda');
    for (let i = 0; i < 6; i++) gen.pon(a + 1 + azar.ent(5), d + 3 + azar.ent(LARGO - 4), 'roca');
    for (let i = 0; i < 3; i++) gen.pon(a + 1 + azar.ent(5), d + 5 + azar.ent(LARGO - 6), 'mineral');
    g.bifurcaciones.push({ r: d, riesgo: riesgoIzq ? 0 : 1, premio: '+3 ' + def.mineral.nombre.toLowerCase(), usada: false });
  }

  function generarBanda() {
    r0 = g.genHasta; r1 = r0 + GEN; gen.r0 = r0; gen.r1 = r1;
    const i = estratoDe(r0 + 8), e = def.estratos[i];
    gen.estrato = e; dureza = e.hp ?? 1;
    for (let r = r0; r < r1; r++) filaDe[r % RING] = r;
    g.genHasta = r1;
    for (let r = r0; r < r1; r++) for (let c = 0; c < COLS; c++) {
      const vacio = r < 2 || r >= fondo - 4, k = idx(c, r);
      tipo[k] = vacio ? ID.vacio : ID.tierra; hp[k] = vacio ? 0 : reg.tipos[ID.tierra].hp * dureza; tiembla[k] = 0; mecha[k] = 0;
    }
    const camara = def.guardian ? fondo - def.guardian.filas - 6 : fondo;
    if (r0 === 0 && def.primera) def.primera(gen);
    else if (r0 < camara - 4) {
      comunes(e);
      def.genera?.(gen);          // lo propio del mundo
      e.genera?.(gen);            // y lo propio del estrato, si tiene
    }
    if (def.bifurca !== false) for (let k = 1; k < def.estratos.length; k++) { const d = def.estratos[k].d; if (d - 2 >= r0 && d < r1) bifurcacion(d); }
    // la banda siguiente a la bifurcación puede contener el resto de la piedra
    for (const b of g.bifurcaciones) if (b.r < r0 && b.r + LARGO > r0) for (let r = r0; r < Math.min(r1, b.r + LARGO); r++) pon(7, r, 'muro');
    // cámara del guardián: piedra madre por suelo hasta que caiga
    if (def.guardian) {
      const ini = camara, suelo = fondo - 6;
      for (let r = Math.max(r0, ini); r < Math.min(r1, fondo - 4); r++) for (let c = 0; c < COLS; c++) {
        if (r === suelo) pon(c, r, opciones.guardianCaido ? 'tierra' : 'muro');
        else if (r < suelo && r > ini) pon(c, r, 'tierra');
      }
      def.guardian.genera?.(gen, ini, suelo);
    }
  }

  g.idx = idx; g.hay = hay; g.ver = ver; g.pon = pon; g.estratoDe = estratoDe;
  g.asegurar = (r) => { while (g.genHasta <= r && g.genHasta < fondo + 32) generarBanda(); };
  g.cx = (c) => limite(c, 0, COLS - 1);
  return g;
}
