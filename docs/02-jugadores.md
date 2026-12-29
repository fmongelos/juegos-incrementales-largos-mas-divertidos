# 02 · Jugadores: qué engancha y qué hace abandonar

Todos los hallazgos son **extracto de buscador** (8 búsquedas). Las fuentes `vaporlens.app` son agregados automáticos de Steam: orientativas.

## Lo que engancha

| Hallazgo | Juego | Fuente | Implicación para nuestro juego |
|---|---|---|---|
| El formato idle encaja con vidas ocupadas; se juega en pausas | Melvor Idle | [vaporlens](https://vaporlens.app/app/1267910/melvor_idle.md) | Sesiones de 2 min válidas; progreso que avanza sin jugar |
| Profundidad y pulido valorados; expansiones sin microtransacciones | Melvor Idle | [vaporlens](https://vaporlens.app/app/1267910/melvor_idle) | Monetización sin pay-to-progress |
| Ritmo rápido: el juego se vuelve interesante pronto y añade novedades con frecuencia | Orb of Creation | [Backloggd](https://backloggd.com/u/IceNinja/) | Desbloqueo de una novedad cada pocos minutos al inicio |
| "Siempre hay algo que hacer" | Orb of Creation | [vaporlens](https://vaporlens.app/app/1910680/orb_of_creation.md) | Siempre una acción disponible, aunque sea pequeña |
| Bucle de un solo verbo: "cada hoja soplada te acerca a la siguiente mejora" | Leaf Blower Revolution | [App Store](https://apps.apple.com/app/id6443698340) | Un verbo central claro, legible en 5 segundos |
| Progreso offline generoso; la mayoría se automatiza | Unnamed Space Idle | [App Store](https://apps.apple.com/app/id6483933995), [Incremental DB](https://www.incrementaldb.com/community/review/1456) | Recompensa offline visible al volver |
| El grind se acepta por humor y absurdo | NGU Idle | [Gamebrain](https://gamebrain.co/game/ngu-idle) | Tono con personalidad que compense la repetición |
| El jugador elige entre idle, activo o mezcla | Four Divine Abidings (devlog sobre idle vs activo) | [itch.io devlog](https://fourda.itch.io/four-divine-abidings-full/devlog/981439/active-or-idle) | Un modo activo que dé más recompensa que el pasivo |
| Jugar activo debe rendir más que jugar en idle | Diseño de Subpixel | [Patreon](https://www.patreon.com/Subpixel/posts/10-rules-for-160530914) | Multiplicador por interacción activa |
| Relojes temporales invitan a volver | Diseño de Eric Guan | [Substack](https://ericguan.substack.com/p/idle-game-design-principles) | Ciclos o eventos con hora de vuelta |

## Lo que hace abandonar

| Hallazgo | Juego | Fuente | Implicación para nuestro juego |
|---|---|---|---|
| Progresión muy lenta y onboarding débil | Melvor Idle | [vaporlens](https://vaporlens.app/app/1267910/melvor_idle) | Primera mejora en < 60 s (regla de un autor, no benchmark) |
| Inicio confuso y aburrido; se vuelve adictivo tras desbloquear mecánicas | NGU Idle | [vaporlens](https://vaporlens.app/app/1147690/ngu_idle) | Mecánica clave desbloqueada pronto; no esperar horas |
| Juego muy largo y repetitivo | NGU Idle | [Gamebrain](https://gamebrain.co/game/ngu-idle) | Marcar hitos visibles para que la repetición tenga meta |
| Interfaz incomprensible; progresión lenta | Orb of Creation | [vaporlens](https://vaporlens.app/app/1910680/orb_of_creation.md) | Test de comprensión de la UI con usuarios nuevos |
| Curva de aprendizaje empinada e interfaz poco intuitiva | Unnamed Space Idle | [vaporlens](https://vaporlens.app/app/2471100/unnamed_space_idle) | Tutorial contextual, no textos largos |
| Progreso offline casi inútil (crítica minoritaria) | Unnamed Space Idle | [vaporlens](https://vaporlens.app/app/2471100/unnamed_space_idle) | Mostrar resumen claro de lo ganado al volver |
| Progreso lento al inicio y al final | Antimatter Dimensions | [vaporlens](https://vaporlens.app/app/1399720/antimatter_dimensions) | Revisar tiempo de cada prestigio con datos de partida |
| "Como ver secar la pintura"; logros variaciones de lo mismo | Antimatter Dimensions | [MobyGames](https://www.mobygames.com/game/196545/antimatter-dimensions/reviews/) (2 reseñas, muestra mínima) | Logros con variedad real |
| Dificultad de tipo "Dark Souls" con recursos frustrantes | Kittens Game | [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/YMMV/KittensGame) | Dificultad opcional; evitar bloqueos de recurso sin salida |
| Pérdida de progreso por muerte y problemas de rendimiento | Melvor Idle | [vaporlens](https://vaporlens.app/app/1267910/melvor_idle) | Guardado automático frecuente; prueba de rendimiento |

## Checklist: 12 criterios UX comprobables

- [ ] 1. La primera mejora llega antes de 60 s en 9 de 10 sesiones de prueba.
- [ ] 2. Un jugador nuevo nombra el verbo central tras 30 s sin explicación externa.
- [ ] 3. Se desbloquea una novedad mecánica cada 3 min como máximo en la primera hora.
- [ ] 4. Al volver tras 1 h offline, un resumen muestra ganancias y motivo en menos de 5 s.
- [ ] 5. El modo activo rinde más que el pasivo, verificado en la hoja de balance.
- [ ] 6. Cada pantalla tiene una única acción primaria visible sin desplazarse (en móvil y escritorio).
- [ ] 7. Un usuario encuentra cómo comprar la mejora principal en menos de 10 s (medido en test).
- [ ] 8. El primer prestigio o reinicio ocurre entre 10 y 15 min (rango de un autor; validar).
- [ ] 9. El guardado no pierde más de 30 s de progreso ante cierre forzado (prueba de corte).
- [ ] 10. Un contador de tiempo o próximo evento es visible desde la pantalla principal.
- [ ] 11. La tasa de fotogramas se mantiene sobre 50 FPS con 10 000 elementos en pantalla en equipo medio.
- [ ] 12. Un 80 % de los testers describe el juego como "fácil de entender" en encuesta de 5 puntos.

Criterios 1, 8 y 12: umbrales a validar, no benchmarks.
