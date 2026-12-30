// Sonido, mando y lectura. Todo con interruptores grandes.
import { el, boton, marco, ic, hoja } from './componentes.js';
import { serializa, deserializa } from '../meta/guardado.js';

const resumen = (q) => `${q.viajes} viajes, ${q.gemas} gemas, ${Object.values(q.misiones || {}).reduce((s, m) => s + (m.estrellas || []).filter(Boolean).length, 0)} estrellas, ${Object.values(q.mundos || {}).filter((m) => m.corazon).length} planetas despiertos, ${Object.keys(q.piezas || {}).length} piezas`;
const caja = (valor, soloLeer) => { const t = el('textarea', { class: 'codigo', rows: 5, spellcheck: 'false', 'aria-label': 'Código de la partida', placeholder: 'Pega aquí el código de tu partida' }); t.value = valor; t.readOnly = soloLeer; return t; };

function copiar(raiz, app) {
  const texto = serializa({ ...app.perfil, enCurso: null }), t = caja(texto, true);
  const elige = () => { t.focus(); t.select(); t.setSelectionRange(0, texto.length); };
  const copia = async () => {
    try { await navigator.clipboard.writeText(texto); app.avisa('Copiada. Guárdala en tus notas.'); }
    catch { elige(); app.avisa('Mantén pulsado el texto marcado y elige Copiar.'); }
  };
  hoja(raiz, [el('h2', {}, 'Tu partida'), el('p', { class: 'nota' }, resumen(app.perfil)), t], boton('COPIAR', copia, 'principal'));
  t.onclick = elige;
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
  const a = { efectos: 0.8, musica: 0.6, ...app.perfil.ajustes }, rehaz = () => monta(raiz, app);
  const pon = (k, v) => { app.cambia((p) => { p.ajustes[k] = v; }); app.suena('clic'); rehaz(); };
  const sino = (k, titulo, sub, icono) => boton([ic(icono, 36), el('div', { class: 'datos' }, el('strong', {}, titulo), el('small', {}, sub)), el('span', { class: 'interruptor' + (a[k] ? ' si' : '') })], () => pon(k, !a[k]), 'tarjeta ' + (a[k] ? 'madera' : ''));
  const volumen = (k, titulo, icono) => el('div', { class: 'tarjeta' }, ic(icono, 36), el('div', { class: 'datos' }, el('strong', {}, titulo)),
    boton('−', () => pon(k, Math.max(0, Math.round((a[k] - 0.2) * 10) / 10)), 'paso'), el('b', {}, Math.round(a[k] * 5) + '/5'), boton('+', () => pon(k, Math.min(1, Math.round((a[k] + 0.2) * 10) / 10)), 'paso'));
  marco(raiz, app, {
    titulo: 'Ajustes', monedas: [],
    cuerpo: [
      sino('mudo', 'Silencio', 'Apaga todo', 'est_cerrar'),
      sino('sinVibrar', 'Sin vibración', 'El móvil no tiembla', 'rayo'),
      volumen('musica', 'Música', 'ritmo'), volumen('efectos', 'Efectos', 'eco'),
      sino('relativo', 'Timón relativo', 'El dedo hace de palanca', 'brujula'),
      sino('grande', 'Letra grande', 'Textos más grandes', 'mision_cazar'),
      sino('quieto', 'Menos movimiento', 'Sin sacudidas ni destellos', 'mision_tiempo'),
      boton([ic('mision_cofre', 36), el('div', { class: 'datos' }, el('strong', {}, 'Copiar partida'), el('small', {}, 'Para guardarla'))], () => copiar(raiz, app), 'tarjeta arena'),
      boton([ic('huevo', 36), el('div', { class: 'datos' }, el('strong', {}, 'Pegar partida'), el('small', {}, 'Recupera una guardada'))], () => pegar(raiz, app), 'tarjeta arena'),
    ],
  });
}
