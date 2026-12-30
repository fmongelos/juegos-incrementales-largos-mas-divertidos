# Tres jugadores (soy un modelo simulando personas; las puntuaciones son opinión)

## 1) Qué hice
Copia `l1b`, toques táctiles reales (CDP), Playwright. Tres partidas guardadas separadas: A fan de survivors (390x844, ~10 viajes orgánicos), B ratos de 5 minutos (320x568, ~5 viajes, app cerrada a medias, vuelta +3 días con reloj falseado), C completista (390x844, 1 viaje y todas las pantallas). **Con #debug**: partida aparte con mejoras del Huerto a nivel ≤3, Miga y Pelusa y atajo de 200 m; energía forzada a ~3 s para ver el final. El dedo lo movía un guion en zigzag, así que destreza y profundidades orgánicas no son representativas. Capturas en `scratchpad/tj/shots/`.

## 2) Lo que funciona (no tocar)
1. Arranca directo en la partida; viaje de 40-60 s.
2. Con la build avanzada el viaje sí culmina: 7 mutaciones, 2 evoluciones, frenesí y guardián en 53 s (A3-1-mut6, A31). La carta dorada «¡Evoluciona en…!» se entiende al instante.
3. Final: «¡Poca energía!», segundos grandes y borde de color (A39low).
4. «¡Has vuelto!»: dónde ibas, récord, misión y qué recoger (B11). Ocultar la app pausa sin perder nada (B15).
5. Álbum: cada conjunto dice bonus y dónde sale; pieza con «Buscar» y «Fabricar»; garantías de cofre visibles (C-set, A19).

## 3) Hallazgos
| n.º | Gravedad | Qué | Pasos | Captura | Arreglo |
|---|---|---|---|---|---|
| 1 | GRAVE | La ficha de cualquier misión muestra «[object HTMLDivElement],[object HTMLDivElement],[object HTMLDivElement]» en lugar de las 3 estrellas, premios y progreso | Misiones → tocar una (probado: Paraguas vivo) | C02 | `ui/misiones.js`: `...m.estrellas.map(...)` (el `el()` solo aplana un nivel) |
| 2 | MEDIO | «Voz de mando: tus aliados rinden el doble» se ofrece sin ningún aliado | 1.ª mutación con `aliados:{}` | A15 | filtrar en `progreso.js` si no hay aliados |
| 3 | MEDIO | «Patas de cera: la miel no te frena» sale en el Huerto; la miel solo existe en el Panal | Varias mutaciones en Huerto | log A, viaje 3 (elegida); confirmado en `datos/mundos` | restringir al Panal |
| 4 | MEDIO | Al principio no hay build: 2 mutaciones por viaje y 0 evoluciones en ~10 viajes orgánicos. La pista de evolución solo sale cuando ya tienes la pareja | Jugar Huerto sin mejoras | A2-6-mut2 | marcar «mitad de Aspiradora» en la primera carta; favorecer la pareja en la 2.ª oferta |
| 5 | MEDIO | No se ve la build: ni en el HUD ni en pausa hay mutaciones o evoluciones tomadas | 3 mutaciones → pausa | A34, A35 | fila de iconos en HUD o lista en pausa |
| 6 | MEDIO | Si el sistema cierra la app a medio viaje, se cobra en silencio: ni «seguir» ni resumen (808→954 gemas, sin aviso) | Viajar, cerrar pestaña, reabrir | B16 | tarjeta «Tu viaje se cortó: +X, Y m» |
| 7 | MEDIO | Premios con id interno: «hierro», «cristal», «corazon», «mordi-oro» con icono de ámbar; y «iman +5 %» | Museo → Logros / Hallazgos | C05, C04 | en `premio()` tratar `cofre` y `aspecto` con nombre e icono; «Imán» |
| 8 | LEVE | Hallazgos «???» sin decir cómo se consiguen (tocar no hace nada); se llaman «secretos» en Mascotas y «hallazgos» en Museo | Museo, Mascotas | C04 | «Salen excavando en El Huerto»; un solo nombre |
| 9 | LEVE | Planetas 4-8 «Próxima entrega» pero se anuncia Universo sin fin al despertar 8 corazones: meta hoy imposible | Planetas | C-mapa | decir «pronto» junto a 0/8 |
| 10 | LEVE | El HUD muestra p. ej. 31 gemas y el resultado 828: la paga por profundidad no se desglosa | Fin de viaje | A2-6 | línea «comido + profundidad» |
| 11 | LEVE | A 320x568, aliado nuevo y zonas abiertas quedan bajo las estrellas, fuera de vista | Fin de viaje con premios | B14 | novedades primero |

## Las tres personas
- **Survivors: 6/10** al principio, 8/10 con la build avanzada (#debug). Se iría tras 5-6 viajes del Huerto, a la segunda carta muerta y sin haber visto una evolución.
- **5 minutos dos veces al día: 8/10.** Un viaje entero cabe de sobra y la vuelta orienta muy bien. Se iría si una llamada le cierra un buen viaje y vuelve sin explicación (opinión). El cuento de introducción aparece al salir del primer resultado, no al empezar.
- **Completista: 4/10** (7 con el n.º 1 arreglado). Se iría al abrir una misión y ver «[object HTMLDivElement]». No vi nada imposible salvo el n.º 9. Los hallazgos dependen de suerte (3 nombres al azar por mundo, sin garantía vista en el código); las piezas no (garantías y forja). No jugué lo bastante para juzgar si los premios compensan a largo plazo.

## 4) Ganas de volver mañana: 6/10 (media)
El bucle y la vuelta enganchan; la ficha de misión rota y la build invisible o tardía restan.

## 5) Tres ideas
1. Build legible: iconos activos, «mitad de X» en cartas y sin cartas inútiles.
2. Una mutación temprana garantizada a los ~8 s y la pareja ofrecida una vez, para probar una evolución el primer día.
3. Resumen de «lo que casi tienes» (2-3 estrellas, pieza, hallazgo) con botón «ir a por ello».
