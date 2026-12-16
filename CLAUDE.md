# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

기계설계 도우미 (Mechanical Design Helper): a static, multi-page web tool for looking up mechanical design standards. Plain HTML/CSS/vanilla JS, with no build step, no dependencies, no package manager and no test framework. All UI text is in Korean; keep new UI text in Korean.

## Running

Open `index.html` directly in a browser (works from `file://`), or serve the folder with any static server, e.g. `python -m http.server`.

**Verification:** `tolerance.html` runs `selfTest()` on load and logs `[공차 자체검증] N/N 통과` to the browser console, with a `FAIL` line for each mismatch. After changing tolerance tables or deviation logic, check that console output. To add a test case, add `[d, letter, grade, [upper, lower]]` (μm, from ISO 286-2) to `cases` in `selfTest()`. `bolt.html` has no self-test.

## Structure

- `common.css`: shared design tokens (`--bg`, `--panel`, `--ink`, `--accent`, `--steel`, `--tool`, …) with a `prefers-color-scheme: dark` override, plus the sticky `.topnav` (tabs wrap instead of scrolling; under 560 px the brand is hidden so all tabs fit on one row). Each page adds its own `<style>` block. `tolerance.html` defines extra fit-type colors (`--clear`, `--trans`, `--inter`) locally.
- Each tool is a **self-contained page**: inline `<style>`, then the markup, then one inline `<script>` with data tables, `state`, `buildUI()`, `render()`, and SVG-string generator functions. There are no shared JS modules, so helpers like `$`, `dimH` and `dimV` are copied into each page.
- **Adding a page:** add the `<nav class="topnav">` tab link to *every* page (each page has its own copy of the nav, with `class="tab on"` on its own tab), and add a card to the grid in `index.html`.

### tolerance.html (공차·끼워맞춤, ISO 286)
- Size ranges: `FINE` (25 sub-ranges up to 500 mm) and `MAIN` (13 main ranges). `F2M` maps a fine index to a main index, and `M(arr)` expands 13 main-range values into 25 fine-range values. Tables are indexed by the fine index (`fineIdx(d)`) unless they are marked 주구간 (main-range).
- All deviations are in **μm**. `IT_TABLE[grade][mainIdx]` holds the standard tolerances. Shaft fundamental deviations are in `SHAFT_ES` (a–h, negative es) and `SHAFT_EI` (m–zc, positive ei). `k`, `j`, `js` and holes `J`/`K`/`M`/`N` are special cases.
- `shaftDev(L, G, d)` and `holeDev(L, G, d)` return `{up, lo, it}` or `{error}`. Hole deviations are derived from the shaft tables using the ISO 286 rules, including a Δ correction for some grades. `analyzeFit()` classifies a fit as clear/trans/inter. `PRESETS` lists the common fits by type.
- Diagrams: `zoneDiagram()` (tolerance zones) and `sectionDiagram()` (cross-section).

### bolt.html (볼트·렌치, M2–M24)
- Parallel arrays are indexed by size index `i` into `SIZES`/`D`/`PITCH`: `HEX` (ISO 4014/4017), `SOC` (ISO 4762), `CSK` (ISO 10642), and `CLEAR` (ISO 273 clearance holes). `HEXKEY` (ISO 2936) is keyed by across-flats size `s`. `SPANNER_LEN` holds approximate commercial values. `null` means "not specified", and `f()` shows it as `—`.
- `state = {type:'hex'|'soc'|'csk', i, L}`. `validLengths()` and `fixLength()` keep `L` valid for the current size. The `*Thread()` functions compute the thread length `b`.
- `render()` fills the bolt and wrench cards, then calls `renderHole()`, which fills the 체결부 가공 card: ISO 273 fine/medium/coarse holes from `CLEAR_F`/`CLEAR`/`CLEAR_C`, counterbore data for `soc`, and countersinking for `csk` (Dcs = `CSK.dk`, the theoretical max head diameter), and then `renderTable()`. `holeSvg(i, type)` draws the hole cross-section from a half-profile list of `[radius, depth]` points.
- 탭 구멍 card (`renderTap()`, independent of bolt type): `TAP.drill` (ISO 2306 tap drill) and `TAP.td1` (6H minor-diameter tolerance, μm, ISO 965-1). `d1min(i)`/`d1max(i)` compute D1. `TAP_MAT` holds the reference engagement factor k (Le = k·d), and `tapDims(i, mat)` returns `{Le, Lt, Ld}` (Le + 2P, + 4P, rounded up to 0.5 mm). State adds `mat` and `tapKind` (`blind`/`thru`). `tapSvg()` draws the section. Its sources are the flat list `TAP_SRC`, not `SRC`.
- `SRC[section][type]` (section: `bolt` / `wr` / `hole` / `tbl`) lists the "적용 규격" shown under each card as `[kind, standard, items]`, where kind is `std` (from a standard), `ref` (reference, not a standard) or `calc` (computed). When you add or change a value, update the matching `SRC` entry so the cited source stays accurate.
- SVG drawing functions (`hexBoltSvg`, `socBoltSvg`, `cskBoltSvg`, `spannerSvg`, `hexKeySvg`) build SVG strings. They use the `dimH`/`dimV` dimension-line helpers and the shared `DEFS` arrow marker.

### key.html (키·키홈, 평행 키 ISO 773 / KS B 1311 / DIN 6885-1)
- `KEYS` holds one row per key size (2×2 to 50×28): `{b, h, dMin, dMax, t1, t2, Lmin, Lmax}`. The shaft diameter range (`dMin` < d ≤ `dMax`) is a reference value in the standard. `keyFor(d)` picks the row. `LSERIES` is the standard length series. `tTol(b)` gives the t1/t2 tolerance and `edge(b)` gives the chamfer s and keyway radius r.
- `TOL[class][rIdx(n)]` holds the ISO 286 deviations in μm for h9/h11/H9/D10/N9/JS9/P9, up to 50 mm only. `H14` covers key length. `FITS` maps 활동형/보통형/조임형 to the shaft and hub keyway classes.
- `state = {k, d, fit, shape, L}`. `render()` fills the cards, and `renderStrength()` does the shear/bearing check (τ = 2T/(d·b·l), p = 2T/(d·hc·l)). `SRC[section]` (section: `key`/`grv`/`sec`/`tbl`) follows the same format as in bolt.html. Drawings: `keySvg()`, `grooveSvg()` (shaft and hub keyway details, emitted as two SVGs that cut one coordinate space with `viewBox`, shown side by side in `.grv2` with enlarged label fonts) and `sectionSvg()`.

## Conventions

- SVG is built as template strings. Colors always go through CSS variables (`var(--steel)`, `var(--tool)`, …) so that dark mode works. Steel parts use `--steel`, tools and highlights use `--tool`.
- Data values come from the cited standards (comments name the ISO/KS/DIN source). Values marked 참고 (reference) are approximate. Keep the source comments when editing tables.
