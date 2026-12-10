<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="悠然標籤頁" width="80" height="80" />
</p>

<h1 align="center">悠然標籤頁</h1>

<p align="center">
  一款開源且高度可自訂的瀏覽器新分頁擴充功能，適用於 Chrome、Edge、Firefox，以及 360、QQ、搜狗等瀏覽器。
  <br />
  擴充功能無須登入即可使用，已儲存的網站和設定保留在目前的瀏覽器。
  線上取得圖示、搜尋網頁或使用 AI 問答時，會連線至對應的第三方服務。
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">官方網站</a> ·
  <a href="../CHANGELOG.md">更新日誌</a>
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

## 安裝

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### 手動安裝

- 在 **Chrome 和 Edge** 中，解壓縮對應的 `youran-tab-chrome-{version}.zip` 或 `youran-tab-edge-{version}.zip`。開啟 `chrome://extensions` 或 `edge://extensions`，啟用「開發人員模式」。在 Chrome 中按一下「載入未封裝項目」，或在 Edge 中按一下「載入解壓縮」，再選取直接含有 `manifest.json` 的資料夾。
- 在 **Firefox** 中，開啟 `about:addons`，從齒輪選單選擇「從檔案安裝附加元件」，再選取 `youran-tab-firefox-{version}-signed.xpi`。Mozilla 公開簽署套件後，該檔案會同步到對應的 GitHub 發行版本。如果最新版本尚未提供簽署套件，可以查看較早的版本。

[從 GitHub 發行頁面下載安裝套件](https://github.com/dufu1991/youran-tab/releases) · [手動安裝指南](https://youran-tab.du-fu.com/#guide/manual-install)

## 主題

| 主題 | 說明 |
|------|------|
| 便當 | 新使用者的預設主題，支援固定或自適應卡片網格，常用網站會依點擊次數放大 |
| 經典 | 傳統網格版面，可調整欄數、間距、圓角、透明度與圖示大小 |
| 終端 | 完整命令列互動，提供 9 種配色、4 種游標樣式和自訂提示符號 |
| 極簡 | 移除所有多餘元素，只保留網站 |
| 玻璃 | 毛玻璃膠囊卡片，採用橫向清單版面，欄數可調 |
| 氣泡 | 圓形氣泡懸浮效果，支援固定排列與隨機散布，大小可調 |
| 像素 | 復古像素風格，提供命令列式搜尋框和選單清單互動 |
| 便箋 | 便利貼公告板風格，帶有圖釘裝飾、彩色紙張和瀑布流版面 |

## 功能

- 在同一個搜尋框搜尋網頁、向 AI 提問，或依名稱、網域和資料夾名稱查找已收藏的網站。可設定預設搜尋引擎或 AI 服務，也可在目前分頁暫時切換。
- 透過網頁的右鍵選單收藏網站，並用資料夾整理。在支援分頁群組的瀏覽器中，可將已開啟的群組儲存為資料夾，再一鍵以群組開啟。
- 在編輯模式中拖曳網站以重新排序或移入資料夾，刪除網站或資料夾後可以復原。
- 在編輯模式中使用「去除重複」，可合併同一清單內名稱和網址均相同的網站，並保留最高點擊次數。同層的同名資料夾會合併內容。
- 支援純色、漸層、圖片、動態和隨機背景，亮色與暗色模式可分別設定。可跟隨系統外觀，也可手動切換。
- 可自動挑選圖示，也可從 5 個線上來源中手動選擇，包括 Favicon.im 和 favicondl。支援上傳自訂圖示，並為暗色模式另外設定圖示。
- Firefox 版預設關閉線上網站圖示，可在設定或圖示選擇器中授權。停用權限時會使用內建圖示、快取圖示或首字母圖示。
- 網站和設定可分別或一起以 JSON 格式匯入和匯出。匯入時依相同規則合併網站與資料夾，備份中的設定項目會覆寫目前對應的設定。
- 首次開啟新分頁時會顯示新手導覽。使用預設的便當主題時，將滑鼠移到右下角，或按 Tab 鍵將焦點移到設定按鈕，即可顯示該按鈕。

## 多語言

支援 10 種語言，並自動偵測瀏覽器語言：

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## 技術架構

- [Svelte 5](https://svelte.dev/) — UI 框架
- [Vite 8](https://vite.dev/) — 建置工具
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS 框架
- [Bun](https://bun.sh/) — 套件管理器與執行環境

## 開發

```bash
# 安裝相依套件
bun install

# 啟動開發伺服器
bun run dev

# 執行測試
bun test

# 建置 Chrome 版本，輸出至 dist/
bun run build

# 建置 Edge 版本，輸出至 dist-edge/
bun run build:edge

# 建置 Firefox 版本，輸出至 dist-firefox/
bun run build:firefox

# 建置並封裝所有平台，輸出至 release/
bun run release
```

## 瀏覽器相容性

| 瀏覽器 | 安裝方式 |
|--------|----------|
| Chrome | [Chrome 線上應用程式商店](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Edge 擴充功能商店](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 以上 | [Firefox 附加元件](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360、QQ、搜狗、獵豹等 | 透過 [Edge 擴充功能商店](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) 安裝，完全相容 |

## 授權條款

MIT
