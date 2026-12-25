/** 이 브라우저에만 남는 것: 저장하지 않은 작업과 몇 가지 설정. 어디로도 보내지 않는다. */
export interface Draft {
  /** 문서마다 다르다. 다른 문서를 열어도 앞의 작업을 덮지 않는다. */
  readonly id: string;
  readonly name: string;
  readonly xml: string;
  readonly time: string;
}
export interface Settings {
  /** 천천히 보기를 끝까지 넘겨 보았다. */
  readonly slowViewDone: boolean;
  readonly editCode: boolean;
  readonly tagLabels: boolean;
  /** 구조 메뉴와 개요 보기. 학생이 켠다. */
  readonly structure: boolean;
  /** 스키마 표를 태깅 메뉴로 쓴다. 학생이 켠다. */
  readonly schema: boolean;
  /** 동료 검토. 학생이 켠다. */
  readonly review: boolean;
  /** 구획과 진척, 찾기, 집계. 학생이 켠다. */
  readonly work: boolean;
  /** AI의 제안. 학생이 켠다. */
  readonly proposals: boolean;
  /** 전거 표와 데이터 꺼내기. 학생이 켠다. */
  readonly authority: boolean;
}

const DRAFTS = 'oxide-for-students:drafts';
const SETTINGS = 'oxide-for-students:settings';
const DEFAULTS: Settings = {
  slowViewDone: false,
  editCode: false,
  tagLabels: true,
  structure: false,
  schema: false,
  review: false,
  work: false,
  proposals: false,
  authority: false,
};

function read(key: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
/** 저장소가 꽉 찼거나 막혀 있으면 false. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 가장 새것부터 몇 벌만 둔다. */
const KEEP = 5;

export function loadDrafts(): Draft[] {
  const list = read(DRAFTS)?.list;
  if (!Array.isArray(list)) return [];
  return list.flatMap((d: Partial<Record<keyof Draft, unknown>> | null) =>
    d &&
    typeof d.id === 'string' &&
    typeof d.name === 'string' &&
    typeof d.xml === 'string' &&
    typeof d.time === 'string'
      ? [{ id: d.id, name: d.name, xml: d.xml, time: d.time }]
      : [],
  );
}
export const saveDraft = (draft: Draft): boolean =>
  write(DRAFTS, {
    list: [draft, ...loadDrafts().filter((d) => d.id !== draft.id)].slice(0, KEEP),
  });
export const removeDraft = (id: string): boolean =>
  write(DRAFTS, { list: loadDrafts().filter((d) => d.id !== id) });

export function loadSettings(): Settings {
  const s = read(SETTINGS) ?? {};
  const flag = (key: keyof Settings) =>
    typeof s[key] === 'boolean' ? (s[key] as boolean) : DEFAULTS[key];
  return {
    slowViewDone: flag('slowViewDone'),
    editCode: flag('editCode'),
    tagLabels: flag('tagLabels'),
    structure: flag('structure'),
    schema: flag('schema'),
    review: flag('review'),
    work: flag('work'),
    proposals: flag('proposals'),
    authority: flag('authority'),
  };
}
export const saveSettings = (settings: Settings): boolean => write(SETTINGS, settings);

/** 스키마 표와 규칙서. 표는 파일과 같은 글(CSV)로 남긴다. */
export interface StoredSchema {
  readonly csv: string;
  readonly name: string;
  /** 파일로 저장한 뒤로 고치지 않았다. */
  readonly saved: boolean;
  /** 표에 없지만 그대로 두기로 한 이름들. */
  readonly kept: readonly string[];
  readonly rulebook?: { readonly name: string; readonly text: string };
}
const SCHEMA = 'oxide-for-students:schema';
const text = (v: unknown): string => (typeof v === 'string' ? v : '');

export function loadSchema(): StoredSchema | null {
  const s = read(SCHEMA);
  if (!s) return null;
  const book = s.rulebook as Partial<Record<string, unknown>> | undefined;
  return {
    csv: text(s.csv),
    name: text(s.name),
    saved: s.saved === true,
    kept: Array.isArray(s.kept) ? s.kept.filter((k) => typeof k === 'string') : [],
    ...(book && text(book.text)
      ? { rulebook: { name: text(book.name), text: text(book.text) } }
      : {}),
  };
}
export const saveSchema = (schema: StoredSchema): boolean => write(SCHEMA, schema);

/** 보낸 검토 꾸러미. 짝의 결과가 돌아오면 여기서 짝을 찾는다. */
export interface Sent {
  readonly id: string;
  /** 보낸 꾸러미의 글 그대로. */
  readonly request: string;
  /** 보낼 때의 내 표시(웹 주석). */
  readonly mine: readonly unknown[];
}
const SENT = 'oxide-for-students:sent';
const KEEP_SENT = 10;

export function loadSent(): Sent[] {
  const list = read(SENT)?.list;
  if (!Array.isArray(list)) return [];
  return list.flatMap((s: Partial<Record<keyof Sent, unknown>> | null) =>
    s && typeof s.id === 'string' && typeof s.request === 'string' && Array.isArray(s.mine)
      ? [{ id: s.id, request: s.request, mine: s.mine as unknown[] }]
      : [],
  );
}
export const addSent = (sent: Sent): boolean =>
  write(SENT, { list: [sent, ...loadSent()].slice(0, KEEP_SENT) });

/** 짝의 부탁으로 하고 있는 검토. 창이 닫혀도 이어서 할 수 있다. */
export interface Reviewing {
  readonly id: string;
  readonly request: string;
  readonly xml: string;
}
const REVIEWING = 'oxide-for-students:reviewing';
export function loadReviewing(): Reviewing | null {
  const r = read(REVIEWING);
  return r && text(r.id) ? { id: text(r.id), request: text(r.request), xml: text(r.xml) } : null;
}
export const saveReviewing = (r: Reviewing): boolean => write(REVIEWING, r);

const NICKNAME = 'oxide-for-students:nickname';
export const loadNickname = (): string => text(read(NICKNAME)?.name);
export const saveNickname = (name: string): boolean => write(NICKNAME, { name });

/** 비교 화면에서 적은 활동지의 답. 화면을 떠났다가 돌아와도 남는다. */
export interface Answers {
  readonly vague: string;
  readonly added: string;
}
const ANSWERS = 'oxide-for-students:answers';
export function loadAnswers(id: string): Answers {
  const a = read(ANSWERS);
  return a?.id === id ? { vague: text(a.vague), added: text(a.added) } : { vague: '', added: '' };
}
export const saveAnswers = (id: string, answers: Answers): boolean =>
  write(ANSWERS, { id, ...answers });

/** 짝의 의견과 AI의 제안, 그리고 내가 정한 것. 문서마다(본문의 지문으로) 모아 둔다. */
const PROPOSALS = 'oxide-for-students:proposals';
const KEEP_ROUNDS = 120;
interface StoredRound {
  readonly document: string;
}
const allRounds = (): StoredRound[] => {
  const list = read(PROPOSALS)?.list;
  return Array.isArray(list)
    ? list.filter(
        (r: Partial<Record<string, unknown>> | null) =>
          r && typeof r.document === 'string' && Array.isArray(r.proposals),
      )
    : [];
};
export const loadRounds = <T extends StoredRound>(document: string): T[] =>
  allRounds().filter((r) => r.document === document) as T[];
export const saveRounds = (document: string, rounds: readonly StoredRound[]): boolean =>
  write(PROPOSALS, {
    list: [...allRounds().filter((r) => r.document !== document), ...rounds].slice(-KEEP_ROUNDS),
  });

/** 요청문을 만들고 답을 가져올 때 거듭 적지 않도록 남기는 것. */
export interface AskMemory {
  readonly service: string;
  readonly way: string;
  readonly section: string;
  /** 범주의 이름 → 구간의 단위(낱말, 구, 문장). */
  readonly units: Readonly<Record<string, string>>;
}
const ASK = 'oxide-for-students:ask';
export function loadAsk(): AskMemory {
  const a = read(ASK);
  const units = typeof a?.units === 'object' && a.units !== null ? a.units : {};
  return {
    service: text(a?.service),
    way: text(a?.way),
    section: text(a?.section),
    units: Object.fromEntries(Object.entries(units).filter(([, v]) => typeof v === 'string')),
  };
}
export const saveAsk = (a: AskMemory): boolean => write(ASK, a);
