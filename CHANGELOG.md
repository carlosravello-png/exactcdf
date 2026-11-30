# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- **Domain of `pbeta` and `pchisq`: subnormal arguments are excluded** (#1, #4). `pbeta`: `x` ∈ {0} ∪ [2⁻¹⁰²², 1]; `a`, `b` ≥ 2⁻¹⁰²². `pchisq`: `x` ∈ {0} ∪ [2⁻¹⁰²¹, ∞) and `nu` ≥ 2⁻¹⁰²¹, which excludes the subnormals and also [2⁻¹⁰²², 2⁻¹⁰²¹), where `x/2` and `nu/2` would be subnormal. These arguments used to return `NaN` or values wrong by up to 15 %; they now throw `StatsError` (`dominio`). No computation changed. `reglas.json` gains an `admite_cero` field for domains of the form {0} ∪ [min, max], and `StatsError` messages print that form.
- README: the "never returns `NaN`" claim is qualified (#2; #1 is fixed by the domain change above); the accuracy table now includes `gamma1pm1` and says the worst cases are measured on the reference rows; the four `StatsError` reasons are documented, including when `indeterminado` occurs and that `±Infinity` and non-boolean `lowerTail` are rejected (#11); the `gamma` row states its implemented range (#7). README now also has a table of domains per function.
- README, "Known limitations": `pbeta` can return `NaN` from a ≈ 8.4e8 in some regions, not only from about 1e154 (#2); new entry for a wrong result, without warning, near the mean in the BASYM branch (#19); the statement that no open bug affects the ranges of the reference rows is corrected.
- README, `CONTRIBUTING.md` and `AI_USAGE.md` describe how changes are verified: a regression test that fails without the fix, an independent reviewer, and the maintainer re-running every check on his own machine before committing.

### Added

- `tests/regression/`, run by `npm test`: `issue-1-4.mjs` covers #1 and #4, `issue-5.mjs` covers #5, `issue-19.mjs` covers #19.
- `AI_USAGE.md`: a running log of every use of AI in the project (model, tool, scope, human check).
- `CODE_OF_CONDUCT.md`.
- README: a statement of need, and a "Known limitations" section with links to the public issues (#1–#7, #12).

### Fixed

- **`lgamma` no longer overflows to `Infinity` too early** (#5). For 2.556348163871691e305 ≤ a ≤ 2.5599833278516383e305 it used to return `Infinity` although ln Γ(a) is a finite double; it now returns it, with a worst measured error of 1.22 ulps. From a = 2.5599833278516387e305, where ln Γ(a) itself overflows, it returns `Infinity`. Below 2.556348163871691e305 every result is bit-for-bit unchanged. `pbeta`, `gamma` and `pgamma` are not affected.
- **`pbeta` no longer returns a wrong value when x is within about one ulp of the mean a/(a+b) in the BASYM branch** (#19). There λ = a − (a+b)x can come out negative, and BASYM took the positive root for z. In a sweep of 3,360 such calls the worst error drops from 5.0e6 ulps (79 calls outside the region tolerance) to 15.2 ulps, and the lower tail no longer decreases as x steps across the mean. All 8,266 `pbeta` reference rows are bit-for-bit unchanged. The "Known limitations" entry added for it earlier in this release is removed.

## [1.0.3] - 2026-11-23

### Added

- Zenodo DOIs, added to the repository after the release: concept DOI 10.5281/zenodo.24474289 (all versions) and 10.5281/zenodo.24474290 (this version), with a DOI badge in the README and both DOIs in `CITATION.cff`. Also archived in Software Heritage.

### Changed

- `package.json`: `homepage` now points to the project page, https://carlosravello.com/exactcdf-en.html.
- Software citation (README, `CITATION.cff`) updated to this version. First release archived in Zenodo through the GitHub integration.

## [1.0.2] - 2026-11-17

### Changed

- Author name unified as Carlos Eduardo Ravello Joo (README, `package.json`); citation form Ravello Joo, C. E.
- README: install with `npm install exactcdf`; software citation points to this version; dossier citation uses the deposit's main title with its English translation.
- README and CONTRIBUTING: the development and AI-usage statement now matches the Zenodo deposit word for word (who wrote the code, harness and generators; that reference values come from R and mpmath; that audits were separate AI sessions).

### Added

- `CITATION.cff`.

## [1.0.1] - 2026-11-16

### Changed

- README: author line under the title.

## [1.0.0] - 2026-11-16

First packaged release.

### Added

- Eight public functions: `erf`, `erfc`, `pnorm`, `lgamma`, `gamma`, `pgamma`, `pchisq`, `pbeta`. The CDFs take an optional `lowerTail` argument (default `true`).
- `StatsError` (extends `RangeError`), thrown for out-of-domain or wrong-type input with structured fields (`funcion`, `motivo`, `argumento`, `valor`, `dominio`, `region`). No function returns `NaN`.
- Frozen test harness with per-region tolerances, run against 31,307 arbitrary-precision reference rows (mpmath, 70 digits) across nine functions (the eight public ones plus the internal helper `gamma1pm1`); all pass.
- Packaging: root `index.js` exporting the public API, `package.json` (`exactcdf`, ES module, Node.js ≥ 18), `npm test`.
- Continuous integration running `npm test` on Node.js 18, 20 and 22.
- `CONTRIBUTING.md`, `CHANGELOG.md`, `.gitattributes`.

### Not included in this release

- Inverse functions `qnorm`, `qgamma`, `qchisq`, `qt`, and the Student t CDF `pt`. Their reference fixtures are in `tests/fixtures/`; there is no implementation yet.

### Known limitations

- Node.js only as shipped: the package reads `stats/harness/reglas.json` through `node:fs`. A browser build is not part of this release.
- Ulp tolerances for the hardest tail regions (`pgamma_temme`, `pgamma_lejos`, `pbeta_bfrac20`, `pbeta_basym_*`) are provisional (twice the 99th-percentile error of R) and marked as such in `stats/harness/tolerancias.json`.
- `_gamma1pm1` is internal and not exported from the package entry point.

[1.0.3]: https://github.com/carlosravello-png/exactcdf/releases/tag/v1.0.3
[1.0.2]: https://github.com/carlosravello-png/exactcdf/releases/tag/v1.0.2
[1.0.1]: https://github.com/carlosravello-png/exactcdf/releases/tag/v1.0.1
[1.0.0]: https://github.com/carlosravello-png/exactcdf/releases/tag/v1.0.0
