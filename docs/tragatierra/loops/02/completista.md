# Loop 2 · Completista y economista

## 1. Qué hice y cuánto
- **Partida real** (Playwright, 390x844, toques, partida nueva): un viaje con dedo en zigzag, corte a media partida y reapertura, Madriguera, Taller, Misiones, Plaza, Museo y Equipo. **No hice 320x568** ni recargas tras cofre o con diálogo. El recorrido de pantallas avanzadas se anuló por orden del coordinador (se están rehaciendo y la máquina iba saturada).
- **Motor real y bots** de `tools/` (copia en `l2-inf/completista/`):
  - `economia.mjs -v`, 6 partidas completas (bueno, normal y torpe, semillas 1 y 2).
  - `sim2.mjs` (mío), completista: abre, equipa, **fabrica en cuanto puede**, gira la ruleta, compra en Bazar y Fragua, reclama logros y museo y persigue una misión 1 de cada 3 viajes (todos tras el 3.er corazón). 3 jugadores, 1 semilla: 225, 300 y 325 viajes (4,9 · 6,9 · 8,1 h, con 15 s de menú por viaje). Es un techo de velocidad, no un jugador medio.
  - `posibles.mjs`, `ayuno2.mjs` (cada estrella perseguida); `camino*.mjs` (búsqueda de rutas sobre mapas reales); `atajo.mjs`, `granja.mjs`.
- **¿Se comportan como personas?** En lo grueso sí. Primer viaje: bot normal 109 m / 53 s, torpe 90 m; mi dedo en zigzag 88 m en unos 40 s. Límites: ven la rejilla sin error y **no saben esquivar** (gemas, miel, habilidad). Un «nunca» del bot no prueba imposibilidad; por eso lo comprobé aparte con rutas.
- Soy un modelo que simula; no medí diversión ni tiempos de menú humanos.

## 2. Funciona y no se debe tocar
1. Viaje cortado: al reabrir sale «Tu viaje se cortó» y se conserva lo comido (observado: +488 gemas, +2 ámbar, 82 m).
2. El árbol ya no se regala: al 3.er corazón lleva 118/204 (bueno), 134 (normal), 161 (torpe) en `sim2`.
3. Primera hora densa: 26 a 32 novedades, 2,2 a 2,8 compras por viaje, ningún tramo sin nada de más de 1 viaje.
4. Abandonar ya no rinde: sin 30 s activos el viaje no cuenta y el mineral va a la mitad. Salir al aterrizar de un atajo da menos gemas/s que jugar (`granja.mjs`).
5. Miel y vetas: las misiones «sin miel» sí tienen ruta (13 a 15 de 15 mapas), y «sin resonar» casi siempre (15 a 19 de 20).

## 3. Hallazgos
| n.º | Gravedad | Qué (observado) | Pasos / prueba | Arreglo propuesto |
|---|---|---|---|---|
|1|GRAVE|**Un atajo regala estrellas.** En el juego real, con el atajo de 200 m: **10 estrellas en 3,3 s** yendo recto. Incluye «Encadena 6 raíces sin usar tu habilidad», «Llega a 100 m en menos de 45 s», «Rompe 10 rocas». El aterrizaje cuenta como profundidad, raíces y rocas propias. En el motor (20 semillas): Panal 230 m da 10 estrellas 20/20 («Baja 220 m sin habilidad ni aliados», «200 m en menos de 80 s»); Grutas 220 m, 7 fijas. Se cobran aunque salgas enseguida (código: `aplicaViaje`).|`j5.mjs` (captura `completista/caps/j5-3s.png`); `atajo.mjs`|Que las estrellas cuenten desde el aterrizaje: `prof - inicio`, contadores a cero tras el cañón, o sin estrellas de profundidad y tiempo en viajes con atajo.|
|2|GRAVE|**«A dieta» ★1 (baja 30 m sin comer ni una gema) es imposible en cuanto compras Imán**: el imán come solo. Con Imán 1 no hay ruta en **0 de 20 mapas** (60/60 sin mejoras). El Imán no se puede quitar. ★2 con Imán y Bocaza al máximo: ruta en 7 de 20. Los 3 jugadores acaban sin ninguna de las 3 (esto último mezcla torpeza del bot).|`camino.mjs`, `camino2.mjs` (ignoran rocas y enemigos, o sea optimistas). Salida no anunciada: el reto «Boca pequeña» anula el imán (código).|No contar las gemas que trae el imán, o apagar el imán mientras `gemas == 0`, o decir en la ficha «usa Boca pequeña».|
|3|GRAVE|**Los conjuntos se completan de golpe.** `sim2`: 9/12 en los viajes 14, 28 y 38 (menos de 1 h). Al despertar el Huerto: 23-26 piezas → 34-36 en ese viaje. Al despertar las Grutas: 36 → 47. La 48.ª (amuleto de la Corona) llega con el 3.er corazón. Es la queja «con poquitas mejoras ya llega el resto». Influyen la chatarra, fichas y gemas guardadas, que se vuelcan en el mundo nuevo (fabricó 19 o 20 piezas; el resto, cofres y ruleta).|`sim2.mjs`, `resumen.py`|Los conjuntos de un mundo que no se puedan fabricar hasta N viajes allí (o hasta tener 2 piezas), con la 4.ª de cofre o misión propia; chatarra por mundo.|
|4|GRAVE|**Las novedades se acaban en la 1.ª hora.** Novedades por hora (bueno): 32, 3, 2, 1, 1. Piezas: 36, 11, 1, 0. Normal: en la hora 3, 0 piezas, +2 estrellas, 21 viajes seguidos sin estrella ni pieza. Mascotas 4/4 al viaje 13-38; aspectos 8/8 al 25-49; personajes y aliados al máximo; logros 15/15 al 100.|`sim2.mjs`, `resumen.py`|Repartir aliados, aspectos, mascotas y conjuntos entre los tres mundos y por hondura; contenido nuevo cada ~8 viajes entre la hora 2 y la 5.|
|5|MEDIO|**Las gemas sobran por millones.** Saldo tras 7-8 h: 6,7-6,9 M (normal y torpe); 1,25 M a las 5 h (bueno). `economia.mjs` (sin completismo): 85 000 a 840 000 al 3.er corazón. La Fragua se para sola (32-40 usos por mineral a ×1,2: la siguiente oferta ronda los millones) y las fichas de maestría ya no traen nada nuevo. El ámbar también sobra (hasta 757).|`sim2`, `economia`|Sumidero de gemas sin fin con premio visible (prestigio, decorar la Madriguera) con curva que no se dispare; convertir mineral sobrante.|
|6|MEDIO|**Tras el 3.er corazón no hay final ni meta nueva**: mismo «¡Corazón despierto!». Quedan 43 a 86 niveles de árbol (+x %), 55-60 estrellas, templar piezas y la Presión, cuya paga extra es en gemas (sobran) y mineral. En las últimas horas: 0,09-0,25 compras por viaje, hasta 55 viajes sin novedad.|`sim2`; `ui/resultado.js`, `ui/historia.js`|Lámina final y algo que se abra: mundo nuevo o generado, constelación o un viaje sin fin.|
|7|MEDIO|**Cofres y chatarra pierden sentido** con las 48 templadas (viaje 155-202): se habían abierto ya cientos (479-748 al final, con compras en Bazar) y cada uno da solo chatarra → fichas → gemas que sobran.|`sim2`|Con la colección templada, que el cofre dé cosmética, mineral o puntos de prestigio.|
|8|MEDIO|**«Entra en una cámara oculta desde abajo»** (6 estrellas entre los tres mundos) solo puede cumplirse un viaje de cada dos: las cámaras rotan 3 de 6 por viaje. Nada lo dice. Comprobado: 0/40 en viaje par del mundo, 60/60 en impar.|`posibles.mjs`, `ayuno2`; `motor/viaje.js` (escenas)|Si la estrella está pendiente, meter siempre la cámara; o decir «aparece algunos viajes».|
|9|LEVE|«Con un solo aliado» se cumple también con cero; las estrellas primeras salen a montones (6-7 en el viaje 1).|código `retos.js`; `sim2`|Texto «con un aliado como mucho» en todas.|

**Sin verificar** (el bot no lo logra y no hice prueba de ruta): h-descenso3, c-director2, p-pegajoso3, p-prisa3, p-solo1. No los doy como imposibles.

### Cifras por jugador (`sim2`, completista agresivo)
| | bueno | normal | torpe |
|---|---|---|---|
|Corazón Huerto (viaje / h)|13 / 0,29|28 / 0,70|38 / 1,0|
|Corazón Grutas|68 / 1,6|52 / 1,3|125 / 3,5|
|Corazón Panal y 12 conjuntos|95 / 2,15|125 / 3,1|176 / 4,7|
|Todo templado|155 / 3,5|164 / 4,2|202 / 5,5|
|Árbol 204/204|no (≥192 a 4,9 h)|no (202 a 6,9 h)|sí, ~8 h|
|Estrellas al acabar|118/126|118/126|119/126|

Sin completismo (`economia.mjs`), 3.er corazón: bueno viaje 103-113 (2,2-2,4 h), normal 132-143 (3,3-3,6 h), torpe 181-197 (4,8-5,5 h).

**Compras por viaje y tramos vacíos** (`sim2`, bueno, por hora): 2,75 · 1,32 · 1,12 · 0,71 · 0,55. Viajes sin ninguna compra: 1 de 44, 5 de 44, 10 de 42, 22 de 48, 31 de 47.

## 4. Ganas de volver mañana: 5/10
La primera hora es buena. Pero un completista ve casi toda la colección en esa hora, luego persigue porcentajes con la moneda grande sobrando, y una estrella se le queda bloqueada por comprar el Imán.

## 5. Tres ideas
1. Estrellas solo por lo jugado (cierra el atajo) y revisar toda condición contra las mejoras compradas (imán, aliados, atajo).
2. Racionar la colección: cada mundo trae sus conjuntos, un aliado y una mascota a lo largo de sus viajes, no al abrirse.
3. Un final con puerta abierta: lámina al 3.er corazón y una meta repetible que se trague gemas y cofres.

## Regresiones (frente a `loops/01`, leído después de la tabla)
**Siguen vivos**
- D3 (GRAVE, las gemas dejan de servir): vivo; ahora hay Fragua, pero se atasca (hallazgo 5).
- D4 (GRAVE, meseta sin novedades): vivo (hallazgo 4).

**Parecen resueltos** (leído en código; no repetí sus pruebas con toques)
- D1 y D2 (abandonar cobra y multiplica mineral): regla de 30 s y mineral a la mitad.
- D8 (sellos solo en gemas): pagan mineral o fichas.
- D10: cada mundo suelta también mineral del anterior; ahora lo que sobra es ámbar.
- Misiones con premio en gemas sin valor: cambiado a chatarra y fichas.
- Cartas de mutación inútiles: filtradas.

**No comprobados**: D5, D6, D7, D9, D11 y lo de interfaz.
