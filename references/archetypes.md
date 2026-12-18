# Packaging Archetypes: Function, Timing & Micro-SFX Budgets

This reference defines **functional roles, reading durations, layout hygiene, and audio cues** — NOT fixed visual templates. Always derive the visual silhouette (zero-container, circular/curved, capsule, tactile stamp, or flat/architectural plate) and motion primitives from [brief-to-design.md](brief-to-design.md), [motion-text.md](motion-text.md), and [motion-graphics.md](motion-graphics.md).

---

## 1. Lower Third / 字幕人物条
- **Function:** Identify a speaker, role, location, or timestamp over live footage without pulling focus from the subject's eyes.
- **Timing Budget (30fps, 5.5–6.5s default):**
  - `IN`: `0.65–1.05s` (primary anchor → headline → supporting line, `2–4` frame stagger)
  - `HOLD`: `3.2–4.0s` for 10–20 CJK characters (add `+0.15s` per extra character)
  - `OUT`: `0.55–0.85s` (`20–30%` snappier than IN, reverse hierarchy order, empty alpha before comp end)
- **Silhouette Options (Choose from Direction, Not Habit):**
  - *Zero-Container Cinema:* Pure sculpted typography + optional ghost watermark or soft rack-focus (best over calm dark/bokeh shots)
  - *Minimal Pin / Hairline:* Single `3px` vertical or horizontal accent datum + open floating text
  - *Soft Capsule / Organic:* Full-rounded pill tag + floating serif headline
  - *Architectural / Flat Placard:* Auto-sizing `sourceRectAtTime` card when footage behind is busy or brightness fluctuates sharply

---

## 2. Title Card / Chapter Opener (标题卡与章节页)
- **Function:** Open a film, transition between acts, or anchor a thesis statement.
- **Timing Budget (30fps, 4.5–5.5s):**
  - `IN`: `0.85–1.25s` · `HOLD`: `2.5–3.2s` (subtle `100% → 102%` slow breathe or micro-parallax keeps full-screen frames alive) · `OUT`: `0.65–0.90s`
- **Composition Hygiene:**
  - Leave `>= 60%` of the frame as calm negative space.
  - Prefer asymmetric alignment (e.g., chapter index left column + title on 1/3 vertical rail) over dead-center stacking unless the title is 1–2 short lines (`<= 8` CJK chars).

---

## 3. Product Callout & Metric Annotation (参数标注与数据展示)
- **Function:** Highlight a specific physical feature, ingredient, acoustic/performance spec, or KPI tied to an object on screen.
- **Timing Budget (30fps, 5.0–6.0s):**
  - `0.00–0.30s`: Subject anchor (or immediate focus-in if container-free)
  - `0.10–0.50s`: Connector draw (curved Bezier spline, minimal horizontal shelf, or **no connector** when typography floats cleanly beside the object!)
  - `0.25–1.05s`: Primary metric roll / graphic bloom + supporting CJK label
  - `OUT`: Responsive to `thisComp.duration` (`~0.90–1.10s` before end)
- **Rig Rules:**
  - Whenever a connector is used, expose draggable `Target Point` + `Label/Dial Anchor` Point Controls on `CTRL_*` and offset the connector start to the anchor's outer perimeter so lines never slice through circular rings or dots.
  - Numeric counters MUST use monospace or tabular figures with fixed decimals so digits never jitter horizontally.

---

## 4. Transition Kit (包装转场套件)
- **Function:** Bridge two shots cleanly (`0.50–0.90s` total) while echoing the film's visual grammar.
- **Rules:**
  - Place a comp marker named `CUT` at the exact peak coverage frame (`~45–55%`), holding opaque cover for `1–2` frames so editors align the underlying edit cleanly.
  - Choose mechanism from the film's World: two-stage curtain wipe (`G01`), geometric blind slices (`G07`), tactile page peel (`CC Page Turn`), or frosted optical glass sweep (`G10`). Avoid stock glitches/stars unless the World is explicitly experimental.

---

## 5. Corner Bug & Endtag (角标与落版)
- **Corner Bug:** Inside 10% safe zone, flat mark or quiet text at `55–75%` opacity, clean `0.4s` fade in/out, **zero** looping distraction.
- **Endtag:** Brand mark enters first (`0.0–0.65s`), optional signature divider/motif (`0.35–0.70s`), tagline settles (`0.45–0.95s`), hold `>= 2.5s`.

---

## 6. Audio-Visual Sync & Micro-SFX Cue Beats (Optional Polish)

Subtle, low-level foley/UI micro-SFX (`-18 dB` to `-24 dB`) dramatically elevate perceived craft. When audio assets exist in the project, place them via `place_audio_cues` (read `after-effects/references/sound.md` first):

| Beat | Typical Time | Suggested Sound Character | Level |
|---|---|---|---|
| **Anchor / Stamp Hit** | `0.00s` | Muted tactile tick, soft felt thump, or subtle ink press | `-20 dB` |
| **Sweep / Spline / Curtain** | `0.10–0.24s` | Dry airy paper/silk brush (`0.30–0.45s`) | `-22 dB` |
| **Optical Rack-Focus / Title** | `0.08s` | Quiet warm room-tone swell or glass resonance | `-22 dB` |
| **Transition `CUT` Peak** | `~45%` mark | Tight organic whoosh peaking exactly on `CUT` frame | `-16 dB` |
| **Clean Retract (`OUT`)** | `OUT start` | Soft reverse air swipe (`0.25s`) | `-24 dB` |
