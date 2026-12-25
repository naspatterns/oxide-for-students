import { isBlank, type XmlElement } from './tree.ts';

/**
 * 요소만 담는 TEI 요소. 이 안의 빈칸과 줄바꿈은 뜻이 없으므로 저장할 때 한 줄에 하나씩 들여 쓴다.
 * 여기에 없는 요소(p, head, seg …)의 안쪽은 한 글자도 바꾸지 않는다.
 */
const BLOCK_CONTAINERS = new Set(
  `TEI teiCorpus teiHeader fileDesc titleStmt editionStmt publicationStmt seriesStmt notesStmt
   sourceDesc respStmt encodingDesc projectDesc editorialDecl samplingDecl classDecl taxonomy
   category profileDesc langUsage textClass revisionDesc listChange text front body back group div
   div1 div2 div3 div4 div5 div6 div7 lg sp list table row listBibl listPerson listPlace listOrg
   particDesc settingDesc biblStruct monogr analytic imprint bibl standOff`
    .split(/\s+/)
    .filter(Boolean),
);

/** 안쪽을 줄로 나누어 적어도 되는 요소인가. 글자가 섞여 있으면 아니다. */
export const isBlockContainer = (el: XmlElement): boolean =>
  BLOCK_CONTAINERS.has(el.name) &&
  !el.attrs.some((a) => a.name === 'xml:space') &&
  el.children.every((c) => c.kind !== 'text' || isBlank(c.text));
