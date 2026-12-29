// Interfaz de Sedimento. El motor calcula; aquí solo se pinta y se envían acciones.
import { newGame, tick, act, offline, view } from './engine.js';
import { serialize, deserialize } from './save.js';
import { speciesArt, stageFor, familyKey, FAMILIES, ICONS, islandArt } from './art.js';

const $ = id => document.getElementById(id);
const el = {};
for (const id of ['app', 'scene', 'sky', 'resources', 'tide', 'tidearc', 'tidename', 'tideleft', 'tidefav', 'islands', 'wave', 'goal', 'goaltext', 'goalbar', 'water', 'particles', 'current', 'reefwrap', 'reef', 'links', 'ground', 'strata', 'gauge', 'gfill', 'gmark', 'gnow', 'coach', 'toasts', 'floaters', 'panel', 'paneltitle', 'panelclose', 'panelbody', 'panelfoot', 'dock', 'primary', 'undo', 'tabs', 'dlg', 'dlgbody']) el[id] = $(id);

const KEY = 'sedimento.save', BAK = 'sedimento.bak', PREFS = 'sedimento.ui';
const desktop = matchMedia('(min-width: 900px)');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');

let state = null;
let V = null;                      // última vista pintada
let prefs = { coach: {}, marks: true, tabs: {} };
const ui = { panel: null, cell: [0, 0], pickSp: null, moveFrom: null, focus: [0, 0], override: {}, dlg: null, resetArm: false, note: '' };

/* ---------- utilidades ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
};
const savePrefs = () => store.set(PREFS, JSON.stringify(prefs));
const calm = () => motionQuery.matches || !!state?.settings?.reducedMotion;

const SUFFIX = ['', ' mil', ' M', ' mil M', ' B', ' mil B', ' T', ' mil T', ' Cu', ' mil Cu', ' Qi', ' mil Qi'];
const dec = (x, d) => x.toFixed(d).replace('.', ',');
function fmt(n, small = false) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n, small);
  if (n < 1000) return small && n < 100 && n % 1 ? dec(n, n < 10 ? 1 : 0) : String(Math.floor(n + 1e-9));
  const mode = state?.settings?.notation || 'corta';
  let e = Math.floor(Math.log10(n));
  if (mode === 'cientifica' || e >= SUFFIX.length * 3) return dec(n / 10 ** e, 2) + 'e' + e;
  if (mode === 'ingenieria') { const t = e - e % 3; return dec(n / 10 ** t, 2) + 'e' + t; }
  const g = Math.floor(e / 3), v = n / 10 ** (g * 3);
  return dec(Math.floor(v * (v < 10 ? 100 : v < 100 ? 10 : 1)) / (v < 10 ? 100 : v < 100 ? 10 : 1), v < 10 ? 2 : v < 100 ? 1 : 0) + SUFFIX[g];
}
const mult = x => '×' + (x < 1000 ? dec(x, x < 10 ? 2 : x < 100 ? 1 : 0) : fmt(x));
// El motor escribe "4.0 K" o "1.2e+10": se pasa a la notación de la interfaz.
const localNum = text => String(text).replace(/(\d+(?:\.\d+)?(?:e\+\d+)?)( K| M)(?![a-zá-ú])|(\d+\.\d+e\+\d+)/g, (m, n, s, sci) => fmt(Number(sci || n) * (s === ' K' ? 1e3 : s === ' M' ? 1e6 : 1)));
const pct = x => Math.round(x * 100) + ' %';
function dur(s) {
  s = Math.max(1, Math.ceil(s));
  if (s < 60) return s + ' s';
  if (s < 3600) return Math.floor(s / 60) + ' min' + (s < 600 && s % 60 ? ' ' + (s % 60) + ' s' : '');
  if (s < 86400) return Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min';
  if (s < 86400 * 30) return Math.floor(s / 86400) + ' d ' + Math.floor(s % 86400 / 3600) + ' h';
  return 'más de un mes';
}
// Tiempo estimado hasta poder pagar, con la producción media de un ciclo de marea.
function eta(cost) {
  const c = typeof cost === 'number' ? { plankton: cost } : cost;
  let t = 0;
  for (const k of ['plankton', 'calcium']) {
    const miss = (c[k] || 0) - V.res[k];
    if (miss > 0) t = Math.max(t, V.avgRate[k] > 0 ? miss / V.avgRate[k] : Infinity);
  }
  return t;
}
const etaText = cost => { const t = eta(cost); return t <= 0 ? '' : isFinite(t) ? 'en ' + dur(t) : 'toca el agua para juntarlo'; };
function costText(cost) {
  const c = typeof cost === 'number' ? { plankton: cost } : cost;
  return [c.plankton ? fmt(Math.ceil(c.plankton)) + ' plancton' : '', c.calcium ? fmt(Math.ceil(c.calcium)) + ' calcio' : ''].filter(Boolean).join(' y ') || 'gratis';
}
const spec = id => V.species.find(s => s.id === id);
const famOf = f => FAMILIES[familyKey(f)];
const famTag = f => `<span class="fam" style="--c:${famOf(f).color}"><i></i>${famOf(f).name}</span>`;
const phaseText = p => p === 'alta' ? 'pleamar' : p === 'baja' ? 'bajamar' : 'sin fase';
const colony = (r, c) => V.grid.cells[r]?.[c] || null;
const allCells = () => { const out = []; V.grid.cells.forEach((row, r) => row.forEach((q, c) => out.push({ r, c, q }))); return out; };

// Actualiza el DOM sin reconstruirlo, para conservar foco y animaciones.
function morph(target, html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  patch(target, t.content);
}
function patch(a, b) {
  const want = [...b.childNodes];
  for (let i = 0; i < want.length; i++) {
    const n = want[i];
    let cur = a.childNodes[i];
    const key = n.nodeType === 1 ? n.getAttribute('data-key') : null;
    if (key && cur?.getAttribute?.('data-key') !== key) {
      const found = [...a.childNodes].slice(i).find(x => x.getAttribute?.('data-key') === key);
      if (found) { a.insertBefore(found, cur || null); cur = found; }
      else { a.insertBefore(n, cur || null); continue; }
    }
    if (!cur) { a.appendChild(n); continue; }
    if (cur.nodeType !== n.nodeType || cur.nodeName !== n.nodeName || (cur.getAttribute?.('data-key') || null) !== key) { a.replaceChild(n, cur); continue; }
    if (cur.nodeType !== 1) { if (cur.nodeValue !== n.nodeValue) cur.nodeValue = n.nodeValue; continue; }
    for (const at of [...cur.attributes]) if (!n.hasAttribute(at.name) && at.name !== 'open') cur.removeAttribute(at.name);
    for (const at of [...n.attributes]) if (cur.getAttribute(at.name) !== at.value) cur.setAttribute(at.name, at.value);
    if (cur.tagName === 'TEXTAREA') continue;
    const fixed = n.getAttribute('data-static');
    if (fixed !== null) { if (cur._static !== fixed) { cur.innerHTML = n.innerHTML; cur._static = fixed; } continue; }
    patch(cur, n);
    if (cur.tagName === 'SELECT' && cur.dataset.value !== undefined && document.activeElement !== cur) cur.value = cur.dataset.value;
  }
  while (a.childNodes.length > want.length) a.lastChild.remove();
}

/* ---------- sonido (apagado por defecto) ---------- */
let audio = null;
const NOTES = { gather: [620, .05], plant: [330, .14], level: [440, .1], good: [660, .28], sink: [150, .9], tide: [262, .4], no: [180, .08] };
function sound(name) {
  if (!state?.settings?.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const [f, d] = NOTES[name], t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (name === 'sink' ? .5 : 1.5), t + d);
    g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch { /* sin audio */ }
}

/* ---------- avisos ---------- */
function toast(html, great = false) {
  const d = document.createElement('div');
  d.className = 'toast' + (great ? ' great' : '');
  d.innerHTML = html;
  el.toasts.append(d);
  while (el.toasts.children.length > 2) el.toasts.firstChild.remove();
  setTimeout(() => d.remove(), great ? 4500 : 2500);
}
function floater(x, y, text, cls = '') {
  if (el.floaters.childElementCount > 24) return;
  const base = el.scene.getBoundingClientRect();
  const s = document.createElement('span');
  s.textContent = text; s.className = cls;
  s.style.left = (x - base.left) + 'px'; s.style.top = (y - base.top - 14) + 'px';
  el.floaters.append(s);
  setTimeout(() => s.remove(), 1200);
}
let lastLog = null;
function announce() {
  const log = V.log || [];
  if (lastLog) {
    const fresh = log.filter(l => !lastLog.has(l.t + l.text)).slice(-3);
    for (const l of fresh) {
      if (l.text.startsWith('Hito:')) { toast(`${ICONS.milestones}<div><b>${esc(l.text.replace(/^Hito: /, '').replace(/ \(.*$/, ''))}</b>Hito logrado: +1 % de producción</div>`, true); sound('good'); }
      else if (l.text.startsWith('Nueva especie:')) {
        const sp = V.species.find(s => l.text.includes('Nueva especie: ' + s.name + '.'));
        toast(`${sp ? speciesArt(sp.id, 2) : ''}<div><b>${sp ? 'Nueva especie: ' + esc(sp.name) : esc(l.text)}</b>${sp ? esc(sp.rule) : ''}</div>`, true); sound('good');
      } else toast(esc(l.text));
    }
  }
  lastLog = new Set(log.map(l => l.t + l.text));
}

/* ---------- pintado ---------- */
let lastTide = null, shape = '', previewCache = {};

function render() {
  if (!state) return;
  const prev = V;
  V = view(state);
  announce();
  const { rows, cols } = V.grid;
  if (ui.cell[0] >= rows || ui.cell[1] >= cols) ui.cell = [0, 0];
  if (shape !== cols + 'x' + rows) { shape = cols + 'x' + rows; layout(); }
  document.body.classList.toggle('calm', calm());
  renderTide(prev);
  renderResources();
  renderGoal();
  renderReef();
  renderGround();
  renderCurrent();
  renderDock();
  renderPanel();
  if (ui.dlg) renderDialog();
  renderCoach();
  // Los avisos caen sobre el agua, sin tapar recursos ni objetivo.
  const coachEnd = !el.coach.hidden && el.coach.offsetTop < el.water.offsetTop + 60 ? el.coach.offsetTop + el.coach.offsetHeight : 0;
  el.toasts.style.top = Math.max(el.water.offsetTop, coachEnd) + 4 + 'px';
  if (V.ending && !prefs.ending && !ui.dlg) { prefs.ending = 1; savePrefs(); openDialog('ending'); }
}

function renderResources() {
  const items = [['plankton', 'Plancton', true], ['calcium', 'Calcio', V.unlocks.calcium || V.res.calcium >= 1], ['fossils', 'Fósiles', V.unlocks.tree], ['sap', 'Savia', V.unlocks.sap]];
  morph(el.resources, items.filter(i => i[2]).map(([k, name]) => {
    const rate = V.rate[k];
    return `<div class="res ${k}" data-key="${k}">${ICONS[k]}<div><b aria-label="${name}: ${fmt(V.res[k])}">${fmt(V.res[k])}</b><small>${rate !== undefined ? '+' + fmt(rate, true) + '/s' : name.toLowerCase()}<span class="sr"> ${name.toLowerCase()}</span></small></div></div>`;
  }).join(''));
}

function favored() {
  return V.species.filter(s => s.unlocked && s.phase === V.tide.phase);
}
function renderTide(prev) {
  const t = V.tide, half = t.period / 2;
  document.body.classList.toggle('tide-low', t.phase === 'baja');
  el.tidename.textContent = t.phase === 'alta' ? 'Pleamar' : 'Bajamar';
  el.tideleft.textContent = `${Math.floor(t.left / 60)}:${String(Math.ceil(t.left) % 60).padStart(2, '0')}`;
  el.tidearc.style.strokeDashoffset = String(106.8 * (1 - t.left / half));
  const fav = favored();
  const x = allCells().find(c => c.q && spec(c.q.sp).phase === t.phase);
  el.tidefav.textContent = fav.length ? `Rinde${fav.length > 1 ? 'n' : ''} ${x ? mult(x.q.phaseMult) : 'más'}: ${fav.map(s => s.name).join(', ')}` : 'Aún no tienes especies de esta fase';
  el.wave.style.setProperty('--tidey', (8 - t.level * 14).toFixed(1) + 'px');
  if (lastTide && lastTide !== t.phase) {
    sound('tide');
    const burst = prev && prev.tide.present ? prev.tide.reserve : 0;
    for (const { r, c, q } of allCells()) if (q && spec(q.sp).phase === t.phase) restart(cellEl(r, c), 'burst');
    if (burst > 0) { const b = el.reefwrap.getBoundingClientRect(); floater(b.left + b.width / 2, b.top, `Marea: +${fmt(burst)}`, 'big'); }
  }
  lastTide = t.phase;
  morph(el.islands, V.islands.map(() => islandArt()).join(''));
}
function restart(node, cls) {
  if (!node || calm()) return;
  node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls);
  setTimeout(() => node.classList.remove(cls), 1400);
}

function renderGoal() {
  const text = localNum(V.goal.text);
  let extra = '';
  if (V.sediment.unlocked && !V.sediment.can && /sedimentar/.test(text) && V.avgRate.plankton > 0) extra = ` · ${dur((V.sediment.need - V.sediment.have) / V.avgRate.plankton)}`;
  el.goaltext.textContent = extra ? text.replace(/\.$/, '') + extra : text;
  el.goalbar.style.transform = `scaleX(${Math.max(0, Math.min(1, V.goal.progress))})`;
}

/* ---------- arrecife ---------- */
const cellEl = (r, c) => el.reef.querySelector(`[data-r="${r}"][data-c="${c}"]`);

function layout() {
  if (!V) return;
  const { rows, cols } = V.grid;
  const root = getComputedStyle(document.documentElement);
  const gap = parseFloat(root.getPropertyValue('--gap')) || 1;
  const gauge = parseFloat(root.getPropertyValue('--gauge')) || 42;
  const width = el.water.clientWidth - gauge - 4;
  const height = el.water.clientHeight - 14;
  const cell = Math.max(36, Math.min(desktop.matches ? 136 : 112, Math.floor((width - gap * (cols - 1)) / cols), Math.floor((height - gap * (rows - 1)) / rows)));
  el.scene.style.setProperty('--cell', cell + 'px');
  document.body.classList.toggle('big-cells', cell >= 72);
  el.reef.style.gridTemplateColumns = el.strata.style.gridTemplateColumns = `repeat(${cols}, var(--cell))`;
}

function related(r, c, sp) {
  const { rows, cols } = V.grid;
  const out = [];
  if (sp === 'mejillon') { for (let i = 0; i < cols; i++) if (i !== c && colony(r, i)?.sp === 'mejillon') out.push([r, i]); }
  else if (sp === 'abanico') { for (let i = 0; i < r; i++) out.push([i, c]); }
  else if (sp === 'pulpo') { for (let i = 0; i < rows; i++) if (i !== r && colony(i, c)) out.push([i, c]); }
  else if (sp !== 'ballena' && sp !== 'posidonia') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const y = r + dr, x = c + dc;
      if (y >= 0 && y < rows && x >= 0 && x < cols && (colony(y, x) || sp === 'esponja')) out.push([y, x]);
    }
  }
  return out;
}

function renderReef() {
  const { rows, cols, cells } = V.grid;
  const active = ui.panel === 'pick' || ui.panel === 'colony';
  const [sr, sc] = ui.cell;
  const selSp = !active ? null : ui.panel === 'colony' ? colony(sr, sc)?.sp : ui.pickSp;
  const links = selSp ? related(sr, sc, selSp) : [];
  const linked = new Set(links.map(p => p.join()));
  if (ui.focus[0] >= rows || ui.focus[1] >= cols) ui.focus = [0, 0];
  let html = '';
  for (let r = 0; r < rows; r++) {
    html += `<div class="row" role="row" data-key="row${r}">`;
    for (let c = 0; c < cols; c++) {
      const q = cells[r][c], sel = active && r === sr && c === sc, ghost = !q && sel && ui.pickSp;
      const s = q && spec(q.sp);
      const fav = s && s.phase === V.tide.phase;
      const cls = ['cell', !q && 'empty', sel && 'sel', ghost && 'ghost', linked.has(r + ',' + c) && 'link', fav && 'fav', q?.canNext && 'can-up', ui.moveFrom && !q && 'link'].filter(Boolean);
      const old = cellEl(r, c);
      for (const keep of ['burst', 'pop']) if (old?.classList.contains(keep)) cls.push(keep);
      const stage = q ? stageFor(q.lv) : 1, sp = q ? q.sp : ghost ? ui.pickSp : '';
      const label = `Fila ${r + 1}, columna ${c + 1}: ` + (q ? `${s.name} nivel ${q.lv}${fav ? ', en su marea' : ''}${q.canNext ? ', puede subir de nivel' : ''}` : 'vacía');
      const rate = q ? (q.rate > 0 ? fmt(q.rate, true) + '/s' : q.calRate > 0 ? fmt(q.calRate, true) + ' Ca/s' : '') : '';
      html += `<button type="button" role="gridcell" class="${cls.join(' ')}" data-key="c${r}-${c}" data-r="${r}" data-c="${c}" tabindex="${ui.focus[0] === r && ui.focus[1] === c ? 0 : -1}" aria-label="${esc(label)}" aria-pressed="${sel}">` +
        `<span class="plant" data-static="${sp}${stage}" style="animation-delay:-${((r * 7 + c * 3) % 11) / 2}s">${sp ? speciesArt(sp, stage) : ''}</span>` +
        (q ? `<span class="rt">${fav ? '▲ ' : ''}${rate}</span><span class="lv">${q.canNext ? '↑' : ''}${q.lv}</span>` : '') + '</button>';
    }
    html += '</div>';
  }
  morph(el.reef, html);
  drawLinks(links);
}

function drawLinks(links) {
  let svg = '';
  if (links.length) {
    const box = el.reefwrap.getBoundingClientRect();
    const mid = ([r, c]) => { const b = cellEl(r, c)?.getBoundingClientRect(); return b ? [b.left - box.left + b.width / 2, b.top - box.top + b.height * .6] : null; };
    const a = mid(ui.cell);
    for (const p of links) { const b = mid(p); if (a && b) svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><circle cx="${b[0]}" cy="${b[1]}" r="4"/>`; }
  }
  if (el.links._svg !== svg) { el.links.innerHTML = svg; el.links._svg = svg; }
}

function renderGround() {
  const { cols } = V.grid;
  const rise = (V.depth + 200) / 200;
  const layers = Math.max(0, ...V.strata.map(s => s.length));
  const cap = el.scene.clientHeight * (desktop.matches ? .34 : .26);
  const h = Math.round(Math.min(cap, Math.max(40 + rise * cap, layers * 30 + 8)));
  if (el.ground._h !== h) { el.ground._h = h; el.scene.style.setProperty('--ground', h + 'px'); layout(); }
  let html = '';
  for (let c = 0; c < cols; c++) {
    const list = V.strata[c] || [];
    const vein = list.length >= 3 && !list[2].base && list[0].family === list[1].family && list[1].family === list[2].family;
    html += `<div class="scol" data-key="s${c}">` + list.map((f, i) =>
      `<div class="fos${f.base ? ' base' : ''}${vein && i < 3 ? ' vein' : ''}" data-static="${f.sp}${f.base ? 'b' : ''}">${speciesArt(f.sp, f.base ? 4 : 2, { fossil: true })}</div>`).join('') +
      '<div class="pebble"></div>'.repeat(Math.max(0, Math.ceil(h / 30) - list.length)) + '</div>';
  }
  morph(el.strata, html);
  const d = Math.round(V.depth);
  el.gnow.textContent = d + ' m';
  el.gfill.style.height = (rise * 100) + '%';
  el.gmark.style.bottom = `calc(${rise * 100}% - 2px)`;
  el.gauge.setAttribute('aria-valuenow', d);
  el.gauge.setAttribute('aria-valuetext', `${d} metros`);
}

function renderCurrent() {
  const cur = V.current;
  el.current.hidden = !cur;
  if (!cur) return;
  morph(el.current, `<header>Llega una corriente: elige una${cur.pending > 1 ? ` (${cur.pending} esperando)` : ''}</header><div class="choices">` +
    cur.choices.map((c, i) => `<button type="button" data-do="current" data-choice="${i}" data-key="ch${i}"><b>${esc(c.name)}</b><small>${esc(c.desc)}</small></button>`).join('') + '</div>');
}

/* ---------- barra de acciones ---------- */
function primaryMode() {
  if (ui.moveFrom) return 'cancelmove';
  if (V.emerge.can) return 'emerge';
  if (V.sediment.can) return 'sediment';
  if (V.template && V.unlocks.template && allCells().every(c => !c.q) && V.template.cells.flat().some(Boolean)) return 'template';
  return 'gather';
}
const PRIMARY = {
  gather: () => ['Recoger plancton', `mantén pulsado · +${fmt(V.tapGain, true)}`],
  sediment: () => ['Sedimentar', `+${fmt(V.sediment.gainFossils)} fósiles y +${dec(V.sediment.gainMeters, 0)} m`],
  emerge: () => ['Hacer emerger la isla', `+${fmt(V.emerge.gainSap)} de savia`],
  template: () => ['Replantar el arrecife', 'revisa cada columna'],
  cancelmove: () => ['Cancelar el traslado', 'o toca la celda de destino']
};
const TABS = [['reef', 'Arrecife', u => u.milestones], ['strata', 'Estratos', u => u.strata], ['tree', 'Árbol', u => u.tree], ['milestones', 'Hitos', u => u.milestones], ['seas', 'Mares', u => u.seas], ['settings', 'Ajustes', () => true]];

function hasAffordable(id) {
  if (id === 'reef') return V.expand.col?.can || V.expand.row?.can;
  if (id === 'tree') return V.fossilTree.some(n => n.visible && n.can) || V.sapTree.some(n => V.unlocks.sap && n.can);
  if (id === 'seas') return V.emerge.can;
  return false;
}

function renderDock() {
  const mode = primaryMode();
  const [label, sub] = PRIMARY[mode]();
  el.primary.dataset.mode = mode;
  el.primary.children[0].textContent = label;
  el.primary.children[1].textContent = sub;
  const quiet = desktop.matches && (ui.panel === 'pick' || ui.panel === 'colony') && mode === 'gather';
  el.primary.classList.toggle('quiet', quiet);
  el.undo.disabled = !V.canUndo;
  morph(el.tabs, TABS.filter(t => t[2](V.unlocks)).map(([id, name]) => {
    const mark = prefs.marks && ui.panel !== id && hasAffordable(id);
    const fresh = !prefs.tabs[id] && id !== 'settings';
    return `<button type="button" data-do="tab" data-tab="${id}" data-key="${id}" aria-pressed="${ui.panel === id}" class="${mark ? 'mark' : ''}${fresh ? ' new' : ''}" aria-label="${name}${mark ? ', hay algo que comprar' : ''}${fresh ? ', nuevo' : ''}">${ICONS[id]}<span>${name}</span></button>`;
  }).join(''));
}

/* ---------- panel ---------- */
function openPanel(name) {
  ui.panel = name;
  ui.resetArm = false;
  if (TABS.some(t => t[0] === name)) { prefs.tabs[name] = 1; savePrefs(); }
  el.panelbody.innerHTML = ''; el.panelfoot.innerHTML = ''; el.panelbody.scrollTop = 0;
  syncSheet();
  render();
}
function closePanel() {
  const back = (ui.panel === 'pick' || ui.panel === 'colony') ? cellEl(...ui.cell) : null;
  ui.panel = desktop.matches ? 'reef' : null;
  ui.moveFrom = null;
  el.panelbody.innerHTML = ''; el.panelfoot.innerHTML = '';
  syncSheet();
  render();
  back?.focus();
}
function syncSheet() {
  if (desktop.matches && !ui.panel) ui.panel = 'reef';
  el.panel.hidden = !ui.panel;
  el.panel.classList.toggle('closable', ui.panel === 'pick' || ui.panel === 'colony');
  document.body.classList.toggle('sheet', !!ui.panel && !desktop.matches);
  el.ground._h = null;
  requestAnimationFrame(() => { layout(); render(); });
}

function preview(r, c) {
  const key = JSON.stringify([state.grid.cells, state.strata, state.tree, state.seaId, r, c, V.species.filter(s => s.unlocked).length, Object.keys(state.milestones).length]);
  if (previewCache.key === key) return previewCache.val;
  const base = view(JSON.parse(serialize(state))), val = {};
  for (const s of V.species) {
    if (!s.unlocked) continue;
    const copy = JSON.parse(serialize(state));
    copy.res.plankton = 1e280;
    if (!act(copy, { type: 'plant', sp: s.id, r, c }).ok) { val[s.id] = null; continue; }
    const v = view(copy), q = v.grid.cells[r][c];
    val[s.id] = {
      mult: q.parts.filter(p => !/^(Nivel|Mejoras|Marea|Corriente)/.test(p.label)).reduce((a, p) => a * p.x, 1),
      dP: v.avgRate.plankton - base.avgRate.plankton,
      dC: v.avgRate.calcium - base.avgRate.calcium
    };
  }
  previewCache = { key, val };
  return val;
}
const deltaText = p => [p.dP > 0.001 ? `+${fmt(p.dP, true)}/s` : '', p.dC > 0.001 ? `+${fmt(p.dC, true)} calcio/s` : ''].filter(Boolean).join(' · ') || 'sin cambio';

const PANELS = {
  pick() {
    const [r, c] = ui.cell, pre = preview(r, c);
    const list = V.species.filter(s => s.unlocked);
    if (!list.some(s => s.id === ui.pickSp)) ui.pickSp = [...list].filter(s => s.can && pre[s.id]).sort((a, b) => pre[b.id].dP / b.cost - pre[a.id].dP / a.cost)[0]?.id || list[0]?.id;
    const sel = spec(ui.pickSp);
    const locked = V.species.filter(s => !s.unlocked);
    const body = '<div class="list">' + list.map((s, i) => {
      const p = pre[s.id];
      return `<button type="button" class="item${s.can ? '' : ' poor'}" data-do="choose" data-sp="${s.id}" data-key="${s.id}" aria-pressed="${s.id === ui.pickSp}">` +
        `<span class="thumb" data-static="${s.id}">${speciesArt(s.id, 2)}</span>` +
        `<span><b>${esc(s.name)}</b> ${famTag(s.family)}<p>${esc(s.rule)} ${s.phase ? 'Fase: ' + phaseText(s.phase) + '.' : ''}</p>` +
        `<span class="cost note">${costText(s.cost)}${s.can ? '' : ' · ' + (p ? etaText(s.cost) : 'no cabe aquí')}</span></span>` +
        `<span class="side">${p ? `<strong>${mult(p.mult)}</strong>aquí` : '—'}<span class="sr">${i < 9 ? ', tecla ' + (i + 1) : ''}</span></span></button>`;
    }).join('') + '</div>' + (locked[0] ? `<p class="note">Siguiente especie: ${esc(locked[0].hint || 'sigue creciendo')}</p>` : '');
    const p = sel && pre[sel.id];
    const foot = sel ? `<button type="button" class="btn main" data-do="plant" data-key="plant"${sel.can && p ? '' : ' disabled'}>Plantar ${esc(sel.name)}<small>${p ? (sel.can ? `${costText(sel.cost)} · ${deltaText(p)}` : `${costText(sel.cost)} · ${etaText(sel.cost)}`) : 'No cabe en esta celda'}</small></button>` : '';
    return { title: 'Plantar aquí', body, foot };
  },
  colony() {
    const [r, c] = ui.cell, q = colony(r, c);
    if (!q) return PANELS.pick();
    const s = spec(q.sp);
    const usesCal = !(q.rate > 0) && q.calRate > 0;
    const value = usesCal ? q.calRate : q.rate;
    const rows = [];
    if (value > 0) {
      // El motor garantiza: producción = base de la especie × producto de las partes.
      rows.push(['Base de la especie', fmt(value / q.mult, true) + (usesCal ? ' calcio/s' : '/s'), '']);
      for (const p of q.parts) {
        const label = p.label === 'Marea' ? `Marea ${p.x >= 1 ? 'a favor' : 'en contra'} (${phaseText(V.tide.phase)})` : p.label;
        rows.push([label, mult(p.x), p.x > 1 ? 'up' : p.x < 1 ? 'down' : '']);
      }
      rows.push(['Total ahora', fmt(value, true) + (usesCal ? ' calcio/s' : '/s'), '']);
    } else rows.push([q.sp === 'almeja' ? 'Guarda su producción hasta la bajamar' : 'Ayuda a sus vecinas', '', '']);
    const next = stageNext(q.lv);
    const body = `<div class="plate"><div class="big" data-static="${q.sp}${stageFor(q.lv)}">${speciesArt(q.sp, stageFor(q.lv))}</div><div>${famTag(s.family)}<div class="num">Nivel ${q.lv}</div><p>${esc(s.rule)}</p></div></div>` +
      `<p class="note">${next ? `En el nivel ${next} produce el doble.` : ''}</p>` +
      `<table class="parts"><tbody>${rows.map((x, i) => `<tr class="${x[2]}" data-key="p${i}"><td>${esc(x[0])}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table>` +
      `<div class="btn-row"><button type="button" class="btn" data-do="move">Mover<small>gratis</small></button><button type="button" class="btn" data-do="remove">Arrancar<small>devuelve la mitad</small></button></div>`;
    const lvBtn = (n, label, cost, can, cls) => `<button type="button" class="btn ${cls}" data-do="level" data-n="${n}" data-key="l${n}"${can ? '' : ' disabled'}>${label}<small>${cost ? costText(cost) : ''}${can || !cost ? '' : '<br>' + etaText(cost)}</small></button>`;
    const foot = lvBtn(1, 'Subir 1 nivel', q.costNext, q.canNext, 'main') + lvBtn(10, '+10', q.cost10, q.can10, '') +
      lvBtn('max', q.maxN > 0 ? `Máx. +${q.maxN}` : 'Máx.', q.maxN > 0 ? q.costMax : null, q.maxN > 0, '');
    return { title: s.name, body, foot };
  },
  reef() {
    const u = V.unlocks;
    const auto = V.unlocks.tree ? (V.automation || []) : [];
    let body = '';
    if (V.sediment.unlocked && !V.sediment.can) body += `<p class="note">Sedimentar: ${pct(V.sediment.progress)} del plancton necesario${V.avgRate.plankton > 0 ? ', ' + etaText({ plankton: V.res.plankton + V.sediment.need - V.sediment.have }) : ''}.</p>`;
    if (auto.length) body += '<h3>Automatización</h3><div class="list">' + auto.map(a => `<div class="item nothumb" data-key="a-${esc(a.id)}"><span><b>${esc(a.name)}</b><p>${esc(localNum(a.status))}</p></span>${a.setting && a.unlocked ? `<button type="button" class="btn" data-do="toggle" data-set="${esc(a.setting)}" role="switch" aria-checked="${!!a.on}" aria-label="${esc(a.name)}">${a.on ? 'Encendida' : 'Apagada'}</button>` : `<span class="side">${a.unlocked ? '✓ Disponible' : 'Sin comprar'}</span>`}</div>`).join('') + '</div>';
    body += '<div class="btn-row">';
    if (u.levelAll) body += `<button type="button" class="btn" data-do="levelAll">Subir todo<small>cada colonia que puedas</small></button>`;
    if (u.template && V.template) body += `<button type="button" class="btn" data-do="dlg" data-dlg="template">Plantilla<small>replantar</small></button>`;
    if (u.template) body += `<button type="button" class="btn" data-do="saveTemplate">Guardar diseño<small>como plantilla</small></button>`;
    body += '</div>';
    const exp = ['col', 'row'].map(axis => {
      const e = V.expand[axis];
      if (!e) return '';
      const name = axis === 'col' ? 'Añadir columna' : 'Añadir fila';
      return `<button type="button" class="btn" data-do="expand" data-axis="${axis}" data-key="x${axis}"${e.can ? '' : ' disabled'}>${name}<small>${!e.unlocked ? 'mejora en el árbol' : fmt(e.cost) + ' calcio' + (e.can ? '' : ' · ' + (V.avgRate.calcium > 0 ? etaText({ calcium: e.cost }) : 'planta coral'))}</small></button>`;
    }).join('');
    if (exp) body += `<h3>Ampliar el fondo</h3><div class="btn-row">${exp}</div>`;
    if (V.buffs?.length) body += '<h3>Corrientes activas</h3>' + V.buffs.map(b => `<p class="note">${esc(b.name)}: quedan ${dur(b.left)}.</p>`).join('');
    body += '<h3>Cuaderno de especies</h3><div class="list">' + V.species.filter(s => s.seen).map(s =>
      `<div class="item" data-key="${s.id}"><span class="thumb" data-static="${s.id}">${speciesArt(s.id, 3)}</span><span><b>${esc(s.name)}</b> ${famTag(s.family)}<p>${esc(s.rule)}</p></span><span class="side"><strong>${s.count}</strong>en el fondo</span></div>`).join('') +
      V.species.filter(s => !s.seen).slice(0, 2).map(s => `<div class="item locked" data-key="${s.id}"><span class="thumb" data-static="${s.id}">${speciesArt(s.id, 2)}</span><span><b>Especie sin descubrir</b><p>${esc(s.hint)}</p></span></div>`).join('') + '</div>';
    return { title: 'Arrecife', body };
  },
  strata() {
    const any = V.strata.some(s => s.length);
    let body = any ? '' : '<p>Todavía no hay fósiles. Al sedimentar, cada columna deja el de la especie que más produjo en ella, y ese fósil la potencia para siempre.</p>';
    body += '<p class="note">Tres capas seguidas de la misma familia forman una veta; tres familias distintas, un mosaico.</p><div class="columns">' + V.strata.map((list, c) => {
      const b = V.strataBonus[c];
      return `<div class="column" data-key="k${c}"><h4>Columna ${c + 1}</h4><div class="layers">${list.map((f, i) => `<span data-static="${f.sp}" data-key="${i}-${f.sp}" title="${esc(spec(f.sp).name)}">${speciesArt(f.sp, 2, { fossil: true })}</span>`).join('') || '<p>Sin fósiles</p>'}</div>${bonusLines(b)}</div>`;
    }).join('') + '</div>';
    return { title: 'Estratos', body };
  },
  tree() {
    const node = (n, type) => {
      const maxed = n.level >= n.max, res = type === 'buyFossil' ? V.res.fossils : V.res.sap, unit = type === 'buyFossil' ? 'fósiles' : 'savia';
      const miss = !maxed && res < n.cost ? (type === 'buyFossil' ? ` · ${n.cost - res === 1 ? 'falta' : 'faltan'} ${fmt(n.cost - res)}${V.sediment.gainFossils >= n.cost - res ? ', te llega al sedimentar' : ''}` : ` · faltan ${fmt(n.cost - res)}, llega al emerger`) : '';
      return `<button type="button" class="item nothumb${maxed ? ' done' : n.can ? '' : ' poor'}" data-do="${type}" data-id="${n.id}" data-key="${n.id}"${n.can ? '' : ' aria-disabled="true"'}><span><b>${esc(n.name)}</b>${n.max > 1 ? ` <span class="fam">${n.level}/${n.max}</span>` : ''}<p>${esc(n.desc)}</p><span class="cost note">${maxed ? '✓ Completa' : `${fmt(n.cost)} ${unit}${miss}`}</span></span><span class="side">${n.can ? '<strong>Comprar</strong>' : ''}</span></button>`;
    };
    const order = (a, b) => (a.level >= a.max) - (b.level >= b.max) || b.can - a.can || a.cost - b.cost;
    let body = `<p class="note">Tienes ${fmt(V.res.fossils)} ${Math.floor(V.res.fossils) === 1 ? 'fósil' : 'fósiles'}.</p><div class="list">${V.fossilTree.filter(n => n.visible).sort(order).map(n => node(n, 'buyFossil')).join('')}</div>`;
    if (V.unlocks.sap) body += `<h3>Árbol de Savia (${fmt(V.res.sap)})</h3><div class="list">${[...V.sapTree].sort(order).map(n => node(n, 'buySap')).join('')}</div>`;
    return { title: 'Árbol de fósiles', body };
  },
  milestones() {
    const done = V.milestones.filter(m => m.done);
    const rest = V.milestones.filter(m => !m.done).sort((a, b) => b.progress - a.progress);
    const item = m => `<div class="item nothumb${m.done ? ' done' : ''}" data-key="${m.id}"><span><b>${m.done ? '✓ ' : ''}${esc(m.name)}</b><p>${esc(m.desc)}</p></span><span class="side">${m.done ? 'logrado' : pct(m.progress)}</span><span class="bar"><i style="transform:scaleX(${m.progress.toFixed(3)})"></i></span></div>`;
    return { title: 'Hitos', body: `<p class="note">${done.length} de ${V.milestones.length}. Cada uno suma +1 % de producción.</p><div class="list">${rest.concat(done).map(item).join('')}</div>` };
  },
  seas() {
    let body = `<p class="note">Islas: ${V.islands.length} de 7. ${V.completed ? 'El archipiélago está completo.' : `El fondo está a ${Math.round(V.depth)} m; a 0 m nace la siguiente.`}</p>`;
    if (V.emerge.can) body += `<div class="btn-row"><button type="button" class="btn main" data-do="dlg" data-dlg="emerge">Elegir el próximo mar</button></div>`;
    body += '<div class="list">' + V.emerge.seas.map(s => `<div class="item nothumb${s.done ? ' done' : ''}" data-key="${s.id}"><span><b>${esc(s.name)}</b><p>${esc(s.rule)}</p></span><span class="side">${s.done ? '✓ isla' : s.current ? 'estás aquí' : ''}</span></div>`).join('') + '</div>';
    return { title: 'Mares', body };
  },
  settings() {
    const s = V.settings;
    const sw = (key, label, on, pref = false) => `<div class="field" data-key="${key}"><span>${label}</span><button type="button" class="btn" role="switch" aria-checked="${on}" aria-label="${label}" data-do="${pref ? 'pref' : 'toggle'}" data-set="${key}">${on ? 'Sí' : 'No'}</button></div>`;
    const body = `<div class="field"><label for="notation">Números grandes</label><select id="notation" class="btn" data-value="${esc(s.notation)}"><option value="corta">Cortos (mil, M)</option><option value="cientifica">Científicos</option><option value="ingenieria">Ingeniería</option></select></div>` +
      sw('sound', 'Sonido', !!s.sound) + sw('reducedMotion', 'Reducir movimiento', !!s.reducedMotion) + sw('confirm', 'Revisar antes de sedimentar', !!s.confirm) + sw('marks', 'Marcar paneles con compras', !!prefs.marks, true) +
      `<h3>Tu partida</h3><p class="note" id="cloudnote" role="status">${esc(saveNote())}</p>` +
      (badSaves().length ? '<div class="btn-row"><button type="button" class="btn" data-do="showBad">Ver partida ilegible</button></div>' : '') +
      `<div class="btn-row"><button type="button" class="btn" data-do="export">Exportar</button><button type="button" class="btn" data-do="import">Importar</button></div>` +
      `<p class="note" id="ionote" role="status">${esc(ui.note)}</p><textarea id="io" aria-label="Texto de la partida" placeholder="Pega aquí una partida para importarla"></textarea>` +
      `<div class="btn-row"><button type="button" class="btn" data-do="copy">Copiar</button><button type="button" class="btn" data-do="reset">${ui.resetArm ? 'Pulsa otra vez para borrar' : 'Empezar de nuevo'}</button></div>` +
      `<h3>Diario</h3>${V.log.slice(-8).reverse().map((l, i) => `<p class="note" data-key="g${i}">${esc(l.text)}</p>`).join('')}`;
    return { title: 'Ajustes', body };
  }
};
function stageNext(lv) { return lv < 10 ? 10 : lv < 25 ? 25 : lv < 50 ? 50 : lv < 100 ? 100 : 100 + (Math.floor((lv - 100) / 50) + 1) * 50; }
function bonusLines(b) {
  if (!b) return '';
  const lines = [];
  if (b.all > 0) lines.push(`<p>Columna +${pct(b.all)}</p>`);
  for (const f of Object.keys(FAMILIES)) if (b[f] > 0) lines.push(`<p>${FAMILIES[f].name} +${pct(b[f])}</p>`);
  if (b.veins) lines.push(`<span class="tag">Veta ${b.veins > 1 ? '×' + b.veins : ''}</span>`);
  if (b.mosaics) lines.push(`<span class="tag mosaic">Mosaico ${b.mosaics > 1 ? '×' + b.mosaics : ''}</span>`);
  return lines.join('');
}

function renderPanel() {
  if (!ui.panel) return;
  const p = PANELS[ui.panel]();
  el.paneltitle.textContent = p.title;
  morph(el.panelbody, p.body);
  morph(el.panelfoot, p.foot || '');
}

/* ---------- diálogos ---------- */
const DIALOGS = {
  sediment() {
    const sd = V.sediment;
    const cols = V.strata.map((list, c) => {
      const p = sd.preview.find(x => x.col === c);
      if (!p) return `<div class="column" data-key="d${c}"><h4>Columna ${c + 1}</h4><p>Vacía: no deja fósil.</p></div>`;
      const vis = list.filter(f => !f.base);
      const effect = layerEffect(p.family, vis);
      const s = spec(p.sp), half = p.power * .5;
      return `<div class="column" data-key="d${c}"><h4>Columna ${c + 1}</h4><div class="big" data-static="${p.sp}">${speciesArt(p.sp, 3, { fossil: true })}</div><b>${esc(s.name)}</b><p>${pct(p.share)} de lo producido</p><p>Columna +${pct(half)}, ${famOf(p.family).name.toLowerCase()} +${pct(half)}</p>${effect ? `<span class="tag${effect === 'mosaico' ? ' mosaic' : ''}">Forma ${effect}</span>` : ''}</div>`;
    }).join('');
    return `<h2 id="dlgtitle">Sedimentar el arrecife</h2><p>El arrecife, el plancton y el calcio vuelven a cero. Cada columna deja su fósil y el fondo sube.</p>` +
      `<div class="gains"><span>${ICONS.fossils}+${fmt(sd.gainFossils)} fósiles</span><span>Fondo +${dec(sd.gainMeters, 1)} m</span></div><div class="columns">${cols}</div>` +
      `<div class="btn-row"><button type="button" class="btn" data-do="closedlg">Seguir creciendo</button><button type="button" class="btn main" data-do="sediment"${sd.can ? '' : ' disabled'} autofocus>Sedimentar</button></div>`;
  },
  template() {
    const t = V.template;
    if (!t) return '<h2 id="dlgtitle">Sin plantilla</h2><div class="btn-row"><button type="button" class="btn" data-do="closedlg">Cerrar</button></div>';
    const open = V.species.filter(s => s.unlocked);
    const cols = t.columns.map(col => {
      const c = col.col, vis = (V.strata[c] || []).filter(f => !f.base);
      const sp = ui.override[c] || col.sp;
      if (!sp) return `<div class="column" data-key="t${c}"><h4>Columna ${c + 1}</h4><p>Sin colonias en la plantilla.</p></div>`;
      const s = spec(sp), effect = layerEffect(s.family, vis);
      return `<div class="column" data-key="t${c}"><h4>Columna ${c + 1}</h4><div class="big" data-static="${sp}">${speciesArt(sp, 2)}</div>` +
        `<select class="btn" data-col="${c}" data-value="${sp}" aria-label="Especie de la columna ${c + 1}">${open.map(o => { const e = layerEffect(o.family, vis); return `<option value="${o.id}"${o.id === sp ? ' selected' : ''}>${esc(o.name)}${e ? ' · ' + e : ''}</option>`; }).join('')}</select>` +
        `<p>${famOf(s.family).name}</p>${effect ? `<span class="tag${effect === 'mosaico' ? ' mosaic' : ''}">Formará ${effect}</span>` : '<p>Sin veta ni mosaico</p>'}</div>`;
    }).join('');
    return `<h2 id="dlgtitle">Replantar el arrecife</h2><p>Cambia cualquier columna antes de plantar. Se planta lo que puedas pagar.</p><div class="columns">${cols}</div>` +
      `<div class="btn-row"><button type="button" class="btn" data-do="closedlg">Ahora no</button><button type="button" class="btn main" data-do="applyTemplate">Replantar</button></div>`;
  },
  ending() {
    const e = V.ending || {};
    const lines = Object.entries(e).filter(([k, v]) => typeof v === 'string' && k !== 'title').concat(Array.isArray(e.lines) ? e.lines.map((v, i) => [i, v]) : []);
    return `<h2 id="dlgtitle">${esc(e.title || 'El archipiélago está completo')}</h2><div class="gains">${V.islands.map(() => islandArt()).join('')}</div>${lines.map(([, v]) => `<p class="note">${esc(v)}</p>`).join('')}<p>${dur((e.hours || 0) * 3600)} de juego y ${fmt(e.sediments || 0)} sedimentaciones. Desde ahora, modo libre.</p><div class="btn-row"><button type="button" class="btn main" data-do="closedlg">Seguir en modo libre</button></div>`;
  },
  emerge() {
    return `<h2 id="dlgtitle">Nace una isla</h2><p>Ganas ${fmt(V.emerge.gainSap)} de savia. El arrecife, los fósiles y su árbol vuelven a empezar; las islas, la savia y los hitos se quedan. Elige el próximo mar.</p><div class="list">` +
      V.emerge.seas.map(s => `<button type="button" class="item nothumb" data-do="emerge" data-sea="${s.id}" data-key="${s.id}"${s.can ? '' : ' disabled'}><span><b>${esc(s.name)}</b><p>${esc(s.rule)}</p></span><span class="side">${s.done ? '✓ isla' : s.can ? '<strong>Ir</strong>' : 'actual'}</span></button>`).join('') +
      `</div><div class="btn-row"><button type="button" class="btn" data-do="closedlg">Todavía no</button></div>`;
  }
};
// Lo que formará un fósil nuevo sobre los dos más recientes de la columna.
function layerEffect(family, vis) {
  if (vis.length < 2) return null;
  const a = familyKey(family), b = familyKey(vis[0].family), c = familyKey(vis[1].family);
  return a === b && b === c ? 'veta' : a !== b && b !== c && a !== c ? 'mosaico' : null;
}
// Un diálogo nunca pisa a otro: espera su turno (el conflicto de partidas, el primero).
let queue = [];
function openDialog(name, html) {
  if (ui.dlg && ui.dlg !== name) { queue = queue.filter(q => q[0] !== name); queue.push([name, html]); return; }
  ui.dlg = name;
  if (html !== undefined) el.dlgbody.innerHTML = html; else { el.dlgbody.innerHTML = ''; renderDialog(); }
  el.dlg.setAttribute('aria-labelledby', 'dlgtitle');
  if (!el.dlg.open) el.dlg.showModal();
  el.dlg.scrollTop = 0;
  el.dlgbody.querySelector('[autofocus], .btn.main, .btn')?.focus({ preventScroll: true });
}
function closeDialog() {
  ui.dlg = null;
  if (el.dlg.open) el.dlg.close();
  const next = queue.splice(Math.max(0, queue.findIndex(q => q[0] === 'conflict')), 1)[0];
  if (next) openDialog(...next);
  render();
}
function renderDialog() { if (DIALOGS[ui.dlg]) morph(el.dlgbody, DIALOGS[ui.dlg]()); }

/* ---------- tutorial ---------- */
const COACH = [
  ['hold', () => V.goal && allCells().every(c => !c.q) && !V.species[0].can && !V.unlocks.tree, () => el.primary, 'Mantén pulsada el agua para recoger plancton.'],
  ['plant', () => allCells().every(c => !c.q) && V.species[0].can && !V.unlocks.tree, () => ui.panel === 'pick' ? el.panelfoot : cellEl(V.grid.rows - 1, 0), 'Toca un hueco del fondo y planta tu primera esponja.'],
  ['level', () => allCells().some(c => c.q && c.q.lv === 1 && c.q.canNext) && !V.unlocks.tree, () => { const c = allCells().find(c => c.q); return c && cellEl(c.r, c.c); }, 'Toca tu colonia para subirla de nivel.'],
  ['neighbor', () => V.species.filter(s => s.unlocked).length > 1 && allCells().some(c => !c.q) && !V.unlocks.tree, () => { const c = allCells().find(c => !c.q); return c && cellEl(c.r, c.c); }, 'Las vecinas se potencian: mira el número antes de plantar.'],
  ['tide', () => V.species.filter(s => s.unlocked).length > 1, () => el.goal, 'La marea alterna: cada fase hace rendir el doble a unas especies.'],
  ['sediment', () => V.sediment.can && !V.unlocks.tree, () => el.primary, 'Ya puedes sedimentar: verás cada fósil antes de decidir.'],
  ['tree', () => V.unlocks.tree && V.fossilTree.some(n => n.can), () => el.tabs.querySelector('[data-tab="tree"]'), 'Gasta tus fósiles en el árbol.'],
  ['strata', () => V.unlocks.tree && V.res.fossils >= 0, () => el.ground, 'Cada fósil enterrado potencia la columna que tiene encima.']
];
function renderCoach() {
  if (ui.dlg) { el.coach.hidden = true; return; }
  const step = COACH.find(([id, when]) => !prefs.coach[id] && when());
  const target = step?.[2]();
  const rect = target?.getBoundingClientRect();
  if (!step || !rect || !rect.width) { el.coach.hidden = true; return; }
  // En móvil con la hoja abierta el consejo solo aparece si apunta a la escena.
  const scene = el.scene.getBoundingClientRect();
  if (ui.panel && !desktop.matches && step[0] !== 'plant') { el.coach.hidden = true; return; }
  if (ui.panel === 'pick') { el.coach.hidden = true; return; }
  el.coach.hidden = false;
  el.coach.dataset.step = step[0];
  const span = el.coach.firstElementChild;
  if (span.textContent !== step[3]) span.textContent = step[3];
  const h = el.coach.offsetHeight, w = el.coach.offsetWidth;
  const above = rect.top - h - 10 > scene.top + (desktop.matches ? 130 : 160) || rect.top >= scene.bottom - 4;
  let top = above ? Math.min(rect.top, scene.bottom) - scene.top - h - 10 : rect.bottom - scene.top + 10;
  top = Math.max(8, Math.min(top, scene.height - h - 6));
  const cx = rect.left + rect.width / 2 - scene.left;
  const min = parseFloat(getComputedStyle(el.gauge).width) + 6;
  const left = Math.max(min, Math.min(cx - w / 2, scene.width - w - 8));
  el.coach.style.top = top + 'px';
  el.coach.style.left = left + 'px';
  el.coach.style.setProperty('--ax', Math.max(10, Math.min(w - 22, cx - left - 6)) + 'px');
  el.coach.classList.toggle('below', above);
  el.coach.classList.toggle('above', !above);
}
el.coach.querySelector('button').addEventListener('click', () => { prefs.coach[el.coach.dataset.step] = 1; savePrefs(); renderCoach(); });

/* ---------- acciones ---------- */
function run(action, quiet = false) {
  const res = act(state, action);
  if (!res.ok && !quiet) { toast(esc(res.reason || 'No se puede.')); sound('no'); }
  return res;
}
function done(stepId) { if (stepId && !prefs.coach[stepId]) { prefs.coach[stepId] = 1; savePrefs(); } }
function gather(x, y) {
  if (!state) return;
  const res = run({ type: 'gather' }, true);
  if (res.ok) {
    if (x === undefined) { const b = el.primary.getBoundingClientRect(); x = b.left + b.width / 2 + (Math.random() - .5) * 90; y = b.top; floaterAbove(x, y, res.gain); }
    else floater(x + (Math.random() - .5) * 24, y, '+' + fmt(res.gain, true));
    sound('gather');
    if (V.res.plankton >= 10) done('hold');
    render();
  }
}
function floaterAbove(x, y, gain) {
  const s = el.scene.getBoundingClientRect();
  floater(x, Math.min(y, s.bottom - 6), '+' + fmt(gain, true));
}
let holdTimer = null;
function startHold(x, y) {
  stopHold();
  gather(x, y);
  holdTimer = setInterval(() => gather(x, y), 200);
}
function stopHold() { clearInterval(holdTimer); holdTimer = null; }
for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, stopHold);
el.water.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('button, #current')) return;
  startHold(e.clientX, e.clientY);
});
el.water.addEventListener('pointerleave', stopHold);
el.primary.addEventListener('pointerdown', e => { if (e.button === 0 && el.primary.dataset.mode === 'gather') startHold(); });
el.primary.addEventListener('pointerleave', stopHold);
el.primary.addEventListener('contextmenu', e => e.preventDefault());
el.water.addEventListener('contextmenu', e => e.preventDefault());
el.primary.addEventListener('click', e => {
  const mode = el.primary.dataset.mode;
  if (mode === 'gather') { if (e.detail === 0) gather(); }
  else if (mode === 'sediment') { done('sediment'); if (V.settings.confirm) openDialog('sediment'); else doSediment(); }
  else if (mode === 'emerge') openDialog('emerge');
  else if (mode === 'template') { ui.override = {}; openDialog('template'); }
  else { ui.moveFrom = null; render(); }
});
el.undo.addEventListener('click', undo);
function undo() { if (run({ type: 'undo' }).ok) { sound('plant'); toast('Deshecho.'); render(); } }
el.panelclose.addEventListener('click', closePanel);

function selectCell(r, c) {
  ui.focus = [r, c];
  if (ui.moveFrom) {
    const from = ui.moveFrom;
    ui.moveFrom = null;
    if ((from[0] !== r || from[1] !== c) && run({ type: 'move', from, to: [r, c] }).ok) { sound('plant'); restart(cellEl(r, c), 'pop'); }
    render();
    return;
  }
  const q = colony(r, c);
  if ((ui.panel === 'pick' || ui.panel === 'colony') && ui.cell[0] === r && ui.cell[1] === c && !desktop.matches) { closePanel(); return; }
  ui.cell = [r, c];
  if (q) done('level'); else done('neighbor' === el.coach.dataset.step ? 'neighbor' : null);
  openPanel(q ? 'colony' : 'pick');
}
el.reef.addEventListener('click', e => {
  const b = e.target.closest('.cell');
  if (b) selectCell(+b.dataset.r, +b.dataset.c);
});
function plantSelected() {
  const [r, c] = ui.cell;
  if (run({ type: 'plant', sp: ui.pickSp, r, c }).ok) {
    sound('plant'); done('plant');
    if (desktop.matches) openPanel('colony'); else closePanel();
    restart(cellEl(r, c), 'pop');
    cellEl(r, c)?.focus();
  }
}

function doSediment() {
  const before = view(state).sediment;
  closeDialog();
  const finish = () => {
    if (!state || !run({ type: 'sediment' }).ok) return;
    closePanel();
    const first = before.preview[0];
    toast(`${first ? speciesArt(first.sp, 3, { fossil: true }) : ''}<div><b>${before.preview.length === 1 ? 'Un fósil nuevo' : before.preview.length + ' fósiles nuevos'} bajo el arrecife</b>+${fmt(before.gainFossils)} fósiles para el árbol</div>`, true);
    save(); render();
  };
  sound('sink');
  if (calm()) { finish(); return; }
  const sink = document.createElement('div');
  sink.id = 'sink';
  sink.innerHTML = '<div class="silt"></div><p>El arrecife se vuelve piedra</p><small>toca para saltar</small>';
  document.body.append(sink);
  let fired = false;
  const mid = () => { if (!fired) { fired = true; finish(); } };
  const t1 = setTimeout(mid, 1300), t2 = setTimeout(() => sink.remove(), 2400);
  sink.addEventListener('click', () => { clearTimeout(t1); clearTimeout(t2); mid(); sink.remove(); });
}

const DO = {
  tab: b => { const t = b.dataset.tab; if (ui.panel === t && !desktop.matches) closePanel(); else openPanel(t); if (t === 'tree') done('tree'); },
  choose: b => { ui.pickSp = b.dataset.sp; render(); },
  plant: plantSelected,
  level: b => { const [r, c] = ui.cell, n = b.dataset.n === 'max' ? 'max' : +b.dataset.n; if (run({ type: 'level', r, c, n }).ok) { sound('level'); restart(cellEl(r, c), 'pop'); render(); } },
  move: () => { ui.moveFrom = [...ui.cell]; closePanel(); toast('Toca la celda de destino.'); },
  remove: () => { const [r, c] = ui.cell; if (run({ type: 'remove', r, c }).ok) { closePanel(); toast('Arrancada. Puedes deshacer.'); } },
  levelAll: () => { if (run({ type: 'levelAll' }).ok) { sound('level'); for (const x of allCells()) if (x.q) restart(cellEl(x.r, x.c), 'pop'); render(); } },
  saveTemplate: () => { if (run({ type: 'saveTemplate' }).ok) { toast('Diseño guardado.'); render(); } },
  expand: b => { if (run({ type: 'expand', axis: b.dataset.axis }).ok) { sound('good'); render(); } },
  buyFossil: b => { if (run({ type: 'buyFossil', id: b.dataset.id }).ok) { sound('good'); render(); } },
  buySap: b => { if (run({ type: 'buySap', id: b.dataset.id }).ok) { sound('good'); render(); } },
  current: b => { if (run({ type: 'current', choice: +b.dataset.choice }).ok) { sound('good'); render(); } },
  toggle: b => { run({ type: 'setting', key: b.dataset.set, value: !state.settings[b.dataset.set] }); sound('level'); render(); },
  pref: b => { prefs[b.dataset.set] = !prefs[b.dataset.set]; savePrefs(); render(); },
  dlg: b => { ui.override = {}; openDialog(b.dataset.dlg); },
  closedlg: closeDialog,
  sediment: doSediment,
  applyTemplate: () => { if (run({ type: 'applyTemplate', override: { ...ui.override } }).ok) { sound('plant'); closeDialog(); for (const x of allCells()) if (x.q) restart(cellEl(x.r, x.c), 'pop'); } else closeDialog(); },
  emerge: b => { if (run({ type: 'emerge', sea: b.dataset.sea }).ok) { closeDialog(); sound('good'); toast(`${islandArt()}<div><b>Ha nacido una isla</b>Empieza un mar nuevo</div>`, true); closePanel(); save(); } },
  export: () => { const io = $('io'); io.value = serialize(state); io.select(); ui.note = 'Este texto es tu partida. Cópialo y guárdalo.'; render(); },
  copy: async () => {
    const io = $('io');
    if (!io.value) io.value = serialize(state);
    try { await navigator.clipboard.writeText(io.value); ui.note = 'Copiado.'; }
    catch { io.focus(); io.select(); ui.note = 'No se pudo copiar: el texto queda seleccionado, cópialo a mano.'; }
    render();
  },
  import: () => {
    const s = deserialize($('io').value.trim());
    if (!s) { ui.note = 'Ese texto no es una partida válida.'; render(); return; }
    backup();
    adopt(s);
    ui.note = 'Partida importada.';
    save(); render();
  },
  reset: () => {
    if (!ui.resetArm) { ui.resetArm = true; render(); return; }
    ui.resetArm = false;
    backup();
    adopt(newGame(Date.now() >>> 0));
    prefs.coach = {}; prefs.tabs = {}; delete prefs.ending; savePrefs();
    closePanel(); save();
  },
  resume: b => {
    const theirs = cloud.pending;
    if (!theirs) { closeDialog(); return; }
    cloud.pending = null;
    cloud.text = theirs.rec.text;                   // ya se preguntó: esta copia se puede sustituir
    cloud.ready = true;
    cloud.last = 0;
    closeDialog();
    if (b.dataset.which === 'cloud') { backup(); adopt(theirs.state, theirs.rec.savedAt); }
    save();
  },
  showBad: () => showBad(),
  copyBad: async b => {
    const io = $('bad' + b.dataset.i);
    try { await navigator.clipboard.writeText(io.value); b.textContent = 'Copiado'; }
    catch { io.focus(); io.select(); b.textContent = 'Cópiala a mano'; }
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (b && !b.disabled && state) DO[b.dataset.do]?.(b);
});
document.addEventListener('change', e => {
  if (e.target.id === 'notation') { run({ type: 'setting', key: 'notation', value: e.target.value }); e.target.dataset.value = e.target.value; render(); }
  else if (e.target.dataset.col !== undefined) { ui.override[e.target.dataset.col] = e.target.value; e.target.dataset.value = e.target.value; render(); }
});
el.dlg.addEventListener('cancel', e => { e.preventDefault(); if (ui.dlg !== 'conflict') closeDialog(); });
// Un segundo Escape cierra el diálogo aunque se cancele: el conflicto vuelve a abrirse.
el.dlg.addEventListener('close', () => { if (ui.dlg === 'conflict' && !el.dlg.open) el.dlg.showModal(); });

document.addEventListener('keydown', e => {
  if (!state || e.target.matches('textarea, select, input')) return;
  if (ui.dlg) return;
  if (e.key === 'Escape') { if (ui.moveFrom) { ui.moveFrom = null; render(); } else if (ui.panel) closePanel(); return; }
  if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || e.key === 'u') { e.preventDefault(); undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const cell = e.target.closest?.('.cell');
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (step && (cell || e.target === document.body)) {
    e.preventDefault();
    const { rows, cols } = V.grid;
    if (cell) ui.focus = [Math.max(0, Math.min(rows - 1, +cell.dataset.r + step[0])), Math.max(0, Math.min(cols - 1, +cell.dataset.c + step[1]))];
    render();
    cellEl(...ui.focus)?.focus();
    return;
  }
  const n = +e.key;
  if (n >= 1 && n <= 9) {
    if (ui.panel === 'pick') { const s = V.species.filter(s => s.unlocked)[n - 1]; if (s) { ui.pickSp = s.id; render(); el.panelfoot.querySelector('button:not(:disabled)')?.focus(); } }
    else if (ui.panel === 'colony' && n <= 3) el.panelfoot.children[n - 1]?.click();
  }
});

/* ---------- guardado ---------- */
const progressOf = s => s.islands.length * 1e12 + s.stats.sedTotal * 1e8 + Math.floor(s.t);
const DEV = 'sedimento.dev', TAB = 'sedimento.tab', BAD = 'sedimento.ilegible';
const me = Math.random().toString(36).slice(2) + Date.now().toString(36);     // esta pestaña
const dev = store.get(DEV) || (store.set(DEV, me), me);                       // este dispositivo
// savedAt es el instante hasta el que el estado está simulado (`last`), no la hora de escribirlo:
// así el siguiente arranque abona justo el hueco que falta, una sola vez.
const record = () => ({ text: serialize(state), savedAt: last, progress: progressOf(state) });
function parseRecord(raw) {
  try {
    const r = JSON.parse(raw);
    const s = r && deserialize(r.text);
    return s ? { ...r, savedAt: Number.isFinite(r.savedAt) ? r.savedAt : Date.now(), progress: progressOf(s), state: s } : null;
  } catch { return null; }
}

/* Partidas ilegibles: su texto se aparta en otra clave antes de que nada lo sustituya. */
const badKey = i => i ? BAD + '.' + (i + 1) : BAD;
function stash(raw) {
  for (let i = 0; i < 50; i++) {
    const old = store.get(badKey(i));
    if (old === raw) return true;
    if (old === null) return store.set(badKey(i), raw);
  }
  return false;
}
function badSaves() {
  const out = [];
  for (let i = 0; i < 50 && store.get(badKey(i)) !== null; i++) out.push(store.get(badKey(i)));
  return out;
}
function showBad() {
  if (ui.dlg === 'unreadable') return;
  openDialog('unreadable', '<h2 id="dlgtitle">Hay una partida que no se puede leer</h2><p>No se ha borrado. Copia su texto y guárdalo: puede que una versión más nueva del juego lo entienda.</p>' +
    badSaves().map((raw, i) => `<textarea id="bad${i}" readonly aria-label="Texto de la partida ilegible" style="width:100%;min-height:90px">${esc(raw)}</textarea><div class="btn-row"><button type="button" class="btn" data-do="copyBad" data-i="${i}">Copiar</button></div>`).join('') +
    '<div class="btn-row"><button type="button" class="btn main" data-do="closedlg">Seguir</button></div>');
}

const SAVED_HERE = 'Se guarda en este dispositivo cada 10 segundos.';
const SAVED_BOTH = 'Guardado en este dispositivo y en la nube.';
let localFail = false, keepRaw = false;       // keepRaw: no se pudo apartar lo ilegible, así que no se escribe encima
const saveNote = () => localFail ? 'No se puede guardar en este dispositivo. Exporta tu partida y guarda el texto.' : cloud.note;
let lastBackup = 0;
function backup() {
  const old = store.get(KEY);
  if (!old) return;
  if (parseRecord(old)) store.set(BAK, old);
  else if (!stash(old)) keepRaw = true;
}
function writeLocal() {
  const now = Date.now();
  if (Math.abs(now - lastBackup) > 60000) { backup(); lastBackup = now; }
  const ok = !keepRaw && store.set(KEY, JSON.stringify({ ...record(), tab: me }));
  if (!ok && !localFail) toast('No se pudo guardar. Exporta tu partida en Ajustes.');
  localFail = !ok;
}
function save() {
  if (!state || !mine) return;
  const o = owner();
  if (o && o.id !== me) { yieldTab(); return; }
  writeLocal();
  cloudSync();
}

/* ---------- nube ---------- */
// Todo el acceso a la nube está en este par de funciones.
async function cloudDoc() {
  const db = await window.claude?.use?.('db');
  const user = await window.claude?.use?.('user');
  if (!db || !user) return null;
  const id = await user.id();
  return id ? db.doc('data/users/' + id + '/save') : null;
}
const within = p => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('sin respuesta')), 15000))]);
// undefined: no hay nube. false: hay, pero falló. null: aún no hay copia.
async function cloudLoad() {
  try {
    const ref = await within(cloudDoc());
    if (!ref) return undefined;
    const snap = await within(ref.get());
    return snap.exists ? snap.data() : null;
  } catch { return false; }
}
async function cloudSave(rec) {
  try { const ref = await within(cloudDoc()); if (!ref) return false; await within(ref.set({ text: rec.text, savedAt: rec.savedAt, progress: rec.progress, dev })); return true; }
  catch { return false; }
}

// text: la copia de la nube que conocemos (la última escrita, leída o resuelta); solo esa se sustituye sin mirar.
const newCloud = () => ({ ready: false, busy: false, failed: false, last: 0, text: null, pending: null, note: SAVED_HERE });
let cloud = newCloud();
function cloudFail(c) {
  c.note = 'No se pudo usar la nube; tu partida sigue en este dispositivo. Exporta una copia por si acaso.';
  if (!c.failed) toast('Sin guardado en la nube. Puedes exportar tu partida en Ajustes.');
  c.failed = true;
}
function cloudOk(c) { c.failed = false; c.note = SAVED_BOTH; }
async function cloudSync() {
  const c = cloud;                                   // si la sesión cambia, `c` deja de ser la actual
  if (!c.ready || c.busy || Math.abs(Date.now() - c.last) < 60000) return;
  if (serialize(state) === c.text) return;
  c.busy = true;
  c.last = Date.now();
  try {
    const remote = await cloudLoad();                // se relee siempre antes de escribir
    if (c !== cloud || !state || remote === undefined) return;
    if (remote === false) { cloudFail(c); return; }
    if (remote && remote.text !== c.text) {
      const theirs = deserialize(remote.text);
      if (!theirs) { c.ready = false; c.note = 'La copia de la nube no se puede leer; no se toca.'; return; }
      if (remote.dev !== dev || progressOf(theirs) > progressOf(state)) { askConflict(theirs, remote); return; }
    }
    const rec = record();
    const ok = await cloudSave(rec);
    if (c !== cloud) return;
    if (ok) { c.text = rec.text; cloudOk(c); } else cloudFail(c);
  } finally { c.busy = false; }
}
function askConflict(theirs, remote) {
  cloud.ready = false;
  cloud.pending = { state: theirs, rec: remote };
  const card = (which, name, s, when) => `<button type="button" class="item nothumb" data-do="resume" data-which="${which}"><span><b>${name}</b><p>islas: ${s.islands.length}, sedimentaciones: ${s.stats.sedTotal}, fondo a ${Math.round(s.depth)} m, ${dur(s.t)} de juego.</p><p>Guardada ${new Date(when).toLocaleString('es')}</p></span><span class="side"><strong>Usar</strong></span></button>`;
  openDialog('conflict', `<h2 id="dlgtitle">Hay dos partidas distintas</h2><p>Elige con cuál seguir. La otra se sustituirá.</p><div class="list">${card('local', 'En este dispositivo', state, last)}${card('cloud', 'En la nube', theirs, remote.savedAt)}</div>`);
}
async function cloudMerge(local) {
  const c = cloud;
  const remote = await cloudLoad();
  if (c !== cloud || !state || remote === undefined) return;   // sin nube: no se escribe nunca sin haber leído
  if (remote === false) { cloudFail(c); return; }
  cloudOk(c);
  const theirs = remote && deserialize(remote.text);
  if (!theirs) { c.ready = !remote; if (remote) c.note = 'La copia de la nube no se puede leer; no se toca.'; return; }
  const rp = progressOf(theirs);
  const before = local || { savedAt: 0, progress: 0 };
  const accept = () => { c.text = remote.text; c.ready = true; };
  if (remote.text === before.text) { accept(); return; }
  const cloudNewer = remote.savedAt > before.savedAt;
  const nowP = progressOf(state);
  // más reciente y sin menos islas ni sedimentaciones que lo de aquí: se adopta y se abona el tiempo pasado
  if (cloudNewer && (!local || (rp >= before.progress && Math.floor(rp / 1e8) >= Math.floor(nowP / 1e8)))) {
    backup(); accept(); adopt(theirs, remote.savedAt); toast('Partida recuperada de la nube.'); return;
  }
  if (!cloudNewer && Math.min(nowP, before.progress) >= rp) { accept(); return; }
  askConflict(theirs, remote);
}

/* ---------- una sola pestaña ---------- */
// Web Locks si se puede; si no, un latido en localStorage. TAB dice además quién fue el último en jugar.
let mine = false, release = null, noLocks = !navigator.locks;
const STALE = 75000;                                  // las pestañas ocultas pueden latir solo una vez por minuto
const owner = () => { try { return JSON.parse(store.get(TAB)); } catch { return null; } };
const mark = (at = Date.now()) => store.set(TAB, JSON.stringify({ id: me, at }));
const sleep = ms => new Promise(res => setTimeout(res, ms));
function lock(options, ms) {
  return new Promise(res => {
    let held = false;
    const abort = new AbortController(), timer = ms && setTimeout(() => abort.abort(), ms);
    navigator.locks.request(TAB, ms ? { ...options, signal: abort.signal } : options, () => {
      held = true; clearTimeout(timer); res(true);
      return new Promise(done => { release = done; });
    }).catch(e => {
      clearTimeout(timer);
      if (held) { release = null; yieldTab(); return; }   // otra pestaña se lo quedó
      if (e.name !== 'AbortError') noLocks = true;
      res(false);
    });
  });
}
async function claim(force) {
  if (!noLocks) {
    if (force) mark();                                // avisa a la otra para que guarde y suelte
    let ok = await lock({}, force ? 1500 : 600);
    if (!ok && force && !noLocks) ok = await lock({ steal: true });
    if (!noLocks) { if (ok) mark(); return ok; }
  }
  const o = owner(), alive = !!o && o.id !== me && Date.now() - o.at < STALE;
  if (alive && !force) return false;
  mark();
  if (alive) await sleep(500);                        // margen para que la otra guarde
  return !owner() || owner().id === me;
}

const elsewhere = document.createElement('div');
elsewhere.id = 'elsewhere';
elsewhere.hidden = true;
elsewhere.setAttribute('role', 'alertdialog');
elsewhere.setAttribute('aria-labelledby', 'elsewheretitle');
elsewhere.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:auto;padding:24px;background:#04181c;color:#e8f4f0;text-align:center';
elsewhere.innerHTML = '<div style="max-width:30em;margin:20vh auto 0"><h2 id="elsewheretitle">El arrecife está abierto en otra pestaña</h2><p>Para no mezclar partidas, solo una pestaña juega y guarda.</p><p><button type="button" class="btn main">Jugar aquí</button></p></div>';
document.body.append(elsewhere);
function showElsewhere(on) {
  elsewhere.hidden = !on;
  el.app.inert = on;
  if (on) elsewhere.querySelector('button').focus();
}
function yieldTab() {
  if (!mine) return;
  mine = false;
  if (state) {
    if (loop) step();
    // Se entrega lo jugado, salvo que la nueva pestaña ya haya guardado lo suyo.
    let by = null;
    try { by = JSON.parse(store.get(KEY))?.tab; } catch { /* copia ilegible */ }
    if (!by || by !== owner()?.id) writeLocal();
  }
  stop(); stopHold();
  state = null; V = null; cloud = newCloud();
  queue = []; ui.dlg = null;
  if (el.dlg.open) el.dlg.close();
  $('sink')?.remove();
  release?.(); release = null;
  showElsewhere(true);
}
window.addEventListener('storage', e => { if (e.key === TAB && mine && owner() && owner().id !== me) yieldTab(); });
elsewhere.querySelector('button').addEventListener('click', async e => {
  const b = e.currentTarget;
  b.disabled = true;
  if (await claim(true)) await play();
  b.disabled = false;
});

/* ---------- tiempo ---------- */
let last = Date.now(), loop = null;
// `at`: instante hasta el que llega el estado adoptado; lo que falte hasta ahora se abona aquí.
function adopt(s, at = Date.now()) {
  state = s;
  V = null; lastLog = null; lastTide = null; shape = ''; previewCache = {};
  ui.moveFrom = null; ui.override = {}; ui.pickSp = null;
  queue = queue.filter(q => q[0] !== 'offline');
  if (ui.dlg === 'offline') closeDialog();
  last = at;
  render();
  step();
  render();
}
function elapse(seconds) {
  if (!(seconds > 0)) return;
  if (seconds > 60) {
    const sum = offline(state, seconds);
    showOffline(sum);
  } else tick(state, seconds);
}
function showOffline(sum) {
  const g = sum.gained || {};
  const rows = [['plankton', g.plankton, 'plancton'], ['calcium', g.calcium, 'calcio'], ['fossils', g.fossils, 'fósiles']].filter(r => r[1] >= 1);
  openDialog('offline', `<h2 id="dlgtitle">Mientras no estabas</h2><p>Pasaron ${dur(sum.seconds)} y tu arrecife siguió creciendo.</p><div class="gains">${rows.map(([k, n, name]) => `<span>${ICONS[k]}+${fmt(n)} ${name}</span>`).join('') || '<span>Nada nuevo: planta algo para producir.</span>'}</div>${(sum.events || []).map(t => `<p class="note">${esc(t)}</p>`).join('')}<div class="btn-row"><button type="button" class="btn main" data-do="closedlg" autofocus>Seguir</button></div>`);
}
function step() {
  const now = Date.now();
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  elapse(dt);
}
let frame = 0, lastPaint = 0;
function start() {
  stop();
  loop = setInterval(() => {
    step();
    // La lógica va a 10 Hz; el pintado, como mucho a 5 Hz y alineado con el fotograma.
    if (Date.now() - lastPaint >= 190 && !frame) frame = requestAnimationFrame(() => { frame = 0; lastPaint = Date.now(); render(); });
  }, 100);
}
function stop() { clearInterval(loop); loop = null; }
document.addEventListener('visibilitychange', () => {
  if (!state) return;
  if (document.hidden) { step(); save(); stop(); stopHold(); }
  else { step(); render(); start(); }
});
window.addEventListener('pagehide', () => {
  if (!state) return;
  if (loop) step();
  save();
  if (mine && noLocks && owner()?.id === me) mark(0);   // libre para quien venga
});
window.addEventListener('pageshow', e => { if (e.persisted && mine) { if (owner() && owner().id !== me) yieldTab(); else mark(); } });
let resizing = 0;
window.addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { el.ground._h = null; layout(); render(); }); });
desktop.addEventListener('change', () => { if (!desktop.matches && ui.panel === 'reef') ui.panel = null; syncSheet(); });

/* ---------- arranque ---------- */
function loadLocal() {
  let found = null, bad = false;
  keepRaw = false;
  for (const key of [KEY, BAK]) {
    const raw = store.get(key);
    if (!raw) continue;
    const r = parseRecord(raw);
    if (r) found = found || r;
    else { bad = true; if (!stash(raw)) keepRaw = true; }
  }
  return { local: found, bad };
}
let handedOver = false;
async function play() {
  mine = true;
  cloud = newCloud();
  let { local, bad } = loadLocal();
  const hot = window.claude?.hot;
  if (!handedOver && hot?.ready) {
    handedOver = true;
    try {
      const data = await Promise.race([new Promise((res) => hot.ready(res)), new Promise(res => setTimeout(res, 1500))]);
      const text = data?.save ?? hot.data?.save, at = data?.savedAt ?? hot.data?.savedAt;
      const s = text && deserialize(text);
      // El relevo gana si no es más viejo que lo guardado.
      const newer = s && (!local || (Number.isFinite(at) ? at >= local.savedAt : progressOf(s) >= local.progress));
      if (newer) local = { text, state: s, savedAt: Number.isFinite(at) ? at : local?.savedAt ?? Date.now(), progress: progressOf(s) };
    } catch { /* sin relevo */ }
  }
  if (!mine) return;                                   // otra pestaña se adelantó
  showElsewhere(false);
  if (desktop.matches) ui.panel = 'reef';
  syncSheet();
  const snapshot = local && { text: local.text, savedAt: local.savedAt, progress: local.progress };
  if (local) adopt(local.state, local.savedAt); else adopt(newGame(Date.now() >>> 0));
  if (bad) showBad();
  start();
  writeLocal();
  cloudMerge(snapshot);
}
async function boot() {
  try { prefs = { ...prefs, ...JSON.parse(store.get(PREFS) || '{}') }; } catch { /* preferencias dañadas */ }
  el.panelclose.innerHTML = ICONS.close;
  el.undo.innerHTML = ICONS.undo;
  el.particles.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${20 + (i * 53) % 80}%;animation-duration:${9 + (i % 7) * 2}s;animation-delay:-${i * 1.3}s"></i>`).join('');
  window.claude?.hot?.snapshot?.(() => (state ? { save: serialize(state), savedAt: last } : { save: '' }));
  if (await claim(false)) await play();
  else showElsewhere(true);
  setInterval(save, 10000);
  setInterval(() => { if (mine && noLocks) { if (owner() && owner().id !== me) yieldTab(); else mark(); } }, 2000);
  if (new URLSearchParams(location.search).get('debug') === '1') {
    window.__sed = {
      get state() { return state; },
      act(a) { const r = act(state, a); render(); return r; },
      view: () => view(state),
      advance(seconds) { let left = seconds; while (left > 0) { const d = Math.min(left, 30); tick(state, d); left -= d; } render(); }
    };
  }
}
boot();
