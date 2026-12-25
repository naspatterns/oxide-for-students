// @vitest-environment node
/** 가져온 oXide 산출물은 고치지 않는다. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

test.each([
  ['vendor/oxide', 'vendor/oxide/SHA256SUMS'],
  ['public/oxide', 'vendor/oxide/SHA256SUMS.embed'],
])('%s의 파일은 oXide가 만든 그대로다', (dir, sums) => {
  const lines = readFileSync(sums, 'utf8').trim().split('\n');
  expect(lines.length).toBeGreaterThan(5);
  for (const line of lines) {
    const [hash, name = ''] = line.split(/\s+\*?/);
    const found = createHash('sha256')
      .update(readFileSync(join(dir, name)))
      .digest('hex');
    expect(found, name).toBe(hash);
  }
});
