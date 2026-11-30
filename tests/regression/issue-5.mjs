// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

// Regression test for issue #5 (specification v2, signed 2026-11-29): lgamma must not overflow to
// Infinity while ln Γ(a) is still a finite double, and below the old overflow point its result must
// not change by a single bit.
import { readFileSync } from "node:fs";
import { lgamma } from "../../index.js";
import { _delta24 } from "../../stats/src/lgamma.js";

let fails = 0;
const fail = (msg) => { fails++; console.log("FAIL " + msg); };
const rel = (got, ref) => Math.abs(got - ref) / Math.abs(ref);

const SEAM_LO = 2.5563481638716906e305;  // last a where (a − ½)·ln a is finite (old code: last finite result)
const SEAM_HI = 2.556348163871691e305;   // first a where it overflows (old code: first Infinity)
const LAST = 2.5599833278516383e305;     // last a with ln Γ(a) below the overflow threshold 2^1024 − 2^970
const FIRST_INF = 2.5599833278516387e305; // first a where ln Γ(a) rounds to Infinity

// References: mpmath 1.4.1, loggamma at 50 digits. Command (prints the four values below, in order):
//   from mpmath import mp, mpf, loggamma
//   mp.dps = 50
//   for a in [2.558e305, 2.5563481638716906e305, 2.556348163871691e305, 2.5599833278516383e305]:
//       print(mp.nstr(loggamma(mpf(a)), 20))
const refs = [
  ["lgamma(2.558e305) (the case in #5)", 2.558e305, 1.7962984030516992075e308],
  ["lgamma(SEAM_LO)", SEAM_LO, 1.7951367866984441772e308],
  ["lgamma(SEAM_HI)", SEAM_HI, 1.7951367866984444513e308],
];

// 1-2. The issue case and both sides of the seam are finite and within the lgamma_delta tolerance (1e-14).
for (const [name, a, ref] of refs) {
  const v = lgamma(a);
  if (!Number.isFinite(v)) fail(`${name} = ${v}`);
  else if (rel(v, ref) > 1e-14) fail(`${name} = ${v}, reference ${ref}, relative error ${rel(v, ref)}`);
}
if (!(lgamma(SEAM_HI) >= lgamma(SEAM_LO))) fail("lgamma is not monotone across the seam");

// 3. The true overflow point: the last finite a returns Number.MAX_VALUE (ln Γ = 1.797693134862315689e308,
//    0.6 ulp below the threshold); from FIRST_INF on, Infinity (IEEE overflow of the true value).
if (!Object.is(lgamma(LAST), Number.MAX_VALUE)) fail(`lgamma(LAST) = ${lgamma(LAST)}, expected Number.MAX_VALUE`);
for (const a of [FIRST_INF, 1e306, Number.MAX_VALUE]) {
  if (lgamma(a) !== Infinity) fail(`lgamma(${a}) = ${lgamma(a)}, expected Infinity`);
}

// 4. Identity: below the seam the result is bit-for-bit the old formula (C14), compared with Object.is.
const old = (a) => (((a - 0.5) * Math.log(a) - a) + 0.5 * Math.log(2 * Math.PI)) + _delta24(a);
let seed = 20261129;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const L15 = Math.log(15), LS = Math.log(SEAM_LO);
const sample = [15, SEAM_LO];
for (let i = 0; i < 20000; i++) sample.push(Math.min(SEAM_LO, Math.max(15, Math.exp(L15 + rnd() * (LS - L15)))));
// plus every lgamma_delta row of the reference fixture
const csv = readFileSync(new URL("../fixtures/lgamma.csv", import.meta.url), "utf8").split("\n").filter((l) => l && !l.startsWith("#"));
const head = csv[0].split(","), ia = head.indexOf("a"), ir = head.indexOf("region");
let nfix = 0;
for (const line of csv.slice(1)) {
  const c = line.split(",");
  if (c[ir] === "lgamma_delta") { sample.push(Number(c[ia])); nfix++; }
}
if (nfix === 0) fail("no lgamma_delta rows read from tests/fixtures/lgamma.csv");
for (const a of sample) {
  if (!Object.is(lgamma(a), old(a))) fail(`lgamma(${a}) = ${lgamma(a)} differs from the old formula ${old(a)}`);
}

// 5. Inside the gap [SEAM_HI, LAST]: always finite, and non-decreasing on a sorted sample.
const gap = [SEAM_HI, LAST];
for (let i = 0; i < 2000; i++) gap.push(SEAM_HI + rnd() * (LAST - SEAM_HI));
gap.sort((x, y) => x - y);
let prev = -Infinity;
for (const a of gap) {
  const v = lgamma(a);
  if (!Number.isFinite(v)) fail(`lgamma(${a}) = ${v} inside the gap`);
  if (v < prev) fail(`lgamma decreases at ${a}`);
  prev = v;
}

// process.exitCode instead of process.exit(1), so that no output is lost when stdout is a pipe
if (fails) { console.log(`ROJO: regression #5, ${fails} failure(s)`); process.exitCode = 1; }
else console.log(`VERDE: regression #5 (${refs.length} reference values, seam and overflow checks, ${sample.length} bit-identical values incl. ${nfix} fixture rows, ${gap.length} gap values)`);
