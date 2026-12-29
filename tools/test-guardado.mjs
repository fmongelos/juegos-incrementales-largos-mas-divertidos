// Pruebas de guardado en navegador: reloj simulado y window.claude simulado.
// Uso: node tools/test-guardado.mjs [filtro]   (ROOT=carpeta para probar otra copia)
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = createRequire(join(process.execPath, '../../lib/node_modules/x.js'))('playwright'); }
const ROOT = process.env.ROOT || join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'content-type': MIME[extname(path)] || 'text/plain' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, r));
const URL_ = `http://localhost:${server.address().port}/?debug=1`;
const browser = await pw.chromium.launch();

// ---------- dobles ----------
const hiddenMock = () => {
  let h = false;
  // Una pestaña ya oculta no recibe otro visibilitychange al cerrarse: se filtran los reales.
  document.addEventListener('visibilitychange', e => { if (e.isTrusted) e.stopImmediatePropagation(); }, true);
  Object.defineProperty(document, 'hidden', { get: () => h });
  window.__hide = v => { h = v; document.dispatchEvent(new Event('visibilitychange')); };
};
const claudeMock = cfg => {
  const M = window.__m = { sets: 0, doc: cfg.doc ?? null, mode: cfg.mode };
  const ref = {
    get: () => Promise.resolve({ exists: !!M.doc, data: () => M.doc }),
    set: d => { if (M.mode === 'setreject') return Promise.reject(new Error('x')); M.sets++; M.doc = d; return Promise.resolve(); }
  };
  window.claude = {
    use: async n => (n === 'db' ? { doc: () => ref } : { id: async () => 'u1' }),
    hot: cfg.hot ? { ready: cb => cb(cfg.hot), snapshot: () => {}, data: {} } : undefined
  };
};
async function ctx() {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await c.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await c.clock.install();
  await c.addInitScript(hiddenMock);
  return c;
}
const errors = [];
async function open(c, { claude, seed, pre } = {}) {
  const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  if (claude) await p.addInitScript(claudeMock, claude);
  // La siembra solo ocurre una vez por pestaña: las recargas ven lo que dejó el juego.
  if (seed) await p.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const k in s) localStorage.setItem(k, s[k]); } }, seed);
  if (pre) await p.addInitScript(pre);
  await p.goto(URL_);
  await p.waitForFunction(() => window.__sed, null, { timeout: 8000 });
  await p.clock.runFor(1000);
  return p;
}
const reload = async p => { await p.reload(); await p.waitForFunction(() => window.__sed); await p.clock.runFor(1000); };
const plant = p => p.evaluate(() => { __sed.state.res.plankton = 1e4; __sed.act({ type: 'plant', sp: 'esponja', r: 0, c: 0 }); __sed.act({ type: 'plant', sp: 'esponja', r: 1, c: 1 }); __sed.state.res.plankton = 0; });
const hide = (p, v) => p.evaluate(x => __hide(x), v);
const T = p => p.evaluate(() => __sed.state.t);
const now = p => p.evaluate(() => Date.now());
const near = (x, want, msg) => assert.ok(Math.abs(x - want) < 40, `${msg}: ${Math.round(x)} s, se esperaban ~${want}`);
const title = p => p.evaluate(() => (document.querySelector('#dlg').open ? document.querySelector('#dlgtitle').textContent : null));
const settle = p => p.clock.runFor(1500);
// El salto de reloj muestra «Mientras no estabas»: se cierra, como haría quien juega.
const dismiss = async p => { if (await title(p) === 'Mientras no estabas') await p.click('#dlg [data-do="closedlg"]'); };
const minute = async p => { await p.clock.fastForward(61000); await p.clock.runFor(11000); await dismiss(p); };
const rec = p => p.evaluate(() => { const r = JSON.parse(localStorage.getItem('sedimento.save')); return { ...r, s: JSON.parse(r.text) }; });
const cells = s => s.grid.cells.flat().filter(Boolean).length;

// partidas de muestra, creadas con el propio juego
async function samples() {
  const c = await ctx(), p = await open(c);
  await plant(p);
  const out = await p.evaluate(() => {
    const low = JSON.stringify(__sed.state), s = JSON.parse(low);
    s.stats.sedTotal = 5; s.sed = 5; s.t = 20000; s.res.fossils = 999;
    return { low, adv: JSON.stringify(s) };
  });
  await c.close();
  return out;
}
const local = (text, savedAt, progress = 0) => ({ 'sedimento.save': JSON.stringify({ text, savedAt, progress }) });

const tests = {
  async 'oculta 1 h y cerrada: se abona una sola vez'() {
    const c = await ctx(), p = await open(c); await plant(p);
    await hide(p, true); await p.clock.fastForward(3600e3); await reload(p);
    near(await T(p), 3600, 'al volver');
    await reload(p); near(await T(p), 3600, 'segunda recarga (sin doble abono)');
  },
  async 'oculta 1 h y matada tras guardar: se abona una sola vez'() {
    const c = await ctx(), p = await open(c); await plant(p);
    await hide(p, true); await p.clock.fastForward(3600e3); await p.clock.runFor(11000);
    await p.evaluate(() => { Storage.prototype.setItem = () => {}; });
    await reload(p); near(await T(p), 3600, 'tras matar');
  },
  async 'oculta 1 h, vuelve y se cierra: sin doble abono'() {
    const c = await ctx(), p = await open(c); await plant(p);
    await hide(p, true); await p.clock.fastForward(3600e3); await hide(p, false); await settle(p);
    await reload(p); near(await T(p), 3600, 'total');
  },
  async 'nube en dispositivo nuevo: abona el tiempo una vez'({ adv }) {
    const c = await ctx(), t0 = Date.now();
    const p = await open(c, { claude: { doc: { text: adv, savedAt: t0 - 8 * 3600e3, progress: 5e8 } } }); await settle(p);
    near(await T(p), 20000 + 8 * 3600, 'recuperada');
    await reload(p); near(await T(p), 20000 + 8 * 3600, 'al recargar');
  },
  async 'relevo en caliente: abona el tiempo una vez'({ adv, low }) {
    const c = await ctx(), t0 = Date.now();
    const p = await open(c, { claude: { hot: { save: adv, savedAt: t0 - 3600e3 } }, seed: local(low, t0 - 7200e3) });
    near(await T(p), 23600, 'relevo');
  },
  async 'relevo viejo no gana a lo guardado'({ adv, low }) {
    const c = await ctx(), t0 = Date.now();
    const p = await open(c, { claude: { hot: { save: low, savedAt: t0 - 3600e3 } }, seed: local(adv, t0, 5e8) });
    assert.equal(await p.evaluate(() => __sed.state.stats.sedTotal), 5);
  },
  async 'nube cambiada por otro dispositivo: pregunta antes de sustituir'({ adv, low }) {
    const c = await ctx(), t0 = Date.now();
    const p = await open(c, { claude: {}, seed: local(low, t0) }); await minute(p);
    assert.ok(await p.evaluate(() => __m.sets) >= 1, 'primera subida');
    await p.evaluate(a => { __m.doc = { text: a, savedAt: Date.now() - 3600e3, progress: 5e8, dev: 'otro' }; }, adv);
    await minute(p); await minute(p);
    assert.equal(await p.evaluate(() => JSON.parse(__m.doc.text).stats.sedTotal), 5, 'la nube no se toca');
    assert.equal(await title(p), 'Hay dos partidas distintas');
    await p.click('#dlg [data-which="cloud"]'); await settle(p); await dismiss(p);
    assert.equal(await p.evaluate(() => __sed.state.stats.sedTotal), 5);
    assert.ok(await T(p) > 20000 + 3600 && await T(p) < 20000 + 4000, 'abona desde que se guardó: ' + await T(p));
  },
  async 'conflicto: ni el diálogo de ausencia ni Escape lo quitan'({ adv, low }) {
    const c = await ctx(), t0 = Date.now();
    const p = await open(c, { claude: { doc: { text: adv, savedAt: t0 - 1e6, progress: 5e8, dev: 'otro' } }, seed: local(low, t0) }); await settle(p);
    assert.equal(await title(p), 'Hay dos partidas distintas');
    await hide(p, true); await p.clock.fastForward(120e3); await hide(p, false); await settle(p);
    await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await settle(p);
    assert.equal(await title(p), 'Hay dos partidas distintas');
    await p.click('#dlg [data-which="local"]'); await settle(p);
    assert.equal(await title(p), 'Mientras no estabas', 'el aviso espera su turno');
    await p.click('#dlg [data-do="closedlg"]'); await minute(p);
    assert.equal(await p.evaluate(() => JSON.parse(__m.doc.text).stats.sedTotal), 0, 'elegida la local, se sube');
  },
  async 'dos pestañas (Web Locks)'() { await twoTabs(); },
  async 'dos pestañas (latido, sin Web Locks)'() { await twoTabs(() => Object.defineProperty(navigator, 'locks', { value: undefined })); },
  async 'partida ilegible: se conserva y se puede copiar'() {
    const c = await ctx(), raw = JSON.stringify({ text: '{"v":3,"dato":"A"}', savedAt: 1 }), raw2 = JSON.stringify({ text: '{"v":3,"dato":"B"}', savedAt: 2 });
    const p = await open(c, { seed: { 'sedimento.save': raw, 'sedimento.bak': raw2 } });
    assert.equal(await title(p), 'Hay una partida que no se puede leer');
    await reload(p); await p.clock.runFor(70000); await reload(p);
    const kept = await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('sedimento.ilegible')).map(k => localStorage[k]));
    assert.deepEqual(kept.sort(), [raw, raw2].sort());
    await p.click('#tabs [data-tab="settings"]'); await p.click('[data-do="showBad"]');
    assert.equal(await p.inputValue('#bad0'), raw);
  },
  async 'fallo al guardar: se avisa y se aconseja exportar'() {
    const c = await ctx(), p = await open(c, { claude: { mode: 'setreject' } });
    await minute(p);
    await p.click('#tabs [data-tab="settings"]'); await settle(p);
    assert.match(await p.textContent('#cloudnote'), /nube.*[Ee]xporta/);
    await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('lleno'); }; });
    await p.clock.runFor(11000);
    assert.match(await p.textContent('#cloudnote'), /No se puede guardar.*[Ee]xporta/);
  },
  async 'guardados antiguos siguen cargando'({ adv }) {
    const c = await ctx(), p = await open(c, { seed: local(adv, Date.now(), 5e8) });
    assert.equal(await p.evaluate(() => __sed.state.stats.sedTotal), 5);
    assert.equal(await title(p), null);
    const r = await rec(p); assert.equal(r.s.v, 2); assert.ok(r.text && r.savedAt && r.progress);
  },
  async 'sin localStorage arranca'() {
    const c = await ctx(), p = await open(c, { pre: () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('denegado'); } }) });
    assert.ok(await p.evaluate(() => !!__sed.state));
  }
};
async function twoTabs(pre) {
  const c = await ctx();
  const a = await open(c, { pre }); await plant(a);
  const b = await open(c, { pre }); await settle(b);
  const playing = p => p.evaluate(() => !!__sed.state);
  assert.equal(await playing(b), false, 'B no juega');
  assert.ok(await b.isVisible('text=Jugar aquí'));
  await a.evaluate(() => { __sed.state.res.plankton = 1e4; __sed.act({ type: 'plant', sp: 'esponja', r: 1, c: 0 }); });
  await b.click('text=Jugar aquí'); await b.clock.runFor(2500); await settle(b);
  assert.equal(await playing(b), true, 'B juega');
  assert.equal(await playing(a), false, 'A suelta');
  assert.ok(await a.isVisible('text=Jugar aquí'));
  assert.equal(cells(await b.evaluate(() => __sed.state)), 3, 'B recibe lo último de A');
  await b.evaluate(() => { __sed.state.res.plankton = 1e4; __sed.act({ type: 'plant', sp: 'esponja', r: 0, c: 1 }); });
  await b.clock.runFor(11000); await a.close();
  assert.equal(cells((await rec(b)).s), 4);
  await b.close();
  const d = await open(c, { pre }); await settle(d);
  assert.equal(await playing(d), true, 'una pestaña nueva juega sin preguntar');
  assert.equal(cells(await d.evaluate(() => __sed.state)), 4);
}

const filter = process.argv[2] || '';
const data = await samples();
let pass = 0, fail = 0;
await Promise.all(Object.entries(tests).filter(([n]) => n.includes(filter)).map(async ([name, fn]) => {
  let timer;
  try {
    await Promise.race([fn(data), new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('tiempo agotado')), 40000); })]);
    pass++; console.log('ok   ' + name);
  } catch (e) { fail++; console.log('FALLA ' + name + ' — ' + e.message.split('\n')[0]); }
  clearTimeout(timer);
}));
if (errors.length) { fail++; console.log('errores de página:', [...new Set(errors)].join(' | ')); }
console.log(`${pass} pasan, ${fail} fallan`);
await browser.close();
server.close();
process.exit(fail ? 1 : 0);
