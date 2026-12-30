# Entrega 1: reparto y contrato entre constructores

Cada uno escribe solo en sus archivos. Si necesita algo de otro, se lo pide por mensaje o usa el contrato de abajo; nunca lo parchea.

| Rol | Archivos |
| --- | --- |
| **Contenido** | `src/datos/{mundos,misiones,personajes,aliados,mutaciones,arbol,sellos,textos}*`, `src/motor/*` (dueño del motor), `tools/{bot,economia}.mjs`, sus pruebas |
| **Sistemas** | `src/datos/{conjuntos,piezas,cofres,mascotas,ruleta,bazar,aspectos,museo,logros}.js`, `src/meta/*`, `tools/botin.mjs`, sus pruebas |
| **Pantallas** | `src/ui/*`, `src/dibujo/*`, `src/main.js`, `src/sonido/*`, `index.html`, `tools/movil.mjs` |
| **Arte** | `src/arte/*`, galería |

`src/datos/index.js` lo edita Contenido; Sistemas exporta desde `src/datos/sistemas.js`, que Contenido importa y reexporta.

## Contrato de `src/meta/` para las pantallas
Todas las acciones devuelven `{ok, motivo?, ...resultado}`, nunca lanzan, y guardan. `motivo` es una frase lista para mostrar. Las consultas no cambian nada.

| Módulo | Consultas | Acciones |
| --- | --- | --- |
| `progreso.js` | lo actual; `puestos(p)` -> `[{id, abierto, falta, avance 0..1, aviso}]` | lo actual |
| `botin.js` | `cofresPendientes(p)`, `piezas(p)`, `conjuntos(p)` -> `[{id, rareza, tengo, de:4, bono, activo, donde}]`, `probabilidades(cofre)`, `garantias(p)`, `costeFabricar(p,id)`, `costeSubir(p,id)`, `bonosPermanentes(p)` | `abrirCofre(p)`, `abrirTodos(p)`, `equipar(p,id)`, `quitar(p,hueco)`, `fundir(p,uid)`, `reciclar(p,uid)`, `reciclarRepetidas(p)`, `marcar(p,uid)`, `fabricar(p,id)`, `subir(p,id)` |
| `ruleta.js` | `tabla(p)`, `contador(p)`, `precioFicha(p)` | `comprarFicha(p)`, `girar(p)` -> `{sector, premio}` (decidido y guardado antes de animar) |
| `mascotas.js`, `bazar.js`, `aspectos.js`, `museo.js`, `logros.js` | `lista(p)` | `elegir` / `comprar` / `reclamar` |

## Contenido de la entrega 1
Mundos 1-3 completos con guardián; Mordi, Bolo, Hilda y Zumbo; 6 aliados con sus formas; 20 mutaciones y 6 evoluciones (2 secretas); 12 conjuntos (48 piezas); 4 cofres; 4 mascotas; ruleta; bazar; 6 aspectos; museo de 3 mundos; 15 logros; misiones de los 3 mundos (4 de historia, 8 secundarias y 2 de maestría en cada uno); retos voluntarios; Presión 1-5. Los mundos 4-8 y el universo sin fin se ven en el mapa como lo que viene.

## Avisos de dirección tras ver lo construido
- La ficha parece de póquer y la ruleta tiene bombillas de tragaperras: cambiar a feria de madriguera. Los sectores miden lo que su probabilidad real.
- El tendero del bazar dice «Hoy aquí, mañana no»: contradice que nada se pierde. Cambiar la frase.
- La interfaz provisional es texto en cajas: se sustituye entera con las superficies, tenderos e iconos del arte.
- Demasiada roca marrón igual en el Mundo 1: el terreno nuevo del arte sustituye a las celdas cuadradas.
