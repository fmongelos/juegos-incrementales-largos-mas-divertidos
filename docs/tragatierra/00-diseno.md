# Tragatierra: diseño del juego completo (v1)

Manda sobre los documentos de *Sedimento* y sobre el prototipo. De `prototipos/CONTRATO.md` siguen vigentes «Reglas comunes», «Claridad» y «Nivel visual exigido».

## Lo que dijo el usuario tras jugar
Súper divertido. Le encantaron las crías aliadas. Pero: se acaba rápido; con pocas mejoras se consigue todo el resto; hay demasiadas bombas. Quiere mucho más: personajes con habilidades distintas, más mapas y más desarrollados, misiones secundarias que no sean fáciles y lleven su tiempo, aliados variados y mejorables, mejores gráficos y contexto. Le gustan también los juegos tipo *survivors*.

## Pilares
1. **Morder tierra es lo divertido.** Nada interrumpe ni sustituye arrastrar, crujir y elegir ruta. Un dedo, siempre activo, sin esperas ni ganancias pasivas.
2. **Cada mundo se juega distinto**, no solo se ve distinto.
3. **Crecer cuesta decisiones:** nunca se compra todo; siempre hay un plan y algo cerca.
4. **Pocas explosiones, y cuando ocurren son tu jugada.**

## Contexto
Los corazones de los planetas se han dormido, y sin su latido todo se apaga. Mordi, una tragatierra glotona, puede llegar a ellos a mordiscos y despertarlos. Cada corazón despierto devuelve luz, color y habitantes a **La Madriguera**, su hogar, que crece a la vista. Quién los durmió se descubre con hallazgos y frases cortas, nunca con parrafadas.

## Estructura
- **Viaje:** 45-60 s al inicio, 2-3 min al final (la energía encontrada premia las buenas rutas).
- **Durante el viaje, mutaciones:** al llenar la barra de tragar, se elige 1 de 3 (pausa corta, 2-3 veces al inicio y hasta 6-7 al final). Son temporales, se combinan y al reunir dos compatibles **evolucionan**. Unas 30, más 10 evoluciones. Cada viaje sale distinto.
- **Bifurcaciones:** al cambiar de estrato, dos bocas con cartel: segura o arriesgada (premio anunciado).
- **Entre viajes:** Madriguera con cuatro sitios fijos y siempre visibles: **Viajar** (principal), **Mejoras**, **Equipo** (personajes y aliados), **Misiones**. Lo que falte se ve bloqueado con su condición.

## Mundos (8). Cada uno: 4 estratos, regla propia, 2 peligros propios, 3 hallazgos secretos, guardián y corazón
| # | Mundo | Regla que cambia el juego | Peligros (no bombas) |
| --- | --- | --- | --- |
| 1 | El Huerto | Raíces elásticas que te impulsan | Rocas sueltas, topos ladrones que huyen con gemas |
| 2 | Grutas de Cristal | Los cristales del mismo color resuenan: romper uno agrieta su cadena | Estalactitas, cristal negro que rebota |
| 3 | El Panal | Cámaras hexagonales; la miel frena, pero alimenta | Abejas que siguen tu túnel, cera que se cierra |
| 4 | Mar Hundido | El agua cae por tus túneles; nadar es rápido, las burbujas dan energía | Corrientes, erizos |
| 5 | La Fragua | Calor: sube al excavar rápido, se enfría en cuevas; al rojo rompes más, pero gastas más | Lava que avanza, géiseres |
| 6 | Reloj Enterrado | Llaves, puertas, engranajes y palancas: rutas que se abren y cierran | Prensas, centinelas |
| 7 | Luna Hueca | Poca gravedad: flotas entre islotes, impulso al salir de la tierra | Meteoritos, vacío |
| 8 | El Bostezo | Oscuridad: tu luz es tu energía; lo que no ves se mueve | Sombras que huyen de la luz, suelo que se reconstruye |

**Guardianes:** uno por mundo; se vencen excavando y usando la regla del mundo, no a golpes de números. **Presión** 1-10 tras despertar cada corazón: modificadores que suman reto y premio.

## Personajes (8). Un pasivo + una habilidad con carga (botón grande abajo, al alcance del pulgar) + 10 niveles y 3 talentos a elegir
| Personaje | Pasivo | Habilidad | Se consigue |
| --- | --- | --- | --- |
| Mordi | Racha dura más | Glotonería: 4 s de boca gigante | Inicial |
| Bolo, escarabajo | Empuja rocas y gana por ellas | Rueda: carga recta que lo parte todo | Misión del Mundo 1 |
| Hilda, araña minera | Se cuelga: puede volver a subir | Red: junta todas las gemas visibles | Mundo 2 |
| Zumbo, abejorro | Más rápido en línea limpia | Enjambre: 6 obreras excavan solas 5 s | Mundo 3 |
| Perla, ajolote | Una segunda vida por viaje | Marea: ola que arrastra gemas hacia ti | Mundo 4 |
| Brasa, salamandra | El calor no le quita energía | Estela ígnea que funde tu rastro | Mundo 5 |
| Tictac, robot | Ve secretos cercanos | Rebobinar 4 s conservando lo comido | Mundo 6 |
| Nox, polilla | Cobra más en la oscuridad | Eclipse: atraviesa todo 3 s | Mundo 8, misión muy difícil |

## Aliados (12): el corazón de lo que gustó
Se llevan 1, luego 2 y luego 3. Se ven, excavan y tienen personalidad. Se consiguen por huevos hallados en viajes y misiones (sin azar de pago ni sobres). Suben con comida del mundo de origen; **a nivel 5 y 10 se elige entre dos formas** que cambian aspecto y función. Funciones: excavar al lado, recoger, escudo contra rocas, buscar secretos, dar energía, romper piedra, alargar racha, espantar enemigos, marcar rutas, imán, copiar tu habilidad, y **Petardo** (el único de explosiones). Parejas con vínculo dan un efecto propio.

## Bombas
- Fuera la mejora de bombas automáticas. El gas baja a <= 1 bolsa por pantalla de media y solo en estratos que lo usan. La explosión automática solo existe si eliges a Petardo o su mutación.

## Economía: por qué ya no se acaba
- **Gemas** (generales) y un **mineral por mundo** (8) que solo sale allí y abre sus nodos: el dinero de un mundo no compra el siguiente.
- **Árbol** de unos 120 nodos en 5 ramas (Boca, Cuerpo, Ojo, Manada, Suerte); a la vista, con niebla y condición. Costes con crecimiento 1,15-1,35 por nivel y salto por mundo; mejoras **aditivas dentro de una rama** y pocas multiplicativas, así ninguna dispara a las demás.
- La dureza y el valor suben con el mundo; volver a uno antiguo con fuerza es placentero, pero no la forma óptima de avanzar.
- **Reglas medidas por bots:** comprar 1-2 cosas por viaje de media durante todo el juego; nunca más de 3 viajes sin poder comprar o cumplir algo; ninguna mejora aumenta los ingresos más de un 25 %; el 50 % del árbol no antes del 45 % de la historia.
- **Duración:** Mundo 1 en 45-60 min; historia en 15-20 h de juego activo; todo al 100 % en más de 50 h.

## Misiones
- **Historia** (4 por mundo), **secundarias** (8 por mundo, 64) y **maestría** (2 por mundo, 16). Las secundarias exigen cambiar de forma de jugar: llegar sin tocar roca, volver con un huevo frágil, escoltar, laberintos, contrarreloj, sin energía extra, encontrar el esqueleto completo repartido en varios viajes, cazar al topo rey, túneles con forma, etc.
- Se fijan hasta 3 y se ven en el viaje. Dan personajes, huevos, talentos, aspectos y zonas; nada de recompensas de relleno. Sin misiones diarias ni caducidad.
- Dificultad visible (1-5 colmillos) y mejores marcas.

## Álbum y secretos
Museo de hallazgos por mundo con conjuntos que dan un efecto; entradas ocultas; 40 logros; aspectos cosméticos ganados jugando.

## Juego final
Presión 10, viaje **Sin Fondo** (infinito, con récord) y **Planeta Mezclado** (reglas de dos mundos).

## Plan de construcción
1. **Cimientos:** motor modular con los datos separados, misma sensación del prototipo, simulador de economía.
2. **Primera entrega jugable:** Mundos 1-3, 4 personajes, 6 aliados, mutaciones, misiones, Madriguera. Debe durar unas 4-5 h. **El usuario la juega y opina antes de seguir.**
3. **Segunda entrega:** Mundos 4-8, resto de personajes y aliados, final.
4. En cada entrega: bots de economía, jugadores simulados, arte, errores.

## Ajustes v1.1 tras la investigación (`01-investigacion.md`)
1. **Techo de ingresos:** en el prototipo el valor se multiplicaba hasta x67. Ahora todas las mejoras permanentes juntas suben los ingresos **por celda** como mucho x8 dentro de un mundo; el resto del crecimiento viene de llegar más hondo y jugar mejor.
2. **Los precios no alargan el juego:** si falta duración se añade contenido (reglas, rutas, misiones), nunca coste.
3. **Cada personaje tiene una desventaja clara** además de su habilidad, para que cambiar de personaje sea una decisión.
4. **Misiones con 3 estrellas**, cada una con una condición distinta; se puede volver por las que falten. Los mundos se abren con hitos de juego (corazón y estrellas), no con dinero.
5. **Atajos** permanentes entre estratos: se construyen una vez y ahorran camino, pero lo saltado paga menos, para que no sean siempre lo mejor.
6. **Sellos de peligro voluntarios:** antes de viajar se pueden activar 1-3 retos por más premio. Son la base de Presión.
7. **El museo abre cosas de verdad:** completar un conjunto da una mutación, un talento o una entrada secreta.
8. **Los aliados ayudan, no juegan solos:** aportan como máximo un 35 % de lo comido, medido con bots. Con el dedo quieto, el viaje rinde muy poco.
9. **Fusiones secretas** de mutaciones: se insinúan en el museo y se descubren probando.

## Ampliación v1.2: tiendas, equipo, mascotas y ruleta (petición del usuario)
**Todo se consigue jugando.** Sin dinero real, anuncios, energía que se recarga con el reloj, ofertas que caducan ni rachas diarias.

**La Plaza** (sitio de la Madriguera, crece al despertar corazones). Cada puesto tiene un tendero con carácter y vende algo distinto:
1. **Taller:** mejoras permanentes (el árbol).
2. **Nidal:** aliados: incubar huevos, alimentar, evolucionar, formar parejas.
3. **Mascotas:** compañeros pequeños que no excavan ni dan ingresos: dan una comodidad (aviso de secretos, un segundo intento al elegir mutación, luz) y cariño; reaccionan en la Madriguera y durante el viaje.
4. **Armería:** equipo en 4 huecos (dientes, coraza, linterna, amuleto). Unas 40 piezas; cada una **cambia cómo se juega**, no solo una cifra. Se fabrican y mejoran con minerales y hallazgos; 6 conjuntos.
5. **Sastrería:** aspectos y estelas, solo estética.
6. **Bazar viajero:** surtido que cambia **tras cada 3 viajes**, no con el reloj; nada exclusivo se pierde: lo no comprado vuelve.

**Ruleta del Topo:** se gira con fichas ganadas en misiones, jefes y secretos.
- Siempre se gana algo útil; probabilidades a la vista; sin repetidos en premios únicos; premio especial asegurado cada 10 giros como mucho.
- Las fichas **no** se compran con gemas, para no invitar a gastar todo ahí. Nada imprescindible sale solo de la ruleta: cada premio tiene otra vía.
- El resultado se decide antes de girar: sin «casi lo consigues» fingidos.

**Orden de aparición:** Taller desde el inicio, Nidal en el primer huevo, Armería y Ruleta en el Mundo 1, Mascotas y Bazar en el 2, Sastrería en el 3. Todos los puestos se ven desde el principio como obras con cartel de lo que falta.

## Decisiones v1.3 tras la lluvia de ideas (`07-lluvia-de-ideas.md`)
1. **Se empieza excavando:** la primera vez no hay menú; en 3 s ya se muerde. La Madriguera se presenta al volver.
2. **Mando:** se conserva el del prototipo (la criatura va hacia el dedo), que gustó. Mejora: la criatura apunta algo por encima del dedo para que no la tape, y en Ajustes hay «timón relativo». Se prueban los dos.
3. **Habilidad con dos caminos:** botón visible abajo y también soltar y tocar dos veces. Nunca obligatoria para sobrevivir.
4. **Solo tres tipos de moneda:** gemas, mineral de cada mundo y fichas de ruleta. Aliados, equipo y bazar usan gemas y minerales; no hay otras.
5. **La Plaza no ahoga:** es un único sitio; los puestos abren de uno en uno, y volver a viajar está siempre a un toque desde cualquier pantalla. Entre viaje y viaje bastan 5 s si se quiere.
6. **Primer aliado antes del minuto 5** (huevo asegurado en el tercer viaje). Primera compra asegurada tras el primero.
7. **Toda mejora se nota:** cada nivel cambia al menos un 12 % algo visible (ancho, velocidad, alcance) o desbloquea algo. Las que solo dan ingresos son pocas y con el techo ya fijado.
8. **Se distingue todo de un vistazo:** gema brilla, piedra es mate y angulosa, gas es una burbuja que late, peligro lleva siempre la misma señal. También en escala de grises.
9. **Promesa del juego: «tu túnel es tu arma».** La forma del túnel sirve: encerrar topos, dirigir agua, derrumbar rocas sobre guardianes.
10. **Nada se pierde:** un viaje fallido paga y enseña. Al volver tras días, el diario dice qué hacías y qué toca.

## Decisiones v1.4 tras las mecánicas comerciales (`06-mecanicas-comerciales.md`)
Donde ese documento y este difieran, manda este.
1. **Siguen siendo solo tres monedas** (gemas, mineral de cada mundo, fichas). Se descartan comida, esquirlas, hilo y golosinas: aliados, forja y sastrería se pagan con gemas y mineral. Huevos, estrellas y hallazgos no son monedas: no se gastan en tiendas.
2. **Ruleta del Topo:** gemas 40 %, mineral a elegir 35 %, mutación inicial para el próximo viaje 17 %, especial sin repetir 8 %. Al 10.º giro sin especial, sale seguro. Con la garantía, las frecuencias reales son 37,3 / 32,7 / 15,9 / 14,1 % (un especial cada 7,07 giros de media). Se muestran las dos cifras y el contador. Agotados los especiales, su parte pasa a gemas.
3. **Aspecto de feria de madriguera, no de casino:** sin fichas de póquer, tragaperras ni luces de casino. Resultado guardado antes de girar; la animación se puede saltar.
4. **Armería:** las 40 piezas propuestas son la base. La primera entrega trae 16, probadas en combinación con bots. Todas con contrapartida; ninguna sube ingresos ni añade explosiones.
5. **Mascotas:** la lista de 12 es la base; 4 en la primera entrega. No excavan ni dan ingresos.
6. **Revelaciones de 1,5 s como mucho** y siempre saltables.

## Ampliación v1.5: rarezas, conjuntos, reciclaje y juego infinito (petición del usuario; manda sobre lo anterior)
**Rarezas:** común, raro, épico, legendario, mítico. Cada una con color, forma de marco y número de colmillos (nunca solo color). La rareza da más efecto y más carácter: común y raro mejoran algo sencillo; de épico en adelante cambian cómo se excava.

**Cofres en el camino:** se encuentran excavando (visibles, a veces custodiados o en la ruta arriesgada). Los hay de madera, hierro, cristal y corazón, con probabilidades distintas y **a la vista**. Protección contra la mala suerte por rareza, con contador visible.

**Conjuntos:** muchos, de 4 piezas (dientes, coraza, linterna, amuleto).
- **Completar un conjunto da una mejora permanente para siempre**, lleves puesto lo que lleves: perforación, imán, velocidad, energía, racha, aliados, suerte, etc. Hay avances menores con 2 y 3 piezas.
- Cuenta **haber encontrado** la pieza: venderla o reciclarla nunca quita la mejora.
- Llevar puestas piezas del mismo conjunto da además un efecto activo.
- El álbum enseña todos los conjuntos, qué falta y dónde sale.
- La inspiración es la mecánica general de coleccionar conjuntos; nombres, efectos y arte son propios.

**Sobrantes:** las piezas repetidas se reciclan en **chatarra** (cuarta y última moneda). Reciclar una o todas las repetidas de un toque; lo equipado, lo marcado y la primera copia están protegidos. La chatarra sirve para:
1. **Fabricar** una pieza concreta que falte (cara, pero segura: ningún conjunto depende solo de la suerte).
2. **Subir** piezas de nivel y, a partir de cierto punto, de rareza.
3. **Fichas de ruleta** (cambia la decisión v1.4: ya no salen solo de misiones). Con precio que sube con cada compra y vuelve a bajar al completar viajes, para que girar no sea siempre lo mejor.

**Juego infinito:** la historia tiene final; el juego no.
- **Universo sin fin:** tras el Mundo 8, planetas generados sin límite que combinan reglas, peligros, guardianes y paletas; cada uno con semilla, nombre y rasgos visibles antes de elegirlo.
- **Constelación:** árbol permanente que no se agota: ramas con hitos que abren algo y ramas repetibles de efecto decreciente.
- **Dureza y poder crecen juntos:** los topes de ingresos por mundo valen para la historia; en el universo sin fin manda la profundidad alcanzada.
- **Variedad, no solo cifras:** cada cierto número de planetas llega una regla, un conjunto, una forma de aliado o una mutación nueva. Agotado lo hecho a mano, siguen combinaciones generadas: es honesto decir que lo infinito son los planetas y las cifras, no el contenido hecho a mano.
- Números grandes legibles y sin desbordar el cálculo.
- Sigue en pie: se avanza jugando, sin esperas ni ganancias con el juego cerrado.

## Decisiones v1.6 sobre el juego infinito (`09-infinito.md`, segunda ronda)
1. Se adopta: constelaciones de 10 planetas (se empieza sufriendo y se acaba arrasando), Presión y maestría para que jugar bien rinda más, bifurcaciones excluyentes en vez de ramas repetibles, reliquias, guardianes y misiones generados.
2. **La ola no será siempre igual:** la longitud (7-13) y la forma varían, y se ven antes de entrar.
3. **Nunca más de 3 viajes sin comprar o cumplir algo** sigue mandando: el máximo actual de 18 min sin compra se cubre con metas intermedias, no con compras de relleno.
4. Todo esto son cuentas de un modelo. Presión, habilidad y reliquias **se vuelven a medir con el motor real** antes de darlas por buenas.
5. El universo sin fin se construye después de la primera entrega.

## Decisiones v1.7 sobre conjuntos (`08-conjuntos.md`)
1. Se adoptan los 60 conjuntos elegidos, los 12 de la primera entrega y la tabla de probabilidades de los cofres.
2. **El 83 % de piezas repetidas es demasiado para que abrir un cofre ilusione.** Cada repetida debe alegrar: al salir se elige con un toque entre **fundirla** (la pieza que tienes sube de nivel) o hacerla **chatarra**; la opción por defecto se puede fijar. Además, los cofres dan preferencia a piezas que faltan, y esa preferencia se muestra. Objetivo: menos del 60 % de repetidas durante la primera mitad de la colección y ninguna sin uso.
3. Los números se vuelven a medir con el motor real.

## Decisiones v1.8
1. El especial de la ruleta da una pieza de conjunto que falte o un aspecto (sustituye a la lista cerrada de v1.4). La última pieza de Corona la da el guardián del Mundo 3, siempre: no depende de la suerte.
2. Queda por resolver en los loops: hasta 39 viajes sin pieza nueva al final de la primera colección, y piezas muy desiguales (Despensa +37 % de gemas, Raíz -12 % con el bot).

## Decisiones v1.9: los personajes se ven como en las ilustraciones (petición del usuario)
Referencia: `referencias/comparacion-personajes.png` y `referencias/gemini/`. Las ilustraciones mandan sobre el dibujo anterior.
1. **Vista de tres cuartos, de cara al jugador**, no desde arriba. La cabeza nunca queda boca abajo: se inclina, mira y se voltea a izquierda o derecha según el rumbo; el cuerpo la sigue por detrás.
2. **Mismo personaje en todas partes:** excavando, en la Madriguera, en el equipo, en el resultado y en la portada.
3. **Mordi:** cabeza grande y redonda rosa suave, ojos grandes con brillo, boca enorme con pocos colmillos y lengua, dos antenas con farolillo, cuerpo de anillos con patitas y cola de bolitas doradas.
4. **Los otros siete** toman la forma de las ilustraciones (escarabajo con cuerno en Y, araña con casco de minera, abejorro peludo, ajolote, salamandra con cola en llama, robot con cuerda, polilla con lunas) y sus colores ya establecidos.
5. **Los aliados** (crías y demás) siguen el mismo estilo.
6. Todo listo para sustituir piezas dibujadas por las pintadas cuando lleguen los encargos C3 y C4.

## Decisiones v2.0: economía tras el loop 1 (`loops/01/diseno-economia.md`)
1. **Jugar paga, abandonar no.** Un viaje cuenta (cofres, Oficio, encargos, bazar, aperturas) solo con 30 s de excavación activa o al agotar la energía. Al abandonar se cobra lo comido y la mitad del mineral. El mineral por minuto debe crecer con la profundidad: cortar pronto nunca rinde más que terminar.
2. **Las gemas valen siempre.** Deben ser el freno de al menos un 30 % de las compras en cualquier hora de la partida. Vías: menos inflación, y un sumidero sin fin en el Taller, la **Fragua de gemas**: cambia gemas por mineral de cualquier mundo abierto o por niveles de maestría, con precio creciente. Los premios de misión se expresan en algo que siga valiendo (mineral, fichas, cofres, piezas).
3. **Sin mesetas:** ningún tramo de 10 viajes sin una novedad que se use (pieza, evento, regla, enemigo, atajo, forma de aliado, situación). Se comprueba con un informe de novedades por viaje.
4. **Cada personaje es el mejor en algo** y ninguno en todo: máximo ±15 % entre ellos en su terreno general. Hilda baja; Bolo y Zumbo ganan un papel propio.
5. **Los aliados cambian la jugada** al subir de nivel, de forma visible.
6. **El equipo se nota toda la partida:** cada conjunto cambia una forma de jugar y sigue siendo útil en el mundo 3; ninguno resta más del 5 % en ningún mundo.
7. **La Presión es riesgo real:** su premio extra en mineral se cobra al llegar al corazón. Los sellos pagan mineral o fichas.
8. **Los mundos viejos siguen vivos:** el nuevo suelta algo del anterior y la Fragua convierte, para no obligar a repetir.

## v3.0: claridad y celular real (palabras del usuario, 30 de diciembre; manda sobre lo anterior)
Juega en un **iPhone, dentro de la app de Claude**. Dijo: el movimiento es raro, se siente bajo en FPS, se ven líneas extrañas, y la Plaza, las misiones y el desbloqueo del equipo no son intuitivos: «tantos botones y tantas cosas que no sé dónde mirar».
1. Un solo foco por pantalla: una acción principal grande; lo demás, en segundo plano.
2. Como mucho 5 cosas tocables en el contenido, 2 monedas arriba y un aviso.
3. Barra fija abajo: Mejoras, Equipo, Viajar, Misiones, Plaza.
4. Equipo reúne personaje, aliados, mascotas y objetos. La Plaza son solo tiendas: una destacada y hasta tres filas discretas.
5. Tres misiones activas elegidas solas, con barra y botón de cobrar.
6. Una novedad cada vez, aprendida usándola. Nada ya abierto se pierde.
7. Debe verse fluido a 30 y a 60 fotogramas por segundo; sin líneas guía ni juntas visibles.
8. Los mundos 4 a 8 esperan hasta que esto esté bien en el celular del usuario.

## v3.1: lo que se vio en el iPhone real (30 de diciembre; manda sobre lo anterior)
- Lectura real de la 0.5: 30 fps estables, peor 34 ms, JS 0,9-1,8 ms, nitidez 1,25 de 3, lienzo 550x1050. La batería sale en amarillo (modo de bajo consumo).
- **Líneas:** estaban en la unión de las celdas con que se recorta la tierra. Reproducidas abriendo rendijas a propósito. Regla: las formas contiguas se solapan y siempre hay tierra lisa debajo.
- **Los personajes tienen que moverse de verdad:** «es una imagen estática que se mueve, no tiene sentido». Piezas articuladas y un ciclo de excavar propio de cada uno, legible a 60 px y 30 fps. Inclinar un dibujo no es animarlo.
- **Zona tapada:** la app de Claude enseña una pestaña arriba a la derecha (x > 94 %, y 10-21 %). Nada importante ahí; la pausa va arriba a la izquierda.
- Tamaño real de prueba: 440x868 px CSS.

## v4.0: volver a lo simple (palabras del usuario, 31 de diciembre; manda sobre TODO lo anterior)
«Esa primera interfaz era mucho más simple, mucho más digerible… te estás complicando demasiado… podríamos quitar tal vez la ruleta… el gusano estaba muy bien… el escarabajo tiene un movimiento extremadamente raro.»

### Regla madre
Jugar → una pantalla → jugar. Si algo no cabe en esa pantalla o no se entiende sin leer, se quita o se vuelve automático. Referencia: `prototipos/juegos/excavar.js` y captura `real/proto.png`.

### La única pantalla: «Mejoras» (se ve al acabar cada viaje y al abrir el juego)
De arriba abajo, como el prototipo: metros en grande y gemas ganadas · mapa de zonas hasta el corazón · rejilla de tarjetas 3 por fila · botón rosa OTRA VEZ / EXCAVAR.
- Tarjeta: dibujo de color que enseña el efecto, nombre de una palabra, «antes ▸ después», precio amarillo. Se compra tocándola, ahí mismo. Verde azulada si alcanza, apagada si no, gris con candado y «viaje 5» o «Grutas» si está cerrada.
- Primera página: 9 tarjetas. Al llegar a otro mundo la rejilla crece hacia abajo con las de ese mundo. Nada de árbol, ramas ni «Ver todas».
- Los aliados son tarjetas de la rejilla (Miga: 0 ▸ 1, luego nivel). Las que ya están al máximo se encogen al final.
- Arriba, dos botones redondos pequeños y nada más: **Equipo** y **Mapa** (más ajustes). Aparecen cuando hay algo dentro.

### Una sola moneda: gemas
Desaparecen ámbar, chatarra y fichas. Para que unas pocas compras no den todo lo demás, las tarjetas de cada mundo se abren al llegar a ese mundo y su precio va con él, no con otra moneda.

### Lo que se queda, simplificado
- **Cofres en la tierra:** al acabar, el cofre se abre solo encima del resultado, enseña la pieza y un botón PONÉRMELO. Si es peor o repetida, se vende sola por gemas y se dice en una línea.
- **Equipo** (una pantalla): tu criatura, sus 4 piezas, y debajo la fila de personajes. Los conjuntos completos dan su mejora permanente solos; se ven como una fila de insignias.
- **Mapa** (una pantalla): los planetas; tocas uno y viajas.
- **Misiones:** una sola meta a la vez, en una línea sobre las tarjetas («Rompe 10 rocas · 6/10»). Se cobra sola.
- **Mutaciones** durante el viaje: máximo 2 por viaje, desde el viaje 4.
- Guardianes, mundos, secretos en el terreno.

### Lo que se quita
Plaza, ruleta, bazar, sastrería, fragua, museo, mascotas, retos y «Preparar», diario «¡Has vuelto!», presión, encargos, barra de pestañas, Madriguera como paso obligatorio. Los aspectos ganados se eligen en Equipo. El código retirado queda en el historial de git (última versión con él: 0.6).

### Nadie pierde
Al abrir una partida anterior: ámbar, chatarra, fichas y lo gastado en cosas retiradas se convierten en gemas a un cambio generoso, con un único aviso. Las mejoras del árbol pasan a los niveles equivalentes de sus tarjetas (nunca menos poder). Los campos antiguos no se borran.

### Movimiento
El patrón es Mordi: una cabeza que manda y un cuerpo que recorre el mismo camino detrás. Se prueban varias versiones de cada criatura con patas y gana la que mejor se lea en movimiento, no en una lámina.

## v4.1: la partida también se poda (loop 4: piloto 8/9/7, nueva 4/3/6 en claridad, simplicidad y ganas)
Un dedo, cero decisiones con texto a mitad de viaje. Lo que no se entiende sin leer, fuera.

**En pantalla durante el viaje, solo:** energía · gemas · profundidad con el corazón y sus metros · pausa. Con guardián, su barra. Nada más.
**Se quitan del viaje:** mutaciones (tarjetas, iconos, aro y puntos), carteles SEGURO/RIESGO, botón de habilidad, barra de la boca, números sobre los topos, ámbar y minerales en el suelo, avisos de logros. Un solo mensaje a la vez; números flotantes sumados, no uno por gema.
**La habilidad de cada personaje salta sola:** al llenar la racha empieza ¡FRENESÍ! con el efecto propio del personaje (Mordi, boca gigante; Bolo, atraviesa la roca; Hilda, atrae todo; Zumbo, vuela rápido). Un botón menos y más fiesta.
**«ARRASTRA» y la mano:** solo hasta que arrastra por primera vez en su vida. Un anillo suave bajo el dedo, sin línea de puntos.
**Cada compra se ve:** cartel «¡Imán! Atrae las gemas» un segundo; el imán enseña su anillo al atraer; Bocaza agranda la cabeza y el túnel; Rapidez deja estela.
**Números pequeños:** todo entre 10. Primeros precios de 30 a 80. En los viajes 1 a 6 siempre alcanza para algo; si no alcanza, la tarjeta dice «faltan 12» con su barra.
**Cuentas claras:** el total es exactamente lo que se ve sumar; la barra de energía empieza en la cifra de la tarjeta.
**Primera hora por pasos:** viaje 1-3, solo rejilla y botón. Desde el 4, cofres y Equipo. Desde el 6, la línea de meta. Mapa, al abrirse Grutas. Las tarjetas de otro mundo no se ven hasta llegar.
**La rejilla no se mueve nunca** cuando aparece algo encima; caben las nueve sin desplazar a 440x868 y 390x844.

## v4.2: siempre nueve tarjetas (loop 5, diseñador UX)
**Nunca hay más de nueve tarjetas, ni en la hora 1 ni en la 50.** Una tarjeta al tope, o cerrada hasta otro mundo, deja su sitio a la siguiente nueva; así lo nuevo entra solo y sin desplazar la pantalla. El orden de las demás no cambia.
**Quien vuelve con mucho dinero** ve un botón «Comprar todo» junto a las gemas cuando puede pagar cinco o más tarjetas. Compra de la más barata a la más cara, y desaparece.
**Cada compra cambia una cifra visible.** Si no cambia, está al tope.
**Las cifras nunca llevan decimales sueltos** («2,88…/25» no puede volver a pasar).
**Lo repetido y lo que ya mejora no piden confirmación:** una línea que se va sola.
**Aviso de compra:** arriba, sobre los metros, nunca sobre las tarjetas; con qué hace y antes ▸ después, como en la piloto.
**Subir es natural:** al llevar el dedo hacia arriba se sube, aunque el dedo esté debajo del personaje.

**Un segundo dura un segundo** (loop 5, jugador casual). La energía es tiempo y se gasta igual en todas partes; lo hondo es difícil por su suelo y sus peligros, no porque el reloj corra más. El Cañón no gasta energía. La barra es siempre proporcional a lo que queda.

**Excavar siempre es rápido.** El juego no se alarga frenando al personaje. En cualquier zona donde se pase más de 5 s, al menos 4 casillas por segundo de media y como mucho un 40 % del tiempo casi parado. La duración sale de la distancia: corazones y zonas más hondos. Un reequilibrio que duraba 6 h se rechazó porque en el viaje 30 el personaje estaba casi parado el 84 % del tiempo.

**El equipo no pide decisiones** (loop 6). Una pieza mejor se pone sola y lo dice en una línea que se va. Ninguna pieza tiene desventajas. La pantalla Equipo es para mirar la colección y cambiar por gusto. Esto sustituye a la idea anterior de piezas con desventaja. Fuera la columna metálica de los antiguos desvíos.

**Cuentas claras** (loop 7). Lo comido es siempre tuyo entero; el premio por hondura solo se cobra al acabar el viaje. Un corte accidental paga como un viaje acabado. El resultado enseña las dos partes y suman lo cobrado. Ningún aviso promete algo que no esté puesto. Lo elegido a mano no se cambia solo. Sustituye al pago de 70 % + 10 % al salir.

**Menos en la pantalla de mejoras** (loop 8). «Comprar N» solo sale con 10 compras o más a la vez (quien vuelve con mucho ahorrado). El desglose es una línea y se abre al tocarlo. «Ganadas» es siempre lo que cambió el saldo. Los conjuntos se recogen en una línea dentro de Equipo; no se quitan, porque los pidió el usuario. Imán y Bocaza siguen separadas, como en la piloto.

**Sin condiciones ocultas** (loop 9). Si la pantalla pide algo, cumplirlo lo abre en el acto. Bolo: 600 m. Hilda: despertar El Huerto. Zumbo: despertar las Grutas. Sustituye a los viajes mínimos ocultos (16, 95 y 100).

**Jugar tiene que importar** (loop 9). Tras 2,5 s sin tocar, el personaje se adormila y excava a un tercio. Un viaje sin tocar no puede dar más de la cuarta parte de uno normal, sin contar el cañón.
