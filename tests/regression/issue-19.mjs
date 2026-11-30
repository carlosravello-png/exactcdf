// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

// Regression test for issue #19: when x lies within about one ulp of the mean a/(a+b), the tree can keep x on the
// wrong side of the true mean (it compares x > p in double); lambda = a − (a+b)x is then negative and BASYM must
// take z = −sqrt(z²). Before the fix it took +sqrt(z²) and returned a wrong value without warning.
import { readFileSync } from "node:fs";
import { pbeta } from "../../index.js";

let fails = 0;
const fail = (msg) => { fails++; console.log("FAIL " + msg); };
const tolerancias = JSON.parse(readFileSync(new URL("../../stats/harness/tolerancias.json", import.meta.url), "utf8"));
const TOL = { agtb: tolerancias.pbeta_basym_agtb.valor, aleb: tolerancias.pbeta_basym_aleb.valor }; // ulps
const ulp = (v) => 2 ** (Math.floor(Math.log2(Math.abs(v))) - 52);

// 1. Reference values. mpmath 1.4.1 at 50 digits; command (prints the four values below, in order):
//      from mpmath import mp, mpf, beta, hyp2f1
//      mp.dps = 50
//      I = lambda x, a, b: x**a * (1-x)**b / (a*beta(a, b)) * hyp2f1(a+b, 1, a+1, x)
//      x, a, b = mpf(0.9982552135032434), mpf(87643.30459223795), mpf(153.18613147735596); print(mp.nstr(1 - I(1-x, b, a), 22))
//      x, a, b = mpf(0.9999696382875572), mpf(9880565.598907642), mpf(300); print(mp.nstr(1 - I(1-x, b, a), 22))
//      x, a, b = mpf(0.999998264485511), mpf(69411682.47252756), mpf(120.46518971051484); print(mp.nstr(1 - I(1-x, b, a), 22))
//      x, a, b = mpf(0.021954763283345943), mpf(5907.786095566607), mpf(263181.2502707709); print(mp.nstr(1 - I(x, a, b), 22))
//    The first three are lower tails (lowerTail = true) in region agtb, computed as 1 − I_{1−x}(b, a); the fourth is
//    the UPPER tail (lowerTail = false) in region aleb, computed as 1 − I_x(a, b).
//    Before the fix the errors were 3,809 ulps, 4.7e-11 relative (≈ 4.2e5 ulps), 5.0e6 ulps and 165 ulps.
const casos = [
  ["agtb", 0.9982552135032434, 87643.30459223795, 153.18613147735596, true, 0.4892834173008708900556],
  ["agtb", 0.9999696382875572, 9880565.598907642, 300, true, 0.4923225606924412681951],
  ["agtb", 0.999998264485511, 69411682.47252756, 120.46518971051484, true, 0.4878835178048092521274],
  ["aleb", 0.021954763283345943, 5907.786095566607, 263181.2502707709, false, 0.4983273827428724052375],
];
for (const [region, x, a, b, lt, ref] of casos) {
  const v = pbeta(x, a, b, lt);
  const u = Math.abs(v - ref) / ulp(ref);
  if (!(u <= TOL[region])) fail(`pbeta(${x}, ${a}, ${b}, ${lt}) = ${v}, reference ${ref}: ${u.toFixed(1)} ulps > ${TOL[region]} (pbeta_basym_${region})`);
}

// 2. Monotonicity across the mean, without references: the lower tail must not decrease as x steps through
//    p − 4 ulps … p + 4 ulps. Before the fix it dropped by up to ~3e6 ulps where lambda < 0; after it, it never drops.
//    A slack of 16 ulps leaves room for rounding. Written as !(v >= …) so that a NaN also fails.
const dv = new DataView(new ArrayBuffer(8));
const step = (x, k) => { dv.setFloat64(0, x); dv.setBigUint64(0, dv.getBigUint64(0) + BigInt(k)); return dv.getFloat64(0); };
let seed = 20261130;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const logu = (lo, hi) => Math.exp(Math.log(lo) + rnd() * (Math.log(hi) - Math.log(lo)));
let n = 0;
for (let i = 0; i < 400; i++) {
  const big = logu(1e3, 1e8), small = logu(101, 1e4);
  const [a, b] = i % 2 ? [Math.max(big, small * 1.01), small] : [small, Math.max(big, small * 1.01)];
  const p = a / (a + b);
  let prev = -Infinity;
  for (let k = -4; k <= 4; k++) {
    const x = step(p, k);
    const v = pbeta(x, a, b);
    n++;
    if (!(v >= prev - 16 * ulp(v))) fail(`pbeta decreases at x = p ${k >= 0 ? "+" : "−"} ${Math.abs(k)} ulps (a = ${a}, b = ${b}): ${prev} → ${v}`);
    prev = v;
  }
}

// process.exitCode instead of process.exit(1), so that no output is lost when stdout is a pipe
if (fails) { console.log(`ROJO: regression #19, ${fails} failure(s)`); process.exitCode = 1; }
else console.log(`VERDE: regression #19 (${casos.length} reference values within the region tolerance, ${n} calls monotone across the mean)`);
