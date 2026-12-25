export interface Decoded {
  readonly text: string;
  readonly encoding: 'utf-8' | 'utf-16' | 'euc-kr';
}

/**
 * 파일의 바이트를 글로 바꾼다. UTF-8이 원칙이고, 아니면 윈도우의 옛 한글 인코딩(CP949)으로 읽는다.
 * 줄바꿈은 모두 LF 하나로, 맨 앞의 BOM은 없앤다. 글자의 순번은 이렇게 다듬은 글에서 센다.
 */
export function decodeText(bytes: Uint8Array): Decoded {
  const [a, b] = bytes;
  if ((a === 0xff && b === 0xfe) || (a === 0xfe && b === 0xff)) {
    const label = a === 0xff ? 'utf-16le' : 'utf-16be';
    return { text: tidyText(new TextDecoder(label).decode(bytes)), encoding: 'utf-16' };
  }
  try {
    const value = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { text: tidyText(value), encoding: 'utf-8' };
  } catch {
    return { text: tidyText(new TextDecoder('euc-kr').decode(bytes)), encoding: 'euc-kr' };
  }
}

export const tidyText = (value: string): string =>
  value.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
