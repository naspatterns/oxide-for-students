/** 가져오기 한 번에 모이는 것들. 화면은 여기서 계산한 것만 보여 준다. */
import { anchorAll, type Anchored } from '../core/annotations/anchor.ts';
import type { Answer } from '../core/annotations/conflicts.ts';
import type { Annotation } from '../core/annotations/types.ts';
import { readAnnotations } from '../core/annotations/read.ts';
import { baseFromUnits, parseBaseText, type BaseText } from '../core/base/baseText.ts';
import type { Decoded } from '../core/base/decode.ts';
import { parseSourceRecord, type SourceRecord } from '../core/base/sourceRecord.ts';
import { startMapping, type Mapping } from '../core/mapping/mapping.ts';
import { EMPTY_HEADER } from '../core/tei/header.ts';
import { createSkeleton } from '../core/tei/skeleton.ts';
import { unitsOf } from '../core/tei/units.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

export interface Loaded {
  readonly name: string;
  readonly text: string;
  readonly encoding?: Decoded['encoding'];
}
export interface ImportState {
  /** 열린 문서에 주석을 더 가져올 때의 그 문서. */
  readonly into: XmlDocument | undefined;
  readonly base: Loaded | undefined;
  readonly source: Loaded | undefined;
  readonly annotationFile: Loaded | undefined;
  readonly numbered: boolean | undefined;
  readonly firstLineIsTitle: boolean | undefined;
  readonly step: 'files' | 'mapping' | 'questions';
  readonly mapping: Mapping;
  readonly answers: readonly Answer[];
}

export const emptyImport = (into?: XmlDocument): ImportState => ({
  into,
  base: undefined,
  source: undefined,
  annotationFile: undefined,
  numbered: undefined,
  firstLineIsTitle: undefined,
  step: 'files',
  mapping: { rows: {}, exceptions: {} },
  answers: [],
});

export interface Prepared {
  readonly base: BaseText | undefined;
  readonly record: SourceRecord | undefined;
  readonly annotations: readonly Annotation[];
  readonly annotationError: string | undefined;
  readonly anchored: readonly Anchored[];
}

export function prepare(s: ImportState): Prepared {
  const record = s.source && parseSourceRecord(s.source.text);
  const base = s.into
    ? baseFromUnits(unitsOf(s.into))
    : s.base &&
      parseBaseText(s.base.text, {
        ...(s.numbered === undefined ? {} : { numbered: s.numbered }),
        ...(s.firstLineIsTitle === undefined ? {} : { firstLineIsTitle: s.firstLineIsTitle }),
        ...(record?.fields.title ? { knownTitle: record.fields.title } : {}),
      });
  const file = s.annotationFile && readAnnotations(s.annotationFile.text);
  const annotations = file?.ok ? file.annotations : [];
  return {
    base,
    record,
    annotations,
    annotationError: file && !file.ok ? file.message : undefined,
    anchored: base ? anchorAll(base, annotations) : [],
  };
}

/** 태그를 붙일 문서: 열린 문서이거나 새 뼈대. */
export const startDocument = (s: ImportState, p: Prepared): XmlDocument | undefined =>
  s.into ?? (p.base && createSkeleton(p.base, { ...EMPTY_HEADER, ...p.record?.fields }));

/** 주석 파일이 바뀌면 대응표를 새로 시작한다. */
export const withAnnotations = (s: ImportState, file: Loaded): ImportState => {
  const read = readAnnotations(file.text);
  return {
    ...s,
    annotationFile: file,
    mapping: startMapping(read.ok ? read.annotations : []),
    answers: [],
  };
};
