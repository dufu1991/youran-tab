<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  Расширение новой вкладки с открытым исходным кодом и широкими возможностями настройки для Chrome, Edge, Firefox и таких браузеров, как 360, QQ Browser и Sogou Browser.
  <br />
  Расширение можно использовать без учётной записи. Сохранённые сайты и настройки остаются в вашем браузере.
  При загрузке значков из интернета, поиске в интернете и обращении к ИИ расширение подключается к соответствующим сторонним сервисам.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">Официальный сайт</a> ·
  <a href="../CHANGELOG.md">История изменений</a>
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

## Установка

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### Ручная установка

- Для **Chrome и Edge** распакуйте `youran-tab-chrome-{version}.zip` или `youran-tab-edge-{version}.zip` в зависимости от браузера. Откройте `chrome://extensions` или `edge://extensions` и включите режим разработчика. Нажмите **Загрузить распакованное расширение** в Chrome или **Загрузить распакованное** в Edge и выберите папку, в корне которой находится `manifest.json`.
- Для **Firefox** откройте `about:addons`, в меню с шестерёнкой выберите **Установить дополнение из файла** и откройте `youran-tab-firefox-{version}-signed.xpi`. Подписанный XPI добавляется в соответствующий выпуск на GitHub после того, как Mozilla его опубликует. Если в последнем выпуске подписанного файла ещё нет, проверьте предыдущие выпуски.

[Скачать пакеты из выпусков GitHub](https://github.com/dufu1991/youran-tab/releases) · [Руководство по ручной установке](https://youran-tab.du-fu.com/#guide/manual-install)

## Темы

| Тема | Описание |
|------|----------|
| Бенто | Тема по умолчанию для новых пользователей с фиксированной или адаптивной сеткой карточек, в которой часто открываемые сайты отображаются крупнее |
| Классика | Традиционная сетка с настраиваемым количеством столбцов, интервалами, скруглением углов, прозрачностью и размером значков |
| Терминал | Полноценная командная строка с 9 цветовыми схемами, 4 стилями курсора и настраиваемым приглашением |
| Минимал | Убирает все лишние элементы и оставляет только ваши сайты |
| Стекло | Полупрозрачные карточки-капсулы в горизонтальном списке с настраиваемым количеством столбцов |
| Пузыри | Парящие круглые пузыри с фиксированным или случайным расположением и настраиваемым размером |
| Пиксель | Ретропиксельный стиль со строкой поиска в виде командной строки и взаимодействием через меню |
| Стикер | Доска со стикерами, кнопками, цветной бумагой и плиточной компоновкой |

## Возможности

- В одной строке можно искать в интернете, задавать вопросы ИИ и находить сохранённые сайты по названию, домену или имени папки. Выберите поисковую систему или ИИ-ассистента по умолчанию и при необходимости переключайтесь между ними в текущей вкладке.
- Сохраняйте страницы через контекстное меню браузера и организуйте их в папках. В поддерживаемых браузерах можно сохранить открытую группу вкладок в папку и снова открыть папку как группу вкладок.
- В режиме редактирования перетаскивайте сайты, чтобы изменить их порядок или переместить их в папки. Удаление сайтов и папок можно отменить.
- Команда **Убрать дубликаты** в режиме редактирования объединяет сайты с одинаковыми названием и URL в одном списке, сохраняя наибольшее число нажатий. Содержимое одноимённых папок одного уровня объединяется.
- Выбирайте однотонные фоны, градиенты, изображения, анимированные или случайные фоны с отдельными настройками для светлого и тёмного режимов. Можно следовать настройкам системы или выбрать режим вручную.
- Доверьте выбор значка расширению или выберите один из 5 онлайн-источников, включая Favicon.im и favicondl. Загружайте свои значки и задавайте отдельные значки для тёмного режима.
- В Firefox значки сайтов из интернета по умолчанию отключены. Включите их в настройках или в окне выбора значка. Если разрешение отключено, используются встроенные значки, значки из кеша или начальные буквы.
- Импортируйте и экспортируйте сайты и настройки в JSON, отдельно или вместе. При импорте действуют те же правила объединения сайтов и папок, а настройки из резервной копии заменяют соответствующие текущие настройки.
- При первом открытии новой вкладки краткое руководство знакомит с основными элементами управления. В теме «Бенто» наведите указатель на правый нижний угол или перейдите к кнопке настроек клавишей Tab, чтобы она появилась.

## Языки

Поддерживает 10 языков и автоматически определяет язык браузера:

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## Технологии

- [Svelte 5](https://svelte.dev/) — UI-фреймворк
- [Vite 8](https://vite.dev/) — Инструмент сборки
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS-фреймворк
- [Bun](https://bun.sh/) — Менеджер пакетов и среда выполнения

## Разработка

```bash
# Установить зависимости
bun install

# Запустить сервер разработки
bun run dev

# Запустить тесты
bun test

# Собрать для Chrome (dist/)
bun run build

# Собрать для Edge (dist-edge/)
bun run build:edge

# Собрать для Firefox (dist-firefox/)
bun run build:firefox

# Собрать и упаковать версии для всех платформ в release/
bun run release
```

## Совместимость с браузерами

| Браузер | Установка |
|---------|-----------|
| Chrome | [Интернет-магазин Chrome](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Надстройки Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 и новее | [Дополнения Firefox](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ Browser, Sogou Browser, Cheetah Browser и другие | Установка через [Надстройки Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf); полная совместимость |

## Лицензия

MIT
