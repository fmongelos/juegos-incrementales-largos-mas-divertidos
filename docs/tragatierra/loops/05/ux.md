# Revisión UX: A (tt-v7c) frente a B (prototipos / Tragatierra)

440x868, táctil. A: 10 viajes nuevos y 4 partidas avanzadas. B: 5 viajes. Jugó un guion (zigzag, compra lo más barato), así que no valoro dificultad ni tacto. Capturas en `/tmp/claude-0/s/614324277920/scratchpad/l5-inf/ux/shots/`.

## Notas (1-10)

| | A | B |
|---|---|---|
| Claridad | 7 (avanzado: 5) | 7 |
| Sencillez | 6 (avanzado: 3) | 8 |
| Ganas de seguir | 8 | 6 |
| Aspecto | 9 | 6 |

**Veredicto:** gana A en aspecto, personaje y ganas de seguir. B es más sencillo y explica mejor cada compra. Conviene partir de A y copiarle a B el aviso de compra.

## Prueba de 5 segundos y medidas
| Pantalla | A | B |
|---|---|---|
| Primer viaje | Se entiende: "ARRASTRA" y la mano (`a-00`) | Igual, además dice la meta: "llega al corazón" (`b-00`). Lleva un botón MEJORAS antes de jugar |
| Resultado nuevo | Claro: metros, 9 cartas, OTRA VEZ (`a-r1-end`) | Claro (`b-r1-end`) |
| Resultado desde el viaje 4-6 | Compiten Equipo, aviso de objeto, franja de zonas, meta, gemas, 9 cartas y el botón (`a-r7-end`) | Sigue igual de limpio (`b-r5-end`) |
| Avanzado | Muro de cartas (`t-rico2-40`) | No probado |
| Equipo | El gusano y 4 huecos se entienden; las ★ no (`e-rico2-40`) | No visto |
| Mapa | Muy claro, el mejor de A (`m-rico2-40`) | No visto |
| Guardián | Se ve quién es; no cómo vencerlo (`g-5`) | No visto |

- **Decisiones entre viajes (A):** 1 al principio, 3 a 6 entre los viajes 4 y 10. Avanzado: 14 cartas pagables de 18 (real1-40) y 28 de 30 (rico2-40). **B:** 1 a 3 en 5 viajes.
- **Se notan las compras:** A sí, en cifras (89 a 300 m y 51 a 1323 gemas en 8 viajes). B más despacio (66 a 114 m en 5).
- **Callejones sin salida:** no encontré ninguno en A ni en B.
- **Texto:** en A lo visible mide 14 px o más (medido en el resultado). Se lee bien. B se ve parecido (no medido).
- **Pulgar:** OTRA VEZ y las cartas quedan bien. Los avisos PONÉRMELO/VALE, Equipo, Mapa y ajustes quedan arriba.

## Hallazgos en A

### GRAVE
1. **La meta muestra "2.8863120765855683/25"** en el resultado (`h-end`, partida real1-6 tras un viaje). Arreglo: redondear hacia abajo al pintar (y al guardar).
2. **El jugador avanzado recibe un muro de compras:** unas 30 cartas en varias pantallas de desplazamiento, con 573 k gemas y mejoras de 150 a 950 sin comprar (`t-rico2-40`, `t2-rico2-40`). Arreglo: "Comprar todo lo barato", ordenar por relevancia y plegar el resto en "Más mejoras".
3. **Al volver, "Las gemas se cuentan de diez en diez: compran lo mismo que antes"** no se entiende y tapa la pantalla (`s-real1-40`). Arreglo: "Ahora solo hay gemas. Tus minerales y fichas se han cambiado por gemas: tienes X". Comprobar antes que la conversión sea esa.
4. **Franja azul lisa en el tercio superior al excavar hacia arriba** en Grutas (`hilda-up-4`, `mordi-up-4`). La vi tras usar la partida rico2-40. Arreglo: pintar fondo de cueva o limitar la cámara.

### MEDIO
5. **"Energía 9 s ▸ 9 s, faltan 252 k"**: compra que no cambia nada (`t-rico2-20`). Arreglo: marcar "Máximo" o mostrar decimales.
6. **Subir obliga a poner el dedo por encima del gusano**, que está a unos 300 px del borde superior. Con el dedo debajo, aunque lo arrastres hacia arriba, no sube. La meta "Vuelve a subir 25 m" lo exige. Arreglo: probar mando relativo por defecto o bajar la cámara al subir.
7. **Guardián Don Nabo sin pista visible** de cómo dañarlo; el nombre sale dos veces, el grande sobre la acción, y los nabos pequeños parecen más jefes (`g-5`, `g-6`). Arreglo: cambiar el nombre grande por una orden corta ("¡Muérdele por…!") con flecha.
8. **Palabras que no se entienden:** Miga, Furia frente a ¡FRENESÍ!, "Cañón 0 m ▸ 50 m", "Onda cada 27" (sin unidad), Surco, Sorbo, "Vuelve a subir". Arreglo: una línea de explicación al tocar o bajo el nombre ("Cañón: empiezas a 50 m"); usar una sola palabra para Furia/Frenesí.
9. **El aviso de compra tapa las 3 primeras cartas** y dice poco: "¡Bocaza! Muerdes más" (`a-buy1`). B lo pone arriba, con efecto y antes ▸ después (`b-r1-after`). Copiarlo.
10. **Avisos de objetos:** piden un VALE para una repetida de +5 gemas (frente a +833 del viaje) (`a-r9-end`); "Palas" sale con VALE sin decir si la llevo (`a-r10-end`); "Corteza" anuncia solo lo bueno y su ficha añade "Vas algo más lento" (`a-eq-coraza`). Arreglo: repetidas en una línea que se va sola; el inconveniente también en el aviso.
11. **Las ★ de Equipo** (hasta 11 botones dorados) no dicen qué son. Son conjuntos completos (`e-rico2-40`, `e-star`). Arreglo: un solo botón "Conjuntos 11 ★".
12. **En frenesí la cabeza enorme se sale por el borde** y queda bajo la barra de profundidad (`hilda-rt-1`). Arreglo: margen lateral o cámara con algo de desplazamiento horizontal.

### LEVE
13. Dibujo de Bolo bloqueado cortado por la derecha (`a-eq-locked`). Su meta nombra "habilidad" y "aliado", que un jugador nuevo aún no ha visto presentados.
14. El mismo botón se llama OTRA VEZ, EXCAVAR y en la pausa se habla de "viaje". Unificar.
15. Precios "9500" junto a "10 k" (`t2-rico2-40`). Usar "9,5 k".
16. El Mapa usa "¡Despierto!" y el resultado muestra a la vez "314 m tu récord" y "¡Despierto!" con corazón a 560 m (`t-rico2-40`): parece contradictorio.

## B (lo visto)
- MEDIO: gusano y gemas pequeños y planos; el personaje transmite poco (`b-r1-mid3`).
- LEVE: textos flotantes sin contexto y superpuestos: "¡taza!", "x10" sobre otro texto (`b-r1-mid12`, `b-r5-mid12`).
- LEVE: las rayitas de nivel sobre cada carta casi no se ven.
- Bien: compra muy explicada, pocas cartas, "en ronda 3" y monedas claras.

## Movimiento de los cuatro personajes (A)
Mordi, Bolo, Hilda y Zumbo parecen vivos abajo, a los lados y arriba: el cuerpo se articula y sigue a la cabeza, y gesticulan (`strip-mordi`, `strip-bolo`, `strip-hilda`, `strip-zumbo`). Al subir la cabeza sigue mirando de frente, sin molestar.

## Qué quitar
- "Ver FPS" en Ajustes (`a-ajustes`).
- El VALE de las piezas repetidas.
- El nombre gigante duplicado del guardián.
- Para avanzados: las mejoras baratas sueltas (comprarlas solas o en bloque).

## Qué no tocar
- Arte, personajes, frenesí y fondos por mundo.
- Primer viaje sin menús y aparición gradual de Equipo, Mapa y metas.
- Cartas con antes ▸ después, "faltan N" con barra y candado con "viaje N".
- OTRA VEZ grande abajo.
- Mapa y la franja de zonas hasta el corazón.

## No probado
Vencer a un guardián (llegué a Don Nabo saltando profundidad con `#debug` y el viaje acabó sin golpearle); guardianes de otros mundos; comprar en partidas avanzadas; personajes bloqueados en juego; Ajustes > Mando y lectura; copiar/pegar partida; sonido y vibración; otros tamaños; rendimiento; en B, partidas avanzadas y "Camino al corazón". Las partidas "rico2" parecen artificialmente ricas: el hallazgo 2 pesa algo menos en una partida normal, pero real1-40 (107 k) también lo muestra.
