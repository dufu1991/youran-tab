<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  Une extension de nouvel onglet open source et hautement personnalisable pour Chrome, Edge, Firefox, ainsi que des navigateurs comme 360, QQ Browser et Sogou Browser.
  <br />
  L’extension s’utilise sans compte. Vos sites enregistrés et vos réglages restent dans votre navigateur.
  L’extension se connecte aux services tiers correspondants pour récupérer des icônes en ligne, effectuer des recherches sur le Web ou interroger une IA.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">Site officiel</a> ·
  <a href="../CHANGELOG.md">Historique des modifications</a>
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

### Installation manuelle

- Pour **Chrome et Edge**, décompressez `youran-tab-chrome-{version}.zip` ou `youran-tab-edge-{version}.zip`, selon le navigateur. Ouvrez `chrome://extensions` ou `edge://extensions`, activez le mode développeur, puis utilisez **Charger l’extension non empaquetée** pour sélectionner le dossier qui contient directement `manifest.json`.
- Pour **Firefox**, ouvrez `about:addons`, sélectionnez **Installer un module depuis un fichier** dans le menu en forme d’engrenage, puis choisissez `youran-tab-firefox-{version}-signed.xpi`. Le fichier XPI signé est ajouté à la version GitHub correspondante après sa publication par Mozilla. Si la dernière version ne le propose pas encore, consultez les versions précédentes.

[Télécharger les paquets sur GitHub Releases](https://github.com/dufu1991/youran-tab/releases) · [Guide d’installation manuelle](https://youran-tab.du-fu.com/#guide/manual-install)

## Thèmes

| Thème | Description |
|-------|-------------|
| Bento | Le thème par défaut pour les nouveaux utilisateurs, avec une grille de cartes fixe ou adaptative qui agrandit les sites les plus consultés |
| Classique | Une grille traditionnelle avec un nombre de colonnes, un espacement, des coins arrondis, une opacité et une taille d’icônes réglables |
| Terminal | Une expérience complète en ligne de commande avec 9 palettes de couleurs, 4 styles de curseur et une invite personnalisable |
| Minimal | Supprime tous les éléments superflus et affiche uniquement vos sites |
| Verre | Des cartes translucides en forme de pilule dans une liste horizontale au nombre de colonnes réglable |
| Bulle | Des bulles circulaires flottantes avec placement fixe ou aléatoire et tailles réglables |
| Pixel | Un style pixel rétro avec une barre de recherche façon ligne de commande et des interactions par menus |
| Post-it | Un tableau de notes adhésives avec punaises, papiers colorés et disposition en maçonnerie |

## Fonctionnalités

- Depuis la même barre, faites une recherche sur le Web, interrogez une IA ou retrouvez un site enregistré par son nom, son domaine ou le nom de son dossier. Choisissez un moteur de recherche ou un assistant par défaut et changez-en temporairement dans l’onglet actif.
- Enregistrez des pages depuis le menu contextuel du navigateur et organisez-les en dossiers. Dans les navigateurs compatibles, vous pouvez enregistrer un groupe d’onglets ouvert dans un dossier, puis rouvrir ce dossier en tant que groupe d’onglets.
- En mode édition, faites glisser les sites pour les réorganiser ou les déplacer dans des dossiers. Vous pouvez annuler la suppression d’un site ou d’un dossier.
- En mode édition, utilisez **Fusionner les doublons** pour regrouper les sites de même nom et de même URL dans une liste, en conservant le nombre de clics le plus élevé. Les dossiers de même nom au même niveau fusionnent leur contenu.
- Choisissez un fond uni, un dégradé, une image, une animation ou un fond aléatoire, avec des réglages distincts pour les modes clair et sombre. Suivez l’apparence du système ou choisissez le mode manuellement.
- Laissez l’extension choisir l’icône ou sélectionnez l’une des 5 sources en ligne, dont Favicon.im et favicondl. Importez vos propres icônes et choisissez des icônes distinctes pour le mode sombre.
- Les icônes de sites en ligne sont désactivées par défaut dans Firefox. Activez-les dans les réglages ou dans le sélecteur d’icônes. Sans cette autorisation, l’extension utilise les icônes intégrées, mises en cache ou générées à partir des initiales.
- Importez et exportez vos sites et réglages au format JSON, séparément ou ensemble. L’importation applique les mêmes règles de fusion aux sites et aux dossiers et remplace les réglages présents dans la sauvegarde.
- Une courte visite guidée présente les commandes principales à l’ouverture du premier nouvel onglet. Dans le thème Bento, placez le pointeur dans le coin inférieur droit ou utilisez la touche Tab pour atteindre le bouton des réglages et l’afficher.

## Langues

Prend en charge 10 langues et détecte automatiquement la langue du navigateur :

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## Technologies

- [Svelte 5](https://svelte.dev/) — Framework d’interface utilisateur
- [Vite 8](https://vite.dev/) — Outil de compilation
- [Tailwind CSS v4](https://tailwindcss.com/) — Framework CSS
- [Bun](https://bun.sh/) — Gestionnaire de paquets et environnement d’exécution

## Développement

```bash
# Installer les dépendances
bun install

# Démarrer le serveur de développement
bun run dev

# Exécuter les tests
bun test

# Compiler pour Chrome (dist/)
bun run build

# Compiler pour Edge (dist-edge/)
bun run build:edge

# Compiler pour Firefox (dist-firefox/)
bun run build:firefox

# Compiler et empaqueter toutes les plateformes dans release/
bun run release
```

## Compatibilité des navigateurs

| Navigateur | Installation |
|------------|--------------|
| Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Modules complémentaires Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 et versions ultérieures | [Modules complémentaires Firefox](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ Browser, Sogou Browser, Cheetah Browser et autres | Installation depuis les [Modules complémentaires Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) ; compatibilité totale |

## Licence

MIT
