/** 형광펜 주석 한 건. 형식 명세: docs/형식/귀접기_주석교환형식.md */
export interface Annotation {
  readonly id: string;
  /** 코드 포인트 순번, 0부터, 끝은 포함하지 않는다(CSV의 1부터·끝 포함을 읽을 때 바꾼다). */
  readonly start: number;
  readonly end: number;
  /** 칠한 본문. */
  readonly quote: string;
  readonly prefix?: string;
  readonly suffix?: string;
  /** 색의 이름. 색 없이 메모만 있으면 빈 글. */
  readonly color: string;
  readonly memo: string;
  readonly author: string;
  readonly time: string;
}
export type AnnotationFile =
  | { readonly ok: true; readonly annotations: readonly Annotation[]; readonly skipped: number }
  | { readonly ok: false; readonly message: string };

const COLORS: Readonly<Record<string, string>> = {
  yellow: '노랑',
  노란색: '노랑',
  pink: '분홍',
  분홍색: '분홍',
  green: '초록',
  초록색: '초록',
  blue: '파랑',
  파란색: '파랑',
  orange: '주황',
  주황색: '주황',
  purple: '보라',
  violet: '보라',
  보라색: '보라',
  red: '빨강',
  빨간색: '빨강',
};
export const colorName = (value: string): string => {
  const v = value.normalize('NFC').trim();
  return COLORS[v.toLowerCase()] ?? v;
};
