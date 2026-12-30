# Loop 1 · visual y ambiente

Capturas en `/tmp/claude-0/s/614324277920/scratchpad/l1-inf/va/` (`shots/` sueltas; `m1.png`…`m13.png` montajes; `cmp.png` = silueta pintada arriba, arte del juego abajo, mismo orden).

## 1. Qué hice
Soy un modelo que simula a un director de arte. Un viaje de unos 40 s con toques reales a 390x844 y primer arranque a 320x568. El resto (pantallas, personajes, tres mundos, guardianes, historia) lo abrí con `#debug` (`__tt.abrir`, `avanzar`, saltando `V.J.y`, dando recursos y desbloqueando personajes), así que no refleja el ritmo real. Comparé con `referencias/gemini`; también miré el PDF del catálogo subido a la sesión (lectura): los encargos C3/C4 (personajes en color) y C1 (guardianes) siguen pendientes. No abrí cofres. **No he oído nada**: el sonido es revisión de `src/sonido/sonido.js` y de quién lo llama.

## 2. Lo que funciona y no hay que tocar
1. Portada con logotipo y las dos láminas de historia: nivel de producto terminado.
2. Gemas del Huerto, rocas y topos: se leen al instante sobre la tierra.
3. Gólem y Abeja Reina del juego: se reconocen claramente respecto a las pinturas.
4. Botón VIAJAR/atrás siempre en el mismo sitio y tipografía coherente.
5. Color base por mundo (ocre, azul violeta, miel): se distinguen de un vistazo.

## 3. Hallazgos
| n.º | Gravedad | Qué | Pasos | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
|1|GRAVE|Mordi del juego no es la de las pinturas. Pintada: cabeza rosa vivo y lisa, ojos grandes separados, colmillos arriba y abajo, cuerpo gordo de anillos que se arrastra, vientre claro, patitas. Juego: rosa apagado, anillos apilados detrás, sin patas ni vientre, cuentas de la cola que parecen una tercera antena. Es el salto más visible: portada/historia y enseguida el juego.|Título → partida; historia → resultado|`shots/390-titulo.png`, `390-hist1.png`, `390-hist2.png`, `m1.png`, `cmp.png`|Redibujar `TITERE.mordi` (o `parte_mordi_cabeza/cuerpo` recortadas de la pintura): paleta de la portada, vientre, patitas, cola con bolitas al final. Las pinturas no coinciden entre sí (bolas en portada/A2, farolillos en icono/A1): elegir una; recomiendo bolas.|
|2|GRAVE|Los personajes bloqueados (silueta pintada) no anticipan al que se desbloquea. Bolo: cuerno de tres puntas y patas articuladas → cuerno en Y crema, liso. Perla: de pie, sentada de frente → tumbada de lado. Brasa: salamandra con llama grande en la cola → naranja plana, llama casi invisible. Tictac: llave de cuerda de dos anillas, brazos con pinzas, pecho con esfera → un solo aro, otra proporción. Hilda: patas gruesas y colmillos → patas finas. Zumbo: cabeza integrada y peluda → cabeza suelta. Nox y Zumbo son los más cercanos. Todos comparten la misma cara (ojos blancos + boca con dientes), que la pintura no tiene.|Equipo|`cmp.png`, `shots/cast.png`|Rehacer formas y postura de cada títere sobre la silueta; quitar la boca genérica. Colores definitivos: esperar a C3/C4.|
|3|MEDIO|El guardián pintado del Huerto es un topo rey; en el juego sale un nabo. `arte_topo_rey`, `arte_golem` y `arte_reina` están en `img/` y no se dibujan en ningún sitio (no hay ninguna llamada).|Bajar al fondo del Huerto|`shots/w-huerto-g0.png`|Decidir con la persona usuaria (el encargo C1 pide «el nabo con bigote»). Mientras, usar las pinturas como presentación a la llegada del guardián y en el mapa.|
|4|MEDIO|No sale el nombre del guardián ni se emite `guardian_llega`: en `src/motor/viaje.js:501` la llamada `bus.emite(...)` y `texto(..., gd.nombre, ...)` quedaron en la misma línea detrás de `//`.|Llegar a cualquier guardián|`shots/w-*-g0.png` (sin nombre)|Partir la línea; dar sonido y entrada al evento.|
|5|MEDIO|Excavando, los mundos son un color plano con textura repetida; la pintura de fondo (`fondo_*`) queda tapada por el terreno y solo asoma en los túneles. Parece otro juego que los menús.|Cualquier viaje|`m1.png`, `m11.png`|Terreno con vetas, raíces, cristales y celdillas grandes de las pinturas, en bajo contraste; o dejar ver el fondo a través de la tierra.|
|6|MEDIO|Cristal y Panal cuestan de leer: en Cristal las gemas parecen casitas y compiten con pinchos pequeños y oscuros; en Panal fondo hexagonal, celdas, miel y gemas tienen casi el mismo tono y forma. Los corazones de vida del guardián son diminutos.|Mundos 2 y 3 (saltando)|`shots/w-cristal-b0.png`, `w-panal-a0.png`|Fondo más apagado y liso; gemas con brillo y silueta de gema; peligros con halo rojo.|
|7|MEDIO|Textos y placas encima del personaje: «¡Un huevo!», «+1 ámbar», «+6», RIESGO/SEGURO; en la Reina, Mordi tapa sus corazones.|Jugar|`m2.png`, `shots/w-huerto-a0.png`, `w-panal-g0.png`|Textos flotantes 2 casillas por encima, o hacia el HUD; corazones del guardián en el HUD.|
|8|MEDIO|Sin sonido: recibir un golpe (solo vibra; en iPhone nada), huevo, aparición de mutación, caída del guardián (solo el del último golpe), «¡Poca energía!».|Revisión de código|—|Añadir esos cinco sonidos; el golpe y la poca energía primero.|
|9|MEDIO|Plaza: los puestos bloqueados son cajones con una X que tapan los puestos pintados; tenderos y gallina de trazo plano sobre pintura. Aspecto de maqueta.|Plaza, Madriguera|`m4.png`|Puesto pintado oscurecido + candado; tenderos con sombra y luz de la escena.|
|10|MEDIO|Recortes a 320 px: la tarjeta «La más cercana» de Armería queda cortada y la Mochila fuera de vista; «no tapas la…» en Ajustes; «medianoch / e» en Sastrería. A 320 y 390: «BAZAR VIAJERO» desborda su placa y «Coleccionista de ámbar» se corta.|Abrir esas pantallas|`shots/320-arm.png`, `320-c-ajustes.png`, `320-c-sastreria.png`, `390-c-bazar.png`, `390-c-misiones.png`|Reducir cuerpo según ancho; permitir dos líneas; compactar la tarjeta de Armería.|
|11|MEDIO|Siluetas bloqueadas oscuras sobre morado oscuro en la tira de Equipo: casi no se distinguen.|Equipo, personajes sin desbloquear|`shots/390-c-equipo.png`|Borde claro o fondo de tarjeta más claro.|
|12|LEVE|El botón «TOCA PARA SEGUIR» tapa el corazón de la portada.|Reabrir|`shots/390-titulo.png`|Botón pequeño abajo del todo.|
|13|LEVE|El corazón del juego (plano) no es el anatómico y luminoso de las pinturas.|Fondo del mundo|`shots/w-huerto-g0.png`|Redibujar con arterias y resplandor.|
|14|LEVE|«¡pum! −2 s» se transparenta en la pantalla de mutación.|Golpe justo antes|`shots/390-mut.png`|Limpiar textos al abrirla.|
|15|LEVE|Resultado: confeti de rectangulitos, premio «40» descolgado bajo el texto; fondo liso morado habiendo cuevas pintadas.|Fin de viaje|`shots/390-fin2.png`|Confeti con gemas, premio a la derecha, fondo de cueva.|
|16|LEVE|«iman +5 %» sin tilde.|Museo|`shots/390-c-museo.png`|«imán».|
|17|LEVE (no oído)|Riesgo de fatiga: nota por gema hasta unas 22 veces/s y subiendo dos octavas; sin limitador en la salida; música de 4 compases con melodía fija.|Código|—|Espaciar a 70–80 ms, limitador, segunda frase.|

## 4. Ganas de volver mañana: 6,5/10
La portada y la historia prometen una criatura con mucho encanto, y el mordisco con gemas responde bien a la vista. Al excavar, el personaje y el mundo pasan a otro estilo, más plano, y la promesa baja.

## 5. Tres ideas
1. Una sola Mordi en todas partes, igual a la portada, con boca que mastica y cuerpo que ondula.
2. Llegada de cada guardián con su pintura a pantalla completa, nombre y fanfarria de un segundo.
3. Estratos pintados con dos o tres elementos grandes por mundo (raíces, cristales luminosos, goterones de miel), siempre más apagados que las gemas.
