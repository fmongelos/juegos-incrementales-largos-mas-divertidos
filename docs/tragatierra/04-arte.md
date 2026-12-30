# Arte de Tragatierra (`tragatierra/src/arte/`)

Galería: `tragatierra/arte-galeria.html` (`?s=id`).

## Reglas
- Luz arriba a la izquierda, contorno ciruela grueso, volumen blando, ojos grandes brillantes.
- Premio **brilla**; piedra **mate**; gas **burbuja que late**; peligro **corona de picos**.
- Terreno de poco contraste; fondo más oscuro.
- Personajes en tres cuartos, **nunca cabeza abajo**: `ang` inclina, desplaza cara y mirada, y el cuerpo va detrás.

## Funciones (px CSS; `t` en segundos)
- `materiales`: `configura({escala})`, `vaciar`, `sprite`, `pieza`, `superficie`, `barra`, `halo`.
- `personajes`: `personaje(g,x,y,tam,t,{id,ang,estado,mira,vel,cola,sombra})` (estados reposo, muerde, furia, dolor, feliz, habilidad; la cabeza mide ~1,1·tam), `retrato(...,{id,estado,fondo})`, `silueta`, `anclas(tam,ang,id)`.
- Piezas pintadas opcionales (C3/C4): `parte_<id>_<cabeza|cuerpo|cuerno|casco|collar|ala|pantalla>` en `img/lista.json` sustituyen a las dibujadas.
- `mundos` (huerto, cristal, panal, mar, fragua, reloj, luna, bostezo, o 1-8): `pintaFondo`, `pintaTerreno(q,mundo,{x0,y0,cols,filas,C,solido,dura,estrato})`, `ambiente(..,{celdas})` (en la oscuridad deja ver gemas y peligros), `pintaCelda`, `pintaRaiz`, `mineral`, `enemigo`, `guardian`, `corazon`, `generaMundo(n)`.
- `equipo`: `dibujaEquipo`, `dibujaPieza`, `personajeEquipado`, `retratoEquipado`, `cofre`, `registraConjuntos`.
- `aliado`, `huevo`, `mascota`, `puesto`/`tendero`/`mostrador`, `ruleta`, `icono`.

## Imágenes
`imagenes.js` solo carga lo listado, al pedirlo; sin archivo, dibujo por código. `precarga(ids)`, `dibujaImagen(g,id,x,y,w,h,{modo})`, `alCargar` (`pic` se repinta solo). Preparar: `python3 tragatierra/tools/preparar-imagen.py foto.jpg --ids hueco`.
Historia: tercer corazón `historia_3`; octavo `escena_final`.

- `portada.js`: `pantallaTitulo(g,w,h,t)` → `{logo, boton}`; `logoTragatierra(g,cx,cy,ancho,t)`.
- `escenas.js`: `pintaEscena(g,id,w,h,t,{arriba:56,abajo:90})` → marco `{P(fx,fy), R([fx,fy,an,al])}`; `ZONAS`, `pintaCerrado(g,marco,puesto,texto)`, `fondoCueva(g,w,h)`, `pintaBanda(g,mundo,x,y,w,h,{bloqueado})`.

## Rectángulos (fracciones de la pintura)
Madriguera, suelo de cada sala `[x,y,an,al]` y pies:
- arriba `[.34,.185,.52,.095]`, `.61,.245`
- medio `[.14,.52,.54,.08]`, `.40,.57`
- abajo `[.28,.84,.50,.065]`, `.52,.88`

Plaza, tenderos `x, base, tam`:
`.140,.558,.072` · `.712,.610,.058` · `.126,.792,.086` · `.293,.765,.076` · `.711,.769,.076` · `.897,.792,.086`. Rueda centro x `.501`, base `.858`, diámetro `.23` del ancho; pozo `[.347,.818,.308,.059]`.

Libre para texto o piezas: historia_1 `[.08,.80,.84,.16]`, historia_2 `[.08,.06,.84,.16]`, mapa `[.14,.14,.72,.64]`, armería `[.06,.64,.88,.24]`.

Recorte: 390x844 y 430x932 van entre barra y botón (se pierde ≤1,5 %). 320x568 llena la pantalla, se cortan arriba y abajo y las barras tapan bordes (madriguera sube 5 %). Colocar siempre con `marco`.

## Coste (sin GPU, CPU x4)
- Fondo 4-6 ms (hornear), ambiente 6-7 ms, trozo de terreno 20-40 ms.
- Personaje 0,7-1,3 ms (2 con capas nuevas): capas pintadas una vez al tamaño exacto y estampadas sin girar ni escalar (caché propia de 16 MB). Aliado 0,09 ms. No girar ni escalar el lienzo al llamar: se pierde la ventaja.
- Título 27 ms, plaza 8 ms. Caché ~28 MB; imágenes 2,8 MB en disco (perezosas), tope 40 MB decodificadas.

## Personajes pintados

`tools/recortar-personajes.py`: Mordi de la portada; los otros siete de C3/C4, con patas, cola, llama, llave y alas sueltas (polígonos en `CONFIG`). `pintados.js` hornea cada personaje una vez (hoja) y en partida hace como mucho 8 `drawImage`, sin lienzos nuevos; inclina, mira y muerde hacia el rumbo, suavizado por objeto de opciones (pasar siempre el mismo). Fondos de menú: `tools/calmar.py`.

`escenas.tarjetaGuardian(g,mundo,x,y,w,h,t,{nombre,caza})`: cartel de llegada. `guardian(...,{estado})`: activo, herido, furioso, vencido, duerme.

Láminas (fondo blanco): `python3 tools/traer.py c1|c2|c3|c4|e1|e2|e3|miga archivo.jpg --hoja /tmp/h.png`. `HUECOS` y `RESPLANDOR` limpian blancos encerrados y brillos. Accesorios de aliados: `ANCLAS` en `aliados.js`.
