# Signs of AE Packaging Slop (Audit & Fix Table)

Run this audit on existing AE comps before editing, and as a self-check before finalizing any new build. Each line pairs an AI/template tell with its exact After Effects fix.

*(Adapted from `unslop` by Damir Sokolovsky, CC BY 4.0, extended for After Effects broadcast and commercial motion packaging.)*

## Surfaces, Color & Light
- Purple-to-blue or cyan-to-magenta cyber gradients on cards or text → One world-tinted neutral ramp (`#1A1D24` → `#111319` for dark, `#F6F4EF` → `#ECE9E1` for light) + **one** deliberate accent color
- Gradient Fill / Gradient Ramp on headline text → Solid warm/cool off-white (`#F5F3EE` or `#F2F4F8`) on dark plates, deep ink (`#15171C`) on light plates
- **Envato 2018 Metallic Trifecta (`ADBE Ramp` + `ADBE Bevel Alpha` + `CC Light Sweep` stacked on centered text)** → Delete the stack; earn materiality through typography, world-tinted solid color, and lighting restraint. Use `CC Light Sweep` or `Bevel Alpha` ONLY as a surgical micro-accent on an authentic hardware/luxury emblem, never as default title seasoning
- Crushed `Deep Glow` / heavy colored outer glow on every layer, OR **bold white text + saturated colored stroke + outer `ADBE Glo2` glow on dark charcoal (esports/AI-launch tell)** → Remove glow and colored outline; use solid typography, clean negative space, or subtle single-layer color contrast
- **Effect-Stack Show-Off (piling 4+ effects onto one layer just because they exist)** → Hard budget: **max 1–2 subtle native effects per hero element**. Every effect must answer *"what physical material or optical lens behavior in this film's World causes this?"* — if none, delete it
- Heavy neon borders (`3px+`, 100% saturated stroke) → Quiet `1–1.5px` hairline stroke using the text neutral at `8–18%` opacity
- Colored drop shadows or harsh black default Drop Shadow (`Opacity 75%, Distance 5, Softness 5`) → Dedicated blurred dark shape plate (`ADBE Gaussian Blur 2`, Blurriness `32–48`, Repeat Edge Pixels `0`, Opacity `35–52%`)
- Semi-transparent plate too weak over bright/busy footage (`Opacity < 72%`) → Raise plate opacity to `84–94%` or add a soft local scrim so legibility survives any cut
- Random blurred blobs, floating orbs, cyber grids, or HUD telemetry filler behind text → Delete every shape that carries no real information

## Typography & Copy
- Default system fallback (SimSun / Arial / unverified font name) → Probe installed fonts with `pkgProbeFonts()` and read back `text.font` via `get_layer_full`
- Faux Bold / Faux Italic turned on for CJK fonts → Turn off; choose a real font weight (`SemiBold` / `Medium` / `Regular`)
- Weight 800–900 everywhere (shouty hierarchy) → Use `Medium` / `SemiBold` for titles and `Regular` for subtitles; create hierarchy via **size ratio (1.8x–2.2x)** and **luminance contrast**
- Mixed or jittering numbers in counters (`$48,210` next to `$124,860.4`, proportional font jumping left/right during count-up) → Use a monospace or tabular-figure font (`Inter`, `Source Code Pro`) and consistent decimal formatting
- Exclamation marks (`!`, `!!`), hype filler (`Revolutionary`, `AI-Powered`, `重磅来袭！`), or trailing periods on short lower-third labels → Plain, specific nouns; no trailing periods on titles/subtitles
- Unmotivated wide-tracked uppercase labels stamped above every element, especially **cyber-corporate `//` eyebrows or fake index pills (`PRECISION // 2026`, `SERIES X // LAUNCH`, `INSIGHT · 01`)** → **HARD BAN.** Never stamp decorative English tags above a headline.
- **Poster-Balance Filler Text (inventing unrequested corner metadata, giant background dates like `09.18`, fake coordinates, chapter numbers, or decorative side-cards just to "balance" empty 16:9 space)** → **HARD BAN ("Video Is Not a Poster").** In real film editing, the **footage** balances the frame — NOT invented filler copy. Render **ONLY** the copy the user/brief actually provided, grouped into **one cohesive focal unit** (centered, lower-third, or anchored as the shot requires). Never scatter unrequested decorative text across empty corners.
- **Note on Centered vs. Asymmetric Framing:** Clean centered titles and focused single-unit graphics are **100% valid** in video packaging when styled with restraint and real craft. Never break a clean centered title into scattered 4-corner poster clutter just to avoid symmetry.

## Layout, Spacing & Geometry
- Arbitrary pixel gaps (`13px` top pad, `29px` bottom pad, off-axis icons) → Snap to a `4px`/`8px` grid; match optical top and bottom padding within `1–2px` using measured `sourceRect` bounds
- Elements bleeding outside title-safe or buried under 9:16 social UI (TikTok/Douyin caption & right-side like bar) → Place inside verified safe margins (see `cjk-typography.md`)
- Scaling a rounded rectangle on `Scale X` to animate card reveal (stretches corner radius and left/right stroke width) → Animate Rectangle `Size` (with expression-locked left edge) or use an Alpha Track Matte
- Concentric/nested rounded rectangles using the same corner radius (`innerR == outerR`) → Apply nested radius math: `innerRadius = Math.max(2, outerRadius - gap)`
- Two shapes butted edge-to-edge showing a 1px anti-aliased seam while moving → Overlap the background shape `4–12px` underneath the foreground spine/edge
- Unmasked text popping on or sliding in visibly across the open footage → Clip every sliding text line with its own tight Alpha Track Matte (`MATTE_*`)

## Motion & Easing
- Uniform default `Easy Ease (33% / 33%)` across all keyframes (feels sluggish and floaty) → Use asymmetric curves: snappy launch + silky settle on IN (`Out 16% / In 88%`), crisper accelerated exit on OUT (`Out 78% / In 22%`)
- Drift or slight bowing during a static reading hold between two equal bezier keyframes → Set `out: "hold"` on the arrival key and `in: "hold"` on the exit-start key
- Everything flying in simultaneously from 4 different directions → One unified directional grammar (e.g., spine anchors vertically, card unfolds rightward, text rises softly inside masks) with `2–4` frame stagger
- Unmotivated looping motion (`wiggle()`, bouncy elastic overshoot on serious corporate/documentary pieces, pulsing badges) → Static hold or ultra-subtle `<= 12%` ambient luminance breath only when earned by the World
- OUT slower than IN, or lingering ghost pixels on the final frame → Make OUT `20–30%` snappier than IN, retract in reverse hierarchy order, and verify `0%` opacity / clean alpha before comp end

## Engineering & Handover
- Hardcoded static card widths that break the moment a client changes a 4-character name to a 10-character name → Drive width dynamically with `sourceRectAtTime(tRef, false)` locked to a resting hold time
- Multiple scattered layers with no master controller → Parent every packaging layer to one identity `CTRL_*` null (`anchorPoint == position`) with clearly named Sliders/Colors
- Preview dark background rendered into the final export (opaque black box over footage) → Mark preview backdrop as `guideLayer: true` and `locked: true`
- Effect parameters addressed by English display names (`"Blurriness"`) → Always address by `matchName` (`"ADBE Gaussian Blur 2-0001"`)

## Template Look Check (After Removing Slop)
These are not obvious slop, but they are what an over-sanitized piece falls back to when no real art direction was made:
- Pure neutral `#161616` card + pure `#FFFFFF` text + `Inter` on a warm documentary or craft brand → Tint the neutral ramp toward the film's World and pick a typeface with matching voice (e.g., serif headline + grotesque subtitle)
- Swap Test fails: changing the title/speaker to a completely different industry still fits with zero friction → Sharpen the World tint, typography pairing, and the one Signature motif
