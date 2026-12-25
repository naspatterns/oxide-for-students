# TEI 문서의 모양

oXide for Students가 만드는 TEI 문서의 약속입니다. 같은 내용은 언제나 같은 글자로 저장됩니다. 그래서 깃허브 데스크톱의 변경 내용에는 학생이 한 일만 보입니다. 모든 문서는 TEI All에 대해 유효합니다.

## 1. 뼈대

```xml
<?xml version="1.0" encoding="UTF-8"?>
<?xml-model href="https://www.tei-c.org/release/xml/tei/custom/schema/relaxng/tei_all.rng" type="application/xml" schematypens="http://relaxng.org/ns/structure/1.0"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader>…</teiHeader>
  <text>
    <body>
      <div>
        <head>기억과 기록</head>
        <p xml:id="p1" n="1">…</p>
      </div>
    </body>
  </text>
</TEI>
```

- 기준 텍스트의 한 줄이 `p` 하나입니다. 문단은 모두 `div` 안에 둡니다.
- `n`은 단위의 번호, `xml:id`는 `p` + 차례입니다. 번호가 있는 글에서 번호 없는 줄은 앞 번호에 딸린 `3-1`이 됩니다.
- 제목 줄은 `head`가 됩니다. 기준 텍스트에 제목 줄이 없으면 `head`도 없습니다.

## 2. 태그와 메모

```xml
<seg xml:id="m1" type="물음">기록은 기억을 지키는 것인가</seg><note type="메모" target="#m1">핵심 물음</note>
```

- 처음 메뉴의 요소: `persName`, `placeName`, `title`, `term`, `quote`, `seg`, `note`
- `type` 값은 한국어로 적되 빈칸이 없어야 합니다. 적힌 빈칸은 붙여 적습니다.
- 메모는 붙인 태그 바로 뒤의 `note`입니다. `target`이 그 태그의 `xml:id`를 가리킵니다. 이 번호표(`m1`, `m2` …)는 메모가 있을 때만 붙고, 메모를 지우면 함께 없어집니다.
- 본문의 글자를 셀 때 `note` 안의 글은 세지 않습니다.
- 같은 구간에 두 이름을 붙이면 하나가 다른 하나를 감쌉니다.

## 3. 헤더

| 헤더 보기의 칸                   | 들어가는 곳                                          |
| -------------------------------- | ---------------------------------------------------- |
| 제목, 저자                       | `titleStmt`와 `sourceDesc/bibl`의 `title`, `author`  |
| 번역자                           | 두 곳의 `editor role="번역자"`                       |
| 판, 출판사, 출판 연도, 대상 범위 | `bibl`의 `edition`, `publisher`, `date`, `biblScope` |
| 확보 방법                        | `bibl`의 `note type="확보방법"`                      |
| 번호를 부여한 단위               | `note type="번호단위"`                               |
| 각주의 처리                      | `note type="각주처리"`                               |
| 원본과 대조한 위치               | `note type="대조한위치"`                             |
| 권리의 상태                      | `note type="권리상태"`                               |
| 확정 이후에 발견한 사항          | `note type="확정이후"`                               |

- 빈 칸은 요소를 만들지 않습니다. 제목이 없으면 `제목 없음`으로 적습니다.
- `publicationStmt`에는 `출판하지 않은 개인 연구 자료`라고 적습니다.
- 이 표에 없는 헤더 내용은 건드리지 않습니다.

## 4. 글자로 적는 규칙

1. UTF-8, BOM 없음. 줄바꿈은 LF이고 파일은 줄바꿈으로 끝납니다. 첫 줄은 XML 선언입니다.
2. 묶는 요소(`TEI`, `teiHeader`, `body`, `div` 등)의 자식은 한 줄에 하나씩, 두 칸씩 들여 적습니다.
3. 글자가 섞이는 요소(`p`, `head`, `seg` 등)의 안은 한 글자도 바꾸지 않습니다. 줄을 나누거나 들여 쓰지 않습니다.
4. 속성의 차례: `xmlns`, `xml:id`, `n`, `type`, `subtype`, `ana`, `who`, `ref`, `corresp`, `target`, `cert`, 나머지는 가나다(코드) 차례. 값은 큰따옴표로 감쌉니다.
5. 본문의 `&`, `<`, `>`는 `&amp;`, `&lt;`, `&gt;`로 적습니다. 속성 값에서는 `"`, 줄바꿈, 탭도 바꾸어 적습니다.
6. 내용이 없는 요소는 `<pb/>`처럼 적습니다.
7. 주석(`<!-- -->`)과 처리 명령은 제자리에 둡니다.

## 5. 뒤의 단계에서 정해 둔 것

- 발언(`sp`)은 `type`을 받지 않습니다. 범주는 `ana="#범주이름"`으로 적고 헤더의 `taxonomy`에 범주를 둡니다. 화자는 `who="#화자이름"`입니다.
- 확신의 정도는 `cert="high"`, `"medium"`, `"low"`입니다.
- 다른 단위를 가리킬 때는 `corresp="#p11"`입니다.
