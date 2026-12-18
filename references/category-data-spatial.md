# Data, Comparison, Spatial & UI Packaging Categories (`C07–C12`)

Engineering rules, data-viz discipline, and studio craft for analytical & spatial packaging (inspired by Vox, Johnny Harris, The Economist, Pentagram, and Territory Studio). **Always choose visual aesthetic via `brief-to-design.md` (6 axes) — these rules guarantee mathematical alignment, data honesty, and editability.**

## Quick Index (`C07–C12`)

| ID | Category | Recommended Primitives | Helper in `lib_packaging.jsx` |
|---|---|---|---|
| **C07** | Animated Comparison Tables & Spec Grids | `T04`, `T09`, `T15`, `P01`, `G01` | `pkgBuildComparisonTable()` |
| **C08** | Animated Data Charts (Bar / Line / Donut / KPI) | `G09`, `T09`, `G02`, `P02` | `pkgBuildBarChart()` |
| **C09** | Timelines, Process Flows & Progress Bars | `G02`, `G05`, `P01`, `T02` | `pkgBuildTimelineNodes()` |
| **C10** | Map Routes, Geo Pins & Coverage | `G02`, `G11`, `G05`, `O01` | `pkgAddOffsetRipple()` |
| **C11** | Product Callouts & Tracked Pointers | `G02`, `G05`, `T09`, `T01` | `pkgAddPointCtrl()` |
| **C12** | UI Notifications, Chat Queues & Screen Cards | `G06`, `P01`, `P02`, `G10` | `pkgFollowDelayExpr()` |

---

## Category Specifications

### [C07] Animated Comparison Tables & Spec Grids
- **Anti-Slop Data Discipline:**
  - **Strict Column Alignment:** Left-align text/parameter labels; **right-align all numeric columns** (`anchorAlign: "right"`) in a monospace/tabular font (`SourceCodePro` / `Inter`) with identical decimal format (`25.8%` vs `23.1%`, never `25.8%` vs `23%`).
  - **Single Visual Winner:** Keep competing/baseline columns in calm neutral ramp; highlight ONLY the hero product column or key winning row using `Accent Color` (either subtle `10–14%` tinted highlight band or bold accent text + top `2.5px` datum bar). Never color every row a different hue!
  - **Choreography Order (Vox / Apple Keynote):**
    1. Table backdrop & header row (`0.00–0.42s`)
    2. Horizontal hairline row dividers draw smoothly left-to-right (`Trim Paths`, staggered `0.05s` per row)
    3. Row labels & baseline values glide in sequentially (`0.06–0.08s` per row stagger)
    4. Hero column highlight band sweeps down (`0.45–0.85s`) as winning figures roll/lock into focus
- **One-Call Builder:** Use `pkgBuildComparisonTable(compId, opts)` in `lib_packaging.jsx` for pixel-exact column grid alignment, live `Accent Color` skinning, and duration-responsive OUT!

### [C08] Animated Data Charts (Bar / Line / Donut / KPI)
- **Bar Charts (Vox / Economist Standard):**
  - Anchor every bar strictly at its shared baseline (`Size Y: 0 → barH`, `Position Y: baseY - curH / 2`) so bars grow cleanly upward with zero jitter.
  - Value labels (`25.8%`, `1,420`) ride dynamically `12–16px` above the live growing top edge of each bar (`baseY - curH - 14`) while counting up (`T09`).
  - **Zero Rainbow Bars:** All baseline bars share one neutral step; ONLY the 1–2 story-critical bars take `Accent Color`.
  - Use `pkgBuildBarChart(compId, opts)` in `lib_packaging.jsx` for instant baseline-locked bar rigs!
- **Line Graphs:**
  - Plot points via `createPath(pts, [], [], false)` mapped from real min/max data bounds, reveal via `Trim Paths End (0→100%)`, and optionally track an endpoint pearl + callout tag along the tip.
  - Pair with faint horizontal reference gridlines (`1px`, `8–12%` opacity) and quiet muted axis labels.
- **Donut / Radial Arc Gauges:**
  - Full track circle (`14–18%` opacity) + active arc (`Trim Paths End: 0 → pct`, rounded caps `lineCap: 2`) + optional orbital pearl (`G02`) + big centered tabular figure.
- **KPI Stat Cards:** Number + clear label + explicit comparison context (`+18.4% 较上代`, never bare `+18.4%!!`). No decorative mini-sparklines unless backed by real series data.

### [C09] Timelines, Step-by-Step Process Flows & Progress Bars
- **Studio Craft:**
  - Draw the connecting spine left-to-right (`Trim Paths End`), lighting up each milestone node (`G05` ring + core pop) right as the line passes its X coordinate!
  - **Active Focus Rule:** If emphasizing one stage at a time, keep the active node at `100%` opacity + `Accent Color` + `110%` scale while resting/inactive stages sit calm at `45–55%` opacity.
  - For 5+ milestones, parent the entire timeline to `CTRL_Timeline` and pan smoothly horizontally so the active milestone always rests near screen center (`x = 960`).
- **One-Call Builder:** Use `pkgBuildTimelineNodes(compId, opts)` in `lib_packaging.jsx`.

### [C10] Map Routes, Geo Pins & Regional Coverage (Johnny Harris / Vox Craft)
- **Visual Hygiene:**
  - Draw routes as graceful arched Bezier paths (`createPath` with upward arc tangents) — never rigid jagged zigzags unless showing real road geometry.
  - Animate `Trim Paths End (0→100%)`; place `G11` Concentric Offset Ripples (`pkgAddOffsetRipple`) at origin and destination pins on arrival.
  - Give map labels a subtle dark/light backing pill or crisp contrast stroke so city names never vanish over complex terrain or ocean borders.
  - Optional tactile finish: top-level `O01` fine grain (`3–5%`) + optional `12fps`/`24fps` `Posterize Time` on graphic overlays for documentary warmth.

### [C11] Product Callouts & Motion-Tracked Pointers
- **Rig Rules:**
  - Always expose `Target Point` (`ADBE Point Control`, directly linkable to AE Point Tracker / Mocha track!) and `Anchor / Label Point` on `CTRL_Callout`.
  - Offset the connector start to the outer perimeter of the target ring/dot (`R_target`) so the line never cuts inside hollow rings.
  - Choose connector silhouette from the film's World: **45° architectural elbow**, **flowing Bezier S-spline (`G02`)**, or **zero-connector pure floating typography** (`T01`/`T10`).

### [C12] UI Notifications, Chat Bubble Queues & Screen Cards
- **Nested Radius Rule:** `innerRadius = Math.max(2, outerRadius - padding)`. Never put square `0px` buttons inside `20px` rounded cards or vice versa.
- **Upward Queue Push:** When bubble #2 pops in at bottom (`Scale 85% → 100%` + `Opacity 0 → 100%`), bubble #1 smoothly shifts upward by `bubble2Height + gap` (`0.32s` quintic settle) — creating authentic mobile/OS message rhythm!
- **Real Data:** Always use plausible timestamps (`14:28`), names, and metrics — never `[Name]` or `123,456`.
