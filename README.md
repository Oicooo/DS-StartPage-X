# DS 起始页 X · DS StartPage X

从2026年9月8日到11月28日，经历初始阶段28个版本的迭代，我们发布了v1.0版本，并将坚持优化更新，敬请期待。

From September 8 to November 28, 2026, we went through 28 initial iterations and released v1.0. We will keep improving the project—stay tuned.

**当前版本 / Current version: v1.2**

[在线演示 / Live demo](https://oicooo.github.io/DS-StartPage-X/) · [下载独立 HTML / Standalone HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.2.html) · [使用帮助 / User guide](docs/HELP.zh-CN.md) · [版本日志 / Changelog](CHANGELOG.md) · [v1.2 图文更新报告 / Illustrated release notes](docs/releases/v1.2.md) · [Releases](https://github.com/Oicooo/DS-StartPage-X/releases)

![v1.2 作者默认主页 / Author defaults](docs/screenshots/v1.2-home.png)

## 中文

DS 起始页 X 是一个可直接在浏览器打开的个人起始页。时钟、搜索、书签与壁纸集中在一个 HTML 文件内，支持简体中文、繁體中文与 English，无需账号或后端。

### v1.2 有什么新变化

- **三个独立外观层级**：搜索框、书签背板、书签图标分别选择经典或液态玻璃。背板可以隐藏，背板与图标可分别调节大小，图标支持描边、圆角和额外磨砂。
- **更完整的书签管理**：按住拖动排序、批量选择应用图标包、逐项换图标；提供 Simple Icons、Dashboard Icons、Font Awesome Brands，以及字母、白色图标、黑色 Lucide 图标和 Emoji。未匹配的网站保留原图标。
- **书签栏常驻与动效**：果冻弹出、平滑收起、保留形状的拖动浮层和落位动画；开启常驻后时钟保持原始大小。
- **边调边看**：打开设置自动显示书签栏，默认进入搜索未聚焦状态；调整聚焦效果相关参数时切到对应预览。
- **可靠的本地配置**：设置、壁纸、书签和引擎可完整备份与迁移；修复撤销点击、编辑错位、连续导入竞争和存储失败后的导出状态。
- **页面内禁用默认右键菜单**，保留浏览器自身的工具栏和快捷键行为。

### 经典与液态玻璃：森林细纹理壁纸

| 经典 / Classic | 液态玻璃 / Liquid glass |
| --- | --- |
| ![森林经典预设](docs/screenshots/v1.2-forest-classic.png) | ![森林液态玻璃预设](docs/screenshots/v1.2-forest-liquid.png) |

经典以柔和模糊和半透明底色为主；液态玻璃会弯折树枝、叶片和树干等细纹理。还可在折射之上增加磨砂，减少纹理干扰。更多默认壁纸对比、磨砂效果及书签管理截图见 [v1.2 图文报告](docs/releases/v1.2.md)。

对比图使用相同窗口及相同壁纸，开启书签背板与名称，将搜索宽度调至 620px、暗角调至 25%，用于展示效果；它们不是首次默认配置。森林仅用于报告截图，没有替换应用内默认壁纸。

### 开始使用

1. 打开在线演示，或下载 DS起始页X_v1.2.html 后用浏览器直接打开。
2. 点击搜索框，或在非输入控件区域按 / 或空格；输入后按 Enter 搜索。点击或滚动左侧引擎图标切换引擎。
3. 点击时钟展开书签。点击搜索框后，右下角出现设置按钮，可调整预设、外观、壁纸、引擎与书签。
4. 升级前可在旧版本导出配置，再在 v1.2 导入；导入是替换，需先检查预览。

保存的浏览器偏好优先于内置默认值。首次配置包含作者的 19 个书签、3 个引擎及壁纸；本地文件、不同浏览器与在线演示的存储彼此独立，不会自动同步。字体、网站图标、搜索与随机壁纸需要联网。GPU 折射依赖 WebGL 及可用于纹理的图片，跨域图片需要 CORS 支持。

## English

DS StartPage X combines a clock, search, bookmarks, and wallpaper in one standalone HTML file. It supports Simplified Chinese, Traditional Chinese, and English, without an account or backend.

### New in v1.2

- **Independent appearance layers:** choose classic or liquid glass for search, the bookmark backplate, and bookmark icons. Toggle the backplate, resize layers independently, and adjust icon outlines, corner radius, and frosting.
- **Bookmark tools:** drag to reorder; select multiple bookmarks to apply Simple Icons, Dashboard Icons, or Font Awesome Brands. Individual choices also include letters, white icons, black Lucide icons, and emoji. Unmatched sites keep their existing icons.
- **Motion and pinning:** jelly entrance, smooth exit, shape-preserving drag previews, and animated placement. A pinned bookmark bar keeps the clock at its normal size.
- **Contextual settings previews:** opening settings reveals bookmarks and starts with unfocused search. Controls for focused search effects switch to the relevant preview.
- **Configuration fixes:** current-state exports after storage errors, import race protection, clickable undo, stable edit targets, and preserved bulk selection.
- The page suppresses its default browser context menu.

The forest comparison above uses matching settings and wallpaper to expose how fine details bend through liquid glass. Frosting can soften those details. These are demonstration settings, not a change to the bundled defaults. See the [illustrated release notes](docs/releases/v1.2.md) for default-wallpaper comparisons, frosted glass, and bookmark tools.

Open the live demo or download the v1.2 HTML. Click search or press / or Space outside a control, then press Enter to search. Click the clock for bookmarks; focus search to reveal settings. Export a backup from an older version and preview it before importing into v1.2. Browser preferences override bundled defaults; local files, hosted pages, and different browsers do not synchronize automatically. Network features and WebGL support vary by environment.

## 历史版本 / Version archive

| 版本 / Version | 独立文件 / HTML | 更新日志 / Notes |
| --- | --- | --- |
| v1.2 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.2.html) | [图文报告 / Illustrated notes](docs/releases/v1.2.md) |
| v1.1 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.1.html) | [更新报告 / Notes](docs/releases/v1.1.md) · [旧版帮助 / Archived guide](docs/HELP.v1.1.zh-CN.md) |
| v1.0 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.0.html) | [历史说明 / Historical notes](docs/releases/v1.0.md) |

版本记录保存在 [CHANGELOG.md](CHANGELOG.md) 及 docs/releases/，更新时保留旧文件。Version notes are kept in CHANGELOG.md and docs/releases/ rather than replaced by newer notes.

森林照片 / Forest photo: [Sebastian Unrau on Unsplash](https://unsplash.com/photos/trees-on-forest-with-sun-rays-sp-p7uuT0tw), [Unsplash License](https://unsplash.com/license). [图标来源 / Icon sources](docs/ICON-SOURCES.md).
