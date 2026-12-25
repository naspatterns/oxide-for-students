/** 고른 구간 곁에 뜨는 메뉴의 틀. 화면을 벗어나지 않게 자리를 잡는다. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { short } from './shorten.ts';

interface Props {
  readonly label: string;
  readonly at: DOMRect;
  readonly words: string;
  readonly onClose: () => void;
  /** 같은 구간으로 다른 메뉴를 연다. */
  readonly other: { readonly label: string; readonly onClick: () => void } | undefined;
  /** 가리킬 단위를 고르는 동안 물러나 있는다. 적던 것은 남는다. */
  readonly hidden?: boolean;
  readonly children: ReactNode;
}

export function MenuFrame({ label, at, words, onClose, other, hidden, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ left: 0, top: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const settle = () => {
      const { width, height } = el.getBoundingClientRect();
      const left = Math.min(Math.max(12, at.left - 40), window.innerWidth - width - 12);
      const below = at.bottom + 10;
      const top =
        below + height < window.innerHeight - 12
          ? below
          : at.top - height - 10 > 12
            ? at.top - height - 10
            : window.innerHeight - height - 12;
      setPlace({ left: Math.max(12, left), top: Math.max(12, top) });
    };
    settle();
    // 메뉴의 내용이 바뀌어 커지면 자리도 다시 잡는다.
    const watch = new ResizeObserver(settle);
    watch.observe(el);
    return () => watch.disconnect();
  }, [at]);

  return (
    <div
      ref={box}
      className="tag-menu"
      role="dialog"
      aria-label={label}
      data-keep-pick=""
      hidden={hidden}
      style={place}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <header>
        <p>
          고른 구간 <b>“{short(words)}”</b>
        </p>
        <span className="menu-buttons">
          {other && (
            <button type="button" onClick={other.onClick}>
              {other.label}
            </button>
          )}
          <button type="button" className="quiet" onClick={onClose}>
            닫기
          </button>
        </span>
      </header>
      {children}
    </div>
  );
}
