import type { BaseText } from '../base/baseText.ts';
import { element, pi, type XmlDocument } from '../xml/tree.ts';
import { writeHeader, type HeaderFields } from './header.ts';
import { TEI_NS } from './units.ts';

/** 다른 편집기도 같은 약속으로 검사하도록 적어 두는 줄. 이 앱은 이 주소를 부르지 않는다. */
const MODEL =
  'href="https://www.tei-c.org/release/xml/tei/custom/schema/relaxng/tei_all.rng" type="application/xml" schematypens="http://relaxng.org/ns/structure/1.0"';

/** 기준 텍스트의 단위마다 번호가 붙은 문단을 놓은 뼈대. */
export function createSkeleton(base: BaseText, header: HeaderFields): XmlDocument {
  let count = 0;
  const blocks = base.units.map((u) =>
    u.role === 'title'
      ? element('head', {}, [u.text])
      : element('p', { 'xml:id': `p${++count}`, n: u.n }, [u.text]),
  );
  if (count === 0) blocks.push(element('p', { 'xml:id': 'p1', n: '1' }));
  const doc: XmlDocument = {
    prolog: [pi('xml-model', MODEL)],
    root: element('TEI', { xmlns: TEI_NS }, [
      element('text', {}, [element('body', {}, [element('div', {}, blocks)])]),
    ]),
    epilog: [],
  };
  return writeHeader(doc, header);
}
