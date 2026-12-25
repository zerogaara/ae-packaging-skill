---
name: ae-packaging
description: >-
  Design, audit, batch-instantiate, and build high-craft, anti-AI-slop, non-template motion graphics
  packaging in Adobe After Effects (lower thirds, title/chapter cards, callouts, data graphics,
  transition kits, corner bugs, endtags) using the After Effects MCP tools. Decodes real footage
  or copy into bespoke 6-axis art direction and combines modular text/graphic motion primitives so
  every film gets its own silhouette and motion voice while staying live-editable, CJK-safe,
  duration-responsive, and pixel-verified.
---

# AE Packaging (v1.6): 12-Category Engineering, 6-Axis Design Grammar, Reuse-First Cloning, Native FX & Text Animators

This skill sits **above** `after-effects` (which owns MCP tool mechanics, bounded reads, and ExtendScript gotchas). Always load `after-effects` alongside this skill for live AE sessions; do not duplicate its tool rules here.

Core philosophy (incorporating `unslop` by Damir Sokolovsky, CC BY 4.0, extended into a generative 6-axis video packaging system):
- **Guard the craft floor, never cap the creative ceiling.** Hard rules protect typography, optical alignment, editability, anti-slop discipline, and pixel QA. Visual silhouette, materiality, and kinetic voice are **never** picked from a canned 4-template menu — they are synthesized fresh from the film's footage or copy across **6 independent axes**.
- **Anti-silhouette-convergence.** Defaulting to "a rectangular box + straight leader line" is structural slop even if you swap colors. Actively choose across the full container spectrum: **zero-container pure typography**, **curved organic paths & dials**, **tactile stamps/capsules**, **minimal pins**, or **architectural slabs** — whichever authentically serves the film.
- **Quiet chrome, one bright moment.** Video packaging sits *over* moving footage for 3–8 seconds. Keep supporting structure calm; put visual or kinetic richness into **one** unforgettable focal moment.

## Workflow (Follow in Order)

### 0. Load only the modules this request touches
Read from the Module Router below **before** writing any layers or scripts.

### 1. Orient & Triage (New Build vs. Reuse Existing vs. Polish Comp)
- Check project state (`get_project_summary`, `get_house_style`) first. If `house-style.md` exists, honor its palette, type, and motion language so all shots in the same film stay unified.
- **Reuse-first when adding matching items (even for 1–2 items across follow-up prompts):** If the active AE project already contains an approved packaging comp of the same family (e.g., an existing lower third, title card, callout, or corner bug) and the request asks to add another one in that style, **DO NOT** re-run Step 2 + a full 6-Pass `.jsx` build script from scratch. Pick the latest verified comp from `get_project_summary` and clone it via `duplicate_comp({compId, deep: true})` or `pkgBatchInstantiate()` ([scripts/batch_instantiate.jsx](scripts/batch_instantiate.jsx)), changing only the target copy (`set_text`), accent color (`Accent Color`), and `duration` (`set_comp`). Jump to Step 5 (QA Gate) to verify optical fit and safe bounds on the new copy. Only run Steps 2–4 when creating a genuinely new visual style or structurally redesigning the rig.
- **If polishing an existing AE packaging comp**, take one screenshot (`screenshot_frame`) and audit against [references/ae-slop-signs.md](references/ae-slop-signs.md):
  - **Heavy slop** → run full Brief Decoding + 6-Axis Direction + 6-Pass rebuild.
  - **Light slop** → **Polish mode**: preserve brand palette/type/layout; fix only audited flaws.
  - **No slop** → state plainly; offer at most 2–3 exact micro-refinements.

### 2. Decode Input & Synthesize 6-Axis Direction (Before Any Write)
Read [references/brief-to-design.md](references/brief-to-design.md) to decode whatever the user supplied (live footage/stills, copy/script, brand brief, or open prompt) and write a crisp **Direction Brief** (ban empty adjectives: *clean, modern, sleek, minimal, premium*):
1. **Film / Subject:** What this overlays and who watches it (one plain sentence).
2. **Character:** 2–3 concrete words (e.g., *tactile, poetic, unhurried* or *sharp, athletic, punchy*).
3. **World & Palette Source:** Physical material world (or colors sampled directly from supplied footage) setting neutral tint + accent.
4. **Spatial Silhouette (Axis 1):** Explicitly choose container degree (e.g., *zero-container pure type*, *open circular arc*, *tactile stamp + capsule*, *minimal flat placard*). **Never default to box+elbow by habit.**
5. **Motion Voice & Primitives (Axis 5):** Pick 1–2 complementary primitives from the index tables of [references/motion-text.md](references/motion-text.md) and [references/motion-graphics.md](references/motion-graphics.md).
6. **Signature (0 or 1):** At most **one** bespoke micro-motif drawn from the subject's world (or intentionally none for pure cinema).

If the brief has open creative forks and the user didn't say "just build it" / "随便设计", confirm the Direction briefly before building.

### 3. Probe Installed Fonts & Check Commercial Licensing (Mandatory)
After Effects silently falls back on missing PostScript names. Probe fonts first via `pkgProbeFonts()` in [scripts/lib_packaging.jsx](scripts/lib_packaging.jsx) and verify loaded `font` via `get_layer_full` after creation. Read [references/cjk-typography.md](references/cjk-typography.md) whenever CJK text appears.
- **Commercial licensing gate:**
  - **Agent-chosen fonts:** Whenever you pick a typeface unprompted (new designs, captions, lower thirds, HUD/REC overlays, data graphics), restrict strictly to **free commercial open-source licenses** (`SIL OFL`, `Apache 2.0`, `MIT` — e.g., `IBM Plex Sans/Mono`, `Source Han/Sans/Code Pro`, `Roboto/Roboto Mono`, `Noto Sans/Serif`, `Inter`, `B612 Mono`). **Never default to proprietary OS system fonts** (`Consolas`, `Arial`, `Calibri`, `Segoe UI`, `Microsoft YaHei`, `SimHei`, `PingFang`, `SF Pro`, `Helvetica Neue`).
  - **Inherited / unfamiliar fonts:** Check license status against known allow/deny lists and local `.ttf`/`.otf` `name` table metadata (`Copyright`, `License Description`, `Manufacturer`) before adopting. If a legacy template/project font is proprietary or unclear, **flag the licensing risk** and offer 2–3 **installed** free commercial substitutes with matching metrics.
  - **Explicitly user- / client-specified brand fonts:** Do **not** block execution — apply the requested font directly and add only a brief one-time note on first use reminding the user to confirm brand/team license coverage before commercial delivery.

### 4. Build in 6 Strict Passes
Build cleanly in a single `.jsx` script loading `libraries: ["<abs>/scripts/lib_packaging.jsx"]`, ordering design decisions in this sequence:
1. **Grid & Safe Zones:** Snap layout to `4px`/`8px` steps inside 16:9 / 9:16 / 1:1 safe zones (or footage negative space when stills are provided).
2. **Copy & Hierarchy:** Lock realistic copy first; word length dictates sizing, breaks, and timing budget.
3. **Typography & Same-Category Uniformity:** At most 2 families (or 1 CJK + 1 Latin/Mono); build hierarchy through size contrast and luminance, never faux bold/italic. Keep `fontSize` (or matched rendered cap-height pixels when swapping fonts/weights), leading, baseline/safe margin, and casing **strictly uniform across every item in the same semantic category** (*Corner Caption* vs. *Speaker Lower Third* vs. *Hero/Chapter Title* vs. *3D/Spatial Callout* vs. *HUD/REC*). Wrap long copy onto a new line rather than silently shrinking one item's size to fit. When the user modifies font size/style on **only one comp or a subset** of a category, apply that edit immediately without blocking, then append a concise **one-line reminder** noting how many other same-category comps/layers remain un-synced (excluding separate categories like Speaker Lower Thirds) and asking whether to batch-sync once the look is approved.
4. **Color, Surface & Native Layer Effects:** World-tinted neutral ramp or footage-sampled palette, 1 master `Accent Color` wired via `pkgLinkColor()`, legibility verified for both dark and bright backdrops. Freely compose AE's native Effect Parade (`ADBE Drop Shadow`, `CC Light Sweep`, `ADBE Bevel Alpha`, `ADBE Ramp`, `ADBE Glo2`, `ADBE Venetian Blinds`, `ADBE Linear Wipe`, `CC Page Turn`, `ADBE Motion Blur`) per [references/native-effects-cookbook.md](references/native-effects-cookbook.md) whenever materiality, optical lift, or matte-free reveals serve the brief.
5. **Clean Rig & Geometry:** Identity `CTRL_*` null (`anchorPoint == position`), `sourceRectAtTime(tRef, false)` live auto-sizing with max-width guard, distortion-free reveals (no `Scale X` stretching rounded corners), dual-mode `Guide Layer` backdrop (or toggleable `Show Backdrop` canvas for full-frame data slides).
6. **Motion Choreography & Native Text Animators (Last):** Static Hero frame must stand on its own first. Flexibly combine AE's native **Multi-Animator Text Engine** (`Position/Scale/3D Rotation/Skew/Fill Color/Stroke/Blur/Char Offset` + stacked `Range`/`Wiggly`/`Expression` selectors) with graphic/physics primitives from `motion-text.md` / `motion-graphics.md` (via `lib_packaging.jsx` helpers), ensuring responsive `thisComp.duration` OUT timing (or explicit `hold` keyframes) and Motion Blur where appropriate.

### 5. Dual-Loop QA Gate (Mandatory Before Reporting Done)
1. **Property & Stress Audit:** Read back `get_layer_full({include: ["text", "bounds"]})` to confirm exact PostScript fonts, justification, and optical balance (`±2px`); run `pkgStressTestWidth()` on auto-sizing containers; verify zero expression errors.
2. **Visual Audit:** Capture **one `downsample: 2` Hero frame** + **one 6-frame Contact Sheet** (`screenshot_frame({times: [...]})`). Inspect for clipped glyphs, matte leaks, optical imbalance, unwanted grey smudges on transparency, or lingering artifacts on the final OUT frame.
3. **Anti-Slop, Causal Craft & Motion-Detail Gate (Hard Fail Check):** Inspect both the Hero frame and the **mid-entrance motion frames (`0.25–0.85s`)** and verify ALL FIVE checks pass before finishing:
   - *(a) Zero invented filler copy?* No `//` cyber-eyebrows, no unrequested corner coordinates, no fake giant background dates, no decorative side-cards added just to "balance" empty space. Every word on screen must belong strictly to the user's brief (video is NOT a static poster — the footage balances the frame).
   - *(b) Causal Physics Complete (not half-baked)?* Does the mid-entrance motion genuinely embody the brief's physical medium (e.g., wet ink actually coalescing via blur+choke rather than a flat blur fade; mist softening optically without choke; sports showing real directional momentum) matching its Energy Register?
   - *(c) Subtraction Discipline (not overcooked)?* Zero banned effect clichés (no metallic Ramp+Bevel+Sweep title stacks, no colored-stroke + Glo2 esports glow), and every remaining layer/effect earns its keep physically or functionally.
   - *(d) One cohesive focal unit?* Packaging stays tightly grouped (centered, lower-third, or anchored per shot) so an editor can drop it cleanly over footage without 4-corner clutter.
   - *(e) Swap Test passes?* Silhouette, palette, and motion voice belong authentically to this film/copy, not a generic box or template.
   If ANY check fails, **fix and re-render before reporting done**.

### 6. Batch Instantiation & Feeding New Primitives
- **Cloning matching items (1+ cards/speakers/callouts):** Build and verify 1 Hero comp first, then clone via `pkgBatchInstantiate()` ([scripts/batch_instantiate.jsx](scripts/batch_instantiate.jsx)) or `duplicate_comp({deep: true})` — both for 3+ batch creation and for 1–2 single follow-up additions in the same project.
- **Feeding new references:** When the user shares a reference video clip, `.aep` comp, or `.ffx` preset to absorb into the skill, extract its **style-agnostic motion mechanism** into a new Primitive Card in `motion-text.md` / `motion-graphics.md` (never save a rigid full-style template) following the Feeding Protocol in [references/brief-to-design.md](references/brief-to-design.md).

---

## Module Router (Read On Demand)

| When the task involves… | Read |
|---|---|
| Decoding footage/copy into bespoke 6-axis art direction, preventing silhouette convergence, or feeding new references into the skill | [references/brief-to-design.md](references/brief-to-design.md) |
| Picking & implementing kinetic text primitives & Native Multi-Animator Text Engines (`T01–T24`: rack-focus, ink wave, elastic `textIndex`, Per-Char 3D flip, skew-slam, single-layer color wave, hollow-to-fill, char-offset odometer, stacked wave+wiggle, cipher, stretch wipe, path flow, highlighter) | [references/motion-text.md](references/motion-text.md) |
| Composing AE built-in Layer Effects & surface shaders (`E01–E20`: dual-pass shadow elevation, `CC Light Sweep` metallic glint, `Bevel Alpha`, `Ramp`, dual-pass `Glo2` halation, `Venetian Blinds`, `Linear Wipe`, `Page Turn`, `Directional Blur`, `Camera Lens Blur`, Layer-Style equivalents) | [references/native-effects-cookbook.md](references/native-effects-cookbook.md) |
| Picking & implementing graphic/organic/tactile primitives (`G01–G16`: curtain wipe, Bezier spline + pearl, gooey metaball, line boil, concentric offset ripple, tapered/wave stroke, pucker-bloat bloom, zig-zag/wiggle path, wave warp, twist) | [references/motion-graphics.md](references/motion-graphics.md) |
| Adding secondary physics, 3D hinge flips, analog grain, optical prism, whip-pan, lens warp, page peel, or motion echo (`P01–P06`, `O01–O06`) | [references/motion-physics-optics.md](references/motion-physics-optics.md) |
| Auditing an existing comp, removing AI/template tells, checking anti-slop rules | [references/ae-slop-signs.md](references/ae-slop-signs.md) |
| Category engineering for Subtitles/RSVP, Lower Thirds, Title Cards, Corner Bugs/Endtags, Transitions/Split Screens, and Flicker-Free Credits (`C01–C06`) | [references/category-editorial.md](references/category-editorial.md) |
| Category engineering for Animated Tables/PK Grids, Data Charts (Bar/Line/Donut), Timelines, Map Routes, Callouts, and UI Queues (`C07–C12`) | [references/category-data-spatial.md](references/category-data-spatial.md) |
| Micro-SFX audio cue timing beats & general timing budgets | [references/archetypes.md](references/archetypes.md) |
| Chinese/bilingual PostScript fonts, optical alignment, CJK tracking/leading, 16:9 / 9:16 / 1:1 safe zones | [references/cjk-typography.md](references/cjk-typography.md) |
| Engineering identity `CTRL_*` nulls, `sourceRectAtTime`, one-click color wiring, responsive OUT expressions, Protected Regions, `.mogrt` | [references/clean-rig-patterns.md](references/clean-rig-patterns.md) |
| Running `run_jsx` with pre-tested ES3 helpers & primitive builders | [scripts/lib_packaging.jsx](scripts/lib_packaging.jsx) |
| Batch-instantiating multiple comps from a verified Hero template + JSON list | [scripts/batch_instantiate.jsx](scripts/batch_instantiate.jsx) |
