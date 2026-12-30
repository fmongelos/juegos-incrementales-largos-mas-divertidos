// Verbos que comparten piezas y conjuntos. Solo usan el ctx del motor; ninguno añade explosiones ni sube lo que paga una celda.
export const delante = (ctx, d) => [ctx.J.x + Math.cos(ctx.J.ang) * d, ctx.J.y + Math.sin(ctx.J.ang) * d];
export const lado = (ctx, s, d) => [ctx.J.x - Math.sin(ctx.J.ang) * d * s, ctx.J.y + Math.cos(ctx.J.ang) * d * s];
// Mueve al jugador un poco sin atravesar lo irrompible.
export function libre(ctx, dx, dy) {
  const J = ctx.J, x = Math.max(0.6, Math.min(ctx.COLS - 0.6, J.x + dx)), y = Math.max(1.2, J.y + dy);
  if (!ctx.solida(x, y)) { J.x = x; J.y = y; }
}
// true en el paso en que se suelta y se vuelve a tocar en menos de 0,35 s.
export function dobleToque(ctx, yo, dt) {
  const d = ctx.V.dedo.activo;
  yo.fuera = d ? yo.fuera || 0 : (yo.fuera || 0) + dt;
  const si = d && yo.fuera > 0 && yo.fuera < 0.35 && yo.antes === false;
  if (d) yo.fuera = 0;
  yo.antes = d;
  return si;
}
const roca = (ctx, x, y) => ctx.leer(Math.floor(x), Math.floor(y)) === 'roca';
export function saltaRoca(ctx, yo, dt, largo) {
  yo.cd = (yo.cd || 0) - dt;
  const [x, y] = delante(ctx, ctx.J.rad + 0.4);
  yo.empuje = roca(ctx, x, y) ? (yo.empuje || 0) + dt : 0;
  if (yo.empuje > 0.2 && yo.cd <= 0) {
    yo.empuje = 0; yo.cd = 3; libre(ctx, Math.cos(ctx.J.ang) * largo, Math.sin(ctx.J.ang) * largo); ctx.J.inv = Math.max(ctx.J.inv, 0.5);
    ctx.chispas(ctx.J.x, ctx.J.y, '#ff9a6a', 14, 9); ctx.sonido('habilidad');
  }
}
export function empujaRoca(ctx, abajo) {
  const J = ctx.J, cx = Math.cos(J.ang), sy = Math.sin(J.ang);
  const c = Math.floor(J.x + cx * (J.rad + 0.5)), r = Math.floor(J.y + sy * (J.rad + 0.5));
  if (ctx.leer(c, r) !== 'roca') return;
  const dx = Math.abs(cx) > 0.5 ? Math.sign(cx) : 0, dy = !dx && abajo ? 1 : 0;
  if ((dx || dy) && ctx.leer(c + dx, r + dy) === 'vacio') { ctx.pon(c, r, 'vacio'); ctx.pon(c + dx, r + dy, 'roca'); }
  else if (abajo && ctx.leer(c - (Math.sign(cx) || 1), r) === 'vacio') { ctx.pon(c, r, 'vacio'); ctx.pon(c - (Math.sign(cx) || 1), r, 'roca'); }
}
// Come las gemas pegadas a la celda (hasta n). `yo.dentro` evita la recursión.
export function racimo(ctx, yo, c, r, n) {
  if (yo.dentro) return;
  yo.dentro = true;
  const pila = [[c, r]];
  while (pila.length && n > 0) {
    const [x, y] = pila.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (n > 0 && ctx.celda(x + dx, y + dy).gema && ctx.rompe(x + dx, y + dy, 'lejos')) { n--; pila.push([x + dx, y + dy]); }
  }
  yo.dentro = false;
}
export function frenaTopos(ctx, k, soloEnTunel = false, tipo = null) {
  for (const e of ctx.V.ents) {
    if (e.tipo === 'guardian' || (tipo && e.tipo !== tipo)) continue;
    if (e.px !== undefined && (!soloEnTunel || ctx.leer(Math.floor(e.x), Math.floor(e.y)) === 'vacio')) { e.x += (e.px - e.x) * k; e.y += (e.py - e.y) * k; }
    e.px = e.x; e.py = e.y;
  }
}
// Premios de conjunto, siempre a la vista: mineral (con tope por viaje), casco contra el siguiente golpe o un cofre.
export function pagaMineral(ctx, yo, tope) {
  if ((yo.pagado || 0) >= tope) return;
  yo.pagado = (yo.pagado || 0) + 1;
  ctx.mineral(1, ctx.J.x, ctx.J.y - 1, 'conjunto');
}
export function casco(ctx) {
  if (ctx.J.escudo >= 1) return;
  ctx.J.escudo = 1; ctx.texto(ctx.J.x, ctx.J.y - 1.5, '¡casco!', '#8df2ff', 19);
}
// Cada `cada` segundos rellena la celda que dejaste atrás.
export function cose(ctx, yo, dt, con, cada) {
  if ((yo.t = (yo.t || 0) + dt) < cada) return;
  const [x, y] = delante(ctx, -(ctx.J.rad + 2.2)), c = Math.floor(x), r = Math.floor(y);
  if (c >= 0 && c < ctx.COLS && r > 1 && ctx.leer(c, r) === 'vacio') { ctx.pon(c, r, con); yo.t = 0; }
}
