// Registro de imágenes pintadas (opcionales). Sin archivo, o si falla, manda el dibujo por código.
// Carga perezosa: nada se pide hasta que alguien lo pinta, y solo lo que figura en img/lista.json
// (así un hueco sin imagen no genera peticiones ni errores).

const gr = ['huerto', 'cristal', 'panal', 'mar', 'fragua', 'reloj', 'luna', 'bostezo'];
const pj = ['mordi', 'bolo', 'hilda', 'zumbo', 'perla', 'brasa', 'tictac', 'nox'];
/** Huecos admitidos. */
export const HUECOS_IMAGEN = ['portada', 'icono', 'madriguera', ...gr.map((m) => `guardian_${m}`), ...gr.map((m) => `fondo_${m}`), ...pj.map((p) => `silueta_${p}`)];

const ARCHIVO = /^[\w-]+(\.[\w-]+)*\.(webp|png|jpe?g)$/i;
const hay = typeof Image !== 'undefined' && typeof fetch !== 'undefined';
let base = new URL('../../img/', import.meta.url).href, tope = 24 * 1024 * 1024, bytes = 0, lista = null, generacion = 0;
const registro = new Map(); // id -> archivo
const cargadas = new Map(); // id -> {img, bytes}; el orden es el de uso
const estado = new Map();   // id -> 'cargando' | 'fallo'
const oyentes = new Set();

/** Cambia carpeta o tope de memoria (bytes descomprimidos). Llamar antes de pintar. */
export function configuraImagenes(o = {}) {
  if (o.base) { base = o.base.endsWith('/') ? o.base : o.base + '/'; lista = null; registro.clear(); cargadas.clear(); estado.clear(); bytes = 0; generacion++; }
  if (o.tope) { tope = o.tope; recorta(); }
}
/** Registra a mano un hueco (además de lo que diga lista.json). */
export function registraImagen(id, archivo) {
  if (!HUECOS_IMAGEN.includes(id) || !ARCHIVO.test(archivo)) return false;
  registro.set(id, archivo); estado.delete(id); return true;
}
/** Lee img/lista.json una sola vez. Nunca rechaza. */
export function leeLista() {
  if (!lista) {
    const g = generacion;
    lista = !hay ? Promise.resolve() : fetch(base + 'lista.json').then((r) => (r.ok ? r.json() : {})).then((j) => { if (g === generacion) for (const [id, a] of Object.entries(j || {})) registraImagen(id, String(a)); }).catch(() => {});
  }
  return lista;
}
/** Aviso cuando entra una imagen (para repintar menús y fondos ya horneados). Devuelve cómo darse de baja. */
export function alCargar(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }
function recorta(menos) {
  for (const [id, c] of cargadas) { if (bytes <= tope) break; if (id === menos) continue; cargadas.delete(id); bytes -= c.bytes; }
}
function pide(id) {
  if (estado.has(id) || cargadas.has(id)) return Promise.resolve();
  estado.set(id, 'cargando');
  const g = generacion;
  return leeLista().then(() => new Promise((fin) => {
    if (g !== generacion) return fin();
    const a = registro.get(id);
    if (!a) { estado.set(id, 'fallo'); return fin(); }
    const img = new Image();
    img.onload = () => {
      if (g === generacion) {
        const n = img.naturalWidth * img.naturalHeight * 4;
        if (!n || n > tope) estado.set(id, 'fallo'); // no cabe nunca: se queda el dibujo
        else { cargadas.set(id, { img, bytes: n }); bytes += n; estado.delete(id); recorta(id); for (const f of oyentes) { try { f(id); } catch { /* un oyente roto no frena a los demás */ } } }
      }
      fin();
    };
    img.onerror = () => { if (g === generacion) estado.set(id, 'fallo'); fin(); };
    img.src = base + a;
  }));
}
/** La imagen lista o null (y la va pidiendo en segundo plano). No bloquea. */
export function imagen(id) {
  const c = cargadas.get(id);
  if (c) { cargadas.delete(id); cargadas.set(id, c); return c.img; }
  if (hay && !estado.has(id)) pide(id);
  return null;
}
/** Para quien quiera esperar (con límite propio): pide varias. Nunca rechaza. */
export function precarga(ids) { return Promise.all(ids.map((id) => { imagen(id); return espera(id); })); }
function espera(id) { return new Promise((fin) => { const mira = () => (estado.get(id) === 'cargando' ? setTimeout(mira, 30) : fin(!!cargadas.get(id))); mira(); }); }
/** Encaja sin recortar, centrada en (x,y) dentro de w x h. */
export function cabe(g, img, x, y, w, h) {
  const an = img.naturalWidth || img.width, al = img.naturalHeight || img.height, k = Math.min(w / an, h / al);
  g.drawImage(img, x - (an * k) / 2, y - (al * k) / 2, an * k, al * k);
}
/**
 * Pinta el hueco en el rectángulo (x,y,w,h) o llama a `o.alternativa(g)`. Devuelve true si usó imagen.
 * o: {modo:'cubrir'|'contener', alternativa, anclaY:0..1}
 */
export function dibujaImagen(g, id, x, y, w, h, o = {}) {
  const img = imagen(id);
  if (!img) { o.alternativa?.(g); return false; }
  if (o.modo === 'contener') cabe(g, img, x + w / 2, y + h / 2, w, h);
  else {
    const an = img.naturalWidth || img.width, al = img.naturalHeight || img.height, k = Math.max(w / an, h / al);
    g.drawImage(img, (an - w / k) / 2, (al - h / k) * (o.anclaY ?? 0.5), w / k, h / k, x, y, w, h);
  }
  return true;
}
/** Estado para pruebas y diagnóstico. */
export const estadoImagenes = () => ({ registradas: registro.size, cargadas: [...cargadas.keys()], fallidas: [...estado].filter(([, v]) => v === 'fallo').map(([k]) => k), bytes, tope });
