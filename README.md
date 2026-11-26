<p align="center">
  <img src="assets/icon-512x512.png" alt="Eye Inspector logo" width="136" height="136" style="border-radius: 30px;">
</p>

<h1 align="center">Eye Inspector — 这图不对劲 · 摸鱼质检员</h1>

<p align="center">
  一款零依赖、离线秒开的 <strong>眼力找不同 × 必选诅咒肉鸽</strong> 小红书小工具小游戏（原生 HTML5 / CSS3 / ES2017 JavaScript）。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-ff2442?style=flat-square" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/HTML5-Canvas_2D-E34F26?style=flat-square&amp;logo=html5&amp;logoColor=white" alt="HTML5 Canvas 2D">
  <img src="https://img.shields.io/badge/JavaScript-ES2017_Vanilla-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black" alt="ES2017 Vanilla JS">
  <img src="https://img.shields.io/badge/Web_Audio-Synth-2b9cd8?style=flat-square" alt="Web Audio Synth">
  <img src="https://img.shields.io/badge/Sweep_Test-3000_Levels_Pass-339933?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="3000 Levels Passing">
</p>

---

## 游戏简介

在一屏满满当当的萌猫、奶茶、便利贴与团子中，**3 秒揪出混在里面的「伪人」**！游戏围绕**小红书离线 H5 小工具容器规范**打造，打包后仅 **33 KB**、零外部图片与音频依赖：开局 3×3 轻松热身，第 2 关切入上下双图找不同，每过阶段抽取护眼/爆分肉鸽词条；进入 Boss 节点前**必须承接 1 道视觉或规则诅咒**（如随手指照明的「深夜手电筒」、全盘微晃「晕头转向」、随机配色干扰等），以更高风险换取高额倍率，并在结算生成带隐藏答案卡关原图的 **3:4 视力诊断书战报**，一键晒到评论区让搭子帮忙找。

## 实机画面预览

| 首页与三档难度选择 | 上下双图找不同（第 2 关） |
| :---: | :---: |
| <img src="assets/screenshots/01-home.png" alt="首页与难度选择" width="260"> | <img src="assets/screenshots/02-spot-diff.png" alt="上下双图找不同" width="260"> |
| **阶段肉鸽词条三选一** | **结算页与 3:4 视力诊断书战报** |
| <img src="assets/screenshots/03-rogue-cards.png" alt="阶段肉鸽词条三选一" width="260"> | <img src="assets/screenshots/04-result-poster.png" alt="结算页与视力诊断书战报" width="260"> |

## 核心爽点与特色

- **6 大玩法防重复轮换（程序化矢量绘制）**：
  - 集成 **喵星伪人、上下双图找不同、摸鱼错字（32 组热梗词库）、魔鬼色感、奶茶质检、深夜团子** 6 种模式；
  - 采用独立确定性 PRNG 与跨袋去重洗牌袋，经 **3,000 关种子扫测验证永不连续两关重复同一模式**；
  - 后期引入 **2~3 个多目标同时捉拿**（每抓到 1 个即时补时）与每隔约 2 秒偷偷眨眼、冒珍珠或发抖的**动态偷动伪人**。
- **3 档难度梯度 + 强制叠加诅咒肉鸽**：
  - 支持首屏一键切换 **休闲摸鱼（×0.8）/ 标准质检（×1.0）/ 炼狱散光（×1.6）**，每档独立配置开局时间、色差保护底线与诅咒频率；
  - 每过 3 关弹出 **护眼/爆分三选一**（9 种词条：钛合金狗眼、续命冰美式、强迫症清理、防手抖护盾、连击狂魔、三秒神眼等）；
  - 每逢 Boss 节点弹出 **必选诅咒二选一**（6 道诅咒：深夜手电筒、晕头转向、花里胡哨干扰、沙漏加速、高压严审、伪人觉醒），持续叠加并永久抬升总分倍率。
- **Trauma² 平滑手感 + 零体积合成音效**：
  - 使用基于真实时间衰减的 **Trauma² 正弦平滑震屏**、Boss 击破 85ms 顿帧与彩色爆裂粒子；
  - 全程采用原生 `Web Audio API` 合成连击五声音阶、局部命中、诅咒警报与结算音效，0 外部 MP3 体积。
- **小红书原生端能力深度适配（严格离线合规）**：
  - 自动适配顶部胶囊安全区（`getWindowInfo`）、游玩屏幕常亮（`setKeepScreenOn`）、防误划关闭挽留（`setCloseRetentionEnabled`）、振动反馈（`vibrateShort`）；
  - 结算实时用 Canvas 生成 **3:4 视力诊断书（含隐藏答案的卡关原图与可切换揭晓红圈）**，支持带图发评论求助（`interactionOpenApi`）、发笔记晒战报（`postNote`）、保存相册（`saveImageToPhotosAlbum`）与官方 `setStorage` 图鉴/纪录存档，外部浏览器自动优雅降级。

## 快速开始

本项目**零第三方依赖**，无需 `npm install` 或任何构建工具：

### 1. 本地试玩

- **方式 A（直接打开）**：直接用浏览器打开 [`dist/index.html`](dist/index.html)。
- **方式 B（本地 HTTP 服务）**：
  ```powershell
  python -m http.server 8080 -d dist
  ```
  浏览器访问 [http://127.0.0.1:8080](http://127.0.0.1:8080)（建议在开发者工具中切换为手机竖屏视图体验）。

### 2. 操作速查

| 操作 | 说明 |
| --- | --- |
| **点击抓捕异常** | 在矩阵或上下双图对照区点击不对劲的目标；多目标关每命中 1 个立即补时 |
| **手指拖动照明** | 背负「深夜手电筒」诅咒时，拖动或点击屏幕即可移动照明光圈 |
| **底部主动技能** | 使用「缩小范围」高亮异常所在半区，或「冻结 5 秒」暂停倒计时 |
| **结算晒图求助** | 点击「揭晓/隐藏答案」切换红圈，一键保存或带图发往小红书评论区 PK |

### 3. 打包为小红书小工具 ZIP

小红书小工具要求 `index.html` 直接位于 `.zip` 根目录（不可多套一层 `dist/` 目录）：

```powershell
python -c "import os, zipfile; zf=zipfile.ZipFile('eye-inspector.zip','w',zipfile.ZIP_DEFLATED); [zf.write(os.path.join('dist',f),f) for f in sorted(os.listdir('dist')) if os.path.isfile(os.path.join('dist',f))]; zf.close()"
```

## 目录结构

```text
eye-inspector/
├── assets/
│   ├── screenshots/              # 实机运行截图（首页、双图找不同、肉鸽词条、结算诊断书）
│   ├── icon-512x512.png          # 1:1 小工具发布图标（512×512 PNG）
│   ├── cover-900x1200.png        # 3:4 带标题小红书宣传封面（900×1200 PNG）
│   └── cover-clean-900x1200.png  # 3:4 无字纯插画备选封面
├── dist/                         # 小红书小工具离线静态包根目录（可直接打包）
│   ├── index.html                # 首屏 9:15 预览直出、3×3 试玩与三界面容器
│   ├── style.css                 # 奶油波普手账风样式（Chrome 61 基线 + 安全区适配）
│   ├── game.js                   # 纯函数关卡引擎、6 大程序化 Canvas 2D 绘图与肉鸽状态机
│   └── xhs.js                    # 小红书容器 JS API 适配层、Web Audio 音效与 3:4 战报绘制
├── test.mjs                      # Node.js 自动化测试（200 种子 × 15 关 = 3,000 关扫测）
├── .gitignore
└── README.md
```

## 运行自动化测试

使用 Node.js 18+ 运行确定性种子、3,000 关防重复扫测、难度/诅咒节奏、词条去重与 Trauma 衰减校验：

```powershell
node test.mjs
```
