# Tragatierra: A contra B, jugador casual de móvil

Todas las capturas citadas están en `/tmp/claude-0/s/614324277920/scratchpad/l5-inf/casual/`.

**Cómo jugué.** Chromium táctil a 440×868, con arrastres reales. Primero B (12 viajes desde cero) y luego A (8 rondas). Para dirigir usé un piloto automático que mira cada captura y va hacia la gema más cercana. Por eso no juzgo la sensación del control ni la dificultad. No leí código ni documentos.

## Notas

| | A | motivo | B | motivo |
|---|---|---|---|---|
| Claridad | 8 | Dice la meta («llega al corazón») y cada compra explica qué hace y su antes ▸ después | 6 | La meta se deduce del corazón; la barra de tiempo, la meta «Vuelve a subir» y el equipo confunden |
| Simplicidad | 8 | Excavar y comprar 9 cosas, nada más | 6 | Además hay equipo, sets, personajes, metas, premios y ventas |
| Ganas de seguir | 7 | Zonas nuevas y combos (x180); en la ronda 7 ya me sobraban gemas | 8 | Casi cada viaje trae algo: mejora, objeto, meta o personaje por ganar |
| Aspecto | 6 | Plano y legible; gusano pequeño y rocas como bloques repetidos | 9 | Gusano expresivo, topos, cuevas, cartas y ajustes del mismo estilo |

## Diario

| Juego | Creo que debo | Toco | Espero | Pasa |
|---|---|---|---|---|
| B | Arrastrar | Arrastro hacia abajo | Excavar | Empieza sin menús (`b01.png`). 84 m, +52 |
| B | Gastar | Carta con candado | Saber cuándo se abre | «Se abre: viaje 2». Bien |
| B | Gastar | Imán | Atraer gemas | «¡Imán! Atrae gemas» |
| B | Ponerme el premio | PONÉRMELO (Dientes) | Morder más | Se equipa de un toque |
| B | Mirar el equipo | Equipo, Coraza vacía, Bolo | Saber conseguirlos | «Salen en cofres»; Bolo tiene una meta difícil de entender |
| B | Cumplir la meta | «Vuelve a subir 25 m» | Explicación | No pasa nada |
| B | Empezar hondo | Compro Cañón | Más profundidad | «¡ATAJO!», y el tiempo cae de unos 30 s a 15 s |
| B | Parar | Pausa | Menú | SEGUIR, Silenciar, Salir del viaje. Bien |
| A | Elegir juego | Tragatierra | Jugar | «ARRASTRA y llega al corazón» (`a01.png`) |
| A | Gastar | Imán | Atraer | Cartel con explicación y 0 m ▸ 2 m; aparece un aro en el gusano |
| A | Pausar o volver | «‹» jugando | Pausa | Vuelve de golpe al menú de juegos |
| A | Volver a jugar | Tragatierra | No perder lo mío | La bolsa y las compras siguen; aparece «Mejoras» con EXCAVAR |

## Toques entre viajes

- **B:** OTRA VEZ más el dedo para arrastrar, 2 gestos. Cada compra es 1 toque más. El aviso de premio (PONÉRMELO o VALE) se puede ignorar.
- **A:** igual, OTRA VEZ más arrastrar. Cada compra es 1 toque.

## Compras que noté en el siguiente viaje

| Juego | Las noté | No las noté (o no con seguridad) |
|---|---|---|
| B | Cañón («¡ATAJO!»), Miga (gusanito rosa al lado), Energía (más segundos), el premio Babero (aro alrededor) | Imán, Bocaza, Rapidez, Valor, Taladro |
| A | Cañón («¡CAÑONAZO!»), Crías (gusanitos), Imán (aro), Bocaza (túnel más ancho), Energía (más segundos) | Rapidez, Valor, Taladro, Bombas |

## Hallazgos

### GRAVE

1. **B: la barra de tiempo engaña.** Está llena con 34, 16, 10 y 9 s y solo baja en los últimos 7 s. Creo que voy sobrado y de repente se acaba (`evid_barra_B.png`).
   - **Arreglo:** que el largo sea proporcional a los segundos que quedan sobre el total del viaje.
2. **B: el Cañón parece costarme medio viaje.** Tras «¡ATAJO!» el contador pasó de 34 a 16 s, y en otros dos viajes iba por 15 y 14 s al poco de empezar (`m7b.png`, `m8.png`). Nada dice que el atajo gaste tiempo, así que la compra se siente como un castigo. Con el Cañón de 50 m no vi esa caída.
   - **Arreglo:** que el atajo no consuma energía. Si es a propósito, decirlo en la carta («−18 s») y mostrarlo al bajar.

### MEDIO

1. **A: no hay pausa.** «‹» saca al menú sin preguntar y está donde se suele buscar la pausa.
   - **Arreglo:** que abra «En pausa / Seguir / Salir».
2. **B: la meta «Vuelve a subir 25 m 0/25» no se entiende** y tocarla no hace nada (`mis.png`).
   - **Arreglo:** escribir «Sube 25 m hacia arriba en un viaje» y que al tocarla salga esa ayuda.
3. **B: los sets del equipo no dicen si están activos.** «Madriguero Novato 2/4 · Empiezas sin gastar energía» parece que ya lo tengo (`eq7.png`).
   - **Arreglo:** «Con 4 piezas: …» y en gris hasta cumplirlo.
4. **B: el premio «Palas: Giras, muerdes doble» luego sale como «Vendida: +16 gemas».** No sé por qué se vendió ni qué hacía.
   - **Arreglo:** «Repetida, te damos 16 gemas».
5. **A: llega un punto en que todo está en amarillo** (4154 gemas, las nueve comprables, `a7end.png`). No sé qué elegir y comprar pierde emoción.
   - **Arreglo:** subir los precios a partir de la ronda 5 o destacar una carta recomendada.

### LEVE

1. **B:** Bolo sale cortado por la derecha en su ficha (`eq5.png`). Arreglo: encajar el dibujo entero en el marco.
2. **B:** «▼ La piedra te cuesta algo más (Tierra dura −1 %, Roca −1 %)» (`eq4.png`). El signo menos suena a ventaja. Arreglo: «Rompes la roca un 1 % más lento».
3. **B:** el aviso de compra tapa la primera fila de cartas (`s2b.png`). Arreglo: ponerlo arriba, sobre el marcador.
4. **B:** al volver de Equipo, el resultado cambia a «El Huerto · tu récord» y el botón a EXCAVAR (`s4b.png`). No sé qué es El Huerto. Arreglo: «Zona: El Huerto».
5. **B:** «Ver FPS» en Ajustes no me dice nada (`set.png`). Arreglo: quitarlo de la vista normal.
6. **A:** la moneda es un hexágono amarillo, pero los textos dicen «gemas», y en el suelo hay gemas de muchos colores. Arreglo: usar el mismo icono en textos y marcador.
7. **A:** la primera partida ofrece MEJORAS sin tener nada todavía (`a01.png`). Arreglo: mostrarlo desde el segundo viaje.

## Lo que no tocaría

- **B:** empezar directo en la tierra, el dibujo del gusano y los topos, «faltan N» con su barrita, los candados «viaje N», el menú de pausa y OTRA VEZ grande y siempre en el mismo sitio.
- **A:** «ARRASTRA y llega al corazón», el cartel de compra con explicación y antes ▸ después, las rayitas de nivel en cada carta y los avisos «¡Poca energía!» y «¡ay! −1 s».

## Lo que no pude probar

- Sonido, vibración, fluidez y sensación del dedo en un móvil real.
- En B no llegué a los 300 m (máximo 268) ni, en ninguno de los dos, al corazón.
- En B no conseguí otros personajes, linterna ni amuleto, ni probé la habilidad del gusano.
- En B no probé «Salir del viaje», «Copiar partida», «Pegar partida» ni las opciones de sonido y lectura.
- En A no llegué a ver con claridad el efecto de las Bombas.
- Mi piloto automático solo persigue gemas. No esquiva rocas ni busca cofres como haría una persona.
