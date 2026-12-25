import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  readonly title: string;
  readonly children: ReactNode;
  readonly onClose?: () => void;
  readonly wide?: boolean;
}

export function Dialog({ title, children, onClose, wide }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? 'dialog wide' : 'dialog'}
      aria-label={title}
      onCancel={(e) => {
        // 파일 고르는 창을 그냥 닫아도 cancel이 올라온다. 그때는 이 창을 닫지 않는다.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose?.();
      }}
    >
      <header className="dialog-head">
        <h2>{title}</h2>
        {onClose && (
          <button type="button" className="quiet" onClick={onClose}>
            닫기
          </button>
        )}
      </header>
      {children}
    </dialog>
  );
}
