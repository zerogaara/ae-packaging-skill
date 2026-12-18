# CJK Typography, Optical Alignment & Safe Zones

This module overrides generic Latin typography defaults whenever Chinese (Simplified/Traditional) or bilingual CJK + Latin copy appears in After Effects.

---

## 1. Mandatory Font Verification (PostScript Names Only)

After Effects requires **PostScript names** (e.g., `SourceHanSerifCN-SemiBold`), NOT Windows/macOS family display names (`Source Han Serif CN`). Passing an unknown name fails silently and falls back to an ugly default font.

1. **Always probe first** using `pkgProbeFonts(candidates)` from [../scripts/lib_packaging.jsx](../scripts/lib_packaging.jsx) (wraps `app.fonts.getFontsByFamilyNameAndStyleName`).
2. **Always verify after creation** via `get_layer_full({compId, layerId, include: ["text", "bounds"]})` and inspect `text.font`.
3. **Never enable Faux Bold or Faux Italic** on CJK layers — it smears strokes and breaks hinting. Pick real font weights.

### Preferred CJK + Latin Pairings (Probe in Priority Order)

| Role | Preferred CJK Fonts (PS Name Hints) | Preferred Latin / Number Partners |
|---|---|---|
| **Editorial Serif Title** | `SourceHanSerifCN-SemiBold`, `SourceHanSerifCN-Bold`, `NotoSerifSC-SemiBold` | `Inter-SemiBold`, `Montserrat-SemiBold` |
| **Modern Sans Title** | `SourceHanSansSC-Medium`, `HarmonyOS_Sans_SC_Medium`, `NotoSansSC-Medium`, `AlibabaPuHuiTi-Medium` | `Inter-SemiBold`, `Inter-Medium` |
| **Clean Body / Subtitle** | `SourceHanSansSC-Regular`, `HarmonyOS_Sans_SC`, `NotoSansSC-Regular`, `MicrosoftYaHei` (last resort) | `Inter-Regular`, `SourceCodePro-Regular` |
| **Technical / Data Figures** | Pair CJK labels (`SourceHanSansSC-Regular`) with dedicated Latin/Mono figure layer | `Inter-SemiBold`, `SourceCodePro-Medium` |

---

## 2. CJK Hierarchy, Tracking & Punctuation Rules

- **Size Ratio:** Main Title to Subtitle should sit between `1.8:1` and `2.2:1` (e.g., `38px / 19px` or `44px / 22px`). Micro metadata tags sit at `12–14px`.
- **Tracking (Letter Spacing):**
  - CJK Headlines (`32–56px`): `+30` to `+60` (gives Chinese square glyphs editorial breathing room)
  - CJK Subtitles (`18–24px`): `+50` to `+90` (improves scan speed over moving video)
  - Latin Micro-tags (`12–14px` uppercase): `+140` to `+200`
  - **Never use negative tracking on CJK text** — characters collide immediately.
- **Line Height (Multi-line CJK):** Set `leading` to `1.35x – 1.50x` of `fontSize` (tighter than `1.25x` causes vertical crowding on dense strokes).
- **Bilingual Spacing & Punctuation:**
  - Insert a thin buffer (1 space or 2 spaces around `/` and `·`) between Chinese and Latin/numbers: `林深  /  视觉艺术指导 · 独立策展人` rather than cramped `林深/视觉艺术指导·独立策展人`.
  - Use full-width Chinese punctuation inside Chinese sentences (`，。、`) and clean minimal separators (`·` or `/`) in lower-third metadata.
  - **No trailing periods** on lower thirds, chapter titles, callout labels, or endtag slogans.

---

## 3. Optical Alignment via `sourceRect` (Never Guess Baselines)

CJK glyphs extend far above the baseline (`top ≈ -0.85 * fontSize`) and only slightly below (`bottom ≈ +0.09 * fontSize`), whereas Latin uppercase sits almost entirely above baseline (`top ≈ -0.74 * fontSize, bottom ≈ 0`).

After creating text layers, read `sourceRect` from `get_layer_full({include: ["bounds"]})` at resting time `tRef`:
- Actual glyph top in comp Y: `glyphTop = posY + sourceRect.top`
- Actual glyph bottom in comp Y: `glyphBottom = posY + sourceRect.top + sourceRect.height`
- Optical vertical center: `optCenterY = (glyphTop + glyphBottom) / 2`

**Rules:**
1. Align small icons/dots/diamonds to `optCenterY`, **not** `posY`.
2. Balance card padding optically: `topPad = glyphTop_firstLine - cardTop` should match `bottomPad = cardBottom - glyphBottom_lastLine` within `±2px` (typically `16px–24px`).
3. Size every text layer's clip matte (`MATTE_*`) with `6–8px` headroom above `glyphTop` and `5–6px` below `glyphBottom` so tall strokes and Latin descenders (`g, j, p, q, y`) never clip.

---

## 4. Multi-Aspect Safe Zones (Broadcast + Domestic Social Platforms)

Always check comp dimensions and place packaging inside the relevant safe zone:

| Format | Dimensions | Safe Packaging Zone (`x`, `y`) | Critical Obstacles to Avoid |
|---|---|---|---|
| **16:9 Landscape** (TVC / 宣传片 / B站 / YouTube) | `1920 × 1080` | Left `>= 120` (title-safe `192` for strict broadcast), Right `<= 1800`, Top `>= 80`, Bottom `<= 968` | Bottom subtitle band (`y = 950–1030`) if burned-in dialogue captions also exist; nudge Lower Third up to `y_bot <= 930` when dual-stacked with dialogue subtitles |
| **16:9 4K** | `3840 × 2160` | Exactly `2×` all 1080p values | Same as 1080p |
| **9:16 Vertical** (抖音 / 视频号 / 小红书 / Reels) | `1080 × 1920` | Left `>= 64`, Right `<= 920` (avoid right action buttons!), Top `>= 220`, Bottom `<= 1480` (avoid bottom caption/account bar!) | Right column `x > 920, y = 950–1600` (like/comment/share icons); Bottom `y > 1520` (username, description, progress bar); Top `y < 200` (status bar + tabs) |
| **1:1 Square** (展厅大屏 / 信息流) | `1080 × 1080` | Left `>= 72`, Right `<= 1008`, Top `>= 72`, Bottom `<= 996` | Keep lower-third width `<= 78%` of frame width so it breathes |
