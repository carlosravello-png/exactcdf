# Issues #1 y #4 · argumentos subnormales en pbeta y pchisq · iteración 1

1. **Qué y cuándo.** Issues #1 (`pbeta` con *x* subnormal) y #4 (`pchisq` con *x* o *ν* subnormales), del informe de auditoría independiente de la v1.0.3 (Gemini 4 Neon High, 29/11/2026). Fecha: 29/11/2026 (hora local de Carlos, UTC−5). Especificación: `ESPEC_issue1_4.md` versión 2, **firmada por Carlos el 29/11/2026** («firmo la especificación de #1 y #4 (opción B), versión 2»).

2. **Decisión (opción B).** Los argumentos subnormales quedan fuera del dominio declarado: en `pbeta`, x ∈ {0} ∪ [2⁻¹⁰²², 1] y a, b ≥ 2⁻¹⁰²²; en `pchisq`, x ∈ {0} ∪ [2⁻¹⁰²¹, ∞) y ν ≥ 2⁻¹⁰²¹. Ahí se lanza `StatsError` (`dominio`). **No cambia ningún cálculo.** La opción A, arreglar el cálculo en la zona subnormal, no se toma: el arreglo de `ln1m_dd` propuesto en la auditoría quita el NaN pero deja errores de hasta 3,5e-5, porque en BGRAT `u = T·(−ln(1−y))` también queda subnormal.

3. **Qué cambió.**
   - `stats/harness/reglas.json`: dominios `pbeta.x`, `pbeta.a`, `pbeta.b`, `pchisq.x` y `pchisq.nu`. Campos nuevos `admite_cero` (en `pbeta.x` y `pchisq.x`), `min_hex` y `origen`. `constantes.parametro_min` (1e-323 = 2⁻¹⁰⁷³) no cambia. Ese mismo valor sigue como mínimo en `pt.n`, `qchisq.nu` y `qt.n`, funciones todavía no implementadas (#13); cuando se implementen, su dominio se revisa con el mismo criterio.
   - `stats/src/error.js`: `validar` acepta 0 y −0 cuando el dominio trae `admite_cero`; `intervalo()` escribe «{0} ∪ [min, max]».
   - Pruebas del expediente actualizadas para esperar `dominio` donde antes aceptaban subnormales: `extras_pchisq.json` y `extras_pbeta.json` (casos añadidos), `prueba_pbeta.mjs`, `prueba_pgamma.mjs` (solo el barrido de `pchisq`), `prueba_p10.mjs` y `_fakes/prueba_error.js`.
   - Nuevo `tests/regression/issue-1-4.mjs`, ejecutado por `npm test` (`test.mjs`).
   - Sin cambios: `pbeta.js`, `pchisq.js`, `pgamma.js`, `primitivas.js` y los fixtures.

4. **Ramas que quedan inalcanzables** desde la API pública, sin tocar: las tres de `pbeta.js` con `≤ GAMMA_A_LOW` (2⁻¹⁰²⁴, paquete 10), en las líneas 116, 240 y 269. Las sigue alcanzando `pgamma`, que no cambia.

5. **Salida.**
   - `npm test`: las 9 funciones VERDE; 31 307 filas, sin cambios.
   - `tests/regression/issue-1-4.mjs`: VERDE (13 rechazos, 4 comprobaciones del cero, 5 valores en los límites, 6 000 llamadas muestreadas).
   - **Contraprueba:** el mismo archivo contra la v1.0.3 sin cambios da ROJO con 13 fallos, así que detecta el defecto.
   - `node stats/notas/prueba_dominio.mjs pbeta|pchisq extras_*.json`: VERDE (29 y 19 casos).
   - `prueba_pbeta.mjs`: VERDE (11 668 combinaciones).
   - `prueba_pgamma.mjs`: VERDE (1 950).
   - `prueba_p10.mjs`: TODO OK.
   - `prueba_error.js`: PASA.

6. **Límites verificados antes de firmar.**
   - Cowork: 600 casos en el borde nuevo, con mpmath a 120 dígitos. Peor error: 2,1e-15 en `pbeta` y 2,8e-16 en `pchisq`. Ningún NaN ni ninguna excepción.
   - Gemini 4 Neon High, a 500 dígitos: `pbeta(2⁻¹⁰²², 1e-4, 20, false)` 1,07e-15; `pbeta(2⁻¹⁰²², 2⁻¹⁰²², 20, false)` 2,76e-14; `pchisq(2⁻¹⁰²¹, 1)` 1,36e-17; `pchisq(2⁻¹⁰²¹, 2⁻¹⁰²¹, false)` 1,15e-16.

7. **Huellas SHA-256 (antes → después).**

| archivo | antes | después |
|---|---|---|
| `stats/harness/reglas.json` | `8e924927ff41a71aeac7b8f1e1c14bc076db22c82accd82153bc97be9be576c3` | `14f46d0a4e469626d5d17f991ff7ded26515c576f8f0fd77810af458c92600b0` |
| `stats/src/error.js` | `eadfc2da34b5c6dd195ff6c4b4eaadfe28ec9f407e32bde01dc50d10882fe979` | `bed166f773dcdeb76a6570b1206078b0d02be4e70aa9220ca88fbc029229ae06` |
| `stats/notas/extras_pchisq.json` | `07c483ee728913d3076154ce5f43e05c65e59cef1a929b4c2b7ceecaea99e94d` | `54ebf7ae950d71fcf279495ea35498971ee5ec68c1ce603f868c9a5f10b78752` |
| `stats/notas/extras_pbeta.json` | `3b25150f77a4ef62acaa43bd5f0152a80210ad8b2d8123b14c83e2da1f3c59c7` | `9bdf9f22ab7f91ef7e6f32ff478a1cd0c5eace0e026365e97e628e49b7b3cdcf` |
| `stats/notas/prueba_pbeta.mjs` | `27be12d2b6699e2250ab939416a31ed5f7eaaef25cf7c7910c6cb968d5aa85f7` | `0b84fad1e86bd5c85d01f891fac22a3eb49d92b911e210485a8b746f2715bd23` |
| `stats/notas/prueba_pgamma.mjs` | `2b90be9d41f4f2d1ef77f82927983d28a8af6b4e9adfc214b11be9e0d78af136` | `53216e3926cf506f60e813bf742fd07e1d6513f6ad4cffcc36fca01c8c5e9cc3` |
| `stats/notas/prueba_p10.mjs` | `fcab90222dfd192d64be01d7c40d8f9ccf8dea01b0cf726295bd5790c2aa6f77` | `9baf327248c8c227ac29b3b144860a3b493389230c315cad922d93252d9d8c1d` |
| `stats/harness/_fakes/prueba_error.js` | `dd1b20671f9bde3a0c09d42b0b7a24fcc08088b30106bad5c8a4eda73058db3b` | `b797a365c054ed8391f8a25ce097b5b7742eb6ad70e20f1acaf2b8f35c95121c` |

8. **Lo que no cierra.** El #6 (`pbeta` con parámetros muy pequeños pero normales, p. ej. 3,3e-307: 1,039e-13) sigue abierto, y también #2, #3, #5 y #7.

9. **Verificación independiente y correcciones (r2).** Gemini 4 Neon High verificó la rama en la PC de Carlos (`_auditoria/VERIF_issue1_4.md`, SHA-256 `c5e018cb…`): **aprobado con notas**. Pasaron todos los puntos técnicos: el parche coincide con el disco; los 16 rechazos y los 17 bordes son correctos; 21/21 valores dentro de 1e-13 a 500 dígitos; `pgamma` no cambia; las 16 huellas de este informe coinciden. Cowork comprobó cada nota y en la r2 corrigió:
   - la errata de puntuación de «Known limitations» en el README;
   - el redondeo de 2⁻¹⁰²² (y de 2⁻¹⁰²¹, que tenía el mismo problema) en la tabla de dominios;
   - la referencia residual a #1 en el CHANGELOG;
   - la redacción anticipada («merged») en `AI_USAGE.md`;
   - en `tests/regression/issue-1-4.mjs`, la comprobación del intervalo completo en el mensaje, el comando literal de mpmath (reproduce las 5 referencias a 20 cifras) y la etiqueta del barrido, que ahora muestra los argumentos realmente usados;
   - el inventario de `parametro_min` de este informe (punto 3).

   Ningún archivo congelado cambia en la r2: `reglas.json` y `error.js` conservan las huellas del punto 7. Pendiente: Carlos corre de nuevo el bloque de comprobación, Gemini da su visto bueno a la r2 y se abre el PR «Closes #1, closes #4».
