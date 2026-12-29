// Menú de prototipos. Cada juego es un módulo independiente en juegos/.
const menu = document.getElementById('menu'), game = document.getElementById('game'), salir = document.getElementById('salir');
const almacen = (id) => ({
  load() { try { return JSON.parse(localStorage.getItem('proto:' + id)); } catch { return null; } },
  save(x) { try { localStorage.setItem('proto:' + id, JSON.stringify(x)); } catch { /* sin almacenamiento */ } },
});
let cerrar = null;
for (const id of ['enjambre', 'excavar', 'rebote']) {
  import(`./juegos/${id}.js`).then(({ default: j }) => {
    const b = document.createElement('button');
    b.id = 'ir-' + id;
    b.style.cssText = `background:${j.fondo};order:${['enjambre', 'excavar', 'rebote'].indexOf(id) + 1}`;
    const c = document.createElement('canvas'), t = document.createElement('strong'), f = document.createElement('span');
    t.textContent = j.nombre; f.textContent = j.frase;
    b.append(c, t, f);
    b.onclick = () => { menu.hidden = true; game.hidden = salir.hidden = false; game.replaceChildren(); cerrar = j.mount(game, almacen(id)); };
    menu.append(b);
    j.portada?.(c);
  }).catch((e) => console.error(id, e));
}
salir.onclick = () => { cerrar?.(); cerrar = null; game.replaceChildren(); game.hidden = salir.hidden = true; menu.hidden = false; };
