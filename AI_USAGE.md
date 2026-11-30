# AI usage log

This file records every use of generative AI in `exactcdf`: which model and tool, for what, and how a human checked the result. It is kept up to date with each change and will be the basis of the AI usage disclosure in the paper, following the [JOSS AI policy](https://joss.theoj.org/about#ai-policy).

**Standing statement.** The author, Carlos Eduardo Ravello Joo, directed the project and made every design and scope decision. All AI-assisted outputs below were reviewed, edited where needed and validated by him, and the numerical ones were validated against arbitrary-precision references (R 4.6.1 and mpmath, not produced by AI) through the frozen test harness, before being accepted. Model versions marked *to be confirmed* will be completed from the tools' own records; they are not filled in from memory.

**How changes are verified.** No result is accepted on the strength of an AI tool's own environment. Since the fixes after the audit (PR #16), the author runs the check block of every change on his own machine before committing it and reads the output himself; a change that passes only in a model's sandbox is not considered verified. Results can differ between platforms, and what is published is what is on the author's disk. A row records the author's check only after it has happened, so the check of a change's last revision, and its merge, are added to its row in the next change.

## Development (October 2026)

| date | what | model / tool | human check |
|---|---|---|---|
| 2026-10-13 | Reference-generation scripts (`tests/gen/`) | Claude, via Cowork. Version *to be confirmed* | Carlos ran the canonical generation; values computed by R 4.6.1 and mpmath 1.3.0 |
| 2026-10-21 – 25 | Harness, `reglas.json`, `tolerancias.json` | Claude Opus and Sonnet families, via Claude Code. Versions *to be confirmed* | Audited in separate sessions: Sonnet ×2 and Opus (commit `86744ef`); signed by the author |
| 2026-10-29 | Implementation of `stats/src` (8 public functions + `gamma1pm1`) | Claude, via Claude Code. Version *to be confirmed* | All 9 functions pass the frozen harness; development reports in `stats/informes/`; signed by the author |
| Oct–Nov 2026 | Written work orders and audits of several stages | Fable, a Claude model used in separate audit sessions (not a human contributor). Version *to be confirmed* | Findings arbitrated by the author |

## Packaging and documentation (November 2026)

| date | what | model / tool | human check |
|---|---|---|---|
| 2026-11-16 | v1.0.0 packaging: `index.js`, `package.json`, `test.mjs`, CI, README, CONTRIBUTING, CHANGELOG | Claude, via Cowork. Version *to be confirmed* | Audited by Fable (Claude, separate session); `npm test` on Node 18/20/22; reviewed and committed by the author |
| 2026-11-16 – 23 | v1.0.1 – v1.0.3: author line, `CITATION.cff`, README edits, Zenodo texts | Claude, via Cowork. Version *to be confirmed* | Each published package was checked byte for byte against the prepared one; reviewed and committed by the author |

## Independent audit of v1.0.3 (2026-11-29)

| time (UTC−5) | what | model / tool | human check |
|---|---|---|---|
| 19:34 – 20:00 | Baseline audit (random testing against mpmath) | **Claude Opus 5.5**, via Cowork | Report read by the author; used later as the baseline to compare with the independent audit |
| 20:26 – 20:30 | Introductory reading of the project (website, profile, README); no audit work | Gemini 4 Hydrogen Medium, via Google Antigravity (according to the Antigravity log) | — (reading only) |
| 20:31 – 20:55 | Independent read-only audit, plus a simulated JOSS review | **Gemini 4 Neon High**, via Google Antigravity | The author approved every command; `git status` clean afterwards |
| after 20:55 | Cross-check of every critical finding on a second machine | **Claude Opus 5.5**, via Cowork | Results reported to the author, who decided what to publish |
| ~21:17 | Text of issues #1–#14, created on GitHub at the author's request | **Claude Opus 5.5**, via Cowork | The author reviewed every text before they were created |
| from 21:20 | This documentation change (README, CHANGELOG, this file, CODE_OF_CONDUCT) | **Claude Opus 5.5**, via Cowork | Reviewed by Gemini 4 Neon High, whose corrections were applied; reviewed and merged by the author |

## Rule for conversations with JOSS

AI is not used to write replies to JOSS editors or reviewers, except for translation, as the JOSS policy requires.

## Fixes after the audit

| date and time (UTC−5) | what | model / tool | human check |
|---|---|---|---|
| 2026-11-29, ~21:35 – 22:08 | Investigation and specification for #1 and #4 (option B: subnormal arguments outside the domain), v1 and v2 | **Claude Opus 5.5**, via Cowork | Boundaries checked independently by **Gemini 4 Neon High** at 500 digits; its 4 notes applied in v2; **signed by the author** on 2026-11-29 |
| 2026-11-29, ~22:10 – 22:20 | Implementation for #1 and #4: `reglas.json`, `error.js`, dossier test scripts, `tests/regression/issue-1-4.mjs`, README, CHANGELOG, report `stats/informes/issue1-4_1.md` | **Claude Opus 5.5**, via Cowork | `npm test` green; the regression test fails on v1.0.3 (13 failures) and passes on the fix; verified by **Gemini 4 Neon High** (`_auditoria/VERIF_issue1_4.md`: approved with notes, including 500-digit checks of the boundaries); the author ran the check block on his own PC |
| 2026-11-29, ~22:30 – 22:45 | Corrections from Gemini's verification of #1/#4: README wording and rounding, CHANGELOG, this log, the regression test (full interval in the message, literal mpmath command, sweep labels) and the dossier report | **Claude Opus 5.5**, via Cowork | each note checked by Cowork before applying; the author ran the check block again; approved for push by **Gemini 4 Neon High** (`_auditoria/VERIF_issue1_4_r2.md`), whose figures Cowork recomputed; merged as PR #16 |
| 2026-11-29, ~22:52 – 23:05 | Investigation and specification for #5 (`lgamma` overflows early), v1 and v2 | **Claude Opus 5.5**, via Cowork | Reviewed independently by **Gemini 4 Neon High** (`_auditoria/REV_ESPEC_issue5.md`), which recomputed the thresholds and the prototype; Cowork recomputed its figures; its 3 changes applied in v2; **signed by the author** on 2026-11-29 |
| 2026-11-29, ~23:10 – 23:20 | Implementation for #5: `stats/src/lgamma.js`, `tests/regression/issue-5.mjs`, README, CHANGELOG, report `stats/informes/issue5_1.md`; a one-line correction to the report (r2) after verification | **Claude Opus 5.5**, via Cowork | `npm test` green; the regression test fails on `3b78f90` (2,005 failures) and passes on the fix; verified by **Gemini 4 Neon High** (`_auditoria/VERIF_issue5.md`: approved for push, one note on the report, applied in r2 and verified in `VERIF_issue5_r2.md`), whose figures Cowork recomputed; the author ran the check block on his own PC before committing; merged as PR #17. (This row was corrected after the merge: as committed in PR #17 it still said the verification was pending.) |
| 2026-11-29, ~23:34 | Maintenance: this row correction, and `process.exitCode` instead of `process.exit(1)` in `tests/regression/issue-1-4.mjs`, so no output is lost when stdout is a pipe | **Claude Opus 5.5**, via Cowork | the author ran the check block and **Gemini 4 Neon High** verified the change before the commit |

## Preparation of v1.1.0 (2026-11-30)

| date and time (UTC−5) | what | model / tool | human check |
|---|---|---|---|
| 2026-11-30, until 07:06 | Analysis of #6 and #2/#3 in copies outside the repo: measurements against mpmath, a prototype for #6, tracing of the `NaN` mechanisms (`_auditoria/ANALISIS_v110.md`) | **Claude Opus 5.5**, via Cowork | reviewed by **Gemini 4 Neon High**, who lowered the first `NaN` threshold to 8.4e8 and located the second mechanism in `betaln`, and by **Fable** (Claude, separate audit session), who lowered it to 2.2e9 and pointed out that the #6 prototype changed reference rows; their figures recomputed by Cowork |
| 2026-11-30, 07:21 – 08:07 | Independent blind proposals for the fixes, compared afterwards (`PROPUESTA_cowork.md`, `PROPUESTA_gemini.md`, `PROPUESTA_Fable.md`, `COMPARACION_v110.md`) | **Claude Opus 5.5** (Cowork), **Gemini 4 Neon High** (Google Antigravity), **Fable** (Claude, separate audit session; `claude-fable-5-2` as reported by its session) | method proposed by the author: each reviewer designed its own solution without seeing the others; Cowork's proposal was sealed with its SHA-256 before the others arrived. Fable found #19 this way. Decisions by the author |
| 2026-11-30, 08:12 – 08:30 | Texts for issue #19, for the update of #2 and for this README change (three versions) | **Claude Opus 5.5**, via Cowork | first version: changes requested by **Gemini 4 Neon High** and by **Fable**; second version: OK to publish from Gemini, and OK from Fable with one correction, applied by Cowork in the third version; both checked the published issues afterwards; figures recomputed by Cowork; published with the author's approval |
| 2026-11-30, 08:32 – 08:45 | This change: README "Known limitations", CHANGELOG and this log (two versions: the second corrects who did what in the rows above, after Fable's review) | **Claude Opus 5.5**, via Cowork | the author ran the check block and **Gemini 4 Neon High** verified the change before the commit |
| 2026-11-30, until 09:15 | Investigation and specification for #19 (`basym` took the wrong sign of z), v1, with a prototype measured in copies outside the repo | **Claude Opus 5.5**, via Cowork | reviewed independently by **Gemini 4 Neon High** and by **Fable** (Claude, separate audit session), each recomputing the figures with its own Node and mpmath, and then each reading the other's review; Cowork recomputed their figures (`_auditoria/issue19/REVISION_issue19.md`); **signed by the author** on 2026-11-30 |
| 2026-11-30, ~09:17 – 09:21; r2 09:34 – 09:35 | Implementation for #19: `stats/src/pbeta.js` (one line), `tests/regression/issue-19.mjs`, README, CHANGELOG, report `stats/informes/issue19_1.md`, with the five notes from the reviews; r2: the notes from the verification below (the report and this row brought in line, the author's platform, and a monotonicity check that also fails on `NaN`) | **Claude Opus 5.5**, via Cowork | the author ran the check block on r1 on his own PC (Windows 11 Pro 26H2, x64, Node.js v24.22.1): the regression test fails on `550d416` (44 failures) and passes on the fix, `npm test` green, all 8,266 `pbeta` rows bit-for-bit unchanged, file hashes matching; verified on the same PC by **Gemini 4 Neon High** (`_auditoria/VERIF_issue19.md`: approved for push) and on Linux with Node.js v22.23.4 by **Fable** (Claude, separate audit session), both reproducing the counter-test; Cowork recomputed their figures. Completed after the merge: the author ran the check block again on r2 (green), **Gemini 4 Neon High** approved r2 for push (`_auditoria/VERIF_issue19_r2.md`), and the change was merged as PR #21 with the CI green on Node.js 18, 20 and 22 |
| 2026-11-30, from 10:05 | This change: how changes are verified (the author re-runs every check on his own machine) in this file, `CONTRIBUTING.md` and the README; the #19 row above completed after the merge | **Claude Opus 5.5**, via Cowork, from texts proposed by **Fable** (Claude, separate audit session) at the author's request | the rule and its scope were set by the author on 2026-11-30; Cowork adapted Fable's texts (Gemini runs on the author's machine, so it is not listed as a separate platform) |
