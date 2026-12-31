# Informe de prueba: el gusano que excava (tt-v7g)

**Cómo jugué.** Chromium, 440x868 táctil, escala 1, arrastres táctiles reales, partida desde cero. Las 12 partidas las condujo un guion que miraba la pantalla y arrastraba hacia las gemas; las compras y menús los elegí mirando capturas. Por eso no juzgo el tacto del control, y "aburrimiento" es lo que deduzco de las capturas. No paré el reloj para mirar (solo usé la pausa en la partida 11 y en las pruebas de salida). El reloj no arranca hasta el primer toque. No leí código ni documentación. Rutas relativas a esta carpeta.

## 1. Las 12 partidas

| # | Metros | Gemas ganadas | Compré / por qué | Confusión o aburrimiento |
|---|---|---|---|---|
|1|115|35|Imán (35): era lo único pagable|El contador marcaba 4 y al final salen 35. Las "raíces" me parecieron gusanos|
|2|188|131|Comprar todo: Rapidez 40, Bocaza 45|Primer frenesí con barra amarilla; no vi texto en mis capturas|
|3|231|155|Comprar todo: Energía, Valor, Miga|Sale "¡FRENESÍ!". No sé qué es Miga|
|4|281|245|Nada: fui a mirar Equipo|Aparece "Dientes de leche" arriba. ¿Puesto o solo encontrado?|
|5|275|246|Comprar todo: Imán, Rapidez, Frenesí, Bocaza, Energía|Se llevó casi todo y el Cañón recién abierto se quedó sin comprar|
|6|458|690|Comprar todo: Taladro, Imán, Valor, Miga, Cañón|Primera meta visible ("9 topos de una", ya 6/9). Golpe rojo sin explicación|
|7|644|848|Comprar todo: Bocaza, Rapidez, Frenesí, Energía|La tienda empieza a ser pulsar el mismo botón|
|8|699|~1k|Comprar todo: Taladro, Cañón, Valor|Meta cumplida +60. Pieza "Brote"|
|9|755|957|Comprar todo: Miga, Imán, Rapidez|Repetida +39 gemas (se entiende)|
|10|923|~1,4k|Comprar todo: Frenesí, Bocaza, Taladro|"¡ATAJO!" del cañón, divertido. La etiqueta de metros tapa la cabeza|
|11|972|~1,3k|Comprar todo: Imán, Energía|Contador clavado en "1k" mucho rato|
|12|1016|~1,5k|Nada: último viaje|Tramo largo y parecido después de 750 m|

## 2. Notas (1 a 10)
- **Claridad 5.** "Arrastra y llega al corazón" se entiende al instante. No se explican raíces, topos, frenesí, Miga ni el extra de gemas del final, y los avisos de piezas no dicen si quedan puestas.
- **Sencillez 6.** Jugar es muy simple. La tienda con 9 mejoras, Equipo con ranuras, conjuntos, 8 personajes y metas pesa bastante desde la partida 4.
- **Ganas de seguir 7.** Récord nuevo en 11 de las 12 (todas menos la 5) y siempre hay algo que comprar. Baja cuando comprar se vuelve un solo botón.
- **Aspecto 8.** Dibujo coherente, personaje simpático, gemas muy legibles, zonas con colores distintos. Restan las etiquetas que tapan y las siluetas con recuadro.

## 3. Hallazgos

### GRAVE

**G1. "Salir" paga la mitad que cerrar la app, y el diálogo confunde.**
- Pasos: empezar viaje, jugar ~3 s, pausa, "Salir del viaje", y en la confirmación recargar la página en vez de pulsar "Salir".
- Visto: marcador 92, el diálogo dice "+72", al recargar "+158" (x1, x2, x3). Segunda vez: 108, "+83", "+178" (z1, z2, z3). Pulsando "Salir": marcador 127, "+96", recibí 96 (y1, y2, y3).
- Frecuencia: 2 de 2 recargas.
- Arreglo: que viaje cortado y "Salir" paguen con la misma cuenta, y que el diálogo diga el desglose.

**G2. El aviso de una pieza no puesta promete su efecto.**
- Pasos: terminar la partida 10 (ya llevaba "Brote" en Linterna); sale "Hocico · Ves cuevas cercanas"; abrir Equipo.
- Visto: Linterna sigue con Brote; Hocico solo está en el inventario (r10-end, eq11, e1). El aviso tiene el mismo formato que el de las piezas que sí se ponen solas.
- Frecuencia: 1 vez (la única pieza nueva que no se puso).
- Arreglo: "Puesto: …" o "Guardado en Equipo: …".

### MEDIO

**M1. El aviso de pieza tapa "Equipo" y el engranaje, y no explica que se ha equipado.**
- Visto en los finales de las partidas 4, 6, 8, 9, 10, 11 y 12 (r4-end, after8, r6-end). En la 4, el primero, tapa justo el botón "Equipo" que aún no había visto. A los pocos segundos se quita (t5).
- Arreglo: ponerlo bajo la fila de botones o junto al récord, con "Puesto" y el icono volando hacia "Equipo".

**M2. La etiqueta de metros y la barra de profundidad tapan la cabeza en el borde derecho.**
- Visto: la etiqueta queda encima de los ojos o la boca y los "+N" salen partidos (r12-30, r12-39, r10-57; "+146" tapado en r6-51).
- Frecuencia: tramos largos de las partidas 10 y 12. Mi guion se quedó arrastrando a la derecha, así que un jugador quizá esté menos ahí.
- Arreglo: hacer semitransparente o desplazar la etiqueta cuando la cabeza esté cerca; "+N" hacia el interior.

**M3. Las gemas del final no cuadran con el marcador y no se dice por qué.**
- Visto: marcador/ganadas 4/35 (a 1 s del final), 63/131, 69/155, 119/245. Parece un premio por metros, pero no lo vi escrito.
- Frecuencia: todas las partidas en que lo comparé.
- Arreglo: dos líneas, "comidas 119" y "por profundidad +126".

**M4. "Comprar todo" gasta casi todo sin avisar qué ni dejar deshacer.**
- Visto: 502 → 42 de un toque; compra cinco baratas y deja fuera el Cañón nuevo (s5, s5b). 201 → 11 (s3, t4).
- Frecuencia: cada pulsación.
- Arreglo: rótulo "Comprar 5 · 460" y un resumen breve; priorizar lo recién desbloqueado.

**M5. Golpe sin explicación.**
- Visto: borde rojo y cara de dolor, sin texto ni icono (r3-06, r6-42). Había roca cerca, pero no sé qué lo causó ni qué me quitó.
- Frecuencia: 2 capturas; puede haber más entre capturas.
- Arreglo: destello en lo que golpea y "-N s" o "¡Roca!".

### LEVE
- **L1. "Tu viaje se cortó"**: "Lo que comiste ya es tuyo:" acaba en dos puntos y sigue otra frase, "Fue muy corto…" (x3). Arreglo: poner los dos puntos justo antes de las cifras.
- **L2. Raíces, topos y frenesí sin presentar.** Las raíces parecen gusanos. Arreglo: un rótulo de tres palabras la primera vez.
- **L3. Miga**: la tienda muestra "0 ▶ 1" y luego "nivel 1 ▶ 2"; que excava y destapa cofres solo se lee en Equipo.
- **L4. "viaje 2 / viaje 5"** en las casillas cerradas tarda en entenderse. Mejor "en el 2.º viaje".
- **L5. Metas**: "Atrapa 9 topos de una" es ambiguo. La de Bolo habla de "habilidad" y "aliado", que no había visto (t12).
- **L6. Conjuntos**: con 3 piezas puestas solo se listan 2; "Madriguero Novato" (mis Dientes) desapareció, con hueco libre debajo (eq11).
- **L7. Personajes cerrados** (Bolo, Hilda, Zumbo): recuadro visible alrededor del dibujo (meta0, meta1, t12).
- **L8. "Comprar todo"**: durante la animación, "x1,0 ▶ x1,11" se monta sobre el nombre de la casilla (t3a, t3b).
- **L9. Contador "1k / 1,1k"** parece parado; mostrar la cifra entera al menos hasta 9999.
- **L10. Equipo**: al cerrar una ficha con la X, ese mismo sitio pasa a ser "OTRA VEZ"; un toque de más arranca un viaje (me pasó tocando ahí sin ficha abierta).

## 4. Lo que pedíais mirar
- **Equipo que se pone solo:** sin abrir Equipo no se entiende que está puesto (M1, G2). Tapa dos botones unos segundos.
- **Comprar todo:** funciona y ahorra toques; ver M4.
- **Metas:** la barra con progreso y el "¡Meta cumplida! +60" se entienden bien. La primera que vi fue en la partida 6.
- **Frenesí:** la cabeza es enorme (casi un tercio del ancho), pero va arriba y deja ver lo que viene por debajo. No lo veo problema; sí tapa gemas laterales.
- **Frenos:** M5.
- **Texto cortado o montado:** M2, L8. Con "Letra grande" la tienda no mostró cortes (big2).

## 5. Lo que no tocaría
- El arranque sin menús y "Arrastra / llega al corazón".
- El reloj que espera al primer toque y el botón "Mejoras" en ese momento.
- Las gemas grandes dentro de cercos de roca: invitan a ir.
- La barra de zonas con "?" y "Zona nueva: N m".
- "faltan N" con su barrita en cada mejora.
- "Repetida: +N gemas", la confirmación de salida (salvo la cifra) y la pausa.

## 6. Lo que no pude probar
- Sonido, vibración y rendimiento en un móvil real.
- El tacto del control, "Timón relativo" y "Menos movimiento".
- Más allá de 1016 m (zona de 1100 m y corazón).
- Comprar mejoras sueltas salvo la primera; "Copiar" y "Pegar partida".
- Qué hacen las raíces y qué causa el golpe.
- Tras un viaje cortado, la meta pasó de "Abre 3 cofres 1/3" a "¡FRENESÍ! dos veces 0/2" (z3); no sé si se cumplió sin avisar o se cambió.
