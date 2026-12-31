# Tragatierra (tt-v71b): UX y primera partida

## Cómo se jugó (límites del método)
- Chromium 440×868, táctil, escala 1, servidor propio. Empecé de cero y no leí código ni documentación del juego.
- **Dirigí el gusano con un script**: arrastres táctiles reales en zigzag sinusoidal. **No pausé el reloj.**
- No jugué "mirando": revisé capturas después. Varias tandas (7–10 y 13–19) corrieron seguidas, así que las notas de esas partidas salen de las capturas, no de apuntes entre partida y partida.
- Para cuadrar cifras leí el texto de la página y, desde la 11, el guardado (localStorage).
- Capturas en `shots/` (rutas relativas a esta carpeta).
- 22 salidas: 19 en el Huerto (una abandonada), 1 cortada recargando, 1 abandonada más y 1 en Grutas.

## Partida a partida
| # | m | Compré (por qué) | Entendí / no entendí |
|---|---|---|---|
|1|177|Imán y Rapidez (baratas, dos a la vez)|Sí: arrastrar y llegar al corazón. No: "Imán 0 ▸ 2 m".|
|2|232|"Comprar 2" (botón amarillo): salieron Bocaza y Energía|No sabía qué dos iba a comprar.|
|3|30, salí|Nada (no llegaba)|Pausa y salir, claros.|
|4|264|Miga (nueva), Valor, Imán|No: qué hace Miga; "ayuda a excavar" es vago.|
|5|294|"Comprar 2": Frenesí y Taladro (tras mirar Equipo)|Aparece Equipo. No: de dónde salieron los dientes.|
|6|482|"Comprar 5": Bocaza, Imán, Rapidez, Energía, Cañón|Cañón = "¡Atajo!" al empezar (se entiende al verlo).|
|7|527|"Comprar 4": Valor, Miga, Bocaza, Rapidez (quedó 1 gema)|Meta "Atrapa 14 topos (se suman)".|
|8|648|"Comprar 3" (un toque)|"¡Meta cumplida!" sin decir cuál.|
|9|741|"Comprar 3"|Las gemas no cuadran (+4).|
|10|805|"Comprar 3"|No cuadran (+12).|
|11|999|"Comprar 3"|Aviso fugaz "✓ Puesto · Imán tozudo".|
|12|1147|"Comprar 3"|"Repetida: +12 gemas", solo en aviso fugaz.|
|13|1257|"Comprar 3"|"Repetida: +16 gemas".|
|14|1181|"Comprar 2"|"Has bajado" = no hubo récord.|
|15|1211|"Comprar 2"|"Guardado · Farolillo de cuna": no sé qué hace.|
|16–18|1454, 1463, 1594|"Comprar 3" cada vez|Ya compro sin mirar: es la jugada obvia.|
|19|1600|Nada|Despertar el Huerto: se entiende y motiva. +100 sin explicar.|
|cortada|755|Nada|La recuperación es excelente.|
|salida|793|Nada|La confirmación dice qué me llevo.|
|Grutas|479|Nada|No: qué es Pelusa, qué pasó con Bocaza, qué hacen las estrellas con pinchos.|

## Cuentas de gemas
Comprobé saldo anterior + "ganadas" + meta = saldo nuevo. Además, "Comidas + Por hondura = ganadas" **cuadró en todos los resultados que muestran el desglose**.

| Partidas | Saldo |
|---|---|
|1–8, 11, 14–18, cortada (+1200), salida (+1214), Grutas (+1622 +2500)|Cuadran|
|9|214+1086+15 = 1315; muestra **1319** (+4)|
|10|369+1083+45 = 1497; muestra **1509** (+12)|
|12|230+1963 = 2193; muestra **2205** (+12)|
|13|455+1643 = 2098; muestra **2114** (+16)|
|19|444+3562+15 = 4021; muestra **4121** (+100)|

## Hallazgos

### GRAVE
Ninguno. No encontré bloqueos ni pérdida de progreso.

### MEDIO
**M1. El saldo sube más de lo que dice el resultado.**
- Pasos: acabar una partida con cofre y sumar.
- Frecuencia: 5 de 19 (partidas 9, 10, 12, 13, 19).
- En la 12 y la 13 el texto de la página mostró "Repetida: +12/+16 gemas" como aviso pasajero (no lo capturé en imagen). En la 9 y la 10 supongo que es lo mismo, sin haberlo visto. El +100 de la 19 no sé de dónde sale.
- Captura: `shots/r12-res.png` frente a `shots/r11-bought.png` (230); `shots/r13-res.png`.
- Arreglo: una línea "Cofres +N" (y la del corazón) dentro del desglose, e incluirla en "ganadas".

**M2. Tras despertar el Huerto, la meta pide "Toca el corazón del Huerto, mejor 0/1".**
- Pasos: llegar a 1600 m y volver a Mejoras sobre el Huerto.
- Frecuencia: las 2 veces que lo miré (tras recargar y tras salir).
- Debajo de la barra pone "¡Despierto!", así que parece que el logro no contó.
- Captura: `shots/reload.png`.
- Arreglo: dar la meta por cumplida al llegar, o no proponerla.

**M3. "Comprar N" gasta casi todo de un toque sin decir en qué.**
- Frecuencia: visible en casi todos los resultados desde la 2; en la 7 dejó 1 gema de 701.
- No vi forma de deshacer.
- Captura: `shots/r07-res.png` → `shots/r07-bought.png`.
- Arreglo: resaltar las tarjetas que incluye y listar los nombres, o quitarlo (ver abajo).

**M4. Equipo no explica y a veces no responde.**
- Las siluetas bloqueadas no hacen nada al tocarlas (probé dos): `shots/eq3.png`, `shots/eq6.png`.
- Al tocar Bolo, ya desbloqueado, quedó elegido sin decir qué cambia: `shots/bolo.png`.
- Los huecos vacíos (Coraza) sí explican, y muy bien.
- Arreglo: la misma hoja inferior para los personajes, con "cómo se consigue" y "qué hace".

**M5. Piezas y personajes llegan casi en silencio.**
- Solo leí avisos pasajeros ("✓ Puesto · …", "Guardado · …"); el resultado no los recoge. Coraza, linterna y Bolo aparecieron en Equipo sin que yo me enterara.
- Frecuencia: todas las veces que miré Equipo tras varias partidas.
- Arreglo: una fila "Nuevo: X" en el resultado y un punto en el botón Equipo.

**M6. Tarjetas que no dicen qué hacen o cambian de sitio.**
- "Pelusa 0 ▸ 1" (10 k) no dice nada.
- Bocaza queda con candado "Grutas" y, al jugar en Grutas, su hueco lo ocupa Pelusa.
- "ayuda a excavar" (Miga) desaparece tras la primera compra.
- Captura: `shots/g1-res.png`, `shots/w2b.png`.
- Arreglo: tocar el dibujo abre una frase; conservar Bocaza en su sitio.

### LEVE
- **L1.** El aviso de compra tapa récord y desglose unos segundos (`shots/r01-buy2.png`). Mejor animar la propia tarjeta.
- **L2.** Al volver de Equipo desaparece el resumen de la partida y sale "El Huerto, tu récord" (`shots/huerto.png`).
- **L3.** "Faltan 343 m" se calcula desde el récord, pero está bajo la cifra de la partida actual (1211) y confunde (`shots/r15-res.png`).
- **L4.** Los rombos y "?" de la barra de zonas no se explican y tocarla no hace nada.
- **L5.** La meta va en letra muy pequeña, no la vi durante la partida y "¡Meta cumplida!" no dice cuál (`shots/r07-res.png`).
- **L6.** "Fue muy corto: no cuenta como viaje" tras 755 m y 1200 gemas suena a castigo (`shots/reload.png`).
- **L7.** "Copiar partida" enseña el guardado en crudo (JSON) y habla de "estrellas" y "planetas", que no había visto (`shots/aj-copy.png`). Ocultar el código y dejar "Copiar".
- **L8.** "Timón relativo" no se entiende (`shots/aj-mando.png`).
- **L9.** "10,6 k" y "10 k" se leen peor que la cifra entera en una compra grande (`shots/g1-res.png`).

## Prueba de los cinco segundos (juicio mío sobre capturas)
| Pantalla | Qué hago | Dónde toco | Qué gano | Nota |
|---|---|---|---|---|
|Partida|Arrastrar, comer, bajar|Cualquier sitio|Gemas y metros|Pasa muy bien. El dedo animado y "ARRASTRA y llega al corazón" bastan.|
|Resultado/mejoras|Comprar y repetir|Tarjetas amarillas u OTRA VEZ|Más por viaje|Pasa. Sobra densidad: resumen, barra, meta, Comprar N, saldo y 9 tarjetas.|
|Equipo|No está claro|Huecos|No se ve sin tocar|Falla: nombres de conjuntos y siluetas sin efecto.|
|Mapa|Elegir mundo|Tarjeta|Mundo nuevo|Pasa. La más limpia.|
|Ajustes|Elegir apartado|Fila|—|Pasa.|
|Pausa|Seguir|SEGUIR|—|Pasa.|
|Salir|Decidir|Seguir / Salir|"Te llevas N; el premio por hondura es al acabar"|Pasa. Ambos botones pesan igual; destacaría "Seguir".|

## Puntuaciones
- **Claridad 6/10:** la partida se entiende al instante; Equipo, Pelusa, los avisos fugaces y el saldo que no cuadra restan.
- **Sencillez 6/10:** un solo gesto y un botón grande, pero el resultado acumula elementos y Equipo abre muchos sistemas pronto (5 conjuntos).
- **Ganas de seguir 8/10:** cada partida llega más lejos, hay desbloqueos frecuentes y el corazón es una meta visible. Desde la 8 la compra se vuelve automática.
- **Aspecto 8/10:** personaje simpático, mundos muy distintos, botones coherentes. La letra pequeña del desglose y la meta es lo más flojo.

## Tres cosas que quitaría o fusionaría
1. **Quitar "Comprar N".** Se pierde rapidez: con 9 tarjetas, serían 3 toques en vez de 1.
2. **Fusionar Imán y Bocaza** en una mejora de "comer más". Se pierde una elección y un ritmo de compra; habría que reajustar precios.
3. **Quitar la lista de conjuntos de Equipo** (dejar el conjunto dentro de la ficha de cada pieza). Se pierde ver de un vistazo qué falta y el aliciente de coleccionar.

## Lo que no tocaría
- El tutorial de la primera partida y el control de un dedo.
- La pantalla de espera antes de salir, con el botón MEJORAS.
- "faltan N" con barrita y "en el viaje N" en las tarjetas.
- La confirmación al salir y la recuperación de un viaje cortado (verifiqué el saldo).
- "¡Despertaste El Huerto!" y el Mapa.
- OTRA VEZ siempre abajo.

## Lo que no pude probar
- Sensación real del control, sonido y vibración.
- Teléfono físico y otros tamaños de pantalla.
- Timón relativo, letra grande, menos movimiento (no activé ningún interruptor).
- Cargar una partida pegada.
- Grutas a fondo, El Panal y ascensos de piezas.
- El ritmo para un humano: mi zigzag no esquiva ni apunta, así que las distancias y los ingresos son orientativos.
