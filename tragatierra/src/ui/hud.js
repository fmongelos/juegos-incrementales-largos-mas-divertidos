// Marcador del viaje: energía, gemas, profundidad con el corazón y sus metros, y la pausa. Con guardián, su barra. Nada más.
import { el, pic, ic, gemas, estaQuieto, cifra } from './componentes.js';
import { barraGuardian } from '../arte/marcador.js';
import { guardian } from '../arte/criaturas-mundo.js';
import { corazonRosa } from './dibujos.js';
import { imagen } from '../arte/imagenes.js';
import { halo } from '../arte/materiales.js';

export function creaHud(raiz, app) {
  const relleno = el('i'), textoE = el('b'), energia = el('div', { class: 'energia' }, relleno, textoE, ic('energia', 40));
  const bolsa = el('div', { class: 'bolsa' });
  const tramos = el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;border-radius:6px;overflow:hidden' });
  const marcaYo = el('span'), yo = el('div', { class: 'yo' }, marcaYo), record = el('div', { class: 'record' });
  const fin = el('div', { style: 'position:absolute;left:-25px;bottom:-45px' }), hondo = el('small', { class: 'hondo' });
  const cinta = el('div', { class: 'cinta' }, tramos, record, yo, fin, hondo);
  const jefe = el('div', { class: 'jefe', hidden: true });
  const tutorial = el('div', { class: 'tutorial', hidden: true });
  const cartel = el('div', { class: 'cartel-guardian', hidden: true });
  const raizHud = el('div', { class: 'hud', hidden: true }, el('div', { class: 'arriba' }, energia, bolsa), cinta, jefe, tutorial, cartel);
  raiz.append(raizHud);
  // lienzo propio a la resolución de la pantalla (contrato de src/arte/marcador.js)
  const lienzo = (w, h) => { const c = el('canvas', { class: 'marcador' }), d = Math.min(3, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); return { c, pinta: (fn) => { g.clearRect(0, 0, w, h); fn(g, w, h); } }; };
  let prev = {}, nGemas, ultimo = 0, tCartel = 0, mundoId = '', barraG = null, vidaAntes = 0, tGolpe = 0, api = null;
  const pon = (k, v, fn) => { if (prev[k] !== v) { prev[k] = v; fn(v); } };
  // los avisos del lienzo van justo debajo del marcador (o de los corazones del guardián)
  const mideFranja = () => {
    if (!api) return;
    const arriba = (jefe.hidden ? raizHud.querySelector('.arriba') : jefe).getBoundingClientRect().bottom;
    api.franja = Math.round(arriba + (jefe.hidden ? 74 : 24));
    api.libre = { arriba: arriba + 4, derecha: cinta.getBoundingClientRect().left - 4 };
  };

  function monta(V) {
    prev = {}; raizHud.classList.remove('con-jefe'); jefe.hidden = true; jefe.replaceChildren(); barraG = null; cartel.hidden = true; clearTimeout(tCartel); mundoId = V.mundo.id;
    nGemas = gemas(0);
    bolsa.replaceChildren(nGemas);
    const fondo = V.g.fondo, est = V.mundo.estratos;
    tramos.replaceChildren(...est.map((e, i) => el('i', { style: `flex:${(est[i + 1]?.d ?? fondo) - e.d};background:${e.tierra[0]};border-bottom:2px solid var(--tinta)` })));
    fin.replaceChildren(pic(44, 44, (g, w, h) => { g.fillStyle = '#1d0926d9'; g.beginPath(); g.arc(w / 2, h / 2, 22, 0, 6.3); g.fill(); corazonRosa(g, w / 2, h / 2, 15, !!app.perfil.mundos[V.mundo.id]?.corazon); }));
    hondo.textContent = fondo + ' m';
    const r = app.perfil.mundos[V.mundo.id]?.record || 0;
    record.hidden = !r || r >= fondo; record.style.top = (r / fondo) * 100 + '%';
    // la mano y «ARRASTRA», solo hasta que arrastra por primera vez en su vida
    guia(V.fase === 'listo' && !app.perfil.ajustes.arrastrado, 'y llega al corazón');
  }
  let dormido = false;
  function guia(l, debajo) {
    tutorial.replaceChildren(...(l ? [pic(120, 110, (g, w, h, t) => mano(g, w, h, t), { vivo: true, clase: 'mano' }), el('span', {}, 'ARRASTRA', el('small', {}, debajo))] : []));
    tutorial.hidden = !l;
  }
  function mano(g, w, h, t) {
    const u = (t * 0.7) % 1, x = w / 2 + Math.sin(u * 6.283) * 34, y = 24 + u * 22;
    g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 17 + Math.sin(t * 6) * 3, 0, 6.3); g.stroke();
    g.fillStyle = '#ffe2c4'; g.strokeStyle = '#1d0926'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x - 9, y - 3, 18, 42, 9); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - 17, y + 26, 42, 34, 14); g.fill(); g.stroke();
  }

  let caja = null, tenue = false;
  return api = {
    franja: 156,
    // con la cabeza cerca, la barra de metros casi se quita de en medio
    cerca(c) {
      if (c && !caja?.width) caja = cinta.getBoundingClientRect();
      const si = !!c && !!caja && c.x + c.r > caja.left - 48 && c.y + c.r > caja.top - 30 && c.y - c.r < caja.bottom + 30;
      if (si !== tenue) { tenue = si; cinta.classList.toggle('tenue', si); }
    },
    // el guardián irrumpe pintado, sin caja: poco más de un segundo y sin tapar el dedo
    llega(V) {
      const w = Math.round(Math.min(340, innerWidth - 24, innerHeight * 0.46)), h = Math.round(w * 0.9), t0 = performance.now();
      const id = `guardian_${mundoId}`, orden = V.mundo.guardian.orden;   // su nombre ya va en la barra de vida
      cartel.replaceChildren(pic(w, h, (g) => {
        const t = (performance.now() - t0) / 1000, k = Math.min(1, t / 0.35), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, img = imagen(id);
        g.save(); g.translate(w / 2, h * 0.44); g.scale(e, e);
        halo(g, 0, 0, w * 0.52, '#ff7a3a', 0.75);
        if (img) { const s = Math.min((w * 0.92) / img.width, (h * 0.84) / img.height); g.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s); }
        else guardian(g, 0, 0, w * 0.6, t, { mundo: mundoId });
        g.restore();
      }, { vivo: true }));
      if (orden) cartel.append(el('p', {}, orden));
      // el dibujo se va al poco; la orden de cómo herirlo se queda dos segundos largos
      cartel.hidden = false; clearTimeout(tCartel); tCartel = setTimeout(() => { cartel.firstChild.remove(); tCartel = setTimeout(() => { cartel.hidden = true; cartel.replaceChildren(); }, 1000); }, 1200);
    },
    muestra(si, V) { caja = null; raizHud.hidden = !si; if (si && V) { monta(V); this.actualiza(V); mideFranja(); } },
    actualiza(V) {
      const ahora = performance.now();
      if (ahora - ultimo < 50 && V.fase === 'juego') return;   // el DOM a 20 Hz basta
      ultimo = ahora;
      const J = V.J, fondo = V.g.fondo;
      const seg = J.e;   // la energía ya son segundos: la barra es lo que queda de lo que tenías al salir
      const poca = seg < 6 && V.fase === 'juego';
      if (poca && !prev.poca) app.suena('poca');
      prev.poca = poca;   // se ve en la propia barra (roja y latiendo), sin otro letrero
      pon('e', Math.round(Math.max(0, Math.min(1, J.e / J.emax)) * 200), (v) => { relleno.style.transform = `scaleX(${v / 200})`; });
      pon('s', Math.max(0, Math.ceil(seg)), (v) => { textoE.textContent = v + ' s'; });
      pon('clase', 'energia' + (J.furia > 0 ? ' furia' : poca ? ' poca' : ''), (v) => { energia.className = v; });
      pon('g', cifra(V.gan), (v) => { nGemas.lastChild.textContent = v; });
      pon('y', Math.round(Math.max(0, Math.min(1, J.y / fondo)) * 200), (v) => { yo.style.top = v / 2 + '%'; });
      pon('d', J.max > 2 ? Math.round(J.max) : 0, (v) => { marcaYo.textContent = v + ' m'; });
      const gu = V.guardian && V.ents.find((e) => e.tipo === 'guardian' && e.vivo !== false);
      pon('jefe', gu ? 'si' : '', (v) => {
        jefe.hidden = !v; raizHud.classList.toggle('con-jefe', !!v);
        if (v) { barraG = lienzo(Math.min(300, innerWidth - 84), 44); jefe.replaceChildren(barraG.c); vidaAntes = gu.vida; tGolpe = 0; }
        mideFranja();
      });
      if (gu && barraG) {
        if (gu.vida < vidaAntes) tGolpe = ahora;
        vidaAntes = gu.vida;
        const golpe = tGolpe && !estaQuieto() ? Math.max(0, 1 - (ahora - tGolpe) / 250) : 0;
        pon('vida', `${gu.vida}/${gu.vidaMax}/${golpe.toFixed(1)}`, () => { barraG.pinta((g, w, h) => barraGuardian(g, w, h, { nombre: V.mundo.guardian.nombre, vida: gu.vida, vidaMax: gu.vidaMax, golpe })); jefe.setAttribute('aria-label', `${V.mundo.guardian.nombre}: ${gu.vida} de ${gu.vidaMax}`); });
      }
      // se ha dormido (nadie toca): el dedo vuelve a salir
      const d = !!V.dormido && V.fase === 'juego';
      if (d !== dormido) { dormido = d; guia(d, 'que se duerme'); }
      else if (!d && V.fase !== 'listo' && !tutorial.hidden) tutorial.hidden = true;
    },
  };
}
