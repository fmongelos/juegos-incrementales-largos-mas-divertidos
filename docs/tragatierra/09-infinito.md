# Tragatierra · 09 · Universo sin fin

Desarrolla la v1.5. **Infinitos son los planetas y las cifras; el contenido hecho a mano no.** Números comprobados con `tragatierra/tools/simular-infinito.mjs`: es un modelo de ritmo, no el motor.

## 1. Lo que enseñan otros juegos

[E] = extracto de buscador, sin abrir la página; opiniones de foro, anécdota.

| Lección | Fuente | Aquí |
|---|---|---|
| Solo cifras aburre; faltan mecánicas nuevas [E] | [Subpixel](https://www.patreon.com/Subpixel/posts/10-rules-for-160530914) | Entrega a mano cada 5 planetas |
| Crecimiento infinito acaba en ganancias minúsculas y "control de estadísticas" [E] | [foro D3](https://us.forums.blizzard.com/en/d3/t/please-no-infinite-scaling-in-d4/7883), [Game Developer](https://www.gamedeveloper.com/design/the-endless-ending-of-diablo-3) | Olas por constelación, no ramas repetibles |
| Único en matemáticas no es único a la vista ("10.000 cuencos de avena") [E] | [Challies](https://www.challies.com/articles/no-mans-sky-and-10000-bowls-of-plain-oatmeal/) | Solo contamos combinaciones que se juegan distinto |
| Escalera de retos voluntarios mantiene el interés (Ascension inspiró el Pact de Hades) [E] | [Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant) | Presión 0-10 |
| Peldaños marginales apenas se notan [E] | [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/ascension-levels) | Cada peldaño añade una regla visible |
| Quejas en modos sin fin: crecimiento parado, pura cifra, sin meta [E] | [itch](https://itch.io/post/11099182), [Steam](https://steamcommunity.com/app/692890/discussions/1/597390873150450325) | Sin topes de nivel; encargos y récords |
| Rendimiento que se hunde en modo sin fin [E, agregador] | [vaporlens](https://vaporlens.app/app/2321470/deep_rock_galactic_survivor) | Entidades y partículas con tope |
| Prestigio: se gana al volver deprisa sobre lo andado [E] | [Math III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Renacer solo si cambia decisiones (§7) |
| Pasar de 1,8e308 exige librería o representación propia (README leído) | [break_infinity](https://github.com/Patashu/break_infinity.js) | Solo se calculan ratios (§3) |

## 2. Generador de planetas

Cada planeta sale de `semilla + número` y se ve entero antes de entrar. Cada vez se ofrecen 3 para elegir (por mineral y rasgo).

| Pieza | Opciones | Cómo cambia el juego |
|---|---|---|
| Regla principal | 8 (una por mundo) | Todo el planeta; da mineral principal |
| Regla secundaria | otra compatible | Estratos 3-4; segundo mineral |
| Rasgo | 12 | Ver abajo |
| Peligros | 2 de 7: los de ambas reglas + gas, derrumbe, gusano cazatúneles | Obstáculos |
| Guardián | cuerpo de una de las 2 reglas × persigue / se esconde / reconstruye | Final |
| Paleta | 24 (8 × 3 tonos); gemas y peligros nunca cambian de color | Solo vista |
| Nombre | sílaba de la regla + final + número ("Brasoru 217") | Solo vista |

**Parejas excluidas (5):** agua+luna (dos físicas de movimiento), agua+fragua (se anulan), agua+panal (dos fluidos), fragua+bostezo (dos medidores de energía), panal+luna (cámaras contra islotes).

| Rasgo | Efecto | No sale con |
|---|---|---|
| veteado / geódico | más vetas / geodas con coraza | — |
| blando / fósil | se derrumba / esqueletos por piezas | — |
| anidado / gemelo | huevos custodiados / dos bocas paralelas | — |
| pedregoso | rocas que se empujan | agua |
| hueco | grandes cavernas | bostezo |
| movedizo | capas que se desplazan | luna |
| helado | inercia | fragua |
| magnético | metales que tiran de ti | reloj |
| estrecho | paredes duras cercanas | panal |

**Cuántos son distintos de verdad**

| Paso | Cuenta |
|---|---|
| Parejas de reglas | C(8,2) = 28 − 5 = 23 |
| Con principal y secundaria | 23 × 2 = 46 |
| × 12 rasgos | 552 |
| − vetos de rasgo (8+12+10+10+14+10) | **488 planetas que se juegan distinto** |
| × 21 peligros × 6 guardianes (variantes, muchas parecidas) | 61.488 |

Prometemos **488**, no 61.488. Se reparten como baraja: ninguno repite hasta agotarlos (planeta 489, unas 90-108 h), ni pareja de reglas en 6 seguidos ni rasgo en 3. Las 8 reglas nuevas del calendario ampliarán la baraja; no se cuentan porque no existen.

## 3. Constelaciones: el poder en olas

Los planetas vienen en constelaciones de 10. Dentro, la dureza es **plana**; al pasar a la siguiente, sube de golpe. Se entra flojo (potencia/dureza 0,75) y se sale arrasando (1,78): de unos 8 viajes por planeta a 3-4.

| Magnitud | Fórmula (constelación k, s estrellas de carta) |
|---|---|
| Dureza y daño de peligros | 100·1,09^(10k), igual en sus 10 planetas |
| Fuerza y aguante | 100·1,09^(10k+s) |
| ρ = potencia/dureza | 0,75·1,09^s (solo depende de la constelación actual) |
| Planeta antiguo | ρ × 2,37 por constelación de distancia: trivial, un bocado |
| Profundidad | 480 + 420·n/(n+100) m; viaje ≤3 min |
| Carta: estrella i (0-9) | 160 + 70·i gemas, mismo precio en toda constelación |
| Ingreso | 60·(0,6+0,4u) por viaje + 300 por estrella de maestría |
| Avance por viaje (4 = corazón) | u = habilidad·ρ / (1 + 0,09·Presión/habilidad⁴), entre 0,15 y 2,5 |

- **La habilidad se cobra.** Estrellas de maestría por planeta: despertar (1), Presión ≥3 (+1), Presión ≥7 (+1), ruta secreta (+1). Con **15 estrellas o 10 planetas** aparece el guardián de la constelación. El bueno salta 5-6 planetas; el torpe o quien elige siempre lo fácil juega los 10 y nunca encuentra muro.
- **Presión 0-10**, elegida antes de cada planeta: cada punto añade un peligro o regla visible y mejora la chatarra.
- **Sin ramas repetibles.** Cada estrella de carta da +9 %; las 3.ª, 6.ª y 9.ª son además una **bifurcación excluyente**, válida hasta la siguiente constelación: Taladro (piedra al doble, sin imán) o Abanico (boca ancha, piedra lenta); Sabueso (ves secretos, menos energía) o Glotón (más energía, a ciegas); Manada junta o dispersa.
- **Sin desbordes:** solo se calcula ρ y se guardan carteras pequeñas. La fuerza absoluta se escribe con logaritmos ("4,00e77"). Al cerrar constelación, las gemas sobrantes pasan a chatarra (10:1).
- Siguen las cuatro monedas. El mineral paga formas de aliado y cambiar una oferta. Los topes de la historia no cambian.

## 4. Novedad que se genera sola

Cada pieza es una mecánica programada; el juego las combina. Cada **21 viajes** (≈50-60 min; nunca por reloj) llega una novedad, rotando fuentes.

| Fuente | Piezas | Cuenta | Distintas |
|---|---|---|---|
| **Reliquias** (llevas 2): cambian una regla, con contrapartida | 16 ventajas, 12 costes, en 8 ejes | 16×12 − 24 del mismo eje | 168 |
| **Misiones** verificables por el motor | 12 objetivos, 10 condiciones | 120 − 12 incompatibles | 108 |
| **Conjuntos mítico+**: efecto activo sorteado | 8 disparadores, 10 efectos | 80 − 8 | 72 |
| **Tríos de reglas** (desde la novedad 120) | 8 reglas | C(8,3) = 56 − 25 con pareja vetada | 31 |
| **Guardianes** (uno al cerrar constelación) | 6 movimientos, 6 puntos débiles, 7 ataques; 8 cuerpos solo estéticos | 252 − 42 | 210 |

Reliquias, ejemplos: "la miel te impulsa / los golpes restan doble"; "los topos cavan para ti / se llevan la gema gorda". Las cifras sorteadas y los cuerpos **no** se cuentan como novedad.

El mítico+ es la rareza sin fin: conjunto de 4 piezas con nombre y paleta generados. Su bono permanente total se acerca a +15 % y no lo pasa. Repetidas = 10 chatarra; fabricar = 80.

## 5. Calendario, planetas 1-200

Cada planeta estrena una combinación; cada 10 cierra un guardián generado; cada 5 llega **además** algo hecho a mano. Los planetas saltados cuentan. Detalle: `node tools/simular-infinito.mjs 1 --calendario`.

| P | Llega | P | Llega |
|--|--|--|--|
|5|Sellos de Presión|105|forma 3 de aliado|
|10|conjunto Vidriero|110|mutación Ancla|
|15|regla Hielo|115|regla Espejo|
|20|forma 3 de aliado|120|conjunto Selenita|
|25|mutación Cometa|125|guardianes en pareja|
|30|mascota Satélite|130|mascota Cometilla|
|35|regla Esporas|135|conjunto Sonámbulo|
|40|conjunto Relojero|140|forma 3 de aliado|
|45|guardianes enfurecidos|145|regla Turnos|
|50|Mercader errante|150|conjunto Fosilero|
|55|regla Imán|155|mutación Semilla|
|60|conjunto Apicultor|160|Cámara sellada|
|65|forma 3 de aliado|165|forma 3 de aliado|
|70|mutación Doble boca|170|conjunto Cartógrafo|
|75|regla Arena que fluye|175|regla Paredes que respiran|
|80|conjunto Buzo|180|forma 4 de aliado|
|85|segundo aliado de reserva|185|guardián quimera|
|90|planeta de dos corazones|190|conjunto Astrónomo|
|95|regla Brotes|195|mutación Eclipse doble|
|100|conjunto Herrero|200|Corazón Antiguo (fin del arco)|

Coste real: 8 reglas, 8 conjuntos, 5 formas, 5 mutaciones y 14 piezas más. Se entrega en tandas; una casilla vacía se rellena con un conjunto generado, sin llamarlo novedad grande.

## 6. Metas y marcas, sin reloj

- **Encargos:** 3 a la vez, salidos del generador de misiones; se sustituyen al cumplirse.
- **Marcas contra ti:** planeta más lejano, constelación cerrada en menos viajes, Presión máxima, mejor viaje por regla, fantasma del túnel récord.
- **Cielo perfecto:** volver por las estrellas que faltan da aspectos y mineral.
- Nada caduca, no hay semanas ni días, nada avanza cerrado.

## 7. Renacer ("Cielo nuevo"): opcional y no en la primera entrega

| A favor | En contra |
|---|---|
| Elegir una Ley (p. ej. "sin aliados, boca doble") obliga a otra build | Cada constelación ya reinicia la ola |
| Revive planetas 1-50 con conjuntos raros | Repite contenido; reiniciar sin decisión es la queja típica |

**Decisión:** sin multiplicador por reiniciar. Si se hace, es una partida paralela desde el planeta 1 con una Ley, que da marcas y aspectos y conserva la original. Antes, probar que la Ley cambia lo que se compra.

## 8. 60 ideas (I impacto, E esfuerzo, A/M/B; ✔ se queda, ✘ fuera)

| Idea | I/E | | Idea | I/E | |
|--|--|--|--|--|--|
|1 Elegir 1 de 3 planetas|A/B|✔|31 Planeta con un solo estrato enorme|M/B|✔|
|2 Ficha previa del planeta|A/B|✔|32 Planeta al revés (subir)|M/A|✘|
|3 Mapa estelar que se dibuja|A/M|✔|33 Lunas opcionales|M/M|✔|
|4 Nombrar tu planeta favorito|M/B|✔|34 Cometa visitante tras N viajes|M/M|✔|
|5 Compartir semilla|M/B|✔|35 Planeta museo de tus hallazgos|M/M|✔|
|6 Volver a un planeta querido|M/B|✔|36 Vecinos que se mudan a planetas despiertos|A/M|✔|
|7 Planeta que cambia de color al despertar|A/B|✔|37 Jardín en cada corazón|M/M|✘|
|8 Fantasma de tu mejor túnel|M/M|✔|38 Postal de cada constelación|B/B|✔|
|9 Constelaciones con tema|A/M|✔|39 Guardián que recuerda tu táctica|M/A|✘|
|10 Guardián por piezas|A/A|✔|40 Domar un guardián|A/A|✘|
|11 Cofres custodiados|A/B|✔|41 Forma de aliado por arco|A/A|✔|
|12 Cofre que pide una forma de túnel|A/M|✔|42 Parejas de aliados nuevas|M/M|✔|
|13 Conjuntos generados|M/B|✔|43 Cría heredera de dos aliados|A/A|✘|
|14 Marcar conjunto deseado|A/B|✔|44 Expediciones de aliados sin jugar|M/M|✘|
|15 Reciclar de un toque|M/B|✔|45 Guardar 3 equipos|M/B|✔|
|16 Subir rareza con chatarra|M/M|✔|46 Plantilla de compra sugerida|B/B|✔|
|17 Sellos de Presión combinables|A/M|✔|47 Autocompra|B/B|✘|
|18 Presión fijada por constelación|M/B|✔|48 Multiplicador por renacer|B/M|✘|
|19 Racha de corazones que sube premio|M/B|✘|49 Renta pasiva de planetas|M/M|✘|
|20 Mutación que se hereda al siguiente viaje|M/M|✔|50 Diaria con premio|B/B|✘|
|21 Vetar mutaciones|M/B|✔|51 Temporadas que caducan|B/A|✘|
|22 Salas mercader|M/M|✔|52 Clasificación mundial|M/A|✘|
|23 Altar: cambiar energía por premio|A/B|✔|53 Logros con título|M/B|✔|
|24 Bifurcación con rasgo anunciado|M/B|✔|54 Diario de viaje automático|M/B|✔|
|25 Fósil gigante en varios planetas|A/M|✔|55 Álbum de planetas raros|M/B|✔|
|26 Carta estelar en trozos|A/M|✔|56 Editor de planetas|M/A|✘|
|27 Planeta secreto por combinación|A/M|✔|57 Modo zen sin energía|M/B|✔|
|28 Rival tragatierra|M/A|✘|58 Jefe solo vencible con dos reglas|A/M|✔|
|29 Planetas huecos con criaturas|M/M|✔|59 Resumen al volver|A/B|✔|
|30 Modo foto del túnel|B/M|✘|60 Aviso de "fin del contenido a mano"|M/B|✔|

## 9. Simulación (300 h, semilla 1)

Supuestos: habilidad 0,7 / 1,0 / 1,3; Presión 0 / 3 / 7; ruta secreta 10 / 35 / 70 %. **Fácil**: habilidad 1,0, Presión 0, sin rutas secretas.

| | Torpe | Normal | Bueno | Fácil |
|---|--|--|--|--|
| Planeta alcanzado | 1440 | 2020 | 3330 | 1630 |
| Planetas por hora | 4,8 | 6,7 | 11,1 | 5,4 |
| Min por constelación | 125 | 89 | 54 | 111 |
| Viajes por planeta, inicio → fin de ola | 7,9→3,8 | 7,0→3,2 | 5,2→2,9 | 5,7→2,9 |
| Peor planeta (viajes) | 9 | 8 | 6 | 7 |
| Peor sin comprar | 18 min | 14 min | 12 min | 17 min |
| Peor sin decisión nueva | 50 min | 57 min | 60 min | 57 min |
| Cartas de planeta agotadas | 102 h | 108 h | 101 h | 90 h |
| 87 mecánicas vistas | 158 h | 180 h | 196 h | 185 h |

- **Habilidad:** bueno/torpe 2,3×; bueno/fácil 2,1×. Con semillas 2-4 cambia menos de un 1 % el planeta alcanzado.
- **Presión** (planetas/h a P0/3/7/10): torpe 4,8/3,9/3,6/3,0; normal 5,5/6,8/7,3/6,7; bueno 7,2/9,2/11,2/10,5. No hay un valor que gane para todos.
- Mayor número guardado ≈1.000; fuerza mostrada hasta 4e126.

## 10. Qué es infinito y qué sigue flojo

Infinitos: planetas, cifras, marcas. Finitos: 488 cartas, 379 novedades goteadas, 210 guardianes (el bueno los agota antes de 300 h), 40 entregas a mano hasta el planeta 200.

1. **Supuestos, no pruebas:** el 2,3× y la Presión óptima salen de fórmulas elegidas. Hay que medirlos con bots del motor.
2. **Reliquias y bifurcaciones sin equilibrar:** el modelo no simula su efecto, así que no prueba que ninguna domine.
3. **La ola es siempre igual** (0,75→1,78); puede volverse previsible. Probar formas distintas por constelación.
4. **"Decisión nueva" = combinación nunca ofrecida.** A partir de ~200 h son solo recombinaciones y pueden sentirse iguales.
5. **Compra:** hasta 18 min sin ella (la historia pide ≤3 viajes; aquí hay ~7). Cada corazón despierto sigue dando algo cumplido.
6. **Coste:** 87 mecánicas compatibles entre sí más 40 entregas. Primera tanda sugerida: 6+6 reliquias, 3×3×3 guardianes y 6×5 misiones.
