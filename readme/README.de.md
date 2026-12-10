<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  Eine quelloffene, umfassend anpassbare Neuer-Tab-Erweiterung für Chrome, Edge, Firefox und Browser wie 360, QQ Browser und Sogou Browser.
  <br />
  Die Erweiterung lässt sich ohne Konto nutzen. Gespeicherte Websites und Einstellungen bleiben im Browser.
  Beim Abrufen von Online-Symbolen, bei Websuchen und bei KI-Anfragen werden die jeweiligen Drittanbieter kontaktiert.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">Offizielle Website</a> ·
  <a href="../CHANGELOG.md">Änderungsprotokoll</a>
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

## Installation

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### Manuelle Installation

- Entpacke für **Chrome und Edge** je nach Browser `youran-tab-chrome-{version}.zip` oder `youran-tab-edge-{version}.zip`. Öffne `chrome://extensions` oder `edge://extensions` und aktiviere den Entwicklermodus. Wähle den Ordner, der `manifest.json` direkt enthält, mit **Entpackte Erweiterung laden** in Chrome oder **Entpackt laden** in Edge.
- Öffne für **Firefox** `about:addons`, wähle im Zahnradmenü **Add-on aus Datei installieren** und öffne `youran-tab-firefox-{version}-signed.xpi`. Die signierte XPI-Datei wird nach der Veröffentlichung durch Mozilla zur passenden GitHub-Version hinzugefügt. Falls sie in der neuesten Version noch fehlt, prüfe die früheren Versionen.

[Pakete von GitHub Releases herunterladen](https://github.com/dufu1991/youran-tab/releases) · [Anleitung zur manuellen Installation](https://youran-tab.du-fu.com/#guide/manual-install)

## Designs

| Design | Beschreibung |
|--------|--------------|
| Bento | Standarddesign für neue Nutzer mit festem oder responsivem Kartenraster, das häufig geöffnete Websites vergrößert |
| Klassisch | Traditionelles Rasterlayout mit anpassbarer Spaltenzahl, Abständen, Eckenrundung, Deckkraft und Symbolgröße |
| Terminal | Vollständige Kommandozeilenumgebung mit 9 Farbschemata, 4 Cursorstilen und anpassbarer Eingabeaufforderung |
| Minimal | Entfernt alle überflüssigen Elemente und zeigt nur Ihre Websites an |
| Glas | Milchglasartige Pillenkarten in einer horizontalen Liste mit anpassbarer Spaltenzahl |
| Blase | Schwebende kreisförmige Blasen mit fester oder zufälliger Platzierung und anpassbarer Größe |
| Pixel | Retro-Pixelstil mit kommandozeilenähnlichem Suchfeld und menübasierten Interaktionen |
| Notiz | Haftnotiz-Pinnwand mit Reißzwecken, farbigem Papier und Masonry-Layout |

## Funktionen

- Suche im selben Feld im Web, frage einen KI-Assistenten oder finde gespeicherte Websites nach Name, Domain oder Ordnername. Lege eine Suchmaschine oder einen Assistenten als Standard fest und wechsle bei Bedarf für den aktuellen Tab.
- Speichere Webseiten über das Kontextmenü des Browsers und organisiere sie in Ordnern. In unterstützten Browsern kannst du geöffnete Tab-Gruppen als Ordner speichern und einen Ordner als Tab-Gruppe öffnen.
- Ziehe Websites im Bearbeitungsmodus an eine andere Position oder in einen Ordner. Das Löschen von Websites und Ordnern lässt sich rückgängig machen.
- Mit **Duplikate bereinigen** im Bearbeitungsmodus führst du Websites mit gleichem Namen und gleicher URL in derselben Liste zusammen. Dabei bleibt die höchste Klickzahl erhalten. Gleichnamige Ordner auf derselben Ebene führen ihre Inhalte zusammen.
- Wähle einfarbige Hintergründe, Farbverläufe, Bilder, animierte oder zufällige Hintergründe. Konfiguriere den hellen und dunklen Modus getrennt und folge dem Systemdesign oder wähle den Modus manuell.
- Lass die Erweiterung ein Symbol auswählen oder nutze eine der 5 Online-Quellen, darunter Favicon.im und favicondl. Lade eigene Symbole hoch und lege bei Bedarf separate Symbole für den dunklen Modus fest.
- In Firefox sind Online-Website-Symbole standardmäßig deaktiviert. Aktiviere sie in den Einstellungen oder in der Symbolauswahl. Bei deaktivierter Berechtigung verwendet die Erweiterung integrierte oder zwischengespeicherte Symbole oder Initialen.
- Importiere und exportiere Websites und Einstellungen im JSON-Format, einzeln oder zusammen. Beim Import gelten dieselben Regeln für das Zusammenführen von Websites und Ordnern. Einstellungen aus der Sicherung ersetzen die entsprechenden aktuellen Einstellungen.
- Beim ersten Öffnen eines neuen Tabs stellt eine kurze Einführung die wichtigsten Bedienelemente vor. Bewege den Zeiger im Bento-Design in die rechte untere Ecke oder fokussiere die Schaltfläche für die Einstellungen mit der Tabulatortaste, um sie einzublenden.

## Sprachen

Unterstützt 10 Sprachen und erkennt automatisch die Browsersprache:

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## Technologien

- [Svelte 5](https://svelte.dev/) — UI-Framework
- [Vite 8](https://vite.dev/) — Build-Werkzeug
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS-Framework
- [Bun](https://bun.sh/) — Paketmanager und Laufzeitumgebung

## Entwicklung

```bash
# Abhängigkeiten installieren
bun install

# Entwicklungsserver starten
bun run dev

# Tests ausführen
bun test

# Für Chrome erstellen (dist/)
bun run build

# Für Edge erstellen (dist-edge/)
bun run build:edge

# Für Firefox erstellen (dist-firefox/)
bun run build:firefox

# Alle Versionen erstellen und in release/ paketieren
bun run release
```

## Browserkompatibilität

| Browser | Installation |
|---------|--------------|
| Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Microsoft Edge-Add-ons](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox ab Version 140 | [Firefox-Add-ons](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ Browser, Sogou Browser, Cheetah Browser und weitere | Installation über [Microsoft Edge-Add-ons](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf); vollständig kompatibel |

## Lizenz

MIT
