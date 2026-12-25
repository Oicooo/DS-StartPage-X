# DS 起始页 X · DS StartPage X

从2026年9月8日到11月28日，经历初始阶段28个版本的迭代，我们发布了v1.0版本，并将坚持优化更新，敬请期待。

From September 8 to November 28, 2026, we went through 28 initial iterations and released v1.0. We will keep improving the project—stay tuned.

**当前版本 / Current version · v1.4**

[在线演示 / Live demo](https://oicooo.github.io/DS-StartPage-X/) · [下载独立 HTML / Download](https://github.com/Oicooo/DS-StartPage-X/releases/download/v1.4/DS_StartPage_X_v1.4.html) · [使用帮助 / Guide](docs/HELP.zh-CN.md) · [图文报告 / Illustrated notes](docs/releases/v1.4.md) · [更新日志 / Changelog](CHANGELOG.md) · [Releases](https://github.com/Oicooo/DS-StartPage-X/releases)

DS 起始页 X 把时钟、搜索、书签和壁纸放进一个 HTML 文件。支持简体中文、繁體中文与 English。无需账号，下载后即可打开。

DS StartPage X brings a clock, search, bookmarks and wallpaper together in a single HTML file. Open it directly in your browser and choose Simplified Chinese, Traditional Chinese or English. No account required.

![v1.4 新手引导 / Quick tour](docs/screenshots/v1.4-tour.png)

## v1.4 更新

- **七张引导卡**演示搜索、书签和设置。用滚轮、拖动或方向键切换，随时可关闭。在「设置 → 其他」底部点击「新手引导」即可重播。
- **本地网站图标**支持手动刷新。导出时可选「包含网站图标」，换浏览器后也能带走已缓存的图标。
- **保存与界面**采用银色分段选择、绿色开关与滑块。全局保存会检查正在编辑的书签与引擎。小窗口中的书签栏可独立滚动。
- **动态效果**让搜索框从当前呼吸位置平滑进入聚焦。书签静止后暂停渲染检查，打开引导时暂停被遮挡的主页特效。
- **壁纸与标签页**新增随机图片加载失败时的本地风景图，以及内嵌的蓝色球体图标。

## New in v1.4

- Explore seven tour cards with the wheel, a drag or the arrow keys. Replay the tour from the bottom of **Settings → Other**.
- Refresh a website icon on demand and optionally include cached icons in backups.
- Silver preset controls and green switches make settings easier to scan. Save checks pending edits to bookmarks and engines. Bookmarks scroll independently in compact windows.
- Search eases into focus from its current position. Idle bookmarks and hidden home effects do less work.
- Random wallpaper has a local landscape fallback. The blue orb tab icon is embedded.

![v1.4 设置、备份和引导入口 / Settings, backups and replay](docs/screenshots/v1.4-settings.png)

## 开始使用 / Getting started

| 操作 | 中文 | English |
| --- | --- | --- |
| 搜索 / Search | 点击搜索框，或按空格、斜杠唤起，按 Enter 搜索。 | Click search or press Space or /, then Enter to search. |
| 引擎 / Engines | 点击左侧图标选引擎，或将指针放在图标上滚动。 | Click the engine icon or scroll over it to switch. |
| 书签 / Bookmarks | 点击时钟展开，长按书签并拖动排序。 | Click the clock to reveal bookmarks. Hold and drag to reorder. |
| 设置 / Settings | 聚焦搜索后点击右下角齿轮，边调边预览。 | Focus search, then click the gear to preview changes. |
| 升级 / Upgrade | 先在旧版导出配置，再在新版「其他 → 备份与迁移」中导入。 | Export from the old version, then import in Other. Confirm the replacement preview. |

浏览器和本地文件之间不会自动同步。v1.4 接受 1.1–1.3 格式的备份。九款内嵌时钟字体可以离线使用。其他字体、搜索和远程图标可能需要联网。液态玻璃使用 WebGL，动态环绕光效使用 WebGPU，缺少 WebGPU 时使用静态光晕。

Preferences stay local to your browser and file or site. Backup formats 1.1–1.3 are supported. Nine bundled clock fonts work offline. Other fonts, searches and remote icons may need a connection. Glass effects use WebGL. Surround lighting uses WebGPU with a static fallback.

## 历史版本 / Version archive

| 版本 / Version | 独立文件 / HTML | 更新日志 / Notes |
| --- | --- | --- |
| v1.4 | [HTML](./DS_StartPage_X_v1.4.html) | [图文报告 / Illustrated notes](docs/releases/v1.4.md) · [帮助 / Guide](docs/HELP.zh-CN.md) |
| v1.3 | [HTML](./DS_StartPage_X_v1.3.html) | [图文报告 / Illustrated notes](docs/releases/v1.3.md) · [归档帮助 / Archived guide](docs/HELP.v1.3.zh-CN.md) |
| v1.2 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.2.html) | [图文报告 / Illustrated notes](docs/releases/v1.2.md) · [归档帮助 / Archived guide](docs/HELP.v1.2.zh-CN.md) |
| v1.1 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.1.html) | [更新报告 / Notes](docs/releases/v1.1.md) · [归档帮助 / Archived guide](docs/HELP.v1.1.zh-CN.md) |
| v1.0 | [HTML](./DS%E8%B5%B7%E5%A7%8B%E9%A1%B5X_v1.0.html) | [历史说明 / Notes](docs/releases/v1.0.md) |

每个正式版本的 HTML 与日志均保留。Older release files and notes remain available. The [v1.2 report](docs/releases/v1.2.md) also retains classic/liquid-glass comparisons with the default and forest wallpapers.

[图标来源 / Icon sources](docs/ICON-SOURCES.md) · [新增字体来源与许可 / New font credits](docs/licenses/clock-fonts/README.md) · [LED 源码与许可 / Lighting source](src/led/README.md)
