# Prueba de novato: PILOTO contra NUEVA (tt-v7)

Móvil simulado de 440×868 con toques reales. Jugué 8 partidas en NUEVA desde cero y 4 en PILOTO. No leí el código del juego (solo `tools/movil.mjs`, para saber cómo servir y tocar).
Aviso de método: en vez de un script por partida, usé un navegador abierto al que mandaba órdenes cortas (menos de 1 min cada una). Ya está cerrado. El dedo automático hace zigzag hacia abajo; no apunta a las gemas como una persona.
Las capturas están en esta carpeta.

## Notas (1–10)

| | PILOTO | NUEVA |
|---|---|---|
| Claridad | 8 | 4 |
| Simplicidad | 9 | 3 |
| Ganas de seguir | 7 | 6 |

NUEVA es más bonita y el gusano se ve mucho mejor. Pero a partir de la 2.ª partida me habla de demasiadas cosas a la vez. En PILOTO solo arrastro, compro y repito.

## Diario NUEVA

| # | Qué creo que debo hacer | Qué toco | Qué esperaba | Qué pasó (captura) |
|---|---|---|---|---|
| 1 | Arrastrar y llegar a un «corazón» | Arrastro | Ver el corazón | Se entiende. Salen topos con números, «¡dorado!», un botón «Glotonería» y dos barras con boca. Fin: 85 m, «+729» y «+300», pero tengo 1500. Solo puedo comprar Imán (`n01`, `n1_3`, `n1_8`) |
| 2 | Otra vez | OTRA VEZ | Notar el imán | No lo noto. Fin con 1666 y lo más barato a 2000: **no compro nada**. Aparecen «Equipo» y «PONÉRMELO» (`r2_end`) |
| 3 | Ponerme lo regalado | PONÉRMELO, OTRA VEZ | Notar los dientes | No lo noto. Fin con 3509: de golpe todo se enciende y no sé qué elegir (`r3_end`) |
| 4 | Ir más rápido | Rapidez, OTRA VEZ | Notar velocidad | Apenas. Me paran 2 «¡MUTACIÓN!». Salen SEGURO/RIESGO debajo del botón Glotonería. 206 m (`r4_end`, `r4c_3`) |
| 5 | Comprar varias | Energía, Miga, Bocaza | 34 s y un ayudante | La barra dice 30 s. Miga sale diminuta y deja cuadrados negros. El escudo azul resultó ser «volver a la tienda» (`s_shield`, `mv_b1`) |
| 6 | Probar Glotonería | Valor, OTRA VEZ, Glotonería | Boca gigante | «¡Ñam!»: la boca crece poco. «10 k» de gemas |
| 7 | Probar el cañón | Energía, Cañón, EXCAVAR | Salir lanzado | **«¡ATAJO!»: esto sí se nota muchísimo** (`r7_q1`) |
| 8 | Repetir | OTRA VEZ | Seguir | Ya salto las mutaciones sin leer. 144 m, otro objeto regalado (`after`, `r8*_end`) |

## Diario PILOTO

| # | Qué hice | Qué pasó |
|---|---|---|
| 1 | Menú → Tragatierra → arrastrar | Lo entiendo al momento. El círculo y la línea de puntos muestran adónde voy. Con 146 puedo comprar ya (`p1_res`) |
| 2 | Rapidez e Imán | Cartel «¡Comprado: Imán! Atrae las gemas cercanas». En la partida **se ve el aro del imán** (`p2_buy`, `p2_0`) |
| 3 | Energía | «Faltan 3 gemas… excava otra vez». La partida dura claramente más (`p3_buy`) |
| 4 | Bocaza y Valor | Gano más (374) y veo lo que falta en cada carta (`p4_res`) |

**Toques entre partidas:** en ambas, 1 toque (OTRA VEZ) y menos de 1 s si no compro. Con compras, 2–4 toques. NUEVA añade de 0 a 2 mutaciones por partida (1 toque y leer 3 cartas cada una) y, a veces, PONÉRMELO. Las partidas duran unos 30–45 s.

## Hallazgos

### GRAVE
1. **«¡MUTACIÓN!» corta la partida.** Son 3 cartas y unas 30 palabras, con «Junta 2 y consigues Aspiradora / Trituradora / Latido / Cohete / Corte Real». Llega a salir 2 veces seguidas, con el dedo puesto. (`r4_end`, `r8*`) **Arreglo:** quitarlas. Si se quedan: máximo 1 por partida, 2 opciones, icono grande y 3 palabras, sin recetas.
2. **SEGURO / RIESGO en plena partida.** El botón Glotonería tapa RIESGO y el gusano tapa los dos. No sé qué es «+3 ámbar». (`r4c_3`, `r5c_5`) **Arreglo:** quitarlo.
3. **Cuadrados negros al excavar Miga.** Parecen un fallo de dibujo: agujeros negros de bordes rectos, distintos del túnel. (`mv_b1`, `mv_b2`) **Arreglo:** dibujar su hueco con el mismo estilo redondeado del túnel, o que no excave.
4. **Demasiado a la vez en pantalla.** Energía, gemas, barra de boca, profundidad, Glotonería, escudo, iconos de mutación abajo a la izquierda, aro celeste, puntos de colores en la cara, «+40», «+3 s», «x120», «¡Poca energía!», frases de logro, topos con número, gusanos y paredes. (`r5c_5`, `r4c_2`) **Arreglo:** dejar energía, gemas, profundidad y pausa; números flotantes solo para «+s».
5. **Pantalla de mejoras sobrecargada.** Cabecera, barra de zonas, «Vence a Don Nabo 0/1», regalo, Equipo, ajustes, 9 cartas y 3 más escondidas bajo el botón («Grutas»). (`r2_end`, `s7`) **Arreglo:** la rejilla del PILOTO, 9 cartas sin desplazamiento, sin meta, regalo ni Equipo.

### MEDIO
6. **Las compras no se notan** (Imán, Rapidez; Bocaza poco). Solo Cañón y Miga se ven. **Arreglo:** recuperar el cartel «¡Comprado: X!», el aro del imán, y que Bocaza agrande visiblemente la cabeza y el túnel.
7. **La 2.ª partida acaba sin poder comprar** (1666 contra 2000). En PILOTO siempre había algo o casi. **Arreglo:** primeros precios al alcance de cada partida y «faltan N» con barra, como el PILOTO.
8. **Los números no cuadran.** Partida 1: 729 + 300 y tengo 1500. La barra empieza en 27, 30 o 36 s cuando la carta dice 30, 34 o 38 (en la partida 8 sí coincidió, 38). No sé la causa. (`n1_8`, `r2_0`, `r5_0`, `r7_0`) **Arreglo:** la barra debe mostrar lo mismo que la carta y el total debe ser la suma visible.
9. **Cantidades enormes** (2000, 8743, «10 k») frente a 60–450 del PILOTO. **Arreglo:** dividir todo entre 10 o más.
10. **Glotonería** exige un segundo dedo o soltar mientras arrastro, se queda llena sin que lo entienda y su efecto es flojo. La barra rosa de arriba repite lo mismo. **Arreglo:** quitar el botón; que el frenesí salte solo, como en PILOTO.
11. **Falta la guía de dirección del PILOTO** (círculo en el dedo y línea de puntos). Era lo que más claro dejaba el control. **Arreglo:** ponerla.
12. **«¡ARRASTRA y llega al corazón!» y la mano salen en todas las partidas**, encima de las gemas. El corazón parece un bicho pinchudo, sin número al lado. **Arreglo:** mostrarlo solo la 1.ª vez; corazón simple con «480 m».

### LEVE
13. El escudo azul no dice que lleva a la tienda (`r2_0`). Ponerle el texto «Mejoras», como en PILOTO.
14. Al empezar se ven dos gusanos durante la transición (`r3_0`, `after`). Fundir sin duplicado.
15. Textos que se pisan o casi no se leen: «¡Poca energía!» sobre «¡nunca tan hondo!», «¡Hacia abajo!» muy tenue (`n1_7`, `n1_5`). Un solo mensaje cada vez.
16. «PONÉRMELO» empuja las cartas unos 30 px y cambia la cabecera: se puede tocar la que no es. No mover la rejilla.
17. Los topos con «1, 3, 9, 12» no se entienden. Quitar el número.

## Movimiento
El gusano se mueve bien: la cabeza gira hacia el dedo y el cuerpo sigue, sin saltos raros en las ráfagas de capturas (`q0`–`q4`). Es la impresión de fotos sueltas, no de vídeo en un iPhone.

## Quitar de NUEVA, por orden
Mutaciones · SEGURO/RIESGO · botón Glotonería y barra de boca · Equipo y objetos · meta «Vence a…» · cartas de «Grutas» · iconos, aro y puntos sobre el gusano · mensajes de logro · números de los topos.

## No tocar
- Empezar jugando, sin menús, con «arrastra».
- El dibujo y el tamaño del gusano y su movimiento.
- OTRA VEZ grande y el reinicio casi instantáneo.
- El atajo del cañón.
- La barra de zonas con «?», las gemas y bolsillos de roca, la barra de energía.

## No probado
- El escarabajo ni ningún otro personaje (en «Equipo» salen bloqueados).
- Sonido, vibración, fluidez y tiempos de carga.
- iPhone real y pantallas pequeñas.
- El menú de pausa (mis dos intentos cayeron en la intro y sobre una mutación), jefes («Don Nabo»), zonas a más de 206 m y el corazón.
- Ajustes: solo los miré.
- En PILOTO, los otros dos juegos.
