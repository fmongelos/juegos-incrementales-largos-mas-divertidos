# Tragatierra en pausa (31 de diciembre de 2026)

En pausa a petición del usuario. Nada queda programado ni trabajando.

**Enlace del usuario:** versión 0.7.2, completa y comprobada (128/128). Su código es el commit `75c8e9d`.

**A medias: la 0.7.3** (el código de `main` desde el commit de esta nota; NO está comprobado).
- Pantallas: terminadas y revisadas (celebración de personaje, condiciones con barra, zzz, regalo, conjuntos con dibujos, mantener pulsado no compra).
- Motor: se cortó por el límite de uso antes de su informe final. Encargos: personajes sin condiciones ocultas (Bolo 600 m, Hilda despertar El Huerto, Zumbo despertar las Grutas), dormirse a los 2,5 s sin tocar, cifras de tarjetas sin equipo, y los arreglos de ritmo de `loops/09/diseno.md`. Última tabla: `loops/09/ritmo.md`.
- Pruebas al pausar: 4 fallos (300 vidas al azar; un campo malo se arregla; recargar entre girar y ver el premio; colección simulada en 200 viajes) y 5 archivos lentos (conjuntos-1 a 4 y v4) sin terminar en 95 s.

**Al retomar**
1. Terminar el motor y arreglar esas pruebas; decidir si son fallos o pruebas anticuadas (p. ej. colección, al espaciar piezas).
2. Comprobar: todas las pruebas, `tools/movil.mjs` a 440, 390 y 320, partidas antiguas, velocidad con `loops/05/medir-velocidad.mjs`.
3. Actualizar el enlace a la 0.7.3 y seguir con el loop 10 (ninguna ronda limpia aún; hacen falta dos seguidas).
4. Mundo 4, Mar Hundido: hay un borrador en `src/datos/mundos/marhundido.js`.
5. Preguntar al usuario por su iPhone: escarabajo, líneas, tirones.
