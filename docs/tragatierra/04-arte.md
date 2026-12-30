# Arte de Tragatierra (`tragatierra/src/arte/`)

Galería: `tragatierra/arte-galeria.html` (`?s=id` una sección).

## Reglas
- Luz arriba a la izquierda; contorno grueso del propio color; sombra hacia ciruela, luz hacia crema.
- Premio **brilla**; piedra es **mate y angulosa**; gas es **burbuja que late**; peligro lleva **corona de picos** (`marcaPeligro`). Se lee en gris.
- Terreno de poco contraste; fondo aún más oscuro que el terreno.
- Cada personaje, una silueta: Mordi farolillos, Bolo cuerno en Y, Hilda casco y ocho patas, Zumbo alas, Perla branquias, Brasa cola en llama, Tictac llave, Nox alas con lunas.

## Funciones (todas en px CSS; `t` en segundos)
- `materiales.js`: `configura({escala})`, `vaciar()`, `sprite(clave,w,h,pintar)`, `estampa`, `pieza(g,path,o)`, `superficie(g,material,x,y,w,h,o)` (y `piedra/cristal/madera/metal`), `barra(g,x,y,w,h,v,color)`, `halo`, `estadisticas`.
- `personajes.js`: `personaje(g,x,y,tam,t,{id,ang,estado,mira,vel,giro,cola,sombra})` (`tam` ≈ 30; estados reposo, muerde, furia, dolor, feliz, habilidad); `retrato(g,x,y,tam,t,{id,estado,fondo})`; `silueta(g,x,y,tam,t,{id})`; `PERSONAJES`.
- `mundos.js` (ids huerto, cristal, panal, mar, fragua, reloj, luna, bostezo, o 1-8):
  - `pintaTerreno(q,mundo,{x0,y0,cols,filas,C,solido(c,r),dura(c,r),estrato(r)})` sobre lienzo de trozo; lo vacío queda transparente.
  - `pintaFondo(g,mundo,{w,h,camX,camY,t})` antes; `ambiente(g,mundo,{w,h,jx,jy,t,radio})` después.
  - `pintaCelda(g,mundo,tipo,xCentro,yCentro,C,t,n)`; tipos en `CELDAS`; `pintaRaiz(q,x,y,C,vecina)`; `mineral(g,mundo,x,y,C)`.
  - `enemigo(g,x,y,diam,t,{id,ang,vx,botin})`, `ENEMIGOS`; `guardian(g,x,y,ancho,t,{mundo,estado,herido,vida})`; `corazon(g,x,y,ancho,t,{mundo,despierto,progreso})`.
  - `generaMundo(n)` → id de planeta sin fin.

## Coste
- Fondo: ~12 `drawImage` por fotograma. Terreno: solo al repintar un trozo (unos ms); el motor debe cachearlo.
- Celdas: un sprite (más halo o picos si toca). Personaje: cuerpo cacheado (32 ángulos) y 20-60 trazos vivos.
- Caché con tope ~28 MB; texturas, 14 como máximo. Con `configura({escala:1.5})` baja memoria y relleno.
