# Clean Rig & Responsive Expression Patterns (v1.1)

Engineering standards that make every AE packaging comp live-editable, skinnable in one click, duration-responsive, distortion-free, and safe to hand off to editors or export as `.mogrt`.

---

## 1. Identity Master Controller (`CTRL_*`)

Always place a Null layer at index 1 (`CTRL_<Type>`, label `11` Orange) with **`Anchor Point == Position`** placed at the packaging's natural pivot (e.g., `[128, 890]` for a bottom-left lower third, or `[960, 540]` for a centered title card).

Why this works:
- In AE parenting math: `childWorld = parentPos + (childPos - parentAnchor) * parentScale`.
- When `parentAnchor == parentPos` and `parentScale == [100, 100]`, parenting is an **exact identity transform** (`correction = 0`).
- Every child keeps plain comp-pixel coordinates AND dragging or scaling `CTRL_*` moves/scales the whole package cleanly around its own pivot.
- **Gotcha:** When calling `OPS.set_transform` inside `run_jsx`, always nest transform keys under `properties: { anchorPoint, position, scale, rotation }`. Flat keys are ignored.

### Standard Control Effects on `CTRL_*`
Rename every effect immediately after adding it (never leave duplicate `"Slider Control"` names):
- `Accent Color` (`ADBE Color Control`) — single master accent swatch driving spine, divider, brackets, dot, tag, and glow
- `Card Reveal` (`ADBE Slider Control`, `0..100`) — animated IN → HOLD → OUT; drives plate, border, shadow, and sheen matte in lockstep
- `Right Padding` (`ADBE Slider Control`, e.g., `48–56`) — right breathing room
- `Glow Pulse` (`ADBE Slider Control`, `0..1`, optional) — `0` disables ambient breathing completely

---

## 2. One-Click Skinning via `pkgLinkColor()`

Instead of hardcoding hex colors across 6–8 layers, wire every accent-colored fill, stroke, text fill, and metallic gradient stop to `CTRL_* -> Accent Color` using `pkgLinkColor(compId, layerId, propPath, ctrlName, "Accent Color", lightnessShift)`:
- `lightnessShift = 0` → exact master accent color (divider, dot, brackets, tag)
- `lightnessShift = +0.14` → bright metallic highlight stop (top of brushed left spine)
- `lightnessShift = -0.14` → deep metallic shadow stop (bottom of brushed left spine)

Because the expression converts via `rgbToHsl()` → clamps lightness → `hslToRgb()`, switching `Accent Color` from Champagne Gold (`#D8A86E`) to Industrial Cobalt (`#3B82F6`) or Brand Crimson (`#C94040`) updates the entire metallic gradient, glow, brackets, and divider in 1 second without losing shading depth.

---

## 3. Live Auto-Sizing via `sourceRectAtTime()` (Zero Jitter + Safe Max-Width)

Never sample `sourceRectAtTime(time, false)` on text layers that use per-character animators or scale pops during IN/OUT — it causes width jitter every frame.
Lock `tRef` to a known resting hold time (e.g., `2.0`), and clamp against `maxWidth` so overly long client copy never crashes past the safe zone:

```js
var tRef = 2.0;
var maxW = 320;
maxW = Math.max(maxW, thisComp.layer("TXT_Title").sourceRectAtTime(tRef, false).width + 0);
maxW = Math.max(maxW, thisComp.layer("TXT_Subtitle").sourceRectAtTime(tRef, false).width + 0);
maxW = Math.max(maxW, thisComp.layer("TXT_Tag").sourceRectAtTime(tRef, false).width + 18);
var padR = thisComp.layer("CTRL_LowerThird").effect("Right Padding")("Slider");
var fullW = Math.min(1180, maxW + 32 + padR);
var r = clamp(thisComp.layer("CTRL_LowerThird").effect("Card Reveal")("Slider") / 100, 0, 1);
[Math.max(1, fullW * r), 136];
```

And pair it with left-anchored `Position`: `[128 + (fullW * r) / 2, 890];`.
**Why this beats `Scale X`:** Corner radius and `1.2px` rim stroke stay razor-sharp on every frame, never stretched into ellipses or fat verticals.

---

## 4. Asymmetric Curves vs. Responsive-Duration Timing

Choose the animation mode that fits how the editor will use the comp:

### Mode A: Keyframed Asymmetric Curves (`pkgKeyInHoldOut`)
Best for bespoke shots or when an AE motion designer wants direct Graph Editor control.

| Segment | Recommended Ease (`speed = 0`) | Feel |
|---|---|---|
| **Primary IN** (plates, text rise, dividers) | Key 1 `easeOut: 16%` → Key 2 `easeIn: 88%` | Fast decisive launch, long silky architectural settle |
| **Snappy Pop IN** (micro diamond, target dot) | Key 1 `easeOut: 12%` → Key 2 `easeIn: 82%` | Crisp, zero mush |
| **HOLD** (between Key 2 and Key 3) | Key 2 `out: "hold"`, Key 3 `in: "hold"` | Zero bezier drift or position bow during hold |
| **Clean OUT** (reverse order) | Key 3 `easeOut: 78%` → Key 4 `easeIn: 22%` | Smooth pickup, decisive clear exit (`20–30%` faster than IN) |

### Mode B: Responsive-Duration Expressions (`pkgResponsiveScalarExpr` / `pkgResponsiveVec2Expr`)
Best for reusable broadcast/editorial templates where editors change comp duration (`3.5s`, `6.0s`, `12.0s`) without wanting to slide exit keyframes manually.
- IN plays cleanly from `inStart` to `inEnd` using a smooth quartic ease-out (`1 - Math.pow(1 - u, 4)`).
- HOLD locks mathematically at `valOn` (exact zero drift).
- OUT triggers automatically at `thisComp.duration - outLead` over `outDur` using a crisp cubic ease-in (`Math.pow(u, 3)`).
- Shortening or extending the comp duration automatically repositions the entire staggered OUT choreography in lockstep!

---

## 5. Dual-Mode Preview Backdrop & Footage-Aware Readability

Use `pkgGuideBackdrop(compId, width, height)` to create `BG_Preview_Guide` with `guideLayer: true, locked: true` AND a `"Preview Mode"` Slider (`0 = Dark Studio`, `1 = Bright Daylight Footage`, `2 = Mid Neutral`).
- Because it is a **Guide Layer**, renders and nested precomps automatically stay 100% transparent.
- Before delivery, inspect legibility mentally and visually against both dark and bright scenarios: ensure dark plates sit at `86–94%` opacity with a neutral Gaussian-blurred elevation shadow (`ADBE Gaussian Blur 2`, Repeat Edge Pixels `ADBE Gaussian Blur 2-0003 = 0`) so bright sunlit footage never washes out white text or thin borders.

---

## 6. Copy-Length Stress Testing (`pkgStressTestWidth`)

Always run `pkgStressTestWidth()` before signing off on a reusable template:
- Tests a short string (`"极简"`) and an extra-long string (`"全场景智能光伏系统架构与前沿光学设计总监"`) against the live comp.
- Restores the original text inside `try { ... } finally { ... }` so the comp is untouched.
- Reports `{ originalWidth, minWidth, maxWidth, cardMaxWidth, overflowsSafeZone }` — if `overflowsSafeZone` is `true`, tighten `maxWidth` clamp or enable box wrapping before delivery.

---

## 7. Track Mattes & `.mogrt` Readiness

- **Shape Layer `Contents` Path:** When using `OPS.add_shape_content` inside a group, `parentGroupPath` MUST end in `"Contents"` — e.g. `["Contents", "Plate", "Contents"]`.
- **Track Mattes:** Setting `trackMatte: { type: "ALPHA", layerId }` switches the matte layer's video off (`enabled = false`). Keep matte layers immediately above their target layer, labeled `13` (Yellow) and named `MATTE_<Target>`.
- **`.mogrt` Handoff:** Check `after-effects/references/mogrt-and-footage.md` before calling `add_essential_property` / `export_mogrt`. Expose only `TXT_Title`, `TXT_Subtitle`, `TXT_Tag`, `Accent Color`, and `Right Padding`, and use Mode B responsive timing or Protected Regions so Premiere editors can drag clip length freely.
