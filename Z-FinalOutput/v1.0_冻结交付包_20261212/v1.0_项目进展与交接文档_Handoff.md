# 实验室成果宣传视频项目进展与交接文档（Handoff · v0012）

> **更新时间**：2026-12-12 11:32（CST）  
> **目标论文**：上海交通大学何光宇教授团队《以调节责任促内生安全：新型电力市场范式探索》（DOI: `10.7500/AEPS20250630021`）  
> **当前版本**：`v0012`（用户当前评分 **89 分**，MotionHarness Studio 工程已切换至 `FullFilmV12` 待逐帧精修）

---

## 1. 当前交付成果与工作区入口

| 项目 | 路径 / 地址 | 说明 |
| :--- | :--- | :--- |
| **终版成片 MP4** | `D:/2-视频制作/261029-实验室成果宣传/E-AePrOutput/v0012_真实绿科S级精剪全片_原生初华105x.mp4` | `1080×1920 @ 60fps`，`541.500s`（9 分 01.5 秒），`274.72 MB` |
| **35 帧实片核验表** | `D:/2-视频制作/261029-实验室成果宣传/E-AePrOutput/v0012_真实绿科S级全片35帧实片核验表.jpg` | 从成片实抽 35 帧带时间戳拼图 |
| **60 帧全片烟测表** | `D:/2-视频制作/261029-实验室成果宣传/E-AePrOutput/v0012_真实绿科全片60镜视觉核验表.jpg` | `v0012_烟测高清上卷_Act1_3.jpg` / `下卷_Act4_Outro.jpg` 位于 `E:/AgentData/Work/lab-promo-v4/` |
| **3900 审阅台卡片** | `v0002｜v0012满血动效全片`（`http://127.0.0.1:3900/r/review-3a949675234f589f`） | 已登记并校验 `HTTP 200` |
| **MotionHarness 工程** | `D:/2-视频制作/261029-实验室成果宣传/C-MidwayMaterials/mh_v007` | 入口 `src/project.ts` 已绑定 `FullFilmV12`，Studio 端口 `http://127.0.0.1:58382` |
| **全片音频母带** | `D:/2-视频制作/261029-实验室成果宣传/B-SourceMateries/v0013_真实绿科混音_105x/v0012_全片自然节奏母带_原生初华105x.wav` | 原生初华 GPT-SoVITS v2，`1.05×`、`48kHz`、`-14.3 LUFS`、`BGM Fireflies` |

---

## 2. 用户核心意见 × 对应修改落点对照表

### 2.1 文案与配音节奏
| 用户意见 | 对应修改与落点 |
| :--- | :--- |
| 去 AI 味（删“反直觉”、单字动形容词、“硬”字滥用、突兀过渡句、书面语），基于常识渐进式披露 | 冻结稿与精修稿见 `A-ProjectPreparation/v0004_旁白文案_冻结v1.md`、`v0006_旁白文案_精修v2_待定稿.md`；先讲通用发用电主体再引光伏与算例 |
| 弃用 Edge TTS；改用原生 GPT-SoVITS v2 三角初华；语速 `1.05×` 比 `1.10×` 更稳；句间停顿自然、保留句内气口 | 改用 WSL 原生 GPT-SoVITS v2 `uika`（`synth_v0011_uika_v2.py`），`build_v0012_natural_audio_and_timeline.py` 仅裁首尾静音（禁 `stop_periods=-1`），设 4 档停顿（逗号 `0.15s` / 分冒号 `0.24s` / 句内句号 `0.36s` / 句间 `0.38s` / 设问 `0.58s` / 幕间 `0.72s`） |
| **“调量”必须读 `tiáo liàng`**（非 `diào liàng`）；**“高峰阻塞”必须读 `zǔ sè`**（非 `zǔ sāi`） | `fix_zuse_2clauses_v0012.py` 用同音字“条量 / 阻瑟”重合成并入母带，字幕保持“调量 / 阻塞”；4 段实片抽听 MP3（`E:/AgentData/Work/lab-promo-v4/v12_qa_final/`）已实听核验 |
| 微信视频号 & B 站竖屏排版，仅需保证字幕不被底部遮挡；字幕每行不超过 16 字、无孤字 | `CaptionStripV10` 固定 `y=1472`、`36px`、`whiteSpace: 'nowrap'`；`timeline_full_v12.ts` 所有字幕均 `≤16` 字 |

### 2.2 视觉、动效、3D 与剪辑规范
| 用户意见 | 对应修改与落点 |
| :--- | :--- |
| **绝不能停下来**（运镜、AI 生视频不得静止渐出）、**消灭 `39s` 白屏**、**禁止素材复用与廉价分屏** | 1. 禁用 `pingpong` 与 `TopActTag`，全片 `0` 个 `"·"` 中圆点；<br>2. `V12Kit.tsx` 升级 `FluidPlate` 支持 `assets={[...]}` 多素材前向 `0.45s` 交叉叠化；<br>3. `CleanGreenStage` 通过 `useTime()` 持续微幅漂移背景网格；<br>4. `FullFilmV12.tsx` 恢复 `XF_PRE=0.42` / `XF_POST=0.16` 跨幕叠化，Act 2 去掉风电/铁塔上下分屏，45 项媒体资产零跨幕/零幕内复用 |
| **v0011 丢失丝滑动效退化为切镜**（`MeritOrder` 消失、多用户叠加 `M(t)` 消失、Act 3 3D→纸面消失） | `v0012` 放弃重写，直接基于 `V10` 3,708 行满血动效底盘升级为 `Act01SceneV12.tsx`–`Act07SceneV12.tsx`，100% 保留 `MeritOrder`、多用户曲线叠加 `M(t)`、Act 3 3D→纸面缩小、Act 5 两机组重算、Act 6 全部 608 行产业落地动画 |
| **配色需清亮绿科**，不要暗沉噪点也不要刺眼全绿 | `tokens_v12.ts` 采用陶瓷雾岩浅底（`#F3F5F2` → `#E7EBE6`）+ 克制工程绿（`#207458`）+ 火电青蓝（`#2A759E`）+ 工厂紫靛（`#6A5CA4`）三主体严格分色 |
| **Act 1**：零电价与实证负电价（山东/四川/浙江 `-0.05 ~ -0.20`）、华东真实净负荷曲线（去掉“六点”和“反而”）、热力图长出 3D 柱状图绕拍 | `Act01SceneV12.tsx`：`huadongTotalLoad - huadongPvCurve -> huadongNetLoad`（16:00–20:00 晚高峰）+ `Scene_T1_HeatmapBar_v6` 3D 绕拍 |
| **Act 2**：电价形成机理、`policy` 必须用**真实官网截图+有意义放大镜**、NEA 真实装机数据、区分台区储能 vs 用户侧储能 | `Act02SceneV12.tsx`：保留 `MeritOrderV10` + `PolicyOpticalLoupeV12` 依次放大 `policy_2015_doc9` / `policy_2017_doc1453` / `policy_2023_sx_gd_formal` + 国家能源局 `2015–2025`（`1.71→18.40` 亿千瓦）堆叠柱图 + 开放双栏对照 |
| **Act 3**：小算例改“小例子”、3D 双机组连续运镜缩小退居上方、下方渐进算清 `+20 / +200 / -100 / +100` | `Act03SceneV12.tsx`：`Scene_A_TwinTurbine_v6`（17.5s）平滑缩入顶部分析窗并切 `Scene_A_OverviewLoop_v6` 持续运转，下方纸面分步推算 |
| **Act 4**：棱镜改 **3/4 侧视**（不能横向压缩曲线）、集装箱无穿模弹性生长、替量+调量无遮挡箭头叠合 | Blender 4.1.1 新建并渲染 `Scene_B_PrismSide_v7.mp4`（690f @ 60fps）；`Act04SceneV12.tsx` 仅留顶栏单行主标不压 3D `M(t)` 与 `40%/35%/25%` 标签；接 `Scene_B2_Containers_v6` 与箭头叠合动画 |
| **Act 5**：光伏用未补帧原生帧率防抖动、面积严格守恒、去 AI 左彩条卡片 | `Act05SceneV12.tsx` 使用 `h3PvCleanNativeV10` + `pvBalancedTargetV12`（积分误差 `1.47e-16`）+ 极细横线三类角色曲线 |
| **Act 6**：火电爬坡变现、储能现货剧烈波动与 4 渠道、异质约束→黑箱外部履约、竞争定价、以时间换空间阻塞对比、年/月/日前收敛 + `N-1` | `Act06SceneV12.tsx` 保留全部 608 行动画并换用 `v11_10..17`、`h3HydroDam`、`s11Factory` 等不重复实景 |
| **Act 7**：回扣傍晚、同坐标 `Scene T7` 展平、蓝调“内生安全”非黑圈非全绿、预留何老师圆圈结语与智能用电网络 Logo | `Act07SceneV12.tsx`：接入 `Scene_T7_EndoFlatten_v6` + `v11_18→v11_19→h3GreenValleyV10`；顶部 1/3 蓝调天空 `160px` 横排「内生安全」（金句出现前平滑淡出，`hiddenRanges` 防字幕撞车）；`ProfHeSummaryPlaceholder` + `SmartPowerLogoOutro` |

---

## 3. Agent 自评、踩坑复盘与 89 → 95+ 分待办

### 3.1 当前实测质量基线（`v0012`）
- **静态规范门禁（`lint_v0012_spec.py` + `tsc --noEmit`）**：`0` 中圆点、`0` `TopActTag`、`0` `pingpong`、32 项媒体键零复用、`|∫PV-Target| = 1.47e-16`、`sum(congestion) = 950`、TypeScript 零报错。
- **30fps 全片扫描（`verify_v0012_final.py`，16,245 帧）**：`black_frames=0`、`blank_white_frames=0`、`flash_spikes=0`、`frozen_runs=0`，`ffmpeg -xerror` 全片解码零错误。

### 3.2 关键踩坑与教训
1. **`v0011` 重写导致动效退化（最大教训）**：为追赶“快节奏与去文字”，`v0011` 从零重写 1,100 行代码，结果把 `V10` 辛苦打磨的 `MeritOrder`、多用户叠加 `M(t)`、Act 3 3D→纸面和跨幕叠化全丢了，直接引起 `39s` 白屏与分数滑坡。**结论**：后续任何迭代必须基于 `Act01SceneV12`–`Act07SceneV12` 增量精修，严禁推倒重写。
2. **仅看缩略联系表会漏检瑕疵**：`v0012` 首次 60 帧烟测后，通过全分辨率 `1080×1920` `read_file` 目检 + Kimi 扫检才抓出「放大镜内部绿线横穿文字」「2023 政策图焦点偏上」「尾声双主标同时在场」「调节责任制副标淡入偏晚」4 处问题并在正式渲染前修掉。
3. **Windows 终端工具进程回收机制**：普通 `run_command` 退出后会关闭 Job Object 并杀掉子进程 `MotionHarness.exe`；需用 `IsDaemon: true` 配合常驻进程保活，`mh open` 方可稳定对桌面浏览器提供 `HTTP 200`。
4. **H3 / Metaso 生成额度记录**：Metaso 路径已消耗 `885.92 ≤ 1000` credits（余额 `615.80`），素材已全部落盘并完成 `v0007_video_frames` 抽帧索引（58 项）。

### 3.3 冲刺 95+ 分待完成事项（Next Actions）
1. **用户 Studio 逐帧审阅与微调**：在 `http://127.0.0.1:58382` 拖动时间轴标注具体秒数问题（如装饰字是否可再精简、单镜动画节奏快慢、时长是否需从 `9m01s` 进一步压缩）。
2. **何老师实拍替换占位**：录制何光宇教授总结发言（约 `13.5s`，对应 `520.781s–534.281s` 圆形蒙版 `492×492px`），替换 `ProfHeSummaryPlaceholder` 中的占位图标与占位音轨。
3. **音效（SFX）最终混音细修**：目前按 `sfx_manifest.json` 自动铺设了提示音，用户此前反馈拟音音效需最后统一调小音量并替换部分廉价感音效，待画面锁帧后精调 `build_v0012_natural_audio_and_timeline.py` 混音权重。

---

## 4. 多 Agent 与多模型分工工作模式（本机 SOP）

本轮严格遵循「按模型长板派工、苦活与审美严格隔离」的协作原则：

| 角色 / 入口 | 模型 / 工具 | 负责边界与产出 | 严格禁忌 |
| :--- | :--- | :--- | :--- |
| **总控编排与代码实施** | Antigravity 主控（Gemini 4 Neon） | 文案终审、React/TypeScript 场景编写、Blender 脚本改造、全流程脚本与质检验收 | 不得用普通短命令启动需长驻的本地服务；严禁删除文件（只移至 `E:/AgentData/待人工删除/`） |
| **视觉 / 3D 艺术总监** | **Kimi K3.1 Pro**（本地 `:8790`，多模态） | 评审 3D 渲染帧与 60 镜烟测联系表，输出 CSS/坐标/对比度/安全区参数级建议（`v0012_kimi_minimax_design_review.md`、`v0012_kimi_smoke_sweep.md`） | — |
| **文案与审美第二视角** | **AGY 内置 Claude Opus 5.5**（及 **MiniMax M4** `opencode-go`） | 辅助文案去 AI 味迭代、信息密度与科普节奏评审（注：本轮 MiniMax M4 接口返回空，已降级由 Kimi 视觉+主控兜底） | **明确不用** Codeflow 的 Claude |
| **苦活与批处理执行** | DSH（Codeflow DeepSeek） / 本地 Python 脚本 | 视频抽帧索引、批量转写、B 站参考拉取与素材整理 | **严禁**让 DeepSeek Flash 参与建模、排版、配色及任何审美决策 |
| **AI 生图 / 生视频** | 本地 MOSS（`8198`）+ Metaso 开放平台（MiniMax-H3 2K） | MOSS 生成无伪字高清底图（调度厅/电厂等），Metaso 768P 草案→2K 升清输出 60fps 实景（`v11_01`–`v11_19`） | 光伏等高频精细结构（`h3PvCleanNativeV10`、`v11_01`）保持原生帧率，**严禁 RIFE 补帧** |
| **3D 动画引擎** | Blender 4.1.1 EEVEE（`F-3DProject/v006_real_green_3d/`） | 6 套真实绿科 1:1 60fps 3D 镜头（`Scene_T1`、`Scene_A`、`Scene_A_OverviewLoop`、`Scene_B_PrismSide_v7`、`Scene_B2`、`Scene_T7`） | 必须兼容 Blender 4.1.1 `BLENDER_EEVEE` API |
| **语音合成引擎** | WSL Ubuntu-24.04 原生 GPT-SoVITS v2（`uika`） | 全片 139 条分句初华原声合成，按同音字策略保障专业术语读音 | 禁用 Edge TTS；禁用 `stop_periods=-1` 砍句内气口 |

---

## 5. 关键源码、脚本与复现命令

### 5.1 前端工程源码（`mh_v007/src/`）
- `project.ts` / `FullFilmV12.tsx`：工程入口与 7 幕总调度
- `components/V12Kit.tsx`：`CleanGreenStage`、`FluidPlate`（多素材前向叠化）、`CaptionStripV10`、`PolicyOpticalLoupeV12`、`ProfHeSummaryPlaceholder`、`SmartPowerLogoOutro`
- `lib/tokens_v12.ts` / `lib/timeline_full_v12.ts`：色板、华东负荷函数、光伏守恒曲线、`V12_REEL` 时间轴
- `scenes/Act01SceneV12.tsx` .. `Act07SceneV12.tsx`：七幕全部动效源码

### 5.2 管线脚本（`E:/AgentData/Work/lab-promo-v4/`）
1. **音频与时间轴重混**：`D:/anaconda3/python.exe E:/AgentData/Work/lab-promo-v4/build_v0012_natural_audio_and_timeline.py`
2. **静态与 TypeScript 检查**：
   ```bash
   D:/anaconda3/python.exe E:/AgentData/Work/lab-promo-v4/lint_v0012_spec.py
   unset NODE_OPTIONS && cd "D:/2-视频制作/261029-实验室成果宣传/C-MidwayMaterials/mh_v007" && npx tsc --noEmit
   ```
3. **60 帧全尺寸烟测**：`D:/anaconda3/python.exe E:/AgentData/Work/lab-promo-v4/run_v0012_full_pipeline.py --mode smoke`
4. **全片 60fps 双路并行渲染与合流**：`D:/anaconda3/python.exe E:/AgentData/Work/lab-promo-v4/run_v0012_full_pipeline.py --mode render`
5. **成片 30fps 全扫描质检 + 35 帧表 + 3900 登记**：`D:/anaconda3/python.exe E:/AgentData/Work/lab-promo-v4/verify_v0012_final.py`

---

## 6. 第一版冻结交付包（v1.0）与第二版（v2.0）迭代基线说明

2026-12-12 12:29 已将 `v0012`（89 分）正式冻结为 **v1.0 交付基线**，供后续基于 MotionHarness Studio 修改单继续迭代 v2.0 使用：

### 6.1 冻结交付包内容与校验
- **交付包目录**：`D:/2-视频制作/261029-实验室成果宣传/Z-FinalOutput/v1.0_冻结交付包_20261212/`
  - `v1.0_真实绿科S级精剪全片_原生初华105x.mp4`（`274.72 MB`，SHA256 前缀 `c44095064dfb98e1`）
  - `v1.0_全片自然节奏母带_原生初华105x.wav`（`148.73 MB`，SHA256 前缀 `323b760a1bf014c9`）
  - `v1.0_35帧实片核验表.jpg`（`0.41 MB`）、`v1.0_60镜全片视觉核验表.jpg`（`0.81 MB`）
  - `v1.0_旁白文案_精修v2.md`、`v1.0_项目进展与交接文档_Handoff.md`、`v1.0_交付清单与校验_MANIFEST.md`
  - `v1.0_Studio修改单导出.json`（已导出您在 Studio 中留存的 **52 条**「修改单」标记，可直接作为 v2.0 逐帧精修输入清单）
- **可编辑源码冻结归档**：`D:/2-视频制作/261029-实验室成果宣传/H-ProjectPackage/v1.0_v0012_可编辑工程冻结包_20261212.zip`
  - 共打包 **76 个文件**（`12.81 MB`，SHA256 `72b395c271d99d012320b2662e761f3b6491df8f74d43918e671e8e41f75a98c`），涵盖 `mh_v007` 全部配置文件、`document.json`、`src/**`、预览 MP3 音轨及 `E:/AgentData/Work/lab-promo-v4/` 全部 `v0012` 渲染/质检脚本（重型视频底材 `assets/media/` 与 `node_modules/` 保留在 `C-MidwayMaterials/mh_v007/` 原位）。

### 6.2 第二版（v2.0）接续迭代纪律
1. **只读保护**：`Z-FinalOutput/v1.0_冻结交付包_20261212/` 与 `H-ProjectPackage/v1.0_v0012_可编辑工程冻结包_20261212.zip` 作为第一版不可变回滚基线，后续修改一律禁止覆盖写入。
2. **工作区接续**：直接在 `C-MidwayMaterials/mh_v007/`（或从此 ZIP 解压新建独立工程目录）对照 `v1.0_Studio修改单导出.json` 中的 52 条修改意见逐项迭代。
3. **成片输出规范**：v2.0 重渲染请输出至 `E-AePrOutput/v0013_*.mp4`（或全新命名），经 `lint_v0012_spec.py` + `tsc --noEmit` + `verify_v0012_final.py` 验证通过后，再新建 `Z-FinalOutput/v2.0_*` 交付目录。
