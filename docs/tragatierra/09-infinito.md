# Tragatierra · 09 · Universo sin fin

Desarrolla la v1.5. **Infinitos son los planetas y las cifras; el contenido hecho a mano no.** Números comprobados con `tragatierra/tools/simular-infinito.mjs`: es un modelo de ritmo, no el motor.

## 1. Lo que enseñan otros juegos

[E] = extracto de buscador, sin abrir la página; opiniones de foro, anécdota.

| Lección | Fuente | Aquí |
|---|---|---|
| Solo cifras aburre; faltan mecánicas nuevas [E] | [Subpixel](https://www.patreon.com/Subpixel/posts/10-rules-for-160530914) | Entrega a mano cada 5 planetas |
| Crecimiento infinito acaba en ganancias minúsculas y "control de estadísticas" [E] | [foro D3](https://us.forums.blizzard.com/en/d3/t/please-no-infinite-scaling-in-d4/7883), [Game Developer](https://www.gamedeveloper.com/design/the-endless-ending-of-diablo-3) | Motor de +4 % constante; extras con tope |
| Único en matemáticas no es único a la vista ("10.000 cuencos de avena") [E] | [Challies](https://www.challies.com/articles/no-mans-sky-and-10000-bowls-of-plain-oatmeal/) | Solo contamos combinaciones que se juegan distinto |
| Escalera de retos voluntarios mantiene el interés (Ascension inspiró el Pact de Hades) [E] | [Tom's Guide](https://www.tomsguide.com/features/hades-exclusive-interview-supergiant) | Presión 0-10 |
| Peldaños marginales apenas se notan [E] | [PCGamesN](https://www.pcgamesn.com/slay-the-spire-2/ascension-levels) | Cada peldaño añade una regla visible |
| Quejas en modos sin fin: crecimiento parado, pura cifra, sin meta [E] | [itch](https://itch.io/post/11099182), [Steam](https://steamcommunity.com/app/692890/discussions/1/597390873150450325) | Sin topes de nivel; encargos y récords |
| Rendimiento que se hunde en modo sin fin [E, agregador] | [vaporlens](https://vaporlens.app/app/2321470/deep_rock_galactic_survivor) | Entidades y partículas con tope |
| Prestigio: se gana al volver deprisa sobre lo andado [E] | [Math III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Renacer solo si cambia decisiones (§7) |
| Pasar de 1,8e308 exige librería o representación propia (README leído) | [break_infinity](https://github.com/Patashu/break_infinity.js) | Lo evitamos reexpresando unidades (§4) |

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

Prometemos **488**, no 61.488. Se reparten como baraja: ninguno repite hasta agotarlos (planeta 489, unas 85-100 h), ni pareja de reglas en 6 seguidos ni rasgo en 3. Las 8 reglas nuevas del calendario ampliarán la baraja; no se cuentan porque no existen.

## 3. Constelación

Árbol permanente. Precios en "gemas del planeta actual" (×1,04ⁿ en cifra absoluta).

| Rama | Efecto a nivel L | Precio nivel L → L+1 |
|---|---|---|
| Colmillo (fuerza) | F = 1,04^L | 220·1,04^L |
| Coraza (aguante) | A = 1,04^L | 220·1,04^L |
| Boca (anchura) | +20 %·L/(L+20) | (90+3L) gemas + ⌈6+0,8L⌉ mineral |
| Panza (energía) | +15 %·L/(L+20) | igual |
| Imán (ingresos) | +15 %·L/(L+25) | igual |
| Manada (aliados) | +15 %·L/(L+30) | igual |
| Suerte (cofres) | +30 %·L/(L+30) | igual |

Las gemas se escriben en unidades del planeta actual. Cada rama acotada admite 3 minerales: elegir planeta importa. Gemas + minerales + chatarra + fichas: siguen las cuatro monedas.

**Hitos** (una sola vez, abren algo):

| Nivel | Colmillo | Coraza | Acotadas |
|---|---|---|---|
| 10 | rompe cristal negro al impulso | aguanta una prensa | figura en el cielo cada 5 niveles |
| 25 | mordisco cargado | rebote contra rocas | Boca: forma del túnel a elegir; Manada: cambio de formación |
| 50 | derrumbe dirigido | atravesar lava 2 s | 2.ª forma de cada efecto |
| 100 | título y estela | título y estela | título |

## 4. Dureza, profundidad y poder

| Magnitud | Fórmula (planeta n) |
|---|---|
| Dureza y daño de peligros | 1,04ⁿ |
| Valor de celda | 1,04ⁿ |
| Profundidad del corazón | 480 + 420·n/(n+100) m (tiende a 900; viaje ≤3 min) |
| Ratios | ρF = F/1,04ⁿ · ρA = A/1,04ⁿ |
| Avance por viaje (5 = corazón) | u = habilidad · extras / ((1−w)/ρF + w/ρA), entre 0,15 y 2,5 |
| Peso del peligro | w = 0,45-0,6 según rasgo, visible como "pide colmillo/coraza" |
| Ingreso por viaje | 100·(0,6+0,4u)·1,04ⁿ·(1+Imán) |

- **No se atasca:** quien va atrasado encuentra el nivel más barato respecto a lo que gana (con 1000 gemas: 4 niveles sin atraso, 59 con 100 de atraso). Lo avanzado hacia un corazón no se pierde.
- **No se dispara:** adelantarse encarece en la misma proporción.
- **No desborda:** se guardan las gemas en unidades del planeta más hondo; al avanzar, `cartera /= 1,04` y precio local = 220·1,04^(L−n). El exponente solo aparece al escribir la cifra ("2,38e22"). Sin esto, el límite sería el planeta 18.083.
- Los planetas anteriores pagan 1,04^(n−actual): volver es un paseo, no una granja.
- Los topes de historia (ingresos ×8, aliados 35 %) no cambian.

**Presión 0-10**, por planeta: cada punto añade una regla visible (menos luz, gusano, sin atajo, guardián doble…) y da chatarra, fichas y rareza de cofre; **no gemas ni puertas de avance**.

**Conjuntos:** tras el 200, uno generado cada 5 planetas (prefijo + efecto + paleta). El bono permanente total se acerca a +15 % y no lo pasa. Repetidas = 10 chatarra; fabricar = 80; con todo completo, la chatarra compra fichas.

## 5. Calendario, planetas 1-200

Cada planeta estrena una combinación (cartas 1-200 de la baraja). Cada 5 llega **además** algo hecho a mano (≈75 min). Detalle: `node tools/simular-infinito.mjs 1 --calendario`.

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

- **Encargos de galaxia** (cada 25 planetas es una galaxia): 3 a la vez; se sustituyen solo al cumplirse. Ej.: corazón sin tocar roca, en 3 viajes, con un aliado concreto, a Presión 4, cerrando al gusano.
- **Marcas contra ti:** planeta más lejano, viajes por corazón, Presión máxima, cadena más larga, mejor viaje por regla, y el fantasma del túnel de tu récord.
- Nada caduca, no hay semanas ni días, nada avanza cerrado.

## 7. Renacer ("Cielo nuevo"): opcional y no en la primera entrega

| A favor | En contra |
|---|---|
| Elegir una Ley (p. ej. "sin aliados, boca doble") obliga a otra build | El precio relativo ya recupera al rezagado: no hace falta reiniciar |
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
|8 Fantasma de tu mejor túnel|M/M|✔|38 Postal de cada galaxia|B/B|✔|
|9 Galaxias de 25 con tema|A/M|✔|39 Guardián que recuerda tu táctica|M/A|✘|
|10 Guardián de galaxia combinado|A/A|✔|40 Domar un guardián|A/A|✘|
|11 Cofres custodiados|A/B|✔|41 Forma de aliado por galaxia|A/A|✔|
|12 Cofre que pide una forma de túnel|A/M|✔|42 Parejas de aliados nuevas|M/M|✔|
|13 Conjuntos generados|M/B|✔|43 Cría heredera de dos aliados|A/A|✘|
|14 Marcar conjunto deseado|A/B|✔|44 Expediciones de aliados sin jugar|M/M|✘|
|15 Reciclar de un toque|M/B|✔|45 Guardar 3 equipos|M/B|✔|
|16 Subir rareza con chatarra|M/M|✔|46 Plantilla de compra sugerida|B/B|✔|
|17 Sellos de Presión combinables|A/M|✔|47 Autocompra|B/B|✘|
|18 Presión por galaxia|M/B|✔|48 Multiplicador por renacer|B/M|✘|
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

## 9. Resultados de la simulación

Supuestos: habilidad 0,7 / 1,0 / 1,3; viaje de 2-2,75 min según jugador; compran lo más barato. Semilla 1, hasta el planeta 1000.

| | Torpe | Normal | Bueno |
|---|--|--|--|
| Horas | 192 | 177 | 161 |
| Min/planeta: media / máx | 11,5 / 18,2 | 10,6 / 16,7 | 9,6 / 15,0 |
| Peor sin comprar | 5 min | 5 min | 6 min |
| Compras por viaje | 0,54 | 0,64 | 0,74 |
| Peor sin novedad | 55 min | 51 min | 45 min |
| ρ (p1-p99) | 0,98-1,22 | 0,92-1,12 | 0,85-1,12 |
| Mayor número guardado | 1254 | 934 | 634 |

A 500 h (semillas 2, 3, 9) llegan a los planetas ≈2.770 / 3.040 / 3.300, sin atascos. "Novedad" = carta sin estrenar, entrega o pieza.

**Dominancia** (normal, 100 h, 5 semillas; frente a comprar lo más barato): colmillo 2:1, 96 %; coraza 2:1, 96 %; acotadas primero, 99 %; sin acotadas, 89 %; solo una cosa, 23-25 %. Ninguna mejora domina.

## 10. Qué es infinito y qué no

| Infinito | Finito |
|---|---|
| Planetas, semillas, nombres | 488 combinaciones de juego |
| Niveles de Colmillo y Coraza | Efecto de ramas acotadas y conjuntos |
| Cifras, marcas, encargos (plantillas repetidas) | Entregas a mano: hasta el planeta 200 (≈40 h) |
| Conjuntos generados | Su variedad real: se sentirá repetida |

**Puntos débiles.** (1) Colmillo y Coraza son una cinta: ρ se queda cerca de 1, y la habilidad solo cambia un 20 % las horas. La progresión que se siente debe venir de hitos, conjuntos y Presión. (2) Pasadas unas 100 h no hay reglas nuevas. (3) El modelo no prueba que sea divertido ni que u se comporte así en el motor: validar con bots reales y con el usuario antes de fabricar las 40 entregas.
