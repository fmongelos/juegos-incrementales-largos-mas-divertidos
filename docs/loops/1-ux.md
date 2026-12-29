# Bucle 1: auditoría UX/UI y accesibilidad (v01)

Chromium sin interfaz; 360x740, 768x1024 y 1366x800; estados generados jugando con el motor (0 a 35 sedimentaciones, 2 islas). Capturas (`S/`) y guiones en `/tmp/claude-0/s/614324277920/scratchpad/loop1-ux/` (`S` = `shots/`). Sin errores de consola en las capturas.

## Graves

**G1. En escritorio el objetivo tapa la fila superior y no se puede pulsar.**
Evidencia: 1366x800, rejilla 4x3: el arrecife mide 420 px en un agua de 351; tapa 69 px y 3 celdas, y sigue así tras 5 s. `S/over-d-persist.png`.
Reproducir: cargar una partida de 6 sedimentaciones y clicar la fila 1.
Arreglo: `layout()` mide mientras `#ground` aún anima 0,9 s. Recalcular con `ResizeObserver` sobre `#water`.

**G2. El ETA de sedimentar se equivoca 35 veces.**
Evidencia: muestra 226 397 s (2 d 14 h); con `tick()` sin comprar nada tarda 6 484 s. Ignora que el umbral baja («el lecho se asienta»). `S/m-mid-main.png`.
Arreglo: que el motor devuelva el ETA resolviendo `needFor(t)` y decir «baja con el tiempo».

**G3. Consejo, corriente y avisos se apilan sobre el juego.**
Evidencia: tras sedimentar en móvil, consejo y dos avisos ocupan de y=188 a 380 y tapan la primera fila (`S/flow-m-2600-4812.png`). Con corriente, el consejo (z 6) tapa las dos opciones y el título (z 4), en móvil y escritorio (`S/cur-m.png`, `S/cur-d.png`). La corriente no se puede posponer y bloquea filas del arrecife.
Reproducir: `__sed.state.pending=2` con el consejo de marea sin cerrar.
Arreglo: una sola cola (corriente > consejo > aviso) en una franja reservada; corriente plegable a una insignia.

**G4. En móvil las celdas bajan a 36x36 px con la hoja abierta.**
Evidencia: 4x3 pasa de 77 a 36 px; con 4x2 siguen en 77. `S/m-mid-colony.png`.
Arreglo: hoja de 40–45 % o desplazar el arrecife; mínimo `--cell: 44px`.

## Medios

**M1. El foco se pierde en móvil.** Abrir Árbol con teclado deja el foco en `body` (la barra se oculta), y Esc también. Arreglo: enfocar el título del panel y devolver el foco a la pestaña.

**M2. El lector de pantalla no se entera de lo importante.** No hay anuncio de corriente, «ya puedes sedimentar», cambio de marea ni resultado de subir o plantar (solo avisos y consejo). Recursos se lee «1 fósiles fósiles», «1 savia savia» (`aria-label` sobre `<b>` más texto `.sr`). Arreglo: una región `role=status` para hitos de estado; quitar el duplicado; singular.

**M3. Replantar a medias no avisa.** (Revisado en código.) `applyPlan` planta solo lo pagable, cierra el diálogo y el botón desaparece. Arreglo: «Plantadas 5 de 12; faltan X».

**M4. Con automatización, los ETA engañan.** Con autocompra activa, «+10 en 160 s» tardó 7 855 s porque gasta el calcio. Arreglo: indicar «sin contar la autocompra» o reservar el objetivo elegido.

**M5. La hoja móvil oculta Recoger, Deshacer y pestañas.** Cambiar de panel exige cerrar con una X a media pantalla; la tabla de producción queda cortada por los botones (228 px visibles de 382). Arreglo: conservar las pestañas bajo la hoja y permitir deslizar para cerrar.

**M6. CPU en reposo alta.** 14 % (móvil) y 19 % (escritorio), 64–66 layouts/s; con «Reducir movimiento», 4 %. Medido sin GPU. Arreglo: animar solo `transform`/`opacity` en capas HTML (ola, enlaces) y pausar sin interacción.

## Leves

- **L1.** Tras sedimentar, el objetivo dice «Planta una colonia» y el botón «Replantar el arrecife». Unificar (`S/flow-m-3000-9437.png`).
- **L2.** «x2» en corrientes y mares, «×2,00» en la marea. Usar «×2».
- **L3.** «Máx.» deshabilitado no dice coste ni tiempo (`S/m-late-colony.png`). Mostrar el del siguiente nivel.
- **L4.** El punto «nuevo» y el rombo «comprable» son diminutos y se confunden. Usar texto «nuevo» y un número.
- **L5.** El panel móvil cubre los botones deshabilitados con 4,17:1 (exentos en AA, pero son los que informan del coste). Subir la opacidad.

## Veredicto

| Req. | Estado | Medido |
| --- | --- | --- |
| 3 Nada en silencio | ❌ | Estados de automatización claros («Parada: falta calcio (90)»); falla la plantilla parcial (M3) |
| 4 Lotes | ✅ | +1, +10, Máx., Subir todo y plantilla presentes (los dos últimos, tras comprarlos) |
| 5 Cuánto falta | ❌ | Sin automatización: 0–8 % en plantar, subir y ampliar; sedimentar +3392 % en un caso (0–4 % en otros) |
| 7 Atención | ✅ | Rombo por pestaña, desactivable en Ajustes (L4) |
| 14 Móvil | ❌ | Botones ≥44 px; celdas de 36 px con hoja |
| 15 Accesibilidad | ❌ | Contraste AA: 0 fallos en texto activo (panel y principal). Sin botones sin nombre. Movimiento reducido: 41→0 animaciones. Fallan foco y anuncios (M1, M2) |
| 16 Sin temblores | ✅ | Móvil: 0 saltos en 40 muestras; escritorio: recursos se mueven 1–2 px |
| 17 Rendimiento | ❌ CPU / ✅ memoria | CPU 14–19 %; heap 1,7→2,1 MB y nodos estables en 1 h simulada |

## Conservar

1. El desglose de producción con multiplicadores y total.
2. El diálogo de sedimentar: fósil y bono por columna, con «Seguir creciendo» enfocado.
3. Estados de automatización con causa y cantidad que falta.
4. Cuadrícula con flechas, etiquetas completas («Fila 1, columna 2: Alga nivel 56, en su marea») y estados con ▲ y ↑, no solo color.
5. El corte del mar con estratos y el botón principal grande que cambia según el momento.

## No probado

Teléfono real, Safari/iOS, lector de pantalla real, zoom 200 %, sonido, nube, diálogos de ausencia, conflicto y final, mantener Enter pulsado, CPU con GPU y una hora de reloj real.
