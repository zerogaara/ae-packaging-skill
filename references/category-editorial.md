# Editorial, Narrative & Broadcast Packaging Categories (`C01–C06`)

Engineering rules, cognitive pacing, and studio craft for narrative/editorial categories (inspired by Apple Keynote, Ordinary Folk, Buck, and broadcast cinema standards). **Always derive visual style from `brief-to-design.md` (6 axes) — these rules protect legibility, rhythm, and technical hygiene across ANY style.**

## Quick Index (`C01–C06`)

| ID | Category | Recommended Primitives | Key Engineering Rule |
|---|---|---|---|
| **C01** | Kinetic Subtitles, Pull-Quotes & RSVP | `T15`, `T18`, `T04`, `T02` | `40–60ms`/char cognitive pace; `boxSize` wrap; highlight ONLY keywords |
| **C02** | Lower Thirds / Name Supers | `T02`, `T04`, `G01`, `G06` | Dual-subtitle vertical clearance (`y_bot <= 930`); batch via `batch_instantiate.jsx` |
| **C03** | Full-Screen Title Cards & Chapter Openers | `T01`, `T05`, `T10`, `P06` | `>= 60%` negative space; subtle hold breathe/parallax prevents dead frame |
| **C04** | Corner Bugs & Endtag Lockups | `G05`, `G08`, `T01`, `T13` | Bug `55–75%` opacity, zero loop; Endtag holds `>= 2.5s` with CTA/QR slot |
| **C05** | Transitions & Dynamic Split Screens | `G01`, `G07`, `O03`, `O05` | Exact `CUT` marker at peak 1–2 frame cover; `+1px` slat overlap kills seams |
| **C06** | End Credits & Legal Crawls | `pkgIntegerScrollExpr()` | **Strict integer px/frame** (`2–4px`); `#D9D7D2` max luminance kills flicker |

---

## Category Specifications

### [C01] Kinetic Subtitles, Pull-Quotes & Apple RSVP Flashes
- **Studio Craft:**
  - *Dialogue / Explainer Subtitles:* Multi-line quotes MUST use paragraph box text (`create_text_layer({ boxSize: [w, h] })`) so long lines wrap cleanly inside safe margins. Animate emphasis **only on 1–3 keywords** (`T15` dual-layer highlighter swipe or `T18` word-by-word beat sync) — animating every letter with elastic bounce ruins reading speed.
  - *Apple Keynote RSVP (Rapid Serial Visual Presentation):* Flash single short phrases (`2–6` CJK chars) sequentially in the exact same optical focal center (`x = 960, y = 518`) with tight `2–3` frame snaps (`T04` or `T11`) so the viewer's eyes never dart around the screen.
  - *Bilingual Stack:* Lock primary language above (`size = S`) and secondary translation below (`size = 0.58 * S`, muted luminance, fixed baseline offset `0.95 * S`).
- **Reading Threshold:** Keep character stagger around `40–60ms` per character; hold `>= 0.16s` per Chinese character.

### [C02] Lower Thirds / Name Supers
- **Engineering Rules:**
  - Respect eye-line clearance; on 16:9 films that ALSO carry burned-in dialogue subtitles (`y = 950..1030`), lift lower thirds so bottom edge sits `<= 930`.
  - On 9:16 social video (Douyin / Reels), keep inside `x: 64..920`, `y: 220..1480`.
  - Expose `Accent Color`, `Right Padding`, and live `sourceRectAtTime()` auto-sizing; for 3+ speakers, build 1 approved Hero comp and run `pkgBatchInstantiate()`.
- **Timing:** IN `0.65–1.00s` · HOLD `3.2–4.2s` · OUT `0.55–0.80s` (25% faster, reverse hierarchy).

### [C03] Full-Screen Title Cards & Chapter Openers
- **Studio Craft (Ordinary Folk / Cinema):**
  - Leave `>= 60%` of the frame as quiet negative space. Prefer asymmetric Swiss rails or scale-contrast ghost parallax (`T10`) over dead-center default stacks.
  - Layer compound motion: slow global camera/null push (`100% → 102.5%` linear over `4.5s`) over crisp local text reveal (`T01` Rack-Focus, `T05` Center-Axis Split, or `T06` 3D Blur-Flip).
- **Controls:** Expose `Parallax Drift` / `Breath Scale` slider on `CTRL_Title`.

### [C04] Corner Bugs & Endtag Lockups
- **Corner Bug:** Strictly quiet — top-right or top-left inside 10% title-safe (`1760, 92` on 1080p), flat monochrome or muted brand mark at `55–75%` opacity, clean `0.4s` fade in/out, **zero** looping pulse or rotation.
- **Endtag Lockup:** Brand mark enters first (`0.0–0.65s`), optional signature divider (`0.35–0.70s`), tagline (`0.45–0.95s`), quiet secondary URL/QR slot last (`0.70–1.05s`). Hold `>= 2.5s`.

### [C05] Transitions & Dynamic Split Screens
- **Transitions:** `0.45–0.85s` total. Always add a comp marker `CUT` at peak opaque coverage (`~45–52%`), holding full cover for `1–2` frames so editors snap cuts effortlessly. Pick mechanism from the film's World: `G01` Two-Stage Curtain, `G07` Blind Slices (`+1px` overlap!), `O03` Whip-Pan Blur (`Motion Tile` Mirror Edges ON!), or `O05` Paper Page Peel.
- **Dynamic Split Screens:** Drive panel widths from ONE shared `Split Ratio` slider (`0..100`) on `CTRL_Split` so both Alpha mattes and any optional center seam rule move in exact pixel lockstep (zero black gaps).

### [C06] End Credits & Legal Crawls (Anti-Judder Standard)
- **The Flicker Trap:** Fractional pixel movement per frame (`1.7 px/frame`) causes severe sub-pixel anti-aliasing strobing on CJK horizontal strokes.
- **Mandatory Fix:**
  1. Drive Y Position with `pkgIntegerScrollExpr(speedPx, tStart)` (`Math.floor(dt / thisComp.frameDuration) * speedPx`) using **strict whole integers**: `2`, `3`, or `4` px/frame (`3 px/frame` @ 24/30fps is the cinematic sweet spot).
  2. **Cap text luminance at ~85%** (`#D8D6D0` instead of pure `#FFFFFF`) on dark backgrounds to prevent high-contrast strobing.
  3. Avoid ultra-thin hairline serifs (`Light` / `Thin` Song) for vertical crawls; prefer clean `Regular` / `Medium` sans (`SourceHanSansSC-Regular`, `HarmonyOS_Sans_SC`).
  4. Turn **OFF** Motion Blur on integer-stepped credit rolls unless deliberately testing soft crawl blur.
