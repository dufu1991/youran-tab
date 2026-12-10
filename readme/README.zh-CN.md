<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="悠然标签页" width="80" height="80" />
</p>

<h1 align="center">悠然标签页</h1>

<p align="center">
  一款开源、高度可定制的浏览器新标签页扩展，适用于 Chrome、Edge、Firefox，以及 360、QQ、搜狗等国产浏览器。
  <br />
  扩展无需登录即可使用，站点列表和设置保存在当前浏览器。
  在线获取图标、搜索网页或使用 AI 提问时，会连接对应的第三方服务。
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">官网</a> ·
  <a href="../CHANGELOG.md">更新日志</a>
  <br /><br />
  <a href="../README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.zh-TW.md">繁體中文</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.ko.md">한국어</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.fr.md">Français</a> ·
  <a href="./README.de.md">Deutsch</a> ·
  <a href="./README.ru.md">Русский</a> ·
  <a href="./README.it.md">Italiano</a>
</p>

## 安装

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### 手动安装

- 在 **Chrome 和 Edge** 中，解压对应的 `youran-tab-chrome-{version}.zip` 或 `youran-tab-edge-{version}.zip`。打开 `chrome://extensions` 或 `edge://extensions`，开启「开发者模式」。在 Chrome 中点击「加载未打包的扩展程序」，或在 Edge 中点击「加载解压缩的扩展」，再选择直接包含 `manifest.json` 的文件夹。
- 在 **Firefox** 中，打开 `about:addons`，通过齿轮菜单选择「从文件安装附加组件」，再选择 `youran-tab-firefox-{version}-signed.xpi`。Mozilla 公开签名包后会将其同步到对应的 GitHub 发布附件。如果最新版本还没有签名包，可查看较早的版本。

[从 GitHub 发布页下载安装包](https://github.com/dufu1991/youran-tab/releases) · [手动安装指南](https://youran-tab.du-fu.com/#guide/manual-install)

## 主题

| 主题 | 说明 |
|------|------|
| 便当 | 新用户的默认主题，支持固定或自适应卡片网格，常用站点会根据点击次数放大 |
| 经典 | 传统网格布局，可调节列数、间距、圆角、透明度与图标大小 |
| 终端 | 完整命令行交互，提供 9 种配色、4 种光标样式和自定义提示符 |
| 极简 | 去除一切多余元素，只保留站点 |
| 玻璃 | 毛玻璃药丸卡片，采用横向列表布局，列数可调 |
| 气泡 | 圆形气泡悬浮效果，支持固定排列与随机散布，大小可调 |
| 像素 | 像素复古风格，提供命令行式搜索框和菜单列表交互 |
| 便签 | 便利贴公告板风格，带有图钉装饰、彩色纸张和瀑布流布局 |

## 功能

- 在同一个搜索框搜索网页、向 AI 提问，或按名称、域名和文件夹名称查找已收藏的网站。可设置默认搜索引擎或 AI 服务，也可在当前标签页临时切换。
- 通过网页右键菜单收藏站点，并用文件夹整理。在支持标签页分组的浏览器中，可将打开的分组保存为文件夹，再一键按分组打开。
- 在编辑模式中拖动站点排序或移入文件夹，删除网站或文件夹后可以撤销。
- 在编辑模式中点击「去重」，可合并同一列表内名称和网址均相同的网站，并保留最高点击次数。同级同名文件夹会合并内容。
- 支持纯色、渐变、图片、动态和随机背景，亮色与暗色模式可分别配置。可跟随系统外观，也可手动切换。
- 可自动挑选图标，也可从 5 个在线来源中手动选择，包括 Favicon.im 和 favicondl。支持上传自定义图标，并为暗色模式单独设置图标。
- Firefox 版默认关闭在线网站图标，可在设置或图标选择器中授权。关闭权限时会使用内置图标、缓存图标或首字母图标。
- 站点和设置可分别或一起导入和导出为 JSON。导入时按同样的规则合并站点和文件夹，备份中的设置项会覆盖当前对应的设置。
- 首次打开新标签页时会显示新手导览。在默认的便当主题中，将鼠标移到右下角，或按 Tab 键聚焦设置按钮，即可显示该按钮。

## 多语言

支持 10 种语言，并自动检测浏览器语言：

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## 技术栈

- [Svelte 5](https://svelte.dev/) — UI 框架
- [Vite 8](https://vite.dev/) — 构建工具
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS 框架
- [Bun](https://bun.sh/) — 包管理器与运行时

## 开发

```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev

# 运行测试
bun test

# 构建 Chrome 版本，输出到 dist/
bun run build

# 构建 Edge 版本，输出到 dist-edge/
bun run build:edge

# 构建 Firefox 版本，输出到 dist-firefox/
bun run build:firefox

# 构建并打包全部平台，输出到 release/
bun run release
```

## 浏览器兼容性

| 浏览器 | 安装方式 |
|--------|----------|
| Chrome | [Chrome 应用商店](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Edge 插件市场](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 及以上 | [Firefox 附加组件](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360、QQ、搜狗、猎豹等 | 通过 [Edge 插件市场](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) 安装，完全兼容 |

## 许可证

MIT
