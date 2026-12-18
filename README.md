# AE Packaging Skill (`v1.6`)

[![License: MIT + CC BY 4.0](https://img.shields.io/badge/License-MIT%20%2B%20CC%20BY%204.0-blue.svg)](LICENSE)
[![After Effects](https://img.shields.io/badge/Adobe-After%20Effects-9999FF.svg)](https://www.adobe.com/products/aftereffects.html)
[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-1B365D.svg)](SKILL.md)

**面向 Adobe After Effects（配合 AE MCP 工具链）的高质感、反 AI 模板化动态图形包装 Agent Skill。**
覆盖人名条（Lower Thirds）、标题/章节卡、标注 Callout、数据图表/PK 对比、转场套件、角标、落版片尾等 **12 类包装工程**。从真实画面与文案出发，通过 **6 轴艺术指导语法**、**模块化文字/图形动效原语**、**同款克隆复用优先工作流** 与 **双闭环像素级质检**，让每部片子拥有专属视觉轮廓与物理动势，同时保持全程可编辑、CJK 双语安全与时长自适应。

> **English**: An anti-AI-slop, non-template motion graphics packaging Agent Skill for **Adobe After Effects** (driven via After Effects MCP tools). Covers **12 packaging categories** with **6-Axis Design Grammar**, composable **ES3 ExtendScript builders** (`lib_packaging.jsx` & `batch_instantiate.jsx`), **reuse-first comp cloning**, CJK font probing, responsive `thisComp.duration` / `sourceRectAtTime` rigs, and **dual-loop pixel QA**.

---

## 核心特性 Highlights

- **拒绝“矩形框 + 引线”AI 模板味（6-Axis Design Grammar）**：不预设固定样式菜单，根据影片题材/实拍画面调色板与物理材质选择空间轮廓（无边框纯排版、弧形轨道、印章胶囊、极简建筑色块等），遵循 *Quiet Chrome, One Bright Moment*。
- **同款包装克隆复用优先（v1.6 新增）**：无论是 `3+` 批量实例化（`pkgBatchInstantiate`），还是后续跨轮次自然语言追加 `1–2` 条同款人名条/标题卡/标注，均强制优先检索工程已有同类合成分支并通过 `duplicate_comp({deep: true})` 克隆只改文案/主色/时长，大幅减少重复代码输出与 Token 消耗并确保全片视觉统一。
- **工程级可编辑结构（Clean Rig）**：`CTRL_*` 恒等空物体控制、单点驱动配色（`pkgLinkColor`）、`sourceRectAtTime(tRef, false)` 防溢出自适配文本框、`thisComp.duration` 响应式退场时间，以及一键导出 `.mogrt` 模板友好结构。
- **CJK 中英双语字体安全**：`pkgProbeFonts()` 探测本机真实已装 PostScript 字体名，规避 AE 静默回退默认字体、假粗斜与中西文混排基线错位。
- **双闭环质量门禁（Dual-Loop QA Gate）**：回读核验字体/边界/表达式 + 输出降采样 Hero 帧与 6 格 Motion Contact Sheet 肉眼审计（核查中段入场物理动势、禁止无意义装饰文案与廉价特效堆砌）。

---

## 目录结构 Structure

```text
ae-packaging-skill/
├── SKILL.md                             # 主路由与 6 步标准化工作流（v1.6）
├── LICENSE                              # MIT + unslop (CC BY 4.0) 署名声明
├── examples/
│   ├── editorial-lower-third.md         # 杂志级人名条参考构建说明
│   └── editorial-lower-third-hero.png   # Hero 帧参考成图
├── references/
│   ├── brief-to-design.md               # 简报解码、6 轴艺术指导与新动效机制提炼协议
│   ├── ae-slop-signs.md                 # AI 模板味识别清单与打磨修复规范
│   ├── motion-text.md                   # 文字动效与原生 Multi-Animator 引擎（T01–T24）
│   ├── motion-graphics.md               # 图形/有机/触感原语库（G01–G16）
│   ├── motion-physics-optics.md         # 次级物理与光学效果（P01–P06, O01–O06）
│   ├── native-effects-cookbook.md       # AE 原生图层效果菜谱（E01–E20）
│   ├── category-editorial.md            # 字幕/人名条/标题卡/角标/转场/片尾（C01–C06）
│   ├── category-data-spatial.md         # 表格/数据图表/时间轴/地图路径/Callout/UI（C07–C12）
│   ├── archetypes.md                    # 节奏预算与微音效节奏点
│   ├── cjk-typography.md                # 中英双语排版、字距行距与安全区规范
│   └── clean-rig-patterns.md            # 控制器、自适应表达式、保护区与 .mogrt
└── scripts/
    ├── lib_packaging.jsx                # 核心 ES3 ExtendScript 封装与原语构建库
    └── batch_instantiate.jsx            # Hero 合成深度复制与批量改字/改色/改时长工具
```

---

## 安装与使用 Quick Start

1. 将本仓库目录放入你的 Agent Skills 目录（例如 Antigravity 全局技能目录 `~/.gemini/config/skills/ae-packaging` 或项目 `.agents/skills/ae-packaging`）。
2. 确保已配置 **After Effects MCP**（需配合底层的 `after-effects` skill 使用；本技能专注于包装设计语法与工程结构，MCP 工具调用规范由 `after-effects` 负责）。
3. 在对话中提出需求即可触发，例如：
   - *“按这条采访画面的色调，做一个新闻杂志风双语人名条，名字 XXX，职位 YYY”*
   - *“参照刚刚做好的那条人名条，再补两张同款人物条，分别改成 AAA / BBB”*
   - *“审计当前合成的包装质感，去掉模板味”*

---

## Changelog

### v1.6 (2026-12-17)
- **Reuse-first Cloning Rule (`SKILL.md` Steps 1 & 6)**：补全跨对话/单条追加（`1–2` 条）同款包装场景的复用铁律——强制优先从 `get_project_summary` 查找同类已验收合成，通过 `duplicate_comp({deep: true})` 或 `pkgBatchInstantiate()` 克隆改字/改色/改时长，避免无谓重跑从头建图脚手架，节省 Token 并保证全片风格一致性。
- 新增标准化公开仓库 `README.md` 与 `LICENSE`（保留 `unslop` CC BY 4.0 署名）。

---

## 致谢与许可 Acknowledgments & License

- 核心反 AI 模板化（anti-slop）哲学与审计标准借鉴并扩展自 **Damir Sokolovsky** 的开源项目 **`unslop`**（基于 **CC BY 4.0** 协议）。
- 仓库其余内容采用 **MIT License** 开源，详见 [LICENSE](LICENSE)。
