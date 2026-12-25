/** 화면에 적는 태그 이름. 색은 코드 보기와 맞춘다. */
export function TagText({ element, type }: { element: string; type?: string | undefined }) {
  return (
    <code className="tag-text">
      &lt;{element}
      {type ? (
        <>
          {' '}
          <span className="attr">type</span>=<span className="value">&quot;{type}&quot;</span>
        </>
      ) : null}
      &gt;
    </code>
  );
}
