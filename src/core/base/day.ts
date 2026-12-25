/** 이 컴퓨터의 시간대로 본 날짜(YYYY-MM-DD). 세계 표준시로 자르면 아침에 한 일이 전날로 적힌다. */
export const dayOf = (at: string | Date): string => {
  const d = new Date(at);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
};
