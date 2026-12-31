# Prueba a ciegas del juego del gusano (tt-v72)

## Cómo se probó (leer antes que las cifras)
- No se leyó código ni documentación. No se editó ningún archivo del juego. Servidor propio en 127.0.0.1, Chromium de Playwright, toques y arrastres por CDP, escala 1.
- **Un script movió al gusano, sin mirar la pantalla.** Niño: el dedo salta a un punto al azar cada ~1 s. Adulto: el dedo oscila abajo, de lado a lado. Las compras y los menús se eligieron mirando capturas. Las distancias no miden la habilidad de una persona.
- El reloj no se pausó. Las dudas y la diversión son inferencias mías a partir de las capturas; no hubo un niño ni un adulto reales.
- **Bolo se activó editando la partida guardada en localStorage**, no se ganó jugando.
- Consola: ningún error de página visto (solo el aviso de AudioContext antes del primer toque).

## Notas
| | Claridad | Sencillez | Ganas de seguir | Aspecto |
|---|---|---|---|---|
| (a) Niño, 390×844 | 6 | 7 | 7 | 9 |
| (b) Adulto, 440×868 | 6 | 6 | 5 | 8 |

**Niño.** Claridad 6: la mano con «ARRASTRA» y las tarjetas dibujadas se entienden; los topes, metas, conjuntos y «en el viaje N» son solo texto. Sencillez 7: un dedo y un botón rosa; Equipo y Ajustes sobran para él. Ganas 7: compra algo casi en cada viaje y el Frenesí es vistoso; hay ratos vacíos en cuevas ya excavadas. Aspecto 9: colorido, con personaje expresivo.
**¿Volvería mañana?** Probablemente sí, por el gusano, el Frenesí y abrir personajes. Se frustraría al ver siluetas que nunca se abren.

**Adulto.** Claridad 6: comprar es inmediato; las condiciones de los personajes no cuadran con lo que pasa y el desglose de gemas va en letra pequeña. Sencillez 6: el bucle es de un botón, pero la pantalla final tiene 9 tarjetas, meta, barra, Equipo y ruedecita. Ganas 5: avanza muy deprisa y con poca intervención. Aspecto 8: muy cuidado, pantalla final densa.
**¿Volvería mañana?** Dudoso. Tal vez para llegar al corazón (llegué a 1348 de 1600).

## (a) Niño: 10 viajes
| # | m | gemas ganadas | compra y por qué | duda / aburrimiento / diversión |
|---|---|---|---|---|
|1|72|36|Imán (35): la única que brilla. Antes tocó una tarjeta con candado: «Se abre: viaje 3»|Diversión: Frenesí. Compra instantánea, bien|
|2|23|39|Rapidez (40): brilla|El contador del viaje marcaba 3 y el final dio 39 («Regalo 27»)|
|3|36|45|Bocaza (45): brilla|Sale a la superficie y da vueltas en lo excavado|
|4|20|55|Ninguna (tocó Frenesí: «Te faltan 35 gemas»). Fue a Equipo por el punto rojo|Aburrimiento: contador parado en 7 y cueva vacía. En Equipo, lista de «Conjuntos» solo texto|
|5|81|60|Miga (70): es un bicho|Récord. Diversión|
|6|100|142|Cañón (150): explosión|Mejor viaje hasta entonces: Frenesí y meta cumplida|
|7|135|83|Frenesí (90): brilla|El cañón lo lanza hondo: divertido|
|8|199|124|Miga nivel 2 (150)|Récord|
|9|183|57|Energía (55): la única que brilla|Aburrimiento: unos 20 s con el contador casi quieto (30–31)|
|10|241|115|Ninguna (fue a Ajustes)|Récord|

Extras: un solo toque y soltar en el primer viaje: 36 m y 35 gemas (34 de «Regalo»). Con Bolo, 2 viajes: 27 m / 13 gemas y 41 m / 17 gemas; el cuerpo azul gusta, pero no noté en las capturas qué hace distinto.

## (b) Adulto: 10 viajes
| # | m | gemas | compra después | por qué / sensación |
|---|---|---|---|---|
|1|82|35|Imán|única posible. Empieza sin menús: muy bien|
|2|195|101|Energía, Rapidez|más tiempo|
|3|379|323|Energía, Frenesí, Miga, Bocaza|todo lo posible. Salto grande, divertido|
|4|433|362|Energía, Taladro|tiempo y piedra. Ignora el punto rojo de Equipo|
|5|478|444|Cañón, Frenesí, Valor|ahorrar viaje|
|6|681|791|Energía, Cañón|capa nueva: interés|
|7|728|627|Cañón|saltarse lo ya visto|
|8|948|685|Frenesí, Taladro|mira poco las tarjetas; compra por comprar|
|9|938|572|Valor, Miga, Bocaza, Rapidez, Imán|barrer lo barato; fatiga|
|10|1136|1143|—|cerca de la capa morada|

Con un solo toque y sin tocar más (tras el viaje 10): **683 m y 140 gemas**.
Con Bolo (5 viajes): 1132, 1135, 1348, 1310 y 1336 m; 1165, 1491, 1436, 1166 y 1345 gemas. Entre viajes compré sobre todo Energía, Cañón y Frenesí. Bolo se distingue a la vista y empuja roca; el manejo se siente igual en las capturas.

## GRAVE
### G1. Personajes con la meta cumplida siguen bloqueados (engaña)
- **Pasos:** jugar → Equipo → tocar una silueta.
- **Visto:** Hilda dice «Meta: Baja 380 m» y sigue en silueta con récord de 1136 m, también tras recargar, y después de otros viajes de más de 1100 m con Bolo. Bolo pide «Caza un topo sin usar tu habilidad y con un solo aliado»: el adulto cumplió «Atrapa 14 topos» con un solo aliado (Miga) y sin ver ningún botón de habilidad, y Bolo seguía bloqueado.
- **Frecuencia:** Hilda, las 3 veces que la miré; Bolo, la única vez que lo miré en el adulto antes de activarlo.
- **Capturas:** `hilda_reload.png`, `hilda2.png`, `bbolo.png`, `b8_end.png`.
- **Salvedad:** puede haber una condición oculta (orden de desbloqueo, llegar al corazón) o entender yo mal «habilidad». La pantalla no la dice.
- **Arreglo:** desbloquear al cumplir, o decir la condición completa («Primero consigue a Bolo») y explicar qué es la «habilidad».

## MEDIO
### M1. Se avanza mucho sin jugar
- Un toque y soltar: 36 m en el primer viaje (`ktap_end.png`) y 683 m con mejoras (`idle_end.png`). Probado una vez en cada caso. Un script ciego llegó a 1136 m en 10 viajes.
- **Arreglo:** que sin mover el dedo se frene o se gaste más energía, o que esquivar y apuntar pese más.

### M2. Las gemas ganadas no cuadran a simple vista
- El contador del viaje dice una cosa (7, o 0) y el final otra mucho mayor (55, o 35), casi todo «Regalo», sin explicación y en letra pequeña.
- **Frecuencia:** niño, viajes 2–4 y el de un toque; adulto, viaje 1.
- **Captura:** `a4_buy.png`, `ktap_end.png`.
- **Arreglo:** mostrar el regalo como un premio aparte, con icono y animación («¡Regalo +38!»).

### M3. La Energía baja sin haber hecho nada
- La tarjeta pasó de «50▸54 s» a «47▸51 s» entre dos viajes sin comprar Energía (`bo2_buy.png` → `bo3_end.png`). En el niño osciló entre 27 y 28 s.
- **Causa probable, no verificada:** el equipo nuevo se pone solo (el Amuleto era otro después).
- **Arreglo:** avisar de qué se cambia («−3 s, +X»), o no ponerlo solo si quita algo.

### M4. Ratos vacíos en zonas ya excavadas (niño)
- Con dedo errático el gusano vuelve arriba y flota por cuevas sin nada: contador parado muchos segundos (`s_a9.png`, viajes 3, 4 y 9).
- **Arreglo:** que caiga hacia tierra sin excavar o que aparezcan cosas en la cueva.

### M5. Mucho texto para quien apenas lee
- Metas, «faltan N», «en el viaje N», fichas de personaje y 11 filas iguales de «Conjuntos» (`e5.png`). Visto por el niño en el viaje 4.
- **Arreglo:** dibujos de las piezas y de la condición en vez de filas de texto.

## LEVE
- **L1.** El aviso «Te faltan N gemas» tapa los metros y sigue visible al entrar en Equipo (`a4_eq.png`, `bo2_buy.png`). Arreglo: cerrarlo al cambiar de pantalla y ponerlo abajo.
- **L2.** Mientras suben las cifras finales, las tarjetas ya muestran precio con el saldo aún en 141 (luego 1163), y «Puesto · Botón de abrigo» tapa el desglose (`b10_18.png`). Arreglo: activar tarjetas al acabar la cuenta y dar sitio propio al aviso.
- **L3.** «Faltan N m» cuenta desde el viaje actual, no desde el récord: tras marcar 464 salió 917 (`idle_end.png`). Arreglo: usar el récord o decir «en este viaje».
- **L4.** «(Boca +12 %)» deja el «%» solo en otra línea (`e1.png`).
- **L5.** Ajustes: la primera fila queda pegada al botón «Mejoras» (`g1.png`); los interruptores tienen anchos distintos (`set1.png`).
- **L6.** «Perla: Llega pronto.» puede leerse como «vas a llegar pronto». Mejor «Próximamente».

## Lo que no tocaría
- Arranque directo al juego con la mano y «ARRASTRA».
- Comprar de un toque y «OTRA VEZ» siempre abajo.
- «Tu viaje se cortó», que devuelve lo comido tras recargar a mitad (probado una vez).
- La confirmación de «Salir del viaje», con lo que te llevas.
- El error claro al cargar un código vacío; el progreso se conservó al recargar.
- El dibujo, los personajes, el Frenesí y el cambio de color por capas.

## Lo que no pude probar
Sonido y vibración; un móvil real; apuntar como una persona; llegar al corazón (máximo 1348 m); ganar Bolo jugando; Copiar partida y cargar un código válido; «Arrastrar desde cualquier sitio», Letra grande y Menos movimiento activados; horizontal; volver al día siguiente.
