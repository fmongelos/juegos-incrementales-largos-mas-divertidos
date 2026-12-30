# Tragatierra · 08 · Conjuntos de equipo

Desarrolla la ampliación v1.5 de `00-diseno.md`. Todo se consigue jugando. Los nombres, efectos y arte son propios; de otros juegos solo se toma la mecánica.

## 1. Investigación

**Marcas:** **[D]** datos del juego leídos directamente; **[P]** página abierta (resumida por la herramienta de lectura); **[E]** extracto de buscador, sin abrir la fuente.

### Tap Titans 2 (la referencia del usuario)

| Tema | Cómo funciona | Fuente |
|---|---|---|
| Huecos | 5: espada, casco, traje, aura y tajo; cada pieza tiene una mejora principal y secundarias | [P] [tt2.wiki, guía de equipo](https://tt2.wiki/en/guides/equipment) |
| Rarezas | Común, Raro, Evento, Legendario, Mítico; aparte, Único | [P] ídem |
| Conjuntos | 216 activos: 15 raros, 101 legendarios, 20 míticos, 60 de evento, 20 únicos (de 1 pieza) | [D] [EquipmentSetInfo.csv](https://github.com/rawrzcookie/TT2_CSV), copia de terceros de los datos del juego; coincide con [P] |
| Mejora de conjunto | Las 5 piezas dan la mejora. Raro y evento: 1 mejora; legendario: 2; mítico: 3. Casi todas suben cifras (daño, oro, reliquias) | [D] ídem |
| Permanencia | Lo encontrado o fabricado queda desbloqueado aunque se venda | [E] [guía de fans](https://libredd.it/r/TapTitans2/comments/8suqly/equipment_set_guide/) |
| Cómo caen | Una pieza en la fase 16 y luego cada 20; hasta 20 extra al día; inventario de 100 | [P] tt2.wiki |
| Repetidas | Una pieza puede volver a salir con otras cifras; lo fabricado nunca es repetido | [E] [Fandom](https://tap-titans-2.fandom.com/wiki/Equipment) |
| Vender sobrantes | Dan diamantes: común 1, raro 5, legendario 25, mítico/único 100 | [P] tt2.wiki |
| «Polvo» | No encontré polvo ni chatarra: la moneda de fabricar son los **fragmentos** (torneos, cofres, tienda) | [P] tt2.wiki, [E] Fandom |
| Fabricar | Coste creciente por pieza del conjunto: raro 5-9, legendario 20-36, mítico 100-180; los de evento no se fabrican | [D] CSV |
| Poder de fabricación | Cada 500 fragmentos gastados sube un nivel que refuerza la primera mejora de todos los conjuntos (≈×48 al nivel 100) | [P] tt2.wiki |

**Elogios** [E]: la colección da motivos para volver y el grind «merece la pena» ([reseñas App Store](https://apps.apple.com/us/app/tap-titans-2-hero-legends/id1120294802)).
**Quejas** [E]: pocos fragmentos y torneos escasos; final muy de grind; el conjunto de evento parece exigir pago; las fabricaciones ensanchan la distancia con quien paga; fallos al recoger equipo ([reseñas](https://apps.apple.com/us/app/tap-titans-2-hero-legends/id1120294802)). Un hilo antiguo estima ~1/1000 de caída mítica, por lo que fabricar es la vía real ([Reddit vía libredd.it](https://libredd.it/r/TapTitans2/comments/om55x7/how_to_spend_crafting_shards/)).

### Otros juegos

| Juego | Sistema | Se elogia | Se critica | Qué tomamos / evitamos | Fuente [E] |
|---|---|---|---|---|---|
| Diablo III | Conjuntos con efecto a 2/4/6 piezas | Definen un estilo | Tan fuertes que son obligatorios; se pierde variedad | Escalones 2/3/4; lo permanente es pequeño y **no depende de llevarlo** | [foro](https://us.forums.blizzard.com/en/d3/t/set-items-where-d3-took-a-wrong-turn/3495), [Icy Veins](https://www.icy-veins.com/d4/news/diablo-4-devs-explain-how-sets-will-avoid-diablo-3s-biggest-mistake/) |
| Genshin Impact | Artefactos 2/4; reciclar 3 por 1 al azar | El conjunto de 2+2 permite mezclar | Varias capas de azar; reciclar devuelve otra basura | Mezcla 2+2; la chatarra compra **la pieza concreta** | [Game Rant](https://gamerant.com/genshin-impact-players-want-less-rng-artifact-farming/), [HoYoLab](https://www.hoyolab.com/article/1016060) |
| Hearthstone | Polvo, protección contra repetidas, garantía | La colección completa es alcanzable | Fabricar cuesta mucho frente a lo que da reciclar (raro 100 frente a 20) | Garantía y protección; ratio 8 repetidas ≈ 1 fabricación | [wiki](https://hearthstone.wiki.gg/wiki/Duplicate_protection), [PC Gamer](https://www.pcgamer.com/au/hearthstone-packs-are-getting-total-duplicate-protection-but-how-much-will-that-actually-save-you/) |
| Melvor Idle | Registro de colección y mejoras por hitos | Metas larguísimas | Confuso: cuesta entender qué da cada hito | Cada conjunto dice su mejora en una línea | [wiki](https://wiki.melvoridle.com/w/Mastery_pool), [Steam](https://steamcommunity.com/app/1267910/discussions/0/3199241400250725473) |
| Archero 2 | Fusionar 3 iguales sube rareza; piezas por arquetipo | Ruta clara de mejora | Fusionar mal no tiene vuelta | La primera copia nunca se consume | [guía](https://theriagames.com/archero-2/guides/gear) |
| Monopoly GO | Álbum de cromos | Completar engancha | El cromo que falta amarga la colección | La cuarta pieza se fabrica un 25 % más barata | [Unwinnable](https://unwinnable.com/2026/07/09/why-one-missing-sticker-can-ruin-monopoly-go/) |
| Hollow Knight | Amuletos con huecos | Cada pieza cambia la forma de jugar | — | Desde épico, el efecto activo cambia cómo se excava | [análisis](https://saschb2b.github.io/game-mechanics/games/hollow-knight/charms-and-notches) |

Sin verificar: no pude abrir Fandom, Reddit ni la App Store desde esta sesión.

## 2. Reglas

- **Conjunto:** 4 piezas (dientes, coraza, linterna, amuleto), todas de la misma rareza. Un hueco por tipo: se llevan 4 piezas, o sea un conjunto entero o dos mitades.
- **Permanente:** 25 % de la cifra con 2 piezas halladas, 50 % con 3, 100 % con 4 (acumulado, no sumado). Los enteros («Choque perdonado +1») solo con 4. Vender o reciclar nunca la quita. La tabla muestra el 100 %.
- **Activo:** con 2 piezas puestas, versión corta del verbo (la mitad de duración o alcance); con 4, completo. Común y raro: ayudas sencillas; desde épico cambian cómo se excava.
- **Suma aditiva dentro de cada tipo**, con tope escrito en el código: `min(suma, tope)`. Los conjuntos que se añadan después (planetas sin fin) no rompen el tope: dan verbo, aspecto o rango repetible decreciente.
- **Valor por rareza:** pesos 1 / 1,5 / 2 / 3 / 4, repartiendo el tope entre todos los conjuntos del tipo y sin que un solo conjunto pase del 10 % del tope por peso (un común, 10 %; un mítico, 40 %).
- **Marco:** común 1 colmillo, marco redondo; raro 2, cuadrado; épico 3, hexagonal; legendario 4, con muescas; mítico 5, en estrella. Color además, nunca solo color.
- **Dónde sale:** *cofre* = cualquier cofre del mundo ya abierto (según probabilidades); *guardián* = cofre de corazón y, vencido ese guardián, también de cristal; *misión* = cuatro misiones concretas, una por pieza; *∞* = Universo sin fin.
- Ninguna pieza ni mejora sube el valor por celda (tope x8 intacto) ni añade explosiones.

## 3. Lluvia de ideas: 126 conjuntos

Por rareza: comunes 32 (14 elegidos), raros 32 (16 elegidos), épicos 31 (15 elegidos), legendarios 19 (10 elegidos), míticos 12 (5 elegidos). ★ = entre los 60; ① = primera entrega. En nombre de mundo: M1 Huerto … M8 Bostezo.

| # | Conjunto | R | Tema | Sale | Permanente (4 piezas) | Al llevarlo | ★① |
|---|---|---|---|---|---|---|---|
| 1 | Hojalatero del Huerto | C | regadera y latas | M1 · cofre | Racha +5 % | la racha aguanta un cambio brusco de dirección | ★① |
| 2 | Granjero Testarudo | C | aperos | M1 · cofre | Perforación +3 % | arrastras rocas y las dejas donde quieras | ★① |
| 3 | Despensa de Barro | C | cocina de barro | M1 · cofre | Energía máxima +3 % | una bolsa entera se abre de un solo mordisco | ★① |
| 4 | Madriguero Novato | C | recuerdos de casa | M1 · misión | Arranque sin gasto (s) +1 | los primeros 5 s de viaje trazas sin gastar | ★① |
| 5 | Coleccionista de Cantos | C | guijarros | M1 · cofre | Suerte de cofre +2 % | las paredes con hueco detrás suenan distinto al pasar | ★ |
| 6 | Lombriz de Domingo | C | gusano | M1 · cofre | Ancho de boca +2 % | al ir despacio dejas un túnel doble de ancho | ★ |
| 7 | Recolector de Setas | C | hongos | M1 · cofre | Barra de mutación +2 % | comer una seta hace brotar un camino corto hacia la gema más cercana | ★ |
| 8 | Casa a Cuestas | C | caracol | M1 · misión | Daño por golpes −4 % | quieto medio segundo te metes en la concha y nada te daña | ★ |
| 9 | Pelusa de Diente de León | C | semillas voladoras | M1 · cofre | Impulso al salir +3 % | al salir a una cueva planeas y eliges dónde caer | ★ |
| 10 | Erizo de Castaño | C | castaña | M1 · cofre | Daño por golpes −4 % | girar en redondo aparta lo que te persigue | ★ |
| 11 | Manta de Musgo | C | musgo | M1 · cofre | Energía máxima +3 % | descansar sobre musgo devuelve un sorbo de energía |  |
| 12 | Tejón Gruñón | C | tejón | M1 · cofre | Perforación +3 % | tres mordiscos seguidos en roca la rompen de una vez |  |
| 13 | Buscador de Trufas | C | trufas | M1 · misión | Olfato de secretos +6 % | un olor visible guía hacia la trufa enterrada |  |
| 14 | Hojarasca | C | otoño | M1 · cofre | Ancho de boca +2 % | barres gemas sueltas hacia los lados |  |
| 15 | Grillo Músico | C | ritmo | M1 · cofre | Racha +5 % | cambiar de dirección al compás alarga la racha |  |
| 16 | Tiesto Roto | C | alfarería | M1 · cofre | Suerte de cofre +2 % | las vasijas enterradas se rompen de un toque y sueltan pistas |  |
| 17 | Estalagmita | C | goteo de cueva | M2 · cofre | Perforación +3 % | romper desde abajo cuesta la mitad | ★ |
| 18 | Turno de Noche | C | minero antiguo | M2 · cofre | Alcance de luz +5 % | tu luz se estira en la dirección en que avanzas | ★ |
| 19 | Geólogo Despistado | C | estratos | M2 · cofre | Gasto en roca −2,5 % | las vetas de la roca se ven y romper por la veta es gratis | ★ |
| 20 | Botas de Lluvia | C | charcos | M2 · cofre | Agua y miel +3,5 % | en mojado giras sin perder velocidad |  |
| 21 | Raya de Tiza | C | dibujo | M2 · misión | Alcance de luz +5 % | tu recorrido queda marcado y no te pierdes |  |
| 22 | Salinero | C | sal | M2 · cofre | Gasto en roca −2,5 % | la sal blanda se deshace a tu alrededor |  |
| 23 | Zángano Perezoso | C | panal | M3 · cofre | Agua y miel +3,5 % | la miel deja de frenarte en línea recta | ★① |
| 24 | Trapero | C | reciclaje | M3 · misión | Chatarra al reciclar +4 % | los cofres de madera dejan ver su contenido antes de abrir |  |
| 25 | Vigía Búho | C | búho | M3 · cofre | Cofres visibles de lejos +6 % | los cofres lejanos asoman como silueta |  |
| 26 | Ancla Vieja | C | naufragio | M4 · cofre | Gasto en roca −2,5 % | hundirte en vertical rompe piedra sin gasto |  |
| 27 | Panza Deslizante | C | hielo | M4 · cofre | Impulso al salir +3 % | tras una bajada recta derrapas de lado sin gasto |  |
| 28 | Flotador de Corcho | C | corcho | M4 · cofre | Agua y miel +3,5 % | sueltas y subes como burbuja |  |
| 29 | Deshollinador | C | hollín | M5 · cofre | Calor −3 % | tu rastro enfría las paredes |  |
| 30 | Tuerca Suelta | C | taller | M6 · cofre | Gasto en roca −2,5 % | rebotar en metal impulsa |  |
| 31 | Cantero Lunar | C | regolito | M7 · cofre | Perforación +3 % | la roca rota vuela y rompe la siguiente |  |
| 32 | Cabo de Vela | C | cera | M8 · cofre | Alcance de luz +5 % | quieto, tu luz se ensancha |  |
| 33 | Topo de Terciopelo | R | topo cavador | M1 · cofre | Giro +4,5 % | te sumerges bajo una roca y saltas por el otro lado | ★① |
| 34 | Cazador de Ladrones | R | contra topos ladrones | M1 · guardián | Avance ante guardianes +4,5 % | un topo que cruza tu túnel tropieza y suelta lo robado | ★① |
| 35 | Escarabajo Rodador | R | escarabajo | M1 · cofre | Impulso al salir +5 % | al trazar un círculo ruedas recto y sin frenar 2 s | ★ |
| 36 | Salto de Rana | R | rana | M1 · cofre | Impulso al salir +5 % | doble toque: salto corto sobre un obstáculo |  |
| 37 | Despensa de Ardilla | R | nueces | M1 · misión | Energía máxima +4,5 % | entierras energía y la recoges en el regreso |  |
| 38 | Picamaderos | R | pájaro | M1 · guardián | Perforación +5 % | tamborilear en un punto abre una grieta recta |  |
| 39 | Costurera Fina | R | agujas y hilo | M2 · cofre | Velocidad +2,5 % | tu túnel se cose detrás: cierras el paso a quien te sigue | ★① |
| 40 | Cuadrilla Hormiga | R | hormigas | M2 · cofre | Ayuda de aliados +2,5 % | al cruzar tu propio túnel los aliados lo usan de autopista | ★ |
| 41 | Oído de Murciélago | R | eco | M2 · cofre | Olfato de secretos +9 % | soltar el dedo lanza un eco que dibuja huecos 2 s | ★ |
| 42 | Gota Helada | R | escarcha | M2 · cofre | Energía máxima +4,5 % | congelas estalactitas antes de que caigan y son escalones | ★ |
| 43 | Pintor de Cuevas | R | arte rupestre | M2 · misión | Avance de misiones +3,5 % | la ruta que dibujas brilla y repetirla no gasta energía |  |
| 44 | Vaquero de Lombrices | R | lazo | M2 · misión | Imán +7,5 % | un lazo dibujado trae todo lo de dentro |  |
| 45 | Arcoíris Subterráneo | R | colores | M2 · cofre | Suerte de cofre +3 % | alternar colores alarga la racha |  |
| 46 | Cerero | R | cera moldeada | M3 · cofre | Daño por golpes −6 % | dejas cera que tapa el camino a las abejas | ★① |
| 47 | Apicultor Valiente | R | humo | M3 · cofre | Regla del mundo +3 % | tu rastro echa humo y adormece abejas | ★ |
| 48 | Polinizador | R | flores | M3 · misión | Carga de habilidad +4,5 % | cada tres gemas distintas florece un brote que recarga habilidad | ★ |
| 49 | Agrimensor | R | planos | M3 · misión | Avance de misiones +3,5 % | las zonas de misión aparecen en el borde de pantalla |  |
| 50 | Tamborilero | R | vibración | M3 · cofre | Avance ante guardianes +4,5 % | frenar en seco sacude y afloja piedras cercanas |  |
| 51 | Ocho Brazos | R | pulpo | M4 · cofre | Imán +7,5 % | las gemas cercanas orbitan contigo y las sueltas donde quieras | ★ |
| 52 | Buscador de Perlas | R | ostras | M4 · misión | Olfato de secretos +9 % | los hallazgos cercanos hacen burbujas que puedes seguir |  |
| 53 | Buzo de Lata | R | burbujas | M4 · cofre | Agua y miel +5,5 % | llevas una burbuja de aire que protege de un erizo |  |
| 54 | Fuellero | R | fuelles | M5 · cofre | Calor −5 % | al rojo, frenar de golpe lanza un soplo que aparta lava | ★ |
| 55 | Fontanero de Géiseres | R | vapor | M5 · misión | Impulso al salir +5 % | los géiseres te disparan y apuntas en el aire | ★ |
| 56 | Salamandra Fría | R | salamandra | M5 · cofre | Calor −5 % | estar al rojo ya no cuesta más al excavar en cuevas |  |
| 57 | Centinela Jubilado | R | autómata | M6 · cofre | Daño por golpes −6 % | los centinelas te confunden con uno de ellos si vas en ángulo recto | ★ |
| 58 | Cerrajero | R | llaves | M6 · cofre | Cofres visibles de lejos +9 % | una llave sirve para dos puertas y los cofres muestran su rareza | ★ |
| 59 | Maquinista | R | vías | M6 · cofre | Velocidad +2,5 % | sobre raíles viejos vas el doble de rápido |  |
| 60 | Excavador de Cráteres | R | cráteres | M7 · cofre | Imán +7,5 % | al caer con impulso se forma una cuenca que junta las gemas | ★ |
| 61 | Selenita | R | sal lunar | M7 · cofre | Arranque sin gasto (s) +1,5 | tu primer salto de cada islote es más largo |  |
| 62 | Sonámbulo | R | sueño | M8 · cofre | Arranque sin gasto (s) +1,5 | con el dedo quieto flotas y ves 3 s hacia delante |  |
| 63 | Susurro | R | silencio | M8 · cofre | Daño por golpes −6 % | lento, nada te persigue |  |
| 64 | Draga | R | draga | ∞ · cofre | Chatarra al reciclar +6 % | arrastras hallazgos tras de ti en cadena |  |
| 65 | Raíz Vieja | E | lianas y raíces | M1 · cofre | Regla del mundo +4 % | anclas una liana y te balanceas en arco | ★① |
| 66 | Paleontólogo | E | huesos | M1 · misión | Olfato de secretos +12 % | al hallar un hueso, los demás del esqueleto se iluminan |  |
| 67 | Ariete de Topo | E | embestida | M1 · guardián | Avance ante guardianes +6 % | retroceder y soltar carga una embestida recta |  |
| 68 | Cantor de Cristal | E | resonancia | M2 · cofre | Regla del mundo +4 % | romper tres cristales iguales tiende una cadena que sigues con el dedo | ★① |
| 69 | Sala de Espejos | E | reflejos | M2 · cofre | Regla del mundo +4 % | dibujas y un reflejo tuyo excava en simétrico 3 s | ★ |
| 70 | Armadillo de Cuarzo | E | armadillo | M2 · guardián | Gasto en roca −5 % | hecho bola atraviesas piedra mientras traces curvas | ★ |
| 71 | Colibrí de Tierra | E | colibrí | M2 · cofre | Giro +6 % | giros en ángulo recto instantáneos |  |
| 72 | Geómetra Hexagonal | E | hexágonos | M3 · cofre | Ancho de boca +4 % | cerrar un hexágono con el trazo vacía su interior de golpe | ★ |
| 73 | Jalea Real | E | miel dorada | M3 · cofre | Duración de habilidad +3,5 % | nadar por miel llena energía y deja un tobogán | ★ |
| 74 | Manta Arenaria | E | raya de arena | M3 · cofre | Velocidad +3,5 % | en tierra blanda planeas con doble de ancho |  |
| 75 | Hiladora | E | telaraña | M3 · guardián | Imán +10 % | tus hilos entre paredes sirven de red que atrapa gemas que caen |  |
| 76 | Marinero de Fondo | E | agua que cae | M4 · cofre | Agua y miel +7,5 % | arrastras el agua contigo y la diriges a la lava o a enemigos | ★ |
| 77 | Chispa Abisal | E | anguila | M4 · guardián | Carga de habilidad +6 % | un trazo en zigzag electriza y despeja enemigos a lo largo del túnel | ★ |
| 78 | Ermitaño Real | E | cangrejo | M4 · misión | Choque perdonado +1 | adoptas una concha: absorbe un golpe y luego la puedes lanzar |  |
| 79 | Molino de Fondo | E | corriente | M4 · cofre | Barra de mutación +4 % | girar dentro del agua crea un remolino que ordena gemas |  |
| 80 | Herrero de Brasa | E | fragua | M5 · cofre | Calor −6,5 % | fundes el túnel: lo que dejas atrás no se regenera ni se cierra | ★ |
| 81 | Filo de Obsidiana | E | vidrio volcánico | M5 · cofre | Perforación +6,5 % | en línea recta larga cortas cualquier material y no puedes girar | ★ |
| 82 | Surfista de Magma | E | lava | M5 · guardián | Calor −6,5 % | sobre lava surfeas 3 s y la piedra que toques se funde |  |
| 83 | Soplador de Vidrio | E | vidrio | M5 · cofre | Duración de habilidad +3,5 % | enfrías lava en puentes de vidrio que rompes después |  |
| 84 | Relojero | E | engranajes | M6 · cofre | Regla del mundo +4 % | tocar un engranaje invierte su giro y abre tu propia ruta | ★ |
| 85 | Péndulo | E | vaivén | M6 · misión | Impulso al salir +6,5 % | balanceas en arco y cada vaivén suma velocidad | ★ |
| 86 | Aprendiz de Gólem | E | piedra viva | M6 · cofre | Gasto en roca −5 % | la piedra comida forma una coraza que luego sueltas como puente |  |
| 87 | Astronauta de Trapo | E | luna | M7 · cofre | Velocidad +3,5 % | sin gravedad rebotas entre islotes y apuntas cada salto | ★ |
| 88 | Órbita Lenta | E | órbitas | M7 · misión | Imán +10 % | trazar un círculo crea un pozo que atrae gemas y rocas | ★ |
| 89 | Nebulosa de Bolsillo | E | gas lunar | M7 · cofre | Duración de habilidad +3,5 % | una niebla te envuelve y atraviesas meteoritos |  |
| 90 | Farol de Luciérnagas | E | luz viva | M8 · cofre | Alcance de luz +10 % | sueltas luces que fijan el suelo para que no se reconstruya | ★ |
| 91 | Media Luna Negra | E | eclipse | M8 · misión | Alcance de luz +10 % | apagas la luz a voluntad: a oscuras nada se mueve 2 s |  |
| 92 | Archivero de Panales | E | memoria | ∞ · misión | Rechazo de mutación +1 | guardas una mutación para activarla cuando quieras |  |
| 93 | Ventrílocuo | E | imitación | ∞ · cofre | Carga de habilidad +6 % | copias la regla del mundo anterior durante 4 s |  |
| 94 | Trompo | E | peonza | ∞ · cofre | Giro +6 % | giras como peonza: avance lento que pule todo alrededor |  |
| 95 | Globero | E | globos | ∞ · guardián | Regla del mundo +4 % | atas un globo a una roca y la levantas |  |
| 96 | Madre Ceiba | L | árbol gigante | M1 · guardián | Energía máxima +9,5 % | tus túneles laterales beben savia y la traen al principal |  |
| 97 | Guardián Facetado | L | gema viva | M2 · guardián | Imán +15,5 % | encierra una veta con tu trazo y sus gemas se funden en una sola que comes de un bocado (vale lo mismo) |  |
| 98 | Corona de Obreras | L | reina de abejas | M3 · cofre | Ayuda de aliados +5 % | tus aliados siguen en fila tu trazo y ensanchan el túnel | ★① |
| 99 | Goloso del Bosque | L | oso meloso | M3 · misión | Ancho de boca +6 % | cada 8 s tu siguiente mordisco es el triple de ancho | ★ |
| 100 | Farero | L | faro hundido | M4 · guardián | Alcance de luz +15 % | plantas un faro; desde donde estés vuelves a él por un atajo | ★ |
| 101 | Yunque Dormido | L | yunque | M5 · guardián | Avance ante guardianes +9 % | tres golpes en el mismo punto parten roca madre y corazas de guardián | ★ |
| 102 | Titiritero | L | hilos | M6 · guardián | Ayuda de aliados +5 % | dibujas con un segundo dedo la ruta de un aliado | ★ |
| 103 | Coloso Desarmado | L | gigante | M6 · guardián | Gasto en roca −8 % | cada roca comida te engorda; al soltar ruedas como bloque |  |
| 104 | Jinete de Cometas | L | cometas | M7 · guardián | Impulso al salir +10 % | la velocidad acumulada en el vacío se gasta como taladro | ★ |
| 105 | Liebre de la Luna | L | liebre | M7 · misión | Choque perdonado +1 | al quedarte sin energía das un último salto dirigido |  |
| 106 | Paso de Sombra | L | sigilo | M8 · cofre | Ancho de boca +6 % | atraviesas un muro entero una vez por cada racha larga | ★ |
| 107 | Atrapapesadillas | L | sueños | M8 · guardián | Energía máxima +9,5 % | las sombras atrapadas en un lazo se vuelven luz y energía | ★ |
| 108 | Rey Topo Arrepentido | L | corte del topo | M8 · guardián | Cofres visibles de lejos +18 % | los topos cavan atajos para ti en vez de robarte |  |
| 109 | Señor de la Caída | L | gravedad | ∞ · cofre | Regla del mundo +6 % | giras la gravedad del mapa con un toque largo | ★ |
| 110 | Calamar Cartógrafo | L | mapas | ∞ · misión | Avance de misiones +7,5 % | antes de entrar dibujas un tramo y aparece excavado |  |
| 111 | Jardinero del Vacío | L | jardín | ∞ · cofre | Barra de mutación +6 % | plantas una semilla que excava una raíz sola hasta un hallazgo cercano | ★ |
| 112 | Gran Cartera | L | correos | ∞ · misión | Garantía de cofre más corta +6 % | envías un hallazgo a casa a mitad de viaje y no se arriesga |  |
| 113 | Feriante de Madriguera | L | feria | ∞ · misión | Precio de ficha −6 % | de cada bifurcación puedes ver las dos recompensas |  |
| 114 | Herrera de Estrellas | L | meteoritos | ∞ · guardián | Coste de fabricar −4,5 % | los meteoritos se vuelven herramientas de un solo uso |  |
| 115 | Corazón de Cristal | M | planeta 2 | M2 · guardián | Duración de habilidad +7 % | toda la pantalla resuena a tu ritmo: cadenas de color encadenadas entre sí | ★ |
| 116 | Corazón de Marea | M | planeta 4 | M4 · guardián | Agua y miel +15 % | inundas a voluntad cualquier mundo y nadas por él | ★ |
| 117 | Corazón de Fragua | M | planeta 5 | M5 · guardián | Calor −13 % | dejas un sol pequeño detrás que abre caverna | ★ |
| 118 | Despertador de Corazones | M | latido | M8 · misión | Duración de habilidad +7 % | tu habilidad late: cada uso abre paso al siguiente en cadena |  |
| 119 | La Primera Tragatierra | M | leyenda de Mordi | ∞ · guardián | Perforación +13,5 % | tu boca crece mientras no te detengas; al chocar vuelve a lo normal | ★ |
| 120 | Tejedora de Mundos | M | hilos entre planetas | ∞ · cofre | Rechazo de mutación +1 | abres dos portales con dos toques y sales por el otro con la inercia | ★ |
| 121 | Ayer y Mañana | M | tiempo doblado | ∞ · cofre | Carga de habilidad +12 % | tu recorrido de hace 5 s excava de nuevo a tu lado, ensanchando |  |
| 122 | Gemelos de Barro | M | división | ∞ · guardián | Ayuda de aliados +6,5 % | te partes en dos bocas en espejo y vuelves a unirte al cruzarte |  |
| 123 | Lombriz del Fin del Mundo | M | serpiente colosal | ∞ · cofre | Velocidad +7 % | te crece una cola que excava; cerrar un lazo derrumba lo de dentro hacia ti |  |
| 124 | Cenit y Nadir | M | los dos polos | ∞ · cofre | Giro +12 % | al tocar el borde apareces por el contrario |  |
| 125 | El Gran Bostezo | M | vacío | ∞ · guardián | Garantía de cofre más corta +8 % | borras una franja entera de tierra una vez por viaje |  |
| 126 | Semilla del Planeta | M | origen | ∞ · misión | Rechazo de mutación +1 | eliges la regla del planeta durante 6 s |  |

## 4. Los 60 elegidos, con sus piezas

Reutilizan las 40 piezas de `06-mecanicas-comerciales.md`: los 6 conjuntos de allí (Topo, Cristal→Cantor, Raíz, Brasa→Herrero, Marea→Marinero, Sombra) y las 16 sueltas, agrupadas en Hojalatero, Granjero, Costurera y Despensa. El número entre paréntesis es el de la tabla anterior.

| R | Conjunto | Dientes | Coraza | Linterna | Amuleto |
|---|---|---|---|---|---|
| C | Hojalatero del Huerto (1) | Sierra | Muelle | Brújula ósea | Imán tozudo |
| C | Granjero Testarudo (2) | Tenaza | Erizo | Farol gemelo | Moneda torcida |
| C | Despensa de Barro (3) | Cuchara | Caparazón | Luciérnaga | Dado de barro |
| C | Madriguero Novato (4) | Dientes de leche | Babero grueso | Farolillo de cuna | Botón de abrigo |
| C | Coleccionista de Cantos (5) | Muela de río | Chaleco de guijas | Vidrio pulido | Canto de la suerte |
| C | Lombriz de Domingo (6) | Encía blanda | Anillos | Punta lucífera | Nudo de lombriz |
| C | Recolector de Setas (7) | Diente de cardo | Sombrero ancho | Seta farol | Espora seca |
| C | Casa a Cuestas (8) | Rádula | Concha | Antena | Baba seca |
| C | Pelusa de Diente de León (9) | Pinza de vilano | Plumón | Pelusa lumínica | Semilla volante |
| C | Erizo de Castaño (10) | Púa mordedora | Erizo de castaño | Brasa de castaña | Cáscara doble |
| C | Estalagmita (17) | Pico goteante | Costra caliza | Carburo | Piedra con agujero |
| C | Turno de Noche (18) | Piqueta mellada | Peto de lona | Lámpara de casco | Silbato |
| C | Geólogo Despistado (19) | Cincel | Chaleco de bolsillos | Lupa de campo | Muestra número uno |
| C | Zángano Perezoso (23) | Trompa de cera | Chaleco de polen | Vela de panal | Gota quieta |
| R | Topo de Terciopelo (33) | Palas | Terciopelo | Hocico | Montículo |
| R | Cazador de Ladrones (34) | Cepo romo | Zurrón cosido | Ojo de cerradura | Cascabel |
| R | Escarabajo Rodador (35) | Cuerno corto | Élitro | Ojo facetado | Bolita de abono |
| R | Costurera Fina (39) | Aguja | Gelatina | Lupa | Nudo |
| R | Cuadrilla Hormiga (40) | Tijereta | Coraza de obrera | Antena faro | Grano de azúcar |
| R | Oído de Murciélago (41) | Colmillo fino | Ala plegada | Oreja grande | Campanilla |
| R | Gota Helada (42) | Sacabocados | Escarcha | Luz azul | Copo entero |
| R | Cerero (46) | Molde | Delantal tibio | Pabilo | Sello de cera |
| R | Apicultor Valiente (47) | Rascador | Velo | Ahumador | Tarro vacío |
| R | Polinizador (48) | Probóscide | Chaleco de pétalos | Flor farol | Saquito de polen |
| R | Ocho Brazos (51) | Pico córneo | Manto | Ojo abisal | Ventosa |
| R | Fuellero (54) | Tenazas rojas | Mandil | Ascua en tarro | Fuelle chico |
| R | Fontanero de Géiseres (55) | Llave inglesa | Peto térmico | Manómetro | Válvula |
| R | Centinela Jubilado (57) | Mordaza | Chapa | Ojo de cobre | Placa numerada |
| R | Cerrajero (58) | Ganzúa | Llavero | Cerilla larga | Llave maestra pequeña |
| R | Excavador de Cráteres (60) | Pala curva | Polvo gris | Reflector | Piedra lunar |
| E | Raíz Vieja (65) | Zarzas | Corteza | Brote | Semilla |
| E | Cantor de Cristal (68) | Prisma | Geoda | Espectro | Diapasón |
| E | Sala de Espejos (69) | Canino plateado | Azogue | Linterna de tres caras | Esquirla gemela |
| E | Armadillo de Cuarzo (70) | Hocico pala | Placas de cuarzo | Ojos de mica | Cola anillo |
| E | Geómetra Hexagonal (72) | Diente de compás | Teselas | Regla de luz | Seis lados |
| E | Jalea Real (73) | Cuchara de miel | Capa ámbar | Gota solar | Celda sellada |
| E | Marinero de Fondo (76) | Coral | Burbuja | Medusa | Caracola |
| E | Chispa Abisal (77) | Diente chispa | Piel resbalosa | Cebo luminoso | Escama viva |
| E | Herrero de Brasa (80) | Ascuas | Hollín | Candil | Pedernal |
| E | Filo de Obsidiana (81) | Hoja negra | Lascas | Reflejo rojo | Punta de flecha |
| E | Relojero (84) | Alicate | Esfera | Monóculo | Cuerda de reloj |
| E | Péndulo (85) | Lenteja | Varilla | Luz de vaivén | Contrapeso |
| E | Astronauta de Trapo (87) | Visera | Escafandra remendada | Foco | Bandera |
| E | Órbita Lenta (88) | Anillo dental | Cinturón | Planetario | Luna de bolsillo |
| E | Farol de Luciérnagas (90) | Boquita | Frasco | Enjambre quieto | Mecha |
| L | Corona de Obreras (98) | Mandíbula real | Manto de jalea | Ámbar encendido | Corona enana |
| L | Goloso del Bosque (99) | Muelas mieleras | Piel espesa | Hocico húmedo | Tarro rey |
| L | Farero (100) | Picaporte | Impermeable | Lente de faro | Llave salada |
| L | Yunque Dormido (101) | Martillo boca | Yunque dorsal | Chispa fija | Clavo primero |
| L | Titiritero (102) | Tijeras | Chaqué | Candileja | Cruceta |
| L | Jinete de Cometas (104) | Morro helado | Cola de hielo | Destello | Pizca de cometa |
| L | Paso de Sombra (106) | Colmillo hueco | Capa | Eco | Reloj roto |
| L | Atrapapesadillas (107) | Aguijón suave | Red tejida | Luna menguante | Pluma larga |
| L | Señor de la Caída (109) | Plomada | Lastre | Nivel de burbuja | Imán de abajo |
| L | Jardinero del Vacío (111) | Podadera | Guantes | Regadera de luz | Semilla negra |
| M | Corazón de Cristal (115) | Colmillo facetado | Peto del corazón | Latido azul | Esquirla primera |
| M | Corazón de Marea (116) | Diente de abismo | Manto de pleamar | Perla encendida | Caracola madre |
| M | Corazón de Fragua (117) | Mandíbula blanca | Coraza solar | Sol de mano | Rescoldo eterno |
| M | La Primera Tragatierra (119) | Colmillo antiguo | Cuero milenario | Ojo de ámbar | Diente colgante |
| M | Tejedora de Mundos (120) | Huso | Manto de rutas | Carrete de luz | Nudo doble |

## 5. Primera entrega: 12 conjuntos (mundos 1-3)

| Conjunto | R · sale | Permanente | 2 puestas | 4 puestas |
|---|---|---|---|---|
| Topo de Terciopelo | R · M1 cofre | Giro +4,5 % | giro cerrado | te sumerges bajo una roca y saltas al otro lado |
| Raíz Vieja | E · M1 cofre | Regla del mundo +4 % | lianas que se agarran | anclas y te balanceas en arco |
| Hojalatero del Huerto | C · M1 cofre | Racha +5 % | la racha perdona una pausa breve | la racha aguanta un giro brusco |
| Granjero Testarudo | C · M1 cofre | Perforación +3 % | empujas rocas pequeñas | arrastras cualquier roca y la sueltas donde quieras |
| Despensa de Barro | C · M1 cofre | Energía máxima +3 % | bolsas en dos mordiscos | una bolsa entera de un mordisco |
| Madriguero Novato (viajes 3-14) | C · M1 misión | Arranque sin gasto (s) +1 | 2 s iniciales sin gasto | 5 s iniciales sin gasto |
| Cazador de Ladrones | R · M1 guardián | Avance ante guardianes +4,5 % | los topos van más lentos | tropiezan al cruzar tu túnel y sueltan lo robado |
| Cantor de Cristal | E · M2 cofre | Regla del mundo +4 % | vetas marcadas | tres cristales iguales tienden una cadena que sigues |
| Costurera Fina | R · M2 cofre | Velocidad +2,5 % | túnel que se cierra despacio | coses el paso a quien te sigue |
| Zángano Perezoso | C · M3 cofre | Agua y miel +3,5 % | la miel frena la mitad | en línea recta no frena |
| Cerero | R · M3 cofre | Daño por golpes −6 % | la cera tarda más en cerrarse | dejas cera que tapa el paso a las abejas |
| Corona de Obreras (4.ª pieza: guardián) | L · M3 cofre | Ayuda de aliados +5 % | los aliados siguen tu trazo | van en fila y ensanchan el túnel |

### Las 48 piezas

| Conjunto | Pieza (hueco) | Hace | A cambio |
|---|---|---|---|
| Topo | Palas (dientes) | ancho doble al girar | lento en recto |
| Topo | Terciopelo (coraza) | cruzar tu túnel impulsa | frenas más en tierra dura |
| Topo | Hocico (linterna) | siente huecos cercanos | ve menos lejos |
| Topo | Montículo (amuleto) | soltar y tocar da un salto | gasta energía |
| Raíz | Zarzas (dientes) | la estela atrapa enemigos | mordisco estrecho |
| Raíz | Corteza (coraza) | quieto junto a una raíz, te cubres | más lento |
| Raíz | Brote (linterna) | señala la raíz más larga | no muestra gemas lejanas |
| Raíz | Semilla (amuleto) | plantas un punto de regreso | uno por viaje |
| Hojalatero | Sierra (dientes) | corta raíces y telarañas de lado | muerde menos de frente |
| Hojalatero | Muelle (coraza) | rebotas en los bordes | el rebote no se controla |
| Hojalatero | Brújula ósea (linterna) | apunta al esqueleto | luz pequeña |
| Hojalatero | Imán tozudo (amuleto) | atrae metales | también atrae rocas |
| Granjero | Tenaza (dientes) | arrastras una roca | mientras, no muerdes |
| Granjero | Erizo (coraza) | girar empuja enemigos | girar gasta más |
| Granjero | Farol gemelo (linterna) | ilumina delante y detrás | menos a los lados |
| Granjero | Moneda torcida (amuleto) | la boca segura cambia gemas por secretos | menos gemas en esa boca |
| Despensa | Cuchara (dientes) | abre bolsas enteras | no rompe piedra |
| Despensa | Caparazón (coraza) | hecho bola, ruedas cuesta abajo | no subes mientras ruedas |
| Despensa | Luciérnaga (linterna) | toca un punto y vuela a explorarlo | tu luz baja mientras |
| Despensa | Dado de barro (amuleto) | una mutación extra | una opción menos |
| Madriguero | Dientes de leche | muerde tierra blanda más rápido | nada de piedra |
| Madriguero | Babero grueso | primer golpe del viaje sin daño | giro algo lento |
| Madriguero | Farolillo de cuna | marca la salida y la bifurcación | luz corta |
| Madriguero | Botón de abrigo | la energía baja a 0 con 2 s de aviso | barra algo menor |
| Cazador | Cepo romo (dientes) | morder a un topo recupera lo robado | boca estrecha |
| Cazador | Zurrón cosido (coraza) | los topos no pueden robarte del todo | pesas más |
| Cazador | Ojo de cerradura (linterna) | ve la madriguera del topo | cono estrecho |
| Cazador | Cascabel (amuleto) | atrae al topo cuando tú quieras | también atrae abejas |
| Cantor | Prisma (dientes) | el mordisco rebota en roca | el rebote desvía el rumbo |
| Cantor | Geoda (coraza) | cada golpe deja una gema de energía | el golpe aturde un instante |
| Cantor | Espectro (linterna) | un color se ve desde lejos | los otros se ven menos |
| Cantor | Diapasón (amuleto) | tres iguales seguidos quiebran el cuarto | cambiar de color corta |
| Costurera | Aguja (dientes) | túnel fino y rápido | recoge poco |
| Costurera | Gelatina (coraza) | caídas sin daño | rebotas |
| Costurera | Lupa (linterna) | detenerte muestra vetas ocultas | en marcha no ve extra |
| Costurera | Nudo (amuleto) | la racha sobrevive un choque | racha más corta |
| Zángano | Trompa de cera | sorbe miel al pasar | muerde menos roca |
| Zángano | Chaleco de polen | las abejas tardan en verte | dejas rastro visible |
| Zángano | Vela de panal | muestra cámaras cerradas | no muestra gemas |
| Zángano | Gota quieta | quieto en miel, recuperas energía una vez por cámara | quedas expuesto |
| Cerero | Molde | muerdes en forma de hexágono | esquinas sin recoger |
| Cerero | Delantal tibio | la cera no te encierra | más lento en miel |
| Cerero | Pabilo | la luz ablanda la cera | luz pequeña |
| Cerero | Sello de cera | cierras un túnel una vez | no puedes volver por él |
| Corona | Mandíbula real | cada quinto mordisco es ancho | los otros, algo menores |
| Corona | Manto de jalea | tus aliados no huyen de abejas | tú las atraes |
| Corona | Ámbar encendido | ve lo que ven tus aliados | tu halo se reduce |
| Corona | Corona enana | tu habilidad también anima a los aliados | carga más lenta |

## 6. Economía

### Cofres y probabilidades (a la vista en el juego)

| Cofre | Piezas | Chatarra | Común | Raro | Épico | Legendario | Mítico |
|---|---|---|---|---|---|---|---|
| Madera | 1 | 0 | 70 % | 25 % | 4,5 % | 0,5 % | 0 % |
| Hierro | 1 | 4 | 45 % | 38 % | 14 % | 2,7 % | 0,3 % |
| Cristal | 2 | 10 | 15 % | 40 % | 33 % | 10 % | 2 % |
| Corazón | 3 | 30 | 0 % | 25 % | 40 % | 27 % | 8 % |

- **Frecuencia:** ruta principal, 55 % de los viajes (madera 75 / hierro 22 / cristal 3); custodiado o ruta arriesgada, 35 % (30 / 55 / 15), si el jugador se atreve; corazón al vencer cada guardián y cada 25 viajes.
- **Garantía con contador visible** (en piezas): raro o mejor cada 6, épico cada 18, legendario cada 60, mítico cada 200. Si no hay pieza posible de esa rareza en ese cofre y mundo, sale la inferior y **el contador no se reinicia**.
- **Preferencia por lo que falta (se muestra en el cofre):** con menos de la mitad de una rareza, **1 de cada 2** piezas de esa rareza sale seguro de las que faltan; con la mitad o más, **1 de cada 4**. El resto se sortea entre todas (y aún puede salir nueva). Mitad de las veces se mira primero el mundo más nuevo.
- **Rareza completa:** si ya no falta nada de la rareza sorteada, un 30 % de las veces sube a la siguiente con huecos. Con la rareza cerrada en el álbum, sus repetidas dan **x3** chatarra.
- **Contra la sequía (contador visible):** tras 20 viajes sin pieza nueva (30 si lo más bajo que falta es épico, 60 legendario, 100 mítico), el siguiente cofre trae una que falta.

### Repetidas: fundir o chatarra

Al salir del viaje, cada repetida pide un toque: **fundir** (la pieza que ya se tiene avanza de nivel) o **chatarra**. Se puede fijar la opción por defecto y «aplicar a todas». Una pieza ya templada se hace chatarra sola. La chatarra siempre tiene destino (fabricar, subir, fichas y, al final, Constelación), así que ninguna repetida queda sin uso.

| Rareza | Reciclar | Fabricar (4.ª pieza −25 %) | Nivel 2: 1 copia **o** | Nivel 3: 1 copia **o** | Templar: 2 copias **o** |
|---|---|---|---|---|---|
| Común | 5 | 40 | 20 | 40 | 80 |
| Raro | 12 | 100 | 48 | 96 | 192 |
| Épico | 35 | 280 | 140 | 280 | 560 |
| Legendario | 100 | 900 | 400 | 800 | 1600 |
| Mítico | 300 | 3200 | 1200 | 2400 | 4800 (marco prismático) |

- Fundir rinde **cuatro veces** más que reciclar para subir esa pieza; la chatarra es libre (cualquier pieza, fabricar o ruleta).
- **Subir** amplía el efecto de la pieza (nunca ingresos ni la mejora permanente). **Templar** (cuarto paso) sube la rareza del marco y alarga el efecto activo; no cuenta como otra rareza para el álbum.
- **Fabricar** solo pide que el mundo esté abierto (guardián: vencido; misión: 60 viajes después). Así nada depende solo de la suerte.
- Con la rareza completa en el álbum, sus repetidas dan x3 chatarra.
- Proteger: equipado, marcado y primera copia. «Reciclar repetidas» de un toque.

### Fichas de ruleta con chatarra

- Precio 150, **×1,4 por compra**; baja un escalón cada 4 viajes.
- Ruleta del Topo: gemas 40 %, mineral 35 %, mutación 17 %, especial 8 % (seguro al 10.º giro). **Cambio sobre v1.4:** el especial da **una pieza que falta** (probabilidades de cofre de cristal entre las disponibles) y, uno de cada tres, un aspecto o estela (8 en total); agotado todo, gemas.

### Ritmo de la primera entrega

- Las cuatro piezas del Madriguero Novato son las misiones de los viajes 3, 6, 10 y 14: **primer conjunto completo antes de los 20 min**.
- La cuarta pieza de Corona de Obreras la da solo el guardián del mundo 3 (viaje ≈140, ≈4,3 h): **los 12 se cierran con ese jefe**.
- Tiempo del modelo: 1,4 min por viaje en el Huerto y 2 min después.

### Resultados de la simulación

`node tragatierra/tools/simular-conjuntos.mjs` (semilla 7, 1000 jugadores, 200 por perfil; lee las tablas de este documento). La historia son unos 500 viajes (15-20 h).


#### Catálogo de 60 (juego completo)

| Rareza | Conjuntos | Viajes (mediana) | P10 | P90 |
|---|---|---|---|---|
| común | 14 | 135 | 110 | 156 |
| raro | 16 | 337 | 330 | 349 |
| épico | 15 | 419 | 402 | 470 |
| legendario | 10 | 700 | 618 | 800 |
| mítico | 5 | 923 | 800 | 1059 |
| **todo** | 60 | 923 | 800 | 1059 |

| Medida | Mediana | P10 | P90 |
|---|---|---|---|
| Viaje del primer conjunto completo | 14 | 14 | 14 |
| Minuto de juego del primer conjunto | 20 | 20 | 20 |
| Conjuntos completos al viaje 35 | 5 | 3 | 6 |
| Conjuntos completos al viaje 150 | 26 | 23 | 29 |
| Conjuntos completos al viaje 500 | 50 | 49 | 52 |
| Máximo de viajes seguidos sin pieza nueva (historia, ≤500) | 25 | 21 | 46 |
| Máximo de viajes seguidos sin pieza nueva (toda la colección) | 69 | 46 | 99 |
| Piezas sacadas de cofres | 853 | 748 | 957 |
| Piezas fabricadas | 38 | 33 | 42 |
| Fichas compradas con chatarra | 17 | 13 | 20 |
| Subidas de nivel (fundiendo o con chatarra) | 345 | 309 | 379 |

Repetidas en la primera mitad de la colección: 40.1 %.
Repetidas en toda la colección: 79.9 %; fundidas 43 % de ellas, el resto chatarra. Sin uso: 0.
Reparto real de rarezas: común 41.2 %, raro 28.3 %, épico 18.4 %, legendario 8.5 %, mítico 3.6 %. Cofres por viaje: 0.78.

#### Primera entrega: 12 conjuntos, mundos 1-3

| Rareza | Conjuntos | Viajes (mediana) | P10 | P90 |
|---|---|---|---|---|
| común | 5 | 88 | 82 | 96 |
| raro | 4 | 98 | 90 | 103 |
| épico | 2 | 50 | 44 | 67 |
| legendario | 1 | 140 | 140 | 140 |
| **todo** | 12 | 140 | 140 | 140 |

| Medida | Mediana | P10 | P90 |
|---|---|---|---|
| Viaje del primer conjunto completo | 14 | 9 | 14 |
| Minuto de juego del primer conjunto | 20 | 13 | 20 |
| Conjuntos completos al viaje 35 | 6 | 5 | 6 |
| Conjuntos completos al viaje 80 | 9 | 9 | 9 |
| Conjuntos completos al viaje 150 | 12 | 12 | 12 |
| Máximo de viajes seguidos sin pieza nueva (historia, ≤500) | 39 | 28 | 46 |
| Máximo de viajes seguidos sin pieza nueva (toda la colección) | 39 | 28 | 46 |
| Piezas sacadas de cofres | 145 | 130 | 162 |
| Piezas fabricadas | 9 | 6 | 11 |
| Fichas compradas con chatarra | 3 | 2 | 4 |
| Subidas de nivel (fundiendo o con chatarra) | 91 | 79 | 104 |

Repetidas en la primera mitad de la colección: 38.3 %.
Repetidas en toda la colección: 76.5 %; fundidas 46 % de ellas, el resto chatarra. Sin uso: 0.
Reparto real de rarezas: común 37.5 %, raro 27.5 %, épico 28.4 %, legendario 6.7 %, mítico 0.0 %. Cofres por viaje: 0.80.

#### Los 126 de la lluvia de ideas (reserva)

| Rareza | Conjuntos | Viajes (mediana) | P10 | P90 |
|---|---|---|---|---|
| común | 32 | 408 | 401 | 417 |
| raro | 32 | 513 | 503 | 551 |
| épico | 31 | 775 | 684 | 873 |
| legendario | 19 | 1106 | 975 | 1269 |
| mítico | 12 | 1450 | 1275 | 1650 |
| **todo** | 126 | 1450 | 1275 | 1650 |

| Medida | Mediana | P10 | P90 |
|---|---|---|---|
| Viaje del primer conjunto completo | 14 | 14 | 14 |
| Minuto de juego del primer conjunto | 20 | 20 | 20 |
| Conjuntos completos al viaje 150 | 30 | 26 | 34 |
| Conjuntos completos al viaje 500 | 82 | 77 | 89 |
| Conjuntos completos al viaje 1500 | 126 | 123 | 126 |
| Máximo de viajes seguidos sin pieza nueva (historia, ≤500) | 12 | 9 | 18 |
| Máximo de viajes seguidos sin pieza nueva (toda la colección) | 72 | 49 | 99 |
| Piezas sacadas de cofres | 1435 | 1324 | 1537 |
| Piezas fabricadas | 68 | 62 | 75 |
| Fichas compradas con chatarra | 37 | 31 | 43 |
| Subidas de nivel (fundiendo o con chatarra) | 622 | 566 | 704 |

Repetidas en la primera mitad de la colección: 31.2 %.
Repetidas en toda la colección: 76.9 %; fundidas 41 % de ellas, el resto chatarra. Sin uso: 0.
Reparto real de rarezas: común 40.6 %, raro 29.0 %, épico 17.7 %, legendario 7.9 %, mítico 4.8 %. Cofres por viaje: 0.78.

#### Cuatro maneras de gastar (60 conjuntos, medianas)

| Perfil | Colección: viajes | horas | P90 | Conjuntos al 500 | Niveles al 500 | Giros al 500 | Bolsas de gemas o mineral | Cosméticos | Todo al máximo: viajes |
|---|---|---|---|---|---|---|---|---|---|
| Mezcla (referencia) | 925 | 30 | 1050 | 50 | 188 | 5 | 4 | 0 | 6125 |
| Funde todo | 1035 | 34 | 1200 | 49 | 253 | 1 | 1 | 0 | 5119 |
| Todo a chatarra | 869 | 29 | 975 | 50 | 113 | 22 | 16 | 1 | 9700 |
| Fabricar primero | 732 | 24 | 850 | 53 | 0 | 0 | 0 | 0 | 6775 |
| Todo a la ruleta | 893 | 29 | 1025 | 49 | 0 | 56 | 39 | 2 | no sube con chatarra |

Perfiles superados en todo por otro: ninguno.
Colección: el perfil más lento tarda ×1.41 que el más rápido.

#### Mejora permanente con todo completo

| Tipo | Conjuntos | Con los 60 | Con todos | Tope | Dentro |
|---|---|---|---|---|---|
| Perforación | 7 | 26 | 37 | 40 | sí |
| Imán | 6 | 25 | 58 | 60 | sí |
| Velocidad | 5 | 6 | 19 | 20 | sí |
| Energía máxima | 6 | 17 | 34 | 35 | sí |
| Racha | 2 | 5 | 10 | 50 | sí |
| Ancho de boca | 5 | 18 | 20 | 20 | sí |
| Giro | 4 | 4.5 | 28.5 | 30 | sí |
| Ayuda de aliados | 4 | 12.5 | 19 | 20 | sí |
| Suerte de cofre | 3 | 2 | 7 | 20 | sí |
| Chatarra al reciclar | 2 | 0 | 10 | 40 | sí |
| Gasto en roca | 7 | 7.5 | 28 | 30 | sí |
| Daño por golpes | 5 | 20 | 26 | 40 | sí |
| Carga de habilidad | 4 | 10.5 | 28.5 | 30 | sí |
| Duración de habilidad | 5 | 10.5 | 24.5 | 25 | sí |
| Alcance de luz | 6 | 30 | 50 | 50 | sí |
| Olfato de secretos | 4 | 9 | 36 | 60 | sí |
| Barra de mutación | 3 | 8 | 12 | 20 | sí |
| Calor | 6 | 24.5 | 39 | 40 | sí |
| Agua y miel | 6 | 26 | 38.5 | 40 | sí |
| Impulso al salir | 7 | 29.5 | 37.5 | 40 | sí |
| Regla del mundo | 7 | 25 | 29 | 30 | sí |
| Avance ante guardianes | 4 | 13.5 | 24 | 30 | sí |
| Arranque sin gasto (s) | 3 | 1 | 4 | 10 | sí |
| Cofres visibles de lejos | 3 | 9 | 33 | 60 | sí |
| Avance de misiones | 3 | 0 | 14.5 | 25 | sí |
| Choque perdonado | 2 | 0 | 2 | 2 | sí |
| Rechazo de mutación | 3 | 1 | 3 | 3 | sí |
| Garantía de cofre más corta | 2 | 0 | 14 | 20 | sí |
| Precio de ficha | 1 | 0 | 6 | 20 | sí |
| Coste de fabricar | 1 | 0 | 4.5 | 15 | sí |

Tipos usados: 30. Ninguno sube el valor por celda ni añade explosiones.


**Lectura:**
- **Repetidas en la primera mitad:** ≈40 % (meta: menos del 60 %). En toda la colección siguen siendo ≈80 %: la segunda mitad vive de fundir y de la chatarra.
- **Tiempo de colección:** no cambia (923 viajes antes y ahora, ≈30 h; con los 126, 1389 → 1450): lo marcan los míticos y la protección contra sequía, no las repetidas.
- **Cuatro maneras:** fabricar primero completa antes (≈24 h) sin subir nada; fundir sube más niveles y tarda más (≈34 h); la ruleta da más premios y ningún nivel; todo a chatarra queda en medio. Ninguna gana en todo.
- **Flojo:** llevar todas las piezas al máximo pide más de 5000 viajes (≈170 h); es contenido de fondo, no una meta. En la primera entrega se puede pasar ≈40 viajes sin pieza nueva esperando al guardián.
- Son hipótesis (frecuencia de cofres, ritmo de mundos, cómo decide cada perfil): hay que volver a medir con el motor real (v1.7, punto 3). Las misiones se simulan garantizadas en una ventana.

## 7. 40 ideas más (I impacto, E esfuerzo: A/M/B)

| # | Idea | I/E | Decisión |
|---|---|---|---|
|1|Álbum con silueta, pista y «dónde sale» por pieza|A/B|Sí, 1.ª|
|2|Fijar un conjunto: el álbum y los cofres muestran lo que falta|A/B|Sí, 1.ª|
|3|Reciclar todas las repetidas de un toque|A/B|Sí, 1.ª|
|4|Candado manual por pieza|M/B|Sí, 1.ª|
|5|Tres equipos guardados y cambio antes de viajar|A/B|Sí, 1.ª|
|6|Mezcla 2+2 con vista previa de los dos verbos|A/B|Sí, 1.ª|
|7|Aviso «te falta 1» en la tienda de fabricar, sin punto rojo insistente|M/B|Sí|
|8|La mejora permanente se anima en la Madriguera (el imán atrae hojas)|M/M|Sí|
|9|Trofeo en la Madriguera por cada conjunto completo|A/M|Sí, 2.ª|
|10|Maniquí en la Sastrería con el conjunto puesto|M/M|Sí, 2.ª|
|11|Aspecto de conjunto separable del efecto (transfiguración)|A/M|Sí, 2.ª|
|12|Cofre visible desde lejos con su material|A/B|Sí, 1.ª|
|13|Cofre custodiado por un topo: hay que encerrarlo|A/M|Sí, 1.ª|
|14|Cofre pesado que se arrastra hasta la salida para subir una categoría|A/M|Sí, probar|
|15|Cofre que se abre dibujando un lazo a su alrededor|M/B|Sí|
|16|Cofre rodeado de cristales: resonarlos mejora el contenido|M/M|Sí, M2|
|17|Cofre que se hunde en la miel si tardas|M/B|No: prisa que castiga|
|18|Cofres falsos mordedores|M/M|No: castiga la curiosidad|
|19|Llaves que caducan|B/B|No: caducidad|
|20|Abrir cofres al final del viaje, todos juntos y saltable|A/B|Sí, 1.ª|
|21|Un cofre recogido no se pierde si fallas el viaje|A/B|Sí, 1.ª|
|22|Elegir 1 de 2 piezas en cofres de cristal|A/M|Probar: acorta la colección, recalibrar|
|23|Misión de rastreo: «pieza concreta» con mapa en tres viajes|A/M|Sí, 2.ª|
|24|Trueque en el Bazar: 5 repetidas de una rareza por 1 a elegir de la inferior|M/B|No: duplica la fabricación|
|25|Contrato del chatarrero: entregar repetidas concretas por aspectos|M/M|Sí, 2.ª|
|26|Fundidora que enseña la chatarra como montón creciente|B/M|Luego|
|27|Fabricar con minijuego de martillo (solo estética, saltable)|M/M|No: interrumpe|
|28|Cola de fabricación con tiempo de espera|B/B|No: reloj|
|29|Plano: al completar 3 piezas, la 4.ª se puede pintar y ver puesta|M/M|Luego|
|30|Maestría de conjunto: un reto llevándolo puesto da estela propia|A/M|Sí, 2.ª|
|31|Sinergia oculta entre dos mitades concretas, registrada en el museo|A/A|Sí, 2.ª (10 parejas)|
|32|Aliado que se viste con la mitad de tu conjunto|M/M|Luego|
|33|Mascota urraca que señala cofres con pieza nueva (sin decir cuál)|M/B|Sí|
|34|Colección de rarezas brillantes: variante de color de piezas halladas|M/B|Sí, final del juego|
|35|Chatarra sobrante → rangos repetibles de Constelación (decrecientes)|A/M|Sí: sumidero infinito|
|36|Conjuntos generados en planetas sin fin (verbo + regla), sin mejora permanente nueva|A/A|Sí, 3.ª|
|37|Récord «Sin Fondo» con equipo sellado: elige y no cambies|M/B|Sí, 2.ª|
|38|Vender o regalar piezas entre jugadores|M/A|No: sin red|
|39|Conjuntos de temporada o fecha|M/M|No: nada exclusivo|
|40|Resumen al volver: «a 1 pieza de Raíz; fabricarla cuesta 210»|A/B|Sí, 1.ª|

## 8. Riesgos

1. **Arte y código:** 48 piezas y 12 verbos en la primera entrega (la v1.4 preveía 16 piezas); 240 piezas en total. Plan de recorte: arte por conjunto con 4 recortes, o 8 conjuntos.
2. **Combinatoria:** 66 verbos con mitades 2+2 no se pueden probar a mano; bots por pareja y etiquetas de incompatibilidad.
3. **Mejoras pequeñas invisibles:** un común da pocas unidades, menos que el 12 % de la regla v1.3; mostrar la barra del tipo acumulado y aceptar que la regla vale para la tienda, no para conjuntos.
4. **Imán, velocidad y energía** no tocan el valor por celda, pero sí las gemas por viaje: medir en `economia.mjs` junto con el árbol.
5. **Cola mítica:** quien tiene mala suerte depende de fabricar; vigilar el percentil 90.
6. **Cantidad de monedas y contadores:** enseñar solo el contador de la rareza más alta pendiente y desplegar el resto.
7. **Azar gratuito:** cofres y ruleta sin pago; aun así, sin estética de casino.
