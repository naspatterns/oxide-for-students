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
- 이 뼈대 위에 갈래에 따른 단위를 더하는 약속은 5절에 있습니다.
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
2. 묶는 요소(`TEI`, `teiHeader`, `body`, `div` 등)의 자식은 한 줄에 하나씩, 두 칸씩 들여 적습니다. 다만 임시 묶음(`div type="나머지"`)의 안은 더 들여 쓰지 않습니다.
3. 글자가 섞이는 요소(`p`, `head`, `seg` 등)의 안은 한 글자도 바꾸지 않습니다. 줄을 나누거나 들여 쓰지 않습니다.
4. 속성의 차례: `xmlns`, `xml:id`, `n`, `type`, `subtype`, `ana`, `who`, `ref`, `corresp`, `target`, `cert`, 나머지는 가나다(코드) 차례. 값은 큰따옴표로 감쌉니다.
5. 본문의 `&`, `<`, `>`는 `&amp;`, `&lt;`, `&gt;`로 적습니다. 속성 값에서는 `"`, 줄바꿈, 탭도 바꾸어 적습니다.
6. 내용이 없는 요소는 `<pb/>`처럼 적습니다.
7. 주석(`<!-- -->`)과 처리 명령은 제자리에 둡니다.

## 5. 구조

구조는 이미 있는 `p` 위에 더합니다. 단위를 하나 만들 때마다 문서는 유효합니다.

| 갈래       | 단위         | 모양                                                 |
| ---------- | ------------ | ---------------------------------------------------- |
| 대화       | 발언         | `sp` 안에 `speaker` 하나와 `p` 여럿                  |
| 논문       | 절           | `div` 안에 `head`와 `p`. 절 안에 절을 둘 수 있습니다 |
| 논문       | 각주         | 본문의 번호 뒤에 `note type="각주"`                  |
| 주석       | 주석 한 단위 | `div` 안에 `quote`(본문)와 `p`(풀이)                 |
| 어록·잠언  | 조목         | `div type="조목"`                                    |
| 그 밖의 글 | 묶음         | `div` 안에 `p`, 제목이 있으면 `head`                 |

갈래가 섞인 글은 단위 안에 단위를 둡니다. 예를 들어 조목 안에 발언이 들어갑니다. 갈래의 이름은 문서에 적지 않습니다.

### 발언과 화자

```xml
<sp xml:id="sp1" n="1" who="#스승">
  <speaker>스승: </speaker>
  <p xml:id="p1" n="1">너는 무엇을 안다고 말할 수 있느냐?</p>
</sp>
```

- 화자의 이름과 쌍점은 `speaker` 안에 글자 그대로 남습니다.
- 이름만 따로 한 줄이면 그 줄이 `speaker`가 되고, 줄의 `xml:id`와 `n`도 지닙니다.
- `who`는 헤더의 사람을 가리킵니다. 사람은 처음 나올 때 한 번 적습니다.

```xml
<profileDesc>
  <particDesc>
    <listPerson>
      <person xml:id="스승"><persName>스승</persName></person>
    </listPerson>
  </particDesc>
</profileDesc>
```

### 각주

```xml
기억이다.1)<note xml:id="p4" n="4" type="각주">1) 이 구분에 대해서는 제1절을 참조.</note> 그러므로
```

- 본문의 번호 `1)`은 지우지 않습니다. 각주는 줄이었을 때의 `xml:id`와 `n`을 지닙니다.
- 본문의 글자를 셀 때 각주 안의 글은 세지 않습니다. 각주는 자기 글자를 따로 셉니다.

### 번호

| 대상                      | `xml:id`            | `n`                                                   |
| ------------------------- | ------------------- | ----------------------------------------------------- |
| 발언                      | `sp` + 첫 줄의 번호 | 첫 줄의 번호                                          |
| 조목                      | `div` + 차례        | 첫 줄의 번호                                          |
| 절, 주석 한 단위, 묶음    | `div` + 차례        | 제목에 적힌 번호. 없으면 앞 단위의 번호에 1을 더한 것 |
| 줄에서 바뀐 것(`head` 등) | 줄의 것 그대로      | 줄의 것 그대로                                        |

- 한번 붙은 `xml:id`는 바뀌지 않습니다. `div`의 차례는 만든 차례이므로 글에 놓인 차례와 다를 수 있습니다.
- 앞에 단위를 끼워 넣어 `n`이 겹치면 뒤에 있는 단위의 `n`만 밀립니다.
- 문단을 나누면 앞 조각이 번호를 지키고, 뒤 조각은 `3-1`, `3-2`(`p3-1`, `p3-2`)가 됩니다.
- 합치면 앞의 것이 남습니다. 없어진 `xml:id`를 가리키던 곳은 남은 것을 가리키게 고칩니다.
- 단위를 모두 풀면 구조를 더하기 전의 파일과 같아집니다.

### 임시 묶음

TEI에서는 `div` 뒤에 `p`가 홀로 올 수 없습니다. 아직 나누지 않은 문단이 묶음 뒤에 남으면 임시 묶음에 담습니다.

```xml
<div xml:id="div1" n="1" type="조목">
  <p xml:id="p1" n="1">적는 것은 고르는 것이다.</p>
</div>
<div type="나머지">
<p xml:id="p2" n="2">잊은 것을 아쉬워하는 이는 많으나…</p>
</div>
```

- 번호표와 번호가 없고, 화면에는 "아직 나누지 않은 대목"으로 보입니다.
- 안을 들여 쓰지 않으므로 아직 손대지 않은 줄은 변경 내용에 나타나지 않습니다.
- 남은 문단을 모두 묶으면 사라집니다.

## 6. 스키마 표의 범주

표의 행이 어떤 속성이 되는지는 [스키마 표](스키마표.md)에 있습니다.

### 구절

```xml
<seg xml:id="m1" type="받는방식" subtype="되물음" corresp="#sp2" cert="low">어제 본 것을</seg><note type="메모" target="#m1">망설임</note>
```

- `subtype`은 `type`이 있을 때만 적습니다(TEI의 규칙).
- `cert`는 `high`, `medium`, `low`입니다. 화면에서는 높음, 보통, 낮음입니다. 적지 않아도 됩니다.
- `corresp`는 가리킨 단위의 `xml:id`입니다. 번호표가 없는 단위를 가리키면 그때 붙이고, 이미 있으면 바꾸지 않습니다.

### 단위 전체

```xml
<sp xml:id="sp2" n="2" ana="#답변" who="#제자" corresp="#sp1">
```

`type`을 쓸 수 없는 `sp`, `p`, `said`와, `type`에 구조의 이름이 있는 `div`는 `ana`로 헤더의 범주를 가리킵니다.

```xml
<encodingDesc>
  <classDecl>
    <taxonomy xml:id="스키마표">
      <category xml:id="질문">
        <catDesc>질문</catDesc>
        <category xml:id="질문.되물음">
          <catDesc>되물음</catDesc>
        </category>
      </category>
    </taxonomy>
  </classDecl>
</encodingDesc>
```

- 문서에서 쓰는 이름만 적습니다. 아무도 쓰지 않게 되면 빠집니다. 표 전체는 `스키마표.csv`에 있습니다.
- 세부 분류가 있으면 `ana="#질문 #질문.되물음"`처럼 둘을 함께 적습니다.
- 이름이 화자의 `xml:id`와 겹치면 `스승-2`처럼 뒤에 번호를 붙입니다. 이름은 `catDesc`에서 읽습니다.
- 한 단위에 여러 범주를 붙이면 빈칸으로 잇습니다. `cert`는 그 단위에 붙은 범주 모두에 걸립니다.
- 단위의 종류를 바꾸면(발언 → 조목) 범주도 따라갑니다. 단위를 풀면 그 단위의 범주는 없어지고, 그 단위를 가리키던 곳은 첫 줄을 가리킵니다.

## 7. 구획과 전거 표

본문 밖의 기록은 `teiHeader`와 `text` 사이의 `standOff`에 둡니다. 쓰는 것이 없으면 `standOff`도 없습니다.

```xml
<standOff>
  <spanGrp type="구획">
    <span from="#p1" to="#p8">1구획</span>
  </spanGrp>
  <listPerson type="인물">
    <person xml:id="맹자"><persName type="대표">맹자</persName><persName type="다른이름">두 선생</persName><idno>자유로운 글</idno><note>설명</note></person>
  </listPerson>
  <listBibl type="저작">
    <bibl xml:id="순자_책">
      <title type="대표">순자</title>
    </bibl>
  </listBibl>
</standOff>
```

### 구획

- `from`과 `to`는 구획의 첫 줄과 끝 줄의 번호표입니다. 줄이 발언이나 조목 안에 있으면 그 단위 전체가 구획에 듭니다.
- 이름은 겹치지 않고 범위도 겹치지 않습니다. 글에 놓인 차례로 적습니다.

### 전거 항목

| 종류             | 묶음(`type`에 종류) | 항목     | 이름        |
| ---------------- | ------------------- | -------- | ----------- |
| 인물             | `listPerson`        | `person` | `persName`  |
| 저작             | `listBibl`          | `bibl`   | `title`     |
| 장소             | `listPlace`         | `place`  | `placeName` |
| 집단             | `listOrg`           | `org`    | `orgName`   |
| 학생이 지은 이름 | `list`              | `item`   | `name`      |

- 이름 하나는 `type="대표"`, 나머지는 `type="다른이름"`입니다. `idno`는 바깥의 식별자, `note`는 설명입니다. 비운 칸은 요소를 만들지 않습니다.
- 식별자(`xml:id`)는 글자나 `_`로 시작하고 글자, 숫자, `_`, `-`, `.`만 씁니다. 문서 안의 다른 번호표와 겹치지 않습니다.
- 화자로 이미 적힌 사람이 전거 항목이 되면 헤더의 `person`이 여기로 옮겨 옵니다. 번호표는 그대로입니다.

### 연결

```xml
<persName ref="#맹자 #순자">두 선생</persName>
```

- `ref`에는 식별자를 여럿 적을 수 있습니다. 차례는 전거 표의 차례입니다.
- `ref`를 쓸 수 있는 요소: `persName`, `placeName`, `orgName`, `title`, `term`, `rs`, `date`

## 8. 제안에서 비롯된 표시

```xml
<titleStmt>
  <title>…</title>
  <respStmt xml:id="AI제안">
    <resp>표시를 제안함(확정은 저자)</resp>
    <name>서비스와 모델의 이름</name>
  </respStmt>
</titleStmt>
…
<persName cert="high" resp="#AI제안">맹자</persName>
```

- `resp`가 `AI제안`으로 시작하는 번호표를 가리키면 AI의 제안에서 비롯된 표시입니다. 서비스가 여럿이면 `AI제안-2`처럼 늘어납니다.
- 짝의 의견을 받아들인 표시는 `동료제안`을 가리킵니다. 두 곳에서 비롯되었으면 둘 다 적습니다.
- 아무 표시도 가리키지 않게 된 `respStmt`는 빠집니다.
- 받아들이지 않은 제안은 문서에 남지 않습니다. [판정 기록](판정기록.md)에 있습니다.
