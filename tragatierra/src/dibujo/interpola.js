// El motor avanza a 60 pasos fijos; la pantalla, a lo que dé (30, 40, 90, 120). Entre paso y paso se dibuja
// lo que se mueve en su punto intermedio y después se devuelve a su sitio: el estado no cambia.
export function creaInterpola() {
  let tocados = 0;
  const lista = [];
  const guarda = (o) => { o._px = o.x; o._py = o.y; o._pa = o.ang; };
  const mezcla = (o, f) => {
    if (o._py === undefined) return;
    // un salto (atajo, reaparición) no se desliza
    if (Math.abs(o.y - o._py) > 4 || (o.x !== undefined && Math.abs(o.x - o._px) > 4)) return;
    lista[tocados++] = o; o._cx = o.x; o._cy = o.y; o._ca = o.ang;
    if (o.x !== undefined) o.x = o._px + (o.x - o._px) * f;
    o.y = o._py + (o.y - o._py) * f;
    if (typeof o.ang === 'number' && typeof o._pa === 'number') o.ang = o._pa + Math.atan2(Math.sin(o.ang - o._pa), Math.cos(o.ang - o._pa)) * f;
  };
  const cada = (V, extra, fn, f) => {
    fn(V.J, f);
    for (const o of V.aliados) fn(o, f);
    for (const o of V.ents) fn(o, f);
    for (const o of V.fis.rocas) if (o.v) fn(o, f);
    for (const o of extra) fn(o, f);
  };
  return {
    antes(V, extra) { cada(V, extra, guarda); },
    pon(V, extra, f) { if (f < 1) cada(V, extra, mezcla, f); },
    quita() {
      while (tocados) { const o = lista[--tocados]; if (o._cx !== undefined) o.x = o._cx; o.y = o._cy; if (o._ca !== undefined) o.ang = o._ca; }
    },
  };
}
