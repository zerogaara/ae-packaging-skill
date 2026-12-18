# Benchmark Example: Architectural Editorial Lower Third (`LowerThird_Editorial_01`)

A verified v1.1 reference build demonstrating **Quiet Chrome + One Bright Moment**, CJK optical balance, live auto-sizing, and clean asymmetric motion.

![Verified Hero Frame at 2.0s](./editorial-lower-third-hero.png)

## 5-Line Direction
- **Film / Context:** Design exhibition / documentary interview overlay for 16:9 1080p playback.
- **Character:** Architectural, restrained, subtly warm.
- **World:** Dark architectural obsidian & brushed champagne brass under soft gallery lighting.
- **Moment:** Brushed champagne gold left vertical spine (`4px`, vertical metallic ramp) + single diagonal specular glass sweep on entry.
- **Signature:** Flush `15×15px` champagne gold architectural L-brackets hugging the card's top-right and bottom-right corners.

## Measured Specs (1920 × 1080, 30 fps, 6.0 s)
- **Anchor & Safe Position:** Left `x = 128`, Vertical center `y = 890`, Height `136px` (`y: 822..958`, bottom margin `122px`).
- **Optical Vertical Balance (measured via `sourceRect`):**
  - `TXT_Tag` (`Inter-SemiBold`, `13px`, tracking `+180`, `#D8A86E`) at `[178, 847]` → top pad `15.4px`
  - `Accent_Dot` (`5.5×5.5px` rotated `45°`) centered at `[164, 842]` (optical vertical center of `TXT_Tag`)
  - `TXT_Title` (`SourceHanSerifCN-SemiBold`, `38px`, tracking `+45`, `#F5F3EE`) at `[160, 895]` → `15.4px` gap below tag
  - `Divider_Rule` (`1.2px` `#D8A86E` @ `68%`) at `y = 911` (`Trim Paths` End `0→100` IN, Start `0→100` OUT)
  - `TXT_Subtitle` (`SourceHanSansSC-Regular`, `19px`, tracking `+70`, `#B8BECB`) at `[160, 939]` → bottom pad `15.6px`
- **Surface & Depth:**
  - `BG_Card`: `#1F2430 → #11131A` ramp, `92%` opacity, `roundness: 2` (flush with corner brackets)
  - `BG_Border`: `1.2px` `#F5F3EE` stroke at `16%` opacity
  - `BG_Shadow`: `#030407`, `ADBE Gaussian Blur 2` (`42`, Repeat Edge Pixels `0`), `50%` opacity
  - `BG_Preview_Guide`: locked `Guide Layer` (transparent on export)
- **Motion Beats:**
  - `0.00–0.30s` Spine vertical launch → `0.10–0.68s` Card unfold (`Out 16% / In 88%`) → `0.18–0.86s` Tag/Title/Rule/Subtitle staggered masked rise → `0.42–1.32s` Specular sheen (`SCREEN`, `14%`) → `1.25–4.75s` Rock-steady Hold (`hold` keys) → `4.74–5.65s` Reverse clean exit (`Out 78% / In 22%`).
