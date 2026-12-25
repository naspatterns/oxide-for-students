/** [화면 6-2] 개요 보기: 문서의 나무를 폴더 목록처럼. 누르면 그 자리로 간다. */
import { useState } from 'react';
import type { OutlineNode, OutlineSummary } from '../core/structure/outline.ts';

interface Props {
  readonly nodes: readonly OutlineNode[];
  readonly selected?: number | undefined;
  /** 본문의 첫머리도 보인다. */
  readonly excerpts: boolean;
  readonly onSelect?: (key: number) => void;
}

const holds = (node: OutlineNode, key: number | undefined): boolean =>
  key !== undefined && node.children.some((c) => c.key === key || holds(c, key));

export function Outline(props: Props) {
  return (
    <div className="outline" role="group" aria-label="개요">
      <Branch {...props} />
    </div>
  );
}

function Branch({ nodes, ...rest }: Props) {
  return (
    <ul>
      {nodes.map((node) => (
        <Twig key={node.key} node={node} {...rest} />
      ))}
    </ul>
  );
}

function Twig({ node, ...props }: Omit<Props, 'nodes'> & { node: OutlineNode }) {
  // 문단 하나뿐인 단위는 접어 두어 단위의 차례가 한눈에 들어오게 한다.
  const small = node.state === 'unit' && node.children.length === 1;
  const [own, setOwn] = useState<boolean>();
  const open = own ?? (!small || holds(node, props.selected));
  const words = (
    <>
      <span className="outline-label">
        {node.label}
        {node.n && node.state === 'unit' ? ` ${node.n}` : ''}
      </span>
      {node.detail && <b>{node.detail}</b>}
      {props.excerpts && node.excerpt && !(node.state === 'unit' && open) && (
        <span className="outline-words">{node.excerpt}</span>
      )}
    </>
  );
  return (
    <li className={`outline-${node.state}`}>
      <div className={node.key === props.selected ? 'outline-row on' : 'outline-row'}>
        {node.children.length > 0 ? (
          <button
            type="button"
            className="outline-toggle"
            aria-expanded={open}
            aria-label={`${node.label} ${node.n ?? ''} 안쪽`}
            onClick={() => setOwn(!open)}
          >
            {open ? '▾' : '▸'}
          </button>
        ) : (
          <span className="outline-toggle" />
        )}
        {props.onSelect && node.state !== 'rest' ? (
          <button
            type="button"
            className="outline-go"
            aria-current={node.key === props.selected}
            onClick={() => props.onSelect?.(node.key)}
          >
            {words}
          </button>
        ) : (
          <span className="outline-go">{words}</span>
        )}
      </div>
      {open && node.children.length > 0 && <Branch nodes={node.children} {...props} />}
    </li>
  );
}

export function Summary({ summary }: { summary: OutlineSummary }) {
  const { counts, speakers, left } = summary;
  if (counts.length === 0) return null;
  return (
    <p className="outline-summary">
      {counts.map(([label, n]) => `${label} ${n}개`).join(' · ')}
      {speakers > 0 && ` · 화자 ${speakers}명`}
      {left === 0 ? (
        <strong> 모든 줄이 단위 안에 들어갔습니다.</strong>
      ) : (
        <span> · 단위에 들지 않은 줄 {left}개</span>
      )}
    </p>
  );
}
