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
}

const DRAFTS = 'oxide-for-students:drafts';
const SETTINGS = 'oxide-for-students:settings';
const DEFAULTS: Settings = {
  slowViewDone: false,
  editCode: false,
  tagLabels: true,
  structure: false,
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
  };
}
export const saveSettings = (settings: Settings): boolean => write(SETTINGS, settings);
