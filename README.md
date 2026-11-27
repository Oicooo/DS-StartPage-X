# DS 起始页 X · DS StartPage X

## v1.1

新增简体中文、繁體中文与 English 界面，设置底部始终显示语言切换；搜索框装饰文字固定为 SEARCH。液态玻璃支持叠加毛玻璃遮罩，经典与液态玻璃共用可调节的背景模糊、压暗设置，默认分别为 7px、45%。

新增书签与搜索引擎编辑、删除撤销、完整配置导入导出；修复输入法、快捷键、弹层关闭、存储失败、壁纸加载及焦点外观问题，并优化设置滚动条。

Adds Simplified Chinese, Traditional Chinese, and English, with language controls always visible at the bottom of settings. The decorative SEARCH label stays in English. Liquid glass gains a frosted overlay; both presets share adjustable background blur and dimming, defaulting to 7px and 45%.

Adds bookmark and engine editing, deletion undo, and full configuration backups. Fixes IME, shortcuts, overlay dismissal, storage failures, wallpaper loading, and focus artifacts, with a refined settings scrollbar.

[使用帮助 / User guide（中文）](docs/HELP.zh-CN.md) · [v1.1 更新报告 / Release notes](docs/releases/v1.1.md) · [GitHub Releases](https://github.com/Oicooo/DS-StartPage-X/releases)

配置备份包含设置、书签、搜索引擎和壁纸。导入前校验并预览，保存失败时尝试回滚；旧 v1.1 备份缺少新增字段时自动使用默认值。v1.0 HTML 仍保留。

Backups include settings, bookmarks, engines, and wallpaper. Imports are validated and previewed, with rollback attempted on failed writes. Older v1.1 backups receive defaults for newly added fields. The v1.0 HTML remains available.

**经过 28 个版本的迭代，浏览器主页达到了可用水平。**

**After 28 versions of iteration, this browser start page has reached a usable state.**

[在线演示 / Live demo](https://oicooo.github.io/DS-StartPage-X/) · [下载独立 HTML / Standalone HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.1.html)

![DS 起始页 X 主界面 / Main view](docs/screenshots/home.png)

## 介绍

DS 起始页 X 是一个可直接在浏览器中打开的个人起始页。它把时钟、搜索、常用书签和壁纸放在同一张页面里，用呼吸动画、液态玻璃折射和可调节的视觉效果，让每天打开浏览器的第一眼更有趣。

### 项目特点

- **液态玻璃搜索框**：经典与液态玻璃两种预设；支持折射强度、边缘色散、模糊、底色和高光调节。WebGL 使用浮点坐标采样壁纸，让折射跟随呼吸位移连续变化；不支持时回退到 SVG 效果。
- **有反馈的交互**：搜索框呼吸起伏、聚焦展开、果冻按压回弹和体积光效果；可调节呼吸幅度与速度。
- **多搜索引擎**：内置 Google、Bing、百度，支持切换与滚轮选择；可在设置的“搜索引擎”栏目中添加、删除引擎，并保存在本地。添加时在搜索地址中用 `%s` 表示关键词，例如 `https://duckduckgo.com/?q=%s`。
- **书签管理**：添加、编辑、删除、拖动排序，并选择图标、表情或字母图标。
- **个性化外观**：上传壁纸、随机背景、暗角调节、时钟字体、日期和秒数显示，以及带拖影的自定义光标。
- **设置本地保存**：使用浏览器 `localStorage` 保存个性化设置；无需账号或后端服务。
- **单文件使用**：核心界面、样式和脚本都在一个 HTML 文件中，无需安装依赖或执行构建。

### 搜索与液态玻璃

![聚焦搜索与引擎切换 / Focused search and engine selection](docs/screenshots/search.png)

### 个性化设置

![液态玻璃与外观设置 / Liquid glass and appearance settings](docs/screenshots/settings.png)

### 开始使用

1. 打开[在线演示](https://oicooo.github.io/DS-StartPage-X/)，或下载仓库中的 `DS起始页X_v1.1.html` 后用浏览器打开。
2. 按 `/` 或空格聚焦搜索框，输入关键词后按 Enter 搜索；Esc 退出输入焦点。
3. 在搜索引擎按钮上点击或滚动切换引擎。
4. 点击搜索框后，右下角会出现设置按钮；打开设置即可选择预设、调整外观、管理壁纸与书签，并在底部切换语言。
5. 如需作为浏览器主页，在浏览器的启动设置中填写在线演示地址。新标签页替换方式取决于浏览器及其扩展支持。

### 使用说明

- 推荐使用支持 WebGL 的现代浏览器。跨域壁纸需要允许 CORS 才能用于 GPU 折射，否则自动使用兼容效果。
- 字体、网站图标、随机壁纸以及搜索引擎会访问外部服务，因此部分功能需要联网。
- 本地文件与在线演示的设置分别保存在各自的浏览器存储中，不会自动同步。清除站点数据会移除已保存的设置。
- 已将作者的壁纸、19 个书签和个性化设置内置为首次打开时的默认配置；你之后保存的设置会优先使用。布局会随屏幕尺寸调整。

## English

DS StartPage X is a personal browser start page that opens directly in your browser. It brings together a clock, search, bookmarks, and wallpaper, with breathing motion, liquid glass refraction, and adjustable visual effects.

### Features

- **Liquid glass search**: switch between classic and liquid glass presets. Adjust refraction, chromatic dispersion, blur, tint, and highlights. WebGL samples the wallpaper at floating-point coordinates so refraction follows the breathing motion continuously, with an SVG fallback.
- **Responsive interactions**: breathing motion, focus expansion, jelly press and spring return, and volumetric light. Breathing amplitude and speed are adjustable.
- **Search engine management**: built-in Google, Bing, and Baidu, with click and mouse-wheel selection. Add or remove engines in settings and save them locally. Use `%s` for the query in a custom search URL, for example `https://duckduckgo.com/?q=%s`.
- **Bookmark management**: add, edit, delete, reorder by dragging, and choose images, emoji, or letter icons.
- **Personalization**: uploaded or random wallpapers, vignette strength, clock fonts, date and seconds display, and a custom cursor with trails.
- **Local preferences**: settings are saved in browser `localStorage`, without an account or backend.
- **Standalone HTML**: the interface, styles, and scripts live in one HTML file. No dependencies to install and no build step.

### Getting started

1. Open the [live demo](https://oicooo.github.io/DS-StartPage-X/), or download `DS起始页X_v1.1.html` and open it in your browser.
2. Press `/` or Space to focus search. Type a query and press Enter; press Esc to leave the input.
3. Click or scroll over the search engine button to switch engines.
4. Focus the search box to reveal settings at the bottom right. Open settings to change the preset, appearance, wallpaper, and bookmarks, or use the language controls at the bottom.
5. To use it as your homepage, enter the demo URL in your browser's startup settings. Replacing the new tab page depends on your browser and extension support.

### Notes

- A modern browser with WebGL support is recommended. GPU refraction requires CORS-enabled cross-origin wallpapers; otherwise, the compatible effect is used.
- Fonts, website icons, random wallpapers, and search engines use external services, so some features require an internet connection.
- Local-file and hosted-demo preferences are stored separately and do not sync automatically. Clearing site data removes saved preferences.
- The author’s wallpaper, 19 bookmarks, and preferences are bundled as first-run defaults. Your own saved preferences take priority. Layout adapts to the screen size.

## 文件 / Files

| 文件 / File | 用途 / Purpose |
| --- | --- |
| `DS起始页X_v1.1.html` | 独立应用 / Standalone application |
| `index.html` | 在线演示入口 / Hosted demo entry |
| `docs/releases/v1.1.md` | 中英双语更新报告 / Bilingual release notes |
| `docs/screenshots/` | 实际界面截图 / Actual UI screenshots |

版本 / Version: **1.1**
