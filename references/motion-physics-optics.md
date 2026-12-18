# Secondary Physics, 3D Hinge, Optical Texture & Transition Primitives (`motion-physics-optics.md` — 12 Primitives)

Use these primitives to add tactile physical weight (`P01–P06`), filmic/analog surface craft (`O01–O02`), or seamless camera/edit transitions (`O03–O06`). Scan the index first and load only what serves your 6-Axis Direction.

## Quick Index (P01–P06 & O01–O06)

| ID | Primitive Name | Kinetic / Visual Feel | Helper in `lib_packaging.jsx` |
|---|---|---|---|
| **P01** | Follow-Through Delay Chain (`valueAtTime`) | Cascading ribbons, stacked tags, fluid overlap | `pkgFollowDelayExpr()` |
| **P02** | Velocity Inertial Bounce (Over Keyframes) | Punchy snap with real physical arrival weight | `pkgInertialBounceExpr()` |
| **P03** | Velocity-Driven Squash & Stretch | Playful, elastic pop, youth social, cartoon | `pkgVelocitySquashExpr()` |
| **P04** | Hanging Pendulum / Wind Swing Inertia | Hanging tag, botanical charm, physical placard | `pkgPendulumSwingExpr()` |
| **P05** | 3D Mechanical Hinge / Split-Flap Flip | Architectural card, airport board, print fold | Pattern below |
| **P06** | Harmonic Breathing & Counter-Parallax | Calm cinema, floating buoy, lens depth | Pattern below |
| **O01** | Analog Film Grain / Risograph Print Pass | Editorial print, documentary, anti-sterile vector | `pkgAddFilmGrain()` |
| **O02** | Subtle Optical Chromatic Prism Split | High-speed cut, automotive, kinetic stinger | Pattern below |
| **O03** | Whip-Pan Kinetic Blur Transition | Fast energetic cut between bumpers / chapters | Pattern below |
| **O04** | Spherical Lens Pop / Anamorphic Edge Warp | Flagship reveal, globe warp, lens breathe | Pattern below |
| **O05** | Editorial Paper Page Peel (`CC Page Turn`) | Magazine deck, gallery book, print collage | Pattern below |
| **O06** | Kinetic Motion Trail Echo (`ADBE Echo`) | Sports, music, high-speed graphic streak | Pattern below |

---

## Secondary Physics Primitives (`P01–P06`)

### [P01] Follow-Through Delay Chain (`valueAtTime`)
- **Tags:** Overlapping action, cascading cards, trailing ribbons, fluid list.
- **Mechanism:** Follower layers read a master layer's Position/Rotation/Scale shifted back in time by `delay * stepIndex`, creating silky overlapping follow-through from a single animated driver.
- **AE Recipe:** Apply `pkgFollowDelayExpr("MasterLayer", "position", 0.045, stepIndex)` (or `scale`/`rotation`) — evaluates `thisComp.layer(master).transform.position.valueAtTime(time - delay * stepIndex)`.
- **Timing:** `0.03–0.06s` (1–2 frames) per follower step.
- **Don't:** Keep chains to `<= 5` elements so the tail finishes settling cleanly before reading begins.

### [P02] Velocity Inertial Bounce (Over Keyframes)
- **Tags:** Energetic UI, snappy lower-third pop, tactile mechanical settle.
- **Mechanism:** Reads arrival velocity immediately before a **Linear** keyframe (`velocityAtTime`) and appends a decaying sine wave overshoot automatically.
- **AE Recipe:** Key a property with a **Linear** arrival keyframe (critical: Easy Ease zeroes arrival velocity and kills the bounce!), then apply `pkgInertialBounceExpr(0.06, 2.2, 5.0)`.
- **Timing:** `amp 0.04–0.08`, `freq 1.8–2.6`, `decay 4.5–7.0` (tight commercial snap, not loose rubber).
- **Don't:** Never use Easy Ease on the landing key when using velocity bounce.

### [P03] Velocity-Driven Squash & Stretch
- **Tags:** Youth brand, beverage, playful social 9:16, energetic mascot/badge.
- **Mechanism:** Deforms Scale inversely along X and Y proportional to `transform.position.speed` while preserving visual volume (`[s + amt, s - amt]`).
- **AE Recipe:** Apply `pkgVelocitySquashExpr(18, 0.015)` to `["Transform", "Scale"]` on any fast-moving badge or capsule.
- **Timing:** Automatic — peaks at max travel speed and returns to exact `[100, 100]` at rest.
- **Don't:** Cap `maxStretch <= 18%` on brand marks/text; reserve higher (`25–30%`) for pure playful shapes.

### [P04] Hanging Pendulum / Wind Swing Inertia
- **Tags:** Hanging price/exhibition tag, botanical charm, craft label, tactile card.
- **Mechanism:** Places Anchor Point at the top center (hinge point) and drives Z Rotation with a decaying sine pendulum (`amp * Math.sin(freq * dt * 2 * Math.PI) / Math.exp(decay * dt)`).
- **AE Recipe:** Set layer Anchor Point to top-center of badge, then apply `pkgPendulumSwingExpr(0.15, 18, 1.4, 2.8)` to `["Transform", "Rotation"]`.
- **Timing:** `1.2–1.8s` graceful settle into vertical rest.
- **Don't:** Always verify Anchor Point sits at the physical top hanging pin, never center.

### [P05] 3D Mechanical Hinge / Split-Flap Flip
- **Tags:** Architectural panel, airport split-flap display, exhibition card, broadcast ID.
- **Mechanism:** Pivots a flat 3D card cleanly around its top or left edge (`X Rotation: -90° → 0°` or `Y Rotation: 90° → 0°`) like a physical hinged plaque.
- **AE Recipe:** Enable `set_layer({threeDLayer: true})`, place `Anchor Point` flush on the hinged edge (e.g., `[cx, cardTop, 0]`), and animate `["Transform", "X Rotation"]` from `-88 → 0` with quintic settle (or slight damped overshoot). Add `Opacity 0 → 100` over the first 2 frames so edge-on `90°` never flashes a stray pixel line.
- **Timing:** `0.42–0.60s` IN, `0.30s` crisp fold OUT.
- **Don't:** Never flip past `90°` on text without hiding backfaces; keep camera perspective clean.

### [P06] Harmonic Breathing & Counter-Parallax
- **Tags:** Cinema, botanical, luxury ambient, exhibition loop.
- **Mechanism:** Soft sine vertical float (`±2–4px`) or slow opposite horizontal drift between background watermark and foreground copy keeps long holds feeling alive without distracting the eye.
- **AE Recipe:** Multiply sine by smooth `envIn * envOut` envelopes so breathing fades in cleanly after arrival and stops smoothly before exit.
- **Timing:** `1.5–2.2 rad/s` frequency, `2–4px` max float amplitude.
- **Don't:** Always expose a `Float Amount` or `Parallax Drift` Slider on `CTRL_*` so the editor can set `0` for absolute stillness.

---

## Optical Texture, Camera & Transition Primitives (`O01–O06`)

### [O01] Analog Film Grain / Risograph Print Pass
- **Tags:** Magazine collage, documentary, analog cinema, warm editorial print.
- **Mechanism:** Breaks sterile digital vector flatness with subtle fine monochrome noise (`3–6%`) so flat cards and ink feel printed on real stock.
- **AE Recipe:** Call `pkgAddFilmGrain(compId, layerId, 4.5)` (`ADBE Noise`: `Amount = 3–6`, `Use Color Noise = 0` monochrome!). Combine with subtle `pkgAddTactileEdge(compId, layerId, 1.8, 5, 40)` for Risograph print charm.
- **Timing:** Static or subtle natural frame-by-frame grain.
- **Don't:** Keep `Amount <= 7%` — heavy noise turns clean CJK small text muddy.

### [O02] Subtle Optical Chromatic Prism Split
- **Tags:** High-speed cut, automotive, kinetic stinger, optical lens energy.
- **Mechanism:** Briefly separates Red and Blue channels by `2–5px` ONLY during peak velocity frames (entry snap or transition cut), resolving to `0px` at rest.
- **AE Recipe:** Duplicate precomp/hero layer (or use 3 copies set to `ADD` blend mode), apply `ADBE Shift Channels` isolating R (`-0002=2, -0003=10, -0004=10`), G (`10, 3, 10`), B (`10, 10, 4`), and offset R/B X-position by `±4px * speedEnvelope` (returns to exact `0` during hold!).
- **Timing:** Peak `3–6` frames only during movement.
- **Don't:** Never leave permanent RGB fringe on readable resting text — it causes instant eye strain and screams cheap glitch template.

### [O03] Whip-Pan Kinetic Blur Transition
- **Tags:** Energetic commercial, sports, broadcast bumper, match-cut.
- **Mechanism:** Simulates a lightning-fast horizontal or vertical camera whip across a cut using edge-mirrored Motion Tile + Directional Blur peaking on the `CUT` marker.
- **AE Recipe:** Adjustment Layer across cut (`0.40–0.60s`), add `ADBE Tile` (`Output Width = 200`, `Mirror Edges = 1`) + `ADBE Motion Blur` (Directional Blur: `Direction = 90°` horizontal, `Blur Length` keyed `0 → 140 → 0` peaking sharply at `CUT`), plus fast position slide.
- **Timing:** `0.40–0.55s` total; `CUT` at exact peak blur frame.
- **Don't:** Always turn on `Mirror Edges` on Motion Tile so black frame edges never pull into shot.

### [O04] Spherical Lens Pop / Anamorphic Edge Warp
- **Tags:** Flagship tech reveal, energetic zoom transition, kinetic badge pop.
- **Mechanism:** Brief optical bulge (`ADBE Optics Compensation` with `Reverse Lens Distortion = 1`, `FOV: 65 → 0`, or `CC Lens` `Size` pop) adds physical glass momentum to a reveal or cut.
- **AE Recipe:** Add `ADBE Optics Compensation` to an Adjustment Layer or precomp, set `Reverse Lens Distortion` (`-0002`) to `1`, animate `FOV` (`-0001`) `55 → 0` over `0.35s` quintic settle (resting strictly at `0`).
- **Timing:** `0.30–0.45s` snap into flat undistorted rest.
- **Don't:** Never leave optical warp active during reading holds — warped CJK text looks broken.

### [O05] Editorial Paper Page Peel (`CC Page Turn`)
- **Tags:** Zine, magazine deck, gallery monograph, print brochure film.
- **Mechanism:** Peels a flat matte card or full-screen title card away cleanly like turning a thick cotton-paper page.
- **AE Recipe:** Apply `CC Page Turn` (`Fold Position` sweeping bottom-right → top-left, `Fold Radius = 55–85`, `Back Opacity = 100`, `Light Direction` soft neutral, `Paper Color` matching warm neutral).
- **Timing:** `0.55–0.80s` unhurried turn.
- **Don't:** Keep `Back Color` matte and light intensity restrained — default glossy plastic highlight looks dated.

### [O06] Kinetic Motion Trail Echo (`ADBE Echo`)
- **Tags:** Sports, music festival, kinetic poster, energetic graphic streak.
- **Mechanism:** Trails 3–5 decaying crisp ghost copies behind a fast-moving shape or bold display headline during its entrance rush.
- **AE Recipe:** Apply `ADBE Echo` (`Echo Time = -0.025`, `Number of Echoes = 4`, `Starting Intensity = 0.6`, `Decay = 0.62`, `Echo Operator = Composite in Back`). Because echoes collapse naturally onto the original when motion stops, resting text stays 100% crisp!
- **Timing:** Visible only during the `0.25–0.45s` fast move.
- **Don't:** Never use on slow drifting elements (creates muddy double-vision); works best with fast snappy quintic moves.
