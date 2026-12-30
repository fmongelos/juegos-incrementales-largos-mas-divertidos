# Cómo añadir contenido

Todo vive en `tragatierra/src/datos/` y se registra en su `index.js`. No se toca el motor. Celdas en unidades de rejilla (15 columnas; fila = metros).

## Ganchos y `ctx`
Ganchos (`ganchos`; en mundos `regla` o lista `reglas`): `alIniciar(ctx,yo)`, `porPaso(ctx,yo,dt)`, `alRomper(ctx,yo,c,r,id,quien)`, `alGema(ctx,yo,c,r,base)`, `alGolpe(ctx,yo,seg,fuente)`→segundos, `alEstrato(ctx,yo,i)`, `alImpulso`, `alMoverse(ctx,yo,dx,dy)`, `alCofre(ctx,yo,tipo,x,y)`.

`ctx`: `J` (x, y, ang, e, rad, escudo), `st`, `V`, `azar`; `leer/celda/pon/rompe/muerde/busca/atrae`; `energia`, `dano`, `gana`, `mineral`; `impulsa({clave,seg,vel,rad,fuerza,fijo})`; `crea(tipo,x,y)`, `tiraRoca(c,r,id)`, `acelera(f)`, `rebota(x,y)`, `tiempo(seg)`, `tiraGuardian()`; `chispas`, `texto`, `sacude`, `sonido`; `cuenta(k,n)`, `maximo(k,v)`.

`mods(st,nivel)` cambia estadísticas (ver `statsBase`). El motor limita `valor` (x8) y lo que comen los aliados (35 %). El dinero temporal va en `st.bono`.

## Mundo (`mundos/x.js`, registrar en `mundos/index.js`)
```js
export default { id:'x', nombre:'X', profundo:480, paleta, mineral:{id:'cuarzo',nombre:'Cuarzo',color:'#8ff'},
  hallazgos:['a','b','c'], estratos:[{d:0,n:'Uno',tierra:[c,c,c],dura,hondo,gema,g2,val:1,hp:1,gasto:1,rocas:3}],
  celdas:{ barro:{hp:.1, alMorder(ctx,c,r){ return false; }, pinta(g,x,y,lado,vecina){}} },
  enemigos:[{id:'bicho', r:.6, porPaso(ctx,e,dt){}, alTocar(ctx,e){ e.vivo=false; }, alRoca(ctx,e){}}],
  guardian:{id, nombre, r:2, filas:24, porPaso, alTocar /* ctx.tiraGuardian() */}, regla:{}, genera(){}, atajos:[] };
```
`genera(gen)` (del mundo y de cada estrato) recibe `ci, ri, pon, disco, veta, linea, aparece`. Además: `recomienda:40` (mejoras con las que el guardián es justo), `elite:'idEnemigo'` (presa dorada), `requiere:{corazon:'huerto'}`, `guarda(ctx,c,r)` para cofres, `guardian.pista(ctx,g)` para bots. Celdas: `cae`, `rompeAlCaer`, `golpe`. Mundo generado: `datos.generaMundo(id)` devuelve este mismo objeto.

## Personaje (`personajes.js`)
```js
{ id, nombre, pasivo, mods(st,n){}, desventaja:{texto, mods(st){}},
  habilidad:{id, nombre, desc, carga:40 /* gemas */, usa(ctx){}}, ganchos:{}, talentos:[{id,nombre,desc,mods}] }
```
## Aliado (`aliados.js`)
```js
{ id, nombre, color, funcion, porPaso(ctx,yo,dt){ yo.x=ctx.J.x; ctx.muerde(yo.x,yo.y,1,dt,'aliado'); },
  formas:[{id, nivel:5, nombre, desc, mods(st){}}] }
```
Se consigue con un premio `{huevo:id}`.

## Mutación y evolución (`mutaciones.js`)
`{id, nombre, desc, color, mods?, ganchos?, alElegir?}`; la evolución añade `requiere:[idA,idB]`.

## Misión (`misiones/x.js`)
```js
{ id, mundo:'x', tipo:'secundaria', nombre, dificultad:2, ganchos:{}, estrellas:[ /* 3 */
  {texto:'Caza 3', cuenta:'topos', meta:3, total:false, si:(c)=>c.golpes===0, premio:{gemas:100, fichas:1}} ] }
```
Contadores: prof, golpes, gemas, combo, frenesis, ambar, riesgo, impulsos, topos, guardian, corazon, cofres, o los tuyos.

## Más
- Nodo: `arbol.js`; cada nivel, ≥12 % visible.
- Pieza: `PIEZAS`, como un personaje (`mods`, `ganchos`).
- Permanente: `FUENTES_BONOS.push((perfil,datos)=>({velocidad:.05}))`; tipos en `motor/bonos.js`.
- Cofre: poner `cofre_madera|hierro|cristal|corazon`.
- Sello: `sellos.js`, `{id, premio:.25, mods, ganchos}`.

## Eventos, interfaz y arte
`viaje.bus.on(evento, fn)`: rompe, gema, golpe, estrato, mutacion, evoluciona, cofre, huevo, estrella, fin…

Pantalla: `ui/x.js` con `monta(raiz, app, extra)`; `app` da `perfil, datos, abrir, viajar, compra, cambia`. Lógica en `meta/progreso.js`; números con `fmt`.

Arte opcional: `personajes.personaje`, `aliados.aliado`, `mundos.enemigo/guardian/corazon/pintaRaiz`.

Pruebas: `npm test`, `npm run economia`, `npm run movil`; `#debug` → `window.__tt`.

## Escenas
`datos/escenas.js`: seis o más por mundo, dibujadas en 13 columnas; salen tres por viaje y no repiten en el siguiente.
`e('mi-camara', ['  ddd  ', '  dCd  '], [[2, 0]])` (mapa y bichos). Nada de piedra madre en horizontal: atrapa.
