<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  Un’estensione open source e altamente personalizzabile per la pagina Nuova scheda, compatibile con Chrome, Edge, Firefox e browser come 360, QQ Browser e Sogou Browser.
  <br />
  Puoi usare l’estensione senza accedere. I siti salvati e le impostazioni restano nel tuo browser.
  Quando recuperi icone online, cerchi sul Web o fai una domanda all’IA, l’estensione si collega ai servizi di terze parti corrispondenti.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">Sito ufficiale</a> ·
  <a href="../CHANGELOG.md">Cronologia delle modifiche</a>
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

## Installazione

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### Installazione manuale

- Per **Chrome ed Edge**, estrai `youran-tab-chrome-{version}.zip` o `youran-tab-edge-{version}.zip` a seconda del browser. Apri `chrome://extensions` o `edge://extensions`, attiva la modalità sviluppatore e seleziona la cartella che contiene direttamente `manifest.json` con **Carica estensione non pacchettizzata** in Chrome o **Carica estensione decompressa** in Edge.
- Per **Firefox**, apri `about:addons`, scegli **Installa componente aggiuntivo da file** dal menu con l’ingranaggio e seleziona `youran-tab-firefox-{version}-signed.xpi`. Il file XPI firmato viene aggiunto alla versione GitHub corrispondente dopo la pubblicazione da parte di Mozilla. Se l’ultima versione non lo contiene ancora, controlla le versioni precedenti.

[Scarica i pacchetti da GitHub Releases](https://github.com/dufu1991/youran-tab/releases) · [Guida all’installazione manuale](https://youran-tab.du-fu.com/#guide/manual-install)

## Temi

| Tema | Descrizione |
|------|-------------|
| Bento | Tema predefinito per i nuovi utenti, con una griglia di riquadri fissa o adattiva che ingrandisce i siti aperti più spesso |
| Classico | Griglia tradizionale con numero di colonne, spaziatura, raggio degli angoli, opacità e dimensione delle icone regolabili |
| Terminale | Esperienza completa da riga di comando con 9 combinazioni di colori, 4 stili del cursore e prompt personalizzabile |
| Minimale | Elimina tutti gli elementi superflui e mostra soltanto i tuoi siti |
| Vetro | Schede traslucide a forma di pillola in un elenco orizzontale con numero di colonne regolabile |
| Bolla | Bolle circolari fluttuanti con disposizione fissa o casuale e dimensioni regolabili |
| Pixel | Stile pixel rétro con casella di ricerca simile a una riga di comando e interazioni tramite menu |
| Nota | Bacheca di note adesive con puntine, fogli colorati e layout masonry |

## Funzionalità

- Usa la stessa casella per cercare sul Web, fare una domanda all’IA o trovare un sito salvato per nome, dominio o nome della cartella. Scegli il motore di ricerca o l’assistente predefinito e cambialo temporaneamente nella scheda corrente.
- Salva le pagine dal menu contestuale del browser e organizzale in cartelle. Nei browser compatibili puoi salvare un gruppo di schede aperto in una cartella e riaprire la cartella come gruppo di schede.
- In modalità modifica trascina i siti per riordinarli o spostarli nelle cartelle. Puoi annullare l’eliminazione di siti e cartelle.
- Usa **Unisci duplicati** in modalità modifica per unire i siti con lo stesso nome e URL nello stesso elenco, mantenendo il conteggio dei clic più alto. Le cartelle omonime allo stesso livello uniscono il loro contenuto.
- Scegli uno sfondo a tinta unita, sfumato, con immagine, animato o casuale, con impostazioni separate per le modalità chiara e scura. Segui l’aspetto del sistema o seleziona la modalità manualmente.
- Lascia che l’estensione scelga l’icona o seleziona una delle 5 fonti online, tra cui Favicon.im e favicondl. Puoi caricare icone personalizzate e usarne di diverse in modalità scura.
- Le icone dei siti online sono disattivate per impostazione predefinita in Firefox. Puoi attivarle nelle impostazioni o dal selettore delle icone. Con l’autorizzazione disattivata, l’estensione usa icone integrate, in cache o generate dalle iniziali.
- Importa ed esporta siti e impostazioni in JSON, separatamente o insieme. L’importazione applica le stesse regole per unire siti e cartelle e sostituisce le impostazioni presenti nel backup.
- Una breve guida mostra i comandi principali la prima volta che apri una nuova scheda. Nel tema Bento, sposta il puntatore nell’angolo in basso a destra o raggiungi il pulsante delle impostazioni con il tasto Tab per visualizzarlo.

## Lingue

Supporta 10 lingue e rileva automaticamente la lingua del browser:

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## Stack tecnologico

- [Svelte 5](https://svelte.dev/) — Framework per l’interfaccia utente
- [Vite 8](https://vite.dev/) — Strumento di build
- [Tailwind CSS v4](https://tailwindcss.com/) — Framework CSS
- [Bun](https://bun.sh/) — Gestore di pacchetti e ambiente di esecuzione

## Sviluppo

```bash
# Installare le dipendenze
bun install

# Avviare il server di sviluppo
bun run dev

# Eseguire i test
bun test

# Creare la build per Chrome (dist/)
bun run build

# Creare la build per Edge (dist-edge/)
bun run build:edge

# Creare la build per Firefox (dist-firefox/)
bun run build:firefox

# Creare le build e i pacchetti per tutte le piattaforme in release/
bun run release
```

## Compatibilità con i browser

| Browser | Installazione |
|---------|---------------|
| Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Componenti aggiuntivi di Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 o successivo | [Componenti aggiuntivi per Firefox](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ Browser, Sogou Browser, Cheetah Browser e altri | Installazione dai [Componenti aggiuntivi di Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf); piena compatibilità |

## Licenza

MIT
