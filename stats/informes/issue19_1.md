# Issue #19 · `basym` toma z con el signo equivocado · iteración 1

1. **Qué y cuándo.** Issue #19, hallado por Fable (Claude, sesión de auditoría aparte) el 30/11/2026, al preparar la v1.1.0, y reproducido por Cowork (Claude Opus 5.5). Fecha: 30/11/2026, hora local de Carlos (UTC−5). Especificación: `ESPEC_issue19.md`, versión 1. La revisaron por separado Gemini 4 Neon High y Fable; luego cada uno leyó la revisión del otro, y Cowork recalculó sus cifras (`_auditoria/issue19/REVISION_issue19.md`). **Firmada por Carlos el 30/11/2026** («Firmo la especificación del #19, versión 1»).

2. **Causa.** El árbol decide el intercambio (a, x) ↔ (b, y) comparando `x > p` en double, con p = a/(a + b) (B29, firmada en `pbeta_1.md`). Cuando x coincide con p hasta el redondeo, x puede quedar al otro lado de la media verdadera. Entonces λ = a − (a + b)x, que se calcula en doble-doble, sale negativo. `basym` suponía λ ≥ 0 y tomaba z = +√(z²): evaluaba erfc(+|z|) donde correspondía erfc(−|z|). El resultado era un valor erróneo, sin `NaN` ni aviso. Los fixtures no lo veían: 1 204 de las 8 266 filas de `pbeta.csv` pasan por `basym`, y en ninguna sale λ < 0.

3. **Decisión.** Se corrige el signo de z en `basym`: z = −√(z²) si λ < 0 (λh < 0, o λh = 0 y λl < 0); si no, +√(z²). **B29 sigue vigente.** Su consecuencia queda escrita aquí: la comparación en double puede dejar x al otro lado de la media, y desde este cambio `basym` lo trata con el signo de λ. `bfrac` ya usaba λ con su signo. La alternativa, decidir el intercambio con el signo de λ, se descartó: cambia la rama de filas que hoy pasan y contradice B29.

4. **Qué cambió.**
   - `stats/src/pbeta.js`: la línea de z en `basym`, con dos líneas de comentario. Es el único código que cambia.
   - Nuevo `tests/regression/issue-19.mjs`, que ejecuta `npm test`.
   - README: se quita el #19 de «Known limitations» y la frase sobre las filas de referencia vuelve a no tener excepciones. CHANGELOG: entrada «Fixed» y el archivo nuevo en «Added». `AI_USAGE.md`: las filas de este cambio.
   - **Sin cambios:** el árbol (B29), `reglas.json`, `tolerancias.json`, `error.js`, los fixtures y `test.mjs`.

5. **Efecto sobre otras funciones: ninguno.** Solo `pbeta` llama a `basym`. `pt` todavía no existe.

6. **Salida.**
   - `npm test`: VERDE; 31 307 filas, sin cambios.
   - Las 8 266 filas de `pbeta.csv`, leídas de las columnas hex (`x_hex`, `a_hex`, `b_hex`) como el arnés, dan el mismo resultado antes y después, comparado con `Object.is`: 0 distintas. En ninguna fila la columna decimal da un double distinto de la hex.
   - `tests/regression/issue-19.mjs`: VERDE. Tiene 4 valores de referencia dentro de la tolerancia de su región, que lee de `tolerancias.json`, y 3 600 llamadas sin bajadas ni `NaN` a través de la media (400 pares, x = p − 4 … p + 4 ulps).
   - **Contraprueba:** el mismo archivo contra `main` sin el cambio (`550d416`) da ROJO con 44 fallos: 3 valores de referencia fuera de tolerancia y 41 bajadas de más de 16 ulps. El cuarto valor (165 ulps en `main`) queda dentro de su tolerancia, 3 774 ulps.
   - `stats/notas/prueba_pbeta.mjs`: VERDE, 11 668 combinaciones.
   - **Comprobado por Carlos en su PC**, Windows 11 Pro 26H2 (compilación 26300.9974), x64, Intel Core i5-10400F, Node.js v24.22.1, con la r1:
     - la contraprueba sobre `main` (`pbeta.js` = `16baeea0…`) da ROJO con 44 fallos, y con el arreglo da VERDE;
     - `npm test`, `prueba_pbeta.mjs` y las 8 266 filas bit a bit (`comparar_filas.mjs`, en `_auditoria/issue19/medicion/`) dan VERDE;
     - las 6 huellas de los archivos del cambio coinciden con las de Cowork.

7. **Medido antes de firmar.**
   - **Cowork**, mpmath 1.4.1 (serie de términos positivos), barrido de 240 pares con x = p − 3 … p + 3 ulps, las dos colas, 3 360 llamadas por `basym`:
     - región `pbeta_basym_agtb` (tolerancia 3 088 ulps): peor error de 5,0e6 ulps y 79 llamadas fuera de tolerancia → 13,1 ulps y 0;
     - región `pbeta_basym_aleb` (tolerancia 3 774 ulps): 165 → 15,2 ulps;
     - monotonía: en `main`, 41 bajadas de más de 16 ulps, la peor de 2 958 983; con el arreglo, ninguna.
   - **Gemini 4 Neon High**, mpmath 1.3.0 a 80 dígitos, en la PC de Carlos (la misma máquina de arriba): los 4 valores de referencia pasan de 3 809,14 / 417 583,59 / 5 003 357,79 / 165,19 ulps a 4,86 / 3,59 / 2,79 / 1,19; muestra propia de 113 casos, con a ≈ b incluidos, de 999 437 a 4,18 ulps; monotonía y filas idénticas como arriba.
   - **Fable**, mpmath propio, Linux, Node.js v22.23.4: las mismas cifras con los scripts de Cowork; una muestra de 85 filas con cuadratura a 50 dígitos no difiere de ellas en más de 0,5 ulps; `bfrac` en x = p ± 2 ulps, peor de 29,9 ulps en 1 600 llamadas.
   - **Cowork, al contrastar:** los 4 valores de Gemini salen iguales con referencias propias a 80 dígitos, y `bfrac` da un peor de 20,3 ulps en 300 llamadas propias.

8. **Verificación de la implementación.**
   - **Gemini 4 Neon High**, en la PC de Carlos, con mpmath 1.3.0 a 100 dígitos (`_auditoria/VERIF_issue19.md`, `4576d99b…`): **APROBADO PARA PUSH**. El parche coincide byte a byte con la rama; solo cambia la l. 356 de `pbeta.js`; las 5 notas de las revisiones están aplicadas; los 4 valores de referencia, las 8 266 filas y la contraprueba (44 fallos) se reproducen. Su nota sobre la monotonía (que un `NaN` también haga fallar la prueba) se aplicó en la r2.
   - **Fable**, en Linux con Node.js v22.23.4, sobre un clon limpio de `main`: OK. El parche aplica limpio, `npm test` y `prueba_pbeta.mjs` dan VERDE, y la contraprueba da ROJO con 44 fallos (3 + 41). Sus dos notas de documentación (que este informe y `AI_USAGE.md` digan lo mismo, y la plataforma de Carlos) se aplicaron en la r2.
   - **Cowork** recalculó las cifras de los dos; coinciden con las suyas.

9. **Huellas SHA-256 (antes → después).**

| archivo | antes | después |
|---|---|---|
| `stats/src/pbeta.js` | `16baeea065a7d8a097a528ad1bee87ca5de2c1fa1cf4bccfd7e863be87164c0d` | `a6db4f1471e4addff9b518e8dd513047ab421730d4845768a6fea41055b60d36` |

   No cambian: `reglas.json` (`14f46d0a…`), `tolerancias.json` (`560c42b1…`), `error.js` (`bed166f7…`) y `pbeta.csv` (`f42ea5b6…`).

10. **Pendiente.**
   - La r2 cambia solo texto y la condición de monotonía de la prueba. Por la regla de Carlos, ningún commit se hace sin que él corra antes su bloque de comprobación.
   - La matriz de CI del PR (Node 18, 20 y 22). Hasta ahora se ha comprobado en Node.js v22.23.4 sobre Linux y v24.22.1 sobre Windows.
   - PR «Closes #19».
   - Siguen abiertos #2, #3 y #6 (`pbeta`) y #7 (`gamma`).
