/** oXide의 브라우저 검증기(vendor/oxide)를 부른다. 큰 문법 파일은 처음 검사할 때 한 번만 읽는다. */
import type { Diagnostic, DocumentResult } from '../../../vendor/oxide/validator/browser.js';

export type { Diagnostic };
export interface Verdict {
  readonly valid: boolean;
  readonly errors: readonly Diagnostic[];
  readonly warnings: readonly Diagnostic[];
}

export async function validateTei(xml: string): Promise<Verdict> {
  const { validate } = await import('../../../vendor/oxide/validator/browser.js');
  const result: DocumentResult = await validate(xml, { schema: 'tei_all' });
  return {
    // 온전히 검사했고 문제가 없을 때만 유효하다고 말한다.
    valid: result.valid,
    errors: result.diagnostics.filter((d) => d.severity === 'error'),
    warnings: result.diagnostics.filter((d) => d.severity === 'warning'),
  };
}
