// Las reglas de claridad, comprobadas en cada pantalla a 440, 390 y 320 con partida nueva, a medias y llena.
//   node tools/reglas.mjs [440|390|375|360|320|todo] [nuevo|medio|lleno|todo] [carpetaCapturas]
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

const RAIZ = new URL('..', import.meta.url).pathname, [ANCHO = 'todo', PARTIDA = 'todo', SAL] = process.argv.slice(2);
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer(async (q, r) => {
  const ruta = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\.\./g, '');
  try { const b = await readFile(RAIZ + (ruta === '/' ? 'index.html' : ruta.slice(1))); r.writeHead(200, { 'content-type': TIPOS[ruta.split('.').pop()] || 'text/html' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => srv.listen(0, ok));
if (SAL) await mkdir(SAL, { recursive: true });
const nav = await playwright.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const fallos = [];

const PARTIDAS = {
  nuevo: () => { const q = window.__tt.estado.perfil; q.viajes = 1; q.gemas = 330; },
  medio: () => {
    const q = window.__tt.estado.perfil; q.viajes = 7; q.gemas = 900; q.mundos.huerto = { record: 140, viajes: 7 };
    q.piezas['topo-dientes'] = { nivel: 1, copias: 1 }; q.piezas['raiz-coraza'] = { nivel: 1, copias: 2 }; q.cartas = { boca: 1, iman: 2, miga: 1 };
  },
  lleno: () => {
    const q = window.__tt.estado.perfil; q.viajes = 80; q.gemas = 9000000;
    for (const [i, id] of ['topo-dientes', 'topo-coraza', 'topo-linterna', 'topo-amuleto', 'raiz-dientes', 'raiz-coraza', 'hojalatero-amuleto', 'madriguero-coraza'].entries()) q.piezas[id] = { nivel: 1, copias: i === 4 ? 2 : 1 };
    q.puesto = { dientes: 'topo-dientes', coraza: 'topo-coraza', linterna: 'topo-linterna' };
    q.personajes.bolo = { nivel: 1, xp: 0 };
    q.cartas = { boca: 30, iman: 3, miga: 4 };
    for (const m of ['huerto', 'cristal']) q.mundos[m] = { record: 500, corazon: true, viajes: 9, sinAvance: 0, heridas: 0 };
  },
};
PARTIDAS.grande = () => { const q = window.__tt.estado.perfil; q.viajes = 40; q.gemas = 90; q.ajustes.grande = true; document.documentElement.classList.add('grande'); q.cartas = { boca: 3, iman: 4, energia: 4 }; q.piezas['topo-dientes'] = { nivel: 1, copias: 1 }; };
PARTIDAS.hondo = () => { const q = window.__tt.estado.perfil; q.viajes = 40; q.gemas = 9000000; q.ajustes.grande = true; document.documentElement.classList.add('grande'); q.mundos.huerto = { record: 1480, viajes: 20 }; q.mundos.cristal = { record: 480, corazon: true, viajes: 9 }; q.cartas = { boca: 3, energia: 9 }; };
const informe = (cofre) => ({ partes: [{ clave: 'comidas', texto: 'Comidas', gemas: 1548 }, { clave: 'hondura', texto: 'Hondura', gemas: 304 }, { clave: 'meta', texto: 'Meta', gemas: 15 }], ganadas: 1867, gemas: 435, mineral: 0, prof: 87, record: true, antes: 60, gano: false, estrellas: [], nuevos: [], meta: null, vendido: 0, cofre });
// [nombre, pantalla, extra, botón que se toca después]
const PANTALLAS = [
  ['mejoras', 'mejoras', {}], ['acabado', 'resultado', informe(null)], ['cofre', 'resultado', informe({ id: 'topo-dientes', hueco: 'dientes', nombre: 'Palas', nueva: true, da: 'Giras, muerdes doble' })],
  ['equipo', 'equipo'], ['mapa', 'mapa'], ['ajustes', 'ajustes'], ['sonido', 'ajustes', undefined, 'Sonido'], ['mando', 'ajustes', undefined, 'Mando y lectura'],
];

function mira() {
  const hoja = document.querySelector('.velo'), raiz = hoja || document.querySelector('#ui'), W = innerWidth, H = innerHeight;
  const visible = (n) => { const b = n.getBoundingClientRect(); if (!b.width || !b.height || getComputedStyle(n).visibility === 'hidden') return false; const c = n.closest('.p-medio, .hojacuerpo')?.getBoundingClientRect(); const top = c ? c.top : 0, bot = c ? c.bottom : H; return Math.min(b.bottom, bot) - Math.max(b.top, top) > b.height / 2; };
  const toca = [...raiz.querySelectorAll('button')].filter(visible);
  const nombre = (n) => (n.getAttribute('aria-label') || n.textContent || n.className).trim().slice(0, 24);
  const r = [];
  for (const n of toca) { const b = n.getBoundingClientRect(); if (b.width < 47.5 || b.height < 47.5) r.push(`pequeño ${nombre(n)} ${b.width | 0}x${b.height | 0}`); }
  const rosas = toca.filter((n) => n.matches('.principal'));
  if (rosas.length > 1) r.push('dos botones grandes: ' + rosas.map(nombre).join(' | '));
  // en una tarjeta, como mucho 6 palabras
  for (const c of raiz.querySelectorAll('.p-carta')) { const pal = [...c.querySelectorAll('strong, span')].flatMap((n) => n.textContent.split(/\s+/)).filter((x) => /\p{L}{2,}/u.test(x)); if (pal.length > 6) r.push(`tarjeta con ${pal.length} palabras: ${nombre(c)}`); }
  // una sola moneda: gemas
  if (raiz.querySelector('[data-moneda]:not([data-moneda=gemas])')) r.push('hay otra moneda');
  // bajo la pestaña de la app de Claude (x > 94 %, y 10-21 %) no puede quedar nada que tocar
  if (!hoja) for (const n of toca) { const b = n.getBoundingClientRect(); if (b.top < H * 0.21 && b.bottom > H * 0.1 && b.right > W * 0.94 + 1) r.push('tapado por la pestaña de la app: ' + nombre(n)); }
  const texto = document.querySelector('#ui').innerText;
  const raro = texto.match(/\b(null|undefined|NaN)\b|\[object/); if (raro) r.push('texto roto: ' + raro[0]);
  const viejo = texto.match(/\b(mineral|fichas?|chatarra|ámbar|plaza|ruleta|bazar|misiones|mascotas?)\b/i); if (viejo && !hoja) r.push('nombra algo retirado: ' + viejo[0]);
  for (const n of raiz.querySelectorAll('.p-medio *, .p-barra *, .p-cab *, .p-hallazgo *, .hoja *')) { const b = n.getBoundingClientRect(); if (b.width && (b.right > W + 1 || b.left < -1)) { r.push('se sale de ancho: ' + nombre(n)); break; } }
  for (const n of raiz.querySelectorAll('.p-partes')) { const b = n.getBoundingClientRect(); if (b.width && getComputedStyle(n).visibility !== 'hidden' && (b.left < 1 || b.right > W - 1 || n.scrollWidth > n.clientWidth + 1)) r.push('desglose cortado: ' + n.textContent); }
  // las nueve primeras tarjetas caben sin desplazar (440 y 390) y la rejilla no se mueve
  const cartas = [...raiz.querySelectorAll('.p-carta')], grande = document.documentElement.classList.contains('grande');
  // nada cortado: ni las tarjetas, ni lo de arriba, ni la línea de meta
  for (const n of [...cartas, ...raiz.querySelectorAll('.p-arriba, .p-fila, .p-hallazgo')]) {
    const b = n.getBoundingClientRect(), dentro = [...n.querySelectorAll('strong, small, span, b, button')].every((h) => { const c = h.getBoundingClientRect(); return !c.width || (c.left >= b.left - 1 && c.right <= b.right + 1 && c.bottom <= b.bottom + 1); });
    if (n.scrollHeight > n.clientHeight + 1 || !dentro) { r.push(`cortado: ${nombre(n)} (${n.scrollHeight} en ${n.clientHeight})`); break; }
  }
  // nueve huecos fijos, todos a la vista y sin desplazar
  if (!hoja && !grande && raiz.querySelector('.p-cartas')) {
    const huecos = [...raiz.querySelector('.p-cartas').children], pie = raiz.querySelector('.p-pie').getBoundingClientRect().top, m = raiz.querySelector('.p-medio');
    if (huecos.length !== 9) r.push(`hay ${huecos.length} huecos`);
    const caben = huecos.filter((n) => n.getBoundingClientRect().bottom <= pie + 2).length;
    if (caben < huecos.length) r.push(`solo caben ${caben} huecos sin desplazar`);
    if (m.scrollHeight > m.clientHeight + 1) r.push(`la rejilla se desplaza (${m.scrollHeight} en ${m.clientHeight})`);
  }
  // siempre OTRA VEZ después de un viaje; EXCAVAR solo antes del primero
  const otra = raiz.querySelector('.p-otra');
  if (otra && !otra.textContent.includes(window.__tt.estado.perfil.viajes ? 'OTRA VEZ' : 'EXCAVAR')) r.push('el botón grande dice ' + otra.textContent);
  // cifras enteras y cortas: ni 9500 ni 2.8863
  const larga = texto.match(/\d{5,}(?![\d ]*m\b)|\d[.,]\d{3,}/);   // los metros van con sus cuatro cifras if (larga) r.push('cifra larga: ' + larga[0]);
  if (!hoja && !grande && cartas.length && raiz.querySelector('.p-medio').scrollTop === 0) { const y = Math.round(cartas[0].getBoundingClientRect().top); window.__y ??= y; if (Math.abs(y - window.__y) > 1) r.push(`la rejilla se mueve: ${window.__y} -> ${y}`); }
  // ni inconvenientes ni preguntas al acabar
  if (!hoja && /▼|PONÉRMELO|\bVALE\b/.test(texto)) r.push('pide decidir o enseña una pega');
  // la pieza nueva: una tira de una línea sobre los metros, que no tapa tarjetas
  const tira = raiz.querySelector('.p-linea');
  if (tira && !hoja) {   // la pastilla vive en el renglón de la cuenta: no pisa título, metros ni botones
    const t = tira.getBoundingClientRect();
    for (const s of ['.p-cab h1', '.p-metros', '.p-mas', '.p-barra button', '.p-cartas']) for (const n of raiz.querySelectorAll(s)) {
      const c = n.getBoundingClientRect();
      if (c.width && getComputedStyle(n).visibility !== 'hidden' && t.left < c.right - 2 && t.right > c.left + 2 && t.top < c.bottom - 2 && t.bottom > c.top + 2) r.push(`la tira tapa ${s}`);
    }
  }
  return { r };
}

/** Actos: toques entre viaje y viaje, pantallas que existen y que un doble toque no haga dos cosas. */
async function actos(p) {
  const mal = [], espera = (ms) => p.waitForTimeout(ms);
  const abre = async (a, b) => { await p.evaluate(([x, y]) => { document.querySelector('.velo')?.remove(); window.__tt.abrir(x, y); }, [a, b]); await espera(a === 'resultado' ? 1100 : 420); };   // tras un viaje, las tarjetas se activan al acabar la cuenta
  const donde = () => p.evaluate(() => window.__tt.estado.pantalla);
  const toca = async (sel, veces = 1, ms = 0) => { if (!(await p.locator(sel).count())) return false; const c = await p.locator(sel).first().boundingBox(); if (!c) return false; for (let i = 0; i < veces; i++) { if (i) await espera(ms); await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2); } return true; };
  const perfil = () => p.evaluate(() => { const q = window.__tt.estado.perfil; return { g: q.gemas, n: Object.values(q.cartas).reduce((a, b) => a + b, 0) }; });
  // del final del viaje a volver a excavar: 1 toque; comprando algo, 2 (con cofre o sin él)
  for (const cofre of [null, { id: 'topo-dientes', hueco: 'dientes', nombre: 'Palas', nueva: true, da: 'Giras, muerdes doble' }]) {
    await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 5000; q.cartas = {}; q.piezas['topo-dientes'] ||= { nivel: 1, copias: 1 }; });
    await abre('resultado', informe(cofre)); await toca('.p-otra'); await espera(200);
    if (await donde() !== 'juego') mal.push('un toque en OTRA VEZ no excava');
    await abre('resultado', informe(cofre)); const a = await perfil(); await toca('.p-carta.p-comprable'); await espera(600); await toca('.p-otra'); await espera(200);
    if ((await perfil()).n !== a.n + 1) mal.push('el primer toque no compra');
    if (await donde() !== 'juego') mal.push('comprar y excavar no son dos toques');
  }
  // como mucho tres pantallas (Mejoras, Equipo, Mapa) y ajustes; todas vuelven y todas excavan
  await abre('mejoras', {});
  const salidas = await p.locator('.p-barra button').evaluateAll((l) => l.map((n) => n.getAttribute('aria-label') || n.textContent.trim()));
  if (salidas.some((s) => !['Equipo', 'Mapa', 'Ajustes'].includes(s))) mal.push('puertas de más: ' + salidas);
  for (const s of ['equipo', 'mapa', 'ajustes']) {
    await abre(s); await toca('.p-barra .volver'); await espera(150);
    if (await p.locator('.p-cartas').count() !== 1) mal.push(`de ${s} no se vuelve a Mejoras`);
    await abre(s); await toca('.p-otra'); await espera(150);
    if (await donde() !== 'juego') mal.push(`desde ${s} no se excava con un toque`);
  }
  // dobles toques
  for (const ms of [90, 150, 220]) {
    await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 5000; q.cartas = {}; });
    await abre('mejoras', {}); const a = await perfil(); await toca('.p-carta.p-comprable', 2, ms); await espera(200);
    if ((await perfil()).n > a.n + 1) mal.push(`doble toque ${ms} ms en una tarjeta: compra dos veces`);
    if (await donde() === 'juego') mal.push(`doble toque ${ms} ms en una tarjeta: arranca un viaje`);
    await abre('equipo'); await toca('.p-barra .volver', 2, ms); await espera(200);
    if (await donde() === 'juego') mal.push(`doble toque ${ms} ms en volver: arranca un viaje`);
  }
  // y comprar varias veces a propósito sigue siendo rápido
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 999999; q.cartas = {}; });
  await abre('mejoras', {}); await toca('.p-carta.p-comprable', 3, 500); await espera(100);
  if ((await perfil()).n < 3) mal.push('comprar tres veces con 0,5 s entre toques no compra tres');
  // el cartel de compra va sobre los metros: no pisa ninguna tarjeta ni para los toques
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 5000; q.cartas = {}; });
  await abre('mejoras', {}); await toca('.p-carta.p-comprable'); await espera(150);
  const cartel = await p.evaluate(() => {
    const c = document.querySelector('.p-carta .p-salto'); if (!c) return 'la compra no se ve en la tarjeta';
    return /▸/.test(c.textContent) ? '' : 'la tarjeta no dice antes y después';
  });
  if (cartel) mal.push(cartel);
  // «Comprar todo»: solo con cinco o más al alcance; un toque y desaparece
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 0; q.cartas = {}; });
  await abre('mejoras', {}); if (await p.locator('.p-todo').count()) mal.push('«Comprar todo» sin nada que comprar');
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 99999; q.cartas = {}; q.viajes = Math.max(q.viajes, 8); });
  await abre('mejoras', {});
  await p.locator('.p-todo').first().waitFor({ timeout: 3500 }).catch(() => {});   // en móvil bajo sale tras la meta
  if (!(await toca('.p-todo'))) mal.push('no sale «Comprar todo» con todo al alcance');
  else { await espera(200); if (await p.locator('.p-todo').count() || await p.locator('.p-carta.p-comprable').count()) mal.push('«Comprar todo» deja cosas al alcance'); if (await donde() === 'juego') mal.push('«Comprar todo» arranca un viaje'); }
  // mantener pulsado no compra nunca (ni con nivel), y enseña para qué sirve; irse con el dedo tampoco
  const cdp = await p.context().newCDPSession(p), dedo = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  for (const [ms, fuera] of [[1200, false], [3000, false], [150, true], [900, true]]) {
    await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 5000; q.cartas = { boca: 1, iman: 2, miga: 1 }; q.viajes = Math.max(q.viajes, 8); });
    await abre('mejoras', {}); const a = await perfil(), c = await p.locator('.p-carta.p-comprable').first().boundingBox();
    const x = c.x + c.width / 2, y = c.y + c.height / 2;
    await dedo('touchStart', x, y); await espera(ms);
    if (fuera) await dedo('touchMove', x, c.y + c.height + 30);
    await dedo('touchEnd'); await espera(250);
    if ((await perfil()).n !== a.n) mal.push(`mantener ${ms} ms${fuera ? ' y salir' : ''} compra`);
    if (await donde() === 'juego') mal.push('mantener pulsado arranca un viaje');
  }
  // personaje ganado: fiesta con «¡Pruébalo!» y cerrar
  await p.evaluate(() => { const q = window.__tt.estado.perfil; delete q.ajustes.fiesta_bolo; q.personajes.bolo ||= { nivel: 1, talentos: [] }; q.sinVer = [{ tipo: 'personaje', id: 'bolo' }]; q.personaje = 'mordi'; });
  await abre('mejoras', {});
  if (!(await p.locator('.p-fiesta .p-cierra').count())) mal.push('no sale la fiesta del personaje');
  await toca('.p-cierra'); await espera(450);
  if (!(await p.locator('.p-cartas').count()) || await p.evaluate(() => window.__tt.estado.perfil.personaje) !== 'mordi') mal.push('cerrar la fiesta cambia algo o no vuelve');
  // antes del primer viaje, EXCAVAR
  const v = await p.evaluate(() => { const q = window.__tt.estado.perfil, n = q.viajes; q.viajes = 0; return n; });
  await abre('mejoras', {}); if (!(await p.locator('.p-otra').textContent()).includes('EXCAVAR')) mal.push('antes del primer viaje no dice EXCAVAR');
  await p.evaluate((n) => { window.__tt.estado.perfil.viajes = n; }, v);
  // la tira de la pieza se va sola y los metros siguen ahí
  await abre('resultado', informe({ id: 'topo-dientes', nombre: 'Palas', hueco: 'dientes', nueva: true, da: 'Giras, muerdes doble' }));
  if (!(await p.locator('.p-linea').count())) mal.push('no sale la tira de la pieza');
  await espera(1800); if (await p.locator('.p-linea').count() || !(await p.locator('.p-metros').count())) mal.push('la tira no se va sola o faltan los metros');
  // partida rica, después de «Comprar todo»: ni un texto cortado
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 120000; q.cartas = {}; q.viajes = 60; q.huecos = null; for (const m of ['huerto', 'cristal', 'panal']) q.mundos[m] = { record: 900, corazon: m !== 'panal', viajes: 12 }; });
  await abre('mejoras', {});
  await p.locator('.p-todo').first().waitFor({ timeout: 3500 }).catch(() => {});   // en móvil bajo sale tras la meta
  if (await toca('.p-todo')) await espera(2600);
  await abre('mejoras', {});
  const cortadas = await p.evaluate(() => [...document.querySelectorAll('.p-carta strong, .p-carta .p-cambio, .p-carta .p-precio')].filter((n) => { const c = n.getBoundingClientRect(), t = n.closest('.p-carta').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(n); const x = r.getBoundingClientRect(); return n.scrollWidth > n.clientWidth + 1 || x.left < t.left + 2 || x.right > t.right - 2 || c.bottom > t.bottom + 1; }).map((n) => n.textContent));
  if (cortadas.length) mal.push('textos cortados tras «Comprar todo»: ' + cortadas.join(' | '));
  // despertar un corazón: fiesta a pantalla entera con un solo botón, y después el resultado
  await abre('resultado', { ...informe(null), gano: true, despierta: { mundo: { id: 'huerto', nombre: 'El Huerto' }, siguiente: { id: 'cristal', nombre: 'Grutas de Cristal' } } });
  const fiesta = await p.evaluate(() => ({ t: document.querySelector('#ui').innerText, n: document.querySelectorAll('.p-fiesta button').length }));
  if (!/¡Despertaste El Huerto!/.test(fiesta.t) || !/Nuevo mundo/.test(fiesta.t) || fiesta.n !== 1) mal.push('falta la fiesta del corazón');
  await espera(400); await toca('.p-fiesta .principal'); await espera(200);
  if (!(await p.locator('.p-cartas').count()) || await donde() === 'juego') mal.push('tras la fiesta no viene el resultado');
  // el aviso de vuelta: cuatro líneas, sigue guardado hasta VALE
  await p.evaluate(() => { window.__tt.estado.perfil.avisoVuelta = [['est_nuevo', 'Todo en una pantalla.'], ['gema', 'Gemas y precios se dividen entre 10.'], ['mision_bajar', 'El corazón está más hondo.'], ['est_hecho', 'Tus mejoras siguen contigo.']].map(([icono, texto]) => ({ icono, texto })); });
  await abre('mejoras', {});
  if (await p.locator('.vuelta p').count() !== 4) mal.push('no sale el aviso de vuelta con cuatro líneas');
  await toca('.velo .principal'); await espera(200);
  if (await p.evaluate(() => !!window.__tt.estado.perfil.avisoVuelta?.length) || await p.locator('.velo').count()) mal.push('VALE no cierra el aviso de vuelta');
  return mal;
}

for (const [w, h] of [[440, 868], [390, 844], [375, 667], [360, 780], [320, 568]].filter(([w]) => ANCHO === 'todo' || ANCHO === String(w))) {
  for (const partida of Object.keys(PARTIDAS).filter((k) => PARTIDA === 'todo' || PARTIDA === k)) {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    // TT_FUENTES=carpeta con f.css y 1.ttf, 2.ttf… para medir con la letra de verdad (sin ella, la del sistema)
    const F = process.env.TT_FUENTES;
    await ctx.route(/fonts\.(googleapis|gstatic)/, async (r) => {
      if (!F) return r.abort();
      const u = r.request().url(), css = await readFile(F + '/f.css', 'utf8');
      if (u.includes('googleapis')) return r.fulfill({ contentType: 'text/css', body: css });
      r.fulfill({ contentType: 'font/ttf', headers: { 'access-control-allow-origin': '*' }, body: await readFile(`${F}/${[...css.matchAll(/https:[^)]*/g)].findIndex((m) => m[0] === u) + 1}.ttf`) });
    });
    const p = await ctx.newPage(), quien = `${w} ${partida}`;
    p.on('pageerror', (e) => fallos.push(`${quien}: ${e.message}`));
    await p.goto(`http://localhost:${srv.address().port}/index.html#debug`); await p.waitForFunction(() => window.__tt);
    await p.evaluate(PARTIDAS[partida]);
    await p.evaluate(() => { const a = window.__tt.estado.perfil.ajustes; a.historia = true; for (const id of ['bolo', 'hilda', 'zumbo']) a['fiesta_' + id] = true; });
    const revisa = async (nombre) => {
      const { r } = await p.evaluate(mira);
      for (const x of r) fallos.push(`${quien} ${nombre}: ${x}`);
      if (SAL) await p.screenshot({ path: `${SAL}/${w}-${partida}-${nombre}.png` });
    };
    for (const [nombre, pantalla, extra, despues] of process.env.SOLO_ACTOS ? [] : PANTALLAS) {
      await p.evaluate(([a, b]) => window.__tt.abrir(a, b), [pantalla, extra]);
      await p.waitForTimeout(120);
      if (despues) {
        const b = despues.startsWith('[') || despues.startsWith('button') ? p.locator(despues) : p.locator('.p-medio button', { hasText: despues });
        if (!(await b.count())) continue;
        await p.waitForTimeout(400); await b.first().click(); await p.waitForTimeout(200);
      }
      await revisa(nombre);
    }
    // pausa, mutación y resultado salen de un viaje de verdad
    await p.evaluate(() => { const T = window.__tt; T.semilla(3); T.mandos.viajar(); T.mandos.apunta(7, 8); });
    await p.waitForTimeout(500); await p.locator('[aria-label=Pausa]').click().catch(() => {}); await p.waitForTimeout(150);
    await revisa('pausa');
    await p.waitForTimeout(400); await p.locator('.velo .principal').click().catch(() => {});
    for (let i = 0; i < 90; i++) {
      const f = await p.evaluate((k) => { const T = window.__tt, V = T.V; if (!V) return 'fin'; V.apunta(7.5 + Math.sin(k) * 5.5, V.J.y + 4); V.mueveDedo(); T.avanzar(1); return V.fase; }, i);
      if (f === 'fin') break;
    }
    await p.waitForTimeout(1200); await revisa('resultado');
    for (const x of await actos(p)) fallos.push(`${quien} ${x}`);
    await ctx.close();
  }
}
console.log(fallos.length ? fallos.join('\n') : 'todas las reglas se cumplen');
await nav.close(); srv.close();
process.exitCode = fallos.length ? 1 : 0;
