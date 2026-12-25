export const short = (s: string): string => (s.length > 24 ? `${s.slice(0, 24)}…` : s);
