# Dos versiones del juego del gusano que excava (A = tt-v7f, B = "Tragatierra" en prototipos)

Jugado como alguien que quiere partidas cortas en el autobús. Primero A (12 viajes desde cero), después B (7 viajes desde cero, más una prueba de salida). 440x868, con arrastres táctiles reales. Capturas en esta misma carpeta.

**Condición importante:** paré el reloj del juego entre acciones para poder mirar la pantalla. No puedo juzgar reflejos, prisa ni el tacto del control. Además, jugar B después de A significa que en B ya sabía jugar.

## Notas (1-10)

| | A | B | Por qué |
|---|---|---|---|
| Claridad | 7 | 7 | En las dos se entiende "arrastra y coge gemas" a la primera. En A hay cosas sin explicar (topos, columna metálica, Equipo). En B las gemas resaltan más, pero hay bolas verdes, hexágonos y textos encimados. |
| Simplicidad | 6 | 8 | A suma Equipo, piezas con desventaja, metas y "Comprar todo". B es viaje, tienda y otra vez. |
| Ganas de seguir | 8 | 7 | A enseña algo nuevo casi cada viaje (cría, cañón, piezas, zonas). B tarda 6 viajes en pasar de la zona de 140 m. |
| Aspecto | 9 | 6 | A tiene un gusano con cara, cuevas con fondo, topos y cría. B es limpio pero plano, con un gusano pequeño y rocas como bloques. |

Para el autobús: B es más ligero; A me da más ganas de volver.

## Diario

Toques entre viajes: en las dos, 1-2 compras y "OTRA VEZ" (2-3 toques). En A, 1 más si me pongo una pieza.

| Viaje | Metros | Gemas ganadas | Qué compré después (decisión) |
|---|---|---|---|
| A1 | 96 | 38 | Imán (lo único que podía) |
| A2 | 275 | 145 | Valor y Energía |
| A3 | 262 | 109 | Rapidez y Miga (curiosidad) |
| A4 | 325 | 156 | Me puse Dientes de leche; Bocaza y Taladro |
| A5 | 387 | 223 | Cañón (nuevo) y Energía |
| A6 | 481 | 194 | Me puse Terciopelo; Bocaza y Rapidez |
| A7 | 507 | 194 | Valor |
| A8 | 551 | 340 | Cañón y Frenesí |
| A9 | 611 | 300 | Miga e Imán |
| A10 | 818 | 564 | "Comprar todo" (3 mejoras) |
| A11 | 539 | 245 | Valor |
| A12 | 780 | 667 | fin |
| B1 | 70 | 93 | Imán |
| B2 | 80 | 116 | Bocaza |
| B3 | 94 | 193 | Energía y Rapidez |
| B4 | 108 | 368 | Valor e Imán |
| B5 | 127 | 789 | Cañón (nuevo) |
| B6 | 183 | 1411 | Bombas y Taladro |
| B7 | 203 | 2288 | fin (ya podía comprar las 9) |

## Compras que noté en el viaje siguiente

| | Se nota claro | Poco o nada |
|---|---|---|
| A | Cañón (154 m a los 2 s, `g02.png`), Imán (anillo, `b01.png`), Miga (la cría se ve, `d02.png`), Energía (más segundos en la barra), Bocaza (túnel más ancho) | Rapidez, Taladro, Frenesí; Valor solo por el total |
| B | Cañón (75 m a los 2 s, `G02.png`), Taladro (punta en el gusano, `H02.png`), Imán (anillo), Energía (más segundos) | Bombas (no las distinguí en ninguna captura), Rapidez, Bocaza |

## ¿Aburrido o largo?

- **A:** viajes 1-2 cortos y bien. Del 8 al 12 pasan de un minuto de tiempo de juego (aproximado). Para mi trayecto empiezan a ser largos y en el tramo central casi solo bajaba. En A3 se hizo lento contra la columna metálica.
- **B:** viajes 1-4 algo monótonos: mismo color de tierra y avance de 70 a 108 m sin zona nueva a la vista (140 m). Desde el 5 anima. En B7 la tienda pierde gracia porque puedo comprarlo todo.

## Hallazgos (solo lo que vi)

### GRAVE
1. **B: la flecha "<" sale del viaje al instante, sin preguntar.** Toqué arriba a la izquierda a mitad de viaje y aparecí en el menú (`I00.png`). Al volver, la bolsa seguía en 2628, igual que antes de ese viaje (`Hend.png`, `I02.png`). Un roce con el autobús moviéndose te tira la partida. **Arreglo:** pausa con "Seguir / Salir", como ya hace A (`m01.png`), y guardar las gemas recogidas al salir.

### MEDIO
2. **B: el gusano no aparece en una captura**, solo su anillo amarillo, mientras salía "x10" (`B04.png`; en `B05.png` ya está). No sé si es un parpadeo buscado. **Arreglo:** que el cuerpo se dibuje siempre.
3. **B: letreros encimados.** El "x10"/"x20" se pinta sobre otro texto y queda ilegible (`B04.png`, `C03.png`). **Arreglo:** un letrero a la vez en ese sitio, o apilarlos.
4. **A: en Frenesí la cabeza gigante tapa el centro** y cuesta ver qué viene (`r9b2.png`, `nb2.png`). **Arreglo:** menos tamaño o la cámara más adelantada mientras dura.
5. **A: la columna metálica me frenó sin explicar nada:** de 120 a 130 m en unos 6 s de juego (`c03.png`, `c04.png`). **Arreglo:** la primera vez, un "¡Rodéalo!" o un rebote que se vea.
6. **A: las piezas de equipo piden leer demasiado** ("La piedra te cuesta algo más", "La barra es algo menor") y desplazan el récord grande (`g07.png`, `r11end.png`). No supe si me convenían. **Arreglo:** un icono con flecha arriba y abajo, y la frase solo al tocar.
7. **A: "Comprar todo" solo dice "¡3 mejoras!"** y no cuáles (`l00.png`). **Arreglo:** mostrar los tres iconos con su antes y después.

### LEVE
8. **A: dos recuadros punteados vacíos** arriba a la derecha en Equipo y Ajustes; parecen algo sin terminar (`e02.png`, `ngear.png`). **Arreglo:** quitarlos o rellenarlos.
9. **B: en Frenesí se juntan "¡FRENESÍ!", "¡Poca energía!" y el marco rosa** (`Cm.png`); el nombre de zona cae sobre el gusano (`Fm.png`). **Arreglo:** letreros arriba y de uno en uno.
10. **B: se habla de "gemas" pero el contador es un hexágono amarillo**, distinto de los rombos verdes que recojo (`C00.png`, `I02.png`). **Arreglo:** el mismo dibujo, o llamarlo de otra forma.

## Lo que no tocaría
- **Las dos:** arrastrar con un dedo, barra de segundos, "faltan N" en las tarjetas, una compra = un toque y "OTRA VEZ" grande abajo.
- **A:** el dibujo del gusano, las cuevas, la cría, el cañón, la pausa, y llegar a la zona de 250 m ya en el segundo viaje.
- **B:** la tienda sola sin más menús, las gemas con halo y la barra de zonas con "?".

## Lo que no pude probar
Sonido y vibración; un móvil real; el control con el reloj en marcha (solo al principio de A); llegar al corazón (1600 m en A, 600 m en B); las opciones de Ajustes; otros personajes o piezas bloqueadas; otros tamaños de pantalla. Mi forma de dirigir fue gruesa (mirar y empujar unos segundos), así que metros y gemas no miden habilidad ni sirven para comparar la dificultad exacta.
