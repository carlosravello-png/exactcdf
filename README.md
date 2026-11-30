# exactcdf

Designed and maintained by **Carlos Eduardo Ravello Joo** · ORCID [0009-0007-5631-7436](https://orcid.org/0009-0007-5631-7436)

Statistical distribution functions and the special functions behind them, in double precision, for JavaScript (Node.js).

[![harness](https://github.com/carlosravello-png/exactcdf/actions/workflows/harness.yml/badge.svg)](https://github.com/carlosravello-png/exactcdf/actions/workflows/harness.yml)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24474289.svg)](https://doi.org/10.5281/zenodo.24474289)

`exactcdf` computes cumulative distribution functions — the normal, gamma, chi-squared and beta CDFs — and the special functions they rest on (error and gamma functions). Every result is checked row by row against arbitrary-precision references (mpmath, 70 digits) under per-region tolerances fixed before the code was written. The library has **no dependencies**, and invalid input throws a structured error instead of returning `NaN`. Known exceptions at the extremes of the domain are listed under [Known limitations](#known-limitations) and tracked in public issues.

## Statement of need

Statistical software increasingly runs in JavaScript: web-based research tools, scoring and reporting tools for psychological instruments, dashboards and teaching material. In these settings a researcher usually cannot see how a p-value or a percentile was computed, nor how far it may be from the true value. `exactcdf` is built so that this can be checked rather than trusted. For each function and each region of its domain it publishes the tolerance it must meet, fixed before the code was written; the frozen test harness and the arbitrary-precision reference values; and the worst error actually measured. Invalid input raises a structured error instead of a silent `NaN`. It is aimed at researchers and developers who need distribution functions in JavaScript with a stated, reproducible accuracy. A comparison with other JavaScript libraries is planned ([#14](https://github.com/carlosravello-png/exactcdf/issues/14)); until it exists, this README makes no comparative claims.

## Installation

```sh
npm install exactcdf
```

Requires Node.js 18 or later. ES module only (`"type": "module"`), no build step.

## Functions

| function | signature | returns |
|---|---|---|
| `erf`    | `erf(x)`                 | error function |
| `erfc`   | `erfc(x)`                | complementary error function |
| `pnorm`  | `pnorm(z, lowerTail?)`   | standard normal CDF, Φ(z) |
| `lgamma` | `lgamma(a)`              | log-gamma, ln Γ(a) |
| `gamma`  | `gamma(a)`               | gamma function, Γ(a), for 0 < a ≤ 40 (see [Known limitations](#known-limitations)) |
| `pgamma` | `pgamma(x, a, lowerTail?)`  | regularized lower incomplete gamma, P(a, x) |
| `pchisq` | `pchisq(x, nu, lowerTail?)` | chi-squared CDF with `nu` degrees of freedom |
| `pbeta`  | `pbeta(x, a, b, lowerTail?)` | regularized incomplete beta, Iₓ(a, b) |

### Domains

Each argument must be a finite number inside its declared domain ([`stats/harness/reglas.json`](stats/harness/reglas.json)); outside it, the function throws a `StatsError` (`motivo: "dominio"`). The domain is where the stated tolerance is guaranteed.

| function | argument | domain |
|---|---|---|
| `erf`, `erfc` | `x` | any finite number |
| `pnorm` | `z` | any finite number |
| `lgamma`, `gamma` | `a` | a > 0 (`gamma`: see [Known limitations](#known-limitations)) |
| `pgamma` | `x` | x ≥ 0 |
| `pgamma` | `a` | a > 0 |
| `pchisq` | `x` | x = 0 or x ≥ 2⁻¹⁰²¹ (≈ 4.4501e-308) |
| `pchisq` | `nu` | nu ≥ 2⁻¹⁰²¹ |
| `pbeta` | `x` | x = 0 or 2⁻¹⁰²² ≤ x ≤ 1, with 2⁻¹⁰²² ≈ 2.2251e-308 |
| `pbeta` | `a`, `b` | ≥ 2⁻¹⁰²² |

`lgamma(a)` returns `Infinity` for a ≥ 2.5599833278516387e305, where ln Γ(a) exceeds the largest double ([#5](https://github.com/carlosravello-png/exactcdf/issues/5)).

`pbeta` excludes subnormal arguments. `pchisq` excludes them too, and also the first binade of normal numbers, [2⁻¹⁰²², 2⁻¹⁰²¹), because it computes `x/2` and `nu/2`, which must stay normal ([#1](https://github.com/carlosravello-png/exactcdf/issues/1), [#4](https://github.com/carlosravello-png/exactcdf/issues/4)). `pgamma` accepts subnormal arguments.

`lowerTail` defaults to `true`; pass `false` for the upper tail. It must be a boolean: any other value throws a `StatsError` with `motivo: "tipo"`.

## Usage

```js
import { pnorm, pchisq, pbeta } from "exactcdf";

pnorm(1.96);         // 0.9750021048517796
pnorm(1.96, false);  // 0.024997895148220428
pchisq(7.81, 3);     // 0.949893943649994
pbeta(0.3, 2, 5);    // 0.579825
```

## Error handling

Public functions are designed never to return `NaN` (exceptions: [Known limitations](#known-limitations)). An out-of-domain or wrong-type argument throws a `StatsError`, which extends `RangeError` and carries structured fields — `funcion`, `motivo` (`dominio`, `tipo`, `indeterminado`, `pendiente`), `argumento`, `valor`, `dominio` and `region` — so a caller can build its own message in any language.

```js
import { gamma, StatsError } from "exactcdf";

try {
  gamma(-1);
} catch (e) {
  e instanceof StatsError;  // true
  e instanceof RangeError;  // true
  e.motivo;                 // "dominio"
  e.argumento;              // "a"
  e.valor;                  // -1
}
```

The four reasons (`motivo`):

- `dominio`: the argument is outside the declared domain. Arguments must be finite, so `±Infinity` and `NaN` are rejected; R, for example, returns 0 or 1 for `pnorm(±Inf)`.
- `tipo`: wrong type (e.g. a string, a `BigInt`, or a non-boolean `lowerTail`).
- `indeterminado`: the value cannot be resolved in double precision. This happens in `pgamma` and `pchisq` for very large shape parameters with `x` close to `a` (roughly `a ≳ 2.7e29`; DiDonato & Morris 1986, condition (20)).
- `pendiente`: the function is not implemented for that argument yet (`gamma` for 40 < a < 171.624…).

## Accuracy and testing

Each function is split into regions that follow the algorithm's own branches, and each region has a tolerance recorded in [`stats/harness/tolerancias.json`](stats/harness/tolerancias.json), committed before the implementation (see the git history):

- relative error ≤ 1e-15 for `erf`, `erfc`, `pnorm`; ≤ 1e-14 for `lgamma`, `gamma` (with an absolute floor in one `lgamma` region and a piecewise rule for `gamma` outside its main range); ≤ 1e-13 for `pgamma`, `pchisq`, `pbeta` (the error bounds stated by the source algorithms);
- the hardest tail regions — `pgamma`/`pchisq` in the Temme and far-tail branches, `pbeta` in the continued-fraction and asymptotic branches — use ulp tolerances (788 to 3,864 ulps) set provisionally at twice the 99th-percentile error of R on the same rows. These are marked provisional in the tolerance file and will be fixed in a later release;
- exact values and subnormal results follow fixed rules (exact, or within 2 ulps of a subnormal).

The current release passes all 31,307 reference rows across the nine harnessed functions (the eight public ones plus the internal helper `gamma1pm1`), with no failures. Worst error measured **on the reference rows**:

| function | rows | worst case (ulps) | region |
|---|---:|---:|---|
| `erf`    | 1,575 | 4   | `erf_r2` |
| `erfc`   | 3,448 | 6   | `erfc_r3` |
| `pnorm`  | 4,870 | 6   | `pnorm_cola` |
| `lgamma` | 1,542 | 13  | `lgamma_d` |
| `gamma`  | 1,018 | 6   | `gamma_fuera` |
| `pgamma` | 7,902 | 917 | `pgamma_temme` (74% of its tolerance) |
| `pchisq` | 2,170 | 917 | `pgamma_temme` (74% of its tolerance) |
| `pbeta`  | 8,266 | 121 | `pbeta_bfrac20` |
| `gamma1pm1` (internal) | 516 | 20 | `gamma1pm1_c` |

These figures hold for the reference rows, which cover only part of each domain (e.g. shape parameters in [1e-3, 1e5] for `pgamma` and `pbeta`). Off those rows the error can be larger: an independent audit measured 963 ulps for `pgamma(12.5, 20)`, still within its provisional tolerance. It also found the failures listed under [Known limitations](#known-limitations). Extending the tests to the whole domain is tracked in [#10](https://github.com/carlosravello-png/exactcdf/issues/10).

Run the full check — the same command the CI runs on Node 18, 20 and 22:

```sh
npm test
```

`npm test` also runs the regression tests in [`tests/regression/`](tests/regression/), one per fixed issue.

Or run one function at a time, with its per-region report:

```sh
node stats/harness/run.js --funcion pgamma
# functions: erf · erfc · pnorm · lgamma · gamma · gamma1pm1 · pgamma · pchisq · pbeta
```

The reference fixtures live in [`tests/fixtures/`](tests/fixtures/), their generators in [`tests/gen/`](tests/gen/), and the development reports in [`stats/informes/`](stats/informes/).

## Platform

Tested on Node.js 18, 20 and 22 (CI on Ubuntu). Every change is also checked by the author on his own machine before it is committed (as of 30 November 2026: Windows 11 Pro 26H2, x64, Node.js v24.22.1). As shipped, the package reads its rules file with `node:fs`, so it runs on Node.js only; a browser build is not part of this release.

## Known limitations

Independent audits of v1.0.3 (29–30 November 2026) found several problems. Those still open are listed below; each one is a public issue and will be fixed through the project's dossier process, with a regression test.

- `pbeta` can return `NaN` for large shape parameters: from a ≈ 8.4e8 in some regions (for example b just above 39 with x ≈ 0.018), and in several other branches at larger values ([#2](https://github.com/carlosravello-png/exactcdf/issues/2)); from about 1e155 it can also throw a plain `Error` instead of a `StatsError` ([#3](https://github.com/carlosravello-png/exactcdf/issues/3)).
- `pbeta` slightly exceeds its 1e-13 tolerance for very small shape parameters, near the lower end of their domain (e.g. a, b ≈ 3e-307) ([#6](https://github.com/carlosravello-png/exactcdf/issues/6)).
- `gamma` throws `StatsError` (`pendiente`) for 40 < a < 171.62437695630274 and returns `Infinity` beyond that and for 0 < a ≤ 5.56e-309; use `lgamma` for large arguments ([#7](https://github.com/carlosravello-png/exactcdf/issues/7)).
- Node.js only, for now ([#12](https://github.com/carlosravello-png/exactcdf/issues/12)).

All 31,307 reference rows pass. The open numerical bugs #2, #3 and #6 lie outside the parameter ranges of those rows. Subnormal arguments in `pbeta` and `pchisq` (#1, #4) are now outside the declared domain and throw a `StatsError`.

## Not yet implemented

The inverse functions (`qnorm`, `qgamma`, `qchisq`, `qt`) and `pt` have reference fixtures in `tests/fixtures/` but no implementation yet ([#13](https://github.com/carlosravello-png/exactcdf/issues/13)). This release ships the forward CDFs and special functions listed above. See [CHANGELOG.md](CHANGELOG.md).

## Development and provenance

The code in `stats/src`, the test harness (`stats/harness`) and the reference-generation scripts (`tests/gen`) were written by Anthropic AI models (Claude Opus and Sonnet families, via Claude Code and Cowork, October–November 2026) from a written specification derived from the primary literature (Cody 1969; DiDonato & Morris 1986, 1992) and approved by the author. The reference values were not produced by AI: they were computed with R 4.6.1 and mpmath 1.3.0 (70 digits). The author directed the project, made every design and scope decision, arbitrated the numerical ambiguities the texts leave open, and signed off each release. The tolerances were fixed and frozen before the code was written, and each piece was audited in AI sessions other than the one that produced it. The author also designed the verification method (independent blind reviews, sealed proposals, a reviewer from a different vendor) and, since the fixes after the audit of v1.0.3, personally re-runs every check on his own machine before a change is committed ([CONTRIBUTING.md](CONTRIBUTING.md#how-changes-are-verified)). Development reports accompany the code in `stats/informes`. Every use of AI in the project (code, documentation, audits), with the model, the tool and how it was checked, is logged in [AI_USAGE.md](AI_USAGE.md).

## Contributing

Bug reports, questions and contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## Citation

If you use `exactcdf` in research, please cite the software:

> Ravello Joo, C. E. (2026). *exactcdf* (Version 1.0.3) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24474290

To cite all versions, use the concept DOI [10.5281/zenodo.24474289](https://doi.org/10.5281/zenodo.24474289), which always resolves to the latest release. Every GitHub release is archived in Zenodo with its own DOI.

The development dossier (code, fixtures and audits at the close of development) is archived separately: Ravello Joo, C. E. (2026). *stats.js directa y su expediente: funciones estadísticas de alta precisión en JavaScript, con fixtures y auditorías* [Direct stats.js and its dossier: high-precision statistical functions in JavaScript, with fixtures and audits] (Version 1.0.0). Zenodo. https://doi.org/10.5281/zenodo.23811083

## License

[Mozilla Public License 2.0](LICENSE) (MPL-2.0). You may use `exactcdf` inside closed or proprietary software; changes to `exactcdf`'s own source files must remain open under the same license.

---

Author: **Carlos Eduardo Ravello Joo** · ORCID [0009-0007-5631-7436](https://orcid.org/0009-0007-5631-7436)
