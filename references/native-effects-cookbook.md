# Native AE Layer Effects & Surface Cookbook (v1.5)

Use After Effects' **built-in Effect Parade (`ADBE Effect Parade`)** flexibly on text layers, shape layers, and precomps to achieve real optical depth, surface materiality, matte-free reveals, and kinetic distortion **without** third-party plugins or excessive duplicate layers.

> **Anti-Slop Restraint Rule (Mandatory — Read Before Adding Any Effect):**
> Native effects are **surgical material/optical tools**, NOT a checklist to pile onto one comp.
> 1. **Effect Budget:** Max **1–2 subtle native effects per hero element**. Every effect must have a real physical or camera justification from the film's World.
> 2. **Banned Cliché Stacks:** NEVER stack `ADBE Ramp` + `ADBE Bevel Alpha` + `CC Light Sweep` on centered headline text (2018 corporate-promo slop), and NEVER combine saturated colored text stroke + `ADBE Glo2` outer glow on dark charcoal (esports/AI-launch slop).
> 3. **Static First:** The frame must already look like a designed poster with **zero effects** before you add a single effect.

> **Important AE ExtendScript Rule (`ADBE Layer Styles` vs. Effect Parade):**
> AE's Photoshop-style `ADBE Layer Styles` sub-groups (`dropShadow/enabled`, `bevelEmboss/enabled`, `gradientFill/enabled`, `frameFX/enabled`) are hidden by default and **cannot** be enabled programmatically via ExtendScript (`canSetEnabled == false`; setting child values throws *"property or parent is hidden"*).
> **Always use the verified, GPU-accelerated native `ADBE Effect Parade` equivalents below** — they are 100% scriptable, keyframeable, expression-linkable to `CTRL_*`, and freely reorderable in the render stack.

---

## Quick Index (All `matchName`s Empirically Verified in Live AE)

| ID | Recipe Name | Native `matchName`(s) | Best Visual Role |
|---|---|---|---|
| **E01** | Dual-Pass Optical Elevation Shadow | `ADBE Drop Shadow` × 2 | Crisp contact AO + wide soft float on cards, stickers, titles |
| **E02** | Metallic / Glass Specular Glint | `CC Light Sweep` | Moving specular reflection across brushed metal, glass, or titles |
| **E03** | Tactile Rim Bevel | `ADBE Bevel Alpha` | Brushed titanium, ceramic pill, stamped enamel badge edge |
| **E04** | Non-Destructive Text/Shape Gradient | `ADBE Ramp` | Metallic silver, iridescent, or duotone sheen on live text |
| **E05** | Dual-Pass Cinema Optical Halation | `ADBE Glo2` × 2 | Controlled tight core + wide soft bloom (anti-slop glow!) |
| **E06** | Liquid Glass / Surface Refraction | `CC Glass` / `CC Plastic` / `ADBE Displacement Map` | Frosted glass panels, water distortion, glossy liquid badges |
| **E07** | Architectural Cast Shadow | `ADBE Radial Shadow` | Directional raking light shadow for brutalist/editorial cards |
| **E08** | Matte-Free Feathered Wipe | `ADBE Linear Wipe` | Clean directional wipe on text/shapes without extra matte layers |
| **E09** | Louver / Blind Shutter Reveal | `ADBE Venetian Blinds` | Architectural Venetian-slat reveal for tech, luxury, fashion titles |
| **E10** | Radar / Dial Radial Sweep | `ADBE Radial Wipe` | Circular gauges, countdown rings, botanical dials |
| **E11** | Editorial Magazine Corner Peel | `CC Page Turn` | Zine, documentary, print-editorial card/photo entrance & exit |
| **E12** | Pixel-Matrix / Halftone Resolve | `ADBE Mosaic` / `CC Ball Action` | Tech decode, retro LCD, particle-dot assembly |
| **E13** | Anisotropic Whip-Pan Motion Blur | `ADBE Motion Blur` *(Directional Blur!)* | Directional speed-smear burst during fast linear slides |
| **E14** | True Bokeh Optical Rack-Focus | `ADBE Camera Lens Blur` | Shallow-DoF cinema lens pull on titles & background plates |
| **E15** | Zoom Impact Blur Punch | `CC Radial Fast Blur` | High-energy sports / product-drop punch-in |
| **E16** | Elastic Whip-Skew & Bend | `CC Slant` / `CC Bend It` | Snappy inertial shear or rubber bend on cards & icons |
| **E17** | In-Stack Effect Transform | `ADBE Geometry2` *(Transform)* | Animate position/scale/skew *between* effects with independent Shutter Angle |
| **E18** | Sticker / Die-Cut Alpha Outline | `ADBE Minimax` + `ADBE Fill` | Expand alpha silhouette cleanly for comic/zine die-cut borders |
| **E19** | Risograph / Duotone Print Pass | `ADBE Tritone` + `ADBE Posterize` + `ADBE Noise` | Editorial print / analog documentary unified surface finish |
| **E20** | Optical Lens & Typography Warp | `ADBE Bulge` / `ADBE MESH WARP` / `CC Lens` | CRT screen curve, kinetic poster stretch, energetic lens punch |

---

## Layer Style → Native Effect Parade Equivalents

| Designer Wants (Layer Style) | Use Native Effect Parade Equivalent | Key Advantage |
|---|---|---|
| **Drop Shadow** | `ADBE Drop Shadow` × 2 (`pkgAddSoftElevation`) | Two-layer AO + soft shadow; zero hidden-property crash |
| **Bevel & Emboss** | `ADBE Bevel Alpha` (`pkgAddBevelRim`) | Crisp alpha-edge highlight; animatable light angle |
| **Outer Glow** | `ADBE Glo2` × 2 (`pkgAddOpticalGlow`) | Physically plausible core + halation; never cheap neon |
| **Gradient Overlay** | `ADBE Ramp` (`pkgAddRamp`) | Live editable text stays 100% vector & crisp |
| **Color Overlay** | `ADBE Fill` (`pkgLinkColor`) | One-click `CTRL_*` color skinning |
| **Satin / Specular Sheen** | `CC Light Sweep` (`pkgAddLightSweep`) | Animatable directional metallic/glass highlight roll |
| **Inner / Outer Die-Cut Stroke** | Text Animator `ADBE Text Stroke Width` / Shape Stroke / `ADBE Minimax` | Resolution-independent vector stroke |

---

## Verified Parameter Recipes (Copy-Safe in ES3 `run_jsx`)

### E01 · Dual-Pass Optical Elevation (`pkgAddSoftElevation`)
A single harsh `Drop Shadow` looks dated. Stack **two** `ADBE Drop Shadow` effects on cards, badges, or elevated titles:
- **Pass 1 (Tight Contact AO):** `Opacity: 115` (out of 255 ≈ 45%), `Direction: 180°`, `Distance: 4`, `Softness: 10`, color tinted to world shadow (never pure `#000000` over warm paper — use `#1F1A14`!).
- **Pass 2 (Wide Ambient Lift):** `Opacity: 56` (≈ 22%), `Direction: 180°`, `Distance: 20`, `Softness: 46`.
- Param matchNames: `-0001` Shadow Color (`[r,g,b,1]`), `-0002` Opacity (`0..255`), `-0003` Direction, `-0004` Distance, `-0005` Softness, `-0006` Shadow Only.

### E02 · Metallic / Glass Specular Glint (`pkgAddLightSweep`)
Creates an authentic luxury/industrial light roll across live text, logos, or chamfered badges:
- MatchName: `CC Light Sweep`
- Params: `-0001` Center (`[x, y]` animated diagonally left→right via `pkgResponsiveVec2Expr` or single-pass sweep), `-0002` Direction (`-32°`), `-0003` Shape (`1` = Linear, `2` = Smooth, `3` = Sharp), `-0004` Width (`55–90`), `-0005` Sweep Intensity (`22–42`, keep restrained!), `-0006` Edge Intensity (`35–65` catches letter edges beautifully!), `-0007` Edge Thickness (`1.2`), `-0008` Light Color (`[r,g,b,1]`), `-0009` Light Reception (`1` = Add, `2` = Composite, `3` = Cutout).

### E03 · Tactile Rim Bevel (`pkgAddBevelRim`)
- MatchName: `ADBE Bevel Alpha`
- Params: `-0001` Edge Thickness (`1.5–3.5px` — never > 5px or it looks like 1998 WordArt!), `-0002` Light Angle (`-45°`), `-0003` Light Color (`[1,1,1,1]` or warm highlight), `-0004` Light Intensity (`0.45–0.75`).
- Pro combo: `ADBE Ramp` (brushed silver/gold) → `ADBE Bevel Alpha` (`2.2px`) → `CC Light Sweep` → `ADBE Drop Shadow` × 2.

### E05 · Anti-Slop Dual-Pass Optical Halation (`pkgAddOpticalGlow`)
Single-pass AE Glow creates harsh, muddy neon halos. Use **two calibrated `ADBE Glo2` passes**:
- **Pass 1 (Tight Core):** `Glow Threshold: 72%`, `Glow Radius: 14`, `Glow Intensity: 0.45`, `Composite Original: 2` (On Top), `Glow Operation: 2` (Add / Screen).
- **Pass 2 (Wide Atmospheric Halation):** `Glow Threshold: 82%`, `Glow Radius: 78`, `Glow Intensity: 0.22`, `Composite Original: 2`.
- Param matchNames: `-0001` Glow Based On, `-0002` Glow Threshold, `-0003` Glow Radius, `-0004` Glow Intensity, `-0005` Composite Original, `-0006` Glow Operation.
- **Anti-Slop Guard:** Keep combined glow strictly subordinate to crisp foreground typography; never let glow smear thin CJK strokes (< 20px font size).

### E09 · Architectural Louver Shutter (`pkgAddVenetianReveal`)
- MatchName: `ADBE Venetian Blinds`
- Params: `-0001` Transition Completion (`100 → 0 → 100` via `pkgResponsiveScalarExpr`), `-0002` Direction (`0°` vertical slats or `90°` horizontal slats or `45°` editorial diagonal), `-0003` Width (`14–28px`), `-0004` Feather (`0–4px`).
- Works directly on text layers, image cards, and precomps with zero track-matte overhead!

### E13 · Anisotropic Directional Whip-Pan (`pkgAddDirectionalWhip`)
- MatchName: **`ADBE Motion Blur`** *(critical gotcha: AE's "Directional Blur" effect is `ADBE Motion Blur`, NOT `ADBE Directional Blur`!)*
- Params: `-0001` Direction (degrees: `90` for horizontal whip, `0` for vertical slam), `-0002` Blur Length (`0 → 36 → 0` peaked at max velocity of entrance/exit!).

### E17 · In-Stack `ADBE Geometry2` (Transform Effect)
- When you apply `ADBE Linear Wipe` or `ADBE Venetian Blinds` on a layer, placing `ADBE Geometry2` **before** the wipe lets the layer slide *inside* its own static clip boundary — eliminating the need for a separate Track Matte shape layer!
- Also supports independent `Shutter Angle` (`0–360°`) even when Comp Motion Blur is off.

---

## Stacking Order Rules (Avoid Muddy Renders)
Always order effects top-to-bottom in `ADBE Effect Parade` in physical rendering order:
1. **Color / Fill / Texture Base:** `ADBE Fill`, `ADBE Ramp`, `ADBE Tritone`
2. **Geometry / Warp / Matte-Free Wipe:** `ADBE Geometry2`, `CC Slant`, `ADBE Turbulent Displace`, `ADBE Linear Wipe`, `ADBE Venetian Blinds`, `CC Page Turn`
3. **Edge & Surface Shading:** `ADBE Bevel Alpha`, `CC Glass`, `CC Light Sweep`, `ADBE Roughen Edges`
4. **Optical Blur & Halation:** `ADBE Motion Blur`, `ADBE Camera Lens Blur`, `ADBE Glo2` (Pass 1 → Pass 2)
5. **Spatial Separation (Last):** `ADBE Drop Shadow` (Pass 1 AO → Pass 2 Soft Lift), `ADBE Radial Shadow`
6. **Time Quantization (Very Last if stylized):** `ADBE Posterize Time` (e.g. 12fps stop-motion)
