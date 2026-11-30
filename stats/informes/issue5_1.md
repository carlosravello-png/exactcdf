# Issue #5 · `lgamma` desborda a `Infinity` antes de tiempo · iteración 1

1. **Qué y cuándo.** Issue #5, del informe de auditoría independiente de la v1.0.3 (Gemini 4 Neon High, 29/11/2026, hallazgo H-C5). Fecha: 29/11/2026, hora local de Carlos (UTC−5). Especificación: `ESPEC_issue5_v2.md`, revisada por Gemini 4 Neon High (`_auditoria/REV_ESPEC_issue5.md`) y **firmada por Carlos el 29/11/2026** («Firmo la especificación del #5, versión 2»).

2. **Causa.** En la región `lgamma_delta` (a ≥ 15), la fórmula firmada C14 calcula `(((a − ½)·ln a − a) + ½ ln 2π) + Δ(a)` en ese orden. El producto `(a − ½)·ln a` supera `Number.MAX_VALUE` desde a = 2.556348163871691e305, aunque ln Γ(a) sigue siendo un double finito hasta a = 2.5599833278516383e305. En medio quedan 9 325 415 209 031 doubles que devolvían `Infinity`. Los fixtures llegan solo hasta a ≈ 99 449, por eso el arnés no lo veía.

3. **Decisión.** Se arregla el cálculo y el dominio no cambia. Se conserva C14, con las mismas operaciones en el mismo orden, mientras `(a − ½)·ln a` sea finito. Solo cuando ese producto desborda se usa la misma expresión reagrupada: `((a·(ln a − 1) − ½·ln a) + ½ ln 2π) + Δ(a)`. Se descartó usar la forma reagrupada en toda la región. Sobre las 505 filas de `lgamma_delta` empata en exactitud (0,557 frente a 0,565 ulps de media), pero cambiaría 201 salidas ya firmadas.

4. **Qué cambió.**
   - `stats/src/lgamma.js`: la rama `lgamma_delta` de `_lgamma`. Son las únicas líneas de código que cambian.
   - Nuevo `tests/regression/issue-5.mjs`, que ejecuta `npm test`.
   - README: se quita el #5 de «Known limitations» y se añade una frase: `lgamma(a)` devuelve `Infinity` para a ≥ 2.5599833278516387e305. CHANGELOG: entrada «Fixed». `AI_USAGE.md`: las filas de este cambio. En la misma tanda se corrige el tiempo verbal de la fila de la r2 de #1/#4, que ya se completó.
   - **Sin cambios:**
     - `reglas.json` (dominio a > 0, sin máximo), `tolerancias.json` y `error.js`;
     - los fixtures y `test.mjs`;
     - `pbeta.js`, `gamma.js` y `pgamma.js`.

5. **Efecto sobre otras funciones: ninguno.** `pbeta.js` llama a `_lgamma` en las líneas 45, 100, 106 y 260, siempre con argumentos < 15. Lo comprobó Gemini en la revisión y Cowork en el código. `gamma.js` usa `_lgammaApD` y `pgamma.js` usa `_delta24`, que no cambian.

6. **Salida.**
   - `npm test`: las 9 funciones VERDE; 31 307 filas, sin cambios.
   - `tests/regression/issue-5.mjs`: VERDE. Incluye 3 valores de referencia, la costura entre las dos ramas, el umbral real y 20 507 valores idénticos bit a bit, de ellos 505 filas del fixture. Añade 2 002 valores dentro del hueco, finitos y crecientes.
   - **Contraprueba:** el mismo archivo contra `main` sin el cambio (`3b78f90`) da ROJO con 2 005 fallos, así que detecta el defecto.
   - **Mutación:** si se fuerza la forma reagrupada en toda la región (la alternativa descartada), el archivo da ROJO con 5 523 fallos de identidad. Así se confirma que la prueba protege también las salidas ya firmadas.
   - `stats/notas/prueba_gamma.mjs`: VERDE. `stats/notas/prueba_p10.mjs`: TODO OK.

7. **Medido antes de firmar.**
   - **Cowork**, con mpmath 1.4.1 `loggamma` a 50 dígitos:
     - 20 000 puntos en el hueco: peor error 1,22 ulps;
     - 6 001 doubles consecutivos alrededor del umbral real: el primer `Infinity` cae exactamente en 2.5599833278516387e305, y el último finito devuelve `Number.MAX_VALUE`;
     - 401 doubles alrededor de la costura: peor error 1,22 ulps.
   - **Gemini 4 Neon High**, con mpmath 1.3.0 a 100 dígitos:
     - umbrales y conteo idénticos;
     - 10 001 doubles alrededor del umbral real sin fallos;
     - 2 400 puntos propios en el hueco, con peor error de 1,2201 ulps;
     - identidad bit a bit en 50 000 valores y en las 1 542 filas del fixture.
   - **Tolerancia `lgamma_delta`:** relativa 1e-14, unas 45–90 ulps.

8. **Huellas SHA-256 (antes → después).**

| archivo | antes | después |
|---|---|---|
| `stats/src/lgamma.js` | `84ec90b8845a060a1f3b83d3e349cc1860725b5fc853c44c4254c7315e475ff7` | `c447d54d2e3296492b18314d38f9fc8abbffa221bc1eb9331e47bddf63aecd0c` |

   `reglas.json` (`14f46d0a…`) y `error.js` (`bed166f7…`) no cambian.

9. **Pendiente.**
   - Verificación de la implementación por Gemini (`_auditoria/VERIF_issue5.md`), con el contraste de Cowork.
   - Bloque de comprobación en la PC de Carlos.
   - PR «Closes #5».
   - Siguen abiertos #2, #3 y #6 (`pbeta`) y #7 (`gamma`).
   - Nota de la revisión, sin consecuencias: la §2 de la especificación v2 (consecuencia 1) todavía menciona «todo uso interno de `_lgamma` en `pbeta` por debajo de ese valor», cuando §4.2 aclara que `pbeta` nunca llega a esa zona. El código y las pruebas siguen a §4.2.
