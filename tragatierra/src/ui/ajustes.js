// Sonido, mando y lectura. Todo con interruptores grandes.
import { el, boton, marco, ic, hoja } from './componentes.js';
import { serializa, deserializa } from '../meta/guardado.js';

const n = (v, uno, varios) => `${v} ${v === 1 ? uno : varios}`;
const resumen = (q) => `${n(q.viajes, 'viaje', 'viajes')}, ${n(q.gemas, 'gema', 'gemas')}, ${n(Object.values(q.misiones || {}).reduce((s, m) => s + (m.estrellas || []).filter(Boolean).length, 0), 'estrella', 'estrellas')}, ${n(Object.values(q.mundos || {}).filter((m) => m.corazon).length, 'planeta despierto', 'planetas despiertos')}, ${n(Object.keys(q.piezas || {}).length, 'pieza', 'piezas')}`;
const caja = (valor, soloLeer) => { const t = el('textarea', { class: 'codigo', rows: 5, spellcheck: 'false', 'aria-label': 'Código de la partida', placeholder: 'Pega aquí el código de tu partida' }); t.value = valor; t.readOnly = soloLeer; return t; };

function copiar(raiz, app) {
  const texto = serializa({ ...app.perfil, enCurso: null }), t = caja(texto, true);
  const elige = () => { t.focus(); t.select(); t.setSelectionRange(0, texto.length); };
  const copia = async () => {
    try { await navigator.clipboard.writeText(texto); app.avisa('Copiada. Guárdala en tus notas.'); }
    catch { t.hidden = false; elige(); app.avisa('Mantén pulsado el texto marcado y elige Copiar.'); }
  };
  t.hidden = true; t.onclick = elige;   // el código solo se enseña si el móvil no deja copiarlo
  hoja(raiz, [el('h2', {}, 'Tu partida'), el('p', { class: 'nota' }, `${n(app.perfil.viajes, 'viaje', 'viajes')}, ${n(app.perfil.gemas, 'gema', 'gemas')}`), t], boton('COPIAR', copia, 'principal'));
}

function pegar(raiz, app) {
  const t = caja('', false);
  const carga = async () => {
    const otra = deserializa(t.value.trim());
    if (!otra) return app.avisa('Ese código no vale o está incompleto.');
    const si = await app.pregunta('¿Cambiar de partida?', `La de ahora: ${resumen(app.perfil)}. La del código: ${resumen(otra)}. Se guarda una copia de la de ahora.`, [['Dejar la de ahora', false], ['Cargar la del código', true]]);
    if (si) app.importa(otra);
  };
  hoja(raiz, [el('h2', {}, 'Cargar partida'), t,
    boton('Pegar del portapapeles', async () => { try { t.value = await navigator.clipboard.readText(); } catch { t.focus(); app.avisa('Mantén pulsado el recuadro y elige Pegar.'); } }, 'verde')],
  boton('CARGAR', carga, 'principal'));
}

export function monta(raiz, app) {
  const fila = (icono, titulo, sub, fn) => boton([el('div', { class: 'datos' }, el('strong', {}, titulo), el('small', {}, sub))], fn, 'quieta');
  const grupo = (titulo, partes) => () => {
    const a = { efectos: 0.8, musica: 0.6, ...app.perfil.ajustes };
    const pon = (k, v) => { app.cambia((p) => { p.ajustes[k] = v; }); app.suena('clic'); grupo(titulo, partes)(); };
    const sino = (k, t, icono, sub) => boton([ic(icono, 32), el('div', { class: 'datos' }, el('strong', {}, t), sub ? el('small', {}, sub) : null), el('span', { class: 'interruptor' + (a[k] ? ' si' : '') })], () => pon(k, !a[k]), 'quieta' + (a[k] ? ' lista' : ''));
    const volumen = (k, t, icono) => el('div', { class: 'volumen' }, ic(icono, 32), el('strong', {}, t),
      boton('−', () => pon(k, Math.max(0, Math.round((a[k] - 0.2) * 10) / 10)), 'paso'), el('b', {}, Math.round(a[k] * 5) + '/5'), boton('+', () => pon(k, Math.min(1, Math.round((a[k] + 0.2) * 10) / 10)), 'paso'));
    hoja(raiz, [el('h2', {}, titulo), ...partes.map(([tipo, ...x]) => (tipo === 'v' ? volumen(...x) : sino(...x)))]);
  };
  marco(raiz, app, {
    titulo: 'Ajustes',
    cuerpo: [
      fila('ritmo', 'Sonido', 'Música, efectos y silencio', grupo('Sonido', [['s', 'mudo', 'Silencio', 'est_cerrar'], ['v', 'musica', 'Música', 'ritmo'], ['v', 'efectos', 'Efectos', 'eco']])),
      fila('brujula', 'Mando y lectura', 'Letra grande, movimiento', grupo('Mando y lectura', [['s', 'relativo', 'Arrastrar desde cualquier sitio', 'brujula', 'El dedo hace de palanca'], ['s', 'grande', 'Letra grande', 'mision_cazar'], ['s', 'quieto', 'Menos movimiento', 'mision_tiempo'], ['s', 'sinVibrar', 'Sin vibración', 'rayo']])),
      fila('mision_cofre', 'Copiar partida', 'Para guardarla', () => copiar(raiz, app)),
      fila('huevo', 'Pegar partida', 'Recupera una guardada', () => pegar(raiz, app)),
      !location.hash.includes('debug') ? null : boton(app.perfil.ajustes.fps ? 'Ocultar FPS' : 'Ver FPS', () => { app.cambia((p) => { p.ajustes.fps = !p.ajustes.fps; }); monta(raiz, app); }, 'quieta corta'),
    ],
  });
}
