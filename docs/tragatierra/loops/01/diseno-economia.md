# Diseño y economía (veterano de incrementales)

## 1. Qué hice y cuánto
- Toques reales (Playwright, 390x844, partida nueva): 6 viajes con dedo en zigzag y compras con toques en el Taller. No son los 40 minutos enteros: el resto de la curva sale de los bots del motor real (`bot`, `economia`, `botin`) y de scripts propios. No revisé 320x568.
- Estados medios y tardíos: perfiles generados por bot (viajes 15, 60 y 160), 14 semillas por variante. Para abandonar un viaje inyecté el perfil del viaje 160 por `#debug`.
- Soy un modelo que simula a una persona; los bots no saben aprovechar funciones de apoyo (mostrar secretos, etc.), así que los números de aliados y equipo pueden quedarse cortos.
- Scripts y capturas: `l1-inf/diseno-economia/`.

## 2. Funciona y no se debe tocar
1. El mineral como freno: desde el minuto 15 son 1 o 2 compras por viaje; ya no hay "con pocas mejoras tengo todas" (árbol 107/204 al despertar los tres corazones, bot bueno).
2. Las mutaciones: casi todas suman entre +1 % y +33 % y ninguna arrasa (Estela y Muelle arriba; Gula y Manadita cambian de signo según el estado).
3. Arranque: primera compra tras el viaje 1 y sitios nuevos pronto.
4. La Presión en el Panal: de 1 a 5 baja la victoria del 57 % al 29 % y sube gemas y jalea; ahí el riesgo se nota.
5. Probabilidades de cofres y ruleta: lo medido coincide con lo anunciado.

## 3. Hallazgos
| n.º | Gravedad | Qué (observado) | Pasos / prueba | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
|1|GRAVE|Abandonar cuenta como viaje y cobra. 100 viajes de 1 s (10 min): 4 cofres de corazón, Oficio al máximo (+90 %), todos los puestos, Miga, mascota.|`abuso.mjs` (motor + `aplicaViaje`). Con toques: pausa > "Salir a la Madriguera" a los 57 m: +5632 gemas, +5 ámbar, viajes 160 a 161.|shots/e1, e2|Contar viaje (cofre, Oficio, encargos, bazar) solo con 30 s o más de juego activo.|
|2|GRAVE|Cortar el viaje pronto multiplica el mineral por minuto, el único cuello de botella. Medio/Huerto: 22 a los 20 s frente a 11,5 entero. Tardío Huerto P5: 64 (8 s) frente a 26. Panal P0: 21 frente a 11.|`abuso.mjs`, 10 semillas, 8 s de menú por viaje.|—|El mineral desenterrado solo se abona entero al terminar (al salir, la mitad) y el jornal crece con la duración.|
|3|GRAVE|Las gemas dejan de servir hacia el minuto 15-20. Ningún artículo se bloquea ya por gemas; saldo 95.000 al viaje 20, millones al 80, 130 millones a las 8 h. Los premios de misión de 8.000 a 75.000 gemas no valen nada.|`temprano.mjs`, `largo.mjs`. El árbol entero pide 60 M de gemas y 4.320 de mineral; a las 8 h lo pendiente solo pide mineral.|—|Sumideros repetibles en gemas (cambio gemas a mineral con precio creciente, para los 3 minerales; niveles de prestigio) o ingresos menos exponenciales.|
|4|GRAVE (para rejugar)|Meseta larga sin nada nuevo: bot normal, viajes 60-100 (~1 h): piezas clavadas en 36, estrellas 60 a 65, mismos aliados y personajes, 0-1 compras de "+x %". Bot bueno, 40-80: igual.|`largo-*.log`|—|Repartir en esa franja piezas de las Grutas, un aliado, un atajo o evento, y adelantar el Panal.|
|5|MEDIO|El equipo casi no pesa tarde: ir sin nada da -5 % a +3 %; 13 conjuntos entre -10 % y +10 %. Corona da -31/-35 % de gemas en el Panal. A mitad de Huerto llegan a +20 %; Granjero -11 % en Grutas.|`var.mjs set`, `botin.mjs --equipo`|—|Efectos de conjunto que cambien cómo se juega y que paguen mineral; revisar Corona.|
|6|MEDIO|Hilda domina: en Huerto medio, nv10 +53 % gemas y 50 % de victorias frente a 7 % de Mordi; en Panal, 93 % frente a 57-71 %. Bolo es peor en todo (-15 a -36 %).|`var.mjs pers`|—|Recortar profundidad de Hilda; dar a Bolo y Zumbo ventaja propia (mineral, cofres).|
|7|MEDIO|Aliados planos: Lumi y Conchi rinden igual a nivel 1 y 10 y como ir sin aliado; Olfa peor que ir sin ninguno; comen 0-14 %. Subirlos gasta mineral que compite con el árbol.|`var.mjs ali`|—|Que el nivel mejore su función de forma visible (mineral, escudo, cofres).|
|8|MEDIO|Presión sin decisión en Huerto y Grutas ya dominados: P5 da +60 % de ámbar, +110 % de gemas y 100 % de victorias en Huerto; morir no quita nada. Los sellos solo pagan gemas (+25-31 %), que sobran: nadie los pondría.|`var.mjs sello`|—|Que el plus de mineral exija llegar al corazón; sellos que paguen mineral o fichas.|
|9|MEDIO|"Puedes mejorar 12 cosas" y al comprar una ya no queda mineral para el resto.|Viajes 5 y 6 con toques: decía 12 y 11, compré 1.|shots/run5, 10|Decir "tienes para 1 mejora (hay 12 a elegir)".|
|10|MEDIO|Mineral de mundos viejos en cero y el nuevo se apila: jalea 2.889 sin uso, ámbar y prisma 0-20. Volver atrás es obligado y repetitivo.|`largo-bueno.log`|—|Conversión entre minerales o que cada mundo suelte algo del anterior.|
|11|MEDIO|La regla del mundo pesa poco: hacerle caso da +30 % gemas/s en Huerto, +9 % en Grutas, +4 % en Panal (ignorándola se baja más: 508 frente a 466 m).|`node tools/bot.mjs regla <mundo>`, 40 semillas; bot simple.|—|Premiar la regla con mineral y hacer que ignorarla en el Panal cueste.|
|12|LEVE|Las primeras misiones salen solas: 4-6 estrellas en cada uno de los 2 primeros viajes, "A dieta" (400 gemas) sin buscarla. Las finales ("sin habilidad", "comiendo menos") no se hacen sin proponérselo.|Partida con toques; 19 sin hacer a las 8 h.|shots/04|Primeras estrellas con verbo intencional; premios finales que no sean gemas.|

## Respuestas cortas
- ¿Dominante? Hilda, Presión 5 (mundos dominados) y abandonar pronto. No hay mutación ni conjunto dominante.
- ¿Pocas mejoras regalan el resto? No por mineral; sí en gemas, que entre los viajes 4 y 15 pasan de mil a más de 10.000 por viaje.
- ¿Explotable? Sí (1 y 2). No vi bucles de venta o fabricación rentables (no hay venta).
- ¿Cuánto duraría un completista? Tres corazones: 2,8-3,8 h (torpe 5,6). Piezas 48/48: a la vez. A las 8 h: árbol 162-166/204 y estrellas 105-112/126. Estimación mía: 8-10 h para todo; con abandonos, quizá 3-4. Mundos 4-8 aún "Próxima entrega".
- Hitos en 40 min: corazón del Huerto entre el minuto 25 y el 55 (torpe 140); Grutas casi sin empezar.

## 4. Ganas de volver mañana: 6/10
Los primeros 20 minutos enganchan y las mutaciones varían. Después la moneda grande deja de importar, el equipo apenas se nota y, hecho el Panal, queda juntar mineral por +x %.

## 5. Tres ideas
1. Que el viaje solo cuente y pague entero si se juega (cierra 1 y 2).
2. Una "forja de gemas" infinita: mineral o niveles de prestigio a precio creciente.
3. En la meseta (viajes 40-100), algo nuevo cada ~8 viajes: regla, evento, pieza que cambie la jugada.
