# 「简洁浏览器起始页」项目开发报告 · Part 2（液态玻璃重构与性能调优）

> **数据来源**：DeepSeek Harness 会话日志 `session.v4.jsonl`（含 25 张自动化验证截图）  
> **前序报告**：[起始页开发报告part1.md](./起始页开发报告part1.md)（覆盖 2026-09-08 ~ 2026-11-04 的 v1.0–v1.8 全部 66 条对话）  
> **报告基准版本**：`DS起始页_RW1.8_v1.1.html`（153,412 字节）  
> **报告日期**：2026-12-25

---
#####[开发者Oico注]该开发报告是deepseek起始页项目的历史版本报告。各版本放在“D:\DeepseekHarness\杂项\Browser_Homepage_Rework”，从DS起始页_RW1.8_v1.0到DS起始页_RW1.8_v1.1的两个文件。这些版本全部采用deepseek Harness，使用deepseekflash模型从part1继续开发。
---

## 一、续作概览与核心指标

### 1.1 与 Part 1 的承接关系

在 Part 1（`fb336805`）中，项目于 **2026-11-04** 定稿为单文件 2,327 行的 `deepseek起始页_v1.8.html`（116.5 KB）。其中在 **10 月 28 日（Msg 51–53）**，用户曾尝试为搜索框添加“保留毛玻璃的光学透镜折射效果”，但由于简单的噪声位移滤镜视觉观感不佳而果断回滚。

22 天后（**2026-11-26**），用户将 `deepseek起始页_v1.8.html` 移入 **DeepSeek Harness（`dsh`，`cordis` Agent 预设）** 工作区，借助 Agent 的**联网拉取参考仓库、本地脚本编辑、`ego-browser` 真机渲染截图与 Chromium 性能剖析**能力，完整实现了高水准的 **「液态玻璃（Liquid Glass）」搜索框预设**，并攻克了与原有呼吸动画叠加导致的卡顿问题，最终演进至 **`DS起始页_RW1.8_v1.1.html`**。

### 1.2 会话基础信息与量化统计

| 项目属性 | 详情 |
| --- | --- |
| **会话 ID** | `session-28460bcc-b6b3-4c6c-8c0b-1f5a388b51fb`（格式版本 `v4.jsonl`，共 1,331 行 / 4.08 MB） |
| **使用模型** | `deepseek-flash`（`deepseek-official` · `reasoningEffort: high` · `contextWindow: 1,048,576` · `maxTokens: 256,000`） |
| **开发工具环境** | DeepSeek Harness（`cordis` 预设 · `workspace-write` 沙箱 · `approval/policy: ask`） |
| **原始工作区** | `D:\DeepseekHarness\杂项\Browser_Homepage_Rework` |
| **活跃开发时段（UTC+8）** | `2026-11-26 21:32:26` ~ `2026-11-26 22:19:30`（总耗时 **47 分钟**；`2026-12-02 17:11:05` 仅记录一条 `session/end-seed` 归档事件） |
| **交互与执行密度** | **8 个 Turn** · **181 个推理 Step** · **187 次工具调用** · **29 次用户授权审批** · **25 张截图查验** |
| **产物版本演进** | `deepseek起始页_v1.8.html`（116,547 B）→ `DS起始页_RW1.8_v1.0.html`（149,391 B，+28.2%）→ **`DS起始页_RW1.8_v1.1.html`（153,412 B，+31.6%）** |

#### 工具调用分布统计（总计 187 次）

| 工具名称 | 调用次数 | 主要用途 |
| --- | ---: | --- |
| `pwsh` | 56 | 启动本地 HTTP 服务、运行 12 轮视觉测试与 9 轮性能/回归基准脚本、ACL 权限修复、文件重命名 |
| `edit` | 35 | 对起始页 HTML 进行增量 CSS / DOM / JS 改造与性能重构 |
| `write` | 26 | 编写 `round-01~12.mjs`、`perf-01~06.mjs`、`verify-01~03.mjs` 等浏览器自动化脚本 |
| `read_image` | 25 | 逐帧审阅渲染截图（条纹折射、亮暗壁纸、局部放大图、设置面板、性能前后对比） |
| `read` / `grep` / `glob` | 23 | 精读原 HTML 与参考引擎 `liquid-glass.js`、定位代码锚点 |
| `web_fetch` | 9 | 获取 `xiaofangstudio/liquid-glass-web` 仓库 README、算法文档、核心源码与展示页 |
| `validate_dsh_ui` | 5 | 校验面向用户展示的结构化卡片与性能数据表 |
| `job_kill` / `skill` / `todo_write` / `load_workspace_dependencies` | 8 | 管理本地服务器后台进程、加载 `diagnose-windows-sandbox-acl` 与 `ego-browser` 技能、维护任务清单 |

---

## 二、全流程开发时间线（8 个 Turn 闭环复盘）

与 Part 1 的“纯对话贴全量代码”不同，Part 2 展现的是典型的 **Agentic 工程闭环**：调研 → 排障 → 增量编码 → 浏览器真机截图迭代 → 性能剖析 → 架构重构 → 回归验收。

```mermaid
flowchart LR
    T1["Turn 1-2 (21:32-21:34)<br/>工作区识别 + GitHub参考库调研<br/>发现Windows ACL沙箱阻塞"] --> T4["Turn 3-4 (21:35-21:58)<br/>修复ACL + 植入液态玻璃引擎<br/>17参数 + 12轮视觉截图调优"]
    T4 --> T5["Turn 5 (22:01)<br/>定版重命名<br/>DS起始页_RW1.8_v1.0.html"]
    T5 --> T6["Turn 6 (22:06-22:10)<br/>用户反馈呼吸动画卡顿<br/>4轮CPU降速基准定位根因"]
    T6 --> T7["Turn 7 (22:11-22:19)<br/>2轮复测 + 4项性能优化<br/>3轮自动化回归验证"]
    T7 --> T8["Turn 8 (22:19)<br/>定版重命名<br/>DS起始页_RW1.8_v1.1.html"]
```

### 2.1 逐 Turn 执行详表

| Turn | 时间（UTC+8） | 耗时 | Step / Tool / 审批 | 用户指令 | 核心进展与产出 |
| --- | --- | ---: | --- | --- | --- |
| **Turn 1** | 21:32:58 | 26.4s | 9 / 8 / 0 | 询问是否可见工作区文件 | 确认 `deepseek起始页_v1.8.html`（2,327 行）及 5 大模块；同时暴露出 Windows 沙箱 ACL 授权错误（`SetNamedSecurityInfoW` Win32 5）导致 `pwsh` 无法执行 |
| **Turn 2** | 21:34:27 | 19.0s | 5 / 5 / 0 | 询问能否访问 `xiaofangstudio/liquid-glass-web` | 联网拉取仓库元信息、目录结构与 README，汇总 4 大特效、指出缺少 `demo.html` 和独立 `LICENSE` 文件，并提示 `backdrop-filter: url(#svg)` 仅限 Chromium 系 |
| **Turn 3** | 21:35:46 | 1.9s | 1 / 0 / 0 | “添加另一种预设：液态玻璃” | 用户在发出 1.9 秒后主动中止，随即在 Turn 4 补全了详细需求规格 |
| **Turn 4** | 21:38:59 | **19m 39s** | **104 / 114 / 18** | 补充完整规格：设置内增「经典 / 液态玻璃」预设切换、暴露 GitHub 项目全部可调项并持久化 | 拉取 `docs-算法与参数.md`、`liquid-glass.js`、`showcase.html`；用 `diagnose-windows-sandbox-acl` 技能修复工作区权限；完成液态玻璃引擎移植、17 项持久化控件与 12 轮 `ego-browser` 视觉精调；清理临时目录并输出 `液态玻璃预览/` 截图 |
| **Turn 5** | 22:01:22 | 10.5s | 3 / 2 / 0 | 重命名为 `DS起始页_RW1.8_v1.0` | 保留 `.html` 后缀重命名并抽检 `presetSwitch` / `lgFilter` 完整性（149,391 字节） |
| **Turn 6** | 22:06:04 | 4m 55s | 12 / 12 / 5 | 反馈呼吸动画叠加液态玻璃变卡，要求先分析不改代码 | 编写 `perf-01~04.mjs`，在 240Hz + 6× CPU 降速下做多组对照实验，精准定位 Chromium Skia CPU 软光栅、9 原语色散链与**时钟绘制顺序击穿缓存**三大根因，提出 5 条可选方案 |
| **Turn 7** | 22:11:18 | 7m 49s | 44 / 44 / 6 | “改一改” | 补跑 `perf-05~06.mjs` 复测确认后，落地 4 项核心优化（默认关色散、新增轻量模式、Web Animations API 防过渡重建、解析法线替代差分），并完成 `verify-01~03.mjs` + 4 张截图回归验收 |
| **Turn 8** | 22:19:20 | 10.3s | 3 / 2 / 0 | “改成 v1.1” | 重命名为 `DS起始页_RW1.8_v1.1.html`（153,412 字节），会话圆满收官 |

---

## 三、核心技术架构：液态玻璃引擎移植与深度改造（`v1.0`）

### 3.1 参考方案调研与三项主动工程改造

参考仓库 `xiaofangstudio/liquid-glass-web`（移植自 `shuding/liquid-glass`，37 Stars，零构建纯 HTML/JS）主打 4 大能力：SDF 位移贴图折射 + RGB 色散、果冻按压形变、体积光与邻近玻璃光照互通、流体拖拽物理。

Agent 在将其接入起始页搜索框时，并未机械照搬，而是针对 **620×58 长条形输入框** 的真实产品形态做了 **4 项关键工程改造**：

1. **SDF 衰减模型重构（归一化比例 → 定宽轮廓法线）**
   - 原版归一化 SDF 面向小方块或胶囊按钮设计；若直接套用于 `620×58` 的宽长条，左右两端会产生大面积拉伸水波纹。
   - 改造后改为沿圆角矩形轮廓法线向内按**固定像素宽度 `lgBand`**（默认 `18px`）做平方衰减，保证搜索框上下直边与左右圆角折射圈宽度均匀一致，中间输入区保持绝对清晰无畸变。
2. **亮/暗壁纸自适应反色文字**
   - 液态玻璃采用浅白高透底色（`rgba(255, 255, 255, var(--lg-tint))`），原有纯白文字在亮色壁纸上几乎不可辨认。
   - 为 `.search-box.preset-liquid` 内的 `.search-input` 和 `.search-placeholder` 设置 `color: #fff; mix-blend-mode: difference; text-shadow: none;`，实现亮底自动变深字、暗底自动显白字。
3. **聚焦期背景模糊度与遮罩专项降调**
   - 原版经典预设聚焦时对背景施加 `blur(7px) brightness(0.85)` + `rgba(0,0,0,0.45)` 遮罩，糊掉背景纹理后反而看不出液态玻璃的折射边缘。
   - 新增 `body.lg-preset` 作用域覆盖：聚焦时仅保留轻量 `blur(2.5px) brightness(0.86)` 与 `rgba(0,0,0,0.26)` 遮罩，既突出搜索焦点又保留足够的背景高频细节供边缘折射展现。
4. **主动裁剪不适配交互**
   - 明确舍弃原仓库的“自由拖拽惯性滑行、运动发光、多玻璃光照互通”模块（搜索框需要稳定居中用于聚焦和输入），并在汇报中主动向用户说明取舍依据。

### 3.2 SVG 滤镜链与双模式位移管线

在 `<body>` 顶部插入零宽高隐藏容器 `#lgFilterSvg`，内含 `userSpaceOnUse` 坐标系 + `sRGB` 色彩空间的 `<filter id="lgFilter">`，由 `.search-box.preset-liquid` 通过 CSS 复合滤镜链挂载：

```css
backdrop-filter: url(#lgFilter)
                 blur(var(--lg-blur, 0.25px))
                 contrast(var(--lg-contrast, 1.2))
                 brightness(var(--lg-brightness, 1.05))
                 saturate(var(--lg-saturate, 1.1));
```

`lgWriteFilter()` 根据当前 `lgChroma`（边缘色散）与 `scale = 2 * lgMapMax` 动态切换两种 SVG 原语拓扑：

- **三路 RGB 边缘色散模式（`lgChroma > 0.05`，共 9 个原语，v1.0 默认）**：
  1. `<feImage href="data:image/png;..." result="lgMap"/>` 载入位移贴图；
  2. 以三档不同位移尺度分别对 `SourceGraphic` 做 `feDisplacementMap`：红通道 $s_R = \text{scale} + 2\cdot\text{chroma}$、绿通道 $s_G = \text{scale}$、蓝通道 $s_B = \max(0, \text{scale} - 2\cdot\text{chroma})$；
  3. 分别经 3 个 `<feColorMatrix>` 提取纯 R / G / B 单通道；
  4. 经 2 个 `<feBlend mode="screen">` 重新合成全彩图像，在折射边缘形成真实棱镜色散。
- **单路高性价比模式（`lgChroma <= 0.05`，共 2 个原语，v1.1 默认）**：
  - 仅保留 1 个 `<feImage>` + 1 个 `<feDisplacementMap>`，省去 2 路位移、3 次矩阵运算与 2 次屏幕混合，每帧软光栅开销骤降约 **2/3**。

同时在视觉层叠加 `.search-box.preset-liquid::after` 纵向高光渐变与 6 层内外 `box-shadow`（含顶部 `1px` 镜面亮边 `--lg-rim`、底部厚度内阴影 `--lg-depth`），强化三维凸透镜厚玻璃质感。

### 3.3 SDF 位移贴图数学模型（数值差分 → 解析法线）

对搜索框实时尺寸 `(w, h)` 及圆角 `r`，按 `dpr = clamp(devicePixelRatio, 1, 1.5)` 在离屏 `<canvas>` 上逐像素生成位移贴图：

1. **圆角矩形有向距离场（SDF，内部为负）**：
   $$q_x = |p_x| - \frac{w}{2} + r,\quad q_y = |p_y| - \frac{h}{2} + r$$
   $$d(p_x, p_y) = \min(\max(q_x, q_y), 0) + \sqrt{\max(q_x, 0)^2 + \max(q_y, 0)^2} - r$$
2. **边缘折射轮廓曲线**：归一化内缩深度 $t = \operatorname{clamp}(-d / \text{band}, 0, 1)$，折射衰减剖面为 $\text{profile} = (1 - t)^2$（越贴近边界折射越强，深入内部 `band` 像素后平滑归零）。
3. **法线求取的算法演进**：
   - **v1.0（数值中心差分）**：对每个边缘像素以 $\varepsilon = 0.75$ 额外调用 4 次 `sdf(px±eps, py)` 与 `sdf(px, py±eps)` 估算梯度，再归一化为法线。
   - **v1.1（解析法线）**：将像素坐标夹紧到内缩矩形 $[-(\frac{w}{2}-r), \frac{w}{2}-r] \times [-(\frac{h}{2}-r), \frac{h}{2}-r]$；落入内缩矩形内部时直接按最近直边取轴向法线 `(±1, 0)` 或 `(0, ±1)`，落入四角圆弧区时直接取指向内缩角点的单位向量 `(px-cx, py-cy)/len`。零额外 SDF 调用，数学方向与数值梯度完全等价且生成速度显著提升。
4. **RG 通道编码**：记录最大位移绝对值 `maxScale`，将位移向量 `(dx, dy)` 线性映射至 `[0, 255]` 写入 `R`（X 位移）与 `G`（Y 位移）通道，中性无位移值对应 `127.5`（`0.5`），最终 `canvas.toDataURL('image/png')` 喂给 `<feImage>`。

### 3.4 果冻按压物理与体积光系统

- **果冻按压与阻尼弹簧回弹（`lgPressDown` / `lgPressUp`）**：
  - 左键按下搜索框时，临时禁用呼吸动画（`.lg-pressing`），立即将搜索框缩放形变为 `scale(lgPressX, lgPressY)`（默认横向拉宽 `1.05`、纵向压扁 `0.93`）。
  - 松开按键后启动 `requestAnimationFrame` 驱动阻尼余弦弹性插值函数（默认时长 `lgSpring = 500ms`）：
    $$k(t) = 1 - e^{-5t}\cos(9t),\quad t \in [0, 1]$$
    产生自然的弹性过冲回弹，结束后清除内联 `transform` 无缝交还给呼吸动画。
- **体积光爆发（`lgEmitLight`）**：
  - 点击搜索框瞬间在中心生成 `900×900px` 浮层 `.lg-light`（`z-index: 12`，`mix-blend-mode: screen`，按搜索框宽高的 `2.6×` 椭圆缩放），内部包含两层特效：
    - `.lg-light-core`：三段径向渐变光核，随 `lgCoreExpand` 从 `0.32×` 扩散至 `1.18×` 淡出；
    - `.lg-light-rays`：5 束非对称 `conic-gradient` 体积射线 + 径向遮罩，以 6 秒周期持续自转（`lgRaySpin`）；
  - 生命周期结束后（`lgLightLife + 200ms`）自动从 DOM 销毁，避免节点泄漏。

### 3.5 完整设置项与 `localStorage` 持久化表

设置面板最顶部新增「预设」分区（`经典` / `液态玻璃` 分段切换按钮），选中「液态玻璃」后展开 **5 个可折叠参数组**（v1.0 为 4 组 17 项，v1.1 新增「性能」组至 18 项）与「恢复默认参数」按钮：

| 分组 | 参数键名 | 中文标签 | 控件 / 范围 / 步长 | v1.0 终版默认 | v1.1 默认 | 作用域 |
| --- | --- | --- | --- | --- | --- | --- |
| **顶层预设** | `searchPreset` | 预设切换 | `'classic' \| 'liquid'` | `'classic'` | `'classic'` | 类名 `preset-liquid` & `lg-preset` |
| **折射**（默认展开） | `lgStrength` | 折射强度 | 滑块 `0 ~ 2.5×`（步长 0.05） | `1.6×`（初版 `1.0`） | `1.6×` | SVG 位移幅度 |
| | `lgBand` | 折射圈宽度 | 滑块 `2 ~ 40px`（步长 1） | `18px`（初版 `14px`） | `18px` | 重建 SDF 贴图 |
| | `lgChroma` | 边缘色散 | 滑块 `0 ~ 6px`（步长 0.1） | `1.2px` | **`0.0px`** | `>0.05` 切 9 原语三路位移（附性能提示） |
| **滤镜链** | `lgBlur` | 模糊 | 滑块 `0 ~ 4px`（步长 0.05） | `0.25px` | `0.25px` | CSS `--lg-blur` |
| | `lgContrast` | 对比度 | 滑块 `0.8 ~ 1.8`（步长 0.01） | `1.20` | `1.20` | CSS `--lg-contrast` |
| | `lgBrightness` | 亮度 | 滑块 `0.6 ~ 1.6`（步长 0.01） | `1.05` | `1.05` | CSS `--lg-brightness` |
| | `lgSaturate` | 饱和度 | 滑块 `0.5 ~ 2.5`（步长 0.01） | `1.10` | `1.10` | CSS `--lg-saturate` |
| **玻璃外观** | `lgTint` | 玻璃底色 | 滑块 `0 ~ 0.5`（步长 0.01） | `0.14`（初版 `0.08`→`0.12`） | `0.14` | CSS `--lg-tint` |
| | `lgRim` | 边缘高光 | 滑块 `0 ~ 1`（步长 0.01） | `0.55`（初版 `0.40`） | `0.55` | CSS `--lg-rim` |
| | `lgDepth` | 底部厚度 | 滑块 `0 ~ 1`（步长 0.01） | `0.50` | `0.50` | CSS `--lg-depth` |
| **交互** | `lgJelly` | 果冻按压 | 开关 | `true` | `true` | 按压形变与弹簧回弹 |
| | `lgPressX` | 按压变宽 | 滑块 `1 ~ 1.2`（步长 0.01） | `1.05` | `1.05` | X 轴按压缩放比 |
| | `lgPressY` | 按压压扁 | 滑块 `0.8 ~ 1`（步长 0.01） | `0.93` | `0.93` | Y 轴按压缩放比 |
| | `lgSpring` | 回弹时长 | 滑块 `200 ~ 1000ms`（步长 20） | `500ms` | `500ms` | 阻尼弹簧时长 |
| | `lgLight` | 体积光 | 开关 | `true` | `true` | 点击爆发光核与旋转光束 |
| | `lgLightPower` | 光强 | 滑块 `0 ~ 2`（步长 0.05） | `1.00` | `1.00` | CSS `--lg-light-a` |
| | `lgLightLife` | 光寿命 | 滑块 `600 ~ 3000ms`（步长 50） | `1400ms` | `1400ms` | CSS `--lg-life` |
| **性能**（v1.1 新增） | `lgLite` | 轻量模式（关闭折射） | 开关 | 无 | `false` | 附加 `.lg-lite` 退回纯 GPU `blur(18px) saturate(1.6) brightness(1.05)` |

### 3.6 12 轮自动化视觉验证迭代（Turn 4 精调全记录）

在交付 `v1.0` 前，Agent 借助 `ego-browser` 连续执行了 **12 轮自动化脚本与截图审阅**（`round-01.mjs` ~ `round-12.mjs`），每次发现视觉瑕疵即刻修正并复拍：

- **Round 1–3**：验证经典预设基线（`01-classic.png`）、切换液态玻璃与设置面板渲染（`07`/`08`），并构造黑白斜条纹背景（`10-stripes-default.png`、`11-stripes-strong.png`）用几何硬证据确认 SVG 折射滤镜确实在边缘弯曲了背景条纹。
- **Round 4–6**：放大裁剪搜索框边缘像素（`zoom-15.png`），同时拉取并渲染原仓库 `showcase.html`（`20-reference-showcase.png`）拼接横向对比图（`33-compare.png`）；据此补强 `.preset-liquid::after` 镜面高光渐变，并将默认参数从 `strength=1, band=14, tint=0.08, rim=0.4` 精调至更具通透立体感的 `strength=1.6, band=18, tint=0.14, rim=0.55`。
- **Round 7–8**：在亮色与暗色两套极端壁纸下测试静息与聚焦态（`40`/`41`/`42`），加入文字 `mix-blend-mode: difference` 自动反色，并将液态玻璃聚焦时的背景模糊从 `7px` 降为 `2.5px`（`50-focus-sharper.png`）保留背景细节。
- **Round 9–10**：针对点击体积光进行时序采样（`52-light-burst.png`、`60-light-160ms.png`、`64-light-zoom.png`），调整 `lgLightFade` 关键帧曲线（`8%` 达峰值、`24%` 维持 `0.92` 后线性消散）让光效爆发更干脆可见。
- **Round 11–12**：捕获过渡期中间帧（`70-transition-a.png`），发现宽度变化瞬间 `<filter>` 作用区域滞后会产生硬边裁切，于是新增 `lgStretchFilter(w, h)` 在 `ResizeObserver` 回调中即时拉伸现成贴图兜底；最后在 `round-12.mjs` 跑通全量冒烟测试（验证 2 个预设按钮、9 个 SVG 子原语、17 个控件、4 个分组、刷新持久化与切回经典预设还原 `54-classic-restored.png`）。

---

## 四、性能卡顿深度诊断与优化实录（`v1.0` → `v1.1`）

### 4.1 科学排查方法论

当用户在 Turn 6 报告“开启呼吸动画 + 液态玻璃折射变卡”后，Agent 严格遵守“先实证分析、不盲改代码”的原则，通过 `ego-browser` 在本地 HTTP 服务下分阶段跑了 **6 组受控基准测试**（`perf-01` ~ `perf-06`）：

1. **阶段 A（排除脚本与布局瓶颈，`perf-01` & `perf-02`）**：
   - 在 `1695×967`、`DPR = 1.5`、240Hz 显示器原生速率下，5 组场景均跑满 `240fps`（`median 4.2ms / p95 4.3ms`）；性能计数器显示 `scriptPct = 0.3%`、`layoutPct = 0%`、长任务 `0` 个；静息呼吸期间 `ResizeObserver` 仅初始化触发 1 次、`toDataURL` 重建次数为 **`0`**。由此彻底排除了“JS 死循环”和“呼吸触发贴图重建”两大错误猜测。
   - 同时 `perf-02` 顺带抓取了悬停与聚焦瞬间的开销：悬停过渡期间 `ResizeObserver` 回调 **76 次**（触发 `toDataURL` 重建 1 次），聚焦过渡期间回调 **239 次**（触发重建 **3 次**，每次耗时 20~30ms，造成动作瞬间轻微顿挫）。
2. **阶段 B（6× CPU 降速复现卡顿并逐项隔离变量，`perf-02` ~ `perf-04`）**：
   - 施加 Chrome DevTools 6× CPU 节流模拟中低配硬件（240Hz 单帧预算仅 `4.17ms`），立刻精准复现掉帧；通过控制变量法隔离“色散开关”“搜索框呼吸”“时钟呼吸”三因子，得到决定性数据：

#### 基准对照表（240Hz 视口 · 6× CPU 降速 · 2.5s 采样窗口）

| 测试场景 | 窗口内帧数 | 中位帧间隔 | p95 帧间隔 | 结论 |
| --- | ---: | ---: | ---: | --- |
| 经典预设 + 双呼吸（对照基线） | 598 | 4.2ms | **4.3ms** | 流畅不掉帧 |
| 液态玻璃 · 色散开 · **搜索框与时钟呼吸全停** | 602 | 4.2ms | **4.3ms** | 流畅不掉帧 |
| 液态玻璃 · **关色散（单路位移）** · 双呼吸照跑 | 571 | 4.2ms | **4.7ms** | 基本流畅 |
| 液态玻璃 · 色散开 · 仅停搜索框呼吸（时钟仍在动） | 562 | 4.2ms | **8.3ms** | **明显掉帧** |
| 液态玻璃 · 色散开 · 仅停时钟呼吸（搜索框仍在动） | 502 | 4.2ms | **8.4ms** | **明显掉帧** |
| 液态玻璃 · 色散开（v1.0 默认）· 双呼吸照跑 | 494 | 4.2ms | **8.4ms** | **严重掉帧** |

> **测试严谨性插曲（`perf-05` → `perf-06`）**：Turn 7 复测时 `perf-05` 意外录得 `70 帧 / p95 41.7ms`（且全停呼吸时仅 5 帧 / `1000ms`）。Agent 没有轻信异常数据，立刻在 `perf-06` 中排查出该测试标签页当时处于非激活后台状态被 Chromium 限频，切换 `visibility: visible, focused: true` 后复测得到干净结果：**关色散 + 双呼吸 + 6× CPU 降速稳定 `472 帧 / p95 4.4ms`（约 236fps）**。

### 4.2 三大底层性能真相

1. **`backdrop-filter` 无跨帧持久缓存**：`backdrop-filter` 依赖玻璃背后的实时像素快照。静止时 Chromium 可复用合成缓存；一旦进入呼吸动画，即便每帧仅平移 `0.25px`，取样区变化也会导致缓存每帧作废。
2. **SVG 位移滤镜在 Chromium 中走 CPU 软光栅（Skia）**：普通 `blur()` 可走 GPU 着色器，但 `feImage + feDisplacementMap` 必须回退到 CPU 逐像素计算。在 `DPR 1.5` 下，搜索框物理区域为 `930×87`（约 8.1 万像素）；开启色散后的 **9 原语滤镜链** 等价于每帧对这 8.1 万像素执行 3 遍位移映射 + 3 遍颜色矩阵 + 2 遍混合，在高刷屏下直接击穿单帧预算。
3. **绘制顺序引发的反直觉连锁失效**：在 DOM 与层叠上下文中，时钟（`z-index: 5`）位于搜索框（`z-index: 15`）下方，属于搜索框的 backdrop 贡献层。因此**即使只停掉搜索框呼吸，只要时钟还在呼吸，搜索框的玻璃滤镜依然每帧被迫全量重算**。

### 4.3 四项落地的架构优化与回归实测（`v1.1`）

| 优化编号 | 改动内容 | 核心工程细节 |
| --- | --- | --- |
| **优化 1** | **默认关闭边缘色散（`lgChroma: 1.2 → 0`）** | 滤镜链从 9 原语三路位移自动降级为 2 原语单路位移；滑块完整保留并附性能警示文案（`> 0.05` 才恢复三路色散），每帧光栅开销直降约 2/3 |
| **优化 2** | **新增「性能 → 轻量模式（`lgLite`）」** | 开启后为搜索框加 `.lg-lite`，将 `backdrop-filter` 切换为纯 GPU `blur(18px) saturate(1.6) brightness(1.05)`，`lgBuildMap` 与 `lgWriteFilter` 直接短路跳过 |
| **优化 3** | **消除尺寸过渡期间的重复贴图重建** | 过渡期仅由 `lgStretchFilter` 低成本拉伸旧贴图，等尺寸动画彻底结束后才重建 1 次贴图（聚焦重建次数从 **3 次 → 1 次**）。开发中 Agent 自检发现用 `transitionstart/end` 维护布尔变量 `lgTransitioning` 会在快速打断动画时残留死锁，遂重构为基于 **Web Animations API** 的实时查询函数 `lgIsSizeTransitioning()`（检查 `searchBox.getAnimations()` 中是否有 `running` 态的 `width/height/border-radius` 动画） |
| **优化 4** | **解析法线替代 4-tap SDF 差分** | 重写 `lgBuildMap()`，用几何解析法线取代每像素 4 次 SDF 有限差分，单次贴图生成更轻量且光学折射方向完全等价 |

#### 优化前后背靠背回归测试（`verify-03.mjs` · 240Hz · 6× CPU 降速 · 2.2s 窗口）

| 测试配置 | SVG 原语数 | 帧数 | p50 帧间隔 | p95 帧间隔 | 超时帧（>6ms） |
| --- | ---: | ---: | ---: | ---: | ---: |
| 经典预设（对照基线） | 0 | 515 | 4.2ms | **4.3ms** | 12 |
| **液态玻璃 · 色散 0（v1.1 新默认）** | **2** | **507** | **4.2ms** | **4.6ms** | **22** |
| 液态玻璃 · 色散 1.2（v1.0 旧默认） | 9 | 459 | 4.2ms | 8.3ms | **67** |
| 液态玻璃 · 色散 0（噪声复测） | 2 | 499 | 4.2ms | 8.3ms | 30 |

> **数据解读**：受系统后台进程噪声影响，单次 p95 存在偶发毛刺，但更能反映持续流畅度的 **>6ms 超时帧数** 对比极为悬殊——单路位移（22–30 帧）较三路色散（67 帧）减少超过 **55%–67%**，视觉流畅度基本追平经典毛玻璃预设。

---

## 五、深度代码审计：基于补丁 Diff 新发现的 2 处真实隐藏 Bug

通过对 `session.v4.jsonl` 中全部 35 次 `edit` 补丁的逐行审计，发现 `DS起始页_RW1.8_v1.1.html` 仍存在 **2 处未被当时自动化脚本覆盖到的真实功能 Bug**（均已从源码 Diff 严格证伪/证实）：

### 5.1 [P0 · 核心功能失效] 拖动「折射强度（`lgStrength`）」滑块无实时视觉变化

- **代码链路**：
  - `lgBuildMap()` 中先以 `amount = profile * band * strength` 计算每像素位移，并将峰值存入 `lgMapMax = maxScale`，再按 `raw / maxScale` 归一化编码为 PNG 贴图（`strength` 在贴图像素中已被约分抵消，仅残留在 `lgMapMax` 里）。
  - `lgWriteFilter()` 中计算 SVG 滤镜尺度为 `const scale = 2 * lgMapMax;`，**完全没有读取 `lgState.lgStrength`**！
  - 而 `lgSet(key, value, persist)` 在用户拖动 `lgStrength` 滑块时，**仅调用了 `lgWriteFilter()`，没有重新调用 `lgBuildMap()`**。
- **实际后果**：用户在设置面板里来回拖动「折射强度」滑块时，虽然数值徽章变化且值被写入 `localStorage`，但搜索框的折射强度**纹丝不动**，直到触发窗口缩放、修改「折射圈宽度」或刷新页面后才生效。更极端地，若将 `lgStrength` 设为 `0` 并刷新页面，`lgMapMax` 会固定为 `0.0005`，之后再拉高滑块也不会恢复折射。
- **根治方案**：在 `lgBuildMap()` 中以单位强度（`strength = 1`）生成纯几何位移贴图并缓存基准峰值 `lgMapBaseMax`；在 `lgWriteFilter()` 中实时计算 `const scale = 2 * lgMapBaseMax * Math.max(0, lgState.lgStrength)`。既让滑块 0ms 零延迟丝滑生效，又彻底避免拖动强度时重建 PNG 贴图。

### 5.2 [P0 · 持久化漏项] 「轻量模式（`lgLite`）」刷新页面后自动重置且无法被“恢复默认”还原

- **代码链路**：
  - Turn 7（`Event 1068` / `1086` / `1110`）将 `lgLite` 加入 `LG_GROUPS`（性能分组）、`lgSet` 和 `lgApplyPreset`，**却遗漏了在 `LG_DEFAULTS` 对象中声明 `lgLite: false`**。
  - 启动初始化逻辑 `Object.keys(LG_DEFAULTS).forEach(...)` 与重置逻辑 `lgResetToDefaults()` 均只遍历 `LG_DEFAULTS` 的键集合。
- **实际后果**：
  1. 虽然点击开关时 `saveSetting('lgLite', true)` 成功写入了 `localStorage`（所以 `verify-01.mjs` 只检查了写入未测试刷新，漏过了该 Bug），但**一旦刷新页面，`lgState.lgLite` 不会被读取而变为 `undefined`**，轻量模式失效并退回折射模式，设置开关也弹回关闭状态。
  2. 点击「恢复默认参数」时，`lgLite` 不会被重置回 `false`。
- **根治方案**：在 `LG_DEFAULTS` 中补齐 `lgLite: false` 即可一并修复启动读取与一键重置两个问题。

### 5.3 衍生优化建议（结合 Part 1 审计的统一视角）

1. **旧版存量色散值自动迁移**：如 Agent 在 Turn 7 末尾提醒，v1.0 用户若已持久化过 `lgChroma: 1.2`，升级 v1.1 后不会自动享受新默认值 `0`；可增加轻量配置版本号 `lgConfigVersion`，首次从 v1.0 升级时自动提示或迁移默认色散。
2. **动态呼吸降级策略（可选增强）**：若用户既想开启边缘色散又不想在呼吸时掉帧，可考虑在检测到持续高帧间隔（如连续 30 帧 > 12ms）时自动临时切入单路位移或 `.lg-lite`，或在液态玻璃模式下提供“仅光晕呼吸（不位移）”替代上下浮动呼吸，从根源避免击穿 `backdrop-filter` 缓存。
3. **结合 Part 1 的 6 项底层审计统一升级至 `v1.2`**：将 Part 2 新发现的 2 处液态玻璃 Bug（`lgStrength`、`lgLite`）与 Part 1 审计出的关键缺陷（空格/`/` 快捷键误拦截书签输入表单、书签图标二级回退超时竞态、设置面板内点输入框隐藏设置按钮、Canvas 指针 `dt` 帧率归一化与离窗休眠）一并修复，即可产出真正无短板的终极单文件起始页版本。
