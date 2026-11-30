// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

// Regression test for issues #1 and #4 (specification v2, signed 2026-11-29):
// subnormal arguments are outside the declared domain of pbeta and pchisq.
// They must throw StatsError("dominio"), never return NaN or a wrong value.
import { pbeta, pchisq, StatsError } from "../../index.js";

let fails = 0;
const fail = (msg) => { fails++; console.log("FAIL " + msg); };

// 1. The cases reported in #1 and #4 now throw StatsError("dominio") with the right fields.
const rejected = [
  [() => pbeta(5e-324, 1e-4, 20), "pbeta", "x", 5e-324],
  [() => pbeta(5e-324, 1e-300, 1, false), "pbeta", "x", 5e-324],
  [() => pbeta(1.5e-323, 1e-4, 20, false), "pbeta", "x", 1.5e-323],
  [() => pbeta(2 ** -1023, 2, 3), "pbeta", "x", 2 ** -1023],
  [() => pbeta(0.5, 8e-323, 7e-323), "pbeta", "a", 8e-323],
  [() => pbeta(0.5, 3, 2 ** -1023), "pbeta", "b", 2 ** -1023],
  [() => pchisq(5e-324, 1), "pchisq", "x", 5e-324],
  [() => pchisq(5e-324, 1e-10), "pchisq", "x", 5e-324],
  [() => pchisq(1.5e-323, 1), "pchisq", "x", 1.5e-323],
  [() => pchisq(2 ** -1022, 1), "pchisq", "x", 2 ** -1022], // first normal binade: x/2 would be subnormal
  [() => pchisq(1e-323, 1.5e-323, false), "pchisq", "x", 1e-323],
  [() => pchisq(1, 1.5e-323), "pchisq", "nu", 1.5e-323],
  [() => pchisq(1, 2 ** -1022), "pchisq", "nu", 2 ** -1022],
];
// Interval printed in the message, per function and argument (error.js, intervalo()).
const interval = {
  "pbeta x": "{0} \u222a [2.2250738585072014e-308, 1]",
  "pbeta a": "[2.2250738585072014e-308, Infinity)",
  "pbeta b": "[2.2250738585072014e-308, Infinity)",
  "pchisq x": "{0} \u222a [4.450147717014403e-308, Infinity)",
  "pchisq nu": "[4.450147717014403e-308, Infinity)",
};
for (const [call, fn, arg, value] of rejected) {
  try {
    const v = call();
    fail(`${fn} with ${arg} = ${value} returned ${v} instead of throwing`);
  } catch (e) {
    const ok = e instanceof StatsError && e instanceof RangeError && e.funcion === fn &&
      e.motivo === "dominio" && e.argumento === arg && Object.is(e.valor, value) &&
      e.message.includes(`is outside the domain ${interval[`${fn} ${arg}`]}`);
    if (!ok) fail(`${fn} with ${arg} = ${value}: ${e.name} ${e.motivo} ${e.argumento} "${e.message}"`);
  }
}

// 2. Zero (and -0) is still accepted where the domain admits it.
for (const z of [0, -0]) {
  if (pbeta(z, 2, 3) !== 0 || pbeta(z, 2, 3, false) !== 1) fail(`pbeta(${Object.is(z, -0) ? "-0" : 0}, 2, 3)`);
  if (pchisq(z, 3) !== 0 || pchisq(z, 3, false) !== 1) fail(`pchisq(${Object.is(z, -0) ? "-0" : 0}, 3)`);
}

// 3. Values on the new boundaries are accepted and meet the 1e-13 tolerance.
//    References: mpmath 1.4.1, positive-term series for pbeta, regularized gammainc for pchisq.
//    Command (prints the five values below, in order, to 20 digits):
//      from mpmath import mp, mpf, beta, hyp2f1, gammainc, inf
//      mp.dps = 800
//      D, D2 = mpf(2)**-1022, mpf(2)**-1021
//      I = lambda x, a, b: x**a * (1-x)**b / (a*beta(a, b)) * hyp2f1(a+b, 1, a+1, x)
//      print(mp.nstr(I(D, mpf(1e-4), 20), 20), mp.nstr(1 - I(D, mpf(1e-4), 20), 20), mp.nstr(1 - I(D, D, 20), 20))
//      print(mp.nstr(gammainc(mpf(1)/2, 0, D2/2, regularized=True), 20), mp.nstr(gammainc(D2/2, D2/2, inf, regularized=True), 20))
const D = 2 ** -1022, D2 = 2 ** -1021;
const near = [
  ["pbeta(2^-1022, 1e-4, 20)", pbeta(D, 1e-4, 20), 0.93194183424224849917],
  ["pbeta(2^-1022, 1e-4, 20, false)", pbeta(D, 1e-4, 20, false), 0.068058165757751500834],
  ["pbeta(2^-1022, 2^-1022, 20, false)", pbeta(D, D, 20, false), 1.5683403695683675275e-305],
  ["pchisq(2^-1021, 1)", pchisq(D2, 1), 1.6831672604372451031e-154],
  ["pchisq(2^-1021, 2^-1021, false)", pchisq(D2, D2, false), 1.5749500048495739821e-305],
];
for (const [name, got, ref] of near) {
  const rel = Math.abs(got - ref) / Math.abs(ref);
  if (!(rel <= 1e-13)) fail(`${name} = ${got}, reference ${ref}, relative error ${rel}`);
}

// 4. Property: on a deterministic sample of the new domain, never NaN, always in [0, 1],
//    and never an exception other than StatsError. (Shape parameters up to 1e6; #2 covers larger ones.)
let seed = 20261129;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const logu = (lo, hi) => Math.exp(Math.log(lo) + rnd() * (Math.log(hi) - Math.log(lo)));
let n = 0;
for (let i = 0; i < 3000; i++) {
  const x = rnd() < 0.3 ? logu(D, 1e-250) : rnd();
  const a = logu(D, 1e6), b = logu(D, 1e6), lt = rnd() < 0.5;
  const cx = Math.max(x * 50, D2), cnu = Math.max(2 * a, D2);
  for (const [name, call] of [[`pbeta(${x}, ${a}, ${b}, ${lt})`, () => pbeta(x, a, b, lt)],
                              [`pchisq(${cx}, ${cnu}, ${lt})`, () => pchisq(cx, cnu, lt)]]) {
    n++;
    try {
      const v = call();
      if (!(v >= 0 && v <= 1)) fail(`${name} = ${v}`);
    } catch (e) {
      if (!(e instanceof StatsError)) fail(`${name} threw ${e.name}: ${e.message}`);
    }
  }
}

// process.exitCode instead of process.exit(1), so that no output is lost when stdout is a pipe
if (fails) { console.log(`ROJO: regression #1/#4, ${fails} failure(s)`); process.exitCode = 1; }
else console.log(`VERDE: regression #1/#4 (${rejected.length} rejections, 4 zero checks, ${near.length} boundary values, ${n} sampled calls)`);
