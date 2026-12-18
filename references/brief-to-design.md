# Brief-to-Design Decoder & 6-Axis Generative Grammar

Never pick a packaging style from a fixed list of 3–4 templates. Instead, **decode the actual film or copy** and synthesize an original design across **6 independent axes**, then assemble the motion from style-agnostic primitives in `motion-text.md` and `motion-graphics.md`.

---

## Step 1: Decode the Input

### Case A — User supplies footage frames, reference stills, or a live comp with video
Inspect the image (`read_file` / `screenshot_frame`) before making any design choice:
1. **Luminance & Key:** High-key daylight, low-key dark studio, or high-contrast mixed? Determines ink polarity (dark ink on bright footage, light ink on dark footage, or opaque plate/invisible scrim where contrast fluctuates wildly).
2. **Native Palette Sampling:** Sample 1 deep shadow tone (for dark neutrals/ink), 1 highlight paper/air tone (for light ink/plates), and 1 organic accent present in the frame (or its deliberate muted complement) so the packaging feels *born inside the film*, not pasted on top.
3. **Negative Space & Eye-Line:** Identify the calmest visual pocket away from faces, eyes, and focal action. Place the packaging there — if the pocket is calm and uncluttered, favor **zero-container borderless typography** over heavy opaque boxes.
4. **Lens & Texture Mood:** Crisp digital 4K, soft anamorphic bokeh, grainy 16mm film, or flat graphic studio? Match your Material axis (Axis 2) and Kinetic Physics (Axis 5) to the camera's own optical language.

### Case B — User supplies copy, topic, or brand brief only (no footage)
Extract four concrete signals from the words themselves:
1. **Physical World:** What real-world materials live around this subject?
   - *Tea / Fragrance / Skincare / Craft* → ceramic, linen paper, ink, botanical stems, warm sunlight
   - *Luxury Auto / Cinema / Watchmaking* → optical bokeh, dark velvet, brushed alloy, negative space
   - *Semiconductor / PV / Aerospace / Lab* → titanium, glass, precision scales, crisp telemetry
   - *Streetwear / Beverage / Youth Social / Podcast* → matte print stickers, bold ink, tactile paper, energetic squash
   - *Documentary / Architecture / Museum* → archival matte placard, editorial serif, unhurried silence
2. **Emotional Energy & Pacing:** Contemplative (`1.0–1.3s` IN, soft blur/float) vs. Crisp Editorial (`0.65–0.85s` IN, quintic settle) vs. Energetic Pop (`0.35–0.55s` IN, damped elastic snap).
3. **Information Density:** Single heroic number/phrase → extreme scale contrast (`4:1–6:1`, zero box). Multi-field specs (tag + metric + title + subnote) → tighter modular grouping or circular dial + floating text.
4. **Target Aspect & Platform:** 16:9 cinema/broadcast vs. 9:16 Douyin/Reels vs. 1:1 exhibition.

---

## Step 2: Synthesize Across 6 Orthogonal Axes

Make an explicit choice on every axis. **Do not lock axes together** — fresh combinations prevent template convergence!

| Axis | Spectrum of Choices (Mix Freely!) |
|---|---|
| **1. Spatial Silhouette (Container Degree)** | `Zero-Container Pure Type` (no box/ring/line at all) · `Minimal Anchor Pin` (single vertical/horizontal datum) · `Open Circular / Arc Dial` · `Organic Curved Spline + Floating Type` · `Full-Rounded Soft Capsule Pill` · `Tactile Cutout / Stamp / Sticker` · `Flat Matte Placard` · `Architectural Slab` |
| **2. Surface & Materiality** | `Pure Air / Optical Bokeh` · `Pure Flat Ink on Matte Paper` (zero blur/shadow/gradient) · `Tactile Print / Roughened Paper Tooth` · `Frosted Translucent Glass` · `Anodized Metal / Subtle Tonal Ramp` · `Liquid / Gooey Soft Polymer` |
| **3. Typographic Voice** | `Sculptural CJK Serif` (`SourceHanSerifCN`) · `Clean Geometric CJK Sans` (`HarmonyOS_Sans_SC` / `SourceHanSansSC`) · `Monospace Engineering` (`SourceCodePro`) · `Bold Display / Editorial Contrast` (`YouSheBiaoTiHei` / `Syne` / `Inter`) · `Extreme Scale Drama (5:1)` vs `Balanced Editorial (2:1)` |
| **4. Color Strategy** | `Footage-Sampled Harmony` · `Monochrome High-Contrast` (ink + paper only) · `World-Tinted Neutral + 1 Accent` · `Duotone Editorial` (e.g., moss green + terracotta) |
| **5. Kinetic Physics** | Pick 1–2 primitives from `motion-text.md` & `motion-graphics.md`: `Optical Rack-Focus` · `Per-Char Ink Wave` · `Two-Stage Curtain Wipe` · `Bezier Spline + Orbital Pearl` · `Elastic textIndex Pop` · `Cipher Scramble Decode` · `Stop-Motion 12fps Boil/Step` · `Gooey Liquid Merge` · `3D Blur-Flip` · `Stamp Slam` |
| **6. Bespoke Signature (0 or 1)** | Extract at most **one** tiny subject-native detail (e.g., 4-petal botanical star, tiny red seal, acoustic wave ticks, index pill `02`, camera corner tick) — or intentionally **zero** for pure cinema minimalism. |

### Anti-Convergence Check (Mandatory)
- **Silhouette Check:** Have I defaulted to "rectangle + straight 45° elbow" out of habit? If the subject is NOT industrial hardware or rigid broadcast news, actively explore Zero-Container, Circular/Arc, Organic Curve, Capsule, or Tactile Stamp first.
- **Swap Test:** If you replaced the copy with an unrelated industry's copy, would the design still feel identical? If yes, sharpen Axes 1, 3, 5, and 6.

---

## Step 2.5: Causal Selection & Restraint Intelligence (What to Add vs. What to Omit)

Never reach for effects or animators by habit or fixed recipe. Before adding **or** omitting any layer, effect, or text animator, run these **3 first-principles questions**:

1. **Physical / Optical Causality — Match the medium's real physics, completely:**
   - **Surface-tension liquids (ink, syrup, soda, paint):** Liquid does NOT just soften — it coalesces and pulls across a sharp alpha boundary. If the brief calls for ink/liquid behavior, commit to full alpha-threshold physics (`Gaussian Blur` + `Simple Choker` working together) rather than watering it down to a bare blur fade.
   - **Atmosphere & camera optics (mist, shallow DoF, cinema lens):** Fog and bokeh scatter light softly with *no* hard liquid edge — use pure optical blur (`ADBE Text Blur` / `ADBE Camera Lens Blur`) and **never** add `Simple Choker`.
   - **Physical craft & print (paper, zine, woodblock, stamp):** Tactile craft moves in discrete imperfections — use frame quantization (`Posterize Time`), edge tooth (`Roughen Edges`), or real folds (`CC Page Turn`), and **omit** silky 60fps digital glides.
   - **Momentum & speed (sports, mechanical snap, hardware launch):** Velocity produces directional shear and trail — use `Skew`, anisotropic `ADBE Motion Blur` / `CC Scale Wipe`, and `valueAtTime` follow-through, and **omit** soft Easy Ease or ornamental glow.
   - **Cognitive clarity (data charts, tables, documentary subtitles):** Speed of comprehension wins — use crisp vector rules, tabular right-aligned numerals, and one accent focus; **omit** decorative effects entirely.

2. **Energy Register & Detail Budget — Neither under-baked nor overcooked:**
   - First judge the shot's **Energy Register** directly from the footage/copy:
     - *Contemplative / Documentary* → Quiet restraint: zero containers, 1 subtle optical or wipe mechanism, generous silence.
     - *Editorial / Design* → Crisp structure: clean typography, 1 focal color/wipe shift, zero gimmick clutter.
     - *Expressive / Commercial* → Rich physical choreography: fully commit to **one** standout material/physics hero moment (e.g., liquid fusion, pendulum inertia, stop-motion boil, velocity follow-through) so the piece feels genuinely alive — while keeping every supporting element quiet so nothing fights the hero.
   - **Subtraction Test:** After drafting the layer stack, ask of every layer, word, and effect: *"If I delete this, does the piece lose its physical soul or clarity?"* If no — **delete it**. Never add unrequested corner text or extra effects just to "fill" empty space.

3. **Motion-Frame Verification (Beyond the Static Hero):**
   - When inspecting the 4-frame Contact Sheet, explicitly examine the **mid-entrance frames (`0.25–0.85s`)**: does the chosen physical mechanism actually read visibly in motion (e.g., real ink coalescence, real squash/rebound, real speed smear), or did it accidentally flatten into a generic fade/slide? If flattened, restore the missing physical link — do not pile on unrelated effects.

---

## Step 3: Continuous Feeding Protocol (Absorbing New References)

When the user provides a reference video clip, screenshot sequence, `.aep` project, or `.ffx` preset to grow this skill:
1. **Strip the skin, keep the skeleton.** Never save the reference's specific text, brand color, or full fixed layout as a reusable template.
2. **Extract the pure motion primitive** (via visual frame reading or AE MCP `get_layer_full` / `get_keyframes` / `get_expression` inspection).
3. **Append a 15–20 line Primitive Card** to `references/motion-text.md` or `references/motion-graphics.md` with:
   - `ID` + **Trigger Mood Tags** (indexed by emotional/physical feel, never by industry cliché)
   - **1-Sentence Visual Mechanism**
   - **Exact AE Implementation** (`matchName`, animator properties, selector shape, core expression)
   - **Timing & Curve Defaults**
   - **Anti-Slop Guardrail (Don't)**
4. If the primitive uses tricky ExtendScript/expression boilerplate, add a clean 1-line ES3 builder function to `scripts/lib_packaging.jsx` and live-test it in AE.
