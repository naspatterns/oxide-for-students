/** 동료 검토의 시작점: 꾸러미 만들기, 짝의 꾸러미 열기, 짝의 결과 가져오기. */
import { useState } from 'react';

import { marksOf, unitList } from '../core/schema-table/marks.ts';
import { usableRows, type SchemaTable } from '../core/schema-table/table.ts';
import { readFile, type OpenedFile } from '../platform/files.ts';
import { readFolderFile, type FolderFile } from '../platform/folder.ts';
import { findElement, type XmlDocument } from '../core/xml/tree.ts';
import { Dialog } from './Dialog.tsx';
import { FileButton } from './FileButton.tsx';
import type { RulebookFile } from './Rulebook.tsx';
import { short } from './shorten.ts';

/** 만든 꾸러미에 담긴 것. */
export interface Packed {
  readonly file: string;
  readonly unit: string;
  readonly categories: number;
  readonly rulebook: string | undefined;
}

interface Props {
  readonly doc: XmlDocument;
  readonly table: SchemaTable;
  readonly rulebook: RulebookFile | undefined;
  readonly nickname: string;
  readonly onNickname: (name: string) => void;
  /** book은 지금 열어 함께 담을 규칙서. */
  readonly onMake: (unitKey: number, book?: Promise<OpenedFile>) => Promise<Packed | undefined>;
  readonly onFindRulebook: () => Promise<FolderFile | undefined>;
  readonly onOpen: (file: File) => void;
  readonly onRulebook: (file: File) => void;
  readonly onClose: () => void;
}

export function ReviewDialog(props: Props) {
  const { doc, table, rulebook } = props;
  const units = unitList(doc);
  const marks = marksOf(doc);
  const count = (key: number) => {
    const el = findElement(doc.root, key);
    return el ? marksOf(doc, el).length : 0;
  };
  // 표시가 있는 첫 단위를 미리 골라 둔다. 표시의 수는 나에게만 보인다.
  const [key, setKey] = useState(() => (units.find((u) => count(u.key) > 0) ?? units[0])?.key);
  const rows = usableRows(table).length;
  /** 규칙서 없이 만들려 할 때의 물음. found는 프로젝트 폴더에서 찾은 규칙서. */
  const [asking, setAsking] = useState<{ readonly found: FolderFile | undefined }>();
  const [packed, setPacked] = useState<Packed>();
  const make = async (book?: Promise<OpenedFile>) => {
    if (key === undefined) return;
    const made = await props.onMake(key, book);
    if (made) setPacked(made);
  };
  const start = async () => {
    if (rulebook) await make();
    else setAsking({ found: await props.onFindRulebook() });
  };

  if (packed) {
    return (
      <Dialog key="packed" title="검토 꾸러미를 만들었습니다" onClose={props.onClose}>
        <p>
          <b>{packed.file}</b>을 내려받았습니다. 이 파일을 짝에게 보내세요.
        </p>
        <ul className="packing" aria-label="꾸러미에 담은 것">
          <li>✓ {packed.unit} (나의 표시는 뺐습니다)</li>
          <li>✓ 스키마 표 (범주 {packed.categories}개)</li>
          <li>{packed.rulebook ? `✓ 규칙서 (${packed.rulebook})` : '규칙서 없음'}</li>
        </ul>
      </Dialog>
    );
  }
  const review = (
    <Dialog key="review" title="동료 검토" onClose={props.onClose}>
      <section className="review-start">
        <h3>1. 짝에게 부탁하기</h3>
        <p className="hint">
          고른 단위 하나를 나의 표시를 모두 뺀 채로 파일에 담습니다. 앞뒤 몇 단위도 읽을거리로 함께
          들어갑니다.
        </p>
        <div className="field">
          <label htmlFor="review-unit">검토받을 단위</label>
          <select
            id="review-unit"
            value={key ?? ''}
            onChange={(e) => setKey(Number(e.target.value))}
          >
            {units.map((u) => (
              <option key={u.key} value={u.key}>
                {`${u.label} · ${short(u.excerpt)} (나의 표시 ${count(u.key)}건)`}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="review-name">내 이름이나 별명 (없어도 됩니다)</label>
          <input
            id="review-name"
            type="text"
            value={props.nickname}
            onChange={(e) => props.onNickname(e.target.value)}
          />
        </div>
        <ul className="packing">
          <li>
            {rows > 0
              ? `✓ 스키마 표 (범주 ${rows}개)`
              : '스키마 표가 비어 있습니다. 표에 범주를 적으면 꾸러미를 만들 수 있습니다.'}
          </li>
          <li>
            {rulebook ? (
              `✓ 규칙서 (${rulebook.name})`
            ) : (
              <>
                규칙서가 없습니다. 없이도 만들 수 있습니다.{' '}
                <FileButton
                  className="quiet"
                  accept=".md,.txt"
                  label="꾸러미에 넣을 규칙서"
                  onFile={props.onRulebook}
                >
                  규칙서 열기
                </FileButton>
              </>
            )}
          </li>
        </ul>
        {marks.length === 0 && (
          <p className="hint">
            아직 나의 표시가 없습니다. 내가 먼저 표시해 두어야 짝의 결과와 견줄 수 있습니다.
          </p>
        )}
        <button
          type="button"
          className="primary"
          disabled={rows === 0 || key === undefined}
          onClick={() => void start()}
        >
          검토 꾸러미 만들기
        </button>
      </section>
      <section className="review-start">
        <h3>2. 짝의 부탁 들어주기</h3>
        <p className="hint">나의 문서는 그대로 두고 짝의 대목이 따로 열립니다.</p>
        <FileButton accept=".json" label="검토 꾸러미 열기" onFile={props.onOpen}>
          검토 꾸러미 열기
        </FileButton>
      </section>
      <section className="review-start">
        <h3>3. 두 사람의 표시 견주기</h3>
        <p className="hint">짝이 돌려준 “검토결과” 파일을 엽니다.</p>
        <FileButton accept=".json" label="검토 결과 가져오기" onFile={props.onOpen}>
          검토 결과 가져오기
        </FileButton>
      </section>
      <p className="hint">세 가지 모두 파일을 이 창에 끌어다 놓아도 됩니다.</p>
    </Dialog>
  );
  if (!asking) return review;
  const { found } = asking;
  return (
    <>
      {review}
      <Dialog key="ask" title="규칙서도 함께 담을까요?" onClose={() => setAsking(undefined)}>
        <p>
          규칙서가 아직 담기지 않았어요. 짝은 규칙서를 보고 표시하므로, 함께 담으면 나의 기준이 잘
          전해지는지 알 수 있습니다.
        </p>
        <div className="step-actions">
          {found && (
            <button
              type="button"
              className="primary"
              onClick={() => void make(readFolderFile(found))}
            >
              {found.name} 함께 담기
            </button>
          )}
          <FileButton
            className={found ? undefined : 'primary'}
            accept=".md,.txt"
            label="함께 담을 규칙서"
            onFile={(file) => void make(readFile(file))}
          >
            {found ? '다른 규칙서 고르기' : '규칙서 열어서 함께 담기'}
          </FileButton>
          <button type="button" onClick={() => void make()}>
            규칙서 없이 만들기
          </button>
        </div>
      </Dialog>
    </>
  );
}
