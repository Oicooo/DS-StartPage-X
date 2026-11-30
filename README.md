# DS 起始页 X · DS StartPage X

从2026年9月8日到11月28日，经历初始阶段28个版本的迭代，我们发布了v1.0版本，并将坚持优化更新，敬请期待。

From September 8 to November 28, 2026, we went through 28 initial iterations and released v1.0. We will keep improving the project—stay tuned.

**当前版本 / Current version: v1.3**

[在线演示 / Live demo](https://oicooo.github.io/DS-StartPage-X/) · [下载独立 HTML / Standalone HTML](./DS_StartPage_X_v1.3.html) · [使用帮助 / User guide](docs/HELP.zh-CN.md) · [版本日志 / Changelog](CHANGELOG.md) · [v1.3 图文报告 / Illustrated notes](docs/releases/v1.3.md) · [Releases](https://github.com/Oicooo/DS-StartPage-X/releases)

![v1.3 无背板、隐藏书签名称 / Bookmarks without backplate or labels](docs/screenshots/v1.3-bookmarks-clean.png)

## 中文

DS 起始页 X 将时钟、搜索、书签与壁纸集中在一个可直接打开的 HTML 文件中，支持简体中文、繁體中文与 English，无需账号或后端。

### v1.3 更新

- **新的液态玻璃设置栏**：九个分类纵向展开，右侧弹性滑入，主页保持居中。每次打开默认展开“其他”；点击外部或再次点击设置可渐隐关闭。
- **水滴式保存按钮**：设置按钮向左分出独立保存按钮，两者均有玻璃按压与松手回弹。保存成功播放 1.5 秒 Rose Two 反馈，每次从不同形态开始，再退出设置。滑块原有即时保存仍保留。
- **环绕光效**：时钟和搜索框可分别调节白色环绕光；搜索聚焦彩虹反馈可独立开启。
- **15 款时钟字体**：新增九款内嵌字体，涵盖几何、衬线、打字机、手写、等宽与七段数码管，按钮带数字预览。新字体离线可用。
- **更自然的引擎切换**：滚轮切换采用约 220ms 竖向拨轮与轻微回弹，快速反向接续当前画面，停下后显示引擎名称。
- **渲染与细节优化**：玻璃表面批量绘制，减少画布重设及交错复制；修正保存文字居中，调整设置底部留白，保留旧版功能与配置兼容性。

### 设置界面

![v1.3 设置栏 / Settings panel](docs/screenshots/v1.3-settings.png)

截图展示运行中的 v1.3，书签已展开，背板和书签名称均关闭；设置图默认展开“其他”。沿用内置壁纸，没有修改发布文件的默认配置。

### 开始使用

1. 打开在线演示，或下载 DS_StartPage_X_v1.3.html 后用浏览器打开。
2. 点击搜索框，或在非输入控件区域按 / 或空格；输入后按 Enter 搜索。点击左侧图标选引擎，悬停其上滚动可循环切换。
3. 点击时钟展开书签。聚焦搜索后右下角出现设置按钮；打开设置会显示书签，调整数值可实时预览。
4. 升级前导出旧版配置，在新版本“其他 → 备份与迁移”导入并检查替换预览。支持 1.1、1.2、1.3 格式。

已保存偏好优先于默认值；本地文件、在线演示和不同浏览器的存储彼此独立，不会自动同步。新内嵌字体可离线使用，原六款网络字体及网站图标等功能仍可能需要联网。液态玻璃使用 WebGL；动态环绕光使用 WebGPU，无 WebGPU 时回退静态兼容光晕。

## English

DS StartPage X combines a clock, search, bookmarks, and wallpaper in one standalone HTML file. It supports Simplified Chinese, Traditional Chinese, and English, without an account or backend.

### New in v1.3

- **Liquid-glass settings:** nine vertical accordion categories slide in from the right with a soft spring. The homepage stays centered. Settings opens on Other and fades out when you click outside or toggle its button.
- **Droplet save control:** an independent Save button separates from Settings. Both have press and release feedback. A successful save plays a 1.5-second Rose Two animation with a different starting shape before closing settings. Existing immediate persistence remains available.
- **Surrounding light:** independently adjustable clock and search lighting, with an optional focused rainbow response for search.
- **15 clock fonts:** nine newly embedded subsets add geometric, serif, typewriter, handwritten, monospaced, and seven-segment styles. Numeric previews help compare them. New fonts work offline.
- **Engine wheel feedback:** approximately 220ms vertical transitions replace rotation, with subtle rebound, interruption handling, and a short engine-name hint after scrolling stops.
- **Rendering improvements:** batched glass rendering, fewer canvas resizes, centered Save text, and more spacing below settings.

The two real application screenshots show expanded bookmarks with the backplate and labels turned off, and the new settings interface open on Other. The bundled wallpaper and defaults are preserved. See the [illustrated report](docs/releases/v1.3.md) and [guide](docs/HELP.zh-CN.md) for operation and parameter details.

Open the demo or download the HTML. Click search or press / or Space outside a control, then Enter to search. Click the clock for bookmarks and focus search to reveal Settings. Export an older backup before upgrading; v1.1–v1.3 formats are accepted with a replacement preview. Preferences belong to each browser/origin and are not automatically synchronized. Existing remote fonts and website icons may require a network connection; WebGL/WebGPU capabilities vary by environment.

## 历史版本 / Version archive

| 版本 / Version | 独立文件 / HTML | 更新日志 / Notes |
| --- | --- | --- |
| v1.3 | [HTML](./DS_StartPage_X_v1.3.html) | [图文报告 / Illustrated notes](docs/releases/v1.3.md) |
| v1.2 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.2.html) | [图文报告 / Illustrated notes](docs/releases/v1.2.md) · [归档帮助 / Archived guide](docs/HELP.v1.2.zh-CN.md) |
| v1.1 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.1.html) | [更新报告 / Notes](docs/releases/v1.1.md) · [归档帮助 / Archived guide](docs/HELP.v1.1.zh-CN.md) |
| v1.0 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.0.html) | [历史说明 / Notes](docs/releases/v1.0.md) |

每个正式版本的 HTML 与日志均保留。Older release files and notes remain available. The [v1.2 report](docs/releases/v1.2.md) also retains classic/liquid-glass comparisons with the default and forest wallpapers.

[图标来源 / Icon sources](docs/ICON-SOURCES.md) · [新增字体来源与许可 / New font credits](docs/licenses/clock-fonts/README.md) · [LED 源码与许可 / Lighting source](src/led/README.md)
