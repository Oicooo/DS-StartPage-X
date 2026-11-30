# v1.3 LED 环绕光效源码

作者适配：Oicooo。LED 着色器与轮廓追踪来自 https://logo.superopc.app/ 的 LED 默认效果导出代码，使用 vgpu 0.3.1（MIT）。发布版包含独立渲染器及适配源码；当前完整交互以 HTML 内代码为准。

renderer.ts 为脱离 React 的透明合成渲染器；startpage-driver.js 在起始页闭包中管理设置、字形/圆角遮罩、定位和生命周期。发布 HTML 内已打包渲染器，不需安装依赖或联网下载模块。

本次适配：透明预乘 Alpha、显式焦点控制彩虹、约 60Hz 调度、每层最多 420000 个像素、稳定布局尺寸分配、85ms 稳定后重建搜索轮廓、后台停止、减少动态效果时静态绘制。关闭或零亮度会释放该层 GPU 资源。无 WebGPU 时为兼容静态白光。

如需重编译 renderer.ts，可安装 vgpu@0.3.1、esbuild@0.25.5，然后用 esbuild 打包为 browser/iife，替换 HTML 中 dsLedRuntime 脚本内容。driver 则对应主闭包中的 v1.3 环绕光效段落。

边界修正：四边 96px 留白及 24px 渐隐在 HTML 样式层实现。searchHaloEnabled 控制常态白光；searchHaloRainbow 单独控制聚焦彩虹，两者独立。
