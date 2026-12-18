# Kinetic Text Animation Primitives & Native Multi-Animator Engine (`motion-text.md` — 24 Primitives)

Style-agnostic, production-verified After Effects text animation building blocks built directly on AE's **Native Multi-Animator Text Engine** (`ADBE Text Animators`). Scan the index first and read ONLY the 1–2 cards matching Axis 5 (Kinetic Physics) of your Direction. **Never stack 4 competing text tricks on one shot.**

## Quick Index (T01–T24)

| ID | Primitive Name | Kinetic Feel / Trigger Tags | Helper in `lib_packaging.jsx` |
|---|---|---|---|
| **T01** | Optical Rack-Focus Wave | Cinema, luxury, poetic, unhurried, container-free | `pkgAddRackFocusAnimator()` |
| **T02** | Per-Char Ink Wave & Tracking Settle | Editorial, botanical, calm, gallery, flat Swiss | `pkgAddCharWaveAnimator()` |
| **T03** | Elastic `textIndex` Physics Pop | Energetic, youth, beverage, social, playful | `pkgAddElasticTextAnimator()` |
| **T04** | Baseline Clip-Matte / Native Mask Glide | Swiss, architectural, corporate, broadcast crisp | `pkgAttachClipMatte()` |
| **T05** | Center-Axis Split Reveal | Sharp, modern editorial, dramatic opener | Pattern below |
| **T06** | Per-Char 3D Blur-Flip | Keynote, flagship launch, dimensional sleek | Pattern below |
| **T07** | Cryptographic Cipher Decode | Precision, tech, telemetry, monospace tag | `pkgCipherTextExpr()` |
| **T08** | Stop-Motion Print Step (`10–12fps`) | Magazine collage, streetwear, indie, tactile | `pkgAddPosterizeStep()` |
| **T09** | Tabular Monospace Rolling Counter | Specs, KPIs, finance, sports, zero-jitter | Pattern below |
| **T10** | Scale-Contrast Ghost Parallax | Art film, documentary, luxury auto, borderless | Pattern below |
| **T11** | Elastic Stretch-Snap Text | High-energy sports, hype reel, music, streetwear | `pkgAddStretchWipe()` |
| **T12** | Organic Independent Float / Jitter | Underwater, dreamlike, quirky handmade, living | `pkgAddWigglyTextAnimator()` |
| **T13** | Curved / Circular Path Flow | Seal badge, coffee/tea stamp, retro label, orbit | Pattern below |
| **T14** | Mechanical Odometer / Slot Drum Roll | Precision gauge, watch, airport board, KPI tick | Pattern below |
| **T15** | Dual-Layer Contrast Highlighter Swipe | Editorial quote, documentary emphasis, study | Pattern below |
| **T16** | Infinite Kinetic Ticker / Marquee | Fashion runway, exhibition banner, live stream | Pattern below |
| **T17** | Ink-Bleed / Alpha Melt Reveal | Calligraphy, dark luxury, organic dye, perfume | `pkgAddGooeyPass()` |
| **T18** | Word-by-Word Voiceover Beat Sync | Explainer, narration punch-ins, social captions | Pattern below |
| **T19** | Per-Character 3D Flip / Split-Flap Fold | Flagship keynote, luxury industrial, origami, board | `pkgAddText3DFlip()` |
| **T20** | Kinetic Skew-Slam Broadcast Whip | Sports, hype, speed, editorial punch-in | `pkgAddTextSkewSlam()` |
| **T21** | Single-Layer Color / Luminance Wave Spotlight | RSVP emphasis, keynote highlight, karaoke, editorial | `pkgAddTextColorWave()` |
| **T22** | Hollow-Outline to Solid-Ink Fill Reveal | Streetwear, poster, tech launch, graphic novel | `pkgAddTextHollowFill()` |
| **T23** | Native Character-Offset Mechanical Odometer | Airport board, telemetry, GPU-fast cipher roll | `pkgAddTextAnimator()` |
| **T24** | Stacked Dual-Animator (Wave + Transient Wiggle) | Organic hand-set, lively editorial, zero hold jitter | `pkgAddTextAnimator()` |

---

## Verified AE Text Animator Gotchas (Read Once)
- **Range Selector Shape (`ADBE Text Range Shape`):** `1 = Square`, **`2 = Ramp Up`** (reveals left-to-right as `Offset` sweeps `-100% → +100%`), **`3 = Ramp Down`** (opposite sign!), `4 = Triangle`, `5 = Round`, `6 = Smooth`. Always use **`2`** for left-to-right waves!
- **Animator Tracking (`ADBE Text Tracking Amount`):** Unit is **pixels per character**, NOT 1/1000 em! Keep between **`3` and `10`** (never `50+`).
- **Based On (`ADBE Text Range Type2`):** `1 = Characters`, `2 = Characters Excluding Spaces`, `3 = Words`, `4 = Lines`.

---

## Primitive Cards

### [T01] Optical Rack-Focus Wave
- **Tags:** Cinema, luxury, art film, slow-motion, container-free.
- **Mechanism:** Characters pull from shallow-DOF blur into sharp focus left-to-right with gentle tracking contraction and slight rise.
- **AE Recipe:** `pkgAddRackFocusAnimator(compId, layerId, 14, 10, 6, tIn0, tIn1, outLead, outDur)` (`ADBE Text Blur` + `Opacity 0` + `Position [0,10,0]` + `Tracking 6` + `Shape = 2`).
- **Timing:** IN `0.75–1.10s`, OUT `0.55–0.70s`.
- **Don't:** Don't exceed `18px` blur (turns muddy).

### [T02] Per-Char Ink Wave & Tracking Settle
- **Tags:** Editorial, botanical, documentary, Swiss flat, calm gallery.
- **Mechanism:** Razor-sharp characters float up sequentially like ink settling on paper while closing a 5–6px tracking breath.
- **AE Recipe:** `pkgAddCharWaveAnimator(compId, layerId, 12, 5, tIn0, tIn1, outLead, outDur)`.
- **Timing:** IN `0.48–0.62s`, OUT `0.32–0.38s`.
- **Don't:** Never exceed `10px` tracking on CJK.

### [T03] Elastic `textIndex` Physics Pop
- **Tags:** Youth, beverage, streetwear, social 9:16, playful, upbeat.
- **Mechanism:** Uses an Expression Selector (`ADBE Text Expressible Selector`) reading `textIndex` to stagger a decaying-sine spring per letter with zero keyframes.
- **AE Recipe:** `pkgAddElasticTextAnimator(compId, layerId, "scale", [0,0,100], tStart, 2.2, 5.5, 0.035, 0.14)`.
- **Timing:** Char delay `0.03–0.05s`, `decay 4.5–7.0`.
- **Don't:** Never use on serious documentary, luxury minimalism, or medical films.

### [T04] Baseline Clip-Matte / Native Mask Glide
- **Tags:** Swiss, corporate, broadcast lower-third, clean architectural.
- **Mechanism:** Line glides smoothly upward out of a tight invisible window right at its baseline (quintic ease-out).
- **AE Recipe:** `pkgAttachClipMatte()` with `6–8px` top / `5–6px` bottom margin, OR draw a native rectangular Mask on the text layer and animate via a `Position` Text Animator (zero extra matte layer!).
- **Timing:** IN `0.45–0.58s`, OUT `0.30–0.38s`.
- **Don't:** Never let glyphs peek below the matte floor before `tIn0`.

### [T05] Center-Axis Split Reveal
- **Tags:** Sharp, modern editorial, keynote opener, high contrast.
- **Mechanism:** Headline rises UP above a shared horizontal axis while subtitle drops DOWN below it, each clipped to its own half-plane matte.
- **AE Recipe:** Top matte `y <= axisY`, bottom matte `y >= axisY`; optional 1px hairline expanding from center (`Trim Start 50→0, End 50→100`).
- **Timing:** IN `0.50–0.65s` quintic; stagger bottom `+0.06s`.
- **Don't:** Never gap more than `20px` from the split seam.

### [T06] Per-Char 3D Blur-Flip
- **Tags:** Flagship launch, sleek tech, kinetic typography opener, dimensional.
- **Mechanism:** Characters rotate forward into flat legibility (`X Rotation: 78° → 0°`) out of directional blur with Per-Character 3D enabled.
- **AE Recipe:** Enable `Per-Character 3D` + Animator (`ADBE Text Rotation X = 78`, `ADBE Text Blur = [16,16]`, `Opacity = 0`, `Shape = 2 Ramp Up`, `Offset -100→+100`) + Motion Blur ON.
- **Timing:** IN `0.55–0.75s`, OUT `0.38s`.
- **Don't:** Keep rotation `< 90°` and avoid on small body copy (`< 18px`).

### [T07] Cryptographic Cipher Decode
- **Tags:** Engineering telemetry, AI/chip launch, precision HUD, micro-tags.
- **Mechanism:** Characters cycle rapidly through an uppercase/numeric cipher pool before locking sequentially left-to-right into the final string.
- **AE Recipe:** Apply `pkgCipherTextExpr("SPEC 01 · N-TYPE", 0.16, 0.65)` to `["Text", "Source Text"]`.
- **Timing:** Decode window `0.45–0.75s`.
- **Don't:** Monospace Latin/numeric tags only (`SourceCodePro`) — never scramble Chinese sentences with ASCII (width jumps badly).

### [T08] Stop-Motion Print Step (`10–12fps`)
- **Tags:** Magazine collage, zine, streetwear, artisanal food, indie film.
- **Mechanism:** Quantizes motion to `10–12fps` so headlines snap through 3–5 crisp printed poses with tactile stop-motion cadence.
- **AE Recipe:** `pkgAddPosterizeStep(compId, layerId, 12)` (`ADBE Posterize Time-0001 = 12`) paired with snappy 2-step rotation settle (`-3° → +1° → 0°`).
- **Timing:** `0.25–0.40s` snap IN.
- **Don't:** Turn **OFF** Motion Blur on posterized layers — sharp stepped edges are the whole point.

### [T09] Tabular Monospace Rolling Counter
- **Tags:** Product specs, KPIs, energy/finance/sports metrics.
- **Mechanism:** Numeric readout rolls smoothly from `0` to `Target Value` with quartic/quintic ease-out and fixed decimal precision.
- **AE Recipe:** Monospace font (`SourceCodeProRoman-SemiBold`) + `(target * (1 - Math.pow(1 - u, 4))).toFixed(dec)` on `Source Text`; dock unit dynamically via `sourceRectAtTime(2.0, false)`.
- **Timing:** `0.65–0.95s` roll.
- **Don't:** Never use proportional fonts with fluctuating decimal widths.

### [T10] Scale-Contrast Ghost Parallax
- **Tags:** Art cinema, luxury automotive, museum exhibition, borderless titles.
- **Mechanism:** Oversized (`160–220px`) ultra-low-opacity (`7–11%`) background index glides gently opposite to crisp foreground type across the shot.
- **AE Recipe:** Ghost layer at `Opacity 8–10%`, `Gaussian Blur 2–3px`, drifting `-drift * 1.4 * (u - 0.5)` while foreground drifts `+drift * 0.45 * (u - 0.5)`.
- **Timing:** Continuous subtle travel (`10–18px`) over full duration.
- **Don't:** Never exceed `12%` opacity on ghost type.

### [T11] Elastic Stretch-Snap Text (`CC Scale Wipe`)
- **Tags:** Sports, hype reel, energetic product drop, music video, streetwear.
- **Mechanism:** Headline shoots onto screen with extreme directional kinetic stretch and snaps taut back to normal proportions.
- **AE Recipe:** Call `pkgAddStretchWipe(compId, layerId, centerPt, directionDeg, maxStretch, tIn0, tIn1)` (`CC Scale Wipe`: `-0001` Stretch animates `180–320 → 0`, `-0002` Center, `-0003` Direction `0°` horizontal or `90°` vertical) + Motion Blur ON.
- **Timing:** Ultra-snappy `0.22–0.38s` snap.
- **Don't:** Keep resting `Stretch = 0` during hold; never use on calm editorial or formal corporate copy.

### [T12] Organic Independent Float / Jitter (`Wiggly Selector`)
- **Tags:** Dreamlike, underwater, indie illustration, organic handmade, playful.
- **Mechanism:** Each character gently drifts or tilts independently using AE's built-in procedural noise selector — zero expressions required.
- **AE Recipe:** Call `pkgAddWigglyTextAnimator(compId, layerId, [0, 5, 0], 2.5, 1.2, 45)` (`ADBE Text Wiggly Selector`: `Temporal Freq` `0.8–1.5` for calm float or `6–8` for nervous zine jitter, `Correlation` `35–65%`).
- **Timing:** Continuous ambient life during hold.
- **Don't:** Keep amplitude tiny (`3–6px` position, `<= 3°` rotation) for calm editorial; cranking it high ruins legibility.

### [T13] Curved / Circular Path Flow (`Text on a Path`)
- **Tags:** Stamp seal, boutique coffee/tea emblem, circular badge, vinyl/music.
- **Mechanism:** Text curves around a circular or arched mask path and glides smoothly along the curve by animating `First Margin`.
- **AE Recipe:** Add a circular/curved Mask to the text layer, set `Text > Path Options > Path` to Mask 1 (`Perpendicular to Path = true`), and animate `First Margin` (`ADBE Text Path First Margin`) with quintic ease-out (or slow continuous rotation on a seal badge).
- **Timing:** Entry glide `0.60–0.90s`; seal idle rotation `<= 12°/sec`.
- **Don't:** Never put long Chinese paragraphs on tight circles — limit to short circular stamps (`6–14` chars) with generous tracking (`+80` to `+160`).

### [T14] Mechanical Odometer / Slot Drum Roll
- **Tags:** Luxury watch, automotive speedometer, airport split-flap, financial KPI.
- **Mechanism:** Individual digit columns (`0\n1\n2\n3\n4\n5\n6\n7\n8\n9`) scroll vertically behind a razor-tight single-line Alpha matte window like a physical odometer drum.
- **AE Recipe:** Stack digits with exact fixed `leading` (e.g., `64px`) per column, clip with a `58px`-tall Alpha Track Matte, and animate each column's Y position by `-digit * leading` with staggered `0.06s` settle (ones column spins further & settles slightly after tens column).
- **Timing:** `0.75–1.10s` roll with quartic deceleration.
- **Don't:** Always use a monospace font and align all columns to an identical `leading` value so digits sit dead-level.

### [T15] Dual-Layer Contrast Highlighter Swipe
- **Tags:** Documentary quote highlight, editorial review, study/explainer emphasis.
- **Mechanism:** A bold flat accent highlight bar sweeps horizontally across a phrase; as it passes, the text underneath instantaneously flips to high-contrast inverted ink (e.g., dark charcoal ink flips to crisp ivory white right inside the vermilion bar!).
- **AE Recipe:** Stack 3 layers: (1) Top text in inverted color (`#F7F5F0`), Track-Matted (`ALPHA`) to the highlighter bar; (2) Middle highlighter shape (`Rect Size` sweeping `0 → W` left-to-right, `enabled: true` re-asserted after matte assignment!); (3) Bottom identical text in base ink (`#17181B`).
- **Timing:** Sweep `0.38–0.55s` quintic.
- **Don't:** Remember `setTrackMatte` switches the matte layer's video OFF — explicitly re-enable `enabled: true` on the highlighter bar so the colored bar stays visible!

### [T16] Infinite Kinetic Ticker / Marquee Ribbon
- **Tags:** Fashion runway, exhibition LED wall, youth social banner, news crawl.
- **Mechanism:** A seamless single-line typographic ribbon scrolls endlessly across a clipped band with uniform velocity.
- **AE Recipe:** Build one repeated phrase (`"DESIGN DIALOGUE  ·  "`) wide enough to cover the frame, apply `ADBE Tile` (`Output Width = 300`, `Tile Center` expression `[value[0] - time * speedPx, value[1]]`) or duplicate + modulo wrap expression.
- **Timing:** Calm editorial crawl `45–75 px/s`; energetic streetwear `120–180 px/s`.
- **Don't:** Never scroll vital lower-third speaker names — reserve marquees for atmospheric secondary ribbons or background bands.

### [T17] Ink-Bleed / Alpha Melt Reveal
- **Tags:** Calligraphy, ink art, dark fragrance, wine, experimental luxury.
- **Mechanism:** Text appears to bleed and crystallize out of soft liquid ink drops into razor-sharp letterforms.
- **AE Recipe:** Apply `pkgAddGooeyPass(compId, layerId, blur, choke)` and animate `ADBE Gaussian Blur 2-0001` from `24 → 0` while `ADBE Simple Choker-0002` animates `18 → 0` over `0.55–0.85s` (reverse on OUT).
- **Timing:** `0.60–0.90s` smooth melt.
- **Don't:** Ensure `Blur` and `Choke` BOTH hit exact `0` during hold so resting Chinese strokes stay 100% razor-sharp.

### [T18] Word-by-Word Voiceover Beat Sync
- **Tags:** Brand manifesto, narration titles, keynote kinetic copy, social hooks.
- **Mechanism:** Entire words (or 2–4 char Chinese semantic chunks separated by spaces) punch in cleanly on spoken beats rather than letter-by-letter.
- **AE Recipe:** Set Range Selector `Based On` (`ADBE Text Range Type2`) to `3` (Words), `Shape = 1 (Square)` or `2 (Ramp Up)`, animate `Start` or `Offset` aligned to comp markers placed at voiceover hits (`0.00s`, `0.45s`, `0.92s`).
- **Timing:** `2–4` frames per word hit (`0.07–0.13s`).
- **Don't:** Avoid animating more than 5–7 words per frame; clear the screen cleanly before the next sentence.

---

## Native Multi-Animator Engine Cards (v1.5 · T19–T24)

Use **`pkgAddTextAnimator(compId, layerId, spec)`** in [scripts/lib_packaging.jsx](../scripts/lib_packaging.jsx) to flexibly stack **any combination** of AE's 18 verified native Text Animator properties (`Position 3D`, `Scale 3D`, `Rotation`, `Rotation X/Y`, `Skew`, `Skew Axis`, `Opacity`, `Fill Color/Opacity/Hue/Brightness`, `Stroke Color/Width`, `Tracking`, `Line Spacing`, `Blur`, `Character Offset`) with Range, Wiggly, or Expression selectors on **one live editable text layer**.

### [T19] Per-Character 3D Flip / Split-Flap Fold
- **Tags:** Flagship keynote, luxury industrial, architectural, split-flap display, origami.
- **Mechanism:** Enables native `layer.threeDPerChar = true` and rotates each character (or word) on `X Rotation` (`-88° → 0°`) or `Y Rotation` (`75° → 0°`) with subtle `Blur` (`[6, 6]`), `Opacity 0%`, and asymmetric `Ease High: 80 / Ease Low: 0` across a `Ramp Up` (`Shape = 2`) selector.
- **AE Recipe:** `pkgAddText3DFlip(compId, layerId, { axis: "x", angleDeg: -88, blur: 6, basedOn: 1, tIn0: 0.10, tIn1: 0.85, outLead: 0.85, outDur: 0.45 })`.
- **Don't:** Don't spin > `100°` (letters mirror backwards and look cheap). Pair with `ADBE Bevel Alpha` + `CC Light Sweep` for metallic luxury titles.

### [T20] Kinetic Skew-Slam Broadcast Whip
- **Tags:** Sports, high-energy commercial, product drop, editorial kinetic poster.
- **Mechanism:** Characters whip horizontally into place leaning forward with inertial shear (`ADBE Text Skew: -26°`, `Position: [-55, 0, 0]`, `Blur: [14, 0]`, `Opacity: 0%`), snapping upright with `Ease High: 85` on a `Ramp Up` selector.
- **AE Recipe:** `pkgAddTextSkewSlam(compId, layerId, { skewDeg: -26, offsetX: -55, blurX: 14, tIn0: 0.08, tIn1: 0.56, outLead: 0.72, outDur: 0.34 })`.
- **Don't:** Keep `blurX` horizontal-only (`[14, 0]`) so vertical edges stay razor-crisp.

### [T21] Single-Layer Color / Luminance Wave Spotlight
- **Tags:** Keynote emphasis, RSVP narration highlight, editorial quote, zero-duplicate-layer highlight.
- **Mechanism:** Sweeps a `Smooth` (`Shape = 6`) or `Triangle` (`Shape = 4`) Range Selector window (e.g., `Start: 0%, End: 26%`, `Offset: -30% → 105%`) carrying `ADBE Text Fill Color` (accent color) and optional `Scale: [106, 106, 100]` cleanly across a single live text layer — zero duplicate matte layers needed!
- **AE Recipe:** `pkgAddTextColorWave(compId, layerId, { accentHex: "#D94426", windowPct: 28, scaleBoost: 105, tStart: 0.9, tEnd: 2.8, basedOn: 1 })` (or link `Fill Color` to `CTRL_* -> Accent Color` via expression!).

### [T22] Hollow-Outline to Solid-Ink Fill Reveal
- **Tags:** Graphic poster, streetwear, modern tech launch, editorial chapter opener.
- **Mechanism:** Stacks **two** native Text Animators on one text layer (requires native text stroke enabled or stroke added by animator):
  - **Animator 1 (Stroke Trace-In):** `Opacity: 0%`, `Position: [0, 14, 0]` reveals the hollow outlined characters left-to-right (`tIn0 → tIn1`).
  - **Animator 2 (Ink Flood):** `Fill Opacity: 0%` sweeps slightly delayed (`tIn0 + 0.16 → tIn1 + 0.22`) so hollow wireframe glyphs flood seamlessly into solid ink!
- **AE Recipe:** `pkgAddTextHollowFill(compId, layerId, { strokeHex: "#F4F7FA", strokeWidth: 2, tIn0: 0.10, tIn1: 0.72, fillDelay: 0.18, outLead: 0.85, outDur: 0.42 })`.

### [T23] Native Character-Offset Mechanical Odometer
- **Tags:** Precision gauge, airport departure board, telemetry HUD, GPU-native fast cipher.
- **Mechanism:** Uses native `ADBE Text Character Offset` (`+12` to `+24` glyph steps) + `Opacity: 0%` driven by `Ramp Up` (`Shape = 2`) with `Randomize Order: 1` for ultra-fast GPU-native character cycling without Source Text JS string overhead (best on Latin/numeral strings; for CJK use `T07` or `T19`).

### [T24] Stacked Dual-Animator (Clean Wave + Transient Organic Wobble)
- **Tags:** Handmade editorial, indie brand, organic craft, living settle.
- **Mechanism:** Combines **Range Selector (Add)** with a **Wiggly Selector (Intersect, Mode = 3)** inside the same Animator (`Rotation: 12°`, `Position: [0, 18, 0]`). Because the Range Selector sweeps from `100%` down to `0%` as characters land, the organic random wobble fires **only during the entrance** and settles completely rock-solid (`0°`) during the Hold!
- **AE Recipe:** Pass `wiggly: { mode: 3, freq: 2.5, correlation: 25 }` to `pkgAddTextAnimator()`.

