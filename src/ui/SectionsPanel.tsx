/** 옆 칸 "구획": 글을 작업할 만큼씩 나누고, 구획마다의 진척을 본다. */
import { useState } from 'react';
import { progressLine, tally, type MarkRecord } from '../core/records/records.ts';
import type { SchemaTable } from '../core/schema-table/table.ts';
import {
  addSection,
  lettersIn,
  nextSectionName,
  rangeWords,
  removeSection,
  renameSection,
  sectionsOf,
  type Section,
  type SectionResult,
} from '../core/sections/sections.ts';
import { outlineOf, type OutlineNode } from '../core/structure/outline.ts';
import type { XmlDocument } from '../core/xml/tree.ts';
import { copyText } from '../platform/files.ts';
import { short } from './shorten.ts';
import { today } from './today.ts';

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly records: readonly MarkRecord[];
  readonly onEdit: (doc: XmlDocument, said?: string) => void;
  readonly onSelect: (key: number) => void;
  readonly onSay: (words: string) => void;
}

interface Row {
  readonly key: number;
  readonly label: string;
}
const flatten = (nodes: readonly OutlineNode[], depth = 0): Row[] =>
  nodes.flatMap((n) => [
    ...(n.state === 'rest'
      ? []
      : [
          {
            key: n.key,
            label: `${'\u3000'.repeat(depth)}${[n.label, n.n, n.detail || short(n.excerpt)].filter(Boolean).join(' ')}`,
          },
        ]),
    ...flatten(n.children, n.state === 'rest' ? depth : depth + 1),
  ]);

export function SectionsPanel(props: Props) {
  const { doc, records, table } = props;
  const sections = sectionsOf(doc);
  const rows = flatten(outlineOf(doc));
  const taken = new Set(sections.flatMap((s) => s.lines.map((u) => u.el.key)));
  const free = freeRows(rows, doc, taken);
  const [name, setName] = useState<string>();
  const [first, setFirst] = useState<number>();
  const [last, setLast] = useState<number>();
  const start = first ?? free[0]?.key ?? rows[0]?.key;
  const end = last ?? start;
  const done = (r: SectionResult, words: string) => {
    if (!r.ok) {
      props.onSay(r.message);
      return;
    }
    props.onEdit(r.doc, words);
    setName(undefined);
    setFirst(undefined);
    setLast(undefined);
  };
  const options = rows.map((r) => (
    <option key={r.key} value={r.key}>
      {r.label}
    </option>
  ));
  return (
    <section className="panel-body" aria-label="구획">
      <h3>구획과 진척</h3>
      {sections.length === 0 && (
        <p className="hint">
          긴 글은 한 번에 마칠 만큼씩 나누어 작업합니다. 나눈 구획은 본문을 바꾸지 않고, 언제든
          없애거나 다시 나눌 수 있습니다.
        </p>
      )}
      <ul className="sections">
        {sections.map((s) => (
          <SectionCard
            key={s.key}
            section={s}
            {...props}
            onRename={(value) => done(renameSection(doc, s.key, value), '이름을 바꾸었습니다.')}
            onCopy={() =>
              void copyText(
                progressLine({ name: s.name, range: rangeWords(s) }, records, table, today()),
              ).then((ok) =>
                props.onSay(
                  ok
                    ? '진척표의 한 줄을 복사했습니다. 작업일지에 붙이고 걸린 시간을 적으세요.'
                    : '복사하지 못했습니다.',
                ),
              )
            }
          />
        ))}
      </ul>
      <form
        className="new-section"
        onSubmit={(e) => {
          e.preventDefault();
          if (start !== undefined && end !== undefined)
            done(
              addSection(doc, name ?? nextSectionName(doc), start, end),
              '구획을 정했습니다. 본문은 그대로입니다.',
            );
        }}
      >
        <h4>구획 정하기</h4>
        <div className="field">
          <label htmlFor="section-name">구획의 이름</label>
          <input
            id="section-name"
            type="text"
            value={name ?? nextSectionName(doc)}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="section-from">처음</label>
          <select
            id="section-from"
            value={start}
            onChange={(e) => setFirst(Number(e.target.value))}
          >
            {options}
          </select>
        </div>
        <div className="field">
          <label htmlFor="section-to">끝</label>
          <select id="section-to" value={end} onChange={(e) => setLast(Number(e.target.value))}>
            {options}
          </select>
        </div>
        <button type="submit" className={sections.length === 0 ? 'primary' : ''}>
          구획으로 정하기
        </button>
      </form>
    </section>
  );
}

/** 아직 구획에 들지 않은 단위들. */
function freeRows(rows: readonly Row[], doc: XmlDocument, taken: ReadonlySet<number>): Row[] {
  const free: Row[] = [];
  const walk = (nodes: readonly OutlineNode[]): boolean =>
    nodes
      .map((n) => {
        const inside = walk(n.children);
        const open = n.children.length === 0 ? !taken.has(n.key) : inside;
        const row = rows.find((r) => r.key === n.key);
        if (open && row && n.element !== 'head') free.push(row);
        return open;
      })
      .every(Boolean);
  walk(outlineOf(doc));
  return free.sort((a, b) => rows.indexOf(a) - rows.indexOf(b));
}

function SectionCard({
  section,
  table,
  records,
  onEdit,
  onSelect,
  onRename,
  onCopy,
  doc,
}: Props & {
  section: Section;
  onRename: (value: string) => void;
  onCopy: () => void;
}) {
  const [name, setName] = useState(section.name);
  const t = tally(records, table, [section]);
  const mine = t.rows[0];
  const go = section.lines[0]?.el.key;
  return (
    <li className="section-card" aria-label={section.name}>
      <header>
        <input
          type="text"
          aria-label="구획의 이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            if (name.trim() !== section.name) onRename(name);
          }}
        />
        <button
          type="button"
          className="quiet"
          disabled={go === undefined}
          onClick={() => {
            if (go !== undefined) onSelect(go);
          }}
        >
          {rangeWords(section)}
        </button>
      </header>
      <p>
        {lettersIn(section).toLocaleString('ko-KR')}자 · <b>표시 {mine?.total ?? 0}건</b>
      </p>
      <p className="hint">
        {t.categories
          .flatMap((c, i) => (mine?.counts[i] ? `${c} ${mine.counts[i]}` : []))
          .join(' · ') || '아직 표시가 없습니다'}
      </p>
      <div className="unit-actions">
        <button type="button" onClick={onCopy}>
          진척표 한 줄 복사
        </button>
        <button
          type="button"
          className="quiet"
          onClick={() =>
            onEdit(removeSection(doc, section.key), '구획을 없앴습니다. 표시는 그대로입니다.')
          }
        >
          구획 없애기
        </button>
      </div>
    </li>
  );
}
