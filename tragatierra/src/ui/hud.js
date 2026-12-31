// Marcador del viaje en DOM (solo se toca lo que cambia) y botón de habilidad al alcance del pulgar.
import { el, pic, ic, chip, estaQuieto } from './componentes.js';
import { barraGuardian, botonHabilidad } from '../arte/marcador.js';
import { abierta } from './guia.js';
import { AVANCE } from '../motor/viaje.js';
import { fmt } from '../meta/numeros.js';
import { iconoMutacion } from './mutacion.js';
import { corazon } from '../arte/criaturas-mundo.js';
import { guardian } from '../arte/criaturas-mundo.js';
import { imagen } from '../arte/imagenes.js';
import { halo } from '../arte/materiales.js';

const ICONO_CUENTA = { prof: 'mision_bajar', topos: 'mision_cazar', aplastados: 'mision_romper', rocas: 'mision_romper', combo: 'mision_racha', cofres: 'mision_cofre', huevos: 'mision_huevo', guardian: 'mision_guardian', corazon: 'mision_guardian', gemas: 'gema', ambar: 'ambar', raros: 'hallazgo', energia: 'energia', mutaciones: 'mandibula', habilidades: 'rayo', golpes: 'est_escudo' };
const CORTO = { prof: 'Baja', topos: 'Caza', aplastados: 'Aplasta', rocas: 'Rompe', combo: 'Racha', cofres: 'Cofres', huevos: 'Huevos', guardian: 'Guardián', corazon: 'Corazón', gemas: 'Gemas', ambar: 'Ámbar', raros: 'Hallazgos', energia: 'Energía', mutaciones: 'Mutar', habilidades: 'Poder', golpes: 'Golpes' };
export const iconoMision = (m) => m.icono || ICONO_CUENTA[m.estrellas[0]?.cuenta] || 'mision_escoltar';

export function creaHud(raiz, app) {
  const relleno = el('i'), textoE = el('b'), energia = el('div', { class: 'energia' }, relleno, textoE, ic('energia', 40));
  const bolsa = el('div', { class: 'bolsa' }), tragar = el('i'), filaT = el('div', { class: 'tragar' }, ic('mandibula', 20, 'Mutación'), el('div', { class: 'barra' }, tragar));
  const fijadas = el('div', { class: 'fijadas' }), build = el('div', { style: 'position:absolute;left:8px;bottom:14px;display:flex;flex-wrap:wrap;gap:3px;max-width:55%;pointer-events:none' });
  const tramos = el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;border-radius:6px;overflow:hidden' });
  const marcaYo = el('span'), yo = el('div', { class: 'yo' }, marcaYo), record = el('div', { class: 'record' });
  const fin = el('div', { style: 'position:absolute;left:-25px;bottom:-45px' });
  const cinta = el('div', { class: 'cinta' }, tramos, record, yo, fin);
  const aviso = el('div', { class: 'aviso-hud', hidden: true }, '¡Poca energía!');
  const jefe = el('div', { class: 'jefe', hidden: true });
  const tutorial = el('div', { class: 'tutorial', hidden: true });
  // lienzos propios a la resolución de la pantalla (contrato de src/arte/marcador.js)
  const lienzo = (w, h) => { const c = el('canvas', { class: 'marcador' }), d = Math.min(3, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); return { c, pinta: (fn) => { g.clearRect(0, 0, w, h); fn(g, w, h); } }; };
  const circulo = lienzo(88, 88), nombre = el('span');
  const hab = el('button', { type: 'button', class: 'habilidad', hidden: true }, circulo.c, nombre);
  let barraG = null, vidaAntes = 0, tGolpe = 0;
  const globo = el('div', { class: 'explica', hidden: true });
  let tGlobo = 0, tCartel = 0, idHab = 'mordi', habilidad = null, carga = 0, explicada = false, mundoId = '';
  const cartel = el('div', { class: 'cartel-guardian', hidden: true });
  const explica = (texto) => { globo.textContent = texto; globo.hidden = false; clearTimeout(tGlobo); tGlobo = setTimeout(() => { globo.hidden = true; }, 3200); };
  const efecto = () => (habilidad?.desc || '').split('.')[0];
  hab.onpointerdown = (e) => { e.preventDefault(); if (carga < 1) { const a = app.perfil.ajustes; if (!a.habilidadTocada) { a.habilidadTocada = true; explica(`Come más para cargar. ${efecto()}.`); } return; } globo.hidden = true; app.habilidad(); };
  const raizHud = el('div', { class: 'hud', hidden: true }, el('div', { class: 'arriba' }, energia, bolsa, filaT), fijadas, build, cinta, jefe, aviso, tutorial, globo, build, cartel, hab);
  raiz.append(raizHud);
  let prev = {}, nGemas, nMineral, ultimo = 0;
  const pon = (k, v, fn) => { if (prev[k] !== v) { prev[k] = v; fn(v); } };

  // los avisos del lienzo van justo debajo del marcador (o de los corazones del guardián)
  let api = null;
  const mideFranja = () => { if (api) api.franja = Math.round(jefe.hidden ? raizHud.querySelector('.arriba').getBoundingClientRect().bottom + 74 : jefe.getBoundingClientRect().bottom + 24); };

  function monta(V) {
    prev = {}; build.replaceChildren(); raizHud.classList.remove('con-jefe'); jefe.hidden = true; cartel.hidden = true; clearTimeout(tCartel); mundoId = V.mundo.id;
    nGemas = chip(app.datos, 'gemas', 0); nMineral = chip(app.datos, V.mundo.mineral.id, 0);
    bolsa.replaceChildren(nGemas, nMineral);
    const fondo = V.g.fondo, est = V.mundo.estratos;
    tramos.replaceChildren(...est.map((e, i) => el('i', { style: `flex:${(est[i + 1]?.d ?? fondo) - e.d};background:${e.tierra[0]};border-bottom:2px solid var(--tinta)` })));
    fin.replaceChildren(pic(60, 60, (g, w, h, t) => corazon(g, w / 2, h / 2, 28, t, { mundo: V.mundo.id, despierto: true })));
    const r = app.perfil.mundos[V.mundo.id]?.record || 0;
    record.hidden = !r || r >= fondo; record.style.top = (r / fondo) * 100 + '%';
    const p = V.cfg.personaje;
    idHab = p.id; barraG = null; jefe.replaceChildren();
    nombre.textContent = p.habilidad?.nombre || '';
    habilidad = p.habilidad; carga = 0; globo.hidden = true; explicada = !!app.perfil.ajustes.habilidadVista;
    const vistas = !abierta(app.perfil, 'misiones') ? [] : app.perfil.fijadas.map((id) => V.misiones.find((m) => m.def.id === id)).filter(Boolean).slice(0, 1);   // una sola: lo demás distrae
    fijadas.replaceChildren(...vistas.map((m) => { const b = el('span'); const n = el('div', { class: 'fija', title: m.def.nombre }, ic(iconoMision(m.def), 26, m.def.nombre), b); n.m = m; n.b = b; return n; }));
    const l = V.fase === 'listo';
    tutorial.hidden = !l;
    if (l) tutorial.replaceChildren(pic(120, 110, (g, w, h, t) => mano(g, w, h, t), { vivo: true, clase: 'mano' }), 'ARRASTRA', el('small', {}, 'y llega al corazón'));
    tutorial.style.display = l ? 'flex' : 'none'; tutorial.style.flexDirection = 'column'; tutorial.style.alignItems = 'center';
  }
  function mano(g, w, h, t) {
    const u = (t * 0.7) % 1, x = w / 2 + Math.sin(u * 6.283) * 34, y = 24 + u * 22;
    g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 17 + Math.sin(t * 6) * 3, 0, 6.3); g.stroke();
    g.fillStyle = '#ffe2c4'; g.strokeStyle = '#1d0926'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x - 9, y - 3, 18, 42, 9); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - 17, y + 26, 42, 34, 14); g.fill(); g.stroke();
  }

  return api = {
    franja: 156,
    // el guardián irrumpe pintado, sin caja: poco más de un segundo y sin tapar el dedo
    llega(V) {
      const w = Math.round(Math.min(340, innerWidth - 24, innerHeight * 0.46)), h = Math.round(w * 0.9), t0 = performance.now();
      const id = `guardian_${mundoId}`, nombreG = V.mundo.guardian.nombre;
      cartel.replaceChildren(pic(w, h, (g) => {
        const t = (performance.now() - t0) / 1000, k = Math.min(1, t / 0.35), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, img = imagen(id);
        g.save(); g.translate(w / 2, h * 0.44); g.scale(e, e);
        halo(g, 0, 0, w * 0.52, '#ff7a3a', 0.75);
        if (img) { const s = Math.min((w * 0.92) / img.width, (h * 0.84) / img.height); g.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s); }
        else guardian(g, 0, 0, w * 0.6, t, { mundo: mundoId });
        g.restore();
        g.font = `400 ${Math.round(w * 0.12)}px 'Dela Gothic One',system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#1d0926';
        g.strokeText(nombreG, w / 2, h * 0.9, w - 16); g.fillStyle = '#ffe14d'; g.fillText(nombreG, w / 2, h * 0.9, w - 16);
      }, { vivo: true }));
      cartel.hidden = false; clearTimeout(tCartel); tCartel = setTimeout(() => { cartel.hidden = true; cartel.replaceChildren(); }, 1300);
    },
    muestra(si, V) { raizHud.hidden = !si; if (si && V) { monta(V); this.actualiza(V); mideFranja(); } },
    actualiza(V) {
      const ahora = performance.now();
      if (ahora - ultimo < 50 && V.fase === 'juego') return;   // el DOM a 20 Hz basta
      ultimo = ahora;
      const J = V.J, fondo = V.g.fondo;
      const seg = J.e / ((V.mundo.estratos[J.estrato].gasto || 1) * (V.st.gastoMult || 1) * AVANCE);   // la energía se gasta más deprisa en lo hondo: se enseñan segundos reales
      const poca = seg < 6 && V.fase === 'juego';
      if (poca && !prev.poca) app.suena('poca');
      pon('e', Math.round(Math.max(0, Math.min(1, J.e / J.emax)) * 200), (v) => { relleno.style.transform = `scaleX(${v / 200})`; });
      pon('s', Math.max(0, Math.ceil(seg)), (v) => { textoE.textContent = v + ' s'; });
      pon('clase', 'energia' + (J.furia > 0 ? ' furia' : poca ? ' poca' : ''), (v) => { energia.className = v; });
      pon('g', Math.floor(V.gan), (v) => { nGemas.lastChild.textContent = fmt(v); });
      pon('m', V.mineral, (v) => { nMineral.lastChild.textContent = v; nMineral.hidden = !v; });
      pon('t', Math.round(Math.min(1, V.barra / V.barraMeta) * 100), (v) => { tragar.style.width = v + '%'; });
      pon('y', Math.round(Math.max(0, Math.min(1, J.y / fondo)) * 200), (v) => { yo.style.top = v / 2 + '%'; });
      pon('d', J.max > 2 ? Math.round(J.max) : 0, (v) => { marcaYo.textContent = v + ' m'; });
      const gu = V.guardian && V.ents.find((e) => e.tipo === 'guardian' && e.vivo !== false);
      pon('jefe', gu ? 'si' : '', (v) => {
        jefe.hidden = !v; fijadas.hidden = !!v; raizHud.classList.toggle('con-jefe', !!v);
        if (v) { barraG = lienzo(Math.min(300, innerWidth - 84), 44); jefe.replaceChildren(barraG.c); vidaAntes = gu.vida; tGolpe = 0; }
        mideFranja();
      });
      if (gu && barraG) {
        if (gu.vida < vidaAntes) tGolpe = ahora;
        vidaAntes = gu.vida;
        const golpe = tGolpe && !estaQuieto() ? Math.max(0, 1 - (ahora - tGolpe) / 250) : 0;
        pon('vida', `${gu.vida}/${gu.vidaMax}/${golpe.toFixed(1)}`, () => { barraG.pinta((g, w, h) => barraGuardian(g, w, h, { nombre: V.mundo.guardian.nombre, vida: gu.vida, vidaMax: gu.vidaMax, golpe })); jefe.setAttribute('aria-label', `${V.mundo.guardian.nombre}: ${gu.vida} de ${gu.vidaMax}`); });
      }
      // lo que llevas puesto en este viaje; las evoluciones, con marco dorado
      pon('build', V.mutaciones.length, () => { build.replaceChildren(...V.mutaciones.map((m) => el('span', { class: 'llevo' + ((V.cfg.evoluciones || []).includes(m.def) ? ' evo' : ''), title: m.def.nombre }, ic(iconoMutacion(m.def), 24, m.def.nombre)))); });
      pon('poca', poca, (v) => { aviso.hidden = !v; });
      pon('listo', V.fase === 'listo', (v) => { if (!v) tutorial.style.display = 'none'; });
      for (const n of fijadas.children) {
        const m = n.m, i = m.def.estrellas.findIndex((s, k) => !m.hechas[k] && !V.estrellas.some((x) => x[0] === m.def.id && x[1] === k));
        let texto = '¡Misión cumplida!';
        if (i >= 0) { const s = m.def.estrellas[i]; texto = `${CORTO[s.cuenta] || ''} ${Math.min(s.meta, Math.floor((V.cuenta[s.cuenta] || 0) + (s.total ? m.total[s.cuenta] || 0 : 0)))}/${s.meta}`; }
        if (n.b.textContent !== texto) { n.b.textContent = texto; n.classList.toggle('hecha', i < 0); }
      }
      pon('b', V.mutaciones.length, () => build.replaceChildren(...V.mutaciones.map(({ def }) => el('span', { title: def.nombre, style: `display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:#1d0926cc;border:2px solid ${def.color}` }, ic(iconoMutacion(def), 22, def.nombre)))));
      const h = V.cfg.personaje.habilidad;
      carga = V.carga;
      // la primera vez que está lista, se cuenta qué hace
      if (h && V.fase === 'juego' && !explicada && (app.perfil.viajes === 0 || carga >= 1)) { explicada = true; app.perfil.ajustes.habilidadVista = true; explica(`${h.nombre}: ${efecto()}. ${carga >= 1 ? '¡Toca!' : 'Come para cargarla.'}`); }
      hab.hidden = !h || V.fase === 'listo' || V.fase === 'fin';
      if (h) {
        // se repinta al cambiar la carga y, llena, en cada cuadro (late)
        const lista = V.carga >= 1, paso = lista ? (estaQuieto() ? 'lista' : ahora) : Math.round(V.carga * 40);
        pon('c', paso, () => circulo.pinta((g) => botonHabilidad(g, 88, { id: idHab, carga: lista ? 1 : V.carga, t: estaQuieto() ? 0 : ahora / 1000 })));
        pon('lista', lista, (v) => { hab.classList.toggle('lista', v); hab.setAttribute('aria-label', h.nombre + (v ? ' lista' : ' cargando')); });
      }
    },
  };
}
