import { useRef, type ReactNode } from 'react';

interface Props {
  readonly accept: string;
  readonly label: string;
  readonly onFile: (file: File) => void;
  readonly children: ReactNode;
  readonly className?: string;
}

/** 누르면 파일 고르는 창이 열리는 단추. 모든 브라우저에서 된다. */
export function FileButton({ accept, label, onFile, children, className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => input.current?.click()}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        aria-label={label}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
