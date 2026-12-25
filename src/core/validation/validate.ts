/** oXide의 브라우저 검증기(vendor/oxide)를 부른다. 큰 문법 파일은 처음 검사할 때 한 번만 읽는다. */
import type { Diagnostic, DocumentResult } from '../../../vendor/oxide/validator/browser.js';

export type { Diagnostic };
/** 진단과, 같은 뜻의 한국어 한 문장(oXide의 말). */
export interface Finding extends Diagnostic {
  readonly korean: string;
}
export interface Verdict {
  readonly valid: boolean;
  readonly errors: readonly Finding[];
  readonly warnings: readonly Finding[];
}

export async function validateTei(xml: string): Promise<Verdict> {
  const { diagnosticText, validate } = await import('../../../vendor/oxide/validator/browser.js');
  const result: DocumentResult = await validate(xml, { schema: 'tei_all' });
  const findings = result.diagnostics.map((d) => ({ ...d, korean: diagnosticText(d, 'ko') }));
  return {
    // 온전히 검사했고 문제가 없을 때만 유효하다고 말한다.
    valid: result.valid,
    errors: findings.filter((d) => d.severity === 'error'),
    warnings: findings.filter((d) => d.severity === 'warning'),
  };
}
