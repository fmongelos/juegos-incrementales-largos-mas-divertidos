# Bucle 1: pruebas adversarias sobre v01 (copia congelada)

Guiones en `scratchpad/loop1-qa/`. No se tocó `src` ni se hicieron commits. Rutas `src/…` de la copia v01.

## Confirmados

### Crítico
1. **El tiempo con la pestaña oculta se pierde.** `ui.js:951` para el bucle al ocultar, pero `ui.js:987` sigue guardando cada 10 s (y `ui.js:954` al cerrar), con `savedAt` = ahora y el estado sin avanzar (`ui.js:857-861`).
   Repro (`hid.cjs`): plantar 2 esponjas → ocultar → adelantar el reloj 1 h → a) cerrar, o b) esperar 11 s y matar la pestaña → reabrir. `state.t` queda en 0-1 s, no en 3600. Volver sin cerrar sí recupera la hora.

### Alto
2. **Sin conexión con Autocompra no equivale a la partida abierta** (`engine.js:304-317`, `425-432`). El salto de intervalos estima la espera con la colonia de menor plancton aunque otra necesite menos calcio. Repro (`g14.mjs`, estado generado por `states.mjs`, semilla 14, 8 h): `offline()` deja niveles 124/134/…, plancton 3,2e11 y calcio 6,8e6; en pasos de 10 s, 129/137/…, 9,6e10 y 3,7e5. Sin el salto (`g14b.mjs`) coincide con los pasos cortos.
3. **La nube se sobrescribe sin releer** (`ui.js:887-893`; solo lee al arrancar). Repro (`cloud.cjs`, "two devices"): sincronizar, poner en la nube una partida con 5 sedimentaciones (otro dispositivo) y esperar 60 s: la sustituye la local, con 0.
4. **Dos pestañas: gana la última que guarda** (`ui.js:857-863`). Repro: abrir A y B; en A plantar la tercera colonia; cerrar B. Guardado: 2 colonias.
5. **Una partida ilegible se destruye sin aviso** (`ui.js:848-861`, `978`). Repro: `sedimento.save` y `.bak` con `{v:3}` (versión más nueva) → recargar dos veces. Las dos claves quedan con partidas nuevas.
6. **Recuperar de la nube no da progreso sin conexión** (`ui.js:905`, `806`, `914-919`). Repro: dispositivo nuevo, copia de hace 8 h: `t` 20000→20001, plancton sin ganancia.

### Medio
7. **El diálogo de conflicto lo pisa el de "Mientras no estabas"** (`ui.js:599-605`, `931`). Repro: con conflicto abierto, ocultar 2 min y volver. La elección desaparece y la nube no se vuelve a sincronizar en la sesión.
8. **Fallos de guardado silenciosos.** Con `setItem` lanzando, Ajustes dice "Se guarda en este dispositivo cada 10 segundos" (`ui.js:23`, `861`). Con `set` de la nube rechazando, sigue diciendo "Guardado en este dispositivo y en la nube" (`ui.js:892`, `897`).

### Bajo
9. Emerger borra las corrientes guardadas: `pending` 3→0 (`engine.js:54`).
10. Sedimentar anula la ventaja de corriente activa (`engine.js:551`).
11. `applyTemplate` que falla borra el Deshacer (`engine.js:753-754`).
12. Solo por API o importación a mano: `plant {sp:['esponja']}` se acepta y la partida deja de cargar (`engine.js:472`); importar `stats:{}` produce `NaN` y tampoco recarga (`save.js:46`).

## Sospechas sin confirmar
- Reloj del sistema atrasado con la página abierta: copia previa y nube quedarían congeladas hasta alcanzar la hora anterior (`ui.js:860`, `888`). Solo leído en el código.
- El relevo `hot.ready` manda sobre `localStorage` sin comparar (`ui.js:973`). Forzando un relevo viejo gana el viejo; no sé si la plataforma puede entregarlo así.

## Veredicto por requisito
| # | Estado | Medido |
|---|---|---|
| 6 Desglose | ✅ | Producto de `parts` = `mult` (tolerancia 1e-9) y base×`parts` = producción (1e-6): 0 fallos en la prueba aleatoria |
| 10 Sin conexión | ❌ | Sin automatización, o en 3 de 4 lotes con ella: error máximo ≤0,004 %. Con Autocompra, caso 14: recursos hasta 3,8× (plancton) y 100× (calcio), producción media −2,2 % a 8 h. Falla <1 %. Hay resumen |
| 11 No perder partida | ❌ | Fallos 1, 3, 4, 5, 7, 8 |
| 12 No perder recompensas | ❌ | Compactar nunca restó (unos 265 estados, hasta 8 sedimentaciones cada uno; sin Mar de Corrientes). Fallos 9 y 10 |
| 13 Sin bloqueos | ✅ | Unos 265 estados aleatorios, incluidos vacíos sin recursos y solo constructores: 0 atascos |

## Lo que sí aguantó
- `act()` aleatorio con NaN, Infinity y negativos: sin excepciones ni recursos negativos o no finitos.
- Plantar, subir, mover, arrancar y deshacer: no encontré bucle de ganancia (revisión y prueba aleatoria; sin buscador específico).
- Nube: `use('db')` nulo, `get` colgado o rechazado, copia corrupta o futura no escriben; copia vieja no pisa la local; copia nueva y mejor se adopta.
- Guardado truncado recupera la copia; importar HTML no ejecutó nada; `localStorage` denegado arranca; doble clic no duplica sedimentar ni emerger.

## No probado
Partidas largas jugadas de forma natural (los estados se generaron inyectando recursos), migración v1→v2, portapapeles, Safari/Firefox y móvil real, congelación real de pestañas por el sistema (se simuló `document.hidden`), autosedimentar en ausencias de 48 h, nube real, `set` colgado, rendimiento.

## Correcciones

Pruebas: `tests/guardado.test.mjs` (`node --test`) y `tools/test-guardado.mjs` (Playwright; `ROOT=` permite correrlas contra la copia anterior, donde reproducen los fallos).

| # | Fallo | Estado | Cómo |
|---|---|---|---|
| 1 | Tiempo oculto perdido | Corregido | `savedAt` es el instante simulado, no la hora de escritura |
| 2 | Sin conexión con Autocompra | Corregido | La espera mira cada subida y cada siembra de plantilla posible. Antes hasta 73 % de desvío; ahora < 1 % en 50 estados (máx. 0,94 %) |
| 3 | Nube sobrescrita sin releer | Corregido | Se relee antes de escribir; si otro dispositivo la cambió o tiene más progreso, se pregunta |
| 4 | Dos pestañas | Corregido | Web Locks o latido en `localStorage`; aviso con «Jugar aquí» |
| 5 | Partida ilegible destruida | Corregido | Texto apartado en `sedimento.ilegible[.n]`, visible y copiable |
| 6 | Nube y relevo sin progreso | Corregido | Se abona el tiempo desde su `savedAt`, una vez |
| 7 | Conflicto pisado | Corregido | Los diálogos hacen cola; Escape no cierra el conflicto |
| 8 | Fallos silenciosos | Corregido | Aviso breve y nota en Ajustes que aconseja exportar |
| 9 | Emerger borra corrientes | Corregido | |
| 10 | Sedimentar anula la corriente | Corregido | |
| 11 | Plantilla fallida borra Deshacer | Corregido | |
| 12 | Validación de importaciones | Corregido | Tipos estrictos; estadísticas y ajustes ausentes se completan |

Sospechas: el relevo viejo se confirmó y está corregido (solo gana si no es más antiguo). El reloj atrasado se ajustó en copia previa y nube, sin prueba propia.

Formato: mismas claves y `state.v`; el registro añade `tab`, la copia de la nube añade `dev`, y hay claves nuevas `sedimento.dev` y `sedimento.tab`.

Sin probar: nube real, Safari/Firefox, móvil real, restauración desde la caché de retroceso, pestañas congeladas por el sistema. Releer y escribir en la nube no es atómico.
