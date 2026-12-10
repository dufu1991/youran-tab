<p align="center">
  <img src="https://youran-tab.du-fu.com/logo.png" alt="Youran Tab" width="80" height="80" />
</p>

<h1 align="center">Youran Tab</h1>

<p align="center">
  Chrome, Edge, Firefox 및 360, QQ 브라우저, Sogou 브라우저 등을 지원하는 오픈 소스 기반의 자유롭게 사용자 지정할 수 있는 새 탭 확장 프로그램입니다.
  <br />
  로그인 없이 확장 프로그램을 사용할 수 있습니다. 저장한 사이트와 설정은 현재 브라우저에 보관됩니다.
  온라인 아이콘을 가져오거나 웹을 검색하거나 AI에 질문할 때는 해당 타사 서비스에 연결됩니다.
  <br /><br />
  <a href="https://youran-tab.du-fu.com/">공식 웹사이트</a> ·
  <a href="../CHANGELOG.md">변경 기록</a>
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

## 설치

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/aghmmgdpejlegikblfffnefbkehjdgel?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome)](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel)
[![Edge Add-ons](https://custom-icon-badges.demolab.com/badge/dynamic/json?style=for-the-badge&logo=edge-white&logoColor=white&label=Edge&query=%24.version&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fbijgffabnhpieoedkhlfbijmgollbpbf&color=0078D7)](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)
[![Firefox Add-ons](https://img.shields.io/amo/v/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5?style=for-the-badge&logo=firefoxbrowser&logoColor=white&label=Firefox)](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/)

### 수동 설치

- **Chrome과 Edge**에서는 브라우저에 맞는 `youran-tab-chrome-{version}.zip` 또는 `youran-tab-edge-{version}.zip`의 압축을 풉니다. `chrome://extensions` 또는 `edge://extensions`를 열고 개발자 모드를 켭니다. Chrome의 **압축해제된 확장 프로그램 로드** 또는 Edge의 **압축이 풀린 확장 로드**를 선택한 다음 `manifest.json`이 바로 들어 있는 폴더를 선택합니다.
- **Firefox**에서는 `about:addons`를 열고 톱니바퀴 메뉴의 **파일에서 부가 기능 설치**를 선택한 다음 `youran-tab-firefox-{version}-signed.xpi`를 엽니다. Mozilla가 서명된 XPI를 공개하면 해당 GitHub 릴리스에 추가됩니다. 최신 릴리스에 서명된 파일이 아직 없다면 이전 릴리스를 확인하세요.

[GitHub 릴리스에서 설치 파일 다운로드](https://github.com/dufu1991/youran-tab/releases) · [수동 설치 가이드](https://youran-tab.du-fu.com/#guide/manual-install)

## 테마

| 테마 | 설명 |
|------|------|
| 벤토 | 신규 사용자의 기본 테마로, 고정형 또는 반응형 카드 그리드에서 자주 여는 사이트를 크게 표시 |
| 클래식 | 열 수, 간격, 모서리 반경, 투명도, 아이콘 크기를 조절할 수 있는 전통적인 그리드 레이아웃 |
| 터미널 | 9가지 색상 구성, 4가지 커서 스타일, 사용자 지정 프롬프트를 갖춘 완전한 명령줄 환경 |
| 미니멀 | 불필요한 요소를 모두 제거하고 사이트만 표시 |
| 글래스 | 열 수를 조절할 수 있는 가로 목록 형태의 반투명 알약형 카드 |
| 버블 | 고정 또는 무작위 배치와 크기 조절을 지원하는 원형 플로팅 버블 |
| 픽셀 | 명령줄 스타일 검색창과 메뉴 기반 상호 작용을 갖춘 복고풍 픽셀 스타일 |
| 메모지 | 압정 장식, 다채로운 종이, 메이슨리 레이아웃을 사용한 메모 게시판 스타일 |

## 기능

- 한 검색창에서 웹을 검색하거나 AI 도우미에게 질문하고, 이름, 도메인 또는 폴더 이름으로 저장한 사이트를 찾을 수 있습니다. 기본 검색 엔진이나 AI 도우미를 지정하고 현재 탭에서만 바꿀 수도 있습니다.
- 브라우저의 우클릭 메뉴에서 페이지를 저장하고 폴더로 정리할 수 있습니다. 지원되는 브라우저에서는 열려 있는 탭 그룹을 폴더에 저장하고 폴더를 탭 그룹으로 다시 열 수 있습니다.
- 편집 모드에서 사이트를 끌어 순서를 바꾸거나 폴더로 옮길 수 있습니다. 사이트와 폴더를 삭제한 뒤에는 삭제를 취소할 수 있습니다.
- 편집 모드의 **중복 정리**는 같은 목록에서 이름과 URL이 일치하는 사이트를 합치고 가장 높은 클릭 수를 유지합니다. 같은 계층에 있는 이름이 같은 폴더는 내용을 합칩니다.
- 단색, 그라데이션, 이미지, 애니메이션, 무작위 배경을 선택하고 라이트 및 다크 모드를 따로 설정할 수 있습니다. 시스템 테마를 따르거나 원하는 모드를 직접 선택할 수 있습니다.
- 아이콘을 자동으로 선택하거나 Favicon.im과 favicondl을 포함한 5개의 온라인 소스 중에서 고를 수 있습니다. 사용자 지정 아이콘을 업로드하고 다크 모드 전용 아이콘을 설정할 수 있습니다.
- Firefox에서는 온라인 사이트 아이콘이 기본적으로 꺼져 있습니다. 설정이나 아이콘 선택기에서 활성화할 수 있습니다. 권한이 꺼져 있으면 기본 제공 아이콘, 캐시된 아이콘 또는 첫 글자를 사용합니다.
- 사이트와 설정을 JSON 형식으로 각각 또는 함께 가져오고 내보낼 수 있습니다. 가져올 때 같은 규칙으로 사이트와 폴더를 합치며 백업에 포함된 설정은 현재 설정의 해당 항목을 덮어씁니다.
- 처음 새 탭을 열면 짧은 안내에서 주요 조작 방법을 확인할 수 있습니다. 벤토 테마에서는 포인터를 오른쪽 아래 모서리로 옮기거나 Tab 키로 설정 버튼에 포커스를 맞추면 버튼이 표시됩니다.

## 지원 언어

10개 언어를 지원하며 브라우저 언어를 자동으로 감지합니다.

`简体中文` `繁體中文` `English` `日本語` `한국어` `Español` `Français` `Deutsch` `Русский` `Italiano`

## 기술 스택

- [Svelte 5](https://svelte.dev/) — UI 프레임워크
- [Vite 8](https://vite.dev/) — 빌드 도구
- [Tailwind CSS v4](https://tailwindcss.com/) — CSS 프레임워크
- [Bun](https://bun.sh/) — 패키지 관리자 및 런타임

## 개발

```bash
# 의존성 설치
bun install

# 개발 서버 시작
bun run dev

# 테스트 실행
bun test

# Chrome용 빌드 (dist/)
bun run build

# Edge용 빌드 (dist-edge/)
bun run build:edge

# Firefox용 빌드 (dist-firefox/)
bun run build:firefox

# 모든 플랫폼용으로 빌드하고 release/에 패키지 생성
bun run release
```

## 브라우저 호환성

| 브라우저 | 설치 방법 |
|----------|-----------|
| Chrome | [Chrome 웹 스토어](https://chromewebstore.google.com/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/aghmmgdpejlegikblfffnefbkehjdgel) |
| Edge | [Microsoft Edge 추가 기능](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf) |
| Firefox 140 이상 | [Firefox 부가 기능](https://addons.mozilla.org/firefox/addon/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/) |
| 360, QQ 브라우저, Sogou 브라우저, Cheetah 브라우저 등 | [Microsoft Edge 추가 기능](https://microsoftedge.microsoft.com/addons/detail/%E6%82%A0%E7%84%B6%E6%A0%87%E7%AD%BE%E9%A1%B5/bijgffabnhpieoedkhlfbijmgollbpbf)에서 설치할 수 있으며 완벽하게 호환됨 |

## 라이선스

MIT
