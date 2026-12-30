# Loop 2: primera sesión (persona nueva + especialista en UX móvil)

Soy un modelo que simula a esa persona: el "no lo entiendo" es un juicio, no una prueba con gente.

## 1. Qué hice y cuánto
- 390x844, deviceScaleFactor 1, toques reales, `#debug` solo para leer estado. Capturas en `l2-inf/ps/shots/`.
- **6 viajes completos seguidos** comprando (el 7º se cortó al pararme), más 2 viajes de una primera partida que perdí al reiniciar mi propio arnés (no es fallo del juego). **No llegué a 15**: me pidieron parar.
- **No visto:** 320x568, Bazar, Sastrería, pantalla de Mascotas, Presión desbloqueada, conjuntos puestos, retos activados.
- Recargas sin pérdida: tras comprar, con el aviso del huevo abierto, a mitad de la apertura de un cofre (la pieza se conserva) y al girar la ruleta (el premio se concede, pero no se llega a ver). No probé a mitad de viaje.
- El código solo lo abrí para el contraste y el destino de «VER».

## 2. Lo que funciona y no se debe tocar
1. «ARRASTRA y llega al corazón» con la mano: se entiende al instante (`00-inicio`).
2. Hoja de mejora: qué hace, antes → después, precio y botón grande abajo (`02-e`).
3. Cartas de mutación: tres, con efecto claro y «Dura lo que dure este viaje» (`01-mut`).
4. Resultado: desglose «comiendo + por llegar hondo», «Tienes para N mejoras» y OTRA VEZ al alcance del pulgar (`01-fin`).
5. Barras «Se abre tras tu próximo viaje» y «haz 6 viajes»: dicen cómo abrir cada puesto (`t4-plaza`).

## Las tres zonas señaladas: dónde se confunde
**Plaza**
- La Madriguera ya tiene «Mejoras» y «Equipo»; la Plaza repite esos destinos como «Taller» y «Nidal». El Nidal abre la pantalla «Equipo» (`t6-nidal`). Dos nombres y dos caminos para lo mismo.
- Primera visita (viaje 3): 5 de 7 puestos con candado, y el Taller y la Armería ya eran conocidos (`t4-plaza`).
- La mascota «Dudas» llega en el viaje 5 y el puesto Mascotas sigue cerrado hasta «12 viajes o despertar el Huerto» (`v05`, `t6-mascotas`).

**Misiones**
- Lista larga de golpe (14 visibles o desplazando), con estrellas, barra «0/3 fijadas», tres monedas de premio y requisitos como «con un solo aliado» antes de tener aliados (`t4-misiones`).
- La «Siguiente meta» del viaje 1 es «Baja 250 m con un solo aliado como mucho» (llegué a 88 m, sin aliados) y se repite igual tras cada viaje.
- En el resultado aparece el mismo nombre dos veces («Tirachinas») con textos distintos (`03-fin`): no se ve que son escalones de una misión.
- No se explica para qué sirve fijar, ni qué dan las ★.

**Desbloqueo del equipo (aliados y piezas)**
- «¡Has encontrado! Un huevo», y en Equipo dice «Un huevo te espera: excava y recógelo» (`03-fin`, `03-aliados`). No sé si lo tengo.
- Aliados: hueco «Libre !» sin nadie que poner, otro «Mejora Manada», otro «Más adelante», y una pila de candados con misiones como requisito.
- Armería: «La más cercana: Sierra / Hojalatero del Huerto: faltan 4 / Pieza nueva segura: faltan 20 viajes». No se entiende qué es «la más cercana» ni que «Hojalatero» es un conjunto, y cambia en cada cofre (Sierra → Tenaza → Palas) (`t4-armeria`, `t6-premio`).

## 3. Hallazgos
| N.º | Gravedad | Qué | Pasos | Captura / medida | Arreglo propuesto |
|---|---|---|---|---|---|
|1|GRAVE|Precio que no te alcanza en rosa `#ff9d9d` sobre tarjeta de madera clara: **contraste 1,08:1** (mínimo 4,5). En la misma madera, blanco daría 2,16.|Bazar: tarjeta `arena` con precio `falta`|Confirmado con `ui/estilo.css:36,61`, `ui/bazar.js` y el color de la madera medido (227,164,94). No vi el Bazar. Afecta a todo `.precio` dentro de `.tarjeta.arena` (y probablemente `.oro`, sin medir).|`.tarjeta.arena .parte.falta,.tarjeta.oro .parte.falta{color:#8a0f1f}` y medir, o precio sobre pastilla oscura, como en la hoja de mejora|
|2|GRAVE|Huevo «encontrado» que aún no se tiene|Viaje 2 → aviso → Equipo › Aliados|`03-fin`, `03-aliados`|«Hay un huevo enterrado: recógelo en tu próximo viaje», sin «VER»; o entregarlo ya|
|3|GRAVE|Misiones: demasiado de golpe y metas imposibles de entender al principio|Viaje 3 › Misiones; resultado del viaje 1|`t4-misiones`, `01-fin`|Empezar con 3 misiones activas sin condiciones de aliado; la lista completa, después|
|4|MEDIO|Mascota regalada con su puesto cerrado; «VER» apunta a `mascotas` (`ui/resultado.js`, no lo pulsé)|Viaje 5|`v05`, `t6-mascotas`|Abrir Mascotas al dar la primera, o no darla antes|
|5|MEDIO|Plaza y Madriguera duplican Taller/Mejoras y Nidal/Equipo|Madriguera › La Plaza|`t4-plaza`, `t6-nidal`|Un solo sitio y un solo nombre por función; en la Plaza solo lo que no está en la Madriguera|
|6|MEDIO|Armería: «La más cercana…» ilegible como idea; 20 viajes, conjuntos y «raro seguro en 6» a la vez|Viaje 3 › Armería / cofre|`t4-armeria`, `t4-cofre`|«Conjunto Hojalatero: 0 de 4 piezas», una sola meta fija|
|7|MEDIO|«Puedes mejorar 1 cosa» abre la pestaña Boca, donde nada se puede pagar (Bocaza 500 con 472); lo asequible está en Cuerpo|Viaje 1 (primera partida)|`02-c`|Abrir en la pestaña con algo asequible|
|8|MEDIO|La historia se cuela entre tocar «mejorar» y ver el Taller|Viaje 1|`02-a`|Ponerla antes del primer viaje o al volver a la Madriguera|
|9|MEDIO|Fragua visible desde el viaje 1: pide 8000 gemas (tengo 600), con prisma, jalea y ficha. Además, las pestañas saltan de y=232 a y=82|Taller › Fragua|`03-fragua`|Mostrarla cuando se pueda pagar el primer cambio; pestañas fijas|
|10|MEDIO|Decisiones disparadas: «elige entre 2», 5, 9 y 13 entre el viaje 1 y el 4, repartidas en 5 pestañas, más Equipo, cofres y misiones|Resultados|`t3-taller`, `v05`|Destacar una compra recomendada|
|11|MEDIO|Monedas sin presentar: ámbar, ficha (marcador «0») y chatarra (icono con número, «10», «60»)|Resultado del viaje 1, Armería|`01-fin`, `t4-armeria`|Mostrar cada una al ganarla por primera vez, con su nombre y uso|
|12|MEDIO|Preparar en el viaje 3: Presión bloqueada con tres porcentajes y Retos («cobras si llegas a la mitad de tu récord») sin decir qué gano en concreto ni verse cómo se activan|Madriguera › Preparar|`t4-preparar`|Ocultar Presión hasta abrirla; retos con interruptor visible|
|13|LEVE|Botón redondo «Glotonería», barra rosa con dientes y topo/ámbar en el viaje sin explicación|Viaje 1|`01-jugando`|Un rótulo de una línea la primera vez|
|14|LEVE|Textos flotantes encimados («¡nunca tan hondo!» sobre otro aviso)|Viaje 1|`01-b`|Poner en cola o separar|
|15|LEVE|«media 37,3 %» en la ruleta no se entiende|Ruleta|`t7-ruleta`|Quitarlo o llevarlo a un «?»|
|16|LEVE|Dos avisos encadenados tras un viaje (puesto + huevo)|Viaje 4|`t5-res`|Uno por viaje|

Alcance del pulgar: bien en general (acciones principales abajo). Excepciones: pestañas de mundo/Fragua del Taller y tira de personajes, arriba.

## Regresiones
No revisadas: me pidieron parar antes de leer `docs/tragatierra/loops/01/`. Queda pendiente.

## 4. Ganas de volver mañana: 6/10
El viaje y la compra enganchan y siempre hay algo nuevo, pero a partir del viaje 3 llegan puestos, monedas y listas más rápido de lo que se entienden.

## 5. Tres ideas
1. Un sistema nuevo cada vez y solo cuando ya se puede usar, con una tarjeta: qué es, qué hago, qué gano.
2. Un único mapa de destinos (fusionar Plaza y Madriguera).
3. Tras cada viaje, un solo «Siguiente paso» alcanzable en 1–2 viajes, con un botón que lleve justo allí.
