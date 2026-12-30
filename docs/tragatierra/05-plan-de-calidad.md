# Plan de calidad de Tragatierra

**Mínimo 5 loops, y los que hagan falta.** Un loop = probar -> juntar hallazgos -> decidir -> corregir -> volver a probar lo corregido y lo que pudo romperse.

## Condición de salida (todas a la vez)
1. Al menos 5 loops completos.
2. **Dos rondas seguidas** con probadores nuevos, que no hayan visto el juego, sin hallazgos graves ni medios.
3. Todas las pruebas automáticas pasan y todos los requisitos tienen una medida que los respalda.
4. Todo lo pedido por el usuario está hecho o aparece en la lista de pendientes con su motivo.

Esto reduce mucho los fallos, pero no demuestra que no quede ninguno; los jugadores aquí son simulados. **La opinión del usuario pesa más que cualquier loop** y reabre el proceso.

## Miradas (agentes distintos, con modelos distintos; quien construye no se evalúa)
| Mirada | Qué juzga |
| --- | --- |
| Jugadores: novato, incremental, survivors, 5 minutos al día, niño de 10 años, completista | Diversión, confusión, aburrimiento, «una más» |
| Diseño de juego | Decisiones, variedad, estrategias dominantes, ritmo |
| Experiencia de usuario | Claridad en 5 s, recorridos, errores |
| Diseño visual | Jerarquía, acabado, coherencia |
| Ambientación y sonido | Mundo, personajes, historia, música, efectos |
| Movilidad | Pulgar, tamaños, interrupciones, batería, rendimiento |
| Accesibilidad | Contraste, daltonismo, movimiento, letra, una mano |
| Marketing | ¿Se entiende y apetece en 5 s? Nombre, imagen, primer minuto, qué contaría un jugador |
| Comercial | Lugar frente a juegos parecidos, público, qué lo hace distinto |
| Economía (financiero) | Fuentes y gastos de cada moneda, inflación, ruleta, duración |
| Calidad | Errores, guardado, trucos, estados raros |

## Reglas
- Cada hallazgo lleva gravedad, prueba reproducible y propuesta. Las opiniones se etiquetan como opiniones.
- Una idea entra si mejora un pilar y no estorba a otro; se registra también lo descartado y por qué.
- Diario en `docs/tragatierra/loops/NN.md`: qué funcionó, qué no, qué se cambió y su efecto medido.
