/** 빌드할 때만 하는 일: 보안 정책, 오프라인 파일 목록, 라이선스 글. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

/** 다른 곳으로 보내는 길을 모두 막는다. 문서는 이 컴퓨터를 떠나지 않는다. */
const POLICY =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; " +
  "object-src 'none'; base-uri 'self'; form-action 'none'";

export function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: POLICY },
        injectTo: 'head-prepend',
      },
    ],
  };
}

/** 앱에 함께 묶이는 npm 묶음. */
const BUNDLED = ['react', 'react-dom', 'scheduler'];

export function licences(root: string): Plugin {
  return {
    name: 'licences',
    apply: 'build',
    generateBundle(_options, bundle) {
      const used = new Set<string>();
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const id of chunk.moduleIds) {
          const name = /node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(id.split(sep).join('/'))?.[1];
          if (name) used.add(name);
        }
      }
      const unlisted = [...used].filter((n) => !BUNDLED.includes(n) && n !== 'vite');
      if (unlisted.length > 0) this.error(`라이선스 목록에 없는 묶음: ${unlisted.join(', ')}`);
      const read = (path: string) => readFileSync(join(root, path), 'utf8');
      const parts = BUNDLED.map((name) => {
        const info = JSON.parse(read(`node_modules/${name}/package.json`)) as { version: string };
        return `${name} ${info.version}\n\n${read(`node_modules/${name}/LICENSE`)}`;
      });
      this.emitFile({ type: 'asset', fileName: 'LICENSE.txt', source: read('LICENSE') });
      this.emitFile({
        type: 'asset',
        fileName: 'THIRD-PARTY-NOTICES.txt',
        source: [
          'oXide for Students에 함께 담긴 프로그램',
          'oXide TEI Editor 0.12.0 (GPL-3.0) https://github.com/naspatterns/oXide_TEI_Editor\n코드 보기(oxide/)와 검증기에 쓴다. 고치지 않고 그대로 담았다.',
          ...parts,
          read('vendor/oxide/THIRD-PARTY-NOTICES.txt'),
        ].join(`\n\n${'='.repeat(74)}\n\n`),
      });
    },
  };
}

const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(join(dir, e.name)) : [join(dir, e.name)],
  );

/** dist의 모든 파일을 오프라인 목록에 넣는다. 판 이름은 내용에서 나온다. */
export function offlineList(root: string): Plugin {
  return {
    name: 'offline-list',
    apply: 'build',
    closeBundle() {
      const dist = join(root, 'dist');
      const worker = join(dist, 'sw.js');
      const files = filesIn(dist)
        .filter((f) => f !== worker && !f.endsWith('.DS_Store'))
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(relative(dist, f)).update(readFileSync(f));
      const list = files.map((f) => JSON.stringify(`./${relative(dist, f).split(sep).join('/')}`));
      const source = readFileSync(worker, 'utf8');
      hash.update(source);
      const out = source
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('/*__FILES__*/', ['"./"', ...list].join(',\n  '));
      if (out.includes('__FILES__')) this.error('sw.js에 파일 목록을 넣을 자리가 없습니다.');
      writeFileSync(worker, out);
    },
  };
}
