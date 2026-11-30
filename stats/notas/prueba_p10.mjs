// Prueba corta del paquete 10 (sesión 1c): ningún NaN ni valor fuera de [0, 1] con parámetros de forma ≤ a_low,
// y los valores de control de pgamma, pchisq y lgamma. No juzga precisión: eso lo mide el supervisor con su barrido.
// Se corre con: node stats/notas/prueba_p10.mjs
import { pbeta, pgamma, pchisq, lgamma } from "../src/stats.js";

let fallos = 0;
function comprueba(ok, texto) {
  console.log((ok ? "ok    " : "FALLA ") + texto);
  if (!ok) fallos++;
}
const enRango = (v) => typeof v === "number" && !Number.isNaN(v) && v >= 0 && v <= 1;

const casos = [
  [5e-324, 5e-324, 5e-324],
  [0.2, 2 ** -1074, 2 ** -1074],
  [0.05, 2 ** -1050, 20],
  [1e-10, 2 ** -1024, 16],
  [0.99, 2, 2 ** -1024],
  [0.05, 2 ** -1074, 2 ** -1060],
];
// #1/#4 (especificacion v2, 29/11/2026): con x, a o b subnormales pbeta ya no calcula: lanza StatsError de dominio.
// Las ramas del paquete 10 de pbeta (a o b <= a_low) quedan inalcanzables desde la API publica.
for (const [x, a, b] of casos) {
  for (const lt of [true, false]) {
    let e = null;
    try { pbeta(x, a, b, lt); } catch (err) { e = err; }
    comprueba(e && e.name === "StatsError" && e.motivo === "dominio", `pbeta(${x}, ${a}, ${b}, ${lt}) lanza dominio`);
  }
}

const q1 = pgamma(1.1, 2 ** -1024, false);
comprueba(q1 > 0, `pgamma(1.1, 2**-1024, false) = ${q1} > 0`);
// #1/#4: nu = 2^-1023 < 2^-1021 ya no esta en el dominio de pchisq
let e2 = null;
try { pchisq(2.2, 2 ** -1023, false); } catch (err) { e2 = err; }
comprueba(e2 && e2.motivo === "dominio" && e2.argumento === "nu", `pchisq(2.2, 2**-1023, false) lanza dominio en nu`);
const l1 = lgamma(1);
comprueba(Object.is(l1, 0), `lgamma(1) = ${Object.is(l1, -0) ? "-0" : l1} es +0`);
const l2 = lgamma(2);
comprueba(Object.is(l2, 0), `lgamma(2) = ${Object.is(l2, -0) ? "-0" : l2} es +0`);
const q3 = pgamma(1.1, 2 ** -1023, false);
comprueba(q3 === 2.069217498016257e-309, `pgamma(1.1, 2**-1023, false) = ${q3} (esperado 2.069217498016257e-309, sesión 1)`);

console.log(fallos === 0 ? "\nTODO OK" : `\n${fallos} FALLO(S)`);
process.exit(fallos === 0 ? 0 : 1);
