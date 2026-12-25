const KNOWN: Readonly<Record<string, string>> = {
  노랑: '#fff1a6',
  분홍: '#ffd3df',
  초록: '#cdeec0',
  파랑: '#cfe4ff',
  주황: '#ffdcb5',
  보라: '#e5d6ff',
  빨강: '#ffcdc7',
};
/** 형광펜 색. 이름을 모르면 회색 띠로 보이고 이름은 늘 함께 적는다. */
export const highlightColor = (name: string): string =>
  KNOWN[name] ?? (/^#[0-9a-f]{3,8}$/i.test(name) ? name : '#e3e6e1');
