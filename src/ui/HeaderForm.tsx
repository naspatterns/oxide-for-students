/** 헤더 보기: 출처 기록의 내용이 들어가는 칸. */
import { useState } from 'react';
import {
  HEADER_LABELS,
  readHeader,
  UNTITLED,
  writeHeader,
  type HeaderFields,
  type HeaderKey,
} from '../core/tei/header.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

const GROUPS: readonly { title: string; keys: readonly HeaderKey[]; open: boolean }[] = [
  { title: '글', keys: ['title', 'author', 'translator'], open: true },
  { title: '출처', keys: ['publisher', 'date', 'edition', 'scope'], open: true },
  {
    title: '그 밖의 기록',
    keys: ['method', 'unit', 'footnotes', 'checked', 'rights', 'later'],
    open: false,
  },
];

export function HeaderForm({
  doc,
  onEdit,
}: {
  doc: XmlDocument;
  onEdit: (doc: XmlDocument) => void;
}) {
  const fields = readHeader(doc);
  return (
    <section className="panel-body" aria-label="헤더 보기">
      <h3>헤더 보기</h3>
      <p className="hint">
        이 문서가 어떤 글을 담고 있는지 적는 곳입니다. 칸을 고치면 <code>teiHeader</code>에 바로
        들어갑니다.
      </p>
      {GROUPS.map((g) => (
        <details key={g.title} open={g.open}>
          <summary>{g.title}</summary>
          {g.keys.map((key) => (
            <HeaderField
              key={`${key}/${fields[key]}`}
              name={key}
              fields={fields}
              onSave={(next) => onEdit(writeHeader(doc, next))}
            />
          ))}
        </details>
      ))}
    </section>
  );
}

function HeaderField({
  name,
  fields,
  onSave,
}: {
  name: HeaderKey;
  fields: HeaderFields;
  onSave: (fields: HeaderFields) => void;
}) {
  const current = name === 'title' && fields.title === UNTITLED ? '' : fields[name];
  const [value, setValue] = useState(current);
  const save = () => {
    if (value.trim() !== current) onSave({ ...fields, [name]: value });
  };
  return (
    <div className="field">
      <label htmlFor={`header-${name}`}>{HEADER_LABELS[name]}</label>
      <input
        id={`header-${name}`}
        type="text"
        value={value}
        placeholder={
          name === 'translator' ? '번역한 글이 아니면 비워 둡니다' : '아직 비어 있습니다'
        }
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) save();
        }}
      />
    </div>
  );
}
