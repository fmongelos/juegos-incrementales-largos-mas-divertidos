# QA de Tragatierra (tt-v7g) · 440x868, 390x844, 320x568

**Método.** Chromium con Playwright y servidor propio. No soy una persona jugando: los viajes los juega el jugador simulado del proyecto (`tools/bot.mjs`) o un guion de dedo, y muchas situaciones se montan con saltos de depuración (`#debug`: mejoras al máximo, cofres forzados, récords, cambio de pantalla). "Node" = módulos del juego sin interfaz. No se ha editado el juego (solo en el apartado 6 se expuso en memoria la posición del cuerpo). Rutas de captura: `cap/`.

## GRAVE
Ninguno reproducido.

## MEDIO

**M1. Recargar celebrando (o justo antes) se come la fiesta, y con el tercer corazón también la historia.** 12 de 12 recargas (Huerto y Panal, 3 tamaños).
- Pasos: llegar al corazón → recargar en "¡Despertaste…!". Se abre Mejoras sin fiesta; el mundo sí queda abierto.
- Recargar durante los 3 s de gloria (antes de la fiesta) sale "Tu viaje se cortó" y no se nombra el corazón (`cap/recarga-gloria-huerto-390.png`).
- En Panal, `historia3` queda sin marcar y la lámina "¿Quién los durmió?" no sale: depende de volver a ganar un viaje.
- Gravedad: no se pierde progreso ni gemas, pero es el momento grande del juego y en el móvil es fácil (la app se cierra sola al cambiar a otra). La ventana de la gloria es la peor porque dice que el viaje "se cortó" a quien ha ganado.
- Arreglo: en `aplicaViaje` guardar `p.porCelebrar = informe.despierta`; `mejoras.monta` llama a `celebra` si existe; borrarlo en el botón. La historia, que dependa solo del número de corazones y de su marca, no de `i.gano`.
- Archivos: `src/meta/progreso.js`, `src/ui/mejoras.js`, `src/main.js` (viajeCortado).

**M2. El aviso "¡Hay cambios!" no dice que desaparecen cosas.** 5 de 5 partidas, 3 tamaños.
- La mascota puesta deja de estar (`mascota` pasa de pelusa a null en las 5) y ya no hay pantalla de mascotas.
- Fichas, chatarra y minerales desaparecen (los cofres sin abrir se abren solos, sin decirlo). El pago está topado al precio de tres tarjetas: rico2-40 tenía 61 fichas y 2401 de chatarra, y sus gemas pasan de 5 722 282 a 573 228 (la décima parte más unas 1000).
- El aviso solo dice "Todo en una pantalla y solo con gemas" y "Tus mejoras, piezas y aliados siguen contigo".
- Captura: `cap/aviso-rico2-40-320.png`. Archivo: `src/meta/tarjetas.js` (avisa, migrar).

**M3. A 320x568 no se ve "¡Meta cumplida!" ni el avance de la meta cuando aparece "Comprar todo".** Visto en todas las capturas a 320 con ese botón (`cap/cofre-repetida-320.png`, `cap/venta-1-320.png`; comparar con 390/440).
- La meta se cobra, pero el jugador no se entera. Archivo: `src/ui/mejoras.js` (`const meta = todo && baja ? …`).

**M4. El contador de metas de un solo viaje engaña.** Node, 2 de 2; visto también en pantalla (`cap/cortado-320.png`, "1/2").
- "Consigue ¡FRENESÍ! dos veces": un viaje con 1 y otro con 1 → sigue 1/2 y no se cobra.
- "Rompe 10 rocas": 7 y luego 3 → 7/10. Es el mejor viaje, no la suma, y el texto no lo dice.
- Archivos: `src/meta/tarjetas.js` (sigueMeta), `src/datos/metas.js`.

**M5. La pieza automática rompe lo que el jugador montó.** Node, no por interfaz; determinista.
- Con el conjunto Granjero 4/4 (común) puesto, ganar una coraza rara la cambia y se pierde el conjunto.
- Teniendo una rara, elegir a mano una común y ganar otra rara: se pone la nueva y pisa la elección.
- Una rara elegida a mano sí se respeta frente a otra rara.
- Archivo: `src/meta/tarjetas.js` (mejorQuePuesta, estrenaPieza: solo mira la rareza).

**M6. Con el almacenamiento lleno puede salir en bucle "Abierto en otra pestaña".** Depuración: `setItem` forzado a fallar en una partida existente.
- Todas las escrituras fallan: 3 de 3 tamaños; pulsar "Jugar aquí" 3 veces no lo quita.
- Cupo exacto (solo falla lo que crece): 1 de 3 (440), según la longitud del identificador aleatorio de pestaña.
- Causa: no se puede escribir `tragatierra.tab` y queda el de la pestaña anterior. Captura `cap/alm-todo-falla-390.png`. Archivo: `src/meta/guardado.js` (carga, tomar, guarda).
- Es un caso raro, pero bloquea el juego.

**M7. Con las mejoras al máximo el bicho va descontrolado, sobre todo Hilda.** Depuración (todas las tarjetas al tope); Hilda 3 de 3 tamaños.
- Hilda llega a 8,5 casillas en un fotograma (la pantalla tiene 15 de ancho); Mordi a 2,1. Con la partida rico2-40 el máximo es 0,4 a 1,0.
- No sé cuánto tarda un jugador real en llegar a ese tope. Archivos: `src/motor/viaje.js` (vel × furia × impulso × subir × hilo, sin techo), `src/datos/tarjetas.js`.

## LEVE
- **L1.** El aviso dice "El corazón está más hondo, 1600 m": es la cifra del Huerto, aunque el jugador esté en las Grutas (2100) o ya lo tenga despierto. 3 de 5 partidas (real1-40, rico2-20, rico2-40). `tarjetas.js`.
- **L2.** "Gemas y precios se dividen entre 10: tienes N": N incluye además lo vendido (real1-6: 3988 → 729, no 399), así que la cuenta no cuadra a ojo. No pude comprobar "compran lo mismo" porque la tienda es otra.
- **L3.** La tira de la pieza no dice si quedó puesta y nombra solo una: con 2 nuevas puestas solo sale "Montículo" (3 de 3 tamaños). `mejoras.js`.
- **L4.** Esa tira tapa Equipo, Mapa y Ajustes unos 2,8 s (`cap/cofre-repetida-320.png`).
- **L5.** Letra grande a 320: el nombre de la pieza se corta, "Manto …" (1 de 1, `cap/grande-resultado-320.png`).
- **L6.** "Vence a La Geoda" sale con récord 1140 m y la Geoda está a 2100 (Node). Contradice "en uno a tres viajes". `datos/metas.js`.
- **L7.** La cabeza cambia mucho de tamaño al acercarse a las paredes y, grande, tapa casi todo el cuerpo en horizontal (`cap/tira-mordi.png`, filas izquierda, cruza y vuelta180). Parece intencionado. `dibujo/render.js`.

## Lo que pasó
- **Vuelta con partida antigua** (real1-1, real1-6, real1-40, rico2-20, rico2-40 × 3 tamaños): el aviso sale, vuelve al recargar antes de VALE y no vuelve después; cabe entero.
  - No se pierde ninguna pieza, personaje ni aliado; las puestas se mantienen; corazones y colores también.
  - Las cifras principales (boca, velocidad, imán, energía) quedan iguales o mejores; la fuerza baja un 3-5 % en 4 partidas. real1-1 recibe además Miga y Conchi.
- **Repetidas:** la cantidad mostrada es la cobrada (+36 sin cofre, +381 con cofre extra; diferencia real 345 = 381−36; 440 y 320).
- **Metas:** las 40 se cobran una sola vez (Node, con cuentas sintéticas). Con el jugador simulado todas se alcanzan con perfil fuerte o al máximo (la Geoda y la Reina piden mejoras muy altas).
- **Corazones:** fiesta, botón, mundo nuevo y "OTRA VEZ" en el mundo correcto (Huerto, Grutas, Panal; 3 tamaños), sin cortes.
- **Toques:** doble toque en VALE no compra; doble en una carta compra 1; doble "OTRA VEZ" lanza un viaje; las ráfagas no dejan gemas negativas; un segundo dedo no quita el mando.
- **Girar** pausa y enseña "Gira el móvil"; **ocultar** congela y vuelve en pausa.
- **Recargar a medio viaje:** paga una vez; una segunda recarga no paga otra.
- **Letra grande:** sin desbordes horizontales salvo L5.
- **Sin almacenamiento desde el inicio** (sin acceso o lleno, 390 y 320): se juega y se avisa.
- **Movimiento** (Mordi, Bolo, Hilda, Zumbo, partida rico2-40, 3 tamaños, unos 600 fotogramas cada uno, con giros, subida y cruce de túnel): 0 saltos del cuerpo respecto a la cabeza. Tiras en `cap/tira-*.png` (390).

## Sin probar
- Móvil real, iPhone/Safari, sonido, vibración y rendimiento.
- Guardado en la nube y dos pestañas reales.
- Primera partida desde cero como persona; ritmo y diversión.
- Equipo automático por la interfaz en los casos de M5; "PONÉRMELO" y fabricar piezas.
- Planetas sin fin, lámina final y ajuste de mando relativo.
- Jugar las 40 metas una a una en el navegador.
- Las tiras de movimiento se miraron muestreadas (6 por maniobra), no fotograma a fotograma.
