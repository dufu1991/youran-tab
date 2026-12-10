<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  An open-source, highly customizable new tab extension for Chrome, Edge, Firefox, and browsers such as 360, QQ Browser, and Sogou Browser.
  <br />
  Use the extension without signing in. Your saved sites and settings stay in your browser.
  Online icon lookups, web searches, and AI queries connect to the corresponding third-party services.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">Official Website</a> ·
  <a href="./CHANGELOG.md">Changelog</a>
  <br /><br />
  <a href="./README.md">English</a> ·
  <a href="./readme/README.zh-CN.md">简体中文</a> ·
  <a href="./readme/README.zh-TW.md">繁體中文</a> ·
  <a href="./readme/README.ja.md">日本語</a> ·
  <a href="./readme/README.ko.md">한국어</a> ·
  <a href="./readme/README.es.md">Español</a> ·
  <a href="./readme/README.fr.md">Français</a> ·
  <a href="./readme/README.de.md">Deutsch</a> ·
  <a href="./readme/README.ru.md">Русский</a> ·
  <a href="./readme/README.it.md">Italiano</a>
</p>

## Installation

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### Manual installation

- For **Chrome and Edge**, extract the corresponding `youran-tab-chrome-{version}.zip` or `youran-tab-edge-{version}.zip`. Open `chrome://extensions` or `edge://extensions`, turn on Developer mode, and use **Load unpacked** to select the folder with `manifest.json` at its top level.
- For **Firefox**, open `about:addons`, choose **Install Add-on From File** from the gear menu, and select `youran-tab-firefox-{version}-signed.xpi`. The signed XPI is added to the matching GitHub release after Mozilla publishes it. If the latest release has no signed XPI yet, check earlier releases.

[Download packages from GitHub Releases](https://github.com/dufu1991/youran-tab/releases) · [Manual installation guide](https://youran-tab.du-fu.com/#guide/manual-install)

## Themes

| Theme | Description |
|-------|-------------|
| Bento | The default theme for new users, with a fixed or responsive card grid that enlarges frequently opened sites |
| Classic | A traditional grid layout with adjustable columns, spacing, corner radius, opacity, and icon size |
| Terminal | A complete command-line experience with 9 color schemes, 4 cursor styles, and a customizable prompt |
| Minimal | Removes every unnecessary element and displays only your sites |
| Glass | Frosted-glass pill cards in a horizontal list with an adjustable column count |
| Bubble | Floating circular bubbles with fixed or random placement and adjustable sizes |
| Pixel | A retro pixel style with a command-line search box and menu-based interactions |
| Sticky Notes | A sticky-note bulletin board with pushpins, colorful paper, and a masonry layout |

## Features

- Search the web, ask an AI assistant, or find saved sites by name, domain, or folder name from the same search box. Set a default search engine or assistant and switch it for the current tab.
- Save pages from the browser’s right-click menu and organize them in folders. In supported browsers, you can save an open tab group to a folder and reopen the folder as a tab group.
- Drag sites to reorder them or move them into folders in Edit mode. You can undo site and folder deletions.
- Use **Merge duplicates** in Edit mode to combine sites with the same name and URL in the same list, keeping the highest click count. Folders with the same name at the same level merge their contents.
- Choose from solid colors, gradients, images, animated backgrounds, and random backgrounds, with separate settings for light and dark modes. Follow the system appearance or select a mode manually.
- Let the extension pick an icon automatically or choose from 5 online providers, including Favicon.im and favicondl. Upload custom icons and set separate icons for dark mode.
- Firefox keeps online site icons off by default. Enable them in Settings or from the icon picker. With permission off, the extension uses built-in icons, cached icons, or initials.
- Import and export sites and settings in JSON, separately or together. Imports use the same merge rules for sites and folders and replace the settings included in the backup.
- A short tour introduces the main controls the first time you open a new tab. In the Bento theme, move the pointer to the bottom-right corner or use the Tab key to focus the Settings button and reveal it.

## Languages

Supports 10 languages and automatically detects the browser language:

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## Tech Stack

- [Svelte 5](https://svelte.dev/) — UI framework
- [Vite 8](https://vite.dev/) — Build tool
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS framework
- [Bun](https://bun.sh/) — Package manager and runtime

## Development

```bash
# Install dependencies
bun install

# Start the development server
bun run dev

# Run tests
bun test

# Build for Chrome (dist/)
bun run build

# Build for Edge (dist-edge/)
bun run build:edge

# Build for Firefox (dist-firefox/)
bun run build:firefox

# Build and package all targets in release/
bun run release
```

## Browser Compatibility

| Browser | Installation |
|---------|--------------|
| Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140+ | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ Browser, Sogou Browser, Cheetah Browser, and others | Install from [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf); fully compatible |

## License

MIT
