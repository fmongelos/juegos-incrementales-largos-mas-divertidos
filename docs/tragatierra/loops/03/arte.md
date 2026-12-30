# Tragatierra: revisión de arte y animación (copia tt-v6)

Método: Playwright, 440×868, DPR 2, táctil, con los fotogramas avanzados a mano a 30 fps (fotogramas consecutivos reales). No es un iPhone ni WebKit.
Rutas cortas de abajo: `S/` = `/tmp/claude-0/s/614324277920/scratchpad/arte-work/shots/`.
Tiras `S/tira-<id>.png`, filas en orden: reposo, abajo, lado, giro, arriba, comer, roca, furia, dolor, habilidad. Comparación con la pintura: `S/comparativa.png`.

**Aviso:** solo Mordi, Bolo, Hilda y Zumbo se pueden jugar. Perla, Brasa, Tictac y Nox salen como «Llega pronto»; los pinté forzando `V.cfg.personaje.id` (su «habilidad» es la de Mordi).

## Veredicto
La queja del usuario se confirma. El personaje es una pegatina que se traslada y rota: la cabeza no hace gesto de excavar, el cuerpo no impulsa y al cambiar de lado se aplasta como una carta. La pintura, los guardianes y los fondos están muy por encima de lo que se ve moverse.

## Notas por personaje (1-10)
| Personaje | Nota | Parecido | Lo observado |
|---|---|---|---|
| Mordi | 4 | medio | La mejor legibilidad. Sin el brazo ni la pose de la pintura; ojos desorbitados y desiguales en vez de tiernos. En reposo y de lado, varios fotogramas seguidos casi idénticos. Al bajar, la cara queda ladeada. |
| Bolo | 3 | bajo | Patas = racimo de cápsulas y bolas apiladas sobre el vientre; no se lee un escarabajo erguido. |
| Hilda | 3 | bajo | 8 patas pintadas pasan a unos 4 palos tubulares que cruzan el cuerpo; estrella plana en el abdomen; al bajar, cabeza y abdomen parecen dos bolas pegadas. |
| Zumbo | 4 | medio | Cara fiel. Patas marrones de cuentas con pinchos blancos; alas delante de la cara al bajar. |
| Perla | 3 | bajo | Patas tubo con bolas en las articulaciones tapan el cuerpo; parece un muñeco de plástico. |
| Brasa | 4 | medio | Cabeza y llama buenas; patas tubo naranjas. |
| Tictac | 2 | muy bajo | Sin piernas ni pinzas: cubo con salchichas amarillas y conos a rayas. Arriba y abajo se ve volcado. |
| Nox | 4 | medio | Cara buena; las alas, su rasgo principal, quedan diminutas y las patas anilladas la tapan. |

## Notas por pantalla
| Pantalla | Nota | Lo observado |
|---|---|---|
| Portada | 7 | Ilustración excelente; el botón tapa el borde superior y roza el logo. |
| Madriguera | 7 | La mejor. Personaje flotando sobre el suelo pintado; los aliados pintados tienen otro trazo. |
| Juego, Huerto | 6 | Fondo y gemas claros; gusanos decorativos planos parecen objetos. |
| Juego, Cristal | 5 | Muchas gemas, pinchos y rocas del mismo peso; cuesta separar peligro de premio. |
| Juego, Panal | 4 | Fondo de hexágonos, celdas hexagonales y gemas claras se confunden. |
| Guardianes (Don Nabo, Gólem, Reina) | 6 | Fieles a la pintura; casi inmóviles y con la fila de corazones encima del jugador. |
| Mutación | 7 | Clara; las tres cartas tienen materiales distintos sin relación con nada. |
| Pausa | 6 | Limpia y genérica. |
| Resultado | 6 | Buena jerarquía; iconos planos y hueco sobre el cofre. |
| Mejoras (una) / Ver todas | 4 / 4 | Icono gigante plano y vacío / lista de cajas iguales. |
| Equipo: Personaje / Aliados | 5 | Figura pequeña en un hueco enorme. |
| Equipo: Objetos | 3 | Huecos casi invisibles sobre el fondo. |
| Lista de criaturas | 4 | Retratos diminutos en filas oscuras. |
| Misiones / Ver todas | 4 / 3 | Iconos con números encima, barras vacías; aspecto de demo. |
| Planetas / Sin fin | 5 / 4 | Planeta plano vectorial / texto apretado y pequeño. |
| Plaza | 5 | Ruleta, tendero, filas y «Pronto» compiten; el tendero tapa la ruleta. |
| Ruleta | 4 | Sectores de color plano, topo recortado en el eje. |
| Sastrería | 4 | Miniaturas diminutas, lista cortada bajo el pie. |
| Bazar / Fragua | 5 / 4 | Tendero bueno; cofre, ámbar y ficha planos; la Fragua es un caballero que no casa con las criaturas. |
| Museo: Hallazgos / Logros | 3 / 4 | Candado gigante genérico / estrellas repetidas. |
| Mascotas | 3 | Cuatro «???» con siluetas apenas visibles. |
| Preparar viaje / ¡Has vuelto! | 3 / 4 | Casi vacías; en «Has vuelto» el personaje se corta por la izquierda y choca con el planeta. |
| Ajustes | 4 | Filas enormes con iconos prestados (cofre, huevo). |

## Hallazgos
### GRAVE
| Problema | Captura | Arreglo |
|---|---|---|
| Al girar, los 8 se aplastan hasta una lámina durante 2-4 fotogramas (también en furia y habilidad) | `S/tira-mordi.png`, `S/tira-perla.png` fila «giro» | En `src/arte/pintados.js:254,294` y `src/arte/esqueleto.js:401`: cambiar de signo de golpe en el paso por cero, con ancho nunca menor de 0,85 y un estirón de 2 fotogramas. |
| No hay gesto de excavar: cuerpo casi quieto al bajar, ir de lado o morder roca | `S/tira-mordi.png` filas «abajo», «lado», «roca» | Un ciclo de mordisco de 6 fotogramas compartido: cabeza atrás (2), golpe con estirón del 15 % (1), aplastado con migas (1), recuperación (2); la cola sigue con 1 fotograma de retraso por anillo. |
| Patas y brazos son cápsulas con bolas, ajenas a la cabeza pintada; tapan el torso | `S/comparativa.png` | Sustituir en `esqueleto.js` las cápsulas por extremidades recortadas de la pintura (2 piezas por miembro, pivote oculto tras el torso), dibujadas detrás del cuerpo salvo la delantera. |
| Al recibir daño el personaje es invisible 2 de cada 3 fotogramas | `S/tira-mordi.png` fila «dolor» | `src/dibujo/render.js:298`: dibujarlo siempre; destello blanco de 2 fotogramas y retroceso. |

### MEDIO
| Problema | Captura | Arreglo |
|---|---|---|
| Reposo al inicio del viaje casi estático | `S/tira-mordi.png` fila 1 | Respiración del 6 % en 1,2 s, parpadeo cada 3 s y antenas con retraso. |
| Fila de corazones del guardián cruza la cara del jugador | `S/g-4.png`, `S/W-huerto-guardian.png` | Barra única fija bajo el HUD con nombre del guardián. |
| Guardián sin pose: misma imagen que solo se traslada | `S/g-2.png`, `S/g-4.png`, `S/g-6.png` | Anticipación antes de atacar (encoger 3 fotogramas, saltar 2) y reacción al golpe. |
| Gemas, rocas, miel, cofres e iconos vectoriales planos junto a fondos y personajes pintados | `S/W-panal-aliados.png`, `S/U-resultado.png` | Un atlas pintado con contorno, luz arriba-izquierda y brillo: gemas, roca, cofre, mineral, ficha y los 5 iconos de la barra. |
| Panal: premio y suelo del mismo matiz | `S/W-panal-guardian.png` | Oscurecer y desaturar el fondo un 30 %; gemas con borde oscuro de 3 px. |
| Vacío central y menús de filas iguales | `S/S-previo.png`, `S/S-equipo.png`, `S/T-arbol.png` | Figura grande (60 % del ancho) sobre peana con sombra; listas como rejilla de 2 columnas con retrato de 96 px. |
| Demasiados estilos de botón y contenedor (rosa, morado cuadrado, caja oscura, caja con borde) | `S/S-sastreria.png`, `S/V-mutacion.png` | Tres componentes: acción principal, carta y botón secundario; todos con el mismo borde y radio. |
| Plaza sobrecargada y con solapes | `S/S-plaza.png` | Rejilla de puestos (tendero y nombre); la ruleta solo en su pantalla. |
| Botón de habilidad sin carga: mini Mordi gris ilegible | `S/F-mordi-huerto-abajo.png` | Icono de la habilidad (boca) en color con anillo de carga. |
| Portada: «TOCA PARA SEGUIR» arriba, sobre el logo | `S/V-portada.png` | Anclarlo abajo (la clase `pie` de `src/ui/titulo.js:14` no lo está haciendo). |

### LEVE
| Problema | Captura | Arreglo |
|---|---|---|
| «¡Has vuelto!»: personaje recortado y encima del planeta | `S/S-diario.png` | Planeta detrás y arriba, personaje centrado. |
| Números amarillos montados sobre iconos de misión | `S/S-misiones.png` | Pastilla aparte. |
| Listas cortadas a media fila por el pie | `S/S-sastreria.png`, `S/U-logros.png` | Degradado inferior de 32 px y relleno final. |
| Don Nabo vectorial (otro diseño) si aparece antes de cargar su imagen | `S/g-0.png` (guardián forzado a los 2 s; la carga está diferida 6 s) | Precargar al empezar o no crearlo hasta tenerla. |

## Los cinco cambios que más subirían la calidad
1. Ciclo de excavación real con anticipación, golpe y rebote, igual para todos.
2. Quitar el volteo de carta.
3. Extremidades pintadas en lugar de tubos (empezar por Bolo, Hilda y Zumbo, que se juegan).
4. Atlas pintado de objetos e iconos.
5. Rehacer los menús con figura grande, rejilla y tres componentes.

## Lo que no hay que tocar
Portada (salvo el botón), madriguera y fondos de cueva pintados; guardianes y aliados pintados; las caras pintadas; la tipografía de títulos; el botón rosa como única acción principal; la barra inferior; el contorno claro de las gemas; el rastro de túnel excavado.

## No probado
iPhone real, Safari/WebKit, rendimiento, sonido y vibración; otros tamaños y horizontal; mundos 4-8 y sus guardianes; aliados en partida salvo Miga y Pelusa; mascotas y equipo puestos en partida; aspectos en partida; apertura de cofre, giro de ruleta, historia y finales; habilidades propias de Perla, Brasa, Tictac y Nox; transiciones entre menús.
