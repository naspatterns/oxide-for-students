import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decodeText } from '../../src/core/base/decode.ts';
import { parseXml } from '../../src/core/xml/parse.ts';
import type { XmlDocument } from '../../src/core/xml/tree.ts';

export const sample = (name: string): string =>
  decodeText(new Uint8Array(readFileSync(join('samples', name)))).text;

export const parse = (xml: string): XmlDocument => {
  const doc = parseXml(xml);
  if (!doc) throw new Error('문법에 맞지 않는 XML');
  return doc;
};

/** 공식 tei_all.rng로 xmllint를 돌려 파일마다 오류 수를 센다(기준 진실). xmllint가 없으면 실패한다. */
export function xmllintErrors(documents: readonly string[]): number[] {
  const dir = mkdtempSync(join(tmpdir(), 'tei-'));
  try {
    const files = documents.map((xml, i) => {
      const file = join(dir, `${i}.xml`);
      writeFileSync(file, xml);
      return file;
    });
    const run = spawnSync(
      'xmllint',
      ['--noout', '--relaxng', 'tests/schema/tei_all.rng', ...files],
      { encoding: 'utf8', maxBuffer: 1 << 26 },
    );
    if (run.error) throw run.error;
    return files.map((file) => {
      const lines = run.stderr.split('\n').filter((l) => l.startsWith(file));
      if (lines.includes(`${file} validates`)) return 0;
      return Math.max(1, lines.filter((l) => l.includes('validity error')).length);
    });
  } finally {
    rmSync(dir, { recursive: true });
  }
}

/** 두 글의 차이를 git과 같은 방식으로 줄 단위로 센다. */
export function changedLines(a: string, b: string): { removed: number; added: number } {
  const dir = mkdtempSync(join(tmpdir(), 'diff-'));
  try {
    writeFileSync(join(dir, 'a'), a);
    writeFileSync(join(dir, 'b'), b);
    const run = spawnSync('git', ['diff', '--no-index', '--numstat', 'a', 'b'], {
      cwd: dir,
      encoding: 'utf8',
    });
    const [added = '0', removed = '0'] = run.stdout.split('\t');
    return { added: Number(added), removed: Number(removed) };
  } finally {
    rmSync(dir, { recursive: true });
  }
}

/**
 * xmllint는 띄울 때마다 문법을 새로 컴파일한다(수 초). 한 테스트 파일의 문서를 모아 두었다가
 * 마지막 테스트에서 한 번에 검사한다. 검사하는 문서의 수는 그대로다.
 */
export class XmllintQueue {
  private readonly items: { name: string; xml: string; errors: number }[] = [];
  add(name: string, documents: readonly string[], errors = 0): void {
    for (const [i, xml] of documents.entries())
      this.items.push({ name: `${name} #${i + 1}`, xml, errors });
  }
  get size(): number {
    return this.items.length;
  }
  /** 기대와 다른 문서의 목록. 비어 있어야 한다. */
  run(): string[] {
    const found = xmllintErrors(this.items.map((x) => x.xml));
    return this.items.flatMap((x, i) =>
      found[i] === x.errors ? [] : [`${x.name}: 오류 ${found[i]}건(기대 ${x.errors}건)\n${x.xml}`],
    );
  }
}
