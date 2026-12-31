// Las reglas de claridad, comprobadas en cada pantalla a 440, 390 y 320 con partida nueva, a medias y llena.
//   node tools/reglas.mjs [440|390|320|todo] [nuevo|medio|lleno|todo] [carpetaCapturas]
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
  nuevo: () => { const q = window.__tt.estado.perfil; q.viajes = 1; q.gemas = 330; q.minerales.ambar = 2; },
  medio: () => {
    const q = window.__tt.estado.perfil; q.viajes = 7; q.gemas = 900; q.fichas = 1; q.chatarra = 60; q.minerales.ambar = 14; q.cofres = { madera: 1 };
    q.piezas['topo-dientes'] = { nivel: 1, copias: 1 }; q.piezas['raiz-coraza'] = { nivel: 1, copias: 2 }; q.aliados.miga = { nivel: 1, formas: {} }; q.equipo = ['miga']; q.arbol.panza = 1;
  },
  lleno: () => {
    const q = window.__tt.estado.perfil; q.viajes = 80; q.gemas = 90000; q.chatarra = 4000; q.fichas = 9;
    for (const m of ['ambar', 'cuarzo', 'prisma', 'cera']) q.minerales[m] = 400;
    q.cofres = { madera: 2, hierro: 1 };
    for (const [i, id] of ['topo-dientes', 'topo-coraza', 'topo-linterna', 'topo-amuleto', 'raiz-dientes', 'raiz-coraza', 'hojalatero-amuleto', 'madriguero-coraza'].entries()) q.piezas[id] = { nivel: 1 + (i % 3), copias: i === 4 ? 2 : 1 };
    q.puesto = { dientes: 'topo-dientes', coraza: 'topo-coraza', linterna: 'topo-linterna' };
    for (const a of ['miga', 'pelusa', 'conchi', 'olfa', 'lumi', 'mazo']) q.aliados[a] = { nivel: 4, formas: {} }; q.equipo = ['miga', 'pelusa'];
    for (const m of ['huerto', 'cristal']) q.mundos[m] = { record: 500, corazon: true, viajes: 9, sinAvance: 0, heridas: 0 };
  },
};
// [nombre, pantalla, extra, botón que se toca después]
const PANTALLAS = [
  ['casa', 'madriguera'], ['mejoras', 'mejoras', {}], ['ramas', 'mejoras', { rama: 'todas' }], ['rama', 'mejoras', { rama: 'Boca' }],
  ['personaje', 'equipo', { pestana: 'personajes' }], ['criaturas', 'equipo', { pestana: 'personajes' }, 'Cambiar de criatura'],
  ['aliados', 'equipo', { pestana: 'aliados' }], ['aliados-todos', 'equipo', { pestana: 'aliados' }, 'Ver todos'],
  ['objetos', 'equipo', { pestana: 'objetos' }], ['conjuntos', 'equipo', { pestana: 'objetos' }, '[aria-label=Conjuntos]'], ['hueco', 'equipo', { pestana: 'objetos' }, 'button.ranura'],
  ['misiones', 'misiones', {}], ['misiones-todas', 'misiones', {}, 'Ver todas'],
  ['plaza', 'plaza', {}], ['ruleta', 'ruleta'], ['premios', 'ruleta', undefined, 'Premios y'], ['bazar', 'bazar'], ['sastreria', 'sastreria'], ['fragua', 'fragua'],
  ['mascotas', 'mascotas'], ['museo', 'museo'], ['planetas', 'mapa'], ['preparar', 'previo'], ['ajustes', 'ajustes'], ['sonido', 'ajustes', undefined, 'Sonido'], ['mando', 'ajustes', undefined, 'Mando y lectura'], ['vuelta', 'diario'], ['cofre', 'cofre'],
];

function mira() {
  const hoja = document.querySelector('.velo'), raiz = hoja || document.querySelector('#ui'), W = innerWidth, H = innerHeight;
  const caja = document.querySelector(hoja ? '.hoja' : '.cuerpo')?.getBoundingClientRect();
  const visible = (n) => { const b = n.getBoundingClientRect(); if (!b.width || !b.height || getComputedStyle(n).visibility === 'hidden') return false; const c = n.closest('.cuerpo, .hojacuerpo')?.getBoundingClientRect(); const top = c ? c.top : 0, bot = c ? c.bottom : H; return Math.min(b.bottom, bot) - Math.max(b.top, top) > b.height / 2; };
  const toca = [...raiz.querySelectorAll('button, canvas, div')].filter((n) => (n.tagName === 'BUTTON' || n.onclick) && !n.classList.contains('velo') && !n.closest('.nav, header, .subpestanas, .esquina') && !n.matches('.volver, .cuadrado, .ficha-l') && visible(n));
  const nombre = (n) => (n.getAttribute('aria-label') || n.textContent || n.className).trim().slice(0, 24);
  const r = [];
  if (toca.length > 5) r.push(`${toca.length} cosas que tocar: ${toca.map(nombre).join(' | ')}`);
  for (const n of toca) { const b = n.getBoundingClientRect(); if (b.width < 47.5 || b.height < 47.5) r.push(`pequeño ${nombre(n)} ${b.width | 0}x${b.height | 0}`); }
  const rosas = [...document.querySelectorAll('button.principal')].filter((n) => visible(n) && (!hoja || hoja.contains(n)) && !n.classList.contains('apagado'));
  if (rosas.length > 1) r.push('dos botones grandes: ' + rosas.map(nombre).join(' | '));
  // bajo la pestaña de la app de Claude (esquina de arriba a la derecha) no puede quedar nada
  for (const n of document.querySelectorAll('#ui header .chip, #ui header button, .subpestanas button, .quieta.meta, .esquina')) { const b = n.getBoundingClientRect(); if (b.width && b.top < 96 && b.right > W * 0.94 + 1) r.push('tapado por la pestaña de la app: ' + nombre(n)); }
  if (document.querySelectorAll('header .chip').length > 2) r.push('más de 2 monedas');
  if (document.querySelectorAll('.nav .punto').length > 1) r.push('más de un aviso');
  if (document.querySelectorAll('.manita').length > 1) r.push('dos manos');
  const texto = document.querySelector('#ui').innerText;
  const raro = texto.match(/\b(null|undefined|NaN)\b|\[object/); if (raro) r.push('texto roto: ' + raro[0]);
  if (/\bminerale?s?\b/i.test(texto)) r.push('dice «mineral» a secas: ' + texto.split('\n').find((l) => /mineral/i.test(l)));
  for (const n of raiz.querySelectorAll('.cuerpo *, .hoja *')) { const b = n.getBoundingClientRect(); if (b.width && (b.right > W + 1 || b.left < -1)) { r.push('se sale de ancho: ' + nombre(n)); break; } }
  return { r, caja: !!caja };
}

/** Reglas de actos: un botón hace lo que dice (1), lo vacío o cerrado contesta (2), un solo anuncio por aliado (4) y un doble toque no hace dos cosas. */
async function actos(p, partida) {
  const mal = [], espera = (ms) => p.waitForTimeout(ms);
  const abre = async (a, b) => { await p.evaluate(([x, y]) => { document.querySelector('.velo')?.remove(); window.__tt.abrir(x, y); }, [a, b]); await espera(420); };
  const donde = () => p.evaluate(() => window.__tt.estado.pantalla);
  const toca = async (sel, veces = 1, ms = 0) => { if (!(await p.locator(sel).count())) return false; const c = await p.locator(sel).first().boundingBox(); if (!c) return false; for (let i = 0; i < veces; i++) { if (i) await espera(ms); await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2); } return true; };
  // 1
  for (const s of ['mejoras', 'equipo', 'misiones', 'plaza', 'mapa', 'ajustes']) {
    await abre(s); await toca('[data-nav=viajar]'); await espera(150);
    if (await donde() !== 'juego') mal.push(`regla 1: VIAJAR desde ${s} no arranca el viaje`);
    await abre(s); if (!(await toca('header [aria-label=Madriguera]'))) { mal.push(`regla 1: falta la casa en ${s}`); continue; }
    await espera(150); if (await donde() !== 'madriguera') mal.push(`regla 1: la casa de ${s} no lleva a casa`);
  }
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.fichas = 3; q.viajes = Math.max(q.viajes, 7); });
  await abre('plaza');
  if (await p.locator('footer .principal', { hasText: 'GIRAR' }).count()) {
    const f = await p.evaluate(() => window.__tt.estado.perfil.fichas);
    await toca('footer .principal'); await espera(300);
    if (await p.evaluate(() => window.__tt.estado.perfil.fichas) >= f) mal.push('regla 1: GIRAR de la Plaza no gira');
  } else if (partida !== 'nuevo') mal.push('regla 1: la Plaza con fichas no ofrece GIRAR');
  await espera(2500);
  // 4: aliado nuevo -> un anuncio, VER abre justo ese
  const informe = (nuevos) => ({ gemas: 10, mineral: 0, prof: 50, record: false, antes: 0, gano: false, estrellas: [], nuevos, abiertos: [] });
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.aliados.pelusa = { nivel: 1, formas: {} }; q.aliados.miga ||= { nivel: 1, formas: {} }; q.cofres = {}; q.ajustes.presentar = []; delete q.ajustes.vistas?.aliados; });
  await abre('resultado', informe([{ tipo: 'aliado', id: 'pelusa' }]));
  if (await p.locator('.velo', { hasText: 'Nuevo aliado' }).count() !== 1) mal.push('regla 4: no se anuncia el aliado al llegar');
  if (await p.locator('footer .principal', { hasText: /VER (A |ALIADOS)/ }).count()) mal.push('regla 4: dos anuncios del mismo aliado');
  await toca('.velo .principal'); await espera(200);
  if (!(await p.locator('.cuerpo h2', { hasText: 'Pelusa' }).count())) mal.push('regla 1: VER no abre el aliado anunciado');
  await abre('resultado', informe([]));
  if (await p.locator('.velo', { hasText: 'Nuevo aliado' }).count() || await p.locator('footer .principal', { hasText: /VER (A |ALIADOS)/ }).count()) mal.push('regla 4: el aliado se anuncia otra vez');
  // 2: cada cosa vacía o cerrada contesta
  await p.evaluate(PARTIDAS[partida]);
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.cofres = {}; q.fichas = 0; });
  for (const [s, extra, antes] of [['equipo', { pestana: 'objetos' }], ['equipo', { pestana: 'personajes' }], ['equipo', { pestana: 'personajes' }, 'Cambiar de criatura'], ['equipo', { pestana: 'aliados' }], ['plaza'], ['mapa'], ['museo'], ['mascotas'], ['madriguera']]) {
    await abre(s, extra);
    if (antes) { const b = p.locator('.cuerpo button', { hasText: antes }); if (!(await b.count())) continue; await b.first().click(); await espera(420); }
    const sel = '.cuerpo [data-porque], .nav button.cerrada, .subpestanas button.cerrada, .cuerpo .ficha-l:has-text("Sin conseguir")';
    for (let i = 0, n = await p.locator(sel).count(); i < Math.min(n, 4); i++) {
      const c = p.locator(sel).nth(i), quien = (await c.getAttribute('aria-label')) || (await c.textContent()) || 'dibujo';
      await c.scrollIntoViewIfNeeded(); await c.click(); await espera(150);
      if (await p.locator('.velo .principal').count() !== 1) mal.push(`regla 2: «${quien.trim().slice(0, 30)}» de ${s} no contesta con un botón`);
      await p.evaluate(() => document.querySelector('.velo')?.remove()); await espera(400);
    }
    if (await p.locator('.cuerpo div.ranura').count()) mal.push('regla 2: hueco vacío que no se puede tocar');
  }
  // dobles toques: ningún botón grande hace dos cosas
  for (const ms of [90, 150, 220]) {
    await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 320; q.arbol = {}; q.viajes = 9; });
    await abre('mejoras', {}); await toca('footer .principal', 2, ms); await espera(200);
    const m = await p.evaluate(() => [Object.values(window.__tt.estado.perfil.arbol).reduce((a, b) => a + b, 0), window.__tt.estado.pantalla]);
    if (m[0] > 1 || m[1] === 'juego') mal.push(`doble toque ${ms} ms en MEJORAR: ${m}`);
    await espera(700); await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 99999; for (const k of ['ambar', 'cuarzo', 'cera']) q.minerales[k] = 999; q.cofres = {}; });
    for (const s of ['bazar', 'fragua']) {
      await abre(s); const antes = await p.evaluate(() => window.__tt.estado.perfil.gemas);
      if (!(await p.locator('footer .principal:not(.apagado)').count())) continue;
      await toca('footer .principal', 1); const uno = await p.evaluate(() => window.__tt.estado.perfil.gemas);
      await espera(ms); await toca('footer .principal', 1); const dos = await p.evaluate(() => window.__tt.estado.perfil.gemas);
      if (dos < uno && uno < antes) mal.push(`doble toque ${ms} ms en ${s}: compra dos veces`);
      if (await donde() === 'juego') mal.push(`doble toque ${ms} ms en ${s}: arranca un viaje`);
      await espera(800);
    }
    await p.evaluate(() => { window.__tt.estado.perfil.fichas = 3; });
    await abre('ruleta'); const f = await p.evaluate(() => window.__tt.estado.perfil.fichas);
    await toca('footer .principal', 2, ms); await espera(2600);
    if (f - await p.evaluate(() => window.__tt.estado.perfil.fichas) > 1) mal.push(`doble toque ${ms} ms en GIRAR: gasta dos fichas`);
    await abre('madriguera'); await toca('[data-nav=viajar]', 2, ms); await espera(200);
    if (await donde() !== 'juego') mal.push(`doble toque ${ms} ms en VIAJAR: no queda en el viaje`);
  }
  // y repetir a propósito sigue siendo rápido
  await p.evaluate(() => { const q = window.__tt.estado.perfil; q.gemas = 999999; q.arbol = {}; });
  await abre('mejoras', {}); await toca('footer .principal', 3, 700); await espera(100);
  if (await p.evaluate(() => Object.values(window.__tt.estado.perfil.arbol).reduce((a, b) => a + b, 0)) < 3) mal.push('comprar tres veces con 0,7 s entre toques no compra tres');
  return mal;
}

for (const [w, h] of [[440, 868], [390, 844], [320, 568]].filter(([w]) => ANCHO === 'todo' || ANCHO === String(w))) {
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
    await p.evaluate(() => { window.__tt.estado.perfil.ajustes.historia = true; });
    const revisa = async (nombre) => {
      const { r } = await p.evaluate(mira);
      for (const x of r) fallos.push(`${quien} ${nombre}: ${x}`);
      if (SAL) await p.screenshot({ path: `${SAL}/${w}-${partida}-${nombre}.png` });
    };
    for (const [nombre, pantalla, extra, despues] of process.env.SOLO_ACTOS ? [] : PANTALLAS) {
      await p.evaluate(([a, b]) => window.__tt.abrir(a, b), [pantalla, extra]);
      await p.waitForTimeout(120);
      if (despues) {
        const b = despues.startsWith('[') || despues.startsWith('button') ? p.locator(despues) : p.locator('.cuerpo button', { hasText: despues });
        if (!(await b.count())) continue;
        await p.waitForTimeout(400); await b.first().click(); await p.waitForTimeout(200);
      }
      await revisa(nombre);
    }
    // pausa, mutación y resultado salen de un viaje de verdad
    await p.evaluate(() => { const T = window.__tt; T.semilla(3); T.mandos.viajar(); T.mandos.apunta(7, 8); });
    await p.waitForTimeout(500); await p.locator('[aria-label=Pausa]').click().catch(() => {}); await p.waitForTimeout(150);
    await revisa('pausa');
    const sobra = await p.evaluate(() => [...document.querySelectorAll('.nav')].map((n) => n.closest('section')?.className + ' en ' + window.__tt.estado.pantalla));
    if (sobra.length) fallos.push(`${quien} barra durante el viaje: ${sobra}`);
    await p.waitForTimeout(400); await p.locator('.velo .principal').click().catch(() => {});
    let visto = false;
    for (let i = 0; i < 90; i++) {
      const f = await p.evaluate((k) => { const T = window.__tt, V = T.V; if (!V) return 'fin'; if (V.fase === 'mutacion') return 'mutacion'; V.apunta(7.5 + Math.sin(k) * 5.5, V.J.y + 4); V.mueveDedo(); T.avanzar(1); return V.fase; }, i);
      if (f === 'mutacion') { await p.waitForTimeout(500); if (!visto) { visto = true; await revisa('mutacion'); } await p.evaluate(() => window.__tt.mandos.elige(0)); }
      if (f === 'fin') break;
    }
    await p.waitForTimeout(1200); await revisa('resultado');
    for (const x of await actos(p, partida)) fallos.push(`${quien} ${x}`);
    await ctx.close();
  }
}
console.log(fallos.length ? fallos.join('\n') : 'todas las reglas se cumplen');
await nav.close(); srv.close();
process.exitCode = fallos.length ? 1 : 0;
