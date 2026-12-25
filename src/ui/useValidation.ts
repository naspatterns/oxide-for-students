import { useEffect, useMemo, useState } from 'react';
import { explain, type Explained } from '../core/validation/explain.ts';
import { validateTei, type Verdict } from '../core/validation/validate.ts';
import { serialize, type Serialized } from '../core/xml/serialize.ts';
import type { XmlDocument } from '../core/xml/tree.ts';

export interface Checked {
  readonly state: 'checking' | 'valid' | 'invalid' | 'failed';
  readonly errors: readonly Explained[];
}

/** 문서가 바뀔 때마다 조금 기다렸다가 검사한다. 옛 결과를 새 문서의 것처럼 보이지 않는다. */
export function useValidation(doc: XmlDocument): { serialized: Serialized; checked: Checked } {
  const serialized = useMemo(() => serialize(doc), [doc]);
  const [result, setResult] = useState<{ text: string; verdict: Verdict | null }>();
  const text = serialized.text;
  useEffect(() => {
    let current = true;
    const timer = window.setTimeout(() => {
      validateTei(text).then(
        (verdict) => current && setResult({ text, verdict }),
        () => current && setResult({ text, verdict: null }),
      );
    }, 200);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [text]);

  const checked = useMemo((): Checked => {
    if (!result || result.text !== text) return { state: 'checking', errors: [] };
    if (!result.verdict) return { state: 'failed', errors: [] };
    const errors = result.verdict.errors.map((d) =>
      explain(d, text, { doc, spans: serialized.spans }),
    );
    return {
      state: result.verdict.valid ? 'valid' : errors.length > 0 ? 'invalid' : 'failed',
      errors,
    };
  }, [result, text, doc, serialized]);
  return { serialized, checked };
}
