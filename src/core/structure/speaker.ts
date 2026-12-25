/** 줄 앞의 화자 이름 알아보기. "스승: …", "[스승] …", "스승 — …", 이름만 있는 줄. */
export interface FoundSpeaker {
  readonly name: string;
  /** 이름과 쌍점, 그 뒤의 빈칸까지의 길이. */
  readonly end: number;
}

const PATTERNS = [
  /^\s*([^:：]{1,20}?)\s*[:：]\s*/u,
  /^\s*[[［【]([^\]］】]{1,20})[\]］】]\s*/u,
  /^\s*(\S{1,12})\s+[—–]\s+/u,
];
const isName = (s: string) =>
  /\p{L}/u.test(s) && !/[.?!,，。“”"‘’]/u.test(s) && s.split(/\s+/).length <= 3;

/** alone: 뒤에 이어지는 줄이 있어, 이름만 적힌 줄도 화자의 이름으로 볼 수 있다. */
export function findSpeaker(text: string, alone = false): FoundSpeaker | undefined {
  for (const re of PATTERNS) {
    const m = re.exec(text);
    const name = m?.[1]?.trim() ?? '';
    if (m && isName(name) && (m[0].length < text.length || alone)) {
      return { name, end: m[0].length };
    }
  }
  const whole = text.trim();
  return alone && /^\S{1,12}$/u.test(whole) && isName(whole)
    ? { name: whole, end: text.length }
    : undefined;
}

/** speaker에 적힌 글에서 이름만. */
export const speakerName = (text: string): string =>
  findSpeaker(text, true)?.name ?? text.replace(/[\s:：]+$/u, '').trim();
