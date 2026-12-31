# QA de Tragatierra (tt-v71b) · 440x868, 390x844, 320x568

**Método.** Chromium con Playwright y servidor propio. No soy una persona jugando: los viajes los juega `tools/bot.mjs`. Uso saltos de depuración (`#debug`: mejoras al máximo, récords, corazones ya despiertos, metas fijadas, resultados fabricados para medir textos, almacén forzado a fallar). "Node" = módulos del juego sin interfaz. No he editado el juego. Rutas de captura: `cap/`.

## GRAVE
Ninguno reproducido.

## MEDIO

**M-A. Las partidas de tt-v7g pierden el avance de las metas que se suman (y las que ahora se suman vuelven a 0).**
- Pasos: en tt-v7g dejar a medias "Abre 3 cofres (se suman)" en 2/3 → abrir en tt-v71b → 0/3, sin aviso.
- Interfaz: 4 de 4 partidas con la meta de cofres a medias (real1-4, real1-12 x2, rico2-9: 2/3 → 0/3, 1/2 → 0/2). Captura `cap/m4-real1-4-amano.png`.
- Node: también 8/9 topos → 0/14, 9/10 rocas → 0/20, 2/3 raíces → 0/6, 11/12 miel → 0/20, 7/8 topos → 0/20, y las demás metas que se suman (`m4n.mjs`).
- Causa: el acumulado se guardaba en `total[cuenta]` y ahora se lee `total['cuenta:i']`; las que antes eran "en un viaje" guardaban el avance en `meta.hay`. No hay conversión.
- Es lo único guardado que he visto perderse. Archivos: `src/meta/tarjetas.js` (claveTotal, meta), `src/meta/progreso.js`, `src/meta/repara.js`.

**M-B. "+N ganadas" es menor que lo cobrado cuando cae una pieza nueva y además se venden repetidas.**
- Pasos: partida real1-6, viaje 19 del guion → sale "Guardado · Cepo romo"; "+2080 ganadas" y se pagan 2192 (112 sin explicar en ninguna línea). En 320: 2303 + meta 45 frente a 2464.
- Frecuencia: ese caso 3 de 3 tamaños; Node, 132 de 720 viajes simulados (hasta 524 de 5079). Captura `cap/falta-320.png`.
- En tt-v7g la cifra salía de la diferencia de la bolsa e incluía esa venta (leído en el código, no rejugado).
- Con pieza repetida, lo vendido tampoco entra en "+N": solo se ve en la tira "Repetida: +N gemas", 1,5 s.
- Archivo: `src/ui/mejoras.js` (`ganado = i.total + regalo`, falta `i.vendido`).

**M-C. La tira "Puesto / Guardado / Repetida" tapa ahora el título y los metros.**
- En todos los resultados con tira, 3 tamaños, normal y grande (24 de 24 montajes, y en viajes reales).
- A 320 tapa casi toda la cifra de metros mientras cuenta; a 390/440 tapa "¡Nuevo récord!" y el borde de los metros. Dura 1,5 s.
- Capturas `cap/tira-puesto-320.png`, `cap/tira-guardado-390.png`. Archivo: `src/ui/estilo.css` (`.p-barra .p-linea`, `inset:100%`).

**M-D. Con letra grande la línea de meta se rompe.**
- 390 grande: "Baja / 370 / m / en / un / viaje", una palabra por renglón (`cap/meta-pendiente-despues-390g.png`). A 440 grande ocupa también una columna alta y estrecha (89 px).
- 320 grande con "Comprar N": la estrella y "0/370" salen cortados bajo el botón (`cap/meta-pendiente-despues-320g.png`).
- 390 grande, meta cumplida: "+1500" se pinta encima de "¡Meta cumplida!" (esto ya pasaba en tt-v7g, `cap/v7g-meta-cumplida-antes-390g.png`).
- Reproducido con resultado fabricado (partida rico2-40). Archivos: `src/ui/estilo.css` (las reglas nuevas son solo `html:not(.grande)`), `src/datos/metas.js` (textos más largos).

## LEVE
- **N1.** "Topo: ¡cómelo!" y "Raíz: rebota" suben con el mundo y acaban bajo la barra de energía, el botón de pausa o fuera de pantalla: 3 a 7 rótulos por tanda de 27 a 30 apariciones (contando los tres tipos). También los tapan la barra de metros (1 a 9 por tanda, incluye "¡Cómelo todo!") y el "+N" de gemas (2 o 3 por tanda). Se ven sobre todo en la tanda de 320. Capturas `cap/r-390-topo-hud.png`, `cap/r-320g-topo-hud.png`, `cap/r-440-topo-solapa.png`. `src/dibujo/render.js` (senales).
- **N2.** Los rótulos nuevos y el de golpe no crecen con letra grande (tamaño 18 fijo; leído en el código). `render.js`.
- **N3.** En la tira con pieza puesta se ve el dibujo doble (la copia que va a "volar" queda encima, desplazada), en las capturas "puesto" que miré (320, 390g, 440g), a los 250 ms. `cap/tira-puesto-440g.png`. `src/ui/mejoras.js`.
- **N4.** En un mundo ya despierto, recargar durante la gloria dice "Tu viaje se cortó" a quien ha llegado al corazón (1 de 1; paga bien, 18,5 k). `cap/gloria-yadespierto.png`. `src/main.js` (arranca).

## Repaso del informe de tt-v7g
| | Estado | Evidencia |
|---|---|---|
| M1 recargar celebrando | **Corregido** | 18 de 18 (Huerto y Panal; en la gloria, entre gloria y fiesta, en la fiesta; 3 tamaños): la fiesta vuelve, paga una vez, sin "se cortó"; la lámina del tercer corazón sale y, al saltarla, no vuelve (1 de 1). |
| M2 aviso de vuelta | **Corregido** | 15 de 15: dice qué desaparece y cuántas gemas dan; cabe entero. |
| M3 meta a 320 con "Comprar todo" | **Corregido en letra normal; en grande a medias** | Primero se lee "¡Meta cumplida!" y luego queda la estrella y la cifra. Grande: ver M-D. |
| M4 contador de un viaje | **Corregido** (pero ver M-A) | Node: las "(se suman)" se cobran al segundo viaje; las de un viaje dicen "mejor". |
| M5 pieza automática | **Corregido** | Node: 528 casos con conjunto completo y 528 con pieza a mano, ninguna pisada. |
| M6 almacén lleno | **Corregido** | 0 bucles en 18 sesiones (todo falla / cupo exacto, 3 tamaños); dos pestañas reales siguen turnándose bien. |
| M7 velocidad al máximo | **Corregido** (queda rápido) | Ver abajo. |
| L1 metros del corazón en el aviso | **Corregido** | Ya no da cifra. |
| L2 "tienes N" | **Corregido** | "tenías 3,9 k, son 399" + 330 = 729. |
| L3 tira no decía si quedó puesta | **Corregido** | "✓ Puesto · …", "Guardado · …", "✓ Puesto · 2 piezas" (con varias no da nombres). |
| L4 tira tapaba Equipo/Mapa/Ajustes | **Corregido**, pero tapa otra cosa | M-C. |
| L5 nombre de pieza cortado a 320 grande | **Corregido** | "Farolillo de cuna" entero en 3 tamaños. |
| L6 meta de guardián inalcanzable | **Corregido** | Node: no sale con récords 1140 a 1310. En rico2-40 la meta "La Geoda 0/1" de tt-v7g cambia sin aviso a "Baja N m". |
| L7 cabeza cambia de tamaño | **Sin cambios** | El dibujo de la cabeza no se ha tocado en el código. |

## Lo que pasó
**Partidas de tt-v7g abiertas en tt-v71b** (misma dirección; real1-4, real1-12, rico2-9, rico2-40; varios viajes, pieza elegida a mano, meta a medias, viaje interrumpido; no todas las combinaciones): gemas, piezas, puesto (incluida la de a mano), aliados, mejoras, personajes, mundos y estrellas iguales; la segunda recarga no paga nada; ningún aviso salvo "Tu viaje se cortó" en los interrumpidos, con la cifra igual a lo pagado. Excepción: M-A.

**Cantidades mostradas y pagadas** (real1-1, real1-4, real1-6, rico2-3):
- Salir desde la pausa: "Te llevas N" = "+N ganadas" = cobrado, 8 de 8.
- Recarga y ocultar + recarga a medio viaje: cifra del aviso = cobrado, 8 de 8; recargar otra vez no paga.
- Corazón: recargar en la gloria o en la fiesta paga una vez, con las mismas gemas tras tres recargas.
- Viaje terminado: cuadra salvo cuando hay venta de repetidas (M-B).

**Velocidad** (Node, Mordi, Bolo, Hilda, Zumbo):
- Juego normal: 168 viajes en parejas (partida nueva y 6 reales, 6 semillas) **idénticos** en tt-v7g y tt-v71b (metros, gemas y casillas/s). No es más lento.
- Todo al máximo, 10 semillas por mundo: en el Huerto la media baja de 75–102 a 48–50 casillas/s. Fuera del disparo del Cañón (9,6 casillas, igual en las dos) y de empujones en la arena del guardián (hasta 1,5), nadie pasa de una casilla por paso. Sin viajes colgados. No sé si a 49 casillas/s se maneja bien con el dedo.

**Una hora de juego simulado** (dos tandas: partida nueva a 390, 61 min y 45 viajes; real1-20 a 320, 60 min y 58 viajes; con dibujo real, toques en OTRA VEZ, compras, Equipo, Mapa y salidas): 0 errores, 0 atascos. Memoria 4,6 → 9,6 MB y 6,9 → 9,4 MB, estable desde la mitad; nodos en torno a 1200–1600 sin subir sin fin; oyentes unos 80.

**Rótulos:** "Roca −1 s", "¡Cómelo todo!" y el resto no se salen por los lados en ningún tamaño; la tira no se sale ni corta texto.

## Sin probar
- Móvil real, iPhone/Safari, sonido, vibración, fotogramas por segundo y manejo con dedo a velocidad máxima.
- Nube, planetas sin fin, lámina final (8 corazones).
- La línea "Regalo por no rendirte" (no logré provocarla).
- Los rótulos de golpe que no sean de roca.
- Las 40 metas una a una en el navegador.
