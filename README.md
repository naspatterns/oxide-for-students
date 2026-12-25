# oXide for Students

구간을 고르고 이름을 누르면 유효한 TEI 문서가 되는 편집기입니다. 꺾쇠를 써 본 적이 없는 학생이 한 학기 동안 자기 텍스트를 인코딩하는 데 씁니다.

- 기준 텍스트와 출처 기록, 형광펜 주석을 불러와 TEI 문서를 만듭니다.
- 화면에서 태그를 붙이고, 고치고, 뗍니다. 코드는 들여다볼 수 있습니다.
- 대화, 논문, 주석, 어록에 맞는 단위로 글을 묶고, 문서의 구조를 폴더 목록처럼 봅니다.
- 문서를 늘 검사합니다. 오류는 원래 메시지와 함께 한국어로 풀어 주고, 고치는 길을 보여 줍니다.
- 서버와 계정이 없습니다. 파일은 컴퓨터를 떠나지 않습니다. 한 번 연 뒤에는 인터넷 없이도 됩니다.

지금은 6주차 수업에 쓰는 기능까지 있습니다. 앞으로의 계획은 [설계 문서](docs/설계.md)에 있습니다.

![대응표를 채우는 화면](docs/screens/화면_5-2_대응표.png)

![개요 보기](docs/screens/화면_6-2_개요보기.png)

## 내 컴퓨터에서 열기

[Node.js](https://nodejs.org) 22.12 이상이 필요합니다.

```bash
npm ci
```

```bash
npm run build
```

```bash
npm run preview
```

화면에 나온 주소를 크롬이나 엣지에서 엽니다. 처음 화면의 "연습하기"에 연습 자료가 들어 있습니다. 견본 가, 나, 다, 라는 구조를 나누는 연습입니다. 자기 파일에서는 "더 보기"에서 "구조 메뉴와 개요 보기"를 켭니다.

## 파일 형식

- [귀접기 주석 교환 형식](docs/형식/귀접기_주석교환형식.md): 형광펜 주석 CSV와 JSON
- [TEI 문서의 모양](docs/형식/TEI_저장모양.md): 만들어지는 문서의 약속
- `samples/`: 시험해 볼 수 있는 견본 파일

## 고치는 사람에게

| 명령                                   | 하는 일                              |
| -------------------------------------- | ------------------------------------ |
| `npm run dev`                          | 고치면서 보기                        |
| `npm run lint`, `npm run format:check` | 코드의 모양 검사                     |
| `npm test`                             | 단위 테스트. `xmllint`가 필요합니다. |
| `npm run build`                        | 타입 검사와 빌드                     |
| `npm run test:e2e`                     | 브라우저 테스트. 먼저 빌드합니다.    |

브라우저 테스트는 Playwright의 크로미움을 씁니다(`npx playwright install chromium`). 설치된 크롬을 쓰려면 `PW_CHANNEL=chrome npm run test:e2e`로 돌립니다.

## 라이선스

GPL-3.0입니다. 검증기와 코드 보기는 [oXide TEI Editor](https://github.com/naspatterns/oXide_TEI_Editor)의 것입니다([자세히](vendor/oxide/README.md)). TEI 스키마의 저작권은 TEI Consortium에 있습니다.
