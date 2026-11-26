# html-deck-kit

아무 HTML 교안이나 문서에 **한 쪽씩 넘겨 보기, 복사 버튼, 전체화면**을 붙이는 한 파일 스크립트(`deck-kit.js`)와 CLI입니다. 의존성 없고, 인터넷 없이 동작하며, 교안 내용과 분리되어 있습니다. `<section>` 하나가 한 쪽입니다.

**데모**: https://stanlee7.github.io/html-deck-kit/ (5쪽, 내용은 지어낸 것)

| 데스크톱 1280px | 휴대폰 375px |
|---|---|
| ![데스크톱](docs/img/desktop-1280.png) | ![휴대폰](docs/img/mobile-375.png) |

## 쓰는 법

방법 1: HTML 끝에 한 줄.

```html
<script src="deck-kit.js"></script>
```

방법 2: CLI로 스크립트를 HTML 안에 넣은 한 파일을 만듭니다(메일이나 USB로 보내기 좋음).

```bash
node cli.mjs 내교안.html -o 내교안.deck.html
```

여러 번 돌려도 스크립트는 한 번만 들어갑니다.

## 기능

| 기능 | 방법 |
|---|---|
| 한 쪽씩 넘겨 보기 | 좌우 화살표, PageUp, PageDown, Home, End |
| 휴대폰 | 좌우로 밀기(60px 이상, 가로 움직임이 클 때만) |
| 쪽 고르기 | 아래 막대의 목록(각 쪽의 첫 제목) |
| 이어 보기 | 막대의 「이어 보기」로 세로로 이어진 보통 페이지로 전환 |
| 전체화면 | F 키 또는 막대 버튼. 2.5초 뒤 막대와 커서가 숨음 |
| 쪽 기억 | 주소 끝 `#3`. 새로고침하거나 주소를 보내도 그 쪽 |
| 복사 버튼 | `.req` 또는 `data-copy` 요소에 자동. `<br>`와 줄 나눔을 지켜 글자만 복사 |
| 인쇄 | 막대와 복사 버튼은 인쇄에서 빠짐 |

## 옵션

script 태그의 `data-` 속성으로 정합니다.

| 속성 | 뜻 | 기본 |
|---|---|---|
| `data-pages` | 한 쪽으로 볼 요소 선택자 | `section` |
| `data-copy` | 복사 버튼을 붙일 요소 선택자 | `.req, [data-copy]` |
| `data-lang` | `en`이면 막대 글자가 영어 | `ko` |
| `data-start` | `list`면 이어 보기로 시작 | 한 쪽씩 |

CLI도 같은 이름을 씁니다: `--pages`, `--copy`, `--lang`, `--start`.

## 시험 결과

`npm test`(CLI 4개)와 `npm run test:browser`(크롬, 13개)를 통과했습니다. 브라우저 시험은 [playwright-core](https://www.npmjs.com/package/playwright-core)가 있을 때 `PLAYWRIGHT_CORE=경로 CHROME_PATH=크롬 실행파일`로 돌립니다.

| 확인 | 결과 |
|---|---|
| 오른쪽 화살표 2번 → 3쪽, 왼쪽 → 2쪽, End → 마지막 | 통과 |
| 한 번에 한 쪽만 보임 | 통과 |
| 주소 `#4`로 열면 4쪽, 같은 문서에서 `#4`로 바꿔도 따라감 | 통과 |
| 휴대폰 스와이프: 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전, 20px는 무시 | 통과 |
| 복사 버튼이 줄바꿈과 빈 줄을 그대로 복사, 버튼 글자는 안 섞임 | 통과 |
| 폭 375px에서 막대가 화면 안(가로 스크롤 없음), 쪽이 막대 위에 들어옴 | 통과 |

## 알아둘 것

- 쪽 크기는 각 `<section>`이 처음 그려진 크기를 재서 화면에 맞춥니다. 쪽마다 크기가 고정된 슬라이드형 HTML에 잘 맞고, 길이가 제각각인 긴 문서는 「이어 보기」가 낫습니다.
- 복사는 보안 연결(https, localhost)에서는 클립보드 API를, `file://`에서는 `execCommand`로 대신합니다.
- 전체화면은 iPhone의 Safari에서 지원되지 않을 수 있습니다(미확인).

## English (short)

One-file script plus a Node CLI that turns any HTML with `<section>` blocks into a slide-by-slide viewer: arrow keys and swipe, page picker, fullscreen, `#page` in the URL, and copy buttons that keep line breaks. No dependencies. Demo: https://stanlee7.github.io/html-deck-kit/ . Demo content is fictional. MIT license.

## 라이선스

MIT
