# Graphic, Shape & Tactile Motion Primitives (`motion-graphics.md` — 16 Primitives)

Style-agnostic, production-verified After Effects shape, path, fluid, and tactile animation building blocks. Scan the index first and read ONLY the 1–2 cards matching your 6-Axis Direction.

## Quick Index (G01–G16)

| ID | Primitive Name | Kinetic Feel / Trigger Tags | Helper in `lib_packaging.jsx` |
|---|---|---|---|
| **G01** | Two-Stage Curtain Wipe (`Lead / Trail`) | Swiss flat, fashion, crisp editorial, broadcast | Pattern below |
| **G02** | Flowing Bezier S-Spline + Orbital Pearl | Botanical, skincare, coffee, organic lifestyle | Pattern below |
| **G03** | Gooey Liquid Metaball Merge / Split | Beverage, youth, soft polymer, playful UI | `pkgAddGooeyPass()` |
| **G04** | Hand-Drawn Line Boil (`8fps`) | Indie, artisanal, craft food, zine, warm story | `pkgAddBoilLine()` |
| **G05** | Trim-Drawn Ring + Damped Micro-Spring Dot | Precision, tactile anchor, flat minimalist | `pkgDampedSpringScaleExpr()` |
| **G06** | Auto-Sizing Full-Rounded Capsule Pill | Friendly, lifestyle, modern social, soft badge | Pattern below |
| **G07** | Geometric Blind / Repeater Slices | Architecture, energetic commercial, match-cut | Pattern below |
| **G08** | Tactile Stamp / Paper Tooth Impression | Cultural seal, podcast, editorial collage, craft | `pkgAddTactileEdge()` |
| **G09** | Staggered Data Bars & Acoustic Wave Ticks | Audio, energy, finance, live telemetry | Pattern below |
| **G10** | Optical Glass Sheen / Refraction Sweep | Hardware, watch, flagship phone, clean studio | Pattern below |
| **G11** | Concentric Outline Ripple / Topographic Echo | Radar, sound pulse, botanical rings, retro echo | `pkgAddOffsetRipple()` |
| **G12** | Calligraphic Tapered & Wave Ribbon | Ink brush, ribbon flourish, beauty, luxury flow | Pattern below |
| **G13** | Organic Petal Bloom / Starburst Morph | Floral, beauty, celebration, dynamic icon pop | `pkgAddPuckerBloat()` |
| **G14** | Procedural Sine Wave & Sketchy Squiggle Path | Audio wave, hand-drawn underline, energetic line | `pkgAddWigglePath()` |
| **G15** | Kinetic Silk / Flag Wave Banner | Textile, fashion, liquid tape, breezy summer | `pkgAddWaveWarp()` |
| **G16** | Spiral Twist & Dynamic Round-Corner Morph | Playful morph, geometric badge, logo sting | Pattern below |

---

## Primitive Cards

### [G01] Two-Stage Curtain Wipe (`Lead / Trail`)
- **Tags:** Swiss flat, fashion, media column, zero-shadow crisp graphic.
- **Mechanism:** An accent color ribbon sweeps ahead (`Lead`), while a trailing edge (`Trail`) chases right behind it — painting the underlying plate into view and tapering to `0px` at the far edge (leaving only a `3px` accent pin).
- **AE Recipe:** Two Sliders (`Curtain Lead`, `Curtain Trail`) driven by `pkgResponsiveScalarExpr` offset by `0.10s`. Plate `Size = [fullW * rTrail, H]`; Curtain `Size = [fullW * Math.abs(rLead - rTrail), H]`, `Position = [x0 + fullW * (rLead + rTrail) / 2, yc]`.
- **Timing:** Lead `0.24–0.58s` (quintic), Trail `0.34–0.82s` (quintic).
- **Don't:** Keep roundness `0–2px` so the curtain meets the plate with zero corner gap.

### [G02] Flowing Bezier S-Spline + Orbital Pearl
- **Tags:** Botanical, fragrance, coffee, tea, wellness, organic luxury.
- **Mechanism:** Curved Bezier thread with real tangent handles grows smoothly from subject to an open circular dial; a small pearl orbits along the exact tip of the radial progress arc.
- **AE Recipe:** `createPath([pStart, pEnd], [[0,0], tIn], [tOut, [0,0]], false)` + `Trim End`. Pearl position on AE Ellipse (starts 12 o'clock `-PI/2`, clockwise): `ang = -Math.PI/2 + (pct/100)*Math.PI*2; [cx + Math.cos(ang)*R, cy + Math.sin(ang)*R]`.
- **Timing:** Spline `0.08–0.48s`, Arc + pearl `0.28–1.12s`.
- **Don't:** Always offset `pStart` to the anchor's outer perimeter so the line never cuts inside the anchor dot.

### [G03] Gooey Liquid Metaball Merge / Split
- **Tags:** Beverage, cosmetics, playful SaaS, energetic social, soft polymer.
- **Mechanism:** Separate shape groups moving apart inside one Shape Layer stretch and snap like liquid droplets via alpha blur + sharp choke threshold.
- **AE Recipe:** Put moving shapes inside **one Shape Layer**, then call `pkgAddGooeyPass(compId, layerId, 16, 12)` (`ADBE Gaussian Blur 2` + `ADBE Simple Choker-0002`). For even crisper edges, swap Simple Choker for `ADBE Matte Choker` (Gray Level Softness near `0`).
- **Timing:** Separation `0.35–0.55s`.
- **Don't:** Never put crisp text inside the Gooey layer — choke eats fine strokes; place text cleanly above.

### [G04] Hand-Drawn Line Boil (`8fps`)
- **Tags:** Artisanal, indie documentary, cafe/bakery, editorial zine, warm story.
- **Mechanism:** Gives vector outlines, underlines, or hand-drawn shapes a living traditional cel-animation boil quantized to `8fps`.
- **AE Recipe:** `pkgAddBoilLine(compId, layerId, 8, 22, 8)` (`ADBE Turbulent Displace` Amount `8`, Size `22`, Random Seed `-0010` expression `posterizeTime(8); time * 100;`).
- **Timing:** Continuous boil at `6–8fps`.
- **Don't:** Keep `Amount` subtle (`4–12`) and disable Motion Blur on boiled layers.

### [G05] Trim-Drawn Ring + Damped Micro-Spring Dot
- **Tags:** Flat minimalist, clean UI, precision anchor, tactile snap.
- **Mechanism:** Core dot snaps in with one tightly damped micro-overshoot (`0 → 114% → 100%`) while the enclosing ring traces closed via `Trim Paths` + `-90° → 0°` rotation.
- **AE Recipe:** `pkgDampedSpringScaleExpr(0, 0.36, 0.22, 16, 26, 14)` on Core scale + `pkgResponsiveScalarExpr` on Ring `Trim End` & `Rotation`.
- **Timing:** Total lock-in `<= 0.34s`.
- **Don't:** Keep overshoot `<= 18%` and decay `>= 12`.

### [G06] Auto-Sizing Full-Rounded Capsule Pill
- **Tags:** Lifestyle, boutique, modern social, friendly tag.
- **Mechanism:** Pill (`roundness = H / 2`) blooms smoothly from a circle `[H, H]` out to its live text width without ever distorting its semicircular end caps.
- **AE Recipe:** `Rect.Roundness = H / 2`; `Rect.Size = [Math.max(H, (txtW + 28) * reveal), H]`; `Position = [x0 + curW / 2, y0]`.
- **Timing:** `0.36–0.48s` quartic ease-out.
- **Don't:** Never animate a pill via `Transform.Scale X` (squashes end caps).

### [G07] Geometric Blind / Repeater Slices
- **Tags:** Architecture, energetic commercial, sports, modern transition.
- **Mechanism:** Parallel bars or slatted stripes reveal a headline or bridge two shots cleanly.
- **AE Recipe:** Shape Layer `Repeater` (`copies: N`, `position: [pitch, 0]`, animated rect width `0 → pitch + 1`) as Track Matte, OR `ADBE Venetian Blinds` (`Transition Completion 100 → 0`).
- **Timing:** Transition `0.55–0.80s`.
- **Don't:** Overlap closed bar widths by `+1px` so anti-aliased hairline seams never flicker.

### [G08] Tactile Stamp / Paper Tooth Impression
- **Tags:** Cultural seal, tea/wine, podcast, magazine cutout, retro craft.
- **Mechanism:** Flat seal, tilted badge, or cutout placard lands like a physical ink stamp (`126% → 98% → 100%`) with subtle letterpress paper edge tooth.
- **AE Recipe:** `pkgAddTactileEdge(compId, layerId, 2.5, 4.5, 35)` (`ADBE Roughen Edges`) paired with fast `0.16s` slam-in.
- **Timing:** Fast decisive landing (`0.14–0.20s`), rock-steady hold.
- **Don't:** Keep `Border <= 3.5` on badges/text so fine details stay legible.

### [G09] Staggered Data Bars & Acoustic Wave Ticks
- **Tags:** Audio, energy, finance, hardware comparison, live rhythm.
- **Mechanism:** Row of slim vertical ticks or horizontal bars grows sequentially from a shared baseline with `0.03–0.05s` stagger.
- **AE Recipe:** Anchor each bar at its baseline (`Position = [x, baseY - h/2]`, `Size = [w, h]`); for subtle live audio ticks modulate height with `Math.sin(time * 5 + idx * 1.1)`.
- **Timing:** `0.38–0.50s` quartic per bar.
- **Don't:** Never color every bar a different rainbow hue — keep bars neutral and highlight ONLY the 1 hero bar in `Accent Color`.

### [G10] Optical Glass Sheen / Refraction Sweep
- **Tags:** Flagship hardware, automotive, watch, translucent UI glass.
- **Mechanism:** Soft diagonal specular sheen glides **once** across a surface right as it settles, conveying physical glass/metal finish without neon glow.
- **AE Recipe:** Diagonal closed path filled `#F6E2C4` or `#FFFFFF`, blurred `40–48px` (`Repeat Edge Pixels = 0`), `SCREEN` at `12–16%`, Alpha-matted to plate. Optional frosted refraction: Adjustment Layer with `Gaussian Blur 20` + `ADBE Displacement Map`.
- **Timing:** Single pass `0.75–0.95s`.
- **Don't:** Never loop sheen endlessly on static lower thirds.

### [G11] Concentric Outline Ripple / Topographic Echo (`Offset Paths`)
- **Tags:** Sonar, acoustic pulse, botanical contour map, retro graphic echo.
- **Mechanism:** Procedurally expands multiple parallel outline rings outward from any circle, pill, or custom vector shape without duplicating layers.
- **AE Recipe:** Call `pkgAddOffsetRipple(compId, layerId, ["Contents", groupName, "Contents"], copies, amount, copyOffset)` (`ADBE Vector Filter - Offset`: `Copies = 3–5`, `Copy Offset = 12–18`, animate `Amount` `0 → 24` while fading stroke opacity).
- **Timing:** Single expanding pulse `0.55–0.85s` on entry (or calm static contour lines at `12–18%` opacity).
- **Don't:** Keep stroke width thin (`1–1.25px`) and opacity stepped low so contours stay airy.

### [G12] Calligraphic Tapered & Wave Ribbon (`Stroke Taper` & `Stroke Wave`)
- **Tags:** Beauty, calligraphy, silk ribbon, organic flourish, hand-drawn underline.
- **Mechanism:** Turns any simple Bezier path into a variable-width brush stroke or gently undulating silk ribbon natively inside the Shape Stroke group.
- **AE Recipe:** Inside a Stroke (`ADBE Vector Graphic - Stroke`), configure `ADBE Vector Stroke Taper` (`Start Length 30–60%`, `End Length 40–80%`, `Start Ease`/`End Ease`) and optionally `ADBE Vector Stroke Wave` (`Amount 15–35%`, `Wavelength 60–120`, animate `Phase`), then reveal with `Trim Paths`!
- **Timing:** `0.45–0.75s` sweeping draw.
- **Don't:** Taper requires `Stroke Width >= 4px` to read visually; never apply to `1px` technical hairlines.

### [G13] Organic Petal Bloom / Starburst Morph (`Pucker & Bloat`)
- **Tags:** Floral, fragrance, lifestyle badge, festive emblem, organic morph.
- **Mechanism:** Smoothly morphs a plain circle, square, or polygon into a four-petal flower (`+Bloat`) or crisp architectural starburst (`-Pucker`) via a single numeric property.
- **AE Recipe:** Call `pkgAddPuckerBloat(compId, layerId, ["Contents", groupName, "Contents"], amount)` (`ADBE Vector Filter - PB`: animate `ADBE Vector PuckerBloat Amount` e.g. `0 → +45` for soft blossom or `0 → -35` for star).
- **Timing:** `0.45–0.70s` quartic morph paired with subtle `45°` rotation.
- **Don't:** Keep `Amount` within `-45` to `+60` — extreme values invert paths into messy self-intersections.

### [G14] Procedural Sine Wave & Sketchy Squiggle Path (`Zig Zag` & `Wiggle Paths`)
- **Tags:** Audio wave, editorial underline, playful accent, hand-drawn diagram.
- **Mechanism:** Converts a single 2-point straight path into a smooth mathematical sine wave (`Zig Zag` Smooth) or an animated hand-sketched living line (`Wiggle Paths`).
- **AE Recipe:**
  - Smooth sine wave: add `ADBE Vector Filter - Zigzag` (`Points = 2` Smooth, `Size = 6–12`, `Detail = 5–9`) + `Trim Paths`.
  - Sketchy living line: call `pkgAddWigglePath(compId, layerId, ["Contents", groupName, "Contents"], 4, 8, 6)` (`ADBE Vector Filter - Roughen`: `Size = 3–6`, `Detail = 6–12`, `Wiggles/Second = 4–8`).
- **Timing:** Reveal via `Trim Paths` `0.40–0.65s`.
- **Don't:** Set `Wiggles/Second = 0` when you want a static organic hand-drawn line (zero jitter distraction during long reading holds!).

### [G15] Kinetic Silk / Flag Wave Banner (`ADBE Wave Warp`)
- **Tags:** Fashion, summer beverage, festival ribbon, breezy lifestyle title.
- **Mechanism:** Gives a flat ticker ribbon or floating badge a soft, continuous wind/silk undulation with one pinned anchor edge.
- **AE Recipe:** Call `pkgAddWaveWarp(compId, layerId, 6, 180, 90, 0.8, 1)` (`ADBE Wave Warp`: `Height = 4–10`, `Width = 140–240`, `Speed = 0.6–1.2`, `Pinning = Left Edge` or `None`).
- **Timing:** Gentle continuous ripple (`Speed <= 1.2`).
- **Don't:** Keep `Wave Height <= 10px` on text banners so readability never degrades.

### [G16] Spiral Twist & Dynamic Round-Corner Morph (`Twist` & `Round Corners`)
- **Tags:** Playful icon, geometric logo reveal, modern brand badge.
- **Mechanism:** Twists geometric polygons/stripes into a crisp vortex (`ADBE Vector Filter - Twist`) or dynamically rounds sharp custom polygon vertices (`ADBE Vector Filter - RC`) during an entrance morph.
- **AE Recipe:** Add `ADBE Vector Filter - Twist` (`Angle: 120 → 0` into rest!) or `ADBE Vector Filter - RC` (`Radius: 0 → 16` turning a sharp diamond into a soft pebble).
- **Timing:** `0.40–0.60s` quartic settle.
- **Don't:** Always resolve `Twist Angle` cleanly to `0°` at rest if text sits inside the shape.
