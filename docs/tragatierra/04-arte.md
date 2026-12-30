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

- `equipo.js`: `dibujaEquipo(g,x,y,tam,t,{conjunto,hueco,rareza,marco,bloqueada,nivel})`, `dibujaPieza(g,x,y,tam,conjunto,hueco)`, `personajeEquipado(...,{...,equipo:{dientes,coraza,linterna,amuleto}})`, `retratoEquipado`, `cofre(g,x,y,ancho,t,{tipo,estado,p})`, `registraConjuntos`, `conjuntoDe(id)`. Los 12 conjuntos: topo, raiz, hojalatero, granjero, despensa, madriguero, cazador, cantor, costurera, zangano, cerero, corona (vale cualquier id que los contenga). Rareza: marco (redondo, cuadrado, hexágono, muescas, estrella) y 1-5 colmillos.
- `aliados.js`: `aliado(g,x,y,tam,t,{id,ang,estado,formas,sombra})`, `huevo(g,x,y,tam,t,{mundo,estado})`, `ALIADOS`.
- `mascotas.js`: `mascota(g,x,y,tam,t,{id,estado,mx,sombra})`, `MASCOTAS`.
- `tenderos.js`, por capas: `puesto(g,x,y,w,h,t,{id})`, `tendero(g,x,y,tam,t,{id,estado})`, `mostrador(...)`. Ids: taller, nidal, mascotas, armeria, sastreria, bazar.
- `ruleta.js`: `ruleta(g,x,y,radio,t,{ang,sectores:[{tipo,p}],gana,encendido})`, `anguloDe(i,sectores)`. Cada sector mide su probabilidad. Tipos: gemas, mineral, mutacion, especial.
- `iconos.js`: `icono(g,id,x,y,tam,{gris,brillo})`, `IDS_ICONOS`, `MINERAL_DE`, `RAMA_DE`.

## Oscuridad (El Bostezo)
`ambiente(..., {celdas:[{tipo,x,y,C,n}]})` o `emisivo(g,mundo,tipo,x,y,C,t,n)` tras la sombra: gemas y peligros siguen visibles.

## Imágenes pintadas (`imagenes.js`)
Huecos: `portada`, `icono`, `madriguera`, `guardian_<mundo>`, `fondo_<mundo>`, `silueta_<personaje>`. Solo se pide lo que figure en `img/lista.json`; sin imagen o si falla, dibujo por código. Tope 24 MB.
- Ya automáticas: `guardian`, `silueta`, `pintaFondo`.
- Pantallas: `dibujaImagen(g,id,x,y,w,h,{modo:'cubrir'|'contener',alternativa,anclaY})`, `imagen(id)`, `precarga(ids)`, `alCargar(fn)` (repintar lienzos fijos y fondo horneado), `configuraImagenes({base,tope})`.
- Preparar: `python3 tragatierra/tools/preparar-imagen.py foto.jpg --ids guardian_huerto,guardian_cristal,guardian_panal`. Detecta fondo blanco, verde u oscuro; recorta, separa, comprime a WebP, actualiza la lista y deja hoja antes/después. Portada, icono, madriguera y fondos no se recortan. En fondo blanco, un hueco encerrado por el contorno no se vacía.

Mascotas: Copito (`pelusa`|`copito`) y Rastro (`miga`|`rastro`).

## Coste (medido sin GPU, CPU x4, 390x844 @2x)
- `pintaFondo`: azulejos opacos, 4-6 ms (el motor lo hornea una vez). `ambiente`: 6-7 ms; es lo primero que quitar si falta margen.
- `pintaTerreno`: trozo 15x6 ≈ 20 ms (40 con muchas cuevas), mordisco 4x3 ≈ 6 ms. Cachear en trozos y repintar fuera de la animación.
- Personaje ≈ 3,5 ms; 4 aliados y mascota ≈ 2 ms (fotogramas cacheados hasta 64 px).
- Caché con tope ~28 MB. `configura({escala:1.5})` baja memoria y relleno.
