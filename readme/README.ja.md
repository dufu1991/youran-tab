<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="悠然タブ" width="80" height="80" />
</p>

<h1 align="center">悠然タブ</h1>

<p align="center">
  Chrome、Edge、Firefox、および 360、QQ Browser、Sogou Browser などに対応した、オープンソースで高度にカスタマイズ可能な新しいタブ拡張機能です。
  <br />
  ログインせずに使えます。サイト一覧と設定は、お使いのブラウザー内に保存されます。
  オンラインでのアイコン取得、ウェブ検索、AI への質問では、それぞれの外部サービスに接続します。
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">公式サイト</a> ·
  <a href="../CHANGELOG.md">変更履歴</a>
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

## インストール

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### 手動インストール

- **Chrome と Edge** では、対応する `youran-tab-chrome-{version}.zip` または `youran-tab-edge-{version}.zip` を展開します。`chrome://extensions` または `edge://extensions` を開き、デベロッパーモードを有効にします。Chrome の「パッケージ化されていない拡張機能を読み込む」または Edge の「展開して読み込み」から、直下に `manifest.json` があるフォルダーを選びます。
- **Firefox** では、`about:addons` を開き、歯車メニューの「ファイルからアドオンをインストール」から `youran-tab-firefox-{version}-signed.xpi` を選びます。署名済みの XPI は、Mozilla が公開した後に対応する GitHub リリースに追加されます。最新のリリースにまだない場合は、以前のリリースを確認してください。

[GitHub リリースからダウンロード](https://github.com/dufu1991/youran-tab/releases) · [手動インストールガイド](https://youran-tab.du-fu.com/#guide/manual-install)

## テーマ

| テーマ | 説明 |
|--------|------|
| ベントー | 初回利用時のデフォルトテーマ。固定またはレスポンシブなカードグリッドで、よく開くサイトを拡大 |
| クラシック | 列数、間隔、角丸、透明度、アイコンサイズを調整できる従来型のグリッドレイアウト |
| ターミナル | 9 種類の配色、4 種類のカーソルスタイル、カスタマイズ可能なプロンプトを備えた完全なコマンドライン操作 |
| ミニマル | 不要な要素をすべて取り除き、サイトだけを表示 |
| グラス | 列数を調整できる横並びのすりガラス風ピル型カード |
| バブル | 固定配置またはランダム配置を選べ、サイズも調整できる円形のフローティングバブル |
| ピクセル | コマンドライン風の検索ボックスとメニュー操作を備えたレトロなピクセルスタイル |
| ふせん | 画びょう、カラフルな紙、メイソンリーレイアウトを使った付箋掲示板スタイル |

## 機能

- 同じ検索ボックスでウェブを検索し、AI に質問し、保存したサイトを名前、ドメイン、フォルダー名で探せます。標準の検索エンジンや AI アシスタントを設定でき、現在のタブだけ切り替えることもできます。
- ブラウザーの右クリックメニューからページを保存し、フォルダーで整理できます。対応ブラウザーでは、開いているタブグループをフォルダーに保存し、フォルダーをタブグループとして開けます。
- 編集モードでは、ドラッグしてサイトを並べ替えたり、フォルダーに移動したりできます。サイトやフォルダーの削除は取り消せます。
- 編集モードの「重複を整理」は、同じ一覧にある名前と URL が一致するサイトをまとめ、最も多いクリック数を保持します。同じ階層にある同名のフォルダーは、中身をまとめます。
- 単色、グラデーション、画像、アニメーション、ランダムの背景を選べます。ライトモードとダークモードの設定は個別に調整でき、外観はシステム設定に合わせるか手動で切り替えられます。
- アイコンの自動選択に加え、Favicon.im や favicondl を含む 5 つのオンラインソースから選べます。独自のアイコンをアップロードし、ダークモード用に別のアイコンを設定できます。
- Firefox では、オンラインサイトアイコンが初期設定でオフになっています。設定またはアイコン選択画面から有効にできます。許可がオフの場合は、内蔵アイコン、キャッシュ済みのアイコン、または頭文字を使います。
- サイトと設定は、個別に、またはまとめて JSON 形式でインポートやエクスポートができます。インポート時も同じルールでサイトとフォルダーが統合され、バックアップに含まれる設定が現在の該当項目を上書きします。
- 初めて新しいタブを開くと、短いガイドで基本操作を確認できます。ベントーテーマでは、右下にポインターを移動するか、Tab キーで設定ボタンにフォーカスすると、ボタンが表示されます。

## 対応言語

10 言語に対応し、ブラウザの言語を自動検出します：

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## 技術スタック

- [Svelte 5](https://svelte.dev/) — UI フレームワーク
- [Vite 8](https://vite.dev/) — ビルドツール
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS フレームワーク
- [Bun](https://bun.sh/) — パッケージマネージャー兼ランタイム

## 開発

```bash
# 依存関係をインストール
bun install

# 開発サーバーを起動
bun run dev

# テストを実行
bun test

# Chrome 向けにビルド（dist/）
bun run build

# Edge 向けにビルド（dist-edge/）
bun run build:edge

# Firefox 向けにビルド（dist-firefox/）
bun run build:firefox

# 各ブラウザー向けにビルドして release/ にパッケージを出力
bun run release
```

## ブラウザ互換性

| ブラウザ | インストール方法 |
|----------|------------------|
| Chrome | [Chrome ウェブストア](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Microsoft Edge アドオン](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 以降 | [Firefox アドオン](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360、QQ Browser、Sogou Browser、Cheetah Browser など | [Microsoft Edge アドオン](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) からインストール可能。完全対応 |

## ライセンス

MIT
