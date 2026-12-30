# Arquitectura de Tragatierra

Carpeta `tragatierra/`. Módulos ES nativos, sin dependencias ni empaquetado, rutas relativas. Se ejecuta en un iframe aislado (sin alert, descargas ni red, salvo Google Fonts).

| Ruta | Contenido | Regla |
| --- | --- | --- |
| `index.html`, `src/main.js` | Arranque, pantallas, bucle, pausa | |
| `src/motor/` | `mundo.js` (celdas, generación), `fisica.js`, `viaje.js` (estado y reglas del viaje), `eventos.js` | **Sin DOM ni canvas**; azar con semilla; corre igual en Node |
| `src/datos/` | `mundos/*.js`, `personajes.js`, `aliados.js`, `mutaciones.js`, `arbol.js`, `misiones/*.js`, `album.js`, `textos.js` | Datos y funciones pequeñas; añadir contenido no toca el motor |
| `src/meta/` | `progreso.js` (economía, desbloqueos, misiones), `guardado.js` (versión, migración, copia, nube) | Sin DOM |
| `src/dibujo/` | `render.js`, `terreno.js`, `particulas.js`, `camara.js` | Lee el estado, no lo cambia |
| `src/arte/` | `personajes.js`, `aliados.js`, `mundos.js`, `iconos.js`, `materiales.js` | Funciones `dibuja(g, x, y, tam, t, opciones)` y paletas |
| `src/ui/` | `madriguera.js`, `mejoras.js`, `equipo.js`, `misiones.js`, `mapa.js`, `resultado.js`, `mutacion.js`, `hud.js`, `ajustes.js`, `componentes.js`, `estilo.css` | |
| `src/sonido/` | WebAudio sintetizado | |
| `tools/` | bots de viaje y economía, capturas, medidas | |
| `tests/` | node --test | |

**Puntos de extensión**
- Un mundo exporta `{id, nombre, estratos[], celdas{}, regla{alIniciar, alRomper, porPaso, alMoverse}, enemigos[], guardian, paleta, musica}`. El motor llama a esos ganchos; los tipos de celda propios se registran, no se añaden al motor.
- Personajes, aliados y mutaciones usan los mismos ganchos mediante `ctx` (leer celda, romper, atraer, energía, crear entidad, efecto).
- El motor emite eventos (`rompe`, `gema`, `golpe`, `cueva`, `evoluciona`...); dibujo, sonido, misiones y logros solo escuchan.
- Pruebas: `window.__tt = {estado, mandos, avanzar(seg), dar(recurso, n), abrir(pantalla), semilla(n)}` con `#debug`.

**Rendimiento:** 60 fps en un celular medio y >= 30 con CPU ralentizada x4 en el peor momento; sin asignaciones por fotograma; dpr máximo 2 con bajada automática.
**Guardado:** `localStorage` + nube (`claude.use('db')`, `data/users/<id>/tragatierra`), con las garantías de `docs/loops/1-calidad.md`. Se guarda al terminar cada viaje y cada compra; un viaje interrumpido paga lo comido.
