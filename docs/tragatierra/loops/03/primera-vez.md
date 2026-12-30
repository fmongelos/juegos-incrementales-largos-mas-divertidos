# Tragatierra: primera vez (juego + UX)

## Qué hice
Copia `tt-v6` en 440×868, táctil real por CDP, sin leer su código ni docs (solo `tools/movil.mjs`, para servir y tocar). Partida nueva, 10 viajes sin `#debug`. Después `#debug` (poniendo 20 y 30 viajes) para Bazar, Sastrería, conjuntos, logros, mapa, ajustes y «¡Has vuelto!». El dedo lo movía un guion en zigzag (no apunta), así que no juzgo dificultad ni control.

Capturas en `/tmp/claude-0/s/614324277920/scratchpad/l3-inf/s/`.

**Notas:** claridad **5/10** · ganas de seguir **7/10** · aspecto **8/10**

## Diario de pantallas (decisión en 5 s)
| Pantalla (captura) | Creo que debo | Toco | Gano | ¿Acerté? |
|---|---|---|---|---|
| V1 inicio (r0-inicio) | bajar al corazón | arrastro | gemas | Sí |
| V1 jugando (r1-a) | comer; no sé qué es «Glotonería» ni la barra con boca | arrastro | gemas | A medias |
| Mutación (r1-b) | elegir una | la 1.ª | boca ancha; «Mitad de Trituradora» no lo entiendo | A medias |
| Fin 1 (r1-fin) | mejorar | MEJORAR | +5 s | Sí |
| Pestaña cerrada (r1-lock-equipo, r1-lock-plaza) | ver cuándo abre | candado | aviso claro | Sí |
| Mejoras (r1-mejoras) | comprar | MEJORAR 320 | +5 s | Sí |
| Ver todas (r1-vertodas) | entrar en «1 lista para comprar» | Cuerpo | lista | Sí |
| Historia (r2-story0) | seguir | SEGUIR | contexto, tarde | Sí |
| Madriguera (r2-madriguera) | viajar | VIAJAR | viaje | Sí; la caja «?» no sé qué es |
| V2 fin (r2-fin) | abrir cofre | ABRIR COFRE | pieza | Sí; habla de una Ruleta que aún no existe |
| Pieza (r2-cofre) | ponérmela | PONÉRMELO | boca +12 % | Sí, muy claro |
| Equipo/Personaje (r2-equipo) | subir a Mordi | SUBIR 700 | no dice qué gano al subir | A medias |
| Equipo/Objetos (r2-objetos) | tocar un hueco | hueco Coraza | nada | **No** |
| Ficha Dientes (r2-hueco) | subir nivel | Subir de nivel 20 | no dice cuánto mejora | A medias |
| Conjuntos (r2-conjuntos) | ver cómo conseguir piezas | un conjunto | (probado en d4-conjdet) | A medias |
| V3 fin (r3-fin) | ¿quién es Miga? | VER A MIGA | aliado ya dado | A medias |
| Aliados (r3-miga, r3-aliados-todos) | subir o ver todos | Ver todos | «busca huevos» | Sí |
| V4 cofre (r4-cofre) | ponérmela | PONÉRMELO | épico | Sí; Misiones se abrió sin decir nada |
| Misión cumplida (r4-misiones) | cobrar | ¡BIEN! ×3 | chatarra sin nombre | A medias |
| Misiones (r4-misiones2) | IR A POR ELLA | lo toco | arranca un viaje | A medias (creí que abría detalle) |
| Aviso aliado (r5-fin) | verlo | LUEGO | «nuevo» Miga, que ya tenía | No |
| V6 fin (r6-fin) | ir a la Plaza | IR A LA PLAZA | Ruleta | Sí |
| Plaza (r6-plaza) | girar | GIRAR | solo abre la Ruleta | **No** |
| Ruleta (r6-giro, r6-premio) | girar | GIRAR | mutación | Sí |
| Fragua (r6-fragua) | conseguir «mineral» | FORJAR | ofrece ámbar o ficha | **No** |
| V7 y V8 fin (r7-fin, r8-fin, r8-tapcard) | comprar Panza | la tarjeta | nada | **No** |
| V9 aviso Pelusa (r9-fin, r9-pelusa) | ver a Pelusa | VER | sale Miga | **No** |
| Museo (r9-museo, d3-logros) | cobrar logros | RECOGER | chatarra | Sí, pero nada me trajo aquí |
| Ajustes (r9-ajustes) | ajustar | — | — | Claro |
| Mapa (r9-mapa) | viajar | VIAJAR AQUÍ | El Huerto | Sí |
| V10 fin (r10-fin) | comprar Panza | OTRA VEZ | otro viaje | A medias |
| Bazar (d2-bazar) | comprar lo de arriba | LLEVAR 3000 | ámbar | Sí |
| Sastrería (d3-sastreria) | coser | COSER 6000 | color | Sí; «Bazar viajero o Sastrería» confunde |
| «¡Has vuelto!» (d3-diario, forzada) | viajar | VIAJAR | — | Sí |

## Hallazgos
| Sev. | Problema | Pasos | Captura | Arreglo |
|---|---|---|---|---|
| GRAVE | «VER» del aviso «¡Nuevo aliado! Pelusa» abre la ficha de Miga. Pelusa parece perdida. | Fin del viaje 9 → VER | r9-fin, r9-pelusa | VER abre la ficha del aliado anunciado. |
| GRAVE | «Toca un hueco para cambiar de pieza», pero un hueco vacío no responde ni dice cómo llenarlo. | Equipo → Objetos → Coraza vacía | r2-objetos, r2-vacio | Al tocarlo: «Aún no tienes corazas. Salen en cofres» y botón a viajar. |
| MEDIO | «¡Ya puedes comprarla!» no se puede tocar y el botón grande es otro (OTRA VEZ, COFRE, PLAZA). Dos llamadas a la vez. | Fin V7/V8 → tocar tarjeta Panza | r8-fin, r8-tapcard | Tarjeta tocable, con «Comprar» dentro. |
| MEDIO | Miga sale en «VER A MIGA» (V3) y dos viajes después se anuncia como «¡Nuevo aliado!». | Partida nueva, V3 y V5 | r3-fin, r3-miga, r5-fin | Un solo anuncio, al conseguirlo. |
| MEDIO | Misiones se abre sin aviso ni punto, con tres premios por cobrar. Antes ya decía «¡Misión cumplida!» con la pestaña cerrada. | V1 fin; V4 fin; abrir Misiones | r1-fin, r4-cofre, r4-misiones | Abrirla con el primer premio, con aviso y punto; cobrar todo de una vez. |
| MEDIO | El GIRAR de la Plaza no gira: abre otra pantalla con otro GIRAR. | Plaza → GIRAR | r6-plaza, r6-giro | Llamarlo «IR A LA RULETA» o girar allí. |
| MEDIO | «Mineral» no se ve en ningún contador: la Fragua dice «por mineral» y da ámbar o fichas. | Plaza → Fragua | r6-plaza, r6-fragua | «Cambia gemas por ámbar o fichas». |
| MEDIO | Las monedas de arriba no tienen nombre y cambian según la pantalla (ámbar, chatarra, ficha). El Bazar anuncia chatarra y muestra ámbar. | Equipo: Personaje ↔ Objetos; Bazar | r2-equipo, r2-objetos, d2-bazar | Toque en el contador = nombre y para qué sirve; mostrar las que se gastan ahí. |
| MEDIO | La pestaña «Viajar» no viaja desde otra pantalla: va a la Madriguera y hay que tocar «VIAJAR» otra vez. | Equipo → Viajar | r2-equipo, r2-madriguera | Llamarla «Inicio» o «Madriguera». |
| MEDIO | El conjunto dice «Encargos de la Madriguera: viajes 3, 6, 10 y 14»; en mis 10 viajes no vi nada llamado «Encargos». | Equipo → ★ → Madriguero Novato | d4-conjdet | Decir dónde se consigue hoy la pieza que falta. |
| MEDIO | Logros por cobrar escondidos tras una caja «?» sin nombre ni punto. | Madriguera → caja «?» → Logros | d1-madriguera, d3-logros | Rótulo «Museo» y punto si hay premio. |
| MEDIO | Jerga sin explicar: «Mitad de Trituradora», «Activa el efecto doble», «0 de 3 ★», «0/10» y «0/220» sin texto en el viaje. | Mutación; Objetos; Misiones | r1-b, d4-objetos, r4-misiones2, r5-a | «Junta 2 y consigues Trituradora»; icono y frase corta en el contador. |
| LEVE | La historia de inicio sale después del primer viaje. | V1 → mejorar → Viajar | r2-story0 | Antes del V1, o quitarla de ese paso. |
| LEVE | «Tu bocado es bien más ancho» suena raro. | Cofre V2 | r2-cofre | «Tu bocado es mucho más ancho». |
| LEVE | El aviso de la Ruleta llega 4 viajes antes de que exista. | Fin V2 | r2-fin | Mostrarlo al abrir la Plaza. |
| LEVE | Rótulos de pestañas a 12,8 px; los cerrados con contraste aprox. 3:1. | Cualquier menú | r1-fin | 14 px y gris más claro. |
| LEVE | Medidor de metros y barra de profundidad en x > 94 %, y 10–21 % (lo tapa la app anfitriona; no es tocable). | Durante el viaje | r5-a | Meterlos 20 px hacia dentro. |
| LEVE | «Glotonería» aparece sin explicación que yo viera. | V1 | r1-a | Frase de una línea la primera vez. |

## Sobre la queja del usuario
- **Sobrecarga:** hoy no la veo. Casi todas las pantallas tienen un botón grande claro. El lío es de nombres (monedas, Viajar, GIRAR), no de cantidad.
- **Plaza:** se entiende que se abre (candado con cuenta atrás, «IR A LA PLAZA»). Fallan el doble GIRAR y «mineral».
- **Misiones:** la apertura silenciosa es lo menos intuitivo.
- **Equipo:** el primer cofre → PONÉRMELO es excelente. A partir de ahí, huecos muertos y no saber de dónde salen las piezas.

## No tocar
- El arranque: mano y «ARRASTRA», sin menús.
- Candados con «Se abre después de tu próximo viaje / dentro de 5 viajes».
- Cofre → ficha con ventaja y desventaja en color → PONÉRMELO.
- Un botón grande abajo en el mismo sitio y flecha de volver abajo a la izquierda.
- «Pronto: …» con la condición en Plaza y mapa.
- El arte, la Madriguera limpia y los botones grandes (los que medí, de 44 px o más).

## No probado
Móvil real, sonido, otras resoluciones, apaisado, pausa, «Mando y lectura», copiar/pegar partida, planetas 2 y 3, combate con Don Nabo, el momento de recoger un huevo, comprar en Bazar, Sastrería o Fragua, cambiar de criatura y el texto de todos los estados de Sastrería y logros.
