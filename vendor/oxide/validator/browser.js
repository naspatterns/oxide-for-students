function ha(e) {
  let t = 3735928559, n = 1103547991;
  for (let i = 0; i < e.length; i++) {
    const r = e.charCodeAt(i);
    t = Math.imul(t ^ r, 2654435761), n = Math.imul(n ^ r, 1597334677);
  }
  t = Math.imul(t ^ t >>> 16, 2246822507), t ^= Math.imul(n ^ n >>> 13, 3266489909), n = Math.imul(n ^ n >>> 16, 2246822507), n ^= Math.imul(t ^ t >>> 13, 3266489909);
  const a = 4294967296 * (2097151 & n) + (t >>> 0);
  return `${e.length}:${a.toString(36)}`;
}
function ga(e, t = []) {
  return ha([e, ...t.map((n) => n.text).sort()].join("\0"));
}
const ba = [], xa = [
  "abbr add address anchor att choice cit code corr date del emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled term time title unclear val w",
  "abbr add address anchor att bibl choice cit code corr date del desc eg emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp l label lb lg list listBibl mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled stage table term time title unclear val w",
  "addrLine anchor figure gap idno index interp interpGrp lb milestone name note pb rs",
  "",
  "anchor bibl cit desc eg figure gap head index interp interpGrp l label lb lg list listBibl milestone note p pb q sp stage table",
  "abbr address anchor att choice code date emph expan figure foreign gap gi gloss hi ident idno index interp interpGrp lb mentioned milestone name note num pb ptr q ref rs soCalled term time title val",
  "licence p",
  "address anchor argument byline closer dateline div divGen docAuthor docDate docEdition docImprint docTitle epigraph figure gap head index interp interpGrp lb list listBibl milestone note p pb postscript signed table titlePage titlePart trailer",
  "abbr add address anchor author availability bibl biblScope choice code corr date del distributor edition editor emph expan extent figure foreign funder gap gloss hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc principal ptr pubPlace publisher q ref reg relatedItem respStmt rs s seg sic soCalled sponsor term time title unclear w",
  "address anchor argument bibl byline cit closer dateline desc div divGen docAuthor docDate eg epigraph figure gap head index interp interpGrp l label lb lg list listBibl milestone note opener p pb postscript q salute signed sp stage table trailer",
  "abbr add address anchor att choice code corr date del docAuthor emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled term time title unclear val w",
  "abbr address att choice code date emph expan foreign gi gloss hi ident idno mentioned name num ptr q ref rs soCalled term time title val",
  "catDesc category desc gloss",
  "abbr add address anchor att bibl choice cit code corr date del desc eg emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp l label lb lg list listBibl mentioned milestone name note num orig p pb pc ptr q ref reg rs s seg sic soCalled sp stage table term time title unclear val w",
  "abbr choice corr expan orig reg seg sic unclear",
  "anchor bibl cit eg figure formula gap graphic index interp interpGrp lb listBibl milestone note pb pc ptr q ref",
  "taxonomy",
  "abbr add address anchor att byline choice code corr date dateline del emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s salute seg sic signed soCalled term time title unclear val w",
  "abbr add address anchor att choice code corr date del emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled term time title unclear val w",
  "abbr add address anchor att choice code corr date del docDate emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled term time title unclear val w",
  "abbr address att bibl choice cit code date desc eg emph expan foreign gi gloss hi ident idno label list listBibl mentioned name num ptr q ref rs soCalled stage table term time title val",
  "head",
  "abbr add address anchor att choice code corr date del docDate emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr pubPlace publisher q ref reg rs s seg sic soCalled term time title unclear val w",
  "anchor figure gap index interp interpGrp lb milestone note pb titlePart",
  "author edition editor funder p principal respStmt sponsor",
  "p",
  "classDecl editorialDecl p projectDesc refsDecl samplingDecl",
  "anchor bibl cit desc eg figure gap index interp interpGrp l label lb lg list listBibl milestone note p pb q sp stage table",
  "address anchor argument bibl byline cit closer dateline desc docAuthor docDate eg epigraph figDesc figure formula gap graphic head index interp interpGrp l label lb lg list listBibl milestone note p pb postscript q salute signed sp stage table trailer",
  "editionStmt extent notesStmt publicationStmt seriesStmt sourceDesc titleStmt",
  "formula graphic hi q",
  "address anchor argument byline closer dateline div divGen docAuthor docDate docEdition docImprint docTitle epigraph figure gap head index interp interpGrp lb listBibl milestone note p pb postscript salute signed titlePage titlePart trailer",
  "desc",
  "address anchor argument byline closer dateline docAuthor docDate epigraph figure gap group head index interp interpGrp lb milestone note opener pb postscript salute signed text trailer",
  "idno",
  "index term",
  "desc interp",
  "list term",
  "abbr add address anchor att bibl choice cit code corr date del desc eg emph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp label lb list listBibl mentioned milestone name note num orig pb pc ptr q ref reg rs s seg sic soCalled stage table term time title unclear val w",
  "language p",
  "add address anchor argument byline closer corr dateline del desc docAuthor docDate epigraph figure gap head index interp interpGrp l label lb lg milestone note opener orig pb postscript reg salute sic signed stage trailer unclear",
  "address anchor argument byline closer dateline desc docAuthor docDate epigraph figure gap head index interp interpGrp item label lb milestone note opener pb postscript salute signed trailer",
  "anchor bibl desc head lb listBibl milestone pb",
  "note relatedItem",
  "abbr add address anchor argument att byline choice code corr date dateline del emph epigraph expan figure foreign formula gap gi gloss graphic hi ident idno index interp interpGrp lb mentioned milestone name note num orig pb pc ptr q ref reg rs s salute seg sic signed soCalled term time title unclear val w",
  "abbr add choice corr del expan orig reg sic unclear",
  "address anchor bibl cit closer desc eg figure gap head index interp interpGrp l label lb lg list listBibl milestone note opener p pb postscript q signed sp stage table trailer",
  "creation langUsage textClass",
  "address authority availability date distributor idno p ptr pubPlace publisher ref",
  "bibl listBibl ptr ref",
  "name note resp",
  "change list",
  "cell",
  "biblScope editor idno p respStmt title",
  "bibl list listBibl p table",
  "anchor cit figure gap index interp interpGrp l lb lg list milestone note p pb q speaker stage table",
  "address anchor argument byline closer dateline docAuthor docDate epigraph figure formula gap graphic head index interp interpGrp lb milestone note pb postscript row salute signed trailer",
  "bibl category desc gloss listBibl taxonomy",
  "TEI teiHeader text",
  "TEI teiCorpus teiHeader text",
  "encodingDesc fileDesc profileDesc revisionDesc",
  "anchor back body figure front gap group index interp interpGrp lb milestone note pb",
  "catRef classCode keywords",
  "anchor argument byline docAuthor docDate docEdition docImprint docTitle epigraph figure gap graphic imprimatur index interp interpGrp lb milestone note pb titlePart",
  "author editor funder principal respStmt sponsor title",
  "abbr add anchor choice corr del expan figure gap hi index interp interpGrp lb milestone note orig pb pc q reg seg sic unclear w"
], ya = {
  abbr: 0,
  add: 1,
  address: 2,
  addrLine: 0,
  anchor: 3,
  argument: 4,
  att: 3,
  author: 0,
  authority: 5,
  availability: 6,
  back: 7,
  bibl: 8,
  biblScope: 0,
  body: 9,
  byline: 10,
  catDesc: 11,
  category: 12,
  catRef: 3,
  cell: 13,
  change: 13,
  choice: 14,
  cit: 15,
  classCode: 5,
  classDecl: 16,
  closer: 17,
  code: 3,
  corr: 1,
  creation: 11,
  date: 18,
  dateline: 19,
  del: 1,
  desc: 20,
  distributor: 0,
  div: 9,
  divGen: 21,
  docAuthor: 0,
  docDate: 0,
  docEdition: 1,
  docImprint: 22,
  docTitle: 23,
  edition: 0,
  editionStmt: 24,
  editor: 0,
  editorialDecl: 25,
  eg: 0,
  emph: 1,
  encodingDesc: 26,
  epigraph: 27,
  expan: 0,
  extent: 0,
  figDesc: 20,
  figure: 28,
  fileDesc: 29,
  foreign: 0,
  formula: 30,
  front: 31,
  funder: 5,
  gap: 32,
  gi: 3,
  gloss: 0,
  graphic: 32,
  group: 33,
  head: 1,
  hi: 1,
  ident: 3,
  idno: 34,
  imprimatur: 1,
  index: 35,
  interp: 32,
  interpGrp: 36,
  item: 13,
  keywords: 37,
  l: 38,
  label: 0,
  language: 5,
  langUsage: 39,
  lb: 3,
  lg: 40,
  licence: 13,
  list: 41,
  listBibl: 42,
  mentioned: 0,
  milestone: 3,
  name: 0,
  note: 13,
  notesStmt: 43,
  num: 0,
  opener: 44,
  orig: 1,
  p: 1,
  pb: 3,
  pc: 45,
  postscript: 46,
  principal: 5,
  profileDesc: 47,
  projectDesc: 25,
  ptr: 3,
  publicationStmt: 48,
  publisher: 0,
  pubPlace: 0,
  q: 13,
  ref: 1,
  refsDecl: 25,
  reg: 1,
  relatedItem: 49,
  resp: 5,
  respStmt: 50,
  revisionDesc: 51,
  row: 52,
  rs: 0,
  s: 0,
  salute: 1,
  samplingDecl: 25,
  seg: 1,
  seriesStmt: 53,
  sic: 1,
  signed: 1,
  soCalled: 0,
  sourceDesc: 54,
  sp: 55,
  speaker: 0,
  sponsor: 5,
  stage: 13,
  table: 56,
  taxonomy: 57,
  TEI: 58,
  teiCorpus: 59,
  teiHeader: 60,
  term: 0,
  text: 61,
  textClass: 62,
  time: 18,
  title: 1,
  titlePage: 63,
  titlePart: 1,
  titleStmt: 64,
  trailer: 1,
  unclear: 1,
  val: 3,
  w: 65
}, wa = ["anchor", "catRef", "lb", "milestone", "pb", "ptr"], va = [], ka = [
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy atLeast atMost min max confidence unit quantity extent precision scope evidence instant place hand status cause seq type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref generatedBy subtype type role",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space scheme",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space when period key ref role nymRef",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space default status",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space decls",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref generatedBy default status sortKey type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space unit from to",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space datcat valueDatcat targetDatcat",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space targetLang target evaluate scheme",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space role rows cols",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space who when period status type subtype target",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space lang",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy evidence instant type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space when period",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref generatedBy when period atLeast atMost min max confidence unit quantity extent precision scope evidence instant type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy versionDate subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space decls part org sample place type subtype hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref generatedBy",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy when period",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space default",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy evidence instant",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy place type subtype hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy notation",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref when period",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy atLeast atMost min max confidence unit quantity extent precision scope evidence instant start end reason agent",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space cRef generatedBy decls place targetLang target evaluate versionDate type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy decls width height scale url type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space decls type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy when period sortKey subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy spanTo indexName",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy type subtype inst",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space sortKey",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy part",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space scope ident usage",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space break generatedBy ed edRef spanTo type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy decls part org sample type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space when period targetLang target evaluate",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy sortKey subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy default sortKey type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space break generatedBy ed edRef unit spanTo type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy when period evidence instant key ref role nymRef full sort type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space anchored targetEnd generatedBy place targetLang target evaluate type subtype hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy atLeast atMost min max confidence subtype type value",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy decls part hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy norm orig lemma lemmaRef pos msd join datcat valueDatcat targetDatcat part function type subtype force unit pre",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy place hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space cRef generatedBy decls targetLang target evaluate type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref role nymRef",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space who toWhom generatedBy subtype type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space type subtype target",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space status",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy key ref role nymRef type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy notation datcat valueDatcat targetDatcat part function type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy notation datcat valueDatcat targetDatcat part function type subtype hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space who toWhom place hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space place hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space who toWhom generatedBy place hand type",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy type subtype rows cols",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space type subtype version",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space cRef key ref generatedBy decls targetLang target evaluate sortKey type subtype",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space decls type subtype hand",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space key ref generatedBy when period subtype type level",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy atLeast atMost min max confidence unit quantity extent precision scope evidence instant reason agent",
  "ana facs corresp next prev rend cert resp source xml:id n xml:lang xml:space generatedBy norm orig lemma lemmaRef pos msd join notation datcat valueDatcat targetDatcat part function type subtype"
], Ft = {
  abbr: 0,
  add: 1,
  address: 2,
  addrLine: 3,
  anchor: 4,
  argument: 5,
  att: 6,
  author: 7,
  authority: 8,
  availability: 9,
  back: 10,
  bibl: 11,
  biblScope: 12,
  body: 10,
  byline: 5,
  catDesc: 8,
  category: 13,
  catRef: 14,
  cell: 15,
  change: 16,
  choice: 5,
  cit: 4,
  classCode: 6,
  classDecl: 3,
  closer: 17,
  code: 18,
  corr: 19,
  creation: 20,
  date: 21,
  dateline: 17,
  del: 1,
  desc: 22,
  distributor: 8,
  div: 23,
  divGen: 24,
  docAuthor: 25,
  docDate: 26,
  docEdition: 3,
  docImprint: 3,
  docTitle: 8,
  edition: 3,
  editionStmt: 3,
  editor: 7,
  editorialDecl: 27,
  eg: 3,
  emph: 17,
  encodingDesc: 3,
  epigraph: 5,
  expan: 28,
  extent: 3,
  figDesc: 3,
  figure: 29,
  fileDesc: 3,
  foreign: 5,
  formula: 30,
  front: 10,
  funder: 31,
  gap: 32,
  gi: 6,
  gloss: 33,
  graphic: 34,
  group: 35,
  head: 29,
  hi: 17,
  ident: 36,
  idno: 37,
  imprimatur: 3,
  index: 38,
  interp: 39,
  interpGrp: 39,
  item: 40,
  keywords: 6,
  l: 41,
  label: 29,
  language: 42,
  langUsage: 27,
  lb: 43,
  lg: 44,
  licence: 45,
  list: 46,
  listBibl: 47,
  mentioned: 5,
  milestone: 48,
  name: 49,
  note: 50,
  notesStmt: 3,
  num: 51,
  opener: 17,
  orig: 5,
  p: 52,
  pb: 43,
  pc: 53,
  postscript: 54,
  principal: 31,
  profileDesc: 3,
  projectDesc: 27,
  ptr: 55,
  publicationStmt: 3,
  publisher: 8,
  pubPlace: 56,
  q: 57,
  ref: 55,
  refsDecl: 27,
  reg: 19,
  relatedItem: 58,
  resp: 31,
  respStmt: 8,
  revisionDesc: 59,
  row: 15,
  rs: 60,
  s: 61,
  salute: 17,
  samplingDecl: 27,
  seg: 62,
  seriesStmt: 27,
  sic: 5,
  signed: 17,
  soCalled: 5,
  sourceDesc: 27,
  sp: 63,
  speaker: 64,
  sponsor: 31,
  stage: 65,
  table: 66,
  taxonomy: 13,
  TEI: 36,
  teiCorpus: 67,
  teiHeader: 3,
  term: 68,
  text: 69,
  textClass: 27,
  time: 21,
  title: 70,
  titlePage: 24,
  titlePart: 24,
  titleStmt: 3,
  trailer: 29,
  unclear: 71,
  val: 3,
  w: 72
}, $a = {
  classCode: "scheme",
  graphic: "url",
  language: "ident",
  milestone: "unit"
}, Ea = {
  "abbr xml:space": "default preserve",
  "add xml:space": "default preserve",
  "add precision": "high medium low unknown",
  "address xml:space": "default preserve",
  "addrLine xml:space": "default preserve",
  "anchor xml:space": "default preserve",
  "argument xml:space": "default preserve",
  "att xml:space": "default preserve",
  "author xml:space": "default preserve",
  "authority xml:space": "default preserve",
  "availability xml:space": "default preserve",
  "availability default": "true false",
  "availability status": "free unknown restricted",
  "back xml:space": "default preserve",
  "bibl xml:space": "default preserve",
  "bibl default": "true false",
  "biblScope xml:space": "default preserve",
  "body xml:space": "default preserve",
  "byline xml:space": "default preserve",
  "catDesc xml:space": "default preserve",
  "category xml:space": "default preserve",
  "catRef xml:space": "default preserve",
  "catRef evaluate": "all one none",
  "cell xml:space": "default preserve",
  "change xml:space": "default preserve",
  "choice xml:space": "default preserve",
  "cit xml:space": "default preserve",
  "classCode xml:space": "default preserve",
  "classDecl xml:space": "default preserve",
  "closer xml:space": "default preserve",
  "code xml:space": "default preserve",
  "corr xml:space": "default preserve",
  "creation xml:space": "default preserve",
  "date xml:space": "default preserve",
  "date precision": "high medium low unknown",
  "dateline xml:space": "default preserve",
  "del xml:space": "default preserve",
  "del precision": "high medium low unknown",
  "desc xml:space": "default preserve",
  "distributor xml:space": "default preserve",
  "div xml:space": "default preserve",
  "div part": "Y N I M F",
  "div org": "composite parallel uniform",
  "div sample": "initial medial final unknown complete",
  "divGen xml:space": "default preserve",
  "docAuthor xml:space": "default preserve",
  "docDate xml:space": "default preserve",
  "docEdition xml:space": "default preserve",
  "docImprint xml:space": "default preserve",
  "docTitle xml:space": "default preserve",
  "edition xml:space": "default preserve",
  "editionStmt xml:space": "default preserve",
  "editor xml:space": "default preserve",
  "editorialDecl xml:space": "default preserve",
  "editorialDecl default": "true false",
  "eg xml:space": "default preserve",
  "emph xml:space": "default preserve",
  "encodingDesc xml:space": "default preserve",
  "epigraph xml:space": "default preserve",
  "expan xml:space": "default preserve",
  "extent xml:space": "default preserve",
  "figDesc xml:space": "default preserve",
  "figure xml:space": "default preserve",
  "fileDesc xml:space": "default preserve",
  "foreign xml:space": "default preserve",
  "formula xml:space": "default preserve",
  "front xml:space": "default preserve",
  "funder xml:space": "default preserve",
  "gap xml:space": "default preserve",
  "gap precision": "high medium low unknown",
  "gi xml:space": "default preserve",
  "gloss xml:space": "default preserve",
  "gloss evaluate": "all one none",
  "graphic xml:space": "default preserve",
  "group xml:space": "default preserve",
  "head xml:space": "default preserve",
  "hi xml:space": "default preserve",
  "ident xml:space": "default preserve",
  "idno xml:space": "default preserve",
  "imprimatur xml:space": "default preserve",
  "index xml:space": "default preserve",
  "interp xml:space": "default preserve",
  "interpGrp xml:space": "default preserve",
  "item xml:space": "default preserve",
  "keywords xml:space": "default preserve",
  "l xml:space": "default preserve",
  "l part": "Y N I M F",
  "label xml:space": "default preserve",
  "language xml:space": "default preserve",
  "langUsage xml:space": "default preserve",
  "langUsage default": "true false",
  "lb xml:space": "default preserve",
  "lg xml:space": "default preserve",
  "lg part": "Y N I M F",
  "lg org": "composite parallel uniform",
  "lg sample": "initial medial final unknown complete",
  "licence xml:space": "default preserve",
  "licence evaluate": "all one none",
  "list xml:space": "default preserve",
  "listBibl xml:space": "default preserve",
  "listBibl default": "true false",
  "mentioned xml:space": "default preserve",
  "milestone xml:space": "default preserve",
  "name xml:space": "default preserve",
  "name full": "yes abb init",
  "note xml:space": "default preserve",
  "note evaluate": "all one none",
  "notesStmt xml:space": "default preserve",
  "num xml:space": "default preserve",
  "opener xml:space": "default preserve",
  "orig xml:space": "default preserve",
  "p xml:space": "default preserve",
  "p part": "Y N I M F",
  "pb xml:space": "default preserve",
  "pc xml:space": "default preserve",
  "pc join": "no left right both overlap",
  "pc part": "Y N I M F",
  "pc force": "strong weak inter",
  "postscript xml:space": "default preserve",
  "principal xml:space": "default preserve",
  "profileDesc xml:space": "default preserve",
  "projectDesc xml:space": "default preserve",
  "projectDesc default": "true false",
  "ptr xml:space": "default preserve",
  "ptr evaluate": "all one none",
  "publicationStmt xml:space": "default preserve",
  "publisher xml:space": "default preserve",
  "pubPlace xml:space": "default preserve",
  "q xml:space": "default preserve",
  "ref xml:space": "default preserve",
  "ref evaluate": "all one none",
  "refsDecl xml:space": "default preserve",
  "refsDecl default": "true false",
  "reg xml:space": "default preserve",
  "relatedItem xml:space": "default preserve",
  "resp xml:space": "default preserve",
  "respStmt xml:space": "default preserve",
  "revisionDesc xml:space": "default preserve",
  "row xml:space": "default preserve",
  "rs xml:space": "default preserve",
  "s xml:space": "default preserve",
  "s part": "Y N I M F",
  "salute xml:space": "default preserve",
  "samplingDecl xml:space": "default preserve",
  "samplingDecl default": "true false",
  "seg xml:space": "default preserve",
  "seg part": "Y N I M F",
  "seriesStmt xml:space": "default preserve",
  "seriesStmt default": "true false",
  "sic xml:space": "default preserve",
  "signed xml:space": "default preserve",
  "soCalled xml:space": "default preserve",
  "sourceDesc xml:space": "default preserve",
  "sourceDesc default": "true false",
  "sp xml:space": "default preserve",
  "speaker xml:space": "default preserve",
  "sponsor xml:space": "default preserve",
  "stage xml:space": "default preserve",
  "table xml:space": "default preserve",
  "taxonomy xml:space": "default preserve",
  "TEI xml:space": "default preserve",
  "teiCorpus xml:space": "default preserve",
  "teiHeader xml:space": "default preserve",
  "term xml:space": "default preserve",
  "term evaluate": "all one none",
  "text xml:space": "default preserve",
  "textClass xml:space": "default preserve",
  "textClass default": "true false",
  "time xml:space": "default preserve",
  "time precision": "high medium low unknown",
  "title xml:space": "default preserve",
  "title level": "a m j s u",
  "titlePage xml:space": "default preserve",
  "titlePart xml:space": "default preserve",
  "titleStmt xml:space": "default preserve",
  "trailer xml:space": "default preserve",
  "unclear xml:space": "default preserve",
  "unclear precision": "high medium low unknown",
  "val xml:space": "default preserve",
  "w xml:space": "default preserve",
  "w join": "no left right both overlap",
  "w part": "Y N I M F"
}, Sa = {
  abbr: "(abbreviation) contains an abbreviation of any sort.",
  add: "(addition) contains letters, words, or phrases inserted in the source text by an author, scribe, or a previous annotator or corrector.",
  address: "(address) contains a postal address, for example of a publisher, an organization, or an individual.",
  addrLine: "(address line) contains one line of a postal address.",
  anchor: "(anchor point) attaches an identifier to a point within a text, whether or not it corresponds with a textual element.",
  argument: "(argument) contains a formal list or prose description of the topics addressed by a subdivision of a text.",
  att: "(attribute) contains the name of an attribute appearing within running text.",
  author: "(author) in a bibliographic reference, contains the name(s) of an author, personal or corporate, of a work; for example in the same form …",
  authority: "(release authority) supplies the name of a person or other agency responsible for making a work available, other than a publisher or dist…",
  availability: "(availability) supplies information about the availability of a text, for example any restrictions on its use or distribution, its copyri…",
  back: "(back matter) contains any appendixes, etc. following the main part of a text.",
  bibl: "(bibliographic citation) contains a loosely-structured bibliographic citation of which the sub-components may or may not be explicitly ta…",
  biblScope: "(scope of bibliographic reference) defines the scope of a bibliographic reference, for example as a list of page numbers, or a named subd…",
  body: "(text body) contains the whole body of a single unitary text, excluding any front or back matter.",
  byline: "(byline) contains the primary statement of responsibility given for a work on its title page or at the head or end of the work.",
  catDesc: "(category description) describes some category within a taxonomy or text typology, either in the form of a brief prose description or in …",
  category: "(category) contains an individual descriptive category, possibly nested within a superordinate category, within a user-defined taxonomy.",
  catRef: "(category reference) specifies one or more defined categories within some taxonomy or text typology.",
  cell: "(cell) contains one cell of a table.",
  change: "(change) documents a change or set of changes made during the production of a source document, or during the revision of an electronic file.",
  choice: "(choice) groups a number of alternative encodings for the same point in a text.",
  cit: "(cited quotation) contains a quotation from some other document, together with a bibliographic reference to its source. In a dictionary i…",
  classCode: "(classification code) contains the classification code used for this text in some standard classification system.",
  classDecl: "(classification declarations) contains one or more taxonomies defining any classificatory codes used elsewhere in the text.",
  closer: "(closer) groups together salutations, datelines, bylines, and similar phrases appearing as a final group at the end of a division, especi…",
  code: "contains literal code from some formal language such as a programming language.",
  corr: "(correction) contains the correct form of a passage apparently erroneous in the copy text.",
  creation: "(creation) contains information about the creation of a text.",
  date: "(date) contains a date in any format.",
  dateline: "(dateline) contains a brief description of the place, date, time, etc. of production of a letter, newspaper story, or other work, prefixe…",
  del: "(deletion) contains a letter, word, or passage deleted, marked as deleted, or otherwise indicated as superfluous or spurious in the copy …",
  desc: "(description) contains a short description of the purpose, function, or use of its parent element, or when the parent is a documentation …",
  distributor: "(distributor) supplies the name of a person or other agency responsible for the distribution of a text.",
  div: "(text division) contains a subdivision of the front, body, or back of a text.",
  divGen: "(automatically generated text division) indicates the location at which a textual division generated automatically by a text-processing a…",
  docAuthor: "(document author) contains the name of the author of the document, as given on the title page (often but not always contained in a byline).",
  docDate: "(document date) contains the date of a document, as given on a title page or in a dateline.",
  docEdition: "(document edition) contains an edition statement as presented on a title page of a document.",
  docImprint: "(document imprint) contains the imprint statement (place and date of publication, publisher name), as given (usually) at the foot of a ti…",
  docTitle: "(document title) contains the title of a document, including all its constituents, as given on a title page.",
  edition: "(edition) describes the particularities of one edition of a text.",
  editionStmt: "(edition statement) groups information relating to one edition of a text.",
  editor: "contains a secondary statement of responsibility for a bibliographic item, for example the name of an individual, institution or organiza…",
  editorialDecl: "(editorial practice declaration) provides details of editorial principles and practices applied during the encoding of a text.",
  eg: "(example) contains any kind of illustrative example.",
  emph: "(emphasized) marks words or phrases which are stressed or emphasized for linguistic or rhetorical effect.",
  encodingDesc: "(encoding description) documents the relationship between an electronic text and the source or sources from which it was derived.",
  epigraph: "(epigraph) contains a quotation, anonymous or attributed, appearing at the start or end of a section or on a title page.",
  expan: "(expansion) contains the expansion of an abbreviation.",
  extent: "(extent) describes the approximate size of a text stored on some carrier medium or of some other object, digital or non-digital, specifie…",
  figDesc: "(description of figure) contains a brief prose description of the appearance or content of a graphic figure, for use when documenting an …",
  figure: "(figure) groups elements representing or containing graphic information such as an illustration, formula, or figure.",
  fileDesc: "(file description) contains a full bibliographic description of an electronic file.",
  foreign: "(foreign) identifies a word or phrase as belonging to some language other than that of the surrounding text.",
  formula: "(formula) contains a mathematical or other formula.",
  front: "(front matter) contains any prefatory matter (headers, abstracts, title page, prefaces, dedications, etc.) found at the start of a docume…",
  funder: "(funding body) specifies the name of an individual, institution, or organization responsible for the funding of a project or text.",
  gap: "(gap) indicates a point where material has been omitted in a transcription, whether for editorial reasons described in the TEI header, as…",
  gi: "(element name) contains the name (generic identifier) of an element.",
  gloss: "(gloss) identifies a phrase or word used to provide a gloss or definition for some other word or phrase.",
  graphic: "(graphic) indicates the location of a graphic or illustration, either forming part of a text, or providing an image of it.",
  group: "(group) contains the body of a composite text, grouping together a sequence of distinct texts (or groups of such texts) which are regarde…",
  head: "(heading) contains any type of heading, for example the title of a section, or the heading of a list, glossary, manuscript description, etc.",
  hi: "(highlighted) marks a word or phrase as graphically distinct from the surrounding text, for reasons concerning which no claim is made.",
  ident: "(identifier) contains an identifier or name for an object of some kind in a formal language. <ident> is used for tokens such as variable …",
  idno: "(identifier) supplies any form of identifier used to identify some object, such as a bibliographic item, a person, a title, an organizati…",
  imprimatur: "(imprimatur) contains a formal statement authorizing the publication of a work, sometimes required to appear on a title page or its verso.",
  index: "(index entry) marks a location to be indexed for whatever purpose.",
  interp: "(interpretation) summarizes a specific interpretative annotation which can be linked to a span of text.",
  interpGrp: "(interpretation group) collects together a set of related interpretations which share responsibility or type.",
  item: "(item) contains one component of a list.",
  keywords: "(keywords) contains a list of keywords or phrases identifying the topic or nature of a text.",
  l: "(verse line) contains a single, possibly incomplete, line of verse.",
  label: "(label) contains any label or heading used to identify part of a text, typically but not exclusively in a list or glossary.",
  language: "(language) characterizes a single language or sublanguage used within a text.",
  langUsage: "(language usage) describes the languages, sublanguages, registers, dialects, etc. represented within a text.",
  lb: "(line beginning) marks the beginning of a topographic line in some edition or version of a text.",
  lg: "(line group) contains one or more verse lines functioning as a formal unit, e.g. a stanza, refrain, verse paragraph, etc.",
  licence: "contains information about a licence or other legal agreement applicable to the text.",
  list: "(list) contains any sequence of items organized as a list.",
  listBibl: "(citation list) contains a list of bibliographic citations of any kind.",
  mentioned: "marks words or phrases mentioned, not used.",
  milestone: "(milestone) marks a boundary point separating any kind of section of a text, typically but not necessarily indicating a point at which so…",
  name: "(name, proper noun) contains a proper noun or noun phrase.",
  note: "(note) contains a note or annotation.",
  notesStmt: "(notes statement) collects together any notes providing information about a text additional to that recorded in other parts of the biblio…",
  num: "(number) contains a number, written in any form.",
  opener: "(opener) groups together dateline, byline, salutation, and similar phrases appearing as a preliminary group at the start of a division, e…",
  orig: "(original form) contains a reading which is marked as following the original, rather than being normalized or corrected.",
  p: "(paragraph) marks paragraphs in prose.",
  pb: "(page beginning) marks the beginning of a new page in a paginated document.",
  pc: "(punctuation character) contains a character or string of characters regarded as constituting a single punctuation mark.",
  postscript: "contains a postscript, e.g. to a letter.",
  principal: "(principal researcher) supplies the name of the principal researcher responsible for the creation of an electronic text.",
  profileDesc: "(text-profile description) provides a detailed description of non-bibliographic aspects of a text, specifically the languages and sublang…",
  projectDesc: "(project description) describes in detail the aim or purpose for which an electronic file was encoded, together with any other relevant i…",
  ptr: "(pointer) defines a pointer to another location.",
  publicationStmt: "(publication statement) groups information concerning the publication or distribution of an electronic or other text.",
  publisher: "(publisher) provides the name of the organization responsible for the publication or distribution of a bibliographic item.",
  pubPlace: "(publication place) contains the name of the place where a bibliographic item was published.",
  q: "(quoted) contains material which is distinguished from the surrounding text using quotation marks or a similar method, for any one of a v…",
  ref: "(reference) defines a reference to another location, possibly modified by additional text or comment.",
  refsDecl: "(references declaration) specifies how canonical references are constructed for this text.",
  reg: "(regularization) contains a reading which has been regularized or normalized in some sense.",
  relatedItem: "contains or references some other bibliographic item which is related to the present one in some specified manner, for example as a const…",
  resp: "(responsibility) contains a phrase describing the nature of a person's intellectual responsibility, or an organization's role in the prod…",
  respStmt: "(statement of responsibility) supplies a statement of responsibility for the intellectual content of a text, edition, recording, or serie…",
  revisionDesc: "(revision description) summarizes the revision history for a file.",
  row: "(row) contains one row of a table.",
  rs: "(referencing string) contains a general purpose name or referring string.",
  s: "(s-unit) contains a sentence-like division of a text.",
  salute: "(salutation) contains a salutation or greeting prefixed to a foreword, dedicatory epistle, or other division of a text, or the salutation…",
  samplingDecl: "(sampling declaration) contains a prose description of the rationale and methods used in selecting texts, or parts of a text, for inclusi…",
  seg: "(arbitrary segment) represents any segmentation of text below the chunk level.",
  seriesStmt: "(series statement) groups information about the series, if any, to which a publication belongs.",
  sic: "(Latin for thus or so) contains text reproduced although apparently incorrect or inaccurate.",
  signed: "(signature) contains the closing salutation, etc., appended to a foreword, dedicatory epistle, or other division of a text.",
  soCalled: "(so called) contains a word or phrase for which the author or narrator indicates a disclaiming of responsibility, for example by the use …",
  sourceDesc: "(source description) describes the source(s) from which an electronic text was derived or generated, typically a bibliographic descriptio…",
  sp: "(speech) contains an individual speech in a performance text, or a passage presented as such in a prose or verse text.",
  speaker: "contains a specialized form of heading or label, giving the name of one or more speakers in a dramatic text or fragment.",
  sponsor: "(sponsor) specifies the name of a sponsoring organization or institution.",
  stage: "(stage direction) contains any kind of stage direction within a dramatic text or fragment.",
  table: "(table) contains text displayed in tabular form, in rows and columns.",
  taxonomy: "(taxonomy) defines a typology either implicitly, by means of a bibliographic citation, or explicitly by a structured taxonomy.",
  TEI: "(TEI document) contains a single TEI-conformant document, combining a single TEI header with one or more members of the model.resource cl…",
  teiCorpus: "(TEI corpus) contains the whole of a TEI encoded corpus, comprising a single corpus header and one or more <TEI> elements, each containin…",
  teiHeader: "(TEI header) supplies descriptive and declarative metadata associated with a digital resource or set of resources.",
  term: "(term) contains a single-word, multi-word, or symbolic designation which is regarded as a technical term.",
  text: "(text) contains a single text of any kind, whether unitary or composite, for example a poem or drama, a collection of essays, a novel, a …",
  textClass: "(text classification) groups information which describes the nature or topic of a text in terms of a standard classification scheme, thes…",
  time: "(time) contains a phrase defining a time of day in any format.",
  title: "(title) contains a title for any kind of work.",
  titlePage: "(title page) contains the title page of a text, appearing within the front or back matter.",
  titlePart: "(title part) contains a subsection or division of the title of a work, as indicated on a title page.",
  titleStmt: "(title statement) groups information about the title of a work and those responsible for its content.",
  trailer: "contains a closing title or footer appearing at the end of a division of a text.",
  unclear: "(unclear) contains a word, phrase, or passage which cannot be transcribed with certainty because it is illegible or inaudible in the source.",
  val: "(value) contains a single attribute value.",
  w: "(word) represents a grammatical (not necessarily orthographic) word."
}, Ta = [
  { name: "xml:id", documentation: "Unique identifier" },
  { name: "xml:lang", documentation: 'Language code (e.g. "en", "ko")' },
  { name: "n", documentation: "Number or label" },
  { name: "type", documentation: "Type classification" },
  { name: "subtype", documentation: "Sub-classification" },
  { name: "rend", documentation: 'Rendition (e.g. "italic", "bold")' },
  { name: "rendition", documentation: "Points to a rendition element" },
  { name: "style", documentation: "CSS-like style string" },
  { name: "resp", documentation: "Responsible party" },
  { name: "cert", documentation: "Certainty level", values: ["high", "medium", "low", "unknown"] },
  { name: "source", documentation: "Source of information" },
  { name: "corresp", documentation: "Corresponds to" },
  { name: "ana", documentation: "Analysis or interpretation" }
];
function o(e, t, n, a = []) {
  return {
    name: e,
    documentation: t,
    children: n,
    attributes: [...Ta, ...a]
  };
}
const Na = ["fileDesc", "encodingDesc", "profileDesc", "revisionDesc", "xenoData"], Aa = [
  "titleStmt",
  "editionStmt",
  "extent",
  "publicationStmt",
  "seriesStmt",
  "notesStmt",
  "sourceDesc"
], Ca = [
  "title",
  "author",
  "editor",
  "funder",
  "principal",
  "sponsor",
  "respStmt"
], at = [
  "head",
  "p",
  "ab",
  "div",
  "lg",
  "l",
  "sp",
  "s",
  "list",
  "table",
  "figure",
  "note",
  "quote",
  "cit",
  "bibl",
  "milestone",
  "pb",
  "lb",
  "cb",
  "gap",
  "space",
  "fw",
  "trailer",
  "closer",
  "opener",
  "salute",
  "signed",
  "dateline",
  "byline",
  "argument",
  "epigraph",
  "floatingText",
  "entry"
], m = [
  "hi",
  "emph",
  "title",
  "name",
  "persName",
  "placeName",
  "orgName",
  "date",
  "num",
  "measure",
  "rs",
  "ref",
  "ptr",
  "note",
  "q",
  "quote",
  "cit",
  "bibl",
  "foreign",
  "term",
  "gloss",
  "soCalled",
  "mentioned",
  "abbr",
  "expan",
  "choice",
  "orig",
  "reg",
  "sic",
  "corr",
  "add",
  "del",
  "subst",
  "supplied",
  "unclear",
  "gap",
  "pb",
  "lb",
  "cb",
  "milestone",
  "seg",
  "anchor",
  "fw",
  "app",
  "witDetail",
  "figure",
  "graphic",
  "formula",
  "list",
  "table",
  "s",
  "w",
  "c",
  "pc",
  "cl",
  "phr"
], yn = [
  // Root
  o("TEI", "Root element of a TEI document", ["teiHeader", "text", "facsimile", "standOff"]),
  // Header
  o("teiHeader", "TEI header containing metadata", Na),
  o("fileDesc", "File description", Aa),
  o("titleStmt", "Title statement", Ca),
  o("title", "Title of the work", m, [
    { name: "level", values: ["a", "m", "s", "j", "u"], documentation: "Bibliographic level" }
  ]),
  o("author", "Author of the work", m),
  o("editor", "Editor of the work", m, [
    { name: "role", documentation: "Role of the editor" }
  ]),
  o("respStmt", "Responsibility statement", ["resp", "name", "persName", "orgName"]),
  o("resp", "Nature of responsibility", m),
  o("publicationStmt", "Publication statement", [
    "publisher",
    "distributor",
    "authority",
    "pubPlace",
    "address",
    "date",
    "idno",
    "availability",
    "p"
  ]),
  o("publisher", "Publisher name", m),
  o("pubPlace", "Publication place", m),
  o(
    "availability",
    "Availability statement",
    ["p", "licence"],
    [
      {
        name: "status",
        values: ["free", "unknown", "restricted"],
        documentation: "Availability status"
      }
    ]
  ),
  o(
    "licence",
    "Licence information",
    ["p"],
    [{ name: "target", documentation: "URL of the licence" }]
  ),
  o("sourceDesc", "Source description", [
    "p",
    "bibl",
    "biblStruct",
    "biblFull",
    "listBibl",
    "msDesc",
    "listWit"
  ]),
  o("encodingDesc", "Encoding description", [
    "projectDesc",
    "editorialDecl",
    "tagsDecl",
    "classDecl",
    "appInfo",
    "p"
  ]),
  o("profileDesc", "Profile description", [
    "creation",
    "langUsage",
    "textClass",
    "correspDesc",
    "settingDesc",
    "particDesc",
    "abstract"
  ]),
  o("revisionDesc", "Revision description", ["change", "listChange"]),
  o("change", "A change record", m, [
    { name: "when", documentation: "Date of change" },
    { name: "who", documentation: "Person responsible" }
  ]),
  o("idno", "Identifier", m, [
    { name: "type", documentation: "Type of identifier (e.g. ISBN, DOI, URL)" }
  ]),
  // Text structure
  o("text", "Text body container", ["front", "body", "back", "group"]),
  o("front", "Front matter", ["titlePage", ...at]),
  o("body", "Document body", at),
  o("back", "Back matter", at),
  o("group", "Group of texts", ["text", "group"]),
  o("div", "Text division", at, [
    { name: "type", documentation: "Type (e.g. chapter, section, act, scene)" }
  ]),
  o("head", "Heading", m),
  o("p", "Paragraph", m),
  o("ab", "Anonymous block", m),
  o("trailer", "Closing formula at end of division", m),
  o("closer", "Closing group (e.g. at end of letter)", [
    "salute",
    "signed",
    "dateline",
    "p",
    ...m
  ]),
  o("opener", "Opening group (e.g. at start of letter)", [
    "salute",
    "signed",
    "dateline",
    "p",
    ...m
  ]),
  o("salute", "Salutation", m),
  o("signed", "Signature", m),
  o("dateline", "Dateline", m),
  // Poetry
  o(
    "lg",
    "Line group (stanza)",
    ["l", "lg", "head", "trailer", "pb", "lb"],
    [
      { name: "type", documentation: "Type (e.g. stanza, couplet, tercet)" },
      { name: "rhyme", documentation: "Rhyme scheme" },
      { name: "met", documentation: "Metre" }
    ]
  ),
  o("l", "Verse line", m, [
    { name: "met", documentation: "Metre" },
    { name: "rhyme", documentation: "Rhyme label" },
    { name: "part", values: ["I", "M", "F", "N", "Y"], documentation: "Part of metrical line" }
  ]),
  // Drama
  o(
    "sp",
    "Speech",
    ["speaker", "p", "lg", "l", "ab", "stage", "note"],
    [{ name: "who", documentation: "Speaker identifier" }]
  ),
  o("speaker", "Speaker name", m),
  o("stage", "Stage direction", m, [
    { name: "type", documentation: "Type (e.g. entrance, exit, setting, delivery, business)" }
  ]),
  o("castList", "Cast list", ["castItem", "castGroup", "head"]),
  o("castItem", "Cast list item", ["role", "roleDesc", "actor"]),
  o("role", "Role name", m),
  o("roleDesc", "Role description", m),
  // Highlighting & emphasis
  o("hi", "Highlighted text", m, [
    { name: "rend", documentation: "Rendition (e.g. italic, bold, sup, sub)" }
  ]),
  o("emph", "Emphasized text", m),
  // Names & entities
  o("name", "Name", m, [
    { name: "type", documentation: "Type (e.g. person, place, org)" },
    { name: "ref", documentation: "Reference to authority record" }
  ]),
  o(
    "persName",
    "Personal name",
    [...m, "forename", "surname", "genName", "roleName", "addName", "nameLink"],
    [{ name: "ref", documentation: "Reference to person record" }]
  ),
  o("forename", "Forename", m),
  o("surname", "Surname", m),
  o(
    "placeName",
    "Place name",
    [...m, "settlement", "region", "country", "bloc", "geogName"],
    [{ name: "ref", documentation: "Reference to place record" }]
  ),
  o("settlement", "Settlement name", m),
  o("region", "Region name", m),
  o("country", "Country name", m),
  o("orgName", "Organization name", m, [
    { name: "ref", documentation: "Reference to org record" }
  ]),
  o("rs", "Referring string", m, [
    { name: "type", documentation: "Type of referent" },
    { name: "ref", documentation: "Reference" },
    { name: "key", documentation: "Key for referent" }
  ]),
  // Dates & numbers
  o("date", "Date", m, [
    { name: "when", documentation: "Normalized date (ISO 8601)" },
    { name: "notBefore", documentation: "Earliest possible date" },
    { name: "notAfter", documentation: "Latest possible date" },
    { name: "from", documentation: "Start of date range" },
    { name: "to", documentation: "End of date range" },
    { name: "calendar", documentation: "Calendar system" }
  ]),
  o("num", "Number", m, [
    { name: "value", documentation: "Numeric value" },
    { name: "type", documentation: "Type (cardinal, ordinal, fraction, percentage)" }
  ]),
  o("measure", "Measurement", m, [
    { name: "quantity", documentation: "Numeric quantity" },
    { name: "unit", documentation: "Unit of measurement" },
    { name: "commodity", documentation: "Commodity being measured" }
  ]),
  // Quotation & citation
  o("q", "Quoted text", m, [
    { name: "who", documentation: "Speaker" },
    { name: "type", documentation: "Type (spoken, written, thought)" }
  ]),
  o("quote", "Block quotation", [...m, "p", "lg", "l"]),
  o("cit", "Citation (quote + reference)", ["quote", "bibl", "ref", "q"]),
  o("bibl", "Bibliographic reference", [
    ...m,
    "author",
    "editor",
    "title",
    "date",
    "publisher",
    "pubPlace",
    "idno"
  ]),
  // Terms & glosses
  o("foreign", "Foreign word", m, [
    { name: "xml:lang", documentation: "Language of the foreign text" }
  ]),
  o("term", "Technical term", m, [
    { name: "ref", documentation: "Reference to definition" }
  ]),
  o("gloss", "Gloss or explanation", m),
  o("soCalled", "So-called", m),
  o("mentioned", "Mentioned word", m),
  // Editorial
  o("abbr", "Abbreviation", m),
  o("expan", "Expansion of abbreviation", m),
  o("choice", "Editorial choice", ["abbr", "expan", "orig", "reg", "sic", "corr", "seg"]),
  o("orig", "Original form", m),
  o("reg", "Regularized form", m),
  o("sic", "Apparent error in source", m),
  o("corr", "Correction", m),
  o("add", "Addition", m, [
    { name: "place", documentation: "Place of addition (above, below, inline, margin)" }
  ]),
  o("del", "Deletion", m, [
    { name: "rend", documentation: "How rendered (strikethrough, overwritten, erased)" }
  ]),
  o("subst", "Substitution", ["add", "del"]),
  o("supplied", "Supplied text", m, [
    { name: "reason", documentation: "Reason for supplying (damage, omitted, illegible)" }
  ]),
  o("unclear", "Unclear text", m, [
    { name: "reason", documentation: "Reason text is unclear" },
    { name: "cert", values: ["high", "medium", "low"], documentation: "Certainty" }
  ]),
  o(
    "gap",
    "Omission or gap",
    [],
    [
      { name: "reason", documentation: "Reason for gap (damage, illegible, sampling)" },
      { name: "extent", documentation: "Size of gap" },
      { name: "unit", documentation: "Unit (chars, words, lines, pages)" },
      { name: "quantity", documentation: "Number of units" }
    ]
  ),
  // References & links
  o("ref", "Reference or link", m, [
    { name: "target", documentation: "Target URL or pointer" },
    { name: "type", documentation: "Type of reference" }
  ]),
  o(
    "ptr",
    "Pointer",
    [],
    [
      { name: "target", documentation: "Target URL or pointer" },
      { name: "type", documentation: "Type of pointer" }
    ]
  ),
  o(
    "note",
    "Note or annotation",
    [...m, "p"],
    [
      { name: "place", documentation: "Where the note appears (foot, end, margin, inline)" },
      { name: "type", documentation: "Type of note" },
      { name: "target", documentation: "What the note is about" },
      { name: "anchored", values: ["true", "false"], documentation: "Whether anchored" }
    ]
  ),
  o("anchor", "Anchor point", []),
  // Lists
  o(
    "list",
    "List",
    ["item", "head", "label", "pb", "lb"],
    [{ name: "type", documentation: "Type (ordered, bulleted, gloss, simple)" }]
  ),
  o("item", "List item", [...m, "p", "list"]),
  o("label", "Label", m),
  // Tables
  o(
    "table",
    "Table",
    ["row", "head"],
    [
      { name: "rows", documentation: "Number of rows" },
      { name: "cols", documentation: "Number of columns" }
    ]
  ),
  o(
    "row",
    "Table row",
    ["cell"],
    [{ name: "role", values: ["label", "data"], documentation: "Role of row" }]
  ),
  o("cell", "Table cell", m, [
    { name: "role", values: ["label", "data"], documentation: "Role of cell" },
    { name: "rows", documentation: "Row span" },
    { name: "cols", documentation: "Column span" }
  ]),
  // Figures & graphics
  o(
    "figure",
    "Figure",
    ["graphic", "head", "figDesc", "p"],
    [{ name: "type", documentation: "Type of figure" }]
  ),
  o(
    "graphic",
    "Graphic",
    [],
    [
      { name: "url", documentation: "URL of the image" },
      { name: "width", documentation: "Width" },
      { name: "height", documentation: "Height" },
      { name: "mimeType", documentation: "MIME type" }
    ]
  ),
  o("figDesc", "Figure description", m),
  // Milestones
  o(
    "pb",
    "Page break",
    [],
    [
      { name: "n", documentation: "Page number" },
      { name: "facs", documentation: "Facsimile reference" }
    ]
  ),
  o("lb", "Line break", [], [{ name: "n", documentation: "Line number" }]),
  o("cb", "Column break", [], [{ name: "n", documentation: "Column number" }]),
  o(
    "milestone",
    "Milestone",
    [],
    [
      { name: "unit", documentation: "Type of section" },
      { name: "n", documentation: "Number" }
    ]
  ),
  // Segments
  o("seg", "Arbitrary segment", m, [
    { name: "type", documentation: "Type of segment" },
    { name: "function", documentation: "Function" }
  ]),
  o("fw", "Forme work (header/footer)", m, [
    { name: "type", documentation: "Type (header, footer, pageNum, sig, catch)" },
    { name: "place", documentation: "Where it appears" }
  ]),
  // Critical apparatus
  o("app", "Apparatus entry", ["lem", "rdg", "rdgGrp", "note", "witDetail"]),
  o("lem", "Lemma (base text reading)", m, [
    { name: "wit", documentation: "Witness(es)" }
  ]),
  o("rdg", "Reading (variant)", m, [
    { name: "wit", documentation: "Witness(es)" },
    { name: "type", documentation: "Type of variant" }
  ]),
  o("witDetail", "Witness detail", m, [
    { name: "wit", documentation: "Witness" },
    { name: "target", documentation: "Target reading" }
  ]),
  // Manuscript description (simplified)
  o("msDesc", "Manuscript description", [
    "msIdentifier",
    "head",
    "p",
    "msContents",
    "physDesc",
    "history",
    "additional"
  ]),
  o("msIdentifier", "Manuscript identifier", [
    "settlement",
    "institution",
    "repository",
    "collection",
    "idno",
    "altIdentifier",
    "msName"
  ])
], Da = [
  // Transcription
  o("facsimile", "Facsimile", ["surface", "surfaceGrp"]),
  o(
    "surface",
    "Surface",
    ["graphic", "zone"],
    [
      { name: "ulx", documentation: "Upper left x" },
      { name: "uly", documentation: "Upper left y" },
      { name: "lrx", documentation: "Lower right x" },
      { name: "lry", documentation: "Lower right y" }
    ]
  ),
  o("zone", "Zone on a surface", ["graphic", "zone"]),
  o("sourceDoc", "Source document", ["surface", "surfaceGrp"]),
  // Corpus
  o("teiCorpus", "TEI corpus", ["teiHeader", "TEI"]),
  o("particDesc", "Participant description", ["person", "personGrp", "listPerson", "p"]),
  o("settingDesc", "Setting description", ["setting", "listPlace", "p"]),
  o(
    "person",
    "Person",
    ["persName", "birth", "death", "age", "sex", "occupation", "residence", "note"],
    [
      { name: "sex", documentation: "Sex" },
      { name: "age", documentation: "Age" },
      { name: "role", documentation: "Role" }
    ]
  ),
  o("listPerson", "List of persons", ["person", "personGrp", "listPerson", "head"]),
  // Linking
  o("standOff", "Stand-off markup", [
    "listAnnotation",
    "listEvent",
    "listPerson",
    "listPlace",
    "listOrg",
    "listBibl"
  ]),
  o("listAnnotation", "List of annotations", ["annotation"]),
  o(
    "annotation",
    "Annotation",
    ["p", "note"],
    [
      { name: "target", documentation: "Target of annotation" },
      { name: "type", documentation: "Type of annotation" }
    ]
  ),
  // Correspondence
  o("correspDesc", "Correspondence description", ["correspAction", "correspContext", "note"]),
  o(
    "correspAction",
    "Correspondence action",
    ["persName", "orgName", "placeName", "date", "note"],
    [
      {
        name: "type",
        values: ["sent", "received", "forwarded", "redirected"],
        documentation: "Type of action"
      }
    ]
  ),
  // Named entities
  o("listPlace", "List of places", ["place", "listPlace", "head"]),
  o(
    "place",
    "Place",
    ["placeName", "location", "desc", "note"],
    [{ name: "type", documentation: "Type of place" }]
  ),
  o("listOrg", "List of organizations", ["org", "listOrg", "head"]),
  o(
    "org",
    "Organization",
    ["orgName", "desc", "note"],
    [{ name: "type", documentation: "Type of organization" }]
  ),
  o("listEvent", "List of events", ["event", "listEvent", "head"]),
  o(
    "event",
    "Event",
    ["label", "desc", "note"],
    [
      { name: "when", documentation: "Date of event" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  // Linguistic / analysis
  o("s", "Sentence", m, [{ name: "type", documentation: "Type of sentence" }]),
  o("w", "Word", m, [
    { name: "lemma", documentation: "Lemma form" },
    { name: "pos", documentation: "Part of speech" },
    { name: "type", documentation: "Type of word" }
  ]),
  o("c", "Character", [], [{ name: "type", documentation: "Type of character" }]),
  o(
    "pc",
    "Punctuation character",
    [],
    [
      { name: "force", values: ["strong", "weak", "inter"], documentation: "Boundary strength" },
      { name: "unit", documentation: "Unit delimited" },
      { name: "pre", values: ["true", "false"], documentation: "Precedes its unit" }
    ]
  ),
  o("cl", "Clause", m, [{ name: "type", documentation: "Type of clause" }]),
  o("phr", "Phrase", m, [
    { name: "type", documentation: "Type of phrase" },
    { name: "function", documentation: "Grammatical function" }
  ]),
  o("span", "Span of text with annotation", m, [
    { name: "from", documentation: "Start point" },
    { name: "to", documentation: "End point" },
    { name: "type", documentation: "Type of annotation" }
  ]),
  o(
    "interp",
    "Interpretive annotation",
    ["p", "desc"],
    [
      { name: "type", documentation: "Type of interpretation" },
      { name: "inst", documentation: "Instance pointer" }
    ]
  ),
  o(
    "interpGrp",
    "Group of interpretations",
    ["interp", "interpGrp"],
    [{ name: "type", documentation: "Type of interpretation group" }]
  ),
  // Transcription (additional)
  o(
    "handShift",
    "Hand shift",
    [],
    [
      { name: "new", documentation: "New hand" },
      { name: "medium", documentation: "Writing medium" }
    ]
  ),
  o("damage", "Damaged text", m, [
    { name: "type", documentation: "Type of damage" },
    { name: "degree", documentation: "Degree of damage" },
    { name: "agent", documentation: "Cause of damage" }
  ]),
  o("surplus", "Surplus text", m, [
    { name: "reason", documentation: "Reason text is surplus" }
  ]),
  // Dictionaries
  o("entry", "Dictionary entry", ["form", "gramGrp", "sense", "etym", "note", "re"]),
  o(
    "form",
    "Form of a word",
    ["orth", "pron", "hyph", "syll", "stress"],
    [
      {
        name: "type",
        values: ["lemma", "variant", "compound", "derivative", "inflected"],
        documentation: "Form type"
      }
    ]
  ),
  o("orth", "Orthographic form", m),
  o("sense", "Sense of a word", ["def", "cit", "note", "sense", "usg", "xr"]),
  o("def", "Definition", m),
  // Title page (for prose template)
  o("titlePage", "Title page", [
    "docTitle",
    "byline",
    "docAuthor",
    "docEdition",
    "docImprint",
    "docDate",
    "epigraph",
    "figure"
  ]),
  o("docTitle", "Document title on title page", ["titlePart"]),
  o("titlePart", "Part of a title", m, [
    {
      name: "type",
      values: ["main", "sub", "alt", "short", "desc"],
      documentation: "Type of title part"
    }
  ]),
  o("docAuthor", "Author on title page", m),
  o("docDate", "Date on title page", m, [
    { name: "when", documentation: "Normalized date" }
  ])
], Ia = [
  // Core manuscript content
  o("msContents", "Intellectual content of manuscript", [
    "summary",
    "msItem",
    "msItemStruct",
    "textLang",
    "p"
  ]),
  o(
    "msItem",
    "Individual work in manuscript",
    [
      "locus",
      "locusGrp",
      "author",
      "respStmt",
      "title",
      "rubric",
      "incipit",
      "quote",
      "explicit",
      "finalRubric",
      "colophon",
      "decoNote",
      "listBibl",
      "bibl",
      "filiation",
      "note",
      "textLang",
      "msItem"
    ],
    [
      { name: "class", documentation: "Classification of the item" },
      {
        name: "defective",
        values: ["true", "false", "unknown"],
        documentation: "Whether the item is defective"
      }
    ]
  ),
  o("msItemStruct", "Structured description of a manuscript item", [
    "locus",
    "author",
    "title",
    "rubric",
    "incipit",
    "explicit",
    "finalRubric",
    "colophon",
    "note",
    "textLang",
    "filiation",
    "listBibl"
  ]),
  o("summary", "Overview of the intellectual content", m),
  o("incipit", "Opening words of a text", m, [
    {
      name: "defective",
      values: ["true", "false", "unknown"],
      documentation: "Whether the incipit is defective"
    }
  ]),
  o("explicit", "Closing words of a text", m, [
    {
      name: "defective",
      values: ["true", "false", "unknown"],
      documentation: "Whether the explicit is defective"
    }
  ]),
  o("rubric", "Title or heading as given in the manuscript", m),
  o("finalRubric", "Final title or colophon", m),
  o("colophon", "Colophon of a manuscript", m),
  o("filiation", "Information about the manuscript's place in a stemma", m),
  o("locus", "Reference to a location in a manuscript", m, [
    { name: "from", documentation: "Starting folio/page" },
    { name: "to", documentation: "Ending folio/page" },
    { name: "scheme", documentation: "Foliation scheme" }
  ]),
  o("locusGrp", "Group of loci", ["locus"]),
  o("textLang", "Languages and writing systems of the intellectual content", m, [
    { name: "mainLang", documentation: "Principal language" },
    { name: "otherLangs", documentation: "Other languages" }
  ]),
  // Physical description
  o("physDesc", "Physical description of the manuscript", [
    "p",
    "objectDesc",
    "handDesc",
    "scriptDesc",
    "typeDesc",
    "decoDesc",
    "additions",
    "bindingDesc",
    "sealDesc",
    "accMat",
    "musicNotation"
  ]),
  o(
    "objectDesc",
    "Description of the physical components",
    ["p", "supportDesc", "layoutDesc"],
    [{ name: "form", documentation: "Form of the object (codex, scroll, etc.)" }]
  ),
  o(
    "supportDesc",
    "Description of the materials",
    ["p", "support", "extent", "foliation", "collation", "condition"],
    [{ name: "material", documentation: "Material (parchment, paper, etc.)" }]
  ),
  o("support", "Description of the physical support", ["p", "material", "watermark"]),
  o("material", "Material of the support", m),
  o("watermark", "Watermark description", m),
  o("extent", "Size or extent of the manuscript", ["measure", "dimensions", "p"]),
  o(
    "dimensions",
    "Dimensions of the object",
    ["height", "width", "depth", "dim"],
    [
      { name: "type", documentation: "What is measured (leaf, written, binding)" },
      { name: "unit", documentation: "Unit of measurement" }
    ]
  ),
  o("height", "Height", m, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  o("width", "Width", m, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  o("depth", "Depth", m, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  o("dim", "Single dimension", m, [
    { name: "type", documentation: "Type of dimension" }
  ]),
  o("foliation", "Description of the foliation scheme", m),
  o("collation", "Description of the quire structure", [
    "p",
    "formula",
    "catchwords",
    "signatures"
  ]),
  o("formula", "Collation formula", m),
  o("catchwords", "Description of catchwords", m),
  o("signatures", "Description of quire signatures", m),
  o("condition", "Physical condition of the manuscript", ["p"]),
  o("layoutDesc", "Description of the layout", ["layout", "p", "summary"]),
  o(
    "layout",
    "Description of a single layout scheme",
    ["p"],
    [
      { name: "columns", documentation: "Number of columns" },
      { name: "writtenLines", documentation: "Number of written lines" },
      { name: "ruledLines", documentation: "Number of ruled lines" }
    ]
  ),
  // Hand and script description
  o(
    "handDesc",
    "Description of hands used in the manuscript",
    ["handNote", "p", "summary"],
    [{ name: "hands", documentation: "Number of hands" }]
  ),
  o(
    "handNote",
    "Description of a particular hand",
    ["p", "persName", "locus"],
    [
      { name: "scribe", documentation: "Identifier of the scribe" },
      { name: "script", documentation: "Type of script" },
      { name: "medium", documentation: "Writing medium" },
      { name: "scope", values: ["sole", "major", "minor"], documentation: "Extent of the hand" }
    ]
  ),
  o("scriptDesc", "Description of scripts used", ["scriptNote", "p", "summary"]),
  o(
    "scriptNote",
    "Description of a particular script",
    ["p"],
    [{ name: "script", documentation: "Type of script" }]
  ),
  o("typeDesc", "Description of types used", ["typeNote", "p", "summary"]),
  o("typeNote", "Description of a particular type", ["p"]),
  // Decoration
  o("decoDesc", "Description of decorative components", ["decoNote", "p", "summary"]),
  o(
    "decoNote",
    "Description of a decorative component",
    ["p", "list"],
    [{ name: "type", documentation: "Type of decoration" }]
  ),
  // Additions and binding
  o("additions", "Later additions to the manuscript", ["p", "list"]),
  o("bindingDesc", "Description of the binding", ["binding", "p", "condition", "decoNote"]),
  o(
    "binding",
    "Description of a single binding",
    ["p", "condition", "decoNote"],
    [
      {
        name: "contemporary",
        values: ["true", "false", "unknown"],
        documentation: "Whether binding is contemporary"
      }
    ]
  ),
  o("sealDesc", "Description of seals", ["seal", "p", "decoNote"]),
  o(
    "seal",
    "Description of a single seal",
    ["p", "decoNote"],
    [
      { name: "type", documentation: "Type of seal" },
      {
        name: "contemporary",
        values: ["true", "false", "unknown"],
        documentation: "Whether seal is contemporary"
      }
    ]
  ),
  o("accMat", "Accompanying material", ["p", "list"]),
  o("musicNotation", "Description of musical notation", ["p", "term"]),
  // History
  o("history", "History of the manuscript", [
    "p",
    "summary",
    "origin",
    "provenance",
    "acquisition"
  ]),
  o("origin", "Origin of the manuscript", ["p", "origPlace", "origDate"]),
  o("origPlace", "Place of origin", m, [
    { name: "ref", documentation: "Reference to a place authority" }
  ]),
  o("origDate", "Date of origin", m, [
    { name: "when", documentation: "Normalized date" },
    { name: "notBefore", documentation: "Earliest possible date" },
    { name: "notAfter", documentation: "Latest possible date" }
  ]),
  o(
    "provenance",
    "Provenance record",
    ["p"],
    [
      { name: "when", documentation: "Date of this provenance event" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  o(
    "acquisition",
    "Acquisition of the manuscript",
    ["p"],
    [
      { name: "when", documentation: "Date of acquisition" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  // Additional information
  o("additional", "Additional information", ["p", "adminInfo", "surrogates", "listBibl"]),
  o("adminInfo", "Administrative information", [
    "p",
    "recordHist",
    "availability",
    "custodialHist",
    "note"
  ]),
  o("recordHist", "Record history", ["p", "source", "change"]),
  o("custodialHist", "Custodial history", ["custEvent", "p"]),
  o(
    "custEvent",
    "Custodial event",
    ["p"],
    [
      { name: "type", documentation: "Type of event" },
      { name: "when", documentation: "Date of event" }
    ]
  ),
  o("surrogates", "Information about surrogates", ["p", "bibl", "listBibl"]),
  // Identifier extensions
  o("institution", "Institution holding the manuscript", m),
  o("repository", "Repository holding the manuscript", m),
  o("collection", "Collection containing the manuscript", m),
  o(
    "altIdentifier",
    "Alternative identifier",
    ["settlement", "institution", "repository", "collection", "idno", "note"],
    [{ name: "type", documentation: "Type of identifier" }]
  ),
  o("msName", "Alternative name for the manuscript", m),
  // Bibliographic extensions
  o("listBibl", "List of bibliographic references", ["bibl", "biblStruct", "listBibl", "head"]),
  o("biblStruct", "Structured bibliographic reference", [
    "analytic",
    "monogr",
    "series",
    "note",
    "idno",
    "relatedItem"
  ]),
  o("analytic", "Analytic level (article, chapter)", [
    "author",
    "editor",
    "respStmt",
    "title",
    "date",
    "idno"
  ]),
  o("monogr", "Monographic level (book, journal)", [
    "author",
    "editor",
    "respStmt",
    "title",
    "edition",
    "imprint",
    "biblScope",
    "extent",
    "idno"
  ]),
  o("series", "Series statement", ["title", "biblScope", "idno", "respStmt", "editor"]),
  o("imprint", "Publication information", ["publisher", "pubPlace", "date", "biblScope"]),
  o("biblScope", "Scope of bibliographic reference", m, [
    { name: "unit", documentation: "Unit (page, volume, issue)" },
    { name: "from", documentation: "Starting value" },
    { name: "to", documentation: "Ending value" }
  ]),
  o("edition", "Edition statement", m),
  o("biblFull", "Full bibliographic description", [
    "titleStmt",
    "editionStmt",
    "extent",
    "publicationStmt",
    "seriesStmt",
    "notesStmt",
    "sourceDesc"
  ]),
  o(
    "relatedItem",
    "Related item",
    ["bibl", "biblStruct", "biblFull", "p"],
    [
      { name: "type", documentation: "Type of relationship" },
      { name: "target", documentation: "Target of relationship" }
    ]
  )
], ja = [
  // Abstract and creation
  o("abstract", "Summary of the content", ["p", ...m]),
  o("creation", "Information about creation", [
    "date",
    "placeName",
    "persName",
    "p",
    ...m
  ]),
  // Language usage
  o("langUsage", "Languages used in the text", ["language", "p"]),
  o("language", "Language used", m, [
    { name: "ident", documentation: "Language code" },
    { name: "usage", documentation: "Approximate percentage" }
  ]),
  // Text classification
  o("textClass", "Text classification", ["keywords", "classCode", "catRef"]),
  o(
    "keywords",
    "Keywords",
    ["term", "list"],
    [{ name: "scheme", documentation: "Scheme of keywords" }]
  ),
  o("classCode", "Classification code", m, [
    { name: "scheme", documentation: "Classification scheme" }
  ]),
  o(
    "catRef",
    "Category reference",
    [],
    [
      { name: "target", documentation: "Target category" },
      { name: "scheme", documentation: "Classification scheme" }
    ]
  ),
  o("taxonomy", "Taxonomy definition", ["category", "taxonomy", "desc", "bibl"]),
  o(
    "category",
    "Category in a taxonomy",
    ["catDesc", "category"],
    [{ name: "xml:id", documentation: "Category identifier" }]
  ),
  o("catDesc", "Category description", m),
  o("classDecl", "Classification declarations", ["taxonomy"]),
  // Tags declaration
  o("tagsDecl", "Tags declaration", ["rendition", "namespace", "tagUsage"]),
  o(
    "tagUsage",
    "Usage information for an element",
    [],
    [
      { name: "gi", documentation: "Generic identifier (element name)" },
      { name: "occurs", documentation: "Number of occurrences" }
    ]
  ),
  o("rendition", "Rendition information", m, [
    { name: "xml:id", documentation: "Rendition identifier" },
    { name: "scheme", documentation: "Rendition scheme (css, xslfo)" },
    { name: "scope", documentation: "Scope (selector)" }
  ]),
  o(
    "namespace",
    "Namespace declaration",
    ["tagUsage"],
    [{ name: "name", documentation: "Namespace URI" }]
  ),
  // References declaration
  o("refsDecl", "References declaration", ["cRefPattern", "refState", "p"]),
  o(
    "cRefPattern",
    "Canonical reference pattern",
    ["p"],
    [
      { name: "matchPattern", documentation: "Regex to match" },
      { name: "replacementPattern", documentation: "Replacement XPath" }
    ]
  ),
  o(
    "refState",
    "Reference state",
    [],
    [
      { name: "unit", documentation: "Unit of reference" },
      { name: "length", documentation: "Length in characters" },
      { name: "delim", documentation: "Delimiter" }
    ]
  ),
  // Project description
  o("projectDesc", "Project description", ["p"]),
  o("samplingDecl", "Sampling declaration", ["p"]),
  // Editorial declaration
  o("editorialDecl", "Editorial declaration", [
    "p",
    "correction",
    "normalization",
    "quotation",
    "hyphenation",
    "segmentation",
    "stdVals",
    "interpretation",
    "punctuation"
  ]),
  o(
    "correction",
    "Correction principles",
    ["p"],
    [
      {
        name: "status",
        values: ["high", "medium", "low", "unknown"],
        documentation: "Correction status"
      },
      { name: "method", values: ["silent", "markup"], documentation: "Correction method" }
    ]
  ),
  o(
    "normalization",
    "Normalization principles",
    ["p"],
    [
      { name: "method", values: ["silent", "markup"], documentation: "Normalization method" },
      { name: "source", documentation: "Authority for normalization" }
    ]
  ),
  o(
    "quotation",
    "Quotation handling",
    ["p"],
    [{ name: "marks", values: ["none", "some", "all"], documentation: "Quotation marks handling" }]
  ),
  o(
    "hyphenation",
    "Hyphenation handling",
    ["p"],
    [
      {
        name: "eol",
        values: ["all", "some", "none", "hard"],
        documentation: "End-of-line hyphenation"
      }
    ]
  ),
  o("segmentation", "Segmentation principles", ["p"]),
  o("stdVals", "Standard values", ["p"]),
  o("interpretation", "Interpretation principles", ["p"]),
  o(
    "punctuation",
    "Punctuation handling",
    ["p"],
    [
      { name: "marks", values: ["none", "some", "all"], documentation: "Punctuation handling" },
      { name: "placement", values: ["internal", "external"], documentation: "Placement" }
    ]
  ),
  // Application info
  o("appInfo", "Application information", ["application"]),
  o(
    "application",
    "Application used",
    ["label", "p"],
    [
      { name: "ident", documentation: "Application identifier" },
      { name: "version", documentation: "Version number" },
      { name: "when", documentation: "Date used" }
    ]
  ),
  // XenoData
  o("xenoData", "Non-TEI metadata", m),
  // Statement groups
  o("editionStmt", "Edition statement", ["edition", "p", "respStmt"]),
  o("seriesStmt", "Series statement", ["title", "idno", "respStmt", "biblScope", "p"]),
  o("notesStmt", "Notes statement", ["note", "relatedItem"]),
  // Misc header elements
  o("funder", "Funding body", m, [
    { name: "ref", documentation: "Reference to funder record" }
  ]),
  o("principal", "Principal researcher", m, [
    { name: "ref", documentation: "Reference to person record" }
  ]),
  o("sponsor", "Sponsoring organization", m, [
    { name: "ref", documentation: "Reference to org record" }
  ]),
  o("authority", "Release authority", m),
  o("distributor", "Distributor", m),
  o("address", "Postal or electronic address", [
    "addrLine",
    "street",
    "postCode",
    "postBox",
    "settlement",
    "region",
    "country",
    "name"
  ]),
  o("addrLine", "Address line", m),
  o("street", "Street address", m),
  o("postCode", "Postal code", m),
  o("postBox", "Post office box", m)
], La = [
  // Person components
  o(
    "birth",
    "Birth information",
    ["date", "placeName", "p", ...m],
    [
      { name: "when", documentation: "Date of birth" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  o(
    "death",
    "Death information",
    ["date", "placeName", "p", ...m],
    [
      { name: "when", documentation: "Date of death" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  o(
    "floruit",
    "Floruit period",
    ["date", "p", ...m],
    [
      { name: "when", documentation: "Floruit date" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  o(
    "residence",
    "Place of residence",
    ["placeName", "p", ...m],
    [
      { name: "from", documentation: "Start of residence" },
      { name: "to", documentation: "End of residence" }
    ]
  ),
  o(
    "affiliation",
    "Organizational affiliation",
    ["orgName", "p", ...m],
    [
      { name: "from", documentation: "Start of affiliation" },
      { name: "to", documentation: "End of affiliation" }
    ]
  ),
  o(
    "education",
    "Education information",
    ["p", ...m],
    [
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  o("faith", "Religious faith", ["p", ...m]),
  o("langKnowledge", "Language knowledge", ["langKnown", "p"]),
  o("langKnown", "Known language", m, [
    { name: "tag", documentation: "Language tag" },
    { name: "level", documentation: "Proficiency level" }
  ]),
  o(
    "nationality",
    "Nationality",
    ["p", ...m],
    [
      { name: "key", documentation: "Nationality code" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  o(
    "occupation",
    "Occupation",
    ["p", ...m],
    [
      { name: "scheme", documentation: "Occupation scheme" },
      { name: "code", documentation: "Occupation code" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  o("sex", "Sex", m, [{ name: "value", documentation: "Sex value" }]),
  o("age", "Age", m, [{ name: "value", documentation: "Numeric age" }]),
  o(
    "socecStatus",
    "Socio-economic status",
    ["p", ...m],
    [
      { name: "scheme", documentation: "Status scheme" },
      { name: "code", documentation: "Status code" }
    ]
  ),
  o(
    "trait",
    "Trait or characteristic",
    ["p", "label", "desc"],
    [{ name: "type", documentation: "Type of trait" }]
  ),
  o(
    "state",
    "State or status",
    ["p", "label", "desc"],
    [
      { name: "type", documentation: "Type of state" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  // Person name components
  o("genName", "Generational component (Jr., III)", m),
  o("roleName", "Role or position", m, [
    { name: "type", documentation: "Type of role" }
  ]),
  o("addName", "Additional name", m, [
    { name: "type", documentation: "Type of additional name" }
  ]),
  o("nameLink", "Connecting element in a name", m),
  // Groups
  o(
    "personGrp",
    "Group of persons",
    ["persName", "occupation", "sex", "age", "p"],
    [
      { name: "role", documentation: "Role of the group" },
      { name: "sex", documentation: "Predominant sex" },
      { name: "size", documentation: "Size of group" }
    ]
  ),
  // Place components
  o("location", "Location of a place", [
    "geo",
    "address",
    "placeName",
    "country",
    "region",
    "settlement",
    "p"
  ]),
  o("geo", "Geographic coordinates", m, [
    { name: "decls", documentation: "Coordinate reference system" }
  ]),
  o("bloc", "Bloc or supranational grouping", m),
  o("geogName", "Geographic name", m, [
    { name: "type", documentation: "Type of geographic feature" }
  ]),
  o("geogFeat", "Geographic feature", m),
  o("climate", "Climate description", ["p", "ab"]),
  o("terrain", "Terrain description", ["p", "ab"]),
  o(
    "population",
    "Population information",
    ["p", "ab"],
    [
      { name: "when", documentation: "Date of population count" },
      { name: "quantity", documentation: "Population number" }
    ]
  ),
  // Relations
  o(
    "relation",
    "Relationship between entities",
    [],
    [
      { name: "type", documentation: "Type of relation" },
      { name: "name", documentation: "Name of relation" },
      { name: "active", documentation: "Active participant" },
      { name: "passive", documentation: "Passive participant" },
      { name: "mutual", documentation: "Mutual participants" }
    ]
  ),
  o(
    "relationGrp",
    "Group of relations",
    ["relation", "relationGrp", "desc"],
    [{ name: "type", documentation: "Type of relation group" }]
  ),
  o("listRelation", "List of relations", [
    "relation",
    "relationGrp",
    "listRelation",
    "head",
    "desc"
  ]),
  // Event description
  o("desc", "Description", m),
  // Setting
  o("setting", "Setting description", [
    "p",
    "name",
    "placeName",
    "date",
    "time",
    "locale",
    "activity"
  ]),
  o("time", "Time reference", m, [{ name: "when", documentation: "Normalized time" }]),
  o("locale", "Locale description", m),
  o("activity", "Activity description", m)
], Ra = [
  // Witness list
  o("listWit", "List of witnesses", ["witness", "listWit", "head"]),
  o(
    "witness",
    "Witness description",
    ["bibl", "biblStruct", "msDesc", "p", ...m],
    [{ name: "xml:id", documentation: 'Witness identifier (e.g., "A", "B")' }]
  ),
  // Apparatus extensions
  o(
    "rdgGrp",
    "Group of readings",
    ["rdg", "rdgGrp", "note"],
    [{ name: "type", documentation: "Type of reading group" }]
  ),
  o("lacunaStart", "Start of lacuna", [], [{ name: "wit", documentation: "Witness(es)" }]),
  o("lacunaEnd", "End of lacuna", [], [{ name: "wit", documentation: "Witness(es)" }]),
  o("witStart", "Start of witness reading", [], [{ name: "wit", documentation: "Witness" }]),
  o("witEnd", "End of witness reading", [], [{ name: "wit", documentation: "Witness" }]),
  o(
    "variantEncoding",
    "Variant encoding method",
    [],
    [
      {
        name: "method",
        values: ["location-referenced", "double-end-point", "parallel-segmentation"],
        documentation: "Encoding method"
      },
      {
        name: "location",
        values: ["internal", "external"],
        documentation: "Location of apparatus"
      }
    ]
  )
], Oa = [
  o(
    "link",
    "Association between elements",
    [],
    [
      { name: "targets", documentation: "Target elements" },
      { name: "type", documentation: "Type of link" }
    ]
  ),
  o(
    "linkGrp",
    "Group of links",
    ["link", "linkGrp"],
    [{ name: "type", documentation: "Type of link group" }]
  ),
  o(
    "join",
    "Join elements",
    [],
    [
      { name: "targets", documentation: "Target elements to join" },
      { name: "result", documentation: "Result element type" }
    ]
  ),
  o(
    "joinGrp",
    "Group of joins",
    ["join", "joinGrp"],
    [{ name: "result", documentation: "Result element type" }]
  ),
  o(
    "alt",
    "Alternation",
    [],
    [
      { name: "targets", documentation: "Alternative targets" },
      { name: "mode", values: ["excl", "incl"], documentation: "Exclusion or inclusion" },
      { name: "weights", documentation: "Weights for alternatives" }
    ]
  ),
  o(
    "altGrp",
    "Group of alternations",
    ["alt", "altGrp"],
    [{ name: "mode", values: ["excl", "incl"], documentation: "Exclusion or inclusion" }]
  ),
  o(
    "timeline",
    "Timeline",
    ["when"],
    [
      { name: "origin", documentation: "Origin point" },
      { name: "unit", documentation: "Time unit" }
    ]
  ),
  o(
    "when",
    "Point in time",
    [],
    [
      { name: "absolute", documentation: "Absolute time" },
      { name: "since", documentation: "Reference point" },
      { name: "interval", documentation: "Interval from reference" },
      { name: "unit", documentation: "Time unit" }
    ]
  )
], Pa = [
  o(
    "spanGrp",
    "Group of spans",
    ["span", "spanGrp"],
    [{ name: "type", documentation: "Type of span group" }]
  )
], za = [
  o("surfaceGrp", "Group of surfaces", ["surface", "surfaceGrp"]),
  o("line", "Line on a surface", m, [
    { name: "ulx", documentation: "Upper left x" },
    { name: "uly", documentation: "Upper left y" },
    { name: "lrx", documentation: "Lower right x" },
    { name: "lry", documentation: "Lower right y" }
  ]),
  o("path", "SVG path for zone shape", [], [{ name: "points", documentation: "SVG path data" }]),
  o(
    "mod",
    "Modification (add, del, subst)",
    ["add", "del", "unclear", ...m],
    [{ name: "type", documentation: "Type of modification" }]
  ),
  o("redo", "Reinstatement of deleted text", m, [
    { name: "target", documentation: "What is reinstated" }
  ]),
  o("undo", "Cancellation of an addition", m, [
    { name: "target", documentation: "What is undone" }
  ]),
  o("retrace", "Retracing of text", m),
  o("restore", "Restoration of text", m, [
    { name: "type", documentation: "Type of restoration" }
  ]),
  o(
    "space",
    "Significant space",
    [],
    [
      { name: "quantity", documentation: "Amount of space" },
      { name: "unit", documentation: "Unit of space" },
      { name: "dim", values: ["horizontal", "vertical"], documentation: "Direction" }
    ]
  ),
  o("metamark", "Mark in the source not part of content", m, [
    { name: "function", documentation: "Function of metamark" },
    { name: "place", documentation: "Location of metamark" },
    { name: "target", documentation: "What it refers to" }
  ]),
  o(
    "transpose",
    "Transposition of elements",
    ["ptr"],
    [{ name: "type", documentation: "Type of transposition" }]
  ),
  o("transposition", "Group of transpositions", ["transpose"]),
  o("listTranspose", "List of transpositions", ["transpose", "listTranspose"]),
  o("listChange", "List of changes", ["change", "listChange"])
], qa = [
  o("charDecl", "Character declarations", ["char", "glyph", "desc"]),
  o(
    "char",
    "Character definition",
    ["charName", "charProp", "mapping", "figure", "note", "desc"],
    [{ name: "xml:id", documentation: "Character identifier" }]
  ),
  o("charName", "Character name", m),
  o("charProp", "Character property", ["unicodeName", "localName", "value"]),
  o("unicodeName", "Unicode property name", m),
  o("localName", "Local property name", m),
  o("value", "Property value", m),
  o("g", "Special character reference", m, [
    { name: "ref", documentation: "Reference to character definition" }
  ]),
  o(
    "glyph",
    "Glyph definition",
    ["glyphName", "charProp", "mapping", "figure", "note", "desc"],
    [{ name: "xml:id", documentation: "Glyph identifier" }]
  ),
  o("glyphName", "Glyph name", m),
  o("mapping", "Character mapping", m, [
    { name: "type", documentation: "Type of mapping" }
  ])
], Ma = [
  o("caesura", "Metrical pause", []),
  o("rhyme", "Rhyming element", m, [
    { name: "label", documentation: "Rhyme scheme label" },
    { name: "type", documentation: "Type of rhyme" }
  ]),
  o("metSym", "Metrical symbol", m, [
    { name: "value", documentation: "Symbol value" },
    { name: "terminal", values: ["true", "false"], documentation: "Terminal symbol" }
  ]),
  o(
    "metDecl",
    "Metrical declaration",
    ["metSym", "p"],
    [
      { name: "type", documentation: "Type of meter" },
      { name: "pattern", documentation: "Metrical pattern" }
    ]
  )
], _a = [
  o(
    "u",
    "Utterance",
    [...m, "pause", "vocal", "kinesic", "incident"],
    [
      { name: "who", documentation: "Speaker" },
      {
        name: "trans",
        values: ["smooth", "latching", "overlap", "pause"],
        documentation: "Transition type"
      }
    ]
  ),
  o(
    "pause",
    "Pause in speech",
    [],
    [
      { name: "dur", documentation: "Duration" },
      { name: "type", documentation: "Type of pause" }
    ]
  ),
  o("vocal", "Vocalization", m, [
    { name: "type", documentation: "Type (e.g., cough, laugh)" },
    { name: "who", documentation: "Who made the sound" }
  ]),
  o("kinesic", "Kinesic movement", m, [
    { name: "type", documentation: "Type of movement" },
    { name: "who", documentation: "Who made the movement" }
  ]),
  o("incident", "External event", m, [
    { name: "type", documentation: "Type of incident" }
  ]),
  o("writing", "Written material in spoken text", m, [
    { name: "type", documentation: "Type of writing" },
    { name: "who", documentation: "Who wrote it" }
  ]),
  o(
    "shift",
    "Shift in vocal quality",
    [],
    [
      { name: "feature", documentation: "Changed feature" },
      { name: "new", documentation: "New value" }
    ]
  ),
  o("broadcast", "Broadcast metadata", ["p", "bibl", "recording"]),
  o(
    "recording",
    "Recording metadata",
    ["p", "date", "respStmt", "equipment"],
    [
      { name: "type", values: ["audio", "video"], documentation: "Recording type" },
      { name: "dur", documentation: "Duration" }
    ]
  ),
  o("equipment", "Recording equipment", ["p"]),
  o("scriptStmt", "Script statement", ["p", "bibl"])
], Xa = [
  o("formula", "Mathematical formula", m, [
    { name: "notation", documentation: "Notation system (e.g., TeX, MathML)" }
  ]),
  o(
    "notatedMusic",
    "Notated music",
    ["graphic", "binaryObject", "ptr"],
    [{ name: "type", documentation: "Notation type" }]
  ),
  o(
    "binaryObject",
    "Binary data",
    [],
    [
      { name: "mimeType", documentation: "MIME type" },
      { name: "encoding", documentation: "Encoding (e.g., base64)" }
    ]
  ),
  o(
    "media",
    "Media object",
    [],
    [
      { name: "url", documentation: "URL" },
      { name: "mimeType", documentation: "MIME type" },
      { name: "width", documentation: "Width" },
      { name: "height", documentation: "Height" }
    ]
  )
];
let it = null;
function Ba() {
  return it || (it = import("./browser-chunks/teiP5Generated-BeMH88Gv.js").catch((e) => {
    throw it = null, e;
  })), it;
}
let rt = null;
async function Ga() {
  if (rt) return rt;
  const e = await Ba();
  return rt = e.TEI_P5_ELEMENTS.map((t) => ({
    name: t.name,
    documentation: t.documentation,
    children: t.children,
    attributes: e.getElementAttributes(t.name)
  })), rt;
}
const wn = { type: "empty", minOccurs: 0, maxOccurs: 0 }, Ye = (e) => e ? e.split(" ").filter(Boolean) : [];
let bt = null;
function Fa() {
  if (bt) return bt;
  const e = new Map(yn.map((r) => [r.name, r])), t = Object.keys(Ft), n = new Set(va), a = new Set(wa), i = t.map((r) => {
    const s = e.get(r), l = new Set(Ye(xa[ya[r]])), c = new Map((s?.attributes ?? []).map((g) => [g.name, g])), u = new Set(Ye(ka[Ft[r]])), d = new Set(Ye($a[r])), p = Array.from(u).map((g) => {
      const b = { ...c.get(g) ?? { name: g } };
      d.has(g) && (b.required = !0);
      const f = Ea[`${r} ${g}`];
      if (f !== void 0) {
        const $ = f.startsWith("~");
        b.values = Ye($ ? f.slice(1) : f), $ && (b.valuesTokenized = !0);
      } else b.values && (b.valuesOpen = !0);
      return b;
    }), h = n.has(r);
    return {
      name: r,
      documentation: s?.documentation || Sa[r] || void 0,
      children: Array.from(l).sort(),
      attributes: p,
      ...h ? { openContent: !0 } : { childrenComplete: !0 },
      ...a.has(r) && l.size === 0 ? { contentModel: wn } : {}
    };
  });
  return bt = i, i;
}
async function Ua() {
  const e = await Ga(), t = await import("./browser-chunks/teiAllOfficial-cX8rmLlx.js"), n = /* @__PURE__ */ new Map();
  for (const s of e)
    n.set(s.name, s);
  const a = [
    yn,
    Da,
    Ia,
    ja,
    La,
    Ra,
    Oa,
    Pa,
    za,
    qa,
    Ma,
    _a,
    Xa,
    ba
  ];
  for (const s of a)
    for (const l of s) {
      const c = n.get(l.name);
      if (c) {
        const u = Wa(l.children, c.children), d = Ha(c.attributes ?? [], l.attributes ?? []);
        n.set(l.name, {
          ...c,
          documentation: l.documentation || c.documentation,
          children: u,
          attributes: d
        });
      }
    }
  const i = new Set(t.TEI_ALL_OPEN), r = new Set(t.TEI_ALL_EMPTY);
  return Array.from(n.values()).map((s) => {
    if (i.has(s.name)) return { ...s, openContent: !0 };
    const l = t.TEI_ALL_CHILDREN[s.name];
    if (l === void 0) return s;
    const c = Ye(t.TEI_ALL_CHILD_LISTS[l]);
    return {
      ...s,
      children: c,
      childrenComplete: !0,
      ...r.has(s.name) ? { contentModel: wn } : {}
    };
  });
}
function Wa(e, t) {
  if (!(!e && !t))
    return e ? t ? [.../* @__PURE__ */ new Set([...e, ...t])] : e : t;
}
function Ha(e, t) {
  const n = new Set(e.map((i) => i.name)), a = [...e];
  for (const i of t)
    n.has(i.name) || a.push(i);
  return a;
}
const ke = {
  ANY_TYPE: 0,
  NUMBER_TYPE: 1,
  STRING_TYPE: 2,
  BOOLEAN_TYPE: 3,
  ORDERED_NODE_SNAPSHOT_TYPE: 7
}, Me = {
  ELEMENT_NODE: 1,
  TEXT_NODE: 3,
  CDATA_SECTION_NODE: 4
}, Va = 4;
function Ya() {
  let e;
  return {
    name: "browser",
    parseXml: (t) => new DOMParser().parseFromString(t, "application/xml"),
    serializeXml: (t) => new XMLSerializer().serializeToString(t),
    evaluateXPath1: (t, n, a, i, r) => t.evaluate(n, a, i, r, null),
    compilesXPath1(t, n) {
      if (typeof document > "u" || typeof document.createExpression != "function")
        return null;
      const a = (i, r) => {
        try {
          return document.createExpression(i, r), !0;
        } catch {
          return !1;
        }
      };
      if (e === void 0) {
        const i = (r) => r === "tei" ? "http://www.tei-c.org/ns/1.0" : null;
        e = a("tei:a[@b]", i) && !a("a b", i);
      }
      return e ? a(t, n) : null;
    },
    createXPath2DomFacade: () => null
  };
}
let xt = null;
function et() {
  return xt || (xt = Ya()), xt;
}
function he(e) {
  return et().parseXml(e);
}
function we(e) {
  return e.getElementsByTagNameNS("*", "parsererror")[0] ?? null;
}
const de = "http://relaxng.org/ns/structure/1.0", vn = "http://www.tei-c.org/ns/1.0", Ka = 500, Za = 2e5;
let At = 0;
function Pt(e) {
  return e.size >= Ka || At <= 0 ? !1 : (At--, !0);
}
const Qa = { type: "empty", minOccurs: 0, maxOccurs: 0 };
function ft(e) {
  const t = e.getAttribute("name");
  if (t) return [t.trim()];
  let n = null;
  for (let r = 0; r < e.children.length; r++)
    if (e.children[r].namespaceURI === de) {
      n = e.children[r];
      break;
    }
  if (!n) return null;
  const a = [], i = (r) => {
    switch (r.localName) {
      case "name": {
        const s = r.textContent?.trim();
        return s && a.push(s.includes(":") ? s.slice(s.indexOf(":") + 1) : s), !0;
      }
      case "choice": {
        for (let s = 0; s < r.children.length; s++) {
          const l = r.children[s];
          if (l.namespaceURI === de && !i(l)) return !1;
        }
        return !0;
      }
      default:
        return !1;
    }
  };
  return i(n) && a.length > 0 ? a : null;
}
function kn(e) {
  return e.localName === "name" || e.localName === "anyName" || e.localName === "nsName";
}
function Ja(e) {
  const t = he(e), n = we(t);
  if (n)
    throw new Error(`RNG parse error: ${n.textContent}`);
  const a = /* @__PURE__ */ new Map(), i = t.getElementsByTagNameNS(de, "define");
  for (let c = 0; c < i.length; c++) {
    const u = i[c], d = u.getAttribute("name");
    d && a.set(d, { name: d, node: u });
  }
  const r = t.getElementsByTagNameNS(de, "element"), s = [], l = /* @__PURE__ */ new Set();
  for (let c = 0; c < r.length; c++) {
    const u = r[c], d = ft(u);
    if (!d) continue;
    const p = u.getAttribute("ns") || vn;
    for (const h of d)
      l.has(h) || (l.add(h), s.push(ei(h, p, u, a, /* @__PURE__ */ new Set())));
  }
  return s.sort((c, u) => c.name.localeCompare(u.name));
}
function ei(e, t, n, a, i) {
  At = Za;
  const r = ai(n, a, i), s = ii(n, a), l = Tn(n);
  let c = ye(n, a, /* @__PURE__ */ new Set());
  return s.open ? c?.type === "empty" && (c = void 0) : s.children.length === 0 && !s.hasText ? c = Qa : c?.type === "empty" && (c = s.hasText ? { type: "text", minOccurs: 0, maxOccurs: 1 / 0 } : void 0), {
    name: e,
    ns: t !== vn ? t : void 0,
    documentation: l,
    children: s.children,
    attributes: r,
    contentModel: c,
    childrenComplete: s.open ? void 0 : !0,
    openContent: s.open ? !0 : void 0
  };
}
function $n(e) {
  const t = [], n = e.localName === "element";
  for (let a = 0; a < e.children.length; a++) {
    const i = e.children[a];
    if (i.namespaceURI !== de) continue;
    const r = i.localName;
    r === "attribute" || r === "documentation" || r === "desc" || n && kn(i) || t.push(i);
  }
  return t;
}
function Ue(e) {
  return !e || e.type === "empty";
}
function ye(e, t, n) {
  const a = $n(e);
  if (a.length === 0)
    return;
  if (a.length === 1)
    return En(a[0], t, n);
  const i = [];
  for (const r of a) {
    const s = Sn(r, t, n);
    s && i.push(s);
  }
  if (i.length !== 0)
    return {
      type: "sequence",
      items: i,
      minOccurs: 1,
      maxOccurs: 1
    };
}
function En(e, t, n) {
  const a = e.localName;
  switch (a) {
    case "element": {
      const i = ft(e);
      return i ? {
        type: "element",
        items: i.map((r) => ({
          kind: "element",
          name: r,
          minOccurs: 1,
          maxOccurs: 1
        })),
        minOccurs: 1,
        maxOccurs: 1
      } : void 0;
    }
    case "text":
    case "data":
    case "value":
    case "list":
      return { type: "text", minOccurs: 0, maxOccurs: 1 / 0 };
    case "empty":
      return { type: "empty", minOccurs: 0, maxOccurs: 0 };
    case "choice":
    case "interleave":
    case "mixed":
    case "group": {
      const i = [];
      for (const r of $n(e)) {
        const s = Sn(r, t, n);
        s && i.push(s);
      }
      return i.length === 0 ? void 0 : {
        // <mixed> p </mixed> is shorthand for <interleave> <text/> p </interleave>
        type: a === "mixed" ? "interleave" : a,
        items: i,
        minOccurs: 1,
        maxOccurs: 1
      };
    }
    case "optional": {
      const i = ye(e, t, n);
      return i ? { ...i, minOccurs: 0, maxOccurs: i.maxOccurs === 1 / 0 ? 1 / 0 : 1 } : void 0;
    }
    case "zeroOrMore": {
      const i = ye(e, t, n);
      return i ? { ...i, minOccurs: 0, maxOccurs: 1 / 0 } : void 0;
    }
    case "oneOrMore": {
      const i = ye(e, t, n);
      return i ? { ...i, minOccurs: 1, maxOccurs: 1 / 0 } : void 0;
    }
    case "ref": {
      const i = e.getAttribute("name");
      if (i && !n.has(i) && Pt(n)) {
        const r = t.get(i);
        if (r) {
          n.add(i);
          const s = ye(r.node, t, n);
          return n.delete(i), s;
        }
      }
      return {
        type: "group",
        items: i ? [{ kind: "model", name: i, minOccurs: 1, maxOccurs: 1 }] : void 0,
        minOccurs: 1,
        maxOccurs: 1
      };
    }
    default:
      return;
  }
}
function Sn(e, t, n) {
  switch (e.localName) {
    case "element": {
      const i = ft(e);
      return i ? i.length === 1 ? { kind: "element", name: i[0], minOccurs: 1, maxOccurs: 1 } : {
        kind: "group",
        content: {
          type: "choice",
          items: i.map((r) => ({
            kind: "element",
            name: r,
            minOccurs: 1,
            maxOccurs: 1
          })),
          minOccurs: 1,
          maxOccurs: 1
        },
        minOccurs: 1,
        maxOccurs: 1
      } : void 0;
    }
    case "text":
    case "data":
    case "value":
    case "list":
      return { kind: "text", minOccurs: 0, maxOccurs: 1 / 0 };
    case "ref": {
      const i = e.getAttribute("name");
      if (i && !n.has(i) && Pt(n)) {
        const r = t.get(i);
        if (r) {
          n.add(i);
          const s = ye(r.node, t, n);
          return n.delete(i), Ue(s) ? void 0 : {
            kind: "group",
            content: s,
            minOccurs: s.minOccurs,
            maxOccurs: s.maxOccurs
          };
        }
      }
      return i ? { kind: "model", name: i, minOccurs: 1, maxOccurs: 1 } : void 0;
    }
    case "optional": {
      const i = ye(e, t, n);
      return Ue(i) ? void 0 : { kind: "group", content: i, minOccurs: 0, maxOccurs: 1 };
    }
    case "zeroOrMore": {
      const i = ye(e, t, n);
      return Ue(i) ? void 0 : { kind: "group", content: i, minOccurs: 0, maxOccurs: 1 / 0 };
    }
    case "oneOrMore": {
      const i = ye(e, t, n);
      return Ue(i) ? void 0 : { kind: "group", content: i, minOccurs: 1, maxOccurs: 1 / 0 };
    }
    case "choice":
    case "interleave":
    case "mixed":
    case "group": {
      const i = En(e, t, n);
      return Ue(i) ? void 0 : { kind: "group", content: i, minOccurs: 1, maxOccurs: 1 };
    }
    default:
      return;
  }
}
function ti(e, t) {
  const n = { values: [], open: !1, tokenized: !1 }, a = /* @__PURE__ */ new Set();
  let i = !1;
  const r = (s) => {
    for (let l = 0; l < s.children.length; l++) {
      const c = s.children[l];
      if (c.namespaceURI === de)
        switch (c.localName) {
          case "name":
          case "anyName":
          case "nsName":
            break;
          // the attribute's name class
          case "value": {
            i = !0;
            const u = c.textContent?.trim();
            u && !n.values.includes(u) && n.values.push(u);
            break;
          }
          case "list":
            i = !0, n.tokenized = !0, r(c);
            break;
          case "choice":
          case "group":
          case "interleave":
          case "optional":
          case "oneOrMore":
          case "zeroOrMore":
            r(c);
            break;
          case "ref": {
            i = !0;
            const u = c.getAttribute("name"), d = u ? t.get(u) : void 0;
            d ? a.has(d.name) || (a.add(d.name), r(d.node)) : n.open = !0;
            break;
          }
          default:
            i = !0, n.open = !0;
        }
    }
  };
  return r(e), i || (n.open = !0), n;
}
function ni(e, t) {
  return !e || !t ? !e && !t : e.length === t.length && e.every((n) => t.includes(n));
}
function ai(e, t, n) {
  const a = [], i = /* @__PURE__ */ new Map();
  function r(s, l) {
    for (let c = 0; c < s.children.length; c++) {
      const u = s.children[c], d = u.localName, p = u.namespaceURI;
      if (p === de && d === "attribute") {
        const h = u.getAttribute("name");
        if (h) {
          const g = ti(u, t), b = g.values.length > 0 ? g.values : void 0, f = i.get(h);
          if (f !== void 0) {
            const $ = a[f];
            if (l && !$.required && ($.required = !0), !ni($.values, b) || !!$.valuesOpen !== g.open || !!$.valuesTokenized !== g.tokenized) {
              const S = [...$.values ?? []];
              for (const T of b ?? []) S.includes(T) || S.push(T);
              $.values = S.length > 0 ? S : void 0, $.valuesOpen = !0;
            }
          } else
            i.set(h, a.length), a.push({
              name: h,
              required: l,
              values: b,
              valuesOpen: b && g.open ? !0 : void 0,
              valuesTokenized: b && g.tokenized ? !0 : void 0,
              documentation: Tn(u)
            });
        }
      } else if (p === de && d === "optional")
        r(u, !1);
      else if (p === de && d === "ref") {
        const h = u.getAttribute("name");
        if (h && !n.has(h) && Pt(n)) {
          const g = t.get(h);
          g && (n.add(h), r(g.node, l), n.delete(h));
        }
      } else p === de && (d === "group" || d === "interleave" || d === "choice" || d === "zeroOrMore" || d === "oneOrMore") && r(u, l && d !== "choice" && d !== "zeroOrMore");
    }
  }
  return r(e, !0), a;
}
function ii(e, t) {
  const n = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  let i = !1, r = !1;
  const s = [e];
  let l = !0;
  for (; s.length > 0; ) {
    const c = s.pop(), u = l && c.localName === "element";
    l = !1;
    for (let d = 0; d < c.children.length; d++) {
      const p = c.children[d];
      if (p.namespaceURI !== de) continue;
      const h = p.localName;
      if (!(u && kn(p)))
        switch (h) {
          case "attribute":
          case "documentation":
          case "desc":
          case "empty":
          case "notAllowed":
          case "param":
            break;
          case "element": {
            const g = ft(p);
            g ? g.forEach((b) => n.add(b)) : r = !0;
            break;
          }
          case "text":
          case "data":
          case "value":
          case "list":
            i = !0;
            break;
          case "mixed":
            i = !0, s.push(p);
            break;
          case "ref": {
            const g = p.getAttribute("name"), b = g ? t.get(g) : void 0;
            b ? a.has(b.name) || (a.add(b.name), s.push(b.node)) : r = !0;
            break;
          }
          case "group":
          case "interleave":
          case "choice":
          case "optional":
          case "zeroOrMore":
          case "oneOrMore":
            s.push(p);
            break;
          default:
            r = !0;
        }
    }
  }
  return { children: Array.from(n).sort(), hasText: i, open: r };
}
function Tn(e) {
  for (let t = 0; t < e.children.length; t++) {
    const n = e.children[t];
    if (n.localName === "documentation" || n.localName === "desc")
      return n.textContent?.trim() || void 0;
  }
}
const Nn = "a-zA-Z_\\u00C0-\\uFFFD", ri = `${Nn}0-9.:\\u00B7-`, si = new RegExp(`[${Nn}][${ri}]*`);
function* oi(e) {
  const t = e.length;
  let n = 0, a = 1, i = 0;
  for (; n < t; ) {
    const r = e.charCodeAt(n);
    if (r === 10) {
      a++, i = n + 1, n++;
      continue;
    }
    if (r !== 60) {
      n++;
      continue;
    }
    const s = n, l = a, c = s - i + 1;
    if (e.startsWith("<!--", n)) {
      const D = e.indexOf("-->", n + 4), M = D === -1 ? t : D + 3;
      yield {
        kind: "comment",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: l,
        column: c
      };
      for (let j = n; j < M; j++)
        e.charCodeAt(j) === 10 && (a++, i = j + 1);
      n = M;
      continue;
    }
    if (e.startsWith("<![CDATA[", n)) {
      const D = e.indexOf("]]>", n + 9), M = D === -1 ? t : D + 3;
      yield {
        kind: "cdata",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: l,
        column: c
      };
      for (let j = n; j < M; j++)
        e.charCodeAt(j) === 10 && (a++, i = j + 1);
      n = M;
      continue;
    }
    if (e.charCodeAt(n + 1) === 63) {
      const D = e.indexOf("?>", n + 2), M = D === -1 ? t : D + 2;
      yield {
        kind: "pi",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: l,
        column: c
      };
      for (let j = n; j < M; j++)
        e.charCodeAt(j) === 10 && (a++, i = j + 1);
      n = M;
      continue;
    }
    if (e.charCodeAt(n + 1) === 33) {
      let D = n + 2, M = 0, j = 0;
      for (; D < t; ) {
        const G = e.charCodeAt(D);
        if (G === 10 && (a++, i = D + 1), j)
          G === j && (j = 0);
        else if (G === 34 || G === 39)
          j = G;
        else if (G === 91)
          M++;
        else if (G === 93)
          M > 0 && M--;
        else if (G === 62 && M === 0)
          break;
        D++;
      }
      n = D < t ? D + 1 : t;
      continue;
    }
    const u = e.charCodeAt(n + 1) === 47, d = u ? n + 2 : n + 1, h = e.slice(d).match(si), g = h && h.index === 0 ? h[0] : "";
    if (!g) {
      n++;
      continue;
    }
    let b = d + g.length, f = 0;
    for (; b < t; ) {
      const D = e.charCodeAt(b);
      if (f)
        D === f && (f = 0);
      else if (D === 34 || D === 39)
        f = D;
      else if (D === 62)
        break;
      D === 10 && (a++, i = b + 1), b++;
    }
    if (b >= t)
      return;
    const $ = !u && e.charCodeAt(b - 1) === 47, S = $ ? b - 1 : b, T = e.slice(d + g.length, S).trim();
    yield {
      kind: u ? "close" : $ ? "self-close" : "open",
      name: g,
      attributesText: T,
      offset: s,
      length: b + 1 - s,
      line: l,
      column: c
    }, n = b + 1;
  }
}
function li(e, t) {
  const n = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const c of pi(t)) {
    const u = a.get(c.localName) ?? 0;
    n.set(c, u), a.set(c.localName, u + 1);
  }
  const i = /* @__PURE__ */ new Map();
  for (const c of oi(e)) {
    if (c.kind !== "open" && c.kind !== "self-close") continue;
    const u = c.name.indexOf(":"), d = u === -1 ? c.name : c.name.slice(u + 1), p = i.get(d);
    p ? p.push(c) : i.set(d, [c]);
  }
  const r = (c) => i.get(c.localName)?.[n.get(c) ?? 0], s = (c) => {
    const u = r(c);
    return u ? {
      line: u.line,
      column: u.column + 1,
      endLine: u.line,
      endColumn: u.column + 1 + u.name.length
    } : null;
  }, l = (c) => {
    const u = c.ownerElement;
    if (!u) return null;
    const d = r(u);
    if (!d) return null;
    const p = d.offset + 1 + d.name.length, h = e.slice(p, d.offset + d.length), g = An(h).find((S) => S.name === c.name);
    if (!g) return s(u);
    let b = d.line, f = d.column;
    const $ = p + g.index;
    for (let S = d.offset; S < $; S++)
      e.charCodeAt(S) === 10 ? (b++, f = 1) : f++;
    return { line: b, column: f, endLine: b, endColumn: f + c.name.length };
  };
  return (c) => {
    switch (c.nodeType) {
      case 1:
        return s(c);
      case 2:
        return l(c);
      case 9: {
        const u = c.documentElement;
        return u ? s(u) : null;
      }
      default: {
        const u = c.parentNode;
        return u && u.nodeType === 1 ? s(u) : null;
      }
    }
  };
}
const ci = /[a-zA-Z_]/, di = /[\w.:-]/, ui = /\s/;
function An(e) {
  const t = [], n = e.length;
  let a = 0;
  for (; a < n; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const r = e.indexOf(i, a + 1);
      a = r === -1 ? n : r + 1;
      continue;
    }
    if (ci.test(i)) {
      let r = a + 1;
      for (; r < n && di.test(e[r]); ) r++;
      let s = r;
      for (; s < n && ui.test(e[s]); ) s++;
      e[s] === "=" ? (t.push({ name: e.slice(a, r), index: a }), a = s + 1) : a = r;
      continue;
    }
    a++;
  }
  return t;
}
function pi(e) {
  const t = [];
  let n = e.documentElement;
  for (; n; ) {
    if (t.push(n), n.firstElementChild) {
      n = n.firstElementChild;
      continue;
    }
    for (; n && !n.nextElementSibling; ) n = n.parentElement;
    n && (n = n.nextElementSibling);
  }
  return t;
}
const mi = /[\p{L}\p{Nl}_]/u, Ut = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}_.\-·]/u, fi = /* @__PURE__ */ new Set([
  "and",
  "or",
  "div",
  "mod",
  "eq",
  "ne",
  "lt",
  "le",
  "gt",
  "ge",
  "is",
  "to",
  "idiv",
  "intersect",
  "except",
  "union",
  "then",
  "else",
  "return",
  "satisfies",
  "in",
  "otherwise"
]), hi = /* @__PURE__ */ new Set(["instance", "treat", "castable", "cast"]), gi = /* @__PURE__ */ new Set(["for", "some", "every", "let"]), bi = /* @__PURE__ */ new Set(["attribute", "namespace"]);
function xi(e) {
  return e.includes("'") ? e.includes('"') ? `concat('${e.split("'").join(`', "'", '`)}')` : `"${e}"` : `'${e}'`;
}
function yi(e, t) {
  const n = [], a = e.length;
  let i = 0, r = !1, s = !1, l = 0;
  const c = (d, p, h = !1) => {
    n.push(d), r = p, s = h;
  }, u = (d) => t === void 0 ? `*[local-name()='${d}']` : `*[local-name()='${d}' and namespace-uri()=${xi(t)}]`;
  for (; i < a; ) {
    const d = e[i];
    if (/\s/.test(d)) {
      n.push(d), i++;
      continue;
    }
    if (d === "(" && e[i + 1] === ":") {
      const p = e.indexOf(":)", i + 2), h = p === -1 ? a : p + 2;
      n.push(e.slice(i, h)), i = h;
      continue;
    }
    if (d === "'" || d === '"') {
      let p = i + 1;
      for (; p < a && e[p] !== d; ) p++;
      n.push(e.slice(i, Math.min(p + 1, a))), i = p + 1, r = !0, s = !1;
      continue;
    }
    if (/[0-9]/.test(d) || d === "." && /[0-9]/.test(e[i + 1] ?? "")) {
      let p = i;
      for (; p < a && /[0-9.]/.test(e[p]); ) p++;
      if (/[eE]/.test(e[p] ?? ""))
        for (p++, /[+-]/.test(e[p] ?? "") && p++; p < a && /[0-9]/.test(e[p]); ) p++;
      n.push(e.slice(i, p)), i = p, r = !0, s = !1;
      continue;
    }
    if (d === ".") {
      n.push(e[i + 1] === "." ? ".." : "."), i += e[i + 1] === "." ? 2 : 1, r = !0, s = !1;
      continue;
    }
    if (d === "@" || d === "$") {
      c(d, !1, !0), i++;
      continue;
    }
    if (d === ":" && e[i + 1] === ":") {
      c("::", !1, s), i += 2;
      continue;
    }
    if (d === "Q" && e[i + 1] === "{") {
      const p = e.indexOf("}", i + 2);
      let h = p === -1 ? a : p + 1;
      for (; h < a && Ut.test(e[h]); ) h++;
      c(e.slice(i, h), !0, !1), i = h;
      continue;
    }
    if (mi.test(d)) {
      let p = i + 1;
      for (; p < a && Ut.test(e[p]); ) p++;
      const h = e.slice(i, p);
      let g = p;
      for (; g < a && /\s/.test(e[g]); ) g++;
      const b = e[g] ?? "";
      if (e[g] === ":" && e[g + 1] === ":") {
        c(h, !1, bi.has(h)), i = p;
        continue;
      }
      if (e[p] === ":" && e[p + 1] !== ":" && e[p + 1] !== "=") {
        n.push(h + ":"), i = p + 1, r = !1, s = !0, l = 0;
        continue;
      }
      if (b === "(" && e[g + 1] !== ":") {
        c(h, !1, !1), l = 0, i = p;
        continue;
      }
      if (s) {
        c(h, !0, !1), i = p;
        continue;
      }
      if (r && hi.has(h)) {
        c(h, !1, !1), l = 2, i = p;
        continue;
      }
      if (l > 0) {
        c(h, l === 1, !1), l--, i = p;
        continue;
      }
      if (!r && gi.has(h) && b === "$") {
        c(h, !1, !1), i = p;
        continue;
      }
      if (fi.has(h) && r) {
        c(h, !1, !1), i = p;
        continue;
      }
      c(u(h), !0, !1), i = p;
      continue;
    }
    if (d === "/" && e[i + 1] === "/") {
      c("//", !1, !1), i += 2;
      continue;
    }
    if (d === "/" || d === "(" || d === "[" || d === "," || d === "|" || d === "{") {
      c(d, !1, !1), i++;
      continue;
    }
    if (d === ")" || d === "]" || d === "}") {
      c(d, !0, !1), i++;
      continue;
    }
    if (d === "*") {
      c("*", !0, !1), i++;
      continue;
    }
    if (d === "=" || d === "!" || d === "<" || d === ">" || d === "+" || d === "-" || d === ":" || d === "?") {
      c(d, !1, !1), i++;
      continue;
    }
    n.push(d), i++;
  }
  return n.join("");
}
function Cn(e) {
  const t = [];
  let n = 0, a = null, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    if (a) {
      s === a && (a = null);
      continue;
    }
    s === "'" || s === '"' ? a = s : s === "[" || s === "(" ? n++ : s === "]" || s === ")" ? n-- : s === "|" && n === 0 && (t.push(e.slice(i, r).trim()), i = r + 1);
  }
  return t.push(e.slice(i).trim()), t;
}
const Dn = /[\p{L}\p{Nl}_]/u, In = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}_.\-·]/u;
function ze(e, t) {
  if (t >= e.length || !Dn.test(e[t])) return t;
  let n = t + 1;
  for (; n < e.length && In.test(e[n]); ) n++;
  return n;
}
const wi = /* @__PURE__ */ new Set([
  "mul",
  "opname",
  "/",
  "//",
  "|",
  "+",
  "-",
  "=",
  "!=",
  "<",
  "<=",
  ">",
  ">="
]), vi = /* @__PURE__ */ new Set(["@", "axis", "(", "[", ","]);
function Ct(e, t) {
  for (; t < e.length && /\s/.test(e[t]); ) t++;
  return t;
}
function ki(e) {
  const t = [];
  let n = 0;
  const a = () => {
    const r = t[t.length - 1];
    return !!r && !vi.has(r.kind) && !wi.has(r.kind);
  }, i = (r, s, l, c = e.slice(s, l)) => {
    t.push({ kind: r, value: c, start: s, end: l });
  };
  for (; n < e.length && (n = Ct(e, n), !(n >= e.length)); ) {
    const r = e[n], s = n;
    if (r === '"' || r === "'") {
      const u = e.indexOf(r, n + 1);
      if (u === -1) {
        i("bad", n, e.length, "an unterminated string");
        break;
      }
      i("str", n, u + 1, e.slice(n + 1, u)), n = u + 1;
      continue;
    }
    if (/[0-9]/.test(r) || r === "." && /[0-9]/.test(e[n + 1] ?? "")) {
      let u = n;
      for (; u < e.length && /[0-9]/.test(e[u]); ) u++;
      if (e[u] === ".")
        for (u++; u < e.length && /[0-9]/.test(e[u]); ) u++;
      if (/[eE]/.test(e[u] ?? "")) {
        i("bad", n, u + 1, "a number in exponent notation"), n = u + 1;
        continue;
      }
      i("num", n, u), n = u;
      continue;
    }
    if (r === ".") {
      e[n + 1] === "." ? (i("..", n, n + 2), n += 2) : (i(".", n, n + 1), n++);
      continue;
    }
    if (r === "$") {
      const u = ze(e, n + 1);
      if (u === n + 1) {
        i("bad", n, n + 1, "'$'"), n++;
        continue;
      }
      let d = u;
      if (e[u] === ":" && e[u + 1] !== ":") {
        const p = ze(e, u + 1);
        p > u + 1 && (d = p);
      }
      i("var", n, d, e.slice(n + 1, d)), n = d;
      continue;
    }
    if (r === "*") {
      i(a() ? "mul" : "star", n, n + 1), n++;
      continue;
    }
    if (Dn.test(r)) {
      const u = ze(e, n);
      let d = u;
      if (e[u] === ":" && e[u + 1] !== ":")
        if (e[u + 1] === "*") d = u + 2;
        else {
          const g = ze(e, u + 1);
          g > u + 1 && (d = g);
        }
      const p = e.slice(n, d);
      if (a()) {
        i("opname", n, d, p), n = d;
        continue;
      }
      const h = Ct(e, d);
      if (e[h] === "(") i("func", n, d, p);
      else if (e[h] === ":" && e[h + 1] === ":") {
        i("axis", n, h + 2, p), n = h + 2;
        continue;
      } else i("name", n, d, p);
      n = d;
      continue;
    }
    const l = e.slice(n, n + 2);
    if (l === "//" || l === "!=" || l === "<=" || l === ">=") {
      i(l, n, n + 2), n += 2;
      continue;
    }
    if ("()[]@,/|+-=<>".includes(r)) {
      i(r, n, n + 1), n++;
      continue;
    }
    let c = n + 1;
    (r === ":" && e[n + 1] === "=" || r === "|" && e[n + 1] === "|" || r === "=" && e[n + 1] === ">") && (c = n + 2), i("bad", s, c, `'${e.slice(s, c)}'`), n = c;
  }
  return t;
}
class te extends Error {
}
const $i = /* @__PURE__ */ new Set([
  "eq",
  "ne",
  "lt",
  "le",
  "gt",
  "ge",
  "is",
  "to",
  "idiv",
  "intersect",
  "except",
  "union",
  "instance",
  "treat",
  "castable",
  "cast",
  "then",
  "else",
  "return",
  "satisfies",
  "in"
]), jn = /* @__PURE__ */ new Set(["if", "for", "some", "every", "let"]), Ei = {
  last: { min: 0, max: 0, args: [], ret: "number" },
  position: { min: 0, max: 0, args: [], ret: "number" },
  count: { min: 1, max: 1, args: ["nodes"], ret: "number" },
  id: { min: 1, max: 1, args: ["ebv"], ret: "nodes", differs: "id() depends on DTD-declared IDs" },
  "local-name": { min: 0, max: 1, args: ["nodes1"], ret: "string" },
  "namespace-uri": { min: 0, max: 1, args: ["nodes1"], ret: "string" },
  name: { min: 0, max: 1, args: ["nodes1"], ret: "string" },
  string: { min: 0, max: 1, args: ["any1"], ret: "string" },
  concat: { min: 2, max: 1 / 0, args: ["atom1"], ret: "string" },
  "starts-with": { min: 2, max: 2, args: ["str", "str"], ret: "boolean" },
  contains: { min: 2, max: 2, args: ["str", "str"], ret: "boolean" },
  "substring-before": { min: 2, max: 2, args: ["str", "str"], ret: "string" },
  "substring-after": { min: 2, max: 2, args: ["str", "str"], ret: "string" },
  substring: { min: 2, max: 3, args: ["str", "num", "num"], ret: "string" },
  "string-length": { min: 0, max: 1, args: ["str"], ret: "number" },
  "normalize-space": { min: 0, max: 1, args: ["str"], ret: "string" },
  translate: { min: 3, max: 3, args: ["str", "str1", "str1"], ret: "string" },
  boolean: { min: 1, max: 1, args: ["ebv"], ret: "boolean" },
  not: { min: 1, max: 1, args: ["ebv"], ret: "boolean" },
  true: { min: 0, max: 0, args: [], ret: "boolean" },
  false: { min: 0, max: 0, args: [], ret: "boolean" },
  lang: { min: 1, max: 1, args: ["str1"], ret: "boolean" },
  number: { min: 0, max: 1, args: ["any1"], ret: "double" },
  sum: {
    min: 1,
    max: 1,
    args: ["nodes"],
    ret: "double",
    differs: "sum() of untyped nodes may raise an error in XPath 2.0"
  },
  floor: { min: 1, max: 1, args: ["num"], ret: "arg0" },
  ceiling: { min: 1, max: 1, args: ["num"], ret: "arg0" },
  round: { min: 1, max: 1, args: ["num"], ret: "arg0" }
}, yt = /* @__PURE__ */ new Set(["node", "text", "comment", "processing-instruction"]), Si = /* @__PURE__ */ new Set([
  "current",
  "key",
  "document",
  "format-number",
  "generate-id",
  "system-property",
  "element-available",
  "function-available",
  "unparsed-entity-uri",
  "unparsed-text",
  "regex-group"
]), Ne = (e) => e.kind === "number" || e.kind === "double", wt = (e) => e.card !== "many";
class Ti {
  constructor(t) {
    this.toks = t;
  }
  i = 0;
  diff = null;
  variables = [];
  prefixes = /* @__PURE__ */ new Set();
  usesCurrent = !1;
  peek(t = 0) {
    return this.toks[this.i + t];
  }
  next() {
    const t = this.toks[this.i++];
    if (!t) throw new te("an incomplete expression");
    return t;
  }
  accept(t, n) {
    const a = this.peek();
    return a && a.kind === t && (n === void 0 || a.value === n) ? (this.i++, a) : null;
  }
  expect(t) {
    const n = this.peek();
    if (!n || n.kind !== t) throw new te(this.describeUnexpected(n));
    return this.i++, n;
  }
  noteDiff(t) {
    this.diff || (this.diff = t);
  }
  notePrefix(t) {
    const n = t.indexOf(":");
    n > 0 && this.prefixes.add(t.slice(0, n));
  }
  describeUnexpected(t) {
    return t ? t.kind === "bad" ? `XPath 2.0+ syntax (${t.value})` : t.kind === "opname" && $i.has(t.value) ? `XPath 2.0 operator '${t.value}'` : t.kind === "opname" ? `'${t.value}' where an operator is expected` : t.kind === "," ? "a sequence (XPath 2.0)" : `unexpected '${t.value}'` : "an incomplete expression";
  }
  parseAll() {
    const t = this.expr();
    if (this.i < this.toks.length) throw new te(this.describeUnexpected(this.peek()));
    return t;
  }
  expr() {
    return this.orExpr();
  }
  orExpr() {
    let t = this.andExpr();
    for (; this.accept("opname", "or"); )
      this.andExpr(), t = { kind: "boolean", card: "one" };
    return t;
  }
  andExpr() {
    let t = this.equalityExpr();
    for (; this.accept("opname", "and"); )
      this.equalityExpr(), t = { kind: "boolean", card: "one" };
    return t;
  }
  equalityExpr() {
    let t = this.relationalExpr();
    for (; ; ) {
      const n = this.accept("=") ?? this.accept("!=");
      if (!n) return t;
      const a = this.relationalExpr();
      this.checkEquality(t, a, n.value), t = { kind: "boolean", card: "one" };
    }
  }
  checkEquality(t, n, a) {
    const i = [t.kind, n.kind].sort().join("/");
    (/* @__PURE__ */ new Set([
      "nodes/nodes",
      "nodes/string",
      "string/string",
      "boolean/boolean",
      "double/double",
      "double/number",
      "number/number"
    ])).has(i) || this.noteDiff(`'${a}' between ${t.kind} and ${n.kind} differs in XPath 2.0`);
  }
  relationalExpr() {
    let t = this.additiveExpr();
    for (; ; ) {
      const n = this.accept("<") ?? this.accept("<=") ?? this.accept(">") ?? this.accept(">=");
      if (!n) return t;
      const a = this.additiveExpr();
      (!Ne(t) || !Ne(a)) && this.noteDiff(`'${n.value}' on non-numbers differs in XPath 2.0`), t = { kind: "boolean", card: "one" };
    }
  }
  additiveExpr() {
    let t = this.multiplicativeExpr();
    for (; ; ) {
      const n = this.accept("+") ?? this.accept("-");
      if (!n) return t;
      const a = this.multiplicativeExpr();
      t = this.arith(t, a, n.value);
    }
  }
  multiplicativeExpr() {
    let t = this.unaryExpr();
    for (; ; ) {
      const n = this.accept("mul") ?? this.accept("opname", "div") ?? this.accept("opname", "mod");
      if (!n) return t;
      const a = this.unaryExpr();
      (n.value === "div" || n.value === "mod") && t.kind !== "double" && a.kind !== "double" && this.noteDiff(`'${n.value}' on integers differs in XPath 2.0`), t = this.arith(t, a, n.value);
    }
  }
  arith(t, n, a) {
    return (!Ne(t) || !Ne(n)) && this.noteDiff(`'${a}' on non-numbers differs in XPath 2.0`), { kind: t.kind === "double" || n.kind === "double" || a === "div" ? "double" : "number", card: "one" };
  }
  unaryExpr() {
    let t = !1;
    for (; this.accept("-"); ) t = !0;
    const n = this.unionExpr();
    return t ? (Ne(n) || this.noteDiff("unary '-' on a non-number differs in XPath 2.0"), { kind: Ne(n) ? n.kind : "double", card: "one" }) : n;
  }
  unionExpr() {
    let t = this.pathExpr();
    for (; this.accept("|"); ) {
      const n = this.pathExpr();
      (t.kind !== "nodes" || n.kind !== "nodes") && this.noteDiff("'|' on non-nodes"), t = { kind: "nodes", card: "many" };
    }
    return t;
  }
  pathExpr() {
    const t = this.peek();
    if (!t) throw new te("an incomplete expression");
    if (t.kind === "var" || t.kind === "(" || t.kind === "str" || t.kind === "num" || t.kind === "func" && !yt.has(t.value)) {
      let n = this.filterExpr();
      return (this.peek()?.kind === "/" || this.peek()?.kind === "//") && (n.kind !== "nodes" && this.noteDiff("a path step after a non-node value"), this.next(), this.relativePath(), n = { kind: "nodes", card: "many" }), n;
    }
    return this.locationPath();
  }
  filterExpr() {
    let t = this.primaryExpr();
    for (; this.peek()?.kind === "["; )
      this.predicate(), t.kind !== "nodes" && this.noteDiff("a predicate on a non-node value"), t = { kind: t.kind, card: t.card === "one" ? "opt" : t.card };
    return t;
  }
  primaryExpr() {
    const t = this.next();
    switch (t.kind) {
      case "var":
        return this.variables.includes(t.value) || this.variables.push(t.value), this.notePrefix(t.value), this.noteDiff("uses a variable"), { kind: "any", card: "many" };
      case "str":
        return { kind: "string", card: "one" };
      case "num":
        return { kind: "number", card: "one" };
      case "(": {
        if (this.peek()?.kind === ")") throw new te("an empty sequence () (XPath 2.0)");
        const n = this.expr();
        if (this.peek()?.kind === ",") throw new te("a sequence (XPath 2.0)");
        return this.expect(")"), n;
      }
      case "func":
        return this.functionCall(t);
      default:
        throw new te(this.describeUnexpected(t));
    }
  }
  functionCall(t) {
    const n = t.value;
    if (jn.has(n)) throw new te(`an XPath 2.0 '${n}' expression`);
    if (n === "current" && (this.usesCurrent = !0), n.includes(":"))
      throw this.notePrefix(n), new te(`function ${n}() (not in XPath 1.0)`);
    const a = Ei[n];
    if (!a)
      throw new te(
        Si.has(n) ? `XSLT function ${n}()` : `function ${n}() (not in XPath 1.0)`
      );
    this.expect("(");
    const i = [];
    if (!this.accept(")"))
      for (; i.push(this.expr()), !this.accept(")"); )
        this.expect(",");
    if (i.length < a.min || i.length > a.max)
      throw new te(`${n}() with ${i.length} argument${i.length === 1 ? "" : "s"}`);
    a.differs && this.noteDiff(a.differs), i.forEach((s, l) => this.checkArg(n, a.args[Math.min(l, a.args.length - 1)], s)), n === "string" && i[0]?.kind === "double" && this.noteDiff("string() of a double is formatted differently in XPath 2.0"), n === "concat" && i.some((s) => s.kind === "double") && this.noteDiff("a double is formatted differently in XPath 2.0");
    const r = a.ret === "arg0" ? i[0]?.kind === "double" ? "double" : "number" : a.ret;
    return { kind: r, card: r === "nodes" ? "many" : "one" };
  }
  checkArg(t, n, a) {
    const i = (r) => this.noteDiff(`${t}() ${r} in XPath 2.0`);
    switch (n) {
      case "nodes":
        a.kind !== "nodes" && i("given a non-node argument behaves differently");
        break;
      case "nodes1":
        (a.kind !== "nodes" || !wt(a)) && i("given more than one node raises an error");
        break;
      case "str":
        a.kind === "string" || a.kind === "nodes" && wt(a) || i("needs a single string");
        break;
      case "str1":
        a.kind === "string" || a.kind === "nodes" && a.card === "one" || i("needs exactly one string");
        break;
      case "num":
        Ne(a) || i("needs a number");
        break;
      case "any1":
      case "atom1":
        (!wt(a) || a.kind === "any") && i("given more than one item raises an error");
        break;
    }
  }
  predicate() {
    this.expect("["), this.expr(), this.expect("]");
  }
  locationPath() {
    const t = this.peek();
    if (t.kind === "/") {
      this.next();
      const n = this.peek();
      return n && this.startsStep(n) ? (this.relativePath(), { kind: "nodes", card: "many" }) : { kind: "nodes", card: "one" };
    }
    return t.kind === "//" ? (this.next(), this.relativePath(), { kind: "nodes", card: "many" }) : this.relativePath();
  }
  startsStep(t) {
    return ["name", "star", "axis", "@", ".", ".."].includes(t.kind) || t.kind === "func" && yt.has(t.value);
  }
  relativePath() {
    let t = this.step(), n = 1;
    for (; this.peek()?.kind === "/" || this.peek()?.kind === "//"; )
      this.next(), this.step(), n++, t = "many";
    return { kind: "nodes", card: n === 1 ? t : "many" };
  }
  /** Parse one step; returns its cardinality relative to one context node. */
  step() {
    const t = this.next();
    if (t.kind === ".") return "one";
    if (t.kind === "..") return "opt";
    let n = "child", a;
    if (t.kind === "@")
      n = "attribute", a = this.next();
    else if (t.kind === "axis") {
      if (n = t.value, ![
        "ancestor",
        "ancestor-or-self",
        "attribute",
        "child",
        "descendant",
        "descendant-or-self",
        "following",
        "following-sibling",
        "namespace",
        "parent",
        "preceding",
        "preceding-sibling",
        "self"
      ].includes(n)) throw new te(`the axis '${n}'`);
      n === "namespace" && this.noteDiff("the namespace axis is not available in XPath 2.0"), a = this.next();
    } else
      a = t;
    let i = !1;
    if (a.kind === "name")
      this.notePrefix(a.value), i = !a.value.endsWith(":*");
    else if (a.kind !== "star") if (a.kind === "func" && yt.has(a.value))
      this.expect("("), a.value === "processing-instruction" && this.accept("str"), this.expect(")");
    else throw a.kind === "func" ? new te(
      ["element", "attribute", "document-node", "schema-element", "schema-attribute"].includes(
        a.value
      ) ? `the XPath 2.0 kind test ${a.value}()` : `function ${a.value}() in a path step`
    ) : new te(this.describeUnexpected(a));
    for (; this.peek()?.kind === "["; ) this.predicate();
    return n === "attribute" && i || n === "self" || n === "parent" ? "opt" : "many";
  }
}
const st = /* @__PURE__ */ new Map();
function Wt(e) {
  const t = st.get(e);
  if (t) return t;
  const n = ki(e), a = new Ti(n);
  let i;
  try {
    if (n.length === 0) throw new te("an empty expression");
    i = {
      xpath1: !0,
      type: a.parseAll(),
      sameIn2: a.diff === null,
      diffReason: a.diff ?? void 0,
      variables: a.variables,
      prefixes: [...a.prefixes],
      usesCurrent: a.usesCurrent
    };
  } catch (r) {
    if (!(r instanceof te)) throw r;
    const s = n.findIndex(
      (d, p) => d.kind === "name" && jn.has(d.value) && n[p + 1]?.kind === "var"
    );
    s !== -1 && (r.message = `an XPath 2.0 '${n[s].value}' expression`);
    const l = [], c = /* @__PURE__ */ new Set();
    let u = !1;
    n.forEach((d, p) => {
      d.kind === "var" && !l.includes(d.value) && l.push(d.value), (d.kind === "name" || d.kind === "func" || d.kind === "var") && d.value.includes(":") && c.add(d.value.slice(0, d.value.indexOf(":"))), d.kind === "func" && d.value === "current" && n[p + 1]?.kind === "(" && n[p + 2]?.kind === ")" && (u = !0);
    });
    for (const d of Ln(e)) l.includes(d) || l.push(d);
    i = {
      xpath1: !1,
      notXPath1Reason: `uses ${r.message}`,
      sameIn2: !1,
      diffReason: "not XPath 1.0",
      variables: l,
      prefixes: [...c],
      usesCurrent: u
    };
  }
  return st.size > 5e3 && st.clear(), st.set(e, i), i;
}
function Ln(e) {
  const t = [];
  return Rn(e, (n) => {
    t.includes(n) || t.push(n);
  }), t;
}
function Rn(e, t) {
  let n = "", a = 0;
  for (; a < e.length; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const r = e.indexOf(i, a + 1), s = r === -1 ? e.length : r + 1;
      n += e.slice(a, s), a = s;
      continue;
    }
    if (i === "(" && e[a + 1] === ":") {
      const r = e.indexOf(":)", a + 2), s = r === -1 ? e.length : r + 2;
      n += e.slice(a, s), a = s;
      continue;
    }
    if (i === "$") {
      const r = Ct(e, a + 1), s = ze(e, r);
      if (s > r) {
        let l = s;
        if (e[s] === ":" && e[s + 1] !== ":") {
          const d = ze(e, s + 1);
          d > s + 1 && (l = d);
        }
        const c = e.slice(r, l), u = t(c);
        n += u ?? e.slice(a, l), a = l;
        continue;
      }
    }
    n += i, a++;
  }
  return n;
}
function Ht(e) {
  return Ln(e);
}
function vt(e) {
  if (typeof e == "boolean") return e ? "true()" : "false()";
  if (typeof e == "number") {
    if (Number.isNaN(e)) return "(0 div 0)";
    if (e === 1 / 0) return "(1 div 0)";
    if (e === -1 / 0) return "(-1 div 0)";
    if (Object.is(e, -0)) return "(-0)";
    const t = String(Math.abs(e));
    return /e/i.test(t) ? null : e < 0 ? `(-${t})` : t;
  }
  return e.includes("'") ? e.includes('"') ? `concat(${e.split("'").map((t) => `'${t}'`).join(`, "'", `)})` : `"${e}"` : `'${e}'`;
}
function On(e, t) {
  return Rn(e, (n) => t.get(n));
}
function Vt(e, t) {
  let n = "", a = 0;
  for (; a < e.length; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const s = e.indexOf(i, a + 1), l = s === -1 ? e.length : s + 1;
      n += e.slice(a, l), a = l;
      continue;
    }
    const r = /^current\s*\(\s*\)/.exec(e.slice(a));
    if (r && (a === 0 || !(In.test(e[a - 1]) || /[:$]/.test(e[a - 1])))) {
      n += `$${t}`, a += r[0].length;
      continue;
    }
    n += i, a++;
  }
  return n;
}
let ct = null, Ie = null, Ge = { status: "idle", version: 0 };
const Ni = /* @__PURE__ */ new Set();
function Ai(e) {
  return "evaluateXPath" in e ? e : e.default;
}
const Ci = () => import("./browser-chunks/fontoxpath.esm-CjmwCGKP.js").then(Ai);
let Di = Ci;
function dt(e) {
  Ge = { ...e, version: Ge.version + 1 };
  for (const t of Ni) t();
}
function Ii() {
  dt({ status: Ge.status, error: Ge.error });
}
function Pn() {
  return Ge;
}
function ji() {
  return ct;
}
function zn(e = {}) {
  return ct ? Promise.resolve(ct) : Ie || (Ge.status === "failed" && !e.retry ? Promise.resolve(null) : (dt({ status: "loading" }), Ie = Di().then(
    (t) => (ct = t, Ie = null, dt({ status: "ready" }), t),
    (t) => (Ie = null, dt({ status: "failed", error: t instanceof Error ? t.message : String(t) }), null)
  ), Ie));
}
const zt = /* @__PURE__ */ new Set([
  "http://purl.oclc.org/dsdl/schematron",
  // ISO
  "http://www.ascc.net/xml/schematron"
  // legacy 1.x
]), Li = "http://www.tei-c.org/ns/1.0", Ri = "http://www.w3.org/XML/1998/namespace", _e = "oxide-current", Oi = /* @__PURE__ */ new Set(["xs", "fn", "math", "map", "array", "err", "local"]), Pi = /* @__PURE__ */ new Set(["xslt", "xslt1", "xpath", "xpath1", "exslt"]), Yt = /* @__PURE__ */ new Set([
  "xslt2",
  "xslt3",
  "xpath2",
  "xpath3",
  "xpath31",
  "xquery",
  "xquery3",
  "xquery31"
]);
function Q(e, t) {
  return e.localName !== t ? !1 : e.namespaceURI === null || zt.has(e.namespaceURI);
}
function qn(e) {
  return e.namespaceURI === null || zt.has(e.namespaceURI);
}
function me(e, t) {
  return Array.from(e.children).filter((n) => Q(n, t));
}
function zi(e, t) {
  switch ((e ?? "").toLowerCase()) {
    case "fatal":
    case "error":
      return "error";
    case "warning":
    case "warn":
    case "nonfatal":
    case "info":
    case "information":
      return "warning";
    default:
      return t === "assert" ? "error" : "warning";
  }
}
function qi(e, t, n = {}) {
  const a = he(e);
  if (we(a))
    throw new Error("Not well-formed XML");
  const i = a.documentElement;
  if (!Q(i, "schema"))
    throw new Error(`Root element is <${i.localName}>, expected Schematron <schema>`);
  const r = [];
  _n(i, n.files ?? {}, r, 0, /* @__PURE__ */ new Set());
  const s = Array.from(i.getElementsByTagName("*")).filter(qn), l = Mn(s), u = me(i, "title")[0]?.textContent?.trim() || null, d = Xn({
    name: t,
    title: u,
    nsMap: l,
    queryBinding: i.getAttribute("queryBinding"),
    defaultPhase: i.getAttribute("defaultPhase"),
    schemaLets: me(i, "let"),
    phases: me(i, "phase"),
    patternEls: me(i, "pattern"),
    looseRules: [],
    all: s,
    skips: r
  });
  if (d.testCount + d.skippedCount === 0)
    throw new Error("No <rule>/<assert> found — is this a Schematron file?");
  return d;
}
function Kt(e, t) {
  const n = he(e);
  if (we(n)) return null;
  const a = [];
  for (const c of zt) a.push(...Array.from(n.getElementsByTagNameNS(c, "*")));
  if (a.length === 0) return null;
  a.sort((c, u) => c.compareDocumentPosition(u) & Va ? -1 : 1);
  const i = [];
  for (const c of a.filter((u) => u.localName === "include"))
    i.push({
      where: `include '${c.getAttribute("href") ?? ""}'`,
      reason: "included file is not available inside a RELAX NG schema",
      count: 0
    });
  const r = a.find((c) => c.localName === "schema"), s = (c) => {
    const u = c.parentElement;
    return !u || !qn(u) || u === r;
  }, l = Xn({
    name: t,
    title: null,
    nsMap: Mn(a),
    queryBinding: r?.getAttribute("queryBinding") ?? "xslt2",
    defaultPhase: r?.getAttribute("defaultPhase") ?? null,
    schemaLets: a.filter((c) => c.localName === "let" && s(c)),
    phases: a.filter((c) => c.localName === "phase"),
    patternEls: a.filter((c) => c.localName === "pattern"),
    // A rule embedded without its own <pattern> forms a pattern by itself.
    looseRules: a.filter(
      (c) => c.localName === "rule" && !(c.parentElement && Q(c.parentElement, "pattern")) && !(c.parentElement && Q(c.parentElement, "rules"))
    ),
    all: a,
    skips: i
  });
  return l.embedded = !0, l.testCount + l.skippedCount === 0 ? null : l;
}
function Mn(e) {
  const t = {};
  for (const n of e) {
    if (n.localName !== "ns") continue;
    const a = n.getAttribute("prefix"), i = n.getAttribute("uri");
    a && i && (t[a] = i);
  }
  return t;
}
function _n(e, t, n, a, i) {
  const r = Array.from(e.getElementsByTagName("*")).filter((s) => Q(s, "include"));
  for (const s of r) {
    const l = s.getAttribute("href") ?? "", [c, u] = l.split("#"), d = c.split("/").pop() ?? c, p = (T) => Object.prototype.hasOwnProperty.call(t, T) && typeof t[T] == "string" ? t[T] : void 0, h = p(c) ?? p(d), g = (T) => {
      n.push({ where: `include '${l}'`, reason: T, count: 0 }), s.remove();
    };
    if (h === void 0) {
      g("file not supplied — choose it together with the rule set (nothing is fetched)");
      continue;
    }
    if (a > 20 || i.has(d)) {
      g("include cycle");
      continue;
    }
    const b = he(h);
    if (we(b)) {
      g("included file is not well-formed XML");
      continue;
    }
    let f = b.documentElement;
    if (u && (f = Array.from(b.getElementsByTagName("*")).find(
      (T) => T.getAttribute("id") === u
    ) ?? null), !f) {
      g(`no element with id '${u}' in the included file`);
      continue;
    }
    i.add(d), _n(f, t, n, a + 1, i), i.delete(d);
    const $ = s.ownerDocument, S = Q(f, "schema") ? Array.from(f.children) : [f];
    for (const T of S) s.parentNode?.insertBefore($.importNode(T, !0), s);
    s.remove();
  }
}
class kt extends Error {
}
function je(e, t) {
  if (!t || t.size === 0 || !e.includes("$")) return e;
  const n = [...t.keys()].sort((r, s) => s.length - r.length);
  let a = "", i = 0;
  for (; i < e.length; ) {
    if (e[i] === "$") {
      const r = n.find(
        (s) => e.startsWith(s, i + 1) && !/[\w\-·\p{L}]/u.test(e[i + 1 + s.length] ?? "")
      );
      if (r !== void 0) {
        a += t.get(r), i += 1 + r.length;
        continue;
      }
    }
    a += e[i], i++;
  }
  return a;
}
function Mi(e) {
  const t = et(), n = qt(e);
  return (a) => t.compilesXPath1(a, n) ?? !0;
}
function qt(e) {
  return (t) => t ? e[t] ?? (t === "tei" ? Li : t === "xml" ? Ri : null) : null;
}
const $t = String.raw`(?:[\p{L}_][\p{L}\p{N}_.\-·]*:)?[\p{L}_][\p{L}\p{N}_.\-·]*`, _i = new RegExp(
  String.raw`^\s*(?:\(\s*(${$t}(?:\s*\|\s*${$t})*)\s*\)|(${$t}))\s*(?:[\[/]|$)`,
  "u"
);
function Xi(e) {
  const t = [];
  for (const n of Cn(e)) {
    const a = _i.exec(n);
    if (!a) return null;
    t.push(...(a[1] ?? a[2]).split("|").map((i) => i.trim()));
  }
  return t.length > 0 ? t : null;
}
function Zt(e) {
  const t = /* @__PURE__ */ new Set(), n = /\$\s*([\p{L}_][\p{L}\p{N}_.\-·]*)\s*(?:in\b|:=)/gu;
  let a;
  for (; (a = n.exec(e)) !== null; ) t.add(a[1]);
  return t;
}
function Xn(e) {
  const { nsMap: t, skips: n } = e, a = e.queryBinding?.trim().toLowerCase() || null, i = a && Yt.has(a) ? "2.0" : "1.0", r = e.queryBinding ? `queryBinding="${e.queryBinding}"` : "no queryBinding", s = a !== null && !Pi.has(a) && !Yt.has(a), l = Mi(t);
  let c = !1;
  const u = (k) => k in t || k === "xml" || k === "tei" || i === "2.0" && Oi.has(k), d = (k, z, O = {}) => {
    const I = O.context ? Gn(k) : k, B = Wt(I);
    if (s) return { skip: `unknown queryBinding '${e.queryBinding}'` };
    const F = B.prefixes.find((X) => !u(X));
    if (F)
      return {
        skip: `namespace prefix '${F}' is not declared (add <ns prefix="${F}" uri="…"/>)`
      };
    const W = i === "2.0" ? Zt(I) : /* @__PURE__ */ new Set(), se = Ht(I).filter((X) => !W.has(X)), oe = [], ne = (X) => {
      if (oe.includes(X)) return null;
      const U = z.get(X);
      if (!U) return `variable $${X} is not defined`;
      if (U.let.skip) return `uses variable $${X}, which cannot be evaluated (${U.let.skip})`;
      if (i === "1.0" && U.nodes)
        return `variable $${X} holds nodes; XPath 1.0 rule sets can only use string, number or boolean variables`;
      for (const x of U.let.expr?.vars ?? []) {
        const w = ne(x);
        if (w) return w;
      }
      if (U.let.expr && U.let.expr.engine === "xpath2")
        for (const x of Ht(U.let.expr.source)) {
          if (Zt(U.let.expr.source).has(x)) continue;
          const w = ne(x);
          if (w) return w;
        }
      return oe.push(X), null;
    };
    for (const X of se) {
      const U = ne(X);
      if (U) return { skip: U };
    }
    const H = [...z.keys()].filter((X) => oe.includes(X));
    if (i === "1.0") {
      if (!B.xpath1)
        return B.notXPath1Reason?.includes("XSLT function") ? { skip: `${B.notXPath1Reason}, which is not supported` } : { skip: `${B.notXPath1Reason}; the rule set uses XPath 1.0 (${r})` };
      const X = On(I, new Map(H.map((U) => [U, "''"])));
      return l(X) ? {
        expr: {
          source: k,
          engine: "native",
          code: I,
          vars: H,
          nodes: B.type?.kind === "nodes"
        }
      } : { skip: "the browser's XPath 1.0 engine rejects this expression" };
    }
    if (B.xpath1 && B.sameIn2 && se.length === 0 && !B.usesCurrent && l(I))
      return {
        expr: { source: k, engine: "native", code: I, vars: [], nodes: B.type?.kind === "nodes" }
      };
    c = !0;
    let ge = B.usesCurrent ? Vt(I, _e) : I;
    return H.length > 0 && (ge = `let ${H.map((U) => {
      const x = z.get(U), w = x.let.expr.source, v = w.includes("current()") ? Vt(w, _e) : w;
      return x.let.scope === "global" ? `$${U} := (root(.) ! (${v}))` : `$${U} := (${v})`;
    }).join(", ")} return (${ge})`), { expr: { source: k, engine: "xpath2", code: ge, vars: [], nodes: !1 } };
  }, p = (k, z, O, I) => {
    const B = k.getAttribute("name");
    if (!B) return null;
    const F = k.getAttribute("value"), W = { name: B, scope: O };
    let se = !1;
    if (F === null)
      W.skip = "a let without @value (element content) is not supported";
    else {
      const oe = je(F, I), ne = d(oe, z);
      if (ne.skip) W.skip = ne.skip;
      else {
        W.expr = ne.expr;
        const H = Wt(oe);
        se = !!H.xpath1 && H.type?.kind === "nodes", i === "1.0" && se && (W.skip = "its value is a node-set; XPath 1.0 rule sets can only use string, number or boolean variables");
      }
    }
    return { let: W, nodes: se };
  }, h = (k, z, O, I, B) => {
    for (const F of k) {
      const W = p(F, z, O, I);
      W && (z.set(W.let.name, W), B?.push(W.let));
    }
  }, g = /* @__PURE__ */ new Map(), b = [];
  h(e.schemaLets, g, "global", null, b);
  let f = null, $ = null, S = null;
  const T = e.defaultPhase?.trim();
  if (T && T !== "#ALL") {
    const k = e.phases.find((z) => z.getAttribute("id") === T);
    k ? (f = T, $ = new Set(
      me(k, "active").map((z) => z.getAttribute("pattern") ?? "")
    ), h(me(k, "let"), g, "global", null, b)) : S = `the default phase '${T}' is not defined`;
  }
  const D = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Map();
  for (const k of e.all)
    k.getAttribute("abstract") !== "true" || !k.getAttribute("id") || (k.localName === "rule" && D.set(k.getAttribute("id"), k), k.localName === "pattern" && M.set(k.getAttribute("id"), k));
  const j = (k, z = 0) => {
    if (z > 20) throw new kt("extends nests too deeply (cycle?)");
    const O = [];
    for (const I of Array.from(k.children))
      if (Q(I, "extends")) {
        const B = I.getAttribute("rule");
        if (!B) throw new kt("extends with @href is not supported");
        const F = D.get(B);
        if (!F) throw new kt(`extends an unknown abstract rule '${B}'`);
        O.push(...j(F, z + 1));
      } else
        O.push(I);
    return O;
  }, G = [];
  let A = 0, C = 0;
  const E = (k) => {
    let z = 0;
    for (const O of k)
      for (const I of [O, ...Array.from(O.getElementsByTagName("*"))])
        (Q(I, "assert") || Q(I, "report")) && I.getAttribute("test") !== null && z++;
    return z;
  }, y = (k, z, O, I) => {
    C++;
    const B = I ? `pattern '${I}'` : `pattern ${C}`;
    if (S) {
      const H = E(z);
      n.push({ where: B, reason: S, count: H });
      return;
    }
    if ($ && !(I && $.has(I))) {
      const H = E(z);
      H > 0 && n.push({
        where: B,
        reason: `phase not selected (the rule set runs phase '${f}')`,
        count: H
      });
      return;
    }
    const F = new Map(g), W = [];
    k && h(me(k, "let"), F, "global", O, W);
    const se = k?.getAttribute("role") ?? null, oe = [];
    let ne = null;
    for (const H of z) {
      if (H.getAttribute("abstract") === "true") continue;
      const ge = H.getAttribute("context");
      if (ge === null) continue;
      const X = je(ge, O), U = `${B} › rule '${X}'`, x = { context: X, lets: [], tests: [], where: U };
      let w;
      try {
        w = j(H);
      } catch (_) {
        x.skip = _ instanceof Error ? _.message : "extends failed";
        const ae = E(Array.from(H.children).filter((be) => !Q(be, "extends")));
        n.push({ where: U, reason: x.skip, count: ae }), ne = `comes after rule '${X}', which cannot be evaluated`, oe.push(x);
        continue;
      }
      const v = w.filter(
        (_) => (Q(_, "assert") || Q(_, "report")) && _.getAttribute("test") !== null
      );
      if (ne)
        x.skip = ne;
      else {
        const _ = d(X, F, { context: !0 });
        _.skip ? (x.skip = `context: ${_.skip}`, ne = `comes after rule '${X}', whose context cannot be evaluated`) : x.contextExpr = _.expr;
      }
      const q = new Map(F);
      x.skip || h(
        w.filter((_) => Q(_, "let")),
        q,
        "rule",
        O,
        x.lets
      );
      const V = H.getAttribute("role") ?? se;
      let K = 0;
      const ie = /* @__PURE__ */ new Map();
      for (const _ of v) {
        const ae = Q(_, "assert") ? "assert" : "report", be = je(_.getAttribute("test"), O), Te = _.getAttribute("role") ?? V, J = {
          test: be,
          kind: ae,
          role: Te,
          severity: zi(Te, ae),
          message: "",
          parts: []
        };
        if (x.skip)
          J.skip = x.skip;
        else {
          const ve = d(be, q);
          ve.skip ? J.skip = ve.skip : J.expr = ve.expr, J.parts = Bi(
            _,
            (De) => d(je(De, O), q).expr ?? null,
            (De) => je(De, O)
          );
        }
        J.message = je(Bn(_), O), J.skip ? (K++, ie.set(J.skip, (ie.get(J.skip) ?? 0) + 1)) : A++, x.tests.push(J);
      }
      if (x.skip?.startsWith("context:") && v.length === 0 && n.push({ where: U, reason: x.skip, count: 0 }), K > 0)
        for (const [_, ae] of ie) n.push({ where: U, reason: _, count: ae });
      oe.push(x);
    }
    G.push({ label: B, lets: W, rules: oe });
  };
  for (const k of e.patternEls) {
    if (k.getAttribute("abstract") === "true") continue;
    const z = k.getAttribute("id"), O = k.getAttribute("is-a");
    if (O) {
      const I = M.get(O);
      if (!I) {
        C++, n.push({
          where: z ? `pattern '${z}'` : `pattern ${C}`,
          reason: `is-a names an unknown abstract pattern '${O}'`,
          count: 0
        });
        continue;
      }
      const B = /* @__PURE__ */ new Map();
      for (const F of me(k, "param")) {
        const W = F.getAttribute("name");
        W && B.set(W, F.getAttribute("value") ?? "");
      }
      y(I, me(I, "rule"), B, z);
      continue;
    }
    y(k, me(k, "rule"), null, z);
  }
  for (const k of e.looseRules) y(null, [k], null, null);
  const L = n.reduce((k, z) => k + z.count, 0);
  return {
    name: e.name,
    title: e.title,
    nsMap: t,
    queryBinding: e.queryBinding,
    semantics: i,
    phase: f,
    patterns: G,
    lets: b,
    testCount: A,
    skippedCount: L,
    skips: n,
    needsXPath2: c
  };
}
function Bn(e) {
  let t = "";
  for (const n of Array.from(e.childNodes))
    if (n.nodeType === Me.TEXT_NODE || n.nodeType === Me.CDATA_SECTION_NODE)
      t += n.textContent ?? "";
    else if (n.nodeType === Me.ELEMENT_NODE) {
      const a = n;
      Q(a, "name") ? t += "<name>" : Q(a, "value-of") ? t += `{${a.getAttribute("select") ?? ""}}` : t += Bn(a);
    }
  return t.replace(/\s+/g, " ").trim();
}
function Bi(e, t, n) {
  const a = [], i = (r) => {
    for (const s of Array.from(r.childNodes))
      if (s.nodeType === Me.TEXT_NODE || s.nodeType === Me.CDATA_SECTION_NODE)
        a.push(n(s.textContent ?? ""));
      else if (s.nodeType === Me.ELEMENT_NODE) {
        const l = s;
        if (Q(l, "name")) {
          const c = l.getAttribute("path");
          a.push({ kind: "name", expr: c ? t(`name(${c})`) : null });
        } else if (Q(l, "value-of")) {
          const c = l.getAttribute("select");
          a.push({ kind: "value-of", expr: c ? t(c) : null });
        } else
          i(l);
      }
  };
  return i(e), a;
}
function Gn(e) {
  return Cn(e).map((t) => {
    if (t.startsWith("/")) return t;
    if (t.startsWith("(")) {
      const n = Gi(t, 0);
      if (n > 0)
        return `(${Gn(t.slice(1, n))})${t.slice(n + 1)}`;
    }
    return /^(id|key|doc|document|root)\s*\(/.test(t) ? t : `//${t}`;
  }).join(" | ");
}
function Gi(e, t) {
  let n = 0, a = null;
  for (let i = t; i < e.length; i++) {
    const r = e[i];
    if (a) {
      r === a && (a = null);
      continue;
    }
    if (r === '"' || r === "'") a = r;
    else if (r === "(" || r === "[") n++;
    else if ((r === ")" || r === "]") && (n--, n === 0))
      return i;
  }
  return -1;
}
const Ze = /* @__PURE__ */ new WeakMap();
function Fi(e, t) {
  for (const n of e.lets) n.expr && t(n.expr);
  for (const n of e.patterns)
    for (const a of n.rules) {
      a.contextExpr && t(a.contextExpr);
      for (const i of a.lets) i.expr && t(i.expr);
      for (const i of a.tests) {
        i.expr && t(i.expr);
        for (const r of i.parts) typeof r != "string" && r.expr && t(r.expr);
      }
    }
}
function Ui(e) {
  const t = e.split(`
`).find((a) => /XP[SD]T\d{4}|XPST/.test(a)) ?? e.split(`
`)[0], n = /XPST0017: Function Q\{[^}]*\}([\w.-]+) with arity of (\d+)/.exec(t);
  return n ? `function ${n[1]}() with ${n[2]} argument${n[2] === "1" ? "" : "s"} is not available` : t.startsWith("XPST0003") ? "XPath syntax not supported by the XPath 2.0 engine" : t.startsWith("XPST0081") ? "a namespace prefix is not declared" : t.startsWith("XPST0008") ? "a variable is not defined" : t.replace(/\s+/g, " ").slice(0, 160);
}
async function ht(e) {
  if (!e || !e.needsXPath2 || Ze.has(e)) return;
  const t = await zn();
  if (!t || Ze.has(e)) return;
  const n = /* @__PURE__ */ new Map(), a = he("<oxide-probe/>");
  Fi(e, (i) => {
    if (!(i.engine !== "xpath2" || n.has(i.code)))
      try {
        t.evaluateXPath(
          i.code,
          a.documentElement,
          null,
          { [_e]: a.documentElement },
          t.evaluateXPath.ANY_TYPE,
          {
            namespaceResolver: qt(e.nsMap)
          }
        );
      } catch (r) {
        const s = r instanceof Error ? r.message : String(r);
        /^\s*XPST\d{4}|\bXPST\d{4}[:,]/.test(s) && !/XPST0008, The variable oxide/.test(s) && n.set(i.code, Ui(s));
      }
  }), Ze.set(e, n), Ii();
}
function Wi(e, t, n) {
  const a = [];
  for (let i = 0; i <= t; i++) {
    const r = e.rules[i].contextExpr;
    r && a.push(r);
  }
  return n.expr && a.push(n.expr), a;
}
function Fn(e) {
  const t = Pn(), n = Ze.get(e), a = [...e.skips];
  let i = 0, r = 0;
  const s = /* @__PURE__ */ new Map(), l = (c, u) => {
    const d = `${c}\0${u}`, p = s.get(d);
    p ? p.count++ : s.set(d, { where: c, reason: u, count: 1 });
  };
  for (const c of e.patterns)
    c.rules.forEach((u, d) => {
      for (const p of u.tests) {
        if (p.skip) continue;
        const h = Wi(c, d, p), g = h.map((b) => b.engine === "xpath2" ? n?.get(b.code) : void 0).find((b) => b !== void 0);
        if (g) {
          l(u.where, g);
          continue;
        }
        if (h.some((b) => b.engine === "xpath2")) {
          if (t.status === "failed") {
            l(
              u.where,
              `the XPath 2.0 engine could not be loaded (${t.error ?? "unknown error"})`
            );
            continue;
          }
          n || r++;
        }
        i++;
      }
    });
  return a.push(...s.values()), {
    name: e.name,
    semantics: e.semantics,
    queryBinding: e.queryBinding,
    active: i,
    skipped: a.reduce((c, u) => c + u.count, 0),
    skips: a,
    pending: r,
    needsXPath2: e.needsXPath2,
    engineStatus: e.needsXPath2 ? t.status === "ready" ? "ready" : t.status === "failed" ? "failed" : "loading" : "not-needed",
    engineError: t.error
  };
}
class Qt extends Error {
}
function Hi(e, t, n) {
  const a = n ?? he(e);
  return we(a) ? [] : new Vi(e, a, t).run();
}
class Vi {
  constructor(t, n, a) {
    this.xml = t, this.doc = n, this.schema = a, this.fx = a.needsXPath2 ? ji() : null, this.failures = Ze.get(a);
    const i = n.documentElement.namespaceURI;
    this.defaultNs = i && !Object.values(a.nsMap).includes(i) ? i : null, this.nativeResolver = qt(a.nsMap), this.fxOptions = {
      namespaceResolver: (r) => r === "" ? this.defaultNs : this.nativeResolver(r)
    };
  }
  errors = [];
  runtimeSkips = /* @__PURE__ */ new Map();
  fx;
  failures;
  defaultNs;
  nativeResolver;
  fxOptions;
  rewritten = /* @__PURE__ */ new Map();
  globalValues = /* @__PURE__ */ new Map();
  locate = null;
  elementCount = /* @__PURE__ */ new Map();
  pattern = null;
  patternIndex = 0;
  platform = et();
  /** fontoxpath's DOM facade for this run (null: it reads the DOM itself). */
  facade = this.platform.createXPath2DomFacade();
  run() {
    this.schema.patterns.forEach((t, n) => this.runPattern(t, n));
    for (const [t, n] of this.runtimeSkips)
      this.errors.push({
        message: `[Schematron] ${n} check${n === 1 ? "" : "s"} of “${this.schema.name}” could not be evaluated on this document: ${t}`,
        line: 1,
        column: 1,
        severity: "warning",
        notice: "skipped",
        checks: n
      });
    return this.errors;
  }
  skipRuntime(t, n = 1) {
    n <= 0 || this.runtimeSkips.set(t, (this.runtimeSkips.get(t) ?? 0) + n);
  }
  /** Statically unusable (already listed in the summary) → true. */
  unavailable(t) {
    return t.engine !== "xpath2" ? !1 : this.fx ? this.failures?.has(t.code) ?? !1 : !0;
  }
  runPattern(t, n) {
    this.pattern = t, this.patternIndex = n;
    const a = /* @__PURE__ */ new Set();
    for (let i = 0; i < t.rules.length; i++) {
      const r = t.rules[i];
      if (r.skip || !r.contextExpr || this.unavailable(r.contextExpr)) return;
      let s;
      try {
        s = this.cannotMatch(r.context) ? [] : this.selectNodes(r.contextExpr, this.doc);
      } catch (l) {
        let c = 0;
        for (let u = i; u < t.rules.length; u++)
          c += t.rules[u].tests.filter((d) => !d.skip).length;
        this.skipRuntime(`context '${r.context}' could not be evaluated (${Et(l)})`, c);
        return;
      }
      for (const l of s)
        a.has(l) || (a.add(l), this.checkNode(r, l));
    }
  }
  /** True when none of the elements the context starts from occurs (see contextHeadNames). */
  cannotMatch(t) {
    const n = Xi(t);
    if (!n) return !1;
    for (const a of n) {
      const i = a.indexOf(":"), r = i === -1 ? a : a.slice(i + 1), s = i === -1 ? this.defaultNs : this.nativeResolver(a.slice(0, i));
      if (i !== -1 && s === null) return !1;
      const l = `${s ?? ""}\0${r}`;
      if (this.elementCount.size === 0) {
        this.elementCount.set("", 0);
        for (let c = this.doc.documentElement; c; c = c.firstElementChild ?? Ki(c)) {
          const u = `${c.namespaceURI ?? ""}\0${c.localName}`;
          this.elementCount.set(u, (this.elementCount.get(u) ?? 0) + 1);
        }
      }
      if ((this.elementCount.get(l) ?? 0) > 0) return !1;
    }
    return !0;
  }
  checkNode(t, n) {
    const a = /* @__PURE__ */ new Map();
    for (const i of t.tests) {
      if (i.skip || !i.expr || this.unavailable(i.expr)) continue;
      let r;
      try {
        r = this.evalBoolean(i.expr, n, t, a);
      } catch (c) {
        this.skipRuntime(
          c instanceof Qt ? c.message : `'${i.test}' raised an error (${Et(c)})`
        );
        continue;
      }
      if (!(i.kind === "assert" ? !r : r)) continue;
      const l = this.spanOf(n);
      this.errors.push({
        message: `[Schematron] ${this.renderMessage(i, n, t, a)}`,
        line: l?.line ?? 1,
        column: l?.column ?? 1,
        ...l ? { endLine: l.endLine, endColumn: l.endColumn } : {},
        severity: i.severity
      });
    }
  }
  spanOf(t) {
    return this.locate || (this.locate = li(this.xml, this.doc)), this.locate(t);
  }
  // ── native evaluation ──
  evaluate1(t, n, a) {
    return this.platform.evaluateXPath1(this.doc, t, n, this.nativeResolver, a);
  }
  nativeCode(t) {
    if (this.defaultNs === null) return t.code;
    let n = this.rewritten.get(t.code);
    return n === void 0 && (n = yi(t.code, this.defaultNs), this.rewritten.set(t.code, n)), n;
  }
  /** Native expression text with this node's variable values written in. */
  nativeText(t, n, a, i) {
    const r = this.nativeCode(t);
    if (t.vars.length === 0) return r;
    const s = /* @__PURE__ */ new Map();
    for (const l of t.vars) s.set(l, this.variableLiteral(l, n, a, i));
    return On(r, s);
  }
  variableLiteral(t, n, a, i) {
    const r = n?.lets.find((d) => d.name === t), s = r ? void 0 : this.pattern?.lets.find((d) => d.name === t), l = r ? i : this.globalValues, c = r ? t : s ? `${this.patternIndex}:${t}` : t;
    let u = l.get(c);
    if (!u) {
      const d = r ?? s ?? this.schema.lets.find((p) => p.name === t);
      if (!d?.expr) u = { error: `variable $${t} is not available` };
      else {
        const p = r ? a : this.doc;
        try {
          const h = this.nativeText(d.expr, r ? n : null, p, i), g = this.evaluate1(h, p, ke.ANY_TYPE), b = g.resultType === ke.NUMBER_TYPE ? vt(g.numberValue) : g.resultType === ke.STRING_TYPE ? vt(g.stringValue) : g.resultType === ke.BOOLEAN_TYPE ? vt(g.booleanValue) : null;
          u = b === null ? { error: `variable $${t} does not hold a string, number or boolean` } : { literal: b };
        } catch (h) {
          u = { error: `variable $${t} could not be evaluated (${Et(h)})` };
        }
      }
      l.set(c, u);
    }
    if ("error" in u) throw new Qt(u.error);
    return u.literal;
  }
  // ── engine dispatch ──
  selectNodes(t, n) {
    if (t.engine === "xpath2")
      return this.fx.evaluateXPathToNodes(
        t.code,
        n,
        this.facade,
        { [_e]: n },
        this.fxOptions
      );
    const a = this.nativeText(t, null, n, /* @__PURE__ */ new Map()), i = this.evaluate1(a, n, ke.ORDERED_NODE_SNAPSHOT_TYPE), r = [];
    for (let s = 0; s < i.snapshotLength; s++) r.push(i.snapshotItem(s));
    return r;
  }
  evalBoolean(t, n, a, i) {
    if (t.engine === "xpath2")
      return this.fx.evaluateXPathToBoolean(
        t.code,
        n,
        this.facade,
        { [_e]: n },
        this.fxOptions
      );
    const r = this.nativeText(t, a, n, i);
    return this.evaluate1(r, n, ke.BOOLEAN_TYPE).booleanValue;
  }
  evalString(t, n, a, i) {
    if (t.engine === "xpath2") {
      if (this.unavailable(t)) throw new Error("unavailable");
      return this.fx.evaluateXPathToStrings(
        t.code,
        n,
        this.facade,
        { [_e]: n },
        this.fxOptions
      ).join(" ");
    }
    const r = this.nativeText(t, a, n, i);
    if (t.nodes && this.schema.semantics === "2.0") {
      const s = this.evaluate1(r, n, ke.ORDERED_NODE_SNAPSHOT_TYPE), l = [];
      for (let c = 0; c < s.snapshotLength; c++)
        l.push(s.snapshotItem(c)?.textContent ?? "");
      return l.join(" ");
    }
    return this.evaluate1(r, n, ke.STRING_TYPE).stringValue;
  }
  renderMessage(t, n, a, i) {
    let r = "";
    for (const s of t.parts) {
      if (typeof s == "string") {
        r += s;
        continue;
      }
      if (s.kind === "name" && !s.expr) {
        r += Yi(n);
        continue;
      }
      try {
        r += s.expr ? this.evalString(s.expr, n, a, i) : "…";
      } catch {
        r += "…";
      }
    }
    return r.replace(/\s+/g, " ").trim();
  }
}
function Yi(e) {
  return e.nodeType === 1 || e.nodeType === 2 ? e.nodeName : "";
}
function Et(e) {
  return (e instanceof Error ? e.message : String(e)).split(`
`)[0].slice(0, 160);
}
function Ki(e) {
  let t = e;
  for (; t && !t.nextElementSibling; ) t = t.parentElement;
  return t ? t.nextElementSibling : null;
}
const Le = (e, t, n) => e === 1 ? t : n, Zi = {
  // ─── shared ───
  "app.common.close": "Close",
  "app.common.cancel": "Cancel",
  "app.loading": "Loading...",
  // ─── menu bar (Toolbar.tsx); several are also palette commands ───
  "app.menu.file": "File",
  "app.menu.edit": "Edit",
  "app.menu.view": "View",
  "app.menu.insert": "Insert",
  "app.menu.help": "Help",
  "app.menu.newDocument": "New Document",
  "app.menu.newEmptyTab": "New Empty Tab",
  "app.menu.openFile": "Open File",
  "app.menu.save": "Save",
  "app.menu.saveAs": "Save As...",
  "app.menu.closeTab": "Close Tab",
  "app.menu.undo": "Undo",
  "app.menu.redo": "Redo",
  "app.menu.find": "Find",
  "app.menu.replace": "Replace",
  "app.menu.toggleExplorer": "Toggle File Explorer",
  "app.menu.codeView": "Code View",
  "app.menu.splitView": "Split View",
  "app.menu.preview": "Preview",
  "app.menu.toggleTheme": "Toggle Dark/Light Theme",
  "app.menu.referenceChecks": "Check References (#id pointers, URIs)",
  "app.menu.commandPalette": "Command Palette",
  "app.menu.specialCharacter": "Special Character…",
  "app.menu.snippet": "Snippet…",
  "app.menu.keyboardShortcuts": "Keyboard Shortcuts",
  "app.menu.reportProblem": "Report a Problem…",
  "app.menu.about": "About oXide TEI Editor",
  // ─── toolbar buttons ───
  "app.toolbar.schema": "Schema",
  "app.toolbar.wrapTip": "Wrap selection with tag",
  "app.toolbar.wrapHint": "Select text first",
  "app.toolbar.wrap": "Wrap",
  "app.toolbar.searchTip": "Search for tags",
  "app.toolbar.search": "Search",
  "app.toolbar.editorViewTip": "Editor view",
  "app.toolbar.splitViewTip": "Split view",
  "app.toolbar.previewViewTip": "Preview view",
  "app.toolbar.code": "Code",
  "app.toolbar.split": "Split",
  "app.toolbar.preview": "Preview",
  // ─── command palette (App.tsx commands + CommandPalette.tsx) ───
  "app.cmd.loadSchema": "Load Schema (.rng)...",
  "app.cmd.showProblems": "Show All Problems",
  "app.cmd.insertCharacter": "Insert Special Character…",
  "app.cmd.insertSnippet": "Insert Snippet…",
  "app.category.file": "File",
  "app.category.edit": "Edit",
  "app.category.view": "View",
  "app.category.search": "Search",
  "app.category.schema": "Schema",
  "app.category.insert": "Insert",
  "app.category.help": "Help",
  "app.category.other": "Other",
  "app.palette.placeholder": "Type a command or search...",
  "app.palette.searchLabel": "Command search",
  "app.palette.listLabel": "Commands",
  "app.palette.empty": "No matching commands",
  "app.palette.navigate": "↑↓ Navigate",
  "app.palette.select": "↵ Select",
  "app.palette.close": "esc Close",
  // ─── context menu ───
  "app.contextMenu.label": "Context menu",
  // ─── App.tsx: files, insert, autosave, recovery ───
  "app.opened": (e) => `Opened ${e}`,
  "app.alreadyOpen": (e) => `${e} is already open — switched to its tab`,
  "app.openFailed": (e) => `Could not open file: ${e}`,
  "app.insertNeedsEditor": "Open a document in the code editor first.",
  "app.autosave.saveUnavailable": "Autosave unavailable in this browser session (often Private/Incognito mode). Save manually before closing.",
  "app.autosave.loadUnavailable": "Could not check for recoverable autosaves (storage unavailable).",
  "app.recovery.recovered": (e) => e === 1 ? "Document recovered successfully" : `${e} documents recovered successfully`,
  "app.recovery.failed": (e) => `Could not recover ${e} — the autosaved copy is kept and offered again next time.`,
  "app.recovery.untitled": "Untitled",
  "app.about.message": (e) => `v${e}

A lightweight, browser-based TEI XML editor for Digital Humanities researchers.

• Schema-aware autocomplete
• Real-time validation
• Multiple document tabs
• Dark/Light themes`,
  "app.conflict.title": "File Changed on Disk",
  "app.conflict.message": (e) => `"${e}" was changed on disk after this tab opened or last saved it — by another program or another tab. Overwrite the file with this tab's text? (Cancel writes nothing; use Save As to keep both.)`,
  "app.conflict.overwrite": "Overwrite",
  "app.unsaved.title": "Unsaved Changes",
  "app.unsaved.message": (e) => `"${e}" has unsaved changes. Close anyway?`,
  // ─── Help (HelpDialog.tsx, helpShortcuts.ts, utils/appShortcuts.ts) ───
  "app.help.title": "Keyboard Shortcuts",
  "app.help.listLabel": "Shortcut list",
  "app.help.tip": "💡 Tip: In the Outline panel, click nodes to jump to that line in the editor.",
  "app.help.section.file": "File and tabs",
  "app.help.section.view": "View",
  "app.help.section.edit": "Edit",
  "app.help.section.editor": "Editor",
  "app.help.section.problems": "Problems",
  "app.help.section.insert": "Insert",
  "app.help.section.autocomplete": "Autocomplete",
  "app.shortcut.newDocument": "New document (from a template)",
  "app.shortcut.newEmptyTab": "New empty tab",
  "app.shortcut.openFile": "Open file",
  "app.shortcut.save": "Save",
  "app.shortcut.saveAs": "Save as…",
  "app.shortcut.closeTab": "Close tab",
  "app.shortcut.goToTab": "Go to tab 1 … 8",
  "app.shortcut.commandPalette": "Command palette",
  "app.shortcut.toggleExplorer": "Show/hide the file explorer",
  "app.shortcut.problems": "List all problems, grouped by kind",
  "app.shortcut.specialCharacters": "Insert a special character",
  "app.shortcut.undo": "Undo",
  "app.shortcut.redo": "Redo",
  "app.shortcut.find": "Find and replace (search panel)",
  "app.shortcut.findNext": "Find next",
  "app.shortcut.findPrevious": "Find previous",
  "app.shortcut.goToLine": "Go to line",
  "app.shortcut.selectNext": "Select next occurrence",
  "app.shortcut.toggleComment": "Toggle comment",
  "app.shortcut.indent": "Indent",
  "app.shortcut.outdent": "Outdent",
  "app.shortcut.indentLine": "Indent line",
  "app.shortcut.outdentLine": "Outdent line",
  "app.shortcut.moveLineUp": "Move line up",
  "app.shortcut.moveLineDown": "Move line down",
  "app.shortcut.fold": "Fold block",
  "app.shortcut.unfold": "Unfold block",
  "app.shortcut.nextProblem": "Go to the next problem",
  "app.shortcut.showSuggestions": "Show suggestions",
  "app.shortcut.acceptSuggestion": "Accept suggestion",
  "app.shortcut.dismissSuggestions": "Dismiss suggestions",
  // ─── schema selector (SchemaSelector.tsx) ───
  "app.schemaSelector.title": "Select the schema for the current document",
  "app.schemaSelector.label": "Schema for the current document",
  "app.schemaSelector.placeholder": "Schema...",
  "app.schemaSelector.missing": (e, t) => `${e} (${t ? "restoring…" : "not loaded"})`,
  "app.schemaSelector.loadTip": "Load a RELAX NG schema file (.rng) for this document — you can also drop the file onto the editor",
  "app.schemaSelector.load": "Load…",
  "app.schemaSelector.writeTip": (e) => `Declare this schema in the document: writes <?xml-model href="${e}"?> into its prolog (replacing an existing RELAX NG declaration)`,
  "app.schemaSelector.write": "Write to document",
  "app.schemaSelector.hostTitle": "This schema was supplied by the page that embeds the editor",
  "app.schemaSelector.manageTip": "Uploaded schemas remembered in this browser — remove ones you no longer need",
  "app.schemaSelector.manageLabel": (e) => `Manage uploaded schemas (${e})`,
  "app.schemaSelector.manage": (e) => `Uploaded (${e})…`,
  "app.schemaSelector.removeTitle": "Remove schema?",
  "app.schemaSelector.removeMessage": (e, t, n) => `Remove "${e}" (${t}) from this browser?` + (n > 0 ? ` ${n} open ${Le(n, "document uses", "documents use")} it and will only be checked for well-formedness until you load the file again.` : " You can load the file again at any time."),
  "app.schemaSelector.remove": "Remove",
  "app.schemaSelector.checks": (e) => `${e} ${Le(e, "check", "checks")}`,
  "app.schemaSelector.rulesTip": (e, t) => `This schema embeds Schematron rules: ${e} (details: the Schematron counts in the status bar). Click to turn them ${t ? "off" : "on"}.`,
  "app.schemaSelector.rules": (e) => `Schema rules: ${e ? "on" : "off"}`,
  // ─── uploaded schemas dialog (CustomSchemasDialog.tsx) ───
  "app.customSchemas.title": "Uploaded schemas",
  "app.customSchemas.intro": "Schemas you loaded are remembered in this browser. Remove one you no longer need.",
  "app.customSchemas.empty": "No uploaded schemas.",
  "app.customSchemas.meta": (e, t, n) => `${e} · ${t} ${Le(t, "element", "elements")}` + (n > 0 ? ` · used by ${n} open ${Le(n, "document", "documents")}` : ""),
  "app.customSchemas.unrestored": "could not be restored",
  "app.customSchemas.removeLabel": (e) => `Remove schema ${e}`,
  "app.customSchemas.remove": "Remove…",
  // ─── Schematron rules control (SchematronSelector.tsx) ───
  "app.rulesSelector.activeTip": (e, t) => `Schematron rules: ${e}${t ? ` — ${t}` : ""}. Click to remove.`,
  "app.rulesSelector.active": (e) => `Rules: ${e} ✕`,
  "app.rulesSelector.detailsTip": "Which rules run, which are skipped and why",
  "app.rulesSelector.detailsLabel": (e) => `Rule details: ${e}`,
  "app.rulesSelector.details": "Details",
  "app.rulesSelector.loadTip": "Load Schematron project rules (.sch) — validated on top of the schema. Choose included files together with it.",
  "app.rulesSelector.load": "Rules...",
  // ─── tag search panel + XPath search ───
  "app.search.title": "Search",
  "app.search.placeholder": "Search...",
  "app.search.tagTip": "Search by tag name",
  "app.search.tag": "Tag",
  "app.search.attrTip": "Search by attribute",
  "app.search.attr": "Attr",
  "app.search.textTip": "Search text content",
  "app.search.text": "Text",
  "app.search.noMatches": "No matches found",
  "app.search.line": (e) => `Ln ${e}`,
  "app.search.limited": "Results limited to 100 matches",
  "app.search.count": (e) => `${e} ${Le(e, "match", "matches")}`,
  "app.xpath.previous": "Previous (Shift+Enter)",
  "app.xpath.next": "Next (Enter)",
  "app.xpath.clear": "Clear",
  "app.xpath.more": (e) => `+${e} more results`,
  "app.xpath.invalidXml": "Invalid XML document",
  "app.xpath.invalidSyntax": "Invalid XPath syntax",
  "app.xpath.invalidExpression": "Invalid XPath expression",
  // ─── wrap dialog (WrapTagDialog.tsx) ───
  "app.wrap.title": "Wrap Selection with Tag",
  "app.wrap.selected": "Selected:",
  "app.wrap.placeholder": "Type tag name or filter...",
  "app.wrap.customHint": "Press Enter to wrap with custom tag:",
  // ─── SchemaIntake.tsx ───
  "app.intake.fileInput": "Schema file",
  "app.intake.rulesLoaded": (e, t) => `Rules loaded: ${e} — ${t}`,
  "app.intake.schemaLoaded": (e, t, n, a, i) => `Schema loaded: ${e} — ${t} ${Le(t, "element", "elements")}` + (n ? ` from ${n} files` : "") + (a !== null ? `, embedded Schematron: ${a}` : "") + (i > 1 ? ` · applied to ${i} open documents` : ""),
  "app.intake.declaredNotLoaded": (e, t) => `${e} declares the schema "${t}.rng", which is not loaded yet — only well-formedness is checked. Use "Load…" next to the schema list (or drop the .rng file here).`
}, Qi = {
  // ─── parts used inside the messages ───
  "diag.anyElement": "any element",
  "diag.more": (e) => `… (${e} more)`,
  // ─── RELAX NG engine (schema/relaxng/validate.ts) ───
  "diag.badTextValue": (e, t) => `"${e}" is not a valid value for <${t}>`,
  "diag.textNotAllowed": (e) => `Text is not allowed in <${e}>`,
  "diag.incompleteMissing": (e, t) => `<${e}> is incomplete: missing ${t}`,
  "diag.incomplete": (e) => `<${e}> is incomplete: required content is missing`,
  "diag.unknownElement": (e) => `Unknown element <${e}>`,
  "diag.notAllowedYet": (e) => `<${e}> is not allowed here yet`,
  "diag.notAllowedIn": (e, t) => `<${e}> is not allowed here in <${t}>`,
  "diag.notAllowedAsRoot": (e) => `<${e}> is not allowed here as the document element`,
  "diag.expected": (e) => `; expected ${e}`,
  "diag.wrongNamespace": (e) => `<${e}> is in the wrong namespace for this schema`,
  "diag.attributeNotAllowed": (e, t) => `Attribute "${e}" is not allowed on <${t}>`,
  "diag.badAttributeValue": (e, t, n) => `Invalid value "${e}" for attribute "${t}" on <${n}>.`,
  "diag.allowedValues": (e) => ` Allowed: ${e}`,
  "diag.missingAttributes": (e, t, n) => `<${e}> is missing required attribute${t === 1 ? "" : "s"}: ${n}`,
  "diag.duplicateId": (e, t) => `Duplicate ${e} "${t}" — an ID must be unique in the document`,
  "diag.danglingIdref": (e, t, n) => `"${e}" in attribute "${t}" on <${n}> does not refer to any ID in the document`,
  "diag.badPercent": (e, t, n) => `"${e}" in attribute "${t}" on <${n}> has a "%" that is not followed by two hexadecimal digits`,
  "diag.twoHashes": (e, t, n) => `"${e}" in attribute "${t}" on <${n}> has more than one "#"`,
  "diag.danglingPointer": (e, t, n) => `"${e}" in attribute "${t}" on <${n}> points to no xml:id in this document`,
  "diag.truncated": (e) => `Only the first ${e} problems are listed — the document has more from here on. Fix these and the rest will show.`,
  // ─── well-formedness and basic checks (schema/xmlValidator.ts; the outline's
  // tolerant parser, Outline/outlineModel.ts) ───
  "diag.badTagStart": 'Invalid character after "<"',
  "diag.orphanClosingTag": (e) => `Orphan closing tag </${e}> without matching opening tag`,
  "diag.unclosedTag": (e) => `Unclosed tag <${e}>`,
  "diag.closingTagMismatch": (e, t) => `Expected </${e}>, found </${t}>`,
  "diag.notWellFormed": "XML is not well-formed",
  "diag.requiresChild": (e, t) => `<${e}> requires <${t}> child element`,
  "diag.notAllowedInside": (e, t) => `<${e}> is not allowed inside <${t}>`,
  "diag.unknownAttribute": (e, t) => `Unknown attribute "${e}" on <${t}>`,
  "diag.badAttributeValueBasic": (e, t, n) => `Invalid value "${e}" for @${t}. Allowed: ${n}`,
  "diag.missingAttribute": (e, t) => `Missing required attribute "${e}" on <${t}>`,
  "diag.selfClosingNeedsChildren": (e, t) => `<${e}/> is self-closing but requires children: ${t}`,
  "diag.shouldBeEmpty": (e) => `<${e}> should be empty but contains children`,
  "diag.choiceViolation": (e, t, n) => `<${e}> cannot be used together with <${t}> inside <${n}> (choice violation)`,
  "diag.minOccurs": (e, t, n) => `<${e}> must appear at least ${t} time(s) in <${n}>`,
  "diag.maxOccurs": (e, t, n) => `<${e}> can appear at most ${t} time(s) in <${n}>`,
  "diag.entitiesNotExpandedHere": (e) => `Limited checking: the entities ${e} cannot be expanded here (declared outside the document, or containing markup) — the document was checked for well-formedness only, not against the schema`,
  "diag.entityNotExpandedHere": (e) => `Limited checking: the entity ${e} cannot be expanded here (declared outside the document, or containing markup) — the document was checked for well-formedness only, not against the schema`,
  "diag.entitiesNotExpandedBasic": (e) => `Limited checking: the entities ${e} are not expanded by the basic checks of this schema — the document was checked for well-formedness only, not against the schema`,
  "diag.entityNotExpandedBasic": (e) => `Limited checking: the entity ${e} are not expanded by the basic checks of this schema — the document was checked for well-formedness only, not against the schema`,
  // ─── corpus validation (core/corpus.ts) ───
  "diag.customSchemaNotLoaded": (e) => `Schema "${e}.rng" is not loaded — only well-formedness was checked`,
  "diag.builtinSchemaNotLoaded": (e) => `Schema "${e}" could not be loaded — only well-formedness was checked`,
  "diag.fileUnreadable": (e) => `Could not read file: ${e}`,
  // ─── Schematron (schema/schematron.ts); rule text itself is the rule author's ───
  "diag.schematronSkipped": (e, t, n) => `[Schematron] ${e} check${e === 1 ? "" : "s"} of “${t}” could not be evaluated on this document: ${n}`,
  // ─── CodeMirror's own phrases (search panel, lint panel, folding…) ───
  "cm.find": "Find",
  "cm.replace": "Replace",
  "cm.next": "next",
  "cm.previous": "previous",
  "cm.all": "all",
  "cm.matchCase": "match case",
  "cm.regexp": "regexp",
  "cm.byWord": "by word",
  "cm.replaceOne": "replace",
  "cm.replaceAll": "replace all",
  "cm.close": "close",
  "cm.currentMatch": "current match",
  "cm.onLine": "on line",
  "cm.replacedMatches": "replaced $ matches",
  "cm.replacedMatchOnLine": "replaced match on line $",
  "cm.goToLine": "Go to line",
  "cm.go": "go",
  "cm.selectionDeleted": "Selection deleted",
  "cm.diagnostics": "Diagnostics",
  "cm.noDiagnostics": "No diagnostics",
  "cm.completions": "Completions",
  "cm.controlCharacter": "Control character",
  "cm.foldedCode": "folded code",
  "cm.unfold": "unfold",
  "cm.foldLine": "Fold line",
  "cm.unfoldLine": "Unfold line",
  "cm.foldedLines": "Folded lines",
  "cm.unfoldedLines": "Unfolded lines",
  "cm.to": "to"
}, Jt = (e) => `${e} folder${e === 1 ? "" : "s"}`, Ji = {
  // ─── shared dialog buttons ───
  "files.dialog.ok": "OK",
  "files.dialog.cancel": "Cancel",
  "files.dialog.appName": "oXide TEI Editor",
  // ─── file explorer ───
  "files.explorer.title": "EXPLORER",
  "files.explorer.openFailed": (e, t) => `Could not open ${e}: ${t}`,
  "files.explorer.readFailed": (e, t) => `Could not read ${e}: ${t}`,
  "files.explorer.openFileFailed": (e) => `Could not open file: ${e}`,
  "files.explorer.menuOpen": "Open",
  "files.explorer.menuUseAsSchema": "Use as Schema",
  "files.explorer.menuCopyPath": "Copy Path",
  "files.explorer.menuCopyName": "Copy Name",
  "files.explorer.getStarted": "Open a file to get started",
  "files.explorer.foldersHint": "Project folders are supported in Chrome and Edge browsers",
  "files.explorer.welcome": "Open a project or file",
  "files.explorer.welcomeHint": "Choose a project folder to browse multiple files, or open a single document",
  "files.explorer.openProject": "Open Project",
  "files.explorer.openFile": "Open File",
  "files.explorer.loading": "Loading...",
  "files.explorer.refreshLabel": "Refresh file list",
  "files.explorer.refresh": "Refresh",
  "files.explorer.closeLabel": "Close project",
  "files.explorer.closeTitle": "Close Project",
  "files.explorer.treeLabel": (e) => `Files in ${e ?? "project"}`,
  "files.explorer.noFiles": "No XML files found",
  // ─── new document ───
  "files.newDoc.title": "New TEI Document",
  "files.newDoc.create": "Create",
  "files.template.minimal.name": "Minimal",
  "files.template.minimal.description": "Bare-bones TEI document with just the required elements",
  "files.template.letter.name": "Letter",
  "files.template.letter.description": "Correspondence template with opener, body, and closer",
  "files.template.drama.name": "Drama",
  "files.template.drama.description": "Play or dramatic text with cast list, acts, and scenes",
  "files.template.prose.name": "Prose",
  "files.template.prose.description": "Prose text with chapters and paragraphs",
  "files.template.verse.name": "Verse",
  "files.template.verse.description": "Poem with stanzas (lg) and numbered lines (l)",
  // ─── autosave recovery ───
  "files.recovery.title": (e) => e > 1 ? "Recover Documents" : "Recover Document",
  "files.recovery.message": (e, t) => {
    const n = e > 1;
    return `Found ${e} autosaved document${n ? "s" : ""} that ${n ? "were" : "was"} not saved: ${t}. Recover ${n ? "them" : "it"} into new tab${n ? "s" : ""}? Discard deletes ${n ? "these copies" : "this copy"}; closing this prompt keeps ${n ? "them" : "it"} for next time.`;
  },
  "files.recovery.untitled": "Untitled",
  "files.recovery.recover": "Recover",
  "files.recovery.discard": "Discard",
  // ─── saving, opening, dropping ───
  "files.save.downloaded": (e) => `Downloaded ${e} — check your Downloads folder`,
  "files.save.saved": (e) => `Saved ${e}`,
  "files.save.savedAs": (e) => `Saved as ${e}`,
  "files.save.savedPending": (e) => `Saved ${e} — edits made while saving are not saved yet`,
  "files.save.savedAsPending": (e) => `Saved as ${e} — edits made while saving are not saved yet`,
  "files.save.failed": (e) => `Save failed: ${e}`,
  "files.drop.opened": (e) => `Opened ${e}`,
  "files.drop.openedCount": (e) => `Opened ${e} files`,
  "files.drop.openFailed": (e) => `Failed to open ${e}`,
  "files.drop.skipped": (e) => `Skipped ${e} non-XML file${e === 1 ? "" : "s"}`,
  "files.picker.xmlFiles": "XML Files",
  "files.picker.noFolders": "Folder opening requires Chrome or Edge browser. In Firefox or Safari, you can still open individual XML files.",
  // ─── project folder ───
  "files.workspace.openFailed": (e) => `Could not open the folder: ${e}`,
  "files.workspace.readFailed": (e, t) => `Could not read the folder "${e}": ${t}`,
  "files.workspace.refreshFailed": (e) => `Could not refresh the file tree: ${e}`,
  "files.tree.unreadable": (e, t) => `${Jt(e)} could not be read (${t})`,
  "files.tree.tooDeep": (e, t) => `${Jt(e)} ${e === 1 ? "is" : "are"} nested too deeply to scan (${t})`,
  "files.tree.incomplete": (e) => `The file tree is incomplete: ${e}. Files there are not shown and not validated.`,
  // ─── stored schemas ───
  "files.storedSchema.tooLarge": (e) => `${e} is too large to be remembered in this browser — it is loaded now, but after a reload you will have to load the file again.`,
  "files.storedSchema.storageFailed": (e) => `${e} could not be saved in this browser's storage — it is loaded now, but after a reload you will have to load the file again.`,
  "files.storedSchema.evicted": (e, t, n) => `Only ${e} uploaded schemas are remembered: ${t} ${n === 1 ? "was" : "were"} removed from this browser's storage. ${n === 1 ? "It stays" : "They stay"} loaded until you reload the page.`,
  "files.storedSchema.builtinFailed": (e) => `The ${e} schema could not be loaded. Documents that use it are only checked for well-formedness until it loads — click the schema warning in the status bar to retry.`,
  "files.storedSchema.needsIncludes": "It includes other files that were not stored with it (saved by an older version) — load the files again together.",
  "files.storedSchema.includeError": "Its included files no longer fit together — load the files again.",
  "files.storedSchema.unreadable": "The stored copy could not be read as a RELAX NG schema.",
  // ─── insert dialogs (shared) ───
  "files.insert.close": "Close",
  "files.insert.insert": "Insert",
  // ─── special-character palette ───
  "files.palette.title": "Insert special character",
  "files.palette.searchPlaceholder": "Search: macron, dot below, U+0101…",
  "files.palette.searchLabel": "Search characters by name or code point",
  "files.palette.groupLabel": "Character group",
  "files.palette.allGroups": "All groups",
  "files.palette.asReference": "Insert as a character reference (&#x…;)",
  "files.palette.listLabel": "Characters",
  "files.palette.noMatch": (e) => `No character matches “${e}”.`,
  "files.palette.hint": (e) => `${e} character${e === 1 ? "" : "s"} · ↑↓ to choose · Enter to insert · Esc to close`,
  "files.charGroup.indicTransliteration": "Indic transliteration",
  "files.charGroup.semiticTransliteration": "Semitic transliteration",
  "files.charGroup.latinLetters": "Latin letters",
  "files.charGroup.combiningMarks": "Combining marks",
  "files.charGroup.punctuation": "Punctuation",
  "files.charGroup.editorialSigns": "Editorial signs",
  "files.charGroup.spacesAndJoiners": "Spaces and joiners",
  "files.charGroup.indicPunctuation": "Indic punctuation",
  "files.charGroup.eastAsianPunctuation": "East Asian punctuation",
  "files.charGroup.greek": "Greek",
  // ─── snippets ───
  "files.snippets.title": "Snippets",
  "files.snippets.editTitle": "Edit snippet",
  "files.snippets.newTitle": "New snippet",
  "files.snippets.readFailed": "Your snippets could not be read: the browser storage is not available. Built-in snippets still work.",
  "files.snippets.saved": (e) => `Saved “${e}”.`,
  "files.snippets.deleted": (e) => `Deleted “${e}”.`,
  "files.snippets.search": "Search snippets",
  "files.snippets.new": "New…",
  "files.snippets.builtIn": "built-in",
  "files.snippets.noMatch": (e) => `No snippet matches “${e}”.`,
  "files.snippets.textOf": (e) => `Text of ${e}`,
  "files.snippets.hint": "${cursor} marks where the caret goes, ${selection} is replaced by the selected text.",
  "files.snippets.edit": "Edit…",
  "files.snippets.delete": "Delete…",
  "files.snippets.copy": "Copy…",
  "files.snippets.copyName": (e) => `${e} (copy)`,
  "files.snippets.name": "Name",
  "files.snippets.text": "Text",
  "files.snippets.save": "Save",
  "files.snippets.deleteLabel": "Delete snippet",
  "files.snippets.deleteQuestion": (e) => `Delete the snippet “${e}”? This cannot be undone.`,
  "files.snippets.keep": "Keep",
  "files.snippets.deleteConfirm": "Delete",
  "files.snippets.problem.emptyName": "Give the snippet a name.",
  "files.snippets.problem.tooLarge": (e, t) => `The snippet is too large (name up to ${e} characters, text up to ${t.toLocaleString("en")}).`,
  "files.snippets.problem.tooMany": (e) => `You already have ${e} snippets — delete one first.`,
  "files.snippets.problem.notFound": "That snippet no longer exists (deleted in another tab?).",
  "files.snippets.problem.storage": "The snippet could not be saved: the browser storage is not available (private mode, or full).",
  "files.snippet.div": "Division with heading",
  "files.snippet.lg": "Verse stanza (lg / l)",
  "files.snippet.note": "Note",
  "files.snippet.choiceSic": "Correction (choice / sic / corr)",
  "files.snippet.choiceAbbr": "Abbreviation (choice / abbr / expan)",
  "files.snippet.namePerson": 'Person name with reference (name type="person")',
  "files.snippet.gap": "Gap (illegible)",
  "files.snippet.pb": "Page break",
  // ─── AI demo panel ───
  "files.ai.quickActions": "Quick Actions:",
  "files.ai.title": "TEI Assistant",
  "files.ai.demo": "Demo",
  "files.ai.clear": "Clear chat history",
  "files.ai.demoNotice": "Demo only — answers are canned samples, not from an AI model. Nothing you type is sent anywhere, and nothing here changes your document.",
  "files.ai.welcome": "This panel shows what a TEI encoding assistant could look like.",
  "files.ai.welcomeHint": "Type a question or use a Quick Action to see a sample answer.",
  "files.ai.loadOlder": (e) => `↑ Load ${e} older message${e === 1 ? "" : "s"}`,
  "files.ai.loadOlderLabel": (e) => `Load ${e} older message${e === 1 ? "" : "s"}`,
  "files.ai.hidden": (e) => `(${e} hidden)`,
  "files.ai.send": "Send message (Enter)",
  "files.ai.unknownError": "Unknown error",
  // ─── notifications, updates ───
  "files.toast.region": "Notifications",
  "files.toast.dismiss": "Dismiss notification",
  "files.update.waiting": "A new version of oXide is ready. Save your work, then reload to update.",
  "files.update.activatedElsewhere": "oXide was updated in another tab. Save your work, then reload this tab to use the new version.",
  "files.update.reload": "Reload"
}, Z = (e) => e === 1 ? "" : "s", er = {
  // ─── shared ───
  "panels.close": "Close",
  "panels.cancel": "Cancel",
  "panels.outline": "Outline",
  "panels.preview": "Preview",
  "panels.problems": "Problems",
  "panels.line": (e) => `Line ${e}`,
  "panels.lineShort": (e) => `Ln ${e}`,
  "panels.lineMessage": (e, t) => `Line ${e}: ${t}`,
  "panels.lineColumn": (e, t) => `Ln ${e}, Col ${t}`,
  "panels.goToLine": (e) => `Go to line ${e}`,
  "panels.errors": (e) => `${e} error${Z(e)}`,
  "panels.warnings": (e) => `${e} warning${Z(e)}`,
  "panels.referenceWarnings": (e) => `${e} reference warning${Z(e)}`,
  "panels.level.full": "fully checked",
  "panels.level.limited": "limited checking",
  "panels.level.basic": "basic checking",
  "panels.level.none": "not checked against a schema",
  // ─── app shell, right panel ───
  "panels.shell.toolbar": "Main toolbar",
  "panels.shell.workspace": "Editor workspace",
  "panels.right.loading": "Loading...",
  "panels.right.outlineTitle": "XML structure tree",
  "panels.right.previewTitle": "Rendered HTML preview",
  "panels.right.problemsTitle": "Validate every file in the workspace",
  "panels.right.aiTitle": "Demo of an AI assistant — canned sample answers, not an AI model",
  "panels.right.aiLabel": "AI demo (sample answers, not an AI model)",
  "panels.right.ai": "AI (demo)",
  // ─── status bar ───
  "panels.status.label": "Editor status",
  "panels.status.errorsTitle": "Click to go to first error • Double-click to see all errors",
  "panels.status.errorsAria": (e, t) => `${t ? "More than " : ""}${e} validation error${Z(e)}. Press Enter to go to first error.`,
  "panels.status.errorsSummary": (e, t, n) => `${e} error${Z(t)}: ${n}`,
  "panels.status.showAllTitle": "Show all problems, grouped by kind",
  "panels.status.showAllAria": (e, t, n) => `Show all ${e} problem${Z(t)}${n < t ? ` (${n} kind${Z(n)})` : ""}`,
  "panels.status.showAll": (e, t) => t < e ? `All (${t} kind${Z(t)})…` : "All…",
  "panels.status.restoring": "Restoring stored schemas…",
  "panels.status.loadingSchema": "Loading schema…",
  "panels.status.checking": "Checking…",
  "panels.status.wellFormedLimitedAria": "Document is well-formed; not checked against the schema",
  "panels.status.wellFormedNoSchemaAria": "Document is well-formed; schema not loaded",
  "panels.status.wellFormedLimited": "Well-formed (not checked against the schema)",
  "panels.status.wellFormedNoSchema": "Well-formed (not checked against a schema)",
  "panels.status.validAria": "Document is valid",
  "panels.status.valid": "Valid",
  "panels.status.noErrorsAria": (e) => `No errors found; ${e ? "limited" : "basic"} checking only`,
  "panels.status.noErrors": (e) => `No errors found (${e ? "limited" : "basic"} checking)`,
  "panels.status.limitedTitle": "The full grammar is not available, so simpler rules were used — some errors can be missed.",
  "panels.status.basicTitle": "This schema has no usable grammar, so simpler rules were used — some errors can be missed.",
  "panels.status.currentFile": "Current file",
  "panels.status.untitled": "Untitled",
  "panels.status.cursorAria": (e, t) => `Cursor at line ${e}, column ${t}`,
  "panels.status.missingTitle": (e) => `This document declares ${e}.rng, which is not loaded. Click to choose the file.`,
  "panels.status.missing": (e) => `⚠ ${e}.rng not loaded — click to load`,
  "panels.status.loadFailedTitle": (e, t) => `The ${e} schema could not be loaded (${t}). The document is only checked for well-formedness. Click to try again.`,
  "panels.status.loadingNamed": (e) => `Loading ${e}…`,
  "panels.status.notInBuild": (e) => `${e} is not in this build`,
  "panels.status.notInBuildTitle": (e) => `This copy of the editor has no built-in schemas (slim build), so ${e} cannot be used: the document is only checked for well-formedness. The page that embeds the editor supplies the schema.`,
  "panels.status.loadFailed": (e) => `⚠ ${e} could not be loaded — click to retry`,
  "panels.status.grammarFailedTitle": (e, t) => `The full ${e} grammar could not be loaded (${t}). The document is checked with simpler rules that can miss some errors. Click to try again.`,
  "panels.status.loadingGrammar": "Loading the full grammar…",
  "panels.status.grammarFailed": "Limited checking — full grammar could not be loaded (retry)",
  "panels.status.entitiesLimited": "Limited checking — entities not expanded",
  "panels.status.referencesTitle": "Pointers (#id) that name no xml:id in this document, or malformed URIs. These are warnings, not validity errors. Turn the check off in View › Check References.",
  "panels.status.schemaAria": (e, t, n) => `Schema: ${e} with ${t} elements${n ? " (assumed: the document declares no schema)" : ""}`,
  "panels.status.assumedTitle": (e) => `The document declares no schema (no <?xml-model?>), so ${e} is assumed. Choose a schema in the toolbar and use "Write to document" to declare it.`,
  "panels.status.assumed": " — assumed, none declared",
  "panels.status.hostSchema": " — from the embedding page",
  "panels.status.hostSchemaTitle": (e) => `The page that embeds the editor supplied ${e}. It is used whatever schema the document itself declares.`,
  "panels.status.basicChecking": "basic checking",
  "panels.status.basicCheckingTitle": "This schema could not be compiled into a full grammar (it uses a RELAX NG construct the editor does not support), so documents are checked with simpler rules.",
  "panels.status.problemsHeading": (e, t, n, a) => `Problems (${e}${n < t ? ` in ${n} kind${Z(n)}` : ""})` + (a > 0 ? ` · ${a} reference warning${Z(a)}` : ""),
  "panels.status.closeProblems": "Close problems list",
  "panels.status.notChecked": "Not checked yet.",
  "panels.status.noProblems": "No problems in this document.",
  "panels.status.problemsList": "Problems in this document",
  // ─── grouped diagnostics ───
  "panels.diag.hide": "Hide the locations",
  "panels.diag.show": "Show every location",
  "panels.diag.occurrences": (e) => `${e} occurrence${Z(e)}`,
  "panels.diag.locationsOf": (e) => `Locations of: ${e}`,
  // ─── Problems panel (workspace validation) ───
  "panels.problems.gone": (e) => `${e} is no longer in the open folder — refresh the file tree or validate again.`,
  "panels.problems.openFailed": (e, t) => `Could not open ${e}: ${t}`,
  "panels.problems.runTitle": "Validate every XML file in the workspace",
  "panels.problems.needsFolder": "Open a project folder first",
  "panels.problems.validating": (e, t) => `Validating… ${e}/${t}`,
  "panels.problems.validate": "Validate workspace",
  "panels.problems.cancelAria": "Cancel workspace validation",
  "panels.problems.noFolder": "Open a project folder to validate the whole corpus.",
  "panels.problems.intro": "Run “Validate workspace” to check every XML file against its schema and the active Schematron rules.",
  "panels.problems.cancelled": (e, t) => `Cancelled — partial results: only ${e} of ${t} file${Z(t)} were checked.`,
  "panels.problems.filesChecked": (e) => `${e} file${Z(e)} checked`,
  "panels.problems.schemaFilesSkipped": (e) => ` (${e} schema file${Z(e)} skipped)`,
  "panels.problems.schematronSkipped": (e, t) => `${e} Schematron check${Z(e)} could not be evaluated in ${t} file${Z(t)} (not counted as problems).`,
  "panels.problems.levels": (e) => `Checking: ${e}. Files checked without the full grammar can still contain errors.`,
  "panels.problems.levelCount": (e, t) => `${e} ${t}`,
  "panels.problems.cleanSoFar": "No problems in the files checked so far",
  "panels.problems.allValid": "✓ All files valid",
  "panels.problems.cleanPartial": (e, t) => `No problems found — but only ${e} of ${t} file${t === 1 ? " was" : "s were"} fully checked`,
  "panels.problems.refsBelow": " (reference warnings below)",
  "panels.problems.levelTitle": "How thoroughly this file was checked",
  "panels.problems.refTitle": "Reference warnings (pointers to no xml:id, malformed URIs)",
  "panels.problems.refCount": (e) => `${e} ref`,
  "panels.problems.skippedTitle": "Schematron checks that could not be evaluated on this file",
  "panels.problems.notEvaluated": (e) => `${e} not evaluated`,
  "panels.problems.listLabel": (e) => `Problems in ${e}`,
  // ─── Schematron rules ───
  "panels.rules.counts": (e, t) => `${e} active · ${t} skipped`,
  "panels.rules.schemaRules": (e) => `Schema rules (${e})`,
  "panels.rules.projectRules": (e) => `Project rules: ${e}`,
  "panels.rules.xpath1": (e) => `XPath 1.0 rules (${e ? `queryBinding "${e}"` : "no queryBinding"})`,
  "panels.rules.xpath2": (e) => `XPath 2.0 rules (${e ? `queryBinding "${e}"` : "no queryBinding"})`,
  "panels.rules.off": "Schematron: off",
  "panels.rules.button": (e, t) => `Schematron: ${e}${t > 0 ? ` · ${t} not evaluated here` : ""}`,
  "panels.rules.buttonTitle": "Which Schematron rules run, which are skipped and why",
  "panels.rules.loadingXPath2": " (loading XPath 2.0…)",
  "panels.rules.title": "Schematron rules",
  "panels.rules.none": "No Schematron rules apply to this document.",
  "panels.rules.turnedOff": " — turned off",
  "panels.rules.phase": (e) => ` · phase "${e}"`,
  "panels.rules.engineLoaded": "XPath 2.0 engine loaded.",
  "panels.rules.engineLoading": (e) => `Loading the XPath 2.0 engine… (${e} check${Z(e)} wait for it)`,
  "panels.rules.engineFailed": (e) => `The XPath 2.0 engine could not be loaded (${e}).`,
  "panels.rules.retrying": "Retrying…",
  "panels.rules.retry": "Retry",
  "panels.rules.skipsOf": (e) => `Skipped checks of ${e}`,
  "panels.rules.checks": (e) => `${e} check${Z(e)}: `,
  "panels.rules.onDocument": "On this document",
  "panels.rules.note": "Skipped checks are never reported as errors: a document can still break a rule that was skipped.",
  // ─── problem report dialog (the report text itself stays English) ───
  "panels.report.copied": "Report copied to the clipboard",
  "panels.report.copyFailed": "Could not copy — select the text and copy it manually",
  "panels.report.title": "Report a Problem",
  "panels.report.question": "What happened, and what did you expect?",
  "panels.report.placeholder": "e.g. I loaded my .rng file and a valid document shows errors…",
  "panels.report.details": "Details that will be included",
  "panels.report.note": "Your document's text and file name are not included. Nothing is sent until you copy the report or open the issue form yourself.",
  "panels.report.copy": "Copy report",
  "panels.report.openIssue": "Open GitHub issue…",
  // ─── preview (its own messages; the rendered document is not translated) ───
  "panels.preview.parseError": (e) => `XML Parse Error: ${e}`,
  "panels.preview.unparsable": "Unable to parse XML",
  // ─── editor chrome ───
  "panels.breadcrumb.empty": "No document path",
  "panels.tabs.close": "Close",
  "panels.tabs.closeOthers": "Close Others",
  "panels.tabs.closeAll": "Close All",
  "panels.tabs.copyPath": "Copy Path",
  "panels.tabs.list": "Open documents",
  "panels.tabs.unsaved": (e) => `${e} (unsaved changes)`,
  "panels.tabs.closeTab": "Close tab",
  "panels.tabs.closeNamed": (e) => `Close ${e}`,
  "panels.tabs.fontSmaller": "Decrease editor font size",
  "panels.tabs.fontLarger": "Increase editor font size",
  "panels.tabs.unsavedTitle": "Unsaved Changes",
  "panels.tabs.unsavedMessage": (e) => `"${e}" has unsaved changes. Close anyway?`,
  "panels.quickTag.title": "Wrap with tag",
  "panels.quickTag.filter": "Filter tags... (↑↓ to navigate)",
  "panels.quickTag.count": (e) => `${e} tags`,
  "panels.quickTag.required": (e) => `Required: ${e}`,
  "panels.quickTag.custom": (e) => `Press Enter to wrap with <${e}>`,
  "panels.quickTag.more": (e) => `+${e} more tags...`,
  "panels.editor.empty": "No document open",
  "panels.editor.hintNew": "Press Ctrl+N to create a new document",
  "panels.editor.hintOpen": "or Ctrl+O to open a file",
  "panels.editor.hintDrag": "or drag XML files here",
  "panels.editor.drop": "Drop an XML file to open it — or a .rng schema to use it",
  "panels.completion.closeTag": "Close tag",
  "panels.completion.required": (e) => `(required) ${e}`,
  // ─── outline ───
  "panels.outline.fontSmaller": "Decrease outline font size",
  "panels.outline.fontLarger": "Increase outline font size",
  "panels.outline.tree": "Document outline",
  "panels.outline.parseIssues": (e) => `⚠ Parse Issues (${e})`,
  "panels.outline.moreIssues": (e) => `+${e} more issues...`,
  "panels.outline.unparsable": "Unable to parse XML structure.",
  "panels.outline.fixFirst": "Fix any syntax errors first."
}, tr = {
  "shell.dialogLoading": "Loading…",
  "shell.storagePending": "Saving to this browser…",
  "shell.storagePendingTitle": "A change is still being written to this browser’s storage. Closing or reloading the page now asks first."
}, nr = { ...Zi, ...er, ...Ji, ...Qi, ...tr }, Ae = 'Use a .rng file downloaded from TEI Roma (https://roma.tei-c.org/) as "RELAX NG schema (XML syntax)".', Un = {
  // ─── schema files (schemaFile.ts, SchemaEngine.ts) ───
  "schema.selectedFile": "the selected file",
  "schema.rngOld": (e) => `⚠️ ${e}: this is the old RELAX NG 0.9 format.

This editor reads RELAX NG 1.0 (xmlns="http://relaxng.org/ns/structure/1.0") only.

💡 What to do:
• Convert it again with trang: java -jar trang.jar old.rng new.rng
• ${Ae}`,
  "schema.rnc": (e) => `⚠️ ${e}: RELAX NG Compact syntax (.rnc) is not supported.

💡 What to do:
• Convert it to the XML syntax with trang: java -jar trang.jar schema.rnc schema.rng
• ${Ae}`,
  "schema.dtd": (e) => `⚠️ ${e}: DTDs are not supported.

💡 What to do:
• Convert it with trang: java -jar trang.jar schema.dtd schema.rng
• ${Ae}`,
  "schema.xsd": (e) => `⚠️ ${e}: W3C XML Schema (.xsd) is not supported.

💡 What to do:
• ${Ae}`,
  "schema.odd": (e) => `⚠️ ${e}: this is a TEI ODD (schema specification). An ODD cannot be used as a schema itself.

💡 What to do:
• Upload the ODD to TEI Roma (https://roma.tei-c.org/), download "RELAX NG schema (XML syntax)" and load that .rng file.`,
  "schema.teiDocument": (e) => `⚠️ ${e}: this is a TEI document, not a schema.

Choose a schema (.rng) file. To edit this file, open it with File › Open.`,
  "schema.otherXml": (e) => `⚠️ ${e}: not a RELAX NG schema.

The root element must be RELAX NG's <grammar> (xmlns="http://relaxng.org/ns/structure/1.0").

💡 ${Ae}`,
  "schema.notXml": (e) => `⚠️ ${e}: not an XML file.

Choose a RELAX NG schema file (XML syntax, .rng).

💡 ${Ae}`,
  "schema.noElements": (e) => `⚠️ ${e}: no element definition (<element>) was found in the schema.

The file seems to be empty or not RELAX NG.

💡 ${Ae}`,
  "schema.moreFiles": (e) => `… and ${e} more`,
  "schema.needsIncludes": (e, t, n) => `⚠️ ${e}: this schema is split into several files, and ${t} of the files it includes ${t === 1 ? "is" : "are"} missing:
${n}

The schema was not registered (it cannot check anything with parts missing).

💡 What to do:
• Load the schema again and choose ${e} together with the files above in the file dialog (Ctrl/⌘+click). When dragging, drop them together.
• Or open the folder that holds the schema files as a project (Open Project) and use the schema from there.
• Or load a single flattened schema: java -jar jing.jar -s schema.rng > flat.rng`,
  "schema.includeError": (e, t) => `⚠️ ${e}: the files of this multi-file schema could not be combined.

${t}

The schema was not registered. Its files do not fit together as the RELAX NG specification requires (4.6 externalRef, 4.7 include) — tell the schema's author, or use a flattened schema.`,
  "schema.ambiguousSet": (e) => `⚠️ Several schema files were chosen together, and it is not clear which one is the main schema:
` + e + `

Choose one main schema and only the files it includes (include/externalRef).`,
  "schema.notWellFormed": (e, t) => `⚠️ ${e}: the file has XML syntax errors and cannot be read.

` + (t ? `${t}

` : "") + "The file may be damaged, or its download was cut short. Download the schema file again.",
  "schema.schematronNotSchema": (e) => `⚠️ ${e}: this is a Schematron rules file.

It holds rules, not a schema: load it with the "Rules…" button in the toolbar.`,
  // ─── schema intake (SchemaIntake.tsx) ───
  "intake.noticeTitle": "Schema notice",
  "intake.rulesUnreadable": (e, t) => `⚠️ ${e}: the Schematron rules could not be read.

${t}`,
  "intake.schemaUnreadable": (e, t) => `⚠️ ${e}: the schema could not be read.

${t}`,
  "intake.unknownError": "unknown error",
  "intake.schematronInSet": (e) => `⚠️ ${e}: this is a Schematron rules file. Load it separately from the schema files, with the "Rules…" button in the toolbar.`,
  "intake.notASchema": (e) => `⚠️ ${e}: not a schema.`,
  "intake.setNotLoaded": (e) => `${e}

(The other files chosen with it were not loaded either.)`,
  "intake.fileUnreadable": (e, t) => `⚠️ ${e}: the file could not be read.

${t}`,
  "intake.rngTitle": "RELAX NG schema",
  "intake.rngQuestion": (e) => `"${e}" is a RELAX NG schema file. Check documents against this schema? ("Open as document" edits the schema file itself.)`,
  "intake.rngQuestionSet": (e, t, n) => `"${e}" is a RELAX NG schema file; the ${t} file${t === 1 ? "" : "s"} dropped with it (${n}) will be loaded too. Check documents against this schema? ("Open as document" edits the schema files themselves.)`,
  "intake.useAsSchema": "Use as schema",
  "intake.openAsDocument": "Open as document",
  // ─── declared schemas (schemaDetector.ts) ───
  "declared.dtd": (e) => `DTD schemas are not supported: ${e}`,
  "declared.dtdHint": `Convert the DTD to RELAX NG (.rng):
• with trang: java -jar trang.jar schema.dtd schema.rng
• online: https://relaxng.org/jclark/trang.html`,
  "declared.xsd": (e) => `XSD schemas are not supported: ${e}`,
  "declared.xsdHint": "Convert the XSD to RELAX NG (.rng).",
  "declared.rnc": (e) => `RNC (RELAX NG Compact) is not supported: ${e}`,
  "declared.rncHint": `Convert the RNC to RNG (RELAX NG XML syntax):
• with trang: java -jar trang.jar schema.rnc schema.rng`,
  "declared.warnings": `⚠️ Schema warnings:
`,
  "declared.recommended": `💡 Recommended:
`,
  "declared.roma": `Download a .rng schema from https://roma.tei-c.org/.

`,
  "declared.or": "Or: ",
  // ─── Schematron rules picker (SchematronSelector.tsx) ───
  "rules.noticeTitle": "Rules notice",
  "rules.rngGiven": (e) => `⚠️ ${e}: this is a RELAX NG schema file.

Load schemas with the "Load…" button next to the schema list. Schematron rules inside a schema are read at the same time.`,
  "rules.unreadable": (e, t) => `⚠️ ${e}: the Schematron rules could not be read.

${t}`,
  // ─── error boundary ───
  "errorBoundary.title": (e) => `Something went wrong while showing ${e}`,
  "errorBoundary.titleNoLabel": "Something went wrong",
  "errorBoundary.detail": "Your edits are still there. Try again, or switch to another tab.",
  "errorBoundary.retry": "Try again",
  "errorBoundary.panel": "the panel",
  // ─── AI panel (demo) ───
  "ai.error": (e) => `An error occurred: ${e}`,
  "ai.selectFirst": "Select some text first",
  "ai.waiting": "Waiting for the answer…",
  "ai.placeholder": "Type a message… (Enter to send)",
  "ai.placeholderShort": "Type a message…",
  "ai.copy": "📋 Copy",
  "ai.copied": "✓ Copied",
  "ai.selectedText": "Selected text:",
  "ai.actionBlock": "_[Action block — apply with the buttons below]_",
  "ai.mockEmpty": "How can I help? Ask about TEI XML encoding.",
  "ai.action.explain.label": "Explain selection",
  "ai.action.explain.description": "Explains the selected text or tags",
  "ai.action.explain.prompt": "Please explain the selected part. Which TEI tags are used, and what does each do?",
  "ai.action.fix.label": "Fix errors",
  "ai.action.fix.description": "Analyses the validation errors of this document and suggests fixes",
  "ai.action.fix.prompt": "This document has validation errors. Please analyse the cause of each and suggest how to fix it.",
  "ai.action.header.label": "Generate header",
  "ai.action.header.description": "Generates a teiHeader metadata template",
  "ai.action.header.prompt": "Please generate a suitable teiHeader for this document, with titleStmt, publicationStmt and sourceDesc.",
  "ai.action.structure.label": "Analyse structure",
  "ai.action.structure.description": "Analyses the document structure and suggests improvements",
  "ai.action.structure.prompt": "Please analyse the structure of this TEI document. Which elements are used, and what could be improved?",
  // ─── settings ───
  "settings.language": "Language",
  // ─── embedding, links, OS launch (v0.10.0) ───
  "embed.waiting": "Embedded editor — waiting for the page that embeds it to connect",
  "embed.notFramed": "Embed mode: this page is not inside another page, so nothing can control it. Nothing is stored in this mode.",
  "embed.controlledBy": (e) => `Embedded editor — controlled by ${e}`,
  "embed.storageNote": "Nothing is stored in this browser; saving hands the text to that page.",
  "embed.readOnly": "Read-only",
  "embed.editing": (e) => `Editing${e ? " — unsaved changes" : ""}`,
  "embed.noHost": "No page is connected to receive the text — nothing was saved.",
  "embed.savedToHost": "Sent to the page for saving.",
  "link.opened": (e) => `Opened ${e} from the link — it is not saved anywhere yet.`,
  "link.tooLarge": (e) => `The document in this link is larger than ${e} and was not opened.`,
  "link.unreadable": "The document in this link could not be read (damaged or incomplete link).",
  "link.unsupported": "This browser cannot open documents carried in links.",
  "link.copy": "Copy Link to This Document",
  "link.copied": (e) => `Link to ${e} copied. Anyone who opens it gets the full text of the document — it is inside the link.`,
  "link.copyTooLarge": (e) => `This document is too large for a link (the limit is ${e} of link text). Save it as a file instead.`,
  "link.copyFailed": "The link could not be copied to the clipboard.",
  "launch.notOpened": (e, t) => `${e} could not be opened: ${t}`,
  ...nr
}, ar = { en: Un };
function ir(e, t, ...n) {
  const a = (ar[e] ?? Un)[t];
  return typeof a == "function" ? a(...n) : a;
}
let rr = () => "en";
function Y(e, ...t) {
  return ir(rr(), e, ...t);
}
const sr = {
  C: "9-a,d,3j-4f,4t,16o-16r,1ct,1e7,4ok-4ol,6bv-6bz,6cq-6cu,6e8-6eb,6ei-6en,188w,1d6n,1edb,1ek9-1ekb,2jxv-2jy2,jny9,jnz4-jo1r,l2io,mh31,mh34,nvnh",
  Cc: "9-a,d,3j-4f",
  Cf: "4t,16o-16r,1ct,1e7,4ok-4ol,6bv-6bz,6cq-6cu,6e8-6eb,6ei-6en,1edb,1ek9-1ekb,2jxv-2jy2,jny9,jnz4-jo1r",
  Co: "188w,1d6n,l2io,mh31,mh34,nvnh",
  L: "1t-2i,2p-3e,4q,51,56,5c-5y,60-6u,6w-fq,gg-jl,jq-k1,kg-kk,ku,oq,p2,p4-p6,p8,pa-pt,pv-r2,r4-s5,s7-sb,sg-w1,wa-y6,y8-z9,zc-zd,zk-zz,10x-11y,121,129-13b,15c-162,168-16a,17l-18a,18g-18q,19q-19r,19t-1cj,1cl,1d1-1d2,1da-1db,1dm-1do,1dr,1e8,1ea-1f3,1fx-1fz,1hc-1id,1ip,1s4-1tl,1tp,1u8,1ug-1up,1vp-1vw,1vz-1w0,1w3-1wo,1wq-1ww,1wy,1x2-1x5,1x9,1y4-1y5,1y7-1y9,1yo-1yp,1z9-1ze,1zj-1zk,1zn-208,20a-20g,20i-20j,20l-20m,20o-20p,21l-21o,21q,22a-22c,22t-231,233-235,237-23s,23u-240,242-243,245-249,24d,24w,25c-25d,26d-26k,26n-26o,26r-27c,27e-27k,27m-27n,27p-27t,27x,28s-28t,28v-28x,29d,29v,29x-2a2,2a6-2a8,2aa-2ad,2ah-2ai,2ak,2am-2an,2ar-2as,2aw-2ay,2b2-2b9,2bb-2bd,2dh-2do,2dq-2ds,2du-2eg,2ei-2er,2et-2ex,2g0-2g1,2h1-2h8,2ha-2hc,2he-2i0,2i2-2ib,2id-2ih,2il,2ji,2jk-2jl,2kl-2ks,2ku-2kw,2ky-2lk,2lm-2m1,2n4-2n5,2o5-2om,2oq-2pd,2pf-2pn,2pp,2ps-2py,2rl-2sw,2sy-2sz,2tc-2ti,2v5-2v6,2v8,2vb-2vc,2ve,2vh,2vo-2vr,2vt-2vz,2w1-2w3,2w5,2w7,2wa-2wb,2wd-2wg,2wi-2wj,2wt,2ww-2x0,2x2,2xo-2xp,2yo,30g-30n,30p-31m,32g-32j,35s-36p,36r-36v,36x-36y,380-385,3a8-3b9,3bk-3co,3cw-3fd,3fj-3he,3hk-3jt,3k0-3k6,3k8-3ly,3m0,3m2-3m5,3m8-3me,3mg,3mi-3ml,3mo-3nq,3ns,3nu-3nx,3o0-3ou,3ow,3oy-3p1,3p4-3pa,3pc,3pe-3ph,3pk-3pq,3ps-3py,3q0-3qm,3qo-3ri,3rk,3rm-3rp,3rs-3ry,3s0-3t2,3t4-3tm,3vk-3xw,3y9-4fg,4fj-4fq,4g1-4gq,4gw-4iy,4jk-4jw,4jy-4k1,4kg-4kx,4lc-4lt,4m8-4mk,4mm-4mo,4n4-4oj,4pj,4po,4rk-4tz,4u8-4vc,4xs-4yk,500-50t,50w-510,5q8-5t7,5xc-61n,61s-649,64g-651,654-659,65c-66d,66g-66l,66o-66v,66x,66z,671,673-67x,680-69g,69i-69o,69q,69u-69w,69y-6a4,6a8-6ab,6ae-6aj,6ao-6b0,6b6-6b8,6ba-6bg,6ep,6f3,6iq,6iv,6iy-6j7,6j9,6jd-6jh,6jo,6jq,6js,6ju-6jx,6jz-6k1,6k3-6k9,6kd-6kf,6kl-6kp,9hh-9hi,9ip-9it,9iz-9j0,9j5-9li,9lp-9lr,9lt-9oa,9oc-9of,9ol-9po,9pt-9se,9sw-9tj,9v4-9vj,a9s,fcl,feo,vj9,vls-wi4,xz4,16lf,1d6o-1df1,1df4-1dgq,1dkw-1dl2,1dlf-1dlj,1dlp,1dlr-1dm0,1dm2-1dme,1dmg-1dmk,1dmm,1dmo-1dmp,1dmr-1dms,1dmu-1dpt,1dqr-1e0t,1e1c-1e33,1e36-1e4n,1e5s-1e63,1e9c-1e9g,1e9i-1ed8,1ee9-1eey,1ef5-1efu,1eg6-1eim,1eiq-1eiv,1eiy-1ej3,1ej6-1ejb,1eje-1ejg,1ekg-1ekr,1ekt-1eli,1elk-1em2,1em4-1em5,1em7-1eml,1emo-1en1,1eo0-1ere,1f5s-1f6m,1f74-1f7t,1f9c-1fa5,1fcw-1fh9,1g5c-1g5h,1g5k,1g5m-1g6t,1g6v-1g6w,1g70,1g73,2kg0-2kic,2kie-2kkc,2kke-2kkf,2kki,2kkl-2kkm,2kkp-2kks,2kku-2kl5,2kl7,2kl9-2klf,2klh-2kn9,2knb-2kne,2knh-2kno,2knq-2knw,2kny-2kop,2kor-2kou,2kow-2kp0,2kp2,2kp6-2kpc,2kpe-2kyr,2kyw-2kzk,2kzm-2l0a,2l0c-2l16,2l18-2l1w,2l1y-2l2s,2l2u-2l3i,2l3k-2l4e,2l4g-2l54,2l56-2l60,2l62-2l6q,2l6s-2l6x,2t4w,3q3a,464g-46jh",
  Lu: "1t-2i,5c-5y,60-66,74,76,78,7a,7c,7e,7g,7i,7k,7m,7o,7q,7s,7u,7w,7y,80,82,84,86,88,8a,8c,8e,8g,8i,8k,8m,8p,8r,8t,8v,8x,8z,91,93,96,98,9a,9c,9e,9g,9i,9k,9m,9o,9q,9s,9u,9w,9y,a0,a2,a4,a6,a8,aa,ac,ae,ag-ah,aj,al,ap-aq,as,au-av,ax-az,b2-b5,b7-b8,ba-bc,bg-bh,bj-bk,bm,bo,bq-br,bt,bw,by-bz,c1-c3,c5,c7-c8,cc,ck,cn,cq,ct,cv,cx,cz,d1,d3,d5,d7,da,dc,de,dg,di,dk,dm,do,dq,dt,dw,dy-e0,e2,e4,e6,e8,ea,ec,ee,eg,ei,ek,em,eo,eq,es,eu,ew,ey,f0,f2,f4,f6,f8,fa,fc,fe,fg,fi,fk,fm,p2,p4-p6,p8,pa-pb,pd-pt,pv-q3,r6-r8,rc,re,rg,ri,rk,rm,ro,rq,rs,ru,rw,ry,s4,s7,s9-sa,sg-tr,v4,v6,v8,va,vc,ve,vg,vi,vk,vm,vo,vq,vs,vu,vw,vy,w0,wa,wc,we,wg,wi,wk,wm,wo,wq,ws,wu,ww,wy,x0,x2,x4,x6,x8,xa,xc,xe,xg,xi,xk,xm,xo,xq,xs-xt,xv,xx,xz,y1,y3,y5,y8,ya,yc,ye,yg,yi,yk,ym,yo,yq,ys,yu,yw,yy,z0,z2,z4,z6,z8,zc,zk,zm,zo,zq,zs,zu,zw,zy,10x-11y,3a8-3b9,5xc,5xe,5xg,5xi,5xk,5xm,5xo,5xq,5xs,5xu,5xw,5xy,5y0,5y2,5y4,5y6,5y8,5ya,5yc,5ye,5yg,5yi,5yk,5ym,5yo,5yq,5ys,5yu,5yw,5yy,5z0,5z2,5z4,5z6,5z8,5za,5zc,5ze,5zg,5zi,5zk,5zm,5zo,5zq,5zs,5zu,5zw,5zy,600,602,604,606,608,60a,60c,60e,60g,60i,60k,60m,60o,60q,60s,60u,60w,60y,610,612,614,616,618,61a,61c,61e,61g,61s,61u,61w,61y,620,622,624,626,628,62a,62c,62e,62g,62i,62k,62m,62o,62q,62s,62u,62w,62y,630,632,634,636,638,63a,63c,63e,63g,63i,63k,63m,63o,63q,63s,63u,63w,63y,640,642,644,646,648,64o-64v,654-659,65k-65r,660-667,66g-66l,66x,66z,671,673,67c-67j,69k-69n,6a0-6a3,6ag-6aj,6aw-6b0,6bc-6bf,6iq,6iv,6iz-6j1,6j4-6j6,6j9,6jd-6jh,6jo,6jq,6js,6ju-6jx,6k0-6k1,6k3,6ke-6kf,6kl,1ee9-1eey,1fcw-1fdz,2kg0-2kgp,2khg-2ki5,2kiw-2kjl,2kkc,2kke-2kkf,2kki,2kkl-2kkm,2kkp-2kks,2kku-2kl1,2kls-2kmh,2kn8-2kn9,2knb-2kne,2knh-2kno,2knq-2knw,2koo-2kop,2kor-2kou,2kow-2kp0,2kp2,2kp6-2kpc,2kq4-2kqt,2krk-2ks9,2kt0-2ktp,2kug-2kv5,2kvw-2kwl,2kxc-2ky1,2kyw-2kzk,2l0i-2l16,2l24-2l2s,2l3q-2l4e,2l5c-2l60",
  Ll: "2p-3e,4q,51,56,67-6u,6w-73,75,77,79,7b,7d,7f,7h,7j,7l,7n,7p,7r,7t,7v,7x,7z,81,83,85,87,89,8b,8d,8f,8h,8j,8l,8n-8o,8q,8s,8u,8w,8y,90,92,94-95,97,99,9b,9d,9f,9h,9j,9l,9n,9p,9r,9t,9v,9x,9z,a1,a3,a5,a7,a9,ab,ad,af,ai,ak,am-ao,ar,at,aw,b0-b1,b6,b9,bd-bf,bi,bl,bn,bp,bs,bu-bv,bx,c0,c4,c6,c9-ca,cd-cf,cm,cp,cs,cu,cw,cy,d0,d2,d4,d6,d8-d9,db,dd,df,dh,dj,dl,dn,dp,dr-ds,dv,dx,e1,e3,e5,e7,e9,eb,ed,ef,eh,ej,el,en,ep,er,et,ev,ex,ez,f1,f3,f5,f7,f9,fb,fd,ff,fh,fj,fl,fn-fq,gg-j3,pc,q4-r2,r4-r5,r9-rb,rd,rf,rh,rj,rl,rn,rp,rr,rt,rv,rx,rz-s3,s5,s8,sb,ts-v3,v5,v7,v9,vb,vd,vf,vh,vj,vl,vn,vp,vr,vt,vv,vx,vz,w1,wb,wd,wf,wh,wj,wl,wn,wp,wr,wt,wv,wx,wz,x1,x3,x5,x7,x9,xb,xd,xf,xh,xj,xl,xn,xp,xr,xu,xw,xy,y0,y2,y4,y6,y9,yb,yd,yf,yh,yj,yl,yn,yp,yr,yt,yv,yx,yz,z1,z3,z5,z7,z9,zd,zl,zn,zp,zr,zt,zv,zx,zz,129-13b,5q8-5rf,5sy-5t7,5xd,5xf,5xh,5xj,5xl,5xn,5xp,5xr,5xt,5xv,5xx,5xz,5y1,5y3,5y5,5y7,5y9,5yb,5yd,5yf,5yh,5yj,5yl,5yn,5yp,5yr,5yt,5yv,5yx,5yz,5z1,5z3,5z5,5z7,5z9,5zb,5zd,5zf,5zh,5zj,5zl,5zn,5zp,5zr,5zt,5zv,5zx,5zz,601,603,605,607,609,60b,60d,60f,60h,60j,60l,60n,60p,60r,60t,60v,60x,60z,611,613,615,617,619,61b,61d,61f,61h-61n,61t,61v,61x,61z,621,623,625,627,629,62b,62d,62f,62h,62j,62l,62n,62p,62r,62t,62v,62x,62z,631,633,635,637,639,63b,63d,63f,63h,63j,63l,63n,63p,63r,63t,63v,63x,63z,641,643,645,647,649,64g-64n,64w-651,65c-65j,65s-65z,668-66d,66o-66v,674-67b,67k-67x,680-687,68g-68n,68w-693,69c-69g,69i-69j,69q,69u-69w,69y-69z,6a8-6ab,6ae-6af,6ao-6av,6b6-6b8,6ba-6bb,6ep,6f3,6iy,6j2-6j3,6j7,6jz,6k4,6k9,6kd,6km-6kp,1dkw-1dl2,1dlf-1dlj,1ef5-1efu,1fe0-1ff3,2kgq-2khf,2ki6-2kic,2kie-2kiv,2kjm-2kkb,2kl2-2kl5,2kl7,2kl9-2klf,2klh-2klr,2kmi-2kn7,2kny-2kon,2kpe-2kq3,2kqu-2krj,2ksa-2ksz,2ktq-2kuf,2kv6-2kvv,2kwm-2kxb,2ky2-2kyr,2kzm-2l0a,2l0c-2l0h,2l18-2l1w,2l1y-2l23,2l2u-2l3i,2l3k-2l3p,2l4g-2l54,2l56-2l5b,2l62-2l6q,2l6s-2l6x",
  Lt: "cl,co,cr,du,688-68f,68o-68v,694-69b,69o,6a4,6bg",
  Lm: "j4-jl,jq-k1,kg-kk,ku,oq,121,18g,1d1-1d2,2ti,2x2,4pj,4sj,5rg-5sx,9hh,9ip-9it,9iz,9lp-9lq,9oc-9oe,1egg,1ehq-1ehr",
  Lo: "cb,cg-cj,15c-162,168-16a,17l-18a,18h-18q,19q-19r,19t-1cj,1cl,1da-1db,1dm-1do,1dr,1e8,1ea-1f3,1fx-1fz,1hc-1id,1ip,1s4-1tl,1tp,1u8,1ug-1up,1vp-1vw,1vz-1w0,1w3-1wo,1wq-1ww,1wy,1x2-1x5,1x9,1y4-1y5,1y7-1y9,1yo-1yp,1z9-1ze,1zj-1zk,1zn-208,20a-20g,20i-20j,20l-20m,20o-20p,21l-21o,21q,22a-22c,22t-231,233-235,237-23s,23u-240,242-243,245-249,24d,24w,25c-25d,26d-26k,26n-26o,26r-27c,27e-27k,27m-27n,27p-27t,27x,28s-28t,28v-28x,29d,29v,29x-2a2,2a6-2a8,2aa-2ad,2ah-2ai,2ak,2am-2an,2ar-2as,2aw-2ay,2b2-2b9,2bb-2bd,2dh-2do,2dq-2ds,2du-2eg,2ei-2er,2et-2ex,2g0-2g1,2h1-2h8,2ha-2hc,2he-2i0,2i2-2ib,2id-2ih,2il,2ji,2jk-2jl,2kl-2ks,2ku-2kw,2ky-2lk,2lm-2m1,2n4-2n5,2o5-2om,2oq-2pd,2pf-2pn,2pp,2ps-2py,2rl-2sw,2sy-2sz,2tc-2th,2v5-2v6,2v8,2vb-2vc,2ve,2vh,2vo-2vr,2vt-2vz,2w1-2w3,2w5,2w7,2wa-2wb,2wd-2wg,2wi-2wj,2wt,2ww-2x0,2xo-2xp,2yo,30g-30n,30p-31m,32g-32j,35s-36p,36r-36v,36x-36y,380-385,3bk-3co,3cw-3fd,3fj-3he,3hk-3jt,3k0-3k6,3k8-3ly,3m0,3m2-3m5,3m8-3me,3mg,3mi-3ml,3mo-3nq,3ns,3nu-3nx,3o0-3ou,3ow,3oy-3p1,3p4-3pa,3pc,3pe-3ph,3pk-3pq,3ps-3py,3q0-3qm,3qo-3ri,3rk,3rm-3rp,3rs-3ry,3s0-3t2,3t4-3tm,3vk-3xw,3y9-4fg,4fj-4fq,4g1-4gq,4gw-4iy,4jk-4jw,4jy-4k1,4kg-4kx,4lc-4lt,4m8-4mk,4mm-4mo,4n4-4oj,4po,4rk-4si,4sk-4tz,4u8-4vc,4xs-4yk,500-50t,50w-510,6k5-6k8,9hi,9j0,9j5-9li,9lr,9lt-9oa,9of,9ol-9po,9pt-9se,9sw-9tj,9v4-9vj,a9s,fcl,feo,vj9,vls-wi4,xz4,16lf,1d6o-1df1,1df4-1dgq,1dlp,1dlr-1dm0,1dm2-1dme,1dmg-1dmk,1dmm,1dmo-1dmp,1dmr-1dms,1dmu-1dpt,1dqr-1e0t,1e1c-1e33,1e36-1e4n,1e5s-1e63,1e9c-1e9g,1e9i-1ed8,1eg6-1egf,1egh-1ehp,1ehs-1eim,1eiq-1eiv,1eiy-1ej3,1ej6-1ejb,1eje-1ejg,1ekg-1ekr,1ekt-1eli,1elk-1em2,1em4-1em5,1em7-1eml,1emo-1en1,1eo0-1ere,1f5s-1f6m,1f74-1f7t,1f9c-1fa5,1ff4-1fh9,1g5c-1g5h,1g5k,1g5m-1g6t,1g6v-1g6w,1g70,1g73,2t4w,3q3a,464g-46jh",
  M: "lc-nr,nx-of,w3-w6,w8-w9,13l-141,143-14p,14r-14t,14v,14x-14y,150,174-179,18r-194,19s,1cm-1cs,1cu-1d0,1d3-1d4,1d6-1d9,1e9,1f4-1fu,1ie-1io,1s1-1s3,1to,1tq-1u5,1u9-1uc,1uq-1ur,1vl-1vn,1x8,1xa-1xg,1xj-1xk,1xn-1xp,1xz,1ya-1yb,1z5-1z7,20s,20u-20y,213-214,217-219,228-229,22p-22r,24c,24e-24l,24n-24p,24r-24t,25e-25f,269-26b,27w,27y-283,287-288,28b-28d,28m-28n,29u,2bi-2bm,2bq-2bs,2bu-2bx,2c7,2dd-2df,2f2-2f8,2fa-2fc,2fe-2fh,2fp-2fq,2gy-2gz,2ik,2im-2is,2iu-2iw,2iy-2j1,2j9-2ja,2ki-2kj,2m6-2mb,2me-2mg,2mi-2ml,2mv,2o2-2o3,2q2,2q7-2qc,2qe,2qg-2qn,2r6-2r7,2sx,2t0-2t6,2tj-2tq,2wh,2wk-2wp,2wr-2ws,2x4-2x9,2zc-2zd,305,307,309,30e-30f,31t-32c,32e-32f,32o-32v,32x-33w,346,370-376,37a-37d,386-389,4k2-4k4,4ky-4l0,4lu-4lv,4mq-4mr,4om-4pf,4pp,4qz-4r1,4vd,4yo-4yz,4z4-4zf,6hc-6i2,9ii-9in,9ll-9lm,1dlq,1e68-1e6n,1e74-1e77,2jxh-2jxl,2jxp-2jxu,2jy3-2jya,2jyd-2jyj,2jze-2jzh,jo5c-jobz",
  Mn: "lc-nr,nx-of,w3-w6,13l-141,143-14p,14r-14t,14v,14x-14y,150,174-179,18r-194,19s,1cm-1cs,1cv-1d0,1d3-1d4,1d6-1d9,1e9,1f4-1fu,1ie-1io,1s1-1s2,1to,1tt-1u0,1u5,1u9-1uc,1uq-1ur,1vl,1x8,1xd-1xg,1xp,1ya-1yb,1z5-1z6,20s,20x-20y,213-214,217-219,228-229,22p-22q,24c,24h-24l,24n-24o,24t,25e-25f,269,27w,27z,281-283,28d,28m,29u,2bk,2bx,2f2-2f4,2fa-2fc,2fe-2fh,2fp-2fq,2ik,2in,2iu,2j0-2j1,2m9-2mb,2ml,2q2,2qa-2qc,2qe,2sx,2t0-2t6,2tj-2tq,2wh,2wk-2wp,2wr-2ws,2x4-2x9,2zc-2zd,305,307,309,31t-326,328-32c,32e-32f,32o-32v,32x-33w,346,371-374,376,37a-37b,37d,388-389,4k2-4k4,4ky-4l0,4lu-4lv,4mq-4mr,4on-4ot,4p2,4p5-4pf,4pp,4qz-4r1,4vd,4yo-4yq,4yv-4yw,4z6,4zd-4zf,6hc-6ho,6ht,6hx-6i2,9ii-9in,9ll-9lm,1dlq,1e68-1e6n,1e74-1e77,2jxj-2jxl,2jy3-2jya,2jyd-2jyj,2jze-2jzh,jo5c-jobz",
  Mc: "1s3,1tq-1ts,1u1-1u4,1vm-1vn,1xa-1xc,1xj-1xk,1xn-1xo,1xz,1z7,20u-20w,22r,24e-24g,24p,24r-24s,26a-26b,27y,280,287-288,28b-28c,28n,2bi-2bj,2bl-2bm,2bq-2bs,2bu-2bw,2c7,2dd-2df,2f5-2f8,2gy-2gz,2im,2io-2is,2iv-2iw,2iy-2iz,2j9-2ja,2ki-2kj,2m6-2m8,2me-2mg,2mi-2mk,2mv,2o2-2o3,2q7-2q9,2qg-2qn,2r6-2r7,30e-30f,327,370,375,37c,386-387,4om,4ou-4p1,4p3-4p4,4yr-4yu,4yx-4yz,4z4-4z5,4z7-4zc,2jxh-2jxi,2jxp-2jxu",
  Me: "w8-w9,1cu,6hp-6hs,6hu-6hw",
  N: "1c-1l,4y-4z,55,58-5a,19c-19l,1dc-1dl,1uu-1v3,1ye-1yn,1ys-1yx,21y-227,25i-25r,292-29b,2cn-2cy,2g6-2gf,2jq-2jz,2na-2nj,2ts-2u1,2xc-2xl,2zk-303,37k-37t,3u1-3uk,4j2-4j4,4ps-4q1,4q8-4qh,4r4-4rd,4zq-4zz,6eo,6es-6ex,6f4-6fd,6kz-6mb,76o-78b,7ai-7b3,7sm-7tf,9hj,9i9-9ih,9iw-9iy,9si-9sl,9wg-9wp,9xt-9y7,9z4-9zd,a0h-a0v,1eds-1ee1,1err-1esz,1f6o-1f6r,1f7u,1fhc-1fhl,2l72-2l8f",
  Nd: "1c-1l,19c-19l,1dc-1dl,1uu-1v3,1ye-1yn,21y-227,25i-25r,292-29b,2cn-2cv,2g6-2gf,2jq-2jz,2na-2nj,2ts-2u1,2xc-2xl,2zk-2zt,37k-37t,3u1-3u9,4ps-4q1,4r4-4rd,4zq-4zz,1eds-1ee1,1fhc-1fhl,2l72-2l8f",
  Nl: "4j2-4j4,6lc-6mb,9hj,9i9-9ih,9iw-9iy,1f7u",
  No: "4y-4z,55,58-5a,1ys-1yx,2cw-2cy,2zu-303,3ua-3uk,4q8-4qh,6eo,6es-6ex,6f4-6fd,6kz-6lb,76o-78b,7ai-7b3,7sm-7tf,9si-9sl,9wg-9wp,9xt-9y7,9z4-9zd,a0h-a0v,1err-1esz,1f6o-1f6r",
  P: "x-z,11-16,18-1b,1m-1n,1r-1s,2j-2l,2n,3f,3h,4h,4r,53,57,5b,ou,p3,122-127,13d-13e,14u,14w,14z,16b-16c,170-171,17f,17j,19m-19p,1ck,1ds-1e5,1us-1ut,1v4,2r8,2tr,2u2-2u3,2ys-2z6,30a-30d,32d,37u-37z,3cr,3tt-3u0,4fh-4fi,4gr-4gs,4iz-4j1,4l1-4l2,4pg-4pi,4pk-4pm,4qo-4qy,4zo-4zp,6c0-6cn,6cw-6df,6dh-6dt,6dv-6dw,6dz,6f1-6f2,6fh-6fi,6y1-6y2,71w-71y,7s8-7sl,7vq-7vv,877-87s,89k-89n,8ak-8al,9hd-9hf,9hk-9ht,9hw-9i7,9io,9j1,9ls,9ob,1e0u-1e0v,1e7k-1e8i,1e8k-1e8x,1e8z,1e94,1e96-1e97,1edd-1edf,1edh-1edm,1edo-1edr,1ee2-1ee3,1ee7-1ee8,1eez-1ef1,1ef3,1efv,1efx,1efz-1eg5,1erk-1erl,1fa7",
  Pc: "2n,6db-6dc,6dw,9ob,1e7n-1e7o,1e8d-1e8f,1ef3,1eg5",
  Pd: "19,13e,4qu,6c0-6c5,9i4,9io,9ls,1e7l-1e7m,1e8o,1e8z,1edp",
  Ps: "14,2j,3f,30a,30c,4gr,6ca,6ce,6dh,6f1,6fh,6y1,71w,7s8,7sa,7sc,7se,7sg,7si,7sk,7vq,7vs,7vu,877,879,87b,87d,87f,87h,87j,87l,87n,87p,87r,89k,89m,8ak,9hk,9hm,9ho,9hq,9hs,9hw,9hy,9i0,9i2,9i5,1e0u,1e7p,1e7r,1e7t,1e7v,1e7x,1e7z,1e81,1e83,1e87,1e8p,1e8r,1e8t,1edk,1eez,1efv,1efz,1eg2",
  Pe: "15,2l,3h,30b,30d,4gs,6di,6f2,6fi,6y2,71x,7s9,7sb,7sd,7sf,7sh,7sj,7sl,7vr,7vt,7vv,878,87a,87c,87e,87g,87i,87k,87m,87o,87q,87s,89l,89n,8al,9hl,9hn,9hp,9hr,9ht,9hx,9hz,9i1,9i3,9i6-9i7,1e0v,1e7q,1e7s,1e7u,1e7w,1e7y,1e80,1e82,1e84,1e88,1e8q,1e8s,1e8u,1edl,1ef1,1efx,1eg0,1eg3",
  Pi: "4r,6c8,6cb-6cc,6cf,6d5",
  Pf: "57,6c9,6cd,6d6",
  Po: "x-z,11-13,16,18,1a-1b,1m-1n,1r-1s,2k,4h,53,5b,ou,p3,122-127,13d,14u,14w,14z,16b-16c,170-171,17f,17j,19m-19p,1ck,1ds-1e5,1us-1ut,1v4,2r8,2tr,2u2-2u3,2ys-2z6,32d,37u-37z,3cr,3tt-3u0,4fh-4fi,4iz-4j1,4l1-4l2,4pg-4pi,4pk-4pm,4qo-4qt,4qv-4qy,4zo-4zp,6c6-6c7,6cg-6cn,6cw-6d4,6d7-6da,6dd-6df,6dj-6dt,6dv,6dz,71y,9hd-9hf,9j1,1e7k,1e85-1e86,1e89-1e8c,1e8g-1e8i,1e8k-1e8n,1e8v-1e8x,1e94,1e96-1e97,1edd-1edf,1edh-1edj,1edm,1edo,1edq-1edr,1ee2-1ee3,1ee7-1ee8,1ef0,1eg1,1eg4,1erk-1erl,1fa7",
  S: "10,17,1o-1q,2m,2o,3g,3i,4i-4p,4s,4u-4x,50,52,54,5z,6v,jm-jp,k2-kf,kl-kt,kv-lb,ok-ol,p0-p1,s6,w2,172-173,1d5,1dp-1dq,1yq-1yr,1yy,25t,29c,2cz-2d6,2tb,2yp-2yr,2z7-2zb,2ze-2zj,304,306,308,33y-345,347-34c,34f,4pn,4zk,540-54v,69p,69r-69t,6a5-6a7,6al-6an,6b1-6b3,6bh-6bi,6dg,6du,6ey-6f0,6fe-6fg,6g0-6gh,6io-6ip,6ir-6iu,6iw-6ix,6j8,6ja-6jc,6ji-6jn,6jp,6jr,6jt,6jy,6k2,6ka-6kb,6kg-6kk,6kq-6kr,6mo-6y0,6y3-71v,71z-72o,740-752,75s-762,78c-7ah,7b4-7iv,7ix-7lp,7ls-7m9,7mo-7mp,7pd-7pg,7pi-7pl,7po-7qf,7qh-7rf,7rh,7rj-7rm,7rq,7rs-7ry,7s1-7s7,7tg,7tk-7u7,7u9-7um,7v4-7vp,7w0-876,87t-89j,89o-8aj,8am-8i5,96o-97d,97f-99v,9a8-9g5,9gw-9h7,9hg,9hu-9hv,9i8,9iu-9iv,9j2-9j3,9ln-9lo,9sg-9sh,9sm-9sv,9vk-9we,9wq-9xf,9xs,9y8-9z1,9z3,9ze-a0g,a0w-a2m,a2o-a9r,fcw-fen,wi8-wjq,1dm1,1e64-1e65,1e8y,1e90-1e92,1e95,1edg,1edn,1ee4-1ee6,1ef2,1ef4,1efw,1efy,1ejk-1ejq,1ejs-1ejy,1ekc-1ekd,1erm,1et3-1etb,2jnk-2jud,2juo-2jvq,2jvu-2jxg,2jxm-2jxo,2jyb-2jyc,2jyk-2jzd,2jzi-2k0t,2k8w-2kba,2kzl,2l0b,2l17,2l1x,2l2t,2l3j,2l4f,2l55,2l61,2l6r",
  Sm: "17,1o-1q,3g,3i,4s,4x,5z,6v,s6,6dg,6du,6ey-6f0,6fe-6fg,6kg-6kk,6kr,6mo-6ms,6my-6mz,6n4,6n7,6na,6ni,6oe-6of,6oi,6ok,6pg-6wv,6x4-6x7,6xs-6xt,70c,717-71v,7g7,7gh,7i0-7i7,7lb,7v4-7vp,7w0-7wf,83k-876,87t-89j,89o-8aj,8am-8hr,1dm1,1e8y,1e90-1e92,1edn,1ee4-1ee6,1efw,1efy,1ejm,1ejt-1ejw,2kzl,2l0b,2l17,2l1x,2l2t,2l3j,2l4f,2l55,2l61,2l6r",
  Sc: "10,4i-4l,1yq-1yr,25t,2d5,2tb,4pn,6g0-6gh,1e64,1e95,1edg,1ejk-1ejl,1ejp-1ejq",
  Sk: "2m,2o,4o,4v,50,54,jm-jp,k2-kf,kl-kt,kv-lb,ok-ol,p0-p1,69p,69r-69t,6a5-6a7,6al-6an,6b1-6b3,6bh-6bi,9ln-9lo,1ef2,1ef4,1ejn",
  So: "4m-4n,4p,4u,4w,52,w2,172-173,1d5,1dp-1dq,1yy,29c,2cz-2d4,2d6,2yp-2yr,2z7-2zb,2ze-2zj,304,306,308,33y-345,347-34c,34f,4zk,540-54v,6io-6ip,6ir-6iu,6iw-6ix,6j8,6ja-6jc,6ji-6jn,6jp,6jr,6jt,6jy,6k2,6ka-6kb,6kq,6mt-6mx,6n0-6n3,6n5-6n6,6n8-6n9,6nb-6nh,6nj-6od,6og-6oh,6oj,6ol-6pf,6ww-6x3,6x8-6xr,6xu-6y0,6y3-70b,70d-716,71z-72o,740-752,75s-762,78c-7ah,7b4-7g6,7g8-7gg,7gi-7hz,7i8-7iv,7ix-7la,7lc-7lp,7ls-7m9,7mo-7mp,7pd-7pg,7pi-7pl,7po-7qf,7qh-7rf,7rh,7rj-7rm,7rq,7rs-7ry,7s1-7s7,7tg,7tk-7u7,7u9-7um,7wg-83j,8hs-8i5,96o-97d,97f-99v,9a8-9g5,9gw-9h7,9hg,9hu-9hv,9i8,9iu-9iv,9j2-9j3,9sg-9sh,9sm-9sv,9vk-9we,9wq-9xf,9xs,9y8-9z1,9z3,9ze-a0g,a0w-a2m,a2o-a9r,fcw-fen,wi8-wjq,1e65,1ejo,1ejs,1ejx-1ejy,1ekc-1ekd,1erm,1et3-1etb,2jnk-2jud,2juo-2jvq,2jvu-2jxg,2jxm-2jxo,2jyb-2jyc,2jyk-2jzd,2jzi-2k0t,2k8w-2kba",
  Z: "w,4g,4g0,4r2,6bk-6bu,6co-6cp,6cv,6e7,9hc",
  Zs: "w,4g,4g0,4r2,6bk-6bu,6cv,6e7,9hc",
  Zl: "6co",
  Zp: "6cp"
}, or = "9-a,d,w-z,11-16,18-1b,1m-1n,1r-1s,2j-2l,2n,3f,3h,3j-4h,4r,4t,53,57,5b,ou,p3,122-127,13d-13e,14u,14w,14z,16b-16c,16o-16r,170-171,17f,17j,19m-19p,1ck,1ct,1ds-1e5,1e7,1us-1ut,1v4,2r8,2tr,2u2-2u3,2ys-2z6,30a-30d,32d,37u-37z,3cr,3tt-3u0,4fh-4fi,4g0,4gr-4gs,4iz-4j1,4l1-4l2,4ok-4ol,4pg-4pi,4pk-4pm,4qo-4qy,4r2,4zo-4zp,6bk-6df,6dh-6dt,6dv-6dw,6dz,6e7-6eb,6ei-6en,6f1-6f2,6fh-6fi,6y1-6y2,71w-71y,7s8-7sl,7vq-7vv,877-87s,89k-89n,8ak-8al,9hc-9hf,9hk-9ht,9hw-9i7,9io,9j1,9ls,9ob,188w,1d6n,1e0u-1e0v,1e7k-1e8i,1e8k-1e8x,1e8z,1e94,1e96-1e97,1edb,1edd-1edf,1edh-1edm,1edo-1edr,1ee2-1ee3,1ee7-1ee8,1eez-1ef1,1ef3,1efv,1efx,1efz-1eg5,1ek9-1ekb,1erk-1erl,1fa7,2jxv-2jy2,jny9,jnz4-jo1r,l2io,mh31,mh34,nvnh", lr = "1c-1l,19c-19l,1dc-1dl,1uu-1v3,1ye-1yn,21y-227,25i-25r,292-29b,2cn-2cv,2g6-2gf,2jq-2jz,2na-2nj,2ts-2u1,2xc-2xl,2zk-2zt,37k-37t,3u1-3u9,4ps-4q1,4r4-4rd,4zq-4zz,1eds-1ee1,1fhc-1fhl,2l72-2l8f", Xe = "http://www.w3.org/2001/XMLSchema-datatypes", pt = (e) => e.replace(/[ \t\n\r]+/g, " ").replace(/^ | $/g, ""), cr = [
  [65, 90],
  [95, 95],
  [97, 122],
  [192, 214],
  [216, 246],
  [248, 767],
  [880, 893],
  [895, 8191],
  [8204, 8205],
  [8304, 8591],
  [11264, 12271],
  [12289, 55295],
  [63744, 64975],
  [65008, 65533],
  [65536, 983039]
], dr = [
  [45, 46],
  [48, 57],
  [183, 183],
  [768, 879],
  [8255, 8256]
], ur = 58, en = (e, t) => e.some(([n, a]) => t >= n && t <= a);
function Mt(e, t, n = !1) {
  if (e === "") return !1;
  let a = !n;
  for (const i of e) {
    const r = i.codePointAt(0);
    if (!(en(cr, r) || t && r === ur) && (a || !en(dr, r))) return !1;
    a = !1;
  }
  return !0;
}
const Ce = { test: (e) => Mt(e, !1) }, pr = { test: (e) => Mt(e, !0) }, tn = { test: (e) => Mt(e, !0, !0) }, $e = "(?:Z|[+-](?:(?:0\\d|1[0-3]):[0-5]\\d|14:00))?", ot = "-?(?:[1-9]\\d{4,}|\\d{4})", We = "(?:0[1-9]|1[0-2])", lt = "(?:0[1-9]|[12]\\d|3[01])", nn = "(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?|24:00:00(?:\\.0+)?)", He = /^[+-]?\d+$/, Wn = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/, an = /^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d*)?|-?INF|NaN)$/;
function St(e, t, n) {
  if (e !== null && /^-?0+$/.test(e)) return !1;
  const a = Number(t), i = Number(n);
  if (a === 2) {
    if (i > 29) return !1;
    if (i === 29 && e !== null && !e.startsWith("-")) {
      const r = BigInt(e);
      if (!(r % 4n === 0n && (r % 100n !== 0n || r % 400n === 0n))) return !1;
    }
    return !0;
  }
  return i <= ([4, 6, 9, 11].includes(a) ? 30 : 31);
}
const rn = /^(-?\d+)-(\d\d)-(\d\d)/, sn = (e) => !/^-?0+(?:$|[-+Z])/.test(e), Hn = {
  boolean: (e) => /^(?:true|false|1|0)$/.test(e),
  decimal: (e) => Wn.test(e),
  integer: (e) => He.test(e),
  long: (e) => He.test(e),
  int: (e) => He.test(e) && Re(e, -2147483648, 2147483647),
  short: (e) => He.test(e) && Re(e, -32768, 32767),
  byte: (e) => He.test(e) && Re(e, -128, 127),
  nonNegativeInteger: (e) => /^(?:\+?\d+|-0+)$/.test(e),
  positiveInteger: (e) => /^\+?\d*[1-9]\d*$/.test(e),
  nonPositiveInteger: (e) => /^(?:-\d+|\+?0+)$/.test(e),
  negativeInteger: (e) => /^-\d*[1-9]\d*$/.test(e),
  unsignedLong: (e) => /^\+?\d+$/.test(e),
  unsignedInt: (e) => /^\+?\d+$/.test(e) && Re(e, 0, 4294967295),
  unsignedShort: (e) => /^\+?\d+$/.test(e) && Re(e, 0, 65535),
  unsignedByte: (e) => /^\+?\d+$/.test(e) && Re(e, 0, 255),
  double: (e) => an.test(e),
  float: (e) => an.test(e),
  date: (e) => {
    if (!Ee(`${ot}-${We}-${lt}${$e}`)(e)) return !1;
    const [, t, n, a] = rn.exec(e);
    return St(t, n, a);
  },
  time: Ee(`${nn}${$e}`),
  dateTime: (e) => {
    if (!Ee(`${ot}-${We}-${lt}T${nn}${$e}`)(e)) return !1;
    const [, t, n, a] = rn.exec(e);
    return St(t, n, a);
  },
  gYear: (e) => Ee(`${ot}${$e}`)(e) && sn(e),
  gYearMonth: (e) => Ee(`${ot}-${We}${$e}`)(e) && sn(e),
  gMonth: Ee(`--${We}${$e}`),
  gMonthDay: (e) => Ee(`--${We}-${lt}${$e}`)(e) && St(null, e.slice(2, 4), e.slice(5, 7)),
  gDay: Ee(`---${lt}${$e}`),
  // Seconds: "1.", ".5" are allowed (XSD's decimal lexical form; xmllint
  // agrees — v0.6.1, "PT.5S" used to be rejected).
  duration: (e) => /^-?P(?:\d+Y)?(?:\d+M)?(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?(?:(?:\d+(?:\.\d*)?|\.\d+)S)?)?$/.test(
    e
  ) && /\d/.test(e) && !e.endsWith("T"),
  language: (e) => /^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$/.test(e),
  NCName: (e) => Ce.test(e),
  ID: (e) => Ce.test(e),
  IDREF: (e) => Ce.test(e),
  ENTITY: (e) => Ce.test(e),
  Name: (e) => pr.test(e),
  QName: (e) => {
    const t = e.split(":");
    return t.length <= 2 && t.every((n) => Ce.test(n));
  },
  NMTOKEN: (e) => tn.test(e),
  NMTOKENS: (e) => e !== "" && e.split(" ").every((t) => tn.test(t)),
  // libxml2 DEVIATION (accepted): an empty IDREFS passes xmllint.
  IDREFS: (e) => e === "" || e.split(" ").every((t) => Ce.test(t)),
  ENTITIES: (e) => e !== "" && e.split(" ").every((t) => Ce.test(t)),
  hexBinary: (e) => /^(?:[0-9a-fA-F]{2})*$/.test(e)
  // base64Binary: NOT checked — libxml2 accepts strings XSD rejects (and vice
  // versa); no certain answer. anyURI, token, normalizedString, string: any.
}, Vn = /* @__PURE__ */ new Set([
  "decimal",
  "integer",
  "long",
  "int",
  "short",
  "byte",
  "nonNegativeInteger",
  "positiveInteger",
  "nonPositiveInteger",
  "negativeInteger",
  "unsignedLong",
  "unsignedInt",
  "unsignedShort",
  "unsignedByte",
  "double",
  "float"
]), mr = /* @__PURE__ */ new Set(["NMTOKENS", "IDREFS", "ENTITIES"]), fr = /* @__PURE__ */ new Set(["string"]);
function Ee(e) {
  const t = new RegExp(`^${e}$`);
  return (n) => t.test(n);
}
function mt(e, t) {
  if (e === "double" || e === "float") {
    if (t === "INF") return 1 / 0;
    if (t === "-INF") return -1 / 0;
    if (t === "NaN") return NaN;
  }
  return !Wn.test(t) && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)[eE][+-]?\d+$/.test(t) ? NaN : Number(t);
}
function Re(e, t, n) {
  const a = Number(e);
  return a >= t && a <= n;
}
function Yn(e, t) {
  const n = (u) => {
    const d = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(u);
    if (!d || d[2] === "" && (d[3] ?? "") === "") return null;
    const p = d[2].replace(/^0+/, ""), h = (d[3] ?? "").replace(/0+$/, ""), g = p === "" && h === "";
    return { neg: d[1] === "-" && !g, int: p, frac: h };
  }, a = n(e), i = n(t);
  if (!a || !i) return null;
  if (a.neg !== i.neg) return a.neg ? -1 : 1;
  const r = a.neg ? -1 : 1;
  if (a.int.length !== i.int.length) return r * (a.int.length < i.int.length ? -1 : 1);
  if (a.int !== i.int) return r * (a.int < i.int ? -1 : 1);
  const s = Math.max(a.frac.length, i.frac.length), l = a.frac.padEnd(s, "0"), c = i.frac.padEnd(s, "0");
  return l === c ? 0 : r * (l < c ? -1 : 1);
}
const on = /* @__PURE__ */ new Map(), ln = /* @__PURE__ */ new Map();
function Tt(e) {
  let t = ln.get(e);
  if (t === void 0) {
    const n = (a) => `\\u{${a.toString(16)}}`;
    t = e.split(",").filter((a) => a !== "").map((a) => {
      const [i, r] = a.split("-").map((s) => parseInt(s, 36));
      return r === void 0 ? n(i) : `${n(i)}-${n(r)}`;
    }).join(""), ln.set(e, t);
  }
  return t;
}
function hr(e) {
  const t = on.get(e);
  if (t !== void 0) return t;
  const n = Tt(lr), a = Tt(or), i = {
    d: `[${n}]`,
    D: `[^${n}]`,
    s: "[ \\t\\n\\r]",
    S: "[^ \\t\\n\\r]",
    w: `[^${a}]`,
    W: `[${a}]`
  }, r = {
    d: n,
    s: " \\t\\n\\r",
    W: a
  };
  let s = "", l = !1, c = !0;
  for (let d = 0; d < e.length && c; d++) {
    const p = e[d];
    if (p === "\\") {
      const h = e[d + 1] ?? "";
      if (d++, "iIcC".includes(h) && h !== "")
        c = !1;
      else if (h === "p" || h === "P") {
        const g = /^\{([A-Za-z]+)\}/.exec(e.slice(d + 1)), b = g ? sr[g[1]] : void 0;
        if (!g || b === void 0 || l && h === "P")
          c = !1;
        else {
          const f = Tt(b);
          s += l ? f : h === "p" ? `[${f}]` : `[^${f}]`, d += g[0].length;
        }
      } else l && h in r ? s += r[h] : l && "DSw".includes(h) && h !== "" ? c = !1 : !l && h in i ? s += i[h] : !l && h === "-" ? s += "-" : s += "\\" + h;
    } else l ? (p === "]" ? l = !1 : p === "[" && (c = !1), s += p) : p === "[" ? (l = !0, s += p) : p === "." ? s += "[^\\n\\r]" : p === "^" || p === "$" ? s += "\\" + p : s += p;
  }
  let u = null;
  if (c && !l)
    try {
      u = new RegExp(`^(?:${s})$`, "u");
    } catch {
      u = null;
    }
  return on.set(e, u), u;
}
function Dt(e, t, n) {
  return e === Xe ? fr.has(t) ? n : t === "normalizedString" ? n.replace(/[\t\n\r]/g, " ") : pt(n) : t === "string" ? n : pt(n);
}
function gr(e, t, n, a) {
  if (e !== Xe) return !0;
  const i = Dt(e, t, a), r = Hn[t];
  if (r && !r(i)) return !1;
  for (const s of n)
    switch (s.name) {
      case "pattern": {
        const l = hr(s.value);
        if (l && !l.test(i)) return !1;
        break;
      }
      case "length":
      case "minLength":
      case "maxLength": {
        const l = Number(s.value);
        if (!Number.isFinite(l) || t === "hexBinary" || t === "base64Binary") break;
        const c = mr.has(t) ? i === "" ? 0 : i.split(" ").length : Array.from(i).length;
        if (s.name === "length" && c !== l || s.name === "minLength" && c < l || s.name === "maxLength" && c > l) return !1;
        break;
      }
      case "minInclusive":
      case "maxInclusive":
      case "minExclusive":
      case "maxExclusive": {
        if (!Vn.has(t)) break;
        if (t !== "double" && t !== "float") {
          const u = Yn(i, pt(s.value));
          if (u === null) break;
          if (s.name === "minInclusive" && u < 0 || s.name === "maxInclusive" && u > 0 || s.name === "minExclusive" && u <= 0 || s.name === "maxExclusive" && u >= 0) return !1;
          break;
        }
        const l = mt(t, i), c = mt(t, pt(s.value));
        if (Number.isNaN(c)) break;
        if ((t === "double" || t === "float") && i === "NaN") return !1;
        if (Number.isNaN(l)) break;
        if (s.name === "minInclusive" && l < c || s.name === "maxInclusive" && l > c || s.name === "minExclusive" && l <= c || s.name === "maxExclusive" && l >= c) return !1;
        break;
      }
    }
  return !0;
}
const br = /* @__PURE__ */ new Set([
  "dateTime",
  "date",
  "time",
  "gYear",
  "gYearMonth",
  "gMonth",
  "gMonthDay",
  "gDay"
]), cn = /(?:Z|[+-]\d\d:\d\d)$/;
function xr(e, t, n, a) {
  const i = Dt(e, t, n), r = Dt(e, t, a);
  if (i === r) return !0;
  if (e !== Xe) return !1;
  const s = Hn[t], l = (c) => s ? s(c) : !0;
  if (t === "double" || t === "float")
    return !l(i) || !l(r) ? !1 : i === "NaN" || r === "NaN" ? i === r : mt(t, i) === mt(t, r);
  if (Vn.has(t)) return l(i) && l(r) && Yn(i, r) === 0;
  if (t === "boolean") {
    const c = (u) => u === "true" || u === "1";
    return l(i) && l(r) && c(i) === c(r);
  }
  if (t === "hexBinary") return l(i) && l(r) && i.toUpperCase() === r.toUpperCase();
  if (t === "base64Binary") return i.replace(/[ \t\n\r]/g, "") === r.replace(/[ \t\n\r]/g, "");
  if (br.has(t)) {
    if (!l(i) || !l(r)) return !1;
    if (cn.test(i) || cn.test(r) || /(?:^|T)24:/.test(i) || /(?:^|T)24:/.test(r))
      return !0;
    const c = (u) => u.replace(/\.(\d*?)0*$/, (d, p) => p ? `.${p}` : "");
    return c(i) === c(r);
  }
  return t === "duration" || t === "QName" || t === "NOTATION" ? l(i) && l(r) : !1;
}
const qe = "http://relaxng.org/ns/structure/1.0", yr = "http://www.w3.org/XML/1998/namespace";
function Kn(e, t, n) {
  if (e.locate) return e.locate(t, n);
  const a = e(t);
  return a === null ? null : { path: t, text: a };
}
class le extends Error {
  code;
  files;
  constructor(t, n, a = []) {
    super(n), this.name = "IncludeError", this.code = t, this.files = a;
  }
}
const Zn = 2e3;
function Fe(e) {
  return /<(?:[\w.-]+:)?(?:include|externalRef)\b/.test(e);
}
const dn = (e) => /^[a-z][a-z0-9+.-]*:/i.test(e);
function Qn(e) {
  try {
    return decodeURIComponent(e);
  } catch {
    return e;
  }
}
function Be(e, t) {
  const n = t.trim().split("#")[0];
  if (dn(n)) return n;
  if (dn(e))
    try {
      return new URL(n, e).href;
    } catch {
      return n;
    }
  const a = /[\\/]$/.test(n), i = n.startsWith("/") ? [] : e.split("/").slice(0, -1);
  for (const r of n.split(/[\\/]/)) {
    const s = Qn(r);
    s === "" || s === "." || (s === ".." && i.length > 0 && i[i.length - 1] !== ".." ? i.pop() : i.push(s));
  }
  return i.join("/") + (a && i.length > 0 ? "/" : "");
}
function ce(e) {
  const t = e.split(/[?#]/)[0].replace(/[\\/]+$/, "");
  return Qn(t.split(/[\\/]/).pop() ?? t);
}
function Qe(e, t) {
  const n = [];
  for (let i = e; i; i = i.parentElement) {
    const r = i.getAttributeNS(yr, "base");
    r && n.unshift(r);
  }
  let a = t;
  for (const i of n) a = Be(a, i);
  return a;
}
function It(e) {
  const t = [];
  for (let n = 0; n < e.children.length; n++)
    e.children[n].namespaceURI === qe && t.push(e.children[n]);
  return t;
}
function wr(e, t) {
  const n = [], a = (i) => {
    for (const r of It(i))
      r.localName === "include" || r.localName === "externalRef" ? (n.push({
        el: r,
        kind: r.localName,
        path: Be(Qe(r, t), r.getAttribute("href") ?? "")
      }), r.localName === "include" && a(r)) : a(r);
  };
  return e.namespaceURI === qe && (e.localName === "include" || e.localName === "externalRef") && n.push({
    el: e,
    kind: e.localName,
    path: Be(Qe(e, t), e.getAttribute("href") ?? "")
  }), a(e), n;
}
function jt(e, t) {
  const n = et().parseXml(e);
  if (n.getElementsByTagName("parsererror").length > 0)
    throw new le("not-well-formed", `${ce(t)} is not well-formed XML`, [
      t
    ]);
  return n;
}
function Jn(e, t, n) {
  const a = [], i = [], r = /* @__PURE__ */ new Set([e]), s = /* @__PURE__ */ new Set(), l = [
    { path: e, id: e, text: t }
  ];
  let c = 0;
  for (; l.length > 0; ) {
    const { path: u, id: d, text: p } = l.shift();
    if (++c > Zn)
      throw new le("too-many", "The schema includes too many files", [u]);
    if (!Fe(p)) continue;
    let h;
    try {
      h = jt(p, u);
    } catch {
      continue;
    }
    for (const g of wr(h.documentElement, u)) {
      const b = Kn(n, g.path, d);
      if (b === null) {
        s.has(g.path) || i.push(g.path), s.add(g.path);
        continue;
      }
      r.has(b.path) || (r.add(b.path), a.push(g.path), l.push({ path: g.path, id: b.path, text: b.text }));
    }
  }
  return { found: a, missing: i };
}
function _t(e, t, n) {
  if (!Fe(e)) return e;
  const { found: a, missing: i } = Jn(t, e, n);
  if (a.length === 0 && i.length === 0) return e;
  if (i.length > 0)
    throw new le(
      "missing",
      `Missing schema file${i.length === 1 ? "" : "s"}: ${i.map(ce).join(", ")}`,
      i
    );
  const r = jt(e, t);
  let s = 0;
  const l = (f, $) => {
    const S = Kn(n, f, $[$.length - 1] ?? null);
    if (S === null)
      throw new le("missing", `Missing schema file: ${ce(f)}`, [f]);
    if ($.includes(S.path))
      throw new le(
        "cycle",
        `Include cycle: ${[...$.slice($.indexOf(S.path)), S.path].map(ce).join(" → ")}`,
        [f]
      );
    if (++s > Zn)
      throw new le("too-many", "The schema includes too many files", [f]);
    const T = jt(S.text, f).documentElement;
    if (T.namespaceURI !== qe)
      throw new le("not-pattern", `${ce(f)} is not a RELAX NG 1.0 schema`, [
        f
      ]);
    return { root: T, id: S.path };
  }, c = (f, $, S) => {
    for (const T of It(f))
      T.localName === "externalRef" ? p(T, $, S) : T.localName === "include" ? g(T, $, S) : c(T, $, S);
  }, u = (f, $) => {
    const { root: S, id: T } = l(f, $);
    if (S.localName === "include" || S.localName === "externalRef")
      throw new le(
        "not-pattern",
        `${ce(f)}: a schema file cannot consist of a single <${S.localName}>`,
        [f]
      );
    return c(S, f, [...$, T]), S;
  }, d = (f) => {
    f.hasAttribute("datatypeLibrary") || f.setAttribute("datatypeLibrary", "");
  }, p = (f, $, S) => {
    const T = Be(Qe(f, $), f.getAttribute("href") ?? ""), D = u(T, S);
    d(D), !D.hasAttribute("ns") && f.hasAttribute("ns") && D.setAttribute("ns", f.getAttribute("ns") ?? ""), f.replaceWith(f.ownerDocument.importNode(D, !0));
  }, h = (f, $ = []) => {
    for (const S of It(f))
      S.localName === "start" || S.localName === "define" ? $.push(S) : S.localName === "div" && h(S, $);
    return $;
  }, g = (f, $, S) => {
    c(f, $, S);
    const T = Be(Qe(f, $), f.getAttribute("href") ?? ""), D = u(T, S);
    if (D.localName !== "grammar")
      throw new le(
        "not-grammar",
        `${ce(T)} is included but is not a <grammar>`,
        [T]
      );
    const M = h(f), j = h(D);
    if (M.some((y) => y.localName === "start")) {
      const y = j.filter((L) => L.localName === "start");
      if (y.length === 0)
        throw new le(
          "start-override",
          `The <include> of ${ce(T)} replaces <start>, but that file has no <start>`,
          [T]
        );
      for (const L of y) L.remove();
    }
    const G = new Set(
      M.filter((y) => y.localName === "define").map((y) => y.getAttribute("name")?.trim() ?? "")
    );
    for (const y of G) {
      const L = j.filter(
        (k) => k.localName === "define" && k.getAttribute("name")?.trim() === y
      );
      if (L.length === 0)
        throw new le(
          "override",
          `The <include> of ${ce(T)} replaces the definition "${y}", which that file does not define`,
          [T]
        );
      for (const k of L) k.remove();
    }
    const A = f.ownerDocument, C = A.createElementNS(qe, "div");
    for (const y of Array.from(f.attributes))
      y.namespaceURI === null && y.localName === "href" || C.setAttributeNS(y.namespaceURI, y.name, y.value);
    const E = A.createElementNS(qe, "div");
    for (const y of Array.from(D.attributes))
      E.setAttributeNS(y.namespaceURI, y.name, y.value);
    E.hasAttribute("datatypeLibrary") || E.setAttribute("datatypeLibrary", "");
    for (const y of Array.from(D.childNodes)) E.appendChild(A.importNode(y, !0));
    for (C.appendChild(E); f.firstChild; ) C.appendChild(f.firstChild);
    f.replaceWith(C);
  }, b = r.documentElement;
  if (b.namespaceURI === qe && b.localName === "externalRef") {
    const f = Be(Qe(b, t), b.getAttribute("href") ?? ""), $ = u(f, [t]);
    d($), !$.hasAttribute("ns") && b.hasAttribute("ns") && $.setAttribute("ns", b.getAttribute("ns") ?? "");
    const S = r.importNode($, !0);
    r.replaceChild(S, b);
  } else
    c(b, t, [t]);
  return et().serializeXml(r);
}
function vr(e) {
  const t = new Map(e.map((a) => [a.path, a])), n = (a, i) => {
    const r = t.get(a);
    if (r !== void 0) return r;
    const s = ce(a), l = e.filter((u) => u.path !== i);
    let c = l.filter((u) => ce(u.path) === s);
    return c.length === 0 && (c = l.filter((u) => ce(u.path).toLowerCase() === s.toLowerCase())), c.length === 1 ? c[0] : null;
  };
  return Object.assign((a) => n(a, null)?.text ?? null, { locate: n });
}
function kr(e) {
  const t = new Map(e.map((n) => [n.path, n]));
  return Object.assign((n) => t.get(n)?.text ?? null, {
    locate: (n) => t.get(n) ?? null
  });
}
function fe(e, t, n) {
  switch (e.t) {
    case "name":
      return e.local === n && e.ns === t;
    case "any":
      return !(e.except && fe(e.except, t, n));
    case "ns":
      return e.ns === t && !(e.except && fe(e.except, t, n));
    case "choice":
      return fe(e.a, t, n) || fe(e.b, t, n);
  }
}
function Je(e, t = []) {
  switch (e.t) {
    case "name":
      t.includes(e.local) || t.push(e.local);
      break;
    case "choice":
      Je(e.a, t), Je(e.b, t);
      break;
    default:
      t.includes("*") || t.push("*");
  }
  return t;
}
function Ke(e) {
  switch (e.t) {
    case "name":
      return `n{${e.ns}}${e.local}`;
    case "any":
      return `a(${e.except ? Ke(e.except) : ""})`;
    case "ns":
      return `s{${e.ns}}(${e.except ? Ke(e.except) : ""})`;
    case "choice":
      return `c(${Ke(e.a)}|${Ke(e.b)})`;
  }
}
class $r {
  nextId = 0;
  table = /* @__PURE__ */ new Map();
  empty = { t: "empty", id: this.nextId++, nullable: !0 };
  notAllowed = { t: "notAllowed", id: this.nextId++, nullable: !1 };
  text = { t: "text", id: this.nextId++, nullable: !0 };
  /** Number of distinct patterns created so far (memory guard). */
  get size() {
    return this.table.size;
  }
  intern(t, n) {
    let a = this.table.get(t);
    return a || (a = n(this.nextId++), this.table.set(t, a)), a;
  }
  /** n-ary choice of any number of patterns (flattened, deduplicated). */
  choiceOf(t) {
    const n = /* @__PURE__ */ new Set(), a = [], i = (s) => {
      if (s.t !== "notAllowed")
        if (s.t === "choice")
          for (const l of s.alts) i(l);
        else n.has(s.id) || (n.add(s.id), a.push(s));
    };
    for (const s of t) i(s);
    if (a.length === 0) return this.notAllowed;
    if (a.length === 1) return a[0];
    a.sort((s, l) => s.id - l.id);
    const r = "C" + a.map((s) => s.id).join(",");
    return this.intern(r, (s) => ({
      t: "choice",
      id: s,
      alts: a,
      nullable: a.some((l) => l.nullable)
    }));
  }
  choice(t, n) {
    return t === n || n.t === "notAllowed" ? t : t.t === "notAllowed" ? n : this.choiceOf([t, n]);
  }
  group(t, n) {
    return t.t === "notAllowed" || n.t === "notAllowed" ? this.notAllowed : t.t === "empty" ? n : n.t === "empty" ? t : this.intern(`G${t.id},${n.id}`, (a) => ({
      t: "group",
      id: a,
      a: t,
      b: n,
      nullable: t.nullable && n.nullable
    }));
  }
  interleave(t, n) {
    return t.t === "notAllowed" || n.t === "notAllowed" ? this.notAllowed : t.t === "empty" ? n : n.t === "empty" ? t : (t.id > n.id && ([t, n] = [n, t]), this.intern(`I${t.id},${n.id}`, (a) => ({
      t: "interleave",
      id: a,
      a: t,
      b: n,
      nullable: t.nullable && n.nullable
    })));
  }
  after(t, n) {
    return t.t === "notAllowed" || n.t === "notAllowed" ? this.notAllowed : this.intern(`A${t.id},${n.id}`, (a) => ({ t: "after", id: a, a: t, b: n, nullable: !1 }));
  }
  oneOrMore(t) {
    return t.t === "notAllowed" || t.t === "empty" || t.t === "oneOrMore" ? t : this.intern(`O${t.id}`, (n) => ({ t: "oneOrMore", id: n, p: t, nullable: t.nullable }));
  }
  optional(t) {
    return this.choice(t, this.empty);
  }
  zeroOrMore(t) {
    return this.optional(this.oneOrMore(t));
  }
  list(t) {
    return t.t === "notAllowed" ? t : this.intern(`L${t.id}`, (n) => ({ t: "list", id: n, p: t, nullable: !1 }));
  }
  attribute(t, n) {
    return n.t === "notAllowed" ? n : this.intern(`@${Ke(t)}=${n.id}`, (a) => ({
      t: "attribute",
      id: a,
      nc: t,
      p: n,
      nullable: !1
    }));
  }
  value(t, n, a) {
    return this.intern(`V${t}\0${n}\0${a}`, (i) => ({
      t: "value",
      id: i,
      lib: t,
      type: n,
      value: a,
      nullable: !1
    }));
  }
  data(t, n, a, i) {
    const r = `D${t}\0${n}\0${a.map((s) => `${s.name}=${s.value}`).join("\0")}\0${i ? i.id : ""}`;
    return this.intern(r, (s) => ({
      t: "data",
      id: s,
      lib: t,
      type: n,
      params: a,
      except: i,
      nullable: !1
    }));
  }
  /** An element pattern is unique per declaration (never structurally merged). */
  element(t, n) {
    let a = null;
    return {
      t: "element",
      id: this.nextId++,
      nc: t,
      nullable: !1,
      content: () => a ??= n()
    };
  }
}
const Pe = "http://relaxng.org/ns/structure/1.0", Er = "http://www.w3.org/XML/1998/namespace";
class pe extends Error {
  constructor(t) {
    super(t), this.name = "GrammarUnsupportedError";
  }
}
class un {
  constructor(t) {
    this.parent = t;
  }
  defines = /* @__PURE__ */ new Map();
  starts = [];
  compiled = /* @__PURE__ */ new Map();
  inProgress = /* @__PURE__ */ new Set();
  ref(t, n, a) {
    const i = this.compiled.get(t);
    if (i) return i;
    const r = this.defines.get(t);
    if (!r) throw new pe(`Reference to undefined pattern "${t}"`);
    if (this.inProgress.has(t)) return a;
    this.inProgress.add(t);
    try {
      const s = n(r, this);
      return this.compiled.set(t, s), s;
    } finally {
      this.inProgress.delete(t);
    }
  }
}
function Se(e) {
  const t = [];
  for (let n = 0; n < e.children.length; n++)
    e.children[n].namespaceURI === Pe && t.push(e.children[n]);
  return t;
}
function Ve(e, t) {
  for (let n = e; n; n = n.parentElement)
    if (n.hasAttribute(t)) return n.getAttribute(t);
  return null;
}
const Sr = (e) => e.localName === "name" || e.localName === "anyName" || e.localName === "nsName" || e.localName === "choice";
function pn(e, t = {}) {
  const n = t.resolve && Fe(e) ? _t(e, t.path ?? "schema.rng", t.resolve) : e, a = he(n);
  if (we(a)) throw new pe("Schema is not well-formed XML");
  const i = a.documentElement;
  if (i.namespaceURI !== Pe) throw new pe("Not a RELAX NG 1.0 schema");
  if (a.getElementsByTagNameNS(Pe, "include").length > 0 || a.getElementsByTagNameNS(Pe, "externalRef").length > 0)
    throw new pe("Schema refers to other files (<include>/<externalRef>)");
  const r = new $r(), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), c = new un(null), u = (A, C) => {
    let E = s.get(A);
    if (E) return E;
    E = new un(C), s.set(A, E);
    const y = (L) => {
      for (const k of Se(L))
        if (k.localName === "define") {
          const z = k.getAttribute("name")?.trim();
          if (!z) continue;
          const O = E.defines.get(z);
          O ? O.push(k) : E.defines.set(z, [k]);
        } else k.localName === "start" ? E.starts.push(k) : k.localName === "div" && y(k);
    };
    return y(A), E;
  }, d = (A) => {
    const C = [];
    for (let y = A.parentElement; y; y = y.parentElement)
      y.namespaceURI === Pe && y.localName === "grammar" && C.unshift(y);
    let E = c;
    for (const y of C) E = u(y, E === c ? null : E);
    return E;
  }, p = (A, C, E) => {
    const y = C.indexOf(":");
    if (y === -1) return { ns: E, local: C };
    const L = C.slice(0, y);
    return { ns: L === "xml" ? Er : A.lookupNamespaceURI(L) ?? "", local: C.slice(y + 1) };
  }, h = (A) => {
    switch (A.localName) {
      case "name": {
        const { ns: C, local: E } = p(
          A,
          (A.textContent ?? "").trim(),
          Ve(A, "ns") ?? ""
        );
        return { t: "name", ns: C, local: E };
      }
      case "anyName":
        return { t: "any", except: g(A) };
      case "nsName":
        return { t: "ns", ns: Ve(A, "ns") ?? "", except: g(A) };
      case "choice": {
        const C = Se(A).map(h);
        if (C.length === 0) throw new pe("Empty name-class <choice>");
        return C.reduce((E, y) => ({ t: "choice", a: E, b: y }));
      }
      default:
        throw new pe(`Unexpected <${A.localName}> in a name class`);
    }
  }, g = (A) => {
    const C = Se(A).find((y) => y.localName === "except");
    if (!C) return null;
    const E = Se(C).map(h);
    return E.length === 0 ? null : E.reduce((y, L) => ({ t: "choice", a: y, b: L }));
  }, b = (A, C) => {
    const E = Se(A), y = A.getAttribute("name");
    if (y !== null) {
      const L = C ? A.getAttribute("ns") ?? "" : Ve(A, "ns") ?? "", { ns: k, local: z } = p(A, y.trim(), L);
      return { nc: { t: "name", ns: k, local: z }, content: E };
    }
    if (E.length === 0 || !Sr(E[0]))
      throw new pe(`<${A.localName}> without a name`);
    return { nc: h(E[0]), content: E.slice(1) };
  }, f = (A, C) => A.map((E) => D(E, C)).reduce((E, y) => r.group(E, y), r.empty), $ = (A, C) => {
    const E = A.map((L) => f(Se(L), C));
    return E.length === 1 ? E[0] : (A.map((L) => L.getAttribute("combine")).find((L) => L) ?? "choice") === "interleave" ? E.reduce((L, k) => r.interleave(L, k)) : r.choiceOf(E);
  }, S = (A, C) => {
    let E = l.get(A);
    if (!E) {
      const { nc: y, content: L } = b(A, !1);
      E = r.element(y, () => f(L, C)), l.set(A, E);
    }
    return E;
  }, T = (A) => {
    if (A.starts.length === 0) throw new pe("Grammar has no <start>");
    return $(A.starts, A);
  };
  function D(A, C) {
    const E = () => Se(A);
    switch (A.localName) {
      case "element":
        return S(A, C);
      case "attribute": {
        const { nc: y, content: L } = b(A, !0);
        return r.attribute(y, L.length === 0 ? r.text : f(L, C));
      }
      case "group":
      case "div":
        return f(E(), C);
      case "interleave":
        return E().map((y) => D(y, C)).reduce((y, L) => r.interleave(y, L), r.empty);
      case "choice":
        return r.choiceOf(E().map((y) => D(y, C)));
      case "optional":
        return r.optional(f(E(), C));
      case "zeroOrMore":
        return r.zeroOrMore(f(E(), C));
      case "oneOrMore":
        return r.oneOrMore(f(E(), C));
      case "list":
        return r.list(f(E(), C));
      case "mixed":
        return r.interleave(f(E(), C), r.text);
      case "ref": {
        const y = A.getAttribute("name")?.trim() ?? "";
        return C.ref(y, $, r.notAllowed);
      }
      case "parentRef": {
        if (!C.parent)
          throw new pe("<parentRef> outside a nested grammar");
        const y = A.getAttribute("name")?.trim() ?? "";
        return C.parent.ref(y, $, r.notAllowed);
      }
      case "empty":
        return r.empty;
      case "text":
        return r.text;
      case "notAllowed":
        return r.notAllowed;
      case "value": {
        const y = A.getAttribute("type")?.trim(), L = y ? Ve(A, "datatypeLibrary") ?? "" : "";
        return r.value(L, y ?? "token", A.textContent ?? "");
      }
      case "data": {
        const y = [];
        let L = null;
        for (const k of E())
          k.localName === "param" ? y.push({
            name: k.getAttribute("name")?.trim() ?? "",
            value: k.textContent ?? ""
          }) : k.localName === "except" && (L = r.choiceOf(Se(k).map((z) => D(z, C))));
        return r.data(
          Ve(A, "datatypeLibrary") ?? "",
          A.getAttribute("type")?.trim() ?? "token",
          y,
          L
        );
      }
      case "grammar":
        return T(u(A, C === c ? null : C));
      default:
        throw new pe(`Unsupported RELAX NG construct <${A.localName}>`);
    }
  }
  const M = i.localName === "grammar" ? T(u(i, null)) : D(i, c);
  let j = null;
  return { builder: r, start: M, elementsNamed: (A) => {
    if (!j) {
      j = /* @__PURE__ */ new Map();
      const C = a.getElementsByTagNameNS(Pe, "element");
      for (let E = 0; E < C.length; E++) {
        let y;
        try {
          y = S(C[E], d(C[E]));
        } catch {
          continue;
        }
        const L = [];
        Lt(y.nc, L);
        for (const k of L) {
          const z = j.get(k);
          z ? z.push(y) : j.set(k, [y]);
        }
      }
    }
    return j.get(A) ?? [];
  } };
}
function Lt(e, t) {
  e.t === "name" ? t.includes(e.local) || t.push(e.local) : e.t === "choice" && (Lt(e.a, t), Lt(e.b, t));
}
const mn = "http://relaxng.org/ns/compatibility/datatypes/1.0", fn = /* @__PURE__ */ new Set(["ID", "IDREF", "IDREFS"]), Tr = (e) => /^[ \t\n\r]*$/.test(e);
class Nr {
  constructor(t) {
    this.b = t;
  }
  // ─── start tag ────────────────────────────────────────────────────────────
  startTagOpen(t, n, a, i = !1) {
    const r = `{${n}}${a}`, s = i ? t.stoR ??= /* @__PURE__ */ new Map() : t.sto ??= /* @__PURE__ */ new Map();
    let l = s.get(r);
    return l || (l = this.computeStartTagOpen(t, n, a, i), s.set(r, l)), l;
  }
  computeStartTagOpen(t, n, a, i) {
    const r = this.b;
    switch (t.t) {
      case "choice":
        return r.choiceOf(t.alts.map((s) => this.startTagOpen(s, n, a, i)));
      case "element":
        return fe(t.nc, n, a) ? r.after(t.content(), r.empty) : r.notAllowed;
      case "interleave": {
        const { a: s, b: l } = t;
        return r.choice(
          this.applyAfter((c) => r.interleave(c, l), this.startTagOpen(s, n, a, i)),
          this.applyAfter((c) => r.interleave(s, c), this.startTagOpen(l, n, a, i))
        );
      }
      case "oneOrMore": {
        const s = r.optional(t);
        return this.applyAfter((l) => r.group(l, s), this.startTagOpen(t.p, n, a, i));
      }
      case "group": {
        const { a: s, b: l } = t, c = this.applyAfter(
          (u) => r.group(u, l),
          this.startTagOpen(s, n, a, i)
        );
        return s.nullable || i ? r.choice(c, this.startTagOpen(l, n, a, i)) : c;
      }
      case "after": {
        const s = t.b;
        return this.applyAfter((l) => r.after(l, s), this.startTagOpen(t.a, n, a, i));
      }
      default:
        return r.notAllowed;
    }
  }
  applyAfter(t, n) {
    switch (n.t) {
      case "after":
        return this.b.after(n.a, t(n.b));
      case "choice":
        return this.b.choiceOf(n.alts.map((a) => this.applyAfter(t, a)));
      default:
        return this.b.notAllowed;
    }
  }
  /**
   * Derivative for one attribute. `value === null` asks "is an attribute of
   * this NAME possible at all?" (any value matches) — used to tell an
   * unknown attribute from a bad value.
   */
  attribute(t, n, a, i) {
    const r = `{${n}}${a}`, s = this.attributeLeaves(t, n, a);
    let l = r, c = null;
    if (i !== null && s.length > 0) {
      c = /* @__PURE__ */ new Set();
      let p = "";
      for (const h of s) {
        const g = this.valueMatches(h.p, i);
        g && c.add(h), p += g ? "1" : "0";
      }
      c.size < s.length ? l = `${r}=${p}` : c = null;
    }
    const u = t.att?.get(l);
    if (u) return u;
    const d = this.computeAttribute(t, n, a, c, /* @__PURE__ */ new Map());
    return (t.att ??= /* @__PURE__ */ new Map()).set(l, d), d;
  }
  /** Attribute declarations under `p` whose name class contains the name. Memoized. */
  attributeLeaves(t, n, a) {
    const i = `{${n}}${a}`, r = t.attLeaves?.get(i);
    if (r) return r;
    const s = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), c = (d) => {
      if (!l.has(d.id))
        switch (l.add(d.id), d.t) {
          case "after":
            c(d.a);
            break;
          case "choice":
            for (const p of d.alts) c(p);
            break;
          case "group":
          case "interleave":
            c(d.a), c(d.b);
            break;
          case "oneOrMore":
            c(d.p);
            break;
          case "attribute":
            fe(d.nc, n, a) && s.add(d);
            break;
        }
    };
    c(t);
    const u = [...s].sort((d, p) => d.id - p.id);
    return (t.attLeaves ??= /* @__PURE__ */ new Map()).set(i, u), u;
  }
  /**
   * `accepts`: the matching declarations that accept the value; null = all of
   * them (also the name-only probe). `local` memo: per call, so it never
   * outlives the value.
   */
  computeAttribute(t, n, a, i, r) {
    const s = r.get(t);
    if (s) return s;
    const l = this.b, c = (d) => this.computeAttribute(d, n, a, i, r);
    let u;
    switch (t.t) {
      case "after":
        u = l.after(c(t.a), t.b);
        break;
      case "choice":
        u = l.choiceOf(t.alts.map(c));
        break;
      case "group":
        u = l.choice(l.group(c(t.a), t.b), l.group(t.a, c(t.b)));
        break;
      case "interleave":
        u = l.choice(l.interleave(c(t.a), t.b), l.interleave(t.a, c(t.b)));
        break;
      case "oneOrMore":
        u = l.group(c(t.p), l.optional(t));
        break;
      case "attribute":
        u = fe(t.nc, n, a) && (i === null || i.has(t)) ? l.empty : l.notAllowed;
        break;
      default:
        u = l.notAllowed;
    }
    return r.set(t, u), u;
  }
  valueMatches(t, n) {
    return t.nullable && Tr(n) || this.text(t, n).nullable;
  }
  startTagClose(t, n = !1) {
    const a = n ? t.stcR : t.stc;
    if (a) return a;
    const i = this.computeStartTagClose(t, n);
    return n ? t.stcR = i : t.stc = i, i;
  }
  computeStartTagClose(t, n) {
    const a = this.b;
    switch (t.t) {
      case "after":
        return a.after(this.startTagClose(t.a, n), t.b);
      case "choice":
        return a.choiceOf(t.alts.map((i) => this.startTagClose(i, n)));
      case "group":
        return a.group(this.startTagClose(t.a, n), this.startTagClose(t.b, n));
      case "interleave":
        return a.interleave(this.startTagClose(t.a, n), this.startTagClose(t.b, n));
      case "oneOrMore":
        return a.oneOrMore(this.startTagClose(t.p, n));
      case "attribute":
        return n ? a.empty : a.notAllowed;
      default:
        return t;
    }
  }
  // ─── text ─────────────────────────────────────────────────────────────────
  /** Can a text node here be consumed by a <data>/<value>/<list> pattern? */
  dataPossible(t) {
    if (t.dataPossible !== void 0) return t.dataPossible;
    let n;
    switch (t.t) {
      case "data":
      case "value":
      case "list":
        n = !0;
        break;
      case "after":
        n = this.dataPossible(t.a);
        break;
      case "choice":
        n = t.alts.some((a) => this.dataPossible(a));
        break;
      case "group":
        n = this.dataPossible(t.a) || t.a.nullable && this.dataPossible(t.b);
        break;
      case "interleave":
        n = this.dataPossible(t.a) || this.dataPossible(t.b);
        break;
      case "oneOrMore":
        n = this.dataPossible(t.p);
        break;
      default:
        n = !1;
    }
    return t.dataPossible = n, n;
  }
  /** Full text derivative (datatypes are consulted). Not memoized. */
  text(t, n) {
    const a = this.b;
    switch (t.t) {
      case "choice":
        return a.choiceOf(t.alts.map((i) => this.text(i, n)));
      case "interleave":
        return a.choice(a.interleave(this.text(t.a, n), t.b), a.interleave(t.a, this.text(t.b, n)));
      case "group": {
        const i = a.group(this.text(t.a, n), t.b);
        return t.a.nullable ? a.choice(i, this.text(t.b, n)) : i;
      }
      case "after":
        return a.after(this.text(t.a, n), t.b);
      case "oneOrMore":
        return a.group(this.text(t.p, n), a.optional(t));
      case "text":
        return t;
      case "value":
        return xr(t.lib, t.type, t.value, n) ? a.empty : a.notAllowed;
      case "data":
        return gr(t.lib, t.type, t.params, n) && !(t.except && this.text(t.except, n).nullable) ? a.empty : a.notAllowed;
      case "list": {
        let i = t.p;
        for (const r of n.split(/[ \t\n\r]+/))
          if (r !== "" && (i = this.text(i, r), i.t === "notAllowed"))
            break;
        return i.nullable ? a.empty : a.notAllowed;
      }
      default:
        return a.notAllowed;
    }
  }
  /** Text derivative where only <text/> can consume the text. Memoized. */
  mixedText(t) {
    if (t.mixed) return t.mixed;
    const n = this.b;
    let a;
    switch (t.t) {
      case "choice":
        a = n.choiceOf(t.alts.map((i) => this.mixedText(i)));
        break;
      case "interleave":
        a = n.choice(
          n.interleave(this.mixedText(t.a), t.b),
          n.interleave(t.a, this.mixedText(t.b))
        );
        break;
      case "group": {
        const i = n.group(this.mixedText(t.a), t.b);
        a = t.a.nullable ? n.choice(i, this.mixedText(t.b)) : i;
        break;
      }
      case "after":
        a = n.after(this.mixedText(t.a), t.b);
        break;
      case "oneOrMore":
        a = n.group(this.mixedText(t.p), n.optional(t));
        break;
      case "text":
        a = t;
        break;
      default:
        a = n.notAllowed;
    }
    return t.mixed = a, a;
  }
  // ─── end tag ──────────────────────────────────────────────────────────────
  endTag(t, n = !1) {
    const a = n ? t.endR : t.end;
    if (a) return a;
    const i = this.b;
    let r;
    switch (t.t) {
      case "choice":
        r = i.choiceOf(t.alts.map((s) => this.endTag(s, n)));
        break;
      case "after":
        r = t.a.nullable || n ? t.b : i.notAllowed;
        break;
      default:
        r = i.notAllowed;
    }
    return n ? t.endR = r : t.end = r, r;
  }
  // ─── what was expected (for messages) ─────────────────────────────────────
  /** Names of the elements that could start here. */
  expectedElements(t, n = [], a = /* @__PURE__ */ new Set()) {
    if (a.has(t.id) || n.length > 40) return n;
    switch (a.add(t.id), t.t) {
      case "after":
        this.expectedElements(t.a, n, a);
        break;
      case "choice":
        for (const i of t.alts) this.expectedElements(i, n, a);
        break;
      case "group":
        this.expectedElements(t.a, n, a), t.a.nullable && this.expectedElements(t.b, n, a);
        break;
      case "interleave":
        this.expectedElements(t.a, n, a), this.expectedElements(t.b, n, a);
        break;
      case "oneOrMore":
        this.expectedElements(t.p, n, a);
        break;
      case "element":
        Je(t.nc, n);
        break;
    }
    return n;
  }
  /** Elements that MUST still appear before the current element may end. */
  requiredElements(t, n = []) {
    switch (t.t) {
      case "after":
        this.requiredElements(t.a, n);
        break;
      case "group":
        this.requiredElements(t.a, n), n.length === 0 && this.requiredElements(t.b, n);
        break;
      case "interleave":
        this.requiredElements(t.a, n), this.requiredElements(t.b, n);
        break;
      case "oneOrMore":
        this.requiredElements(t.p, n);
        break;
      case "choice":
        if (!t.nullable) for (const a of t.alts) this.requiredElements(a, n);
        break;
      case "element":
        Je(t.nc, n);
        break;
    }
    return n;
  }
  /** Names of attributes that are still required (start tag not closable). */
  requiredAttributes(t, n = []) {
    switch (t.t) {
      case "after":
        this.requiredAttributes(t.a, n);
        break;
      case "group":
      case "interleave":
        this.requiredAttributes(t.a, n), this.requiredAttributes(t.b, n);
        break;
      case "oneOrMore":
        this.requiredAttributes(t.p, n);
        break;
      case "choice": {
        if (t.nullable) break;
        const a = [];
        for (const i of t.alts) this.requiredAttributes(i, a);
        a.length > 0 && n.push(a.join(" | "));
        break;
      }
      case "attribute":
        Je(t.nc, n);
        break;
    }
    return n;
  }
  /**
   * ID-type of an attribute of this name here, from every attribute
   * declaration that can match it (see IdKind). Memoized.
   */
  attributeIdKind(t, n, a) {
    const i = `{${n}}${a}`, r = t.idk?.get(i);
    if (r) return r;
    const s = /* @__PURE__ */ new Set();
    this.collectIdKinds(t, n, a, s, /* @__PURE__ */ new Set());
    let l = "none";
    return s.size === 1 && fn.has([...s][0]) ? l = [...s][0] : (s.has("ID") || s.has("maybeID")) && (l = "maybeID"), (t.idk ??= /* @__PURE__ */ new Map()).set(i, l), l;
  }
  collectIdKinds(t, n, a, i, r) {
    if (!r.has(t.id))
      switch (r.add(t.id), t.t) {
        case "after":
          this.collectIdKinds(t.a, n, a, i, r);
          break;
        case "choice":
          for (const s of t.alts) this.collectIdKinds(s, n, a, i, r);
          break;
        case "group":
        case "interleave":
          this.collectIdKinds(t.a, n, a, i, r), this.collectIdKinds(t.b, n, a, i, r);
          break;
        case "oneOrMore":
          this.collectIdKinds(t.p, n, a, i, r);
          break;
        case "attribute": {
          if (!fe(t.nc, n, a)) break;
          const s = t.p, l = t.nc.t === "name" && s.t === "data" && (s.lib === Xe || s.lib === mn) && fn.has(s.type) && s.params.length === 0 && s.except === null;
          i.add(l ? s.type : this.hasIdData(s) ? "maybeID" : "other");
          break;
        }
      }
  }
  /**
   * URI-type of an attribute of this name here (see UriKind): from every
   * attribute declaration that can match it. Memoized. v0.8.0.
   */
  attributeUriKind(t, n, a) {
    const i = `{${n}}${a}`, r = t.urk?.get(i);
    if (r) return r;
    const s = /* @__PURE__ */ new Set();
    this.collectUriKinds(t, n, a, s, /* @__PURE__ */ new Set());
    const l = s.size === 1 ? [...s][0] : "none";
    return (t.urk ??= /* @__PURE__ */ new Map()).set(i, l), l;
  }
  collectUriKinds(t, n, a, i, r) {
    if (!r.has(t.id))
      switch (r.add(t.id), t.t) {
        case "after":
          this.collectUriKinds(t.a, n, a, i, r);
          break;
        case "choice":
          for (const s of t.alts) this.collectUriKinds(s, n, a, i, r);
          break;
        case "group":
        case "interleave":
          this.collectUriKinds(t.a, n, a, i, r), this.collectUriKinds(t.b, n, a, i, r);
          break;
        case "oneOrMore":
          this.collectUriKinds(t.p, n, a, i, r);
          break;
        case "attribute":
          fe(t.nc, n, a) && i.add(this.uriValueKind(t.p));
          break;
      }
  }
  /** 'uri' / 'uris' / 'none' for an attribute VALUE pattern. */
  uriValueKind(t) {
    const n = (a) => a.t === "data" && a.lib === Xe && a.type === "anyURI";
    if (n(t)) return "uri";
    if (t.t === "choice") {
      const a = new Set(t.alts.map((i) => this.uriValueKind(i)));
      return a.size === 1 ? [...a][0] : "none";
    }
    if (t.t === "list") {
      let a = 0;
      const i = (r, s) => {
        if (s.has(r.id)) return !0;
        switch (s.add(r.id), r.t) {
          case "data":
            return a++, n(r);
          case "empty":
            return !0;
          case "choice":
            return r.alts.every((l) => i(l, s));
          case "group":
          case "interleave":
            return i(r.a, s) && i(r.b, s);
          case "oneOrMore":
            return i(r.p, s);
          default:
            return !1;
        }
      };
      return i(t.p, /* @__PURE__ */ new Set()) && a > 0 ? "uris" : "none";
    }
    return "none";
  }
  /** Does an ID-typed <data> occur in this value pattern (not under except)? */
  hasIdData(t, n = /* @__PURE__ */ new Set()) {
    if (n.has(t.id)) return !1;
    switch (n.add(t.id), t.t) {
      case "data":
        return (t.lib === Xe || t.lib === mn) && t.type === "ID";
      case "choice":
        return t.alts.some((a) => this.hasIdData(a, n));
      case "group":
      case "interleave":
        return this.hasIdData(t.a, n) || this.hasIdData(t.b, n);
      case "oneOrMore":
      case "list":
        return this.hasIdData(t.p, n);
      default:
        return !1;
    }
  }
  /** Enumerated values an attribute of this name may take (for messages). */
  attributeValues(t, n, a, i = [], r = /* @__PURE__ */ new Set()) {
    if (r.has(t.id)) return i;
    switch (r.add(t.id), t.t) {
      case "after":
        this.attributeValues(t.a, n, a, i, r);
        break;
      case "choice":
        for (const s of t.alts) this.attributeValues(s, n, a, i, r);
        break;
      case "group":
      case "interleave":
        this.attributeValues(t.a, n, a, i, r), this.attributeValues(t.b, n, a, i, r);
        break;
      case "oneOrMore":
        this.attributeValues(t.p, n, a, i, r);
        break;
      case "attribute":
        fe(t.nc, n, a) && this.collectValues(t.p, i, /* @__PURE__ */ new Set());
        break;
    }
    return i;
  }
  collectValues(t, n, a) {
    if (!a.has(t.id))
      switch (a.add(t.id), t.t) {
        case "value":
          n.includes(t.value) || n.push(t.value);
          break;
        case "choice":
          for (const i of t.alts) this.collectValues(i, n, a);
          break;
        case "group":
        case "interleave":
          this.collectValues(t.a, n, a), this.collectValues(t.b, n, a);
          break;
        case "oneOrMore":
        case "list":
          this.collectValues(t.p, n, a);
          break;
      }
  }
}
const ea = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
function Ar(e) {
  return e.includes("&#") ? e.replace(/&#(x[0-9a-fA-F]+|\d+);/g, (t, n) => {
    const a = n[0] === "x" ? parseInt(n.slice(1), 16) : parseInt(n, 10);
    try {
      return String.fromCodePoint(a);
    } catch {
      return t;
    }
  }) : e;
}
function Cr(e) {
  const t = /* @__PURE__ */ new Map();
  let n = !1;
  const a = e.replace(/<!--[\s\S]*?-->/g, " ").replace(/<\?[\s\S]*?\?>/g, " "), i = /<!ENTITY\s+(%\s+)?([^\s%;"'<>]+)\s+("([^"]*)"|'([^']*)'|[^>]*?)\s*>/g;
  let r;
  for (; (r = i.exec(a)) !== null; ) {
    if (r[1]) continue;
    const s = r[2];
    if (t.has(s)) continue;
    const l = r[4] ?? r[5];
    if (l === void 0) {
      t.set(s, null);
      continue;
    }
    const c = Ar(l.replace(/\r\n?/g, `
`));
    t.set(s, /[<&%]/.test(c) || /%[^\s;]+;/.test(l) ? null : c);
  }
  return /%[^\s;"'<>]+;/.test(a.replace(/"[^"]*"|'[^']*'/g, "")) && (n = !0), { entities: t, usesParameterEntities: n };
}
function Dr(e) {
  const t = e.search(/<!DOCTYPE\b/);
  if (t === -1) return null;
  let n = "";
  for (let a = t + 9; a < e.length; a++) {
    const i = e[a];
    if (n)
      i === n && (n = "");
    else if (i === '"' || i === "'")
      n = i;
    else if (i === "[") {
      const r = Ir(e, a + 1);
      return e.slice(a + 1, r);
    } else if (i === ">")
      return null;
  }
  return null;
}
function Ir(e, t) {
  let n = "";
  for (let a = t; a < e.length; a++) {
    const i = e[a];
    if (n)
      i === n && (n = "");
    else if (e.startsWith("<!--", a)) {
      const r = e.indexOf("-->", a + 4);
      a = r === -1 ? e.length : r + 2;
    } else if (i === '"' || i === "'")
      n = i;
    else if (i === "]")
      return a;
  }
  return e.length;
}
function jr(e) {
  const t = e.includes("<!ENTITY") ? Dr(e) : null, { entities: n, usesParameterEntities: a } = t ? Cr(t) : { entities: /* @__PURE__ */ new Map(), usesParameterEntities: !1 }, i = [], r = {
    unresolved: !1,
    decode(s, l = !1) {
      return s.includes("&") ? s.replace(/&(#x[0-9a-fA-F]+|#\d+|[^\s&;#<>"']+);/g, (c, u) => {
        if (u[0] === "#") {
          const h = u[1] === "x" ? parseInt(u.slice(2), 16) : parseInt(u.slice(1), 10);
          try {
            return String.fromCodePoint(h);
          } catch {
            return c;
          }
        }
        const d = ea[u];
        if (d !== void 0) return d;
        const p = a ? void 0 : n.get(u);
        return typeof p == "string" ? l ? p.replace(/[\t\n\r]/g, " ") : p : (r.unresolved = !0, i.includes(u) || i.push(u), c);
      }) : s;
    },
    unresolvedNames: i
  };
  return r;
}
function Lr(e) {
  if (!e.includes("&")) return !1;
  const t = e.replace(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->/g, "");
  for (const n of t.matchAll(/&([^\s&;#<>"']+);/g))
    if (ea[n[1]] === void 0) return !0;
  return !1;
}
function ta(e, t = "cannot be expanded here (declared outside the document, or containing markup)") {
  const n = e.slice(0, 5).map((a) => `&${a};`).join(", ");
  return `Limited checking: the entit${e.length === 1 ? "y" : "ies"} ${n}${e.length > 5 ? ", …" : ""} ${t} — the document was checked for well-formedness only, not against the schema`;
}
const Rr = "http://www.w3.org/XML/1998/namespace", Oe = 1e3, hn = (e) => /^[ \t\n\r]*$/.test(e);
function gn(e, t = 8) {
  return e.slice(0, t).map((a) => a === "*" ? "any element" : `<${a}>`).join(", ") + (e.length > t ? `, … (${e.length - t} more)` : "");
}
function Or(e, t, n = {}) {
  const a = n.references === !0, i = [], r = [], s = t.builder, l = new Nr(s), c = jr(e), u = [0];
  for (let x = 0; x < e.length; x++) e.charCodeAt(x) === 10 && u.push(x + 1);
  const d = (x) => {
    let w = 0, v = u.length - 1;
    for (; w < v; ) {
      const q = w + v + 1 >> 1;
      u[q] <= x ? w = q : v = q - 1;
    }
    return { line: w + 1, column: x - u[w] + 1 };
  };
  let p = -1;
  const h = (x, w, v) => {
    const { line: q, column: V } = d(x);
    i.push({
      message: v,
      line: q,
      column: V,
      endColumn: V + Math.max(1, w),
      severity: "error"
    }), r.push(x);
  }, g = (x, w, v) => {
    if (p === -1) {
      if (i.length >= Oe) {
        p = x;
        return;
      }
      h(x, w, v);
    }
  }, b = (x, w, v) => {
    (p === -1 || x < p) && h(x, w, v);
  };
  let f = t.start;
  const $ = [], S = [], T = [], D = /* @__PURE__ */ new Set(), M = [], j = [], G = /* @__PURE__ */ new Set(), A = (x) => x.split(/[ \t\n\r]+/).filter((w) => w !== ""), C = (x) => x.replace(/^[ \t\n\r]+|[ \t\n\r]+$/g, ""), E = () => $[$.length - 1], y = (x) => {
    if (x === "xml") return Rr;
    for (let w = $.length - 1; w >= 0; w--) {
      const v = $[w].ns?.get(x);
      if (v !== void 0) return v;
    }
    return "";
  }, L = (x, w) => {
    const v = x.text;
    if (x.text = "", x.textSolid = !1, f === null) return;
    if (v === "") {
      w && !x.hadChild && l.dataPossible(f) && (f = s.choice(f, l.text(f, "")));
      return;
    }
    const q = hn(v);
    if (l.dataPossible(f)) {
      const K = l.text(f, v);
      if (q)
        f = s.choice(f, K);
      else if (K.t === "notAllowed") {
        const ie = l.mixedText(f);
        if (ie.t !== "notAllowed")
          f = ie;
        else {
          x.contentError = !0;
          const _ = v.trim().replace(/\s+/g, " ");
          g(
            x.textOffset,
            Math.min(_.length, 40),
            `"${_.length > 40 ? _.slice(0, 40) + "…" : _}" is not a valid value for <${x.name}>`
          );
        }
      } else
        f = K;
      return;
    }
    if (q) return;
    const V = l.mixedText(f);
    V.t === "notAllowed" ? (x.contentError = !0, g(
      x.textOffset,
      Math.min(v.trim().length, 40),
      `Text is not allowed in <${x.name}>`
    )) : f = V;
  }, k = (x, w, v) => {
    if (w.length === 0) return !0;
    for (const q of w) {
      if (q === "*") continue;
      const V = l.startTagOpen(x, v, q);
      if (V.t === "notAllowed") continue;
      const K = l.endTag(l.startTagClose(V, !0), !0);
      if (K.t !== "notAllowed" && l.endTag(K).t !== "notAllowed") return !0;
    }
    return !1;
  }, z = () => {
    const x = $.pop();
    L(x, !0);
    let w = null;
    if (f !== null && (w = l.endTag(f), w.t === "notAllowed")) {
      const v = l.requiredElements(f);
      x.contentError && k(f, v, x.elementNs) || g(
        x.nameOffset,
        x.name.length,
        v.length > 0 ? `<${x.name}> is incomplete: missing ${gn(v)}` : `<${x.name}> is incomplete: required content is missing`
      ), w = l.endTag(f, !0);
    }
    f = x.restore !== void 0 ? x.restore : w;
  }, O = e.length;
  let I = 0;
  for (; I < O; ) {
    const x = e.indexOf("<", I), w = x === -1 ? O : x;
    if (w > I) {
      const N = E();
      if (N) {
        const P = e.slice(I, w);
        if (!N.textSolid) {
          const R = P.search(/[^ \t\n\r]/);
          R !== -1 && (N.textSolid = !0), (R !== -1 || N.text === "") && (N.textOffset = I + (R === -1 ? 0 : R));
        }
        N.text += c.decode(P);
      }
    }
    if (x === -1) break;
    if (I = x, e.startsWith("<!--", I)) {
      const N = e.indexOf("-->", I + 4);
      I = N === -1 ? O : N + 3;
      continue;
    }
    if (e.startsWith("<![CDATA[", I)) {
      const N = e.indexOf("]]>", I + 9), P = E();
      if (P) {
        const R = e.slice(I + 9, N === -1 ? O : N);
        P.textSolid || (P.textOffset = I + 9, hn(R) || (P.textSolid = !0)), P.text += R;
      }
      I = N === -1 ? O : N + 3;
      continue;
    }
    if (e.startsWith("<?", I)) {
      const N = e.indexOf("?>", I + 2);
      I = N === -1 ? O : N + 2;
      continue;
    }
    if (e.startsWith("<!", I)) {
      let N = 0, P = I + 2;
      for (; P < O; P++) {
        const R = e[P];
        if (R === "[") N++;
        else if (R === "]") N--;
        else if (R === ">" && N <= 0) break;
      }
      I = P + 1;
      continue;
    }
    if (e[I + 1] === "/") {
      const N = e.indexOf(">", I);
      $.length > 0 && z(), I = N === -1 ? O : N + 1;
      continue;
    }
    let v = I + 1;
    for (; v < O && !/[\s/>]/.test(e[v]); ) v++;
    const q = e.slice(I + 1, v), V = I + 1, K = [];
    let ie = null, _ = !1;
    for (; ; ) {
      for (; v < O && /\s/.test(e[v]); ) v++;
      if (v >= O) break;
      if (e[v] === ">") {
        v++;
        break;
      }
      if (e[v] === "/") {
        _ = !0, v = e.indexOf(">", v), v = v === -1 ? O : v + 1;
        break;
      }
      const N = v;
      for (; v < O && !/[\s=/>]/.test(e[v]); ) v++;
      const P = e.slice(N, v);
      for (; v < O && /\s/.test(e[v]); ) v++;
      if (e[v] !== "=") continue;
      for (v++; v < O && /\s/.test(e[v]); ) v++;
      const R = e[v], ee = e.indexOf(R, v + 1);
      if (R !== '"' && R !== "'" || ee === -1) {
        v = O;
        break;
      }
      const ue = c.decode(e.slice(v + 1, ee).replace(/[\t\n\r]/g, " "), !0);
      v = ee + 1, P === "xmlns" ? (ie ??= /* @__PURE__ */ new Map()).set("", ue) : P.startsWith("xmlns:") ? (ie ??= /* @__PURE__ */ new Map()).set(P.slice(6), ue) : K.push({ qname: P, value: ue, offset: N });
    }
    I = v;
    const ae = E();
    ae && (L(ae, !1), ae.hadChild = !0);
    const be = {
      name: q,
      nameOffset: V,
      hadChild: !1,
      text: "",
      textSolid: !1,
      textOffset: 0,
      ns: ie,
      elementNs: "",
      contentError: !1,
      based: (ae?.based ?? !1) || K.some((N) => N.qname === "xml:base")
    };
    $.push(be);
    const Te = q.indexOf(":"), J = Te === -1 ? q : q.slice(Te + 1), ve = y(Te === -1 ? "" : q.slice(0, Te));
    be.elementNs = ve;
    const De = (N) => {
      const P = t.elementsNamed(J);
      if (be.restore = N, P.length === 0)
        return f = null, !1;
      const R = l.startTagOpen(s.choiceOf(P), ve, J);
      return f = R.t === "notAllowed" ? null : R, f !== null;
    };
    if (f === null)
      !De(null) && t.elementsNamed(J).length === 0 && g(V, q.length, `Unknown element <${q}>`);
    else {
      const N = f;
      let P = l.startTagOpen(N, ve, J);
      if (P.t === "notAllowed") {
        ae && (ae.contentError = !0);
        const R = l.expectedElements(N), ee = R.length > 0 ? `; expected ${gn(R)}` : "";
        if (P = l.startTagOpen(N, ve, J, !0), P.t !== "notAllowed")
          g(V, q.length, `<${q}> is not allowed here yet${ee}`), f = P;
        else if (De(N)) {
          const ue = ae ? ` in <${ae.name}>` : " as the document element";
          g(V, q.length, `<${q}> is not allowed here${ue}${ee}`);
        } else t.elementsNamed(J).length > 0 ? g(V, q.length, `<${q}> is in the wrong namespace for this schema`) : g(V, q.length, `Unknown element <${q}>`);
      } else
        f = P;
    }
    const Xt = K.map((N) => {
      if (f === null) return "maybeID";
      const P = N.qname.indexOf(":");
      return l.attributeIdKind(
        f,
        P === -1 ? "" : y(N.qname.slice(0, P)),
        P === -1 ? N.qname : N.qname.slice(P + 1)
      );
    });
    if (a && K.forEach((N) => {
      const P = N.qname.indexOf(":"), R = P === -1 ? N.qname : N.qname.slice(P + 1);
      if (R === "id" && G.add(C(N.value)), f === null) return;
      const ee = l.attributeUriKind(
        f,
        P === -1 ? "" : y(N.qname.slice(0, P)),
        R
      );
      ee !== "none" && j.push({
        value: N.value,
        list: ee === "uris",
        qname: N.qname,
        offset: N.offset,
        element: q,
        based: be.based
      });
    }), K.forEach((N, P) => {
      const R = Xt[P];
      if (N.qname === "xml:id")
        S.push({
          value: N.value,
          offset: N.offset,
          qname: N.qname,
          certain: R === "ID"
        }), R === "maybeID" && D.add(C(N.value));
      else if (R === "ID")
        T.push({
          value: C(N.value),
          offset: N.offset,
          qname: N.qname,
          xmlIdIndex: S.length
        });
      else if (R === "maybeID")
        D.add(C(N.value)), D.add(N.value);
      else if (R === "IDREF" || R === "IDREFS")
        for (const ee of A(N.value))
          M.push({ token: ee, qname: N.qname, offset: N.offset, element: q });
    }), f !== null) {
      for (const R of K) {
        const ee = R.qname.indexOf(":"), ue = ee === -1 ? R.qname : R.qname.slice(ee + 1), tt = ee === -1 ? "" : y(R.qname.slice(0, ee)), nt = f, Bt = l.attribute(nt, tt, ue, R.value);
        if (Bt.t !== "notAllowed")
          f = Bt;
        else if (l.attribute(nt, tt, ue, null).t === "notAllowed")
          g(
            R.offset,
            R.qname.length,
            `Attribute "${R.qname}" is not allowed on <${q}>`
          );
        else {
          const gt = l.attributeValues(nt, tt, ue).map((Gt) => Gt === "" ? "(empty)" : Gt), fa = gt.length > 0 ? ` Allowed: ${gt.slice(0, 12).join(", ")}${gt.length > 12 ? ", …" : ""}` : "";
          g(
            R.offset,
            R.qname.length,
            `Invalid value "${R.value}" for attribute "${R.qname}" on <${q}>.${fa}`
          ), f = l.attribute(nt, tt, ue, null);
        }
      }
      const N = f;
      let P = l.startTagClose(N);
      if (P.t === "notAllowed") {
        const R = l.requiredAttributes(N);
        g(
          V,
          q.length,
          `<${q}> is missing required attribute${R.length === 1 ? "" : "s"}: ${R.join(", ") || "?"}`
        ), P = l.startTagClose(N, !0);
      }
      f = P.t === "notAllowed" ? null : P;
    }
    _ && z();
  }
  if (c.unresolved)
    return [
      {
        message: ta(c.unresolvedNames),
        line: 1,
        column: 1,
        severity: "warning",
        notice: "limited"
      }
    ];
  const B = i.length, F = /* @__PURE__ */ new Set(), W = [], se = [], oe = S.map((x) => F.has(x.value) ? !1 : (F.add(x.value), !0)), ne = (x, w, v) => b(
    x,
    w.length,
    `Duplicate ${w === "xml:id" ? "xml:id" : "ID"} "${v}" — an ID must be unique in the document`
  );
  let H = 0;
  const ge = (x) => {
    for (; H < T.length && T[H].xmlIdIndex <= x; H++) {
      const w = T[H];
      F.has(w.value) ? ne(w.offset, w.qname, w.value) : F.add(w.value);
    }
  };
  S.forEach((x, w) => {
    if (ge(w), !x.certain || oe[w]) return;
    const v = C(x.value);
    F.has(v) ? ne(x.offset, x.qname, v) : F.add(v);
  }), ge(1 / 0);
  for (const x of M)
    F.has(x.token) || D.has(x.token) || b(
      x.offset,
      x.qname.length,
      `"${x.token}" in attribute "${x.qname}" on <${x.element}> does not refer to any ID in the document`
    );
  if (a) {
    const x = (w) => F.has(w) || D.has(w) || G.has(w);
    for (const w of j) {
      const v = C(w.value);
      if (!(!w.list && /[ \t\n\r]/.test(v)))
        for (const q of w.list ? A(w.value) : v === "" ? [] : [v]) {
          const V = Pr(q, w.based, x);
          if (V === null || p !== -1 && w.offset >= p) continue;
          const { line: K, column: ie } = d(w.offset), _ = `in attribute "${w.qname}" on <${w.element}>`;
          W.push({
            message: V === "percent" ? `"${q}" ${_} has a "%" that is not followed by two hexadecimal digits` : V === "hash" ? `"${q}" ${_} has more than one "#"` : `"${q}" ${_} points to no xml:id in this document`,
            line: K,
            column: ie,
            endColumn: ie + Math.max(1, w.qname.length),
            severity: "warning",
            advisory: "reference"
          }), se.push(w.offset);
        }
    }
  }
  let X = i;
  if (i.length > B && (X = i.map((w, v) => v).sort((w, v) => r[w] - r[v] || w - v).map((w) => i[w])), X.length > Oe && (p = [...r].sort((x, w) => x - w)[Oe], X = X.slice(0, Oe)), p !== -1) {
    const { line: x, column: w } = d(p);
    X.push({
      message: `Only the first ${Oe} problems are listed — the document has more from here on. Fix these and the rest will show.`,
      line: x,
      column: w,
      severity: "warning",
      notice: "truncated"
    });
  }
  if (W.length === 0) return X;
  const U = W.map((x, w) => w).sort((x, w) => se[x] - se[w] || x - w);
  return X.concat(U.slice(0, Oe).map((x) => W[x]));
}
function Pr(e, t, n) {
  if (/%(?![0-9A-Fa-f]{2})/.test(e)) return "percent";
  const a = e.indexOf("#");
  if (a !== -1 && e.indexOf("#", a + 1) !== -1) return "hash";
  if (a !== 0 || t) return null;
  const i = e.slice(1);
  if (i === "" || i.includes("(") || n(i)) return null;
  let r;
  try {
    r = decodeURIComponent(i);
  } catch {
    return null;
  }
  return n(r) ? null : "target";
}
const zr = 4e5;
class bn {
  compiled;
  /** Single-document source (multi-file schemas are flattened once, here). */
  source;
  /**
   * @throws GrammarUnsupportedError when the schema cannot be compiled, or
   *   IncludeError when a multi-file schema cannot be assembled.
   */
  constructor(t, n = {}) {
    this.source = n.resolve && Fe(t) ? _t(t, n.path ?? "schema.rng", n.resolve) : t, this.compiled = pn(this.source);
  }
  /**
   * @param options.references opt-in reference checks (v0.8.0): advisory
   *   warnings only, never part of the xmllint gate. Default off.
   */
  validate(t, n = {}) {
    return this.compiled.builder.size > zr && (this.compiled = pn(this.source)), Or(t, this.compiled, n);
  }
}
const qr = "http://relaxng.org/ns/structure/1.0", Mr = "http://relaxng.org/ns/structure/0.9", _r = "http://www.w3.org/2001/XMLSchema", Xr = [
  "http://purl.oclc.org/dsdl/schematron",
  "http://www.ascc.net/xml/schematron"
], Br = "http://www.tei-c.org/ns/1.0";
class re extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SchemaLoadError", this.code = t;
  }
}
function Gr(e) {
  let t = e.charCodeAt(0) === 65279 ? 1 : 0;
  const n = e.length;
  for (; ; ) {
    for (; t < n && /\s/.test(e[t]); ) t++;
    if (t >= n || e[t] !== "<") return null;
    if (e.startsWith("<?", t)) {
      const b = e.indexOf("?>", t + 2);
      if (b === -1) return null;
      t = b + 2;
    } else if (e.startsWith("<!--", t)) {
      const b = e.indexOf("-->", t + 4);
      if (b === -1) return null;
      t = b + 3;
    } else if (e.startsWith("<!", t)) {
      let b = 0, f = t + 2;
      for (; f < n; f++) {
        const $ = e[f];
        if ($ === "[") b++;
        else if ($ === "]") b--;
        else if ($ === ">" && b <= 0) break;
      }
      if (f >= n) return null;
      t = f + 1;
    } else
      break;
  }
  let a = t + 1, i = "";
  const r = Math.min(n, t + 1e5);
  for (; a < r; a++) {
    const b = e[a];
    if (i)
      b === i && (i = "");
    else if (b === '"' || b === "'")
      i = b;
    else if (b === ">")
      break;
  }
  const s = e.slice(t + 1, a), l = /^([^\s/>]+)/.exec(s);
  if (!l) return null;
  const c = l[1], u = c.indexOf(":"), d = u === -1 ? "" : c.slice(0, u), p = u === -1 ? c : c.slice(u + 1);
  if (!/^[A-Za-z_][\w.-]*$/.test(p)) return null;
  const h = d ? `xmlns:${d}` : "xmlns", g = new RegExp(`(?:^|\\s)${h}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(s);
  return { local: p, ns: g ? g[1] ?? g[2] ?? "" : "" };
}
function Fr(e, t = "") {
  const n = t.toLowerCase(), a = (e.charCodeAt(0) === 65279 ? e.slice(1, 4001) : e.slice(0, 4e3)).trimStart();
  if (n.endsWith(".dtd") || /^<!(ELEMENT|ATTLIST|ENTITY)\b/.test(a)) return "dtd";
  if (!a.startsWith("<"))
    return n.endsWith(".rnc") || /^\s*(default\s+namespace|namespace|datatypes)\s+[\w.-]*\s*=|^\s*start\s*=|^\s*element\s+[\w:.-]+\s*\{/m.test(
      a
    ) ? "rnc" : "not-xml";
  const i = Gr(e);
  return i ? i.ns === qr ? "rng" : i.ns === Mr ? "rng-old" : i.ns === _r && i.local === "schema" ? "xsd" : Xr.includes(i.ns) && i.local === "schema" ? "schematron" : i.local === "TEI" || i.local === "teiCorpus" || i.ns === Br ? /<(?:[\w.-]+:)?schemaSpec\b/.test(e) ? "odd" : "tei-document" : "other-xml" : n.endsWith(".rnc") ? "rnc" : "not-xml";
}
function Ur(e, t) {
  const n = t || Y("schema.selectedFile");
  switch (e) {
    case "rng":
    case "schematron":
      return null;
    case "rng-old":
      return new re(e, Y("schema.rngOld", n));
    case "rnc":
      return new re(e, Y("schema.rnc", n));
    case "dtd":
      return new re(e, Y("schema.dtd", n));
    case "xsd":
      return new re(e, Y("schema.xsd", n));
    case "odd":
      return new re(e, Y("schema.odd", n));
    case "tei-document":
      return new re(e, Y("schema.teiDocument", n));
    case "other-xml":
      return new re(e, Y("schema.otherXml", n));
    case "not-xml":
      return new re(e, Y("schema.notXml", n));
  }
}
function Wr(e) {
  return new re(
    "no-elements",
    Y("schema.noElements", e || Y("schema.selectedFile"))
  );
}
function Hr(e) {
  const t = e.split(/[?#]/)[0].replace(/[\\/]+$/, "").split(/[\\/]/).pop() || e;
  return t === e ? t : `${t}  (${e})`;
}
function Vr(e, t) {
  const n = e || Y("schema.selectedFile"), a = t.slice(0, 12).map((r) => `• ${Hr(r)}`).join(`
`), i = t.length > 12 ? `
• ${Y("schema.moreFiles", t.length - 12)}` : "";
  return new re(
    "needs-includes",
    Y("schema.needsIncludes", n, t.length, `${a}${i}`)
  );
}
function Yr(e, t) {
  return new re(
    "include-error",
    Y("schema.includeError", e || Y("schema.selectedFile"), t)
  );
}
function Nt(e, t) {
  const n = t.replace(/\s+/g, " ").trim().slice(0, 240);
  return new re(
    "not-well-formed",
    Y("schema.notWellFormed", e || Y("schema.selectedFile"), n)
  );
}
class Kr {
  customCache = /* @__PURE__ */ new Map();
  /** Compiled official grammars + their embedded rules, by built-in id. */
  builtinGrammars = /* @__PURE__ */ new Map();
  /** Fetch the official .rng source of a built-in (lazy chunk). Overridable in tests. */
  importOfficialGrammar(t) {
    return (t === "tei_all" ? import("./browser-chunks/tei_all-iuyvxyhO.js") : import("./browser-chunks/tei_lite-BtQMmqtq.js")).then((n) => n.default);
  }
  /**
   * The official TEI grammar behind a built-in schema. The .rng sources are
   * separate lazy chunks (tei_all.rng is ~1 MB), compiled once per session.
   * A failure here must not take the schema down: completion still works and
   * validation falls back to the heuristic checks — but the schema says so
   * (`grammarLoadError`) and the failure is NOT cached, so a later
   * `loadBuiltin` (the status bar's retry) tries the download again.
   */
  builtinGrammar(t, n) {
    let a = this.builtinGrammars.get(t);
    if (!a) {
      const i = {};
      i.attempt = (async () => {
        try {
          await null;
          const r = await this.importOfficialGrammar(t);
          return {
            grammar: new bn(r),
            embeddedRules: Kt(r, n)
          };
        } catch (r) {
          return this.builtinGrammars.get(t) === i.attempt && this.builtinGrammars.delete(t), { grammarLoadError: r instanceof Error ? r.message : String(r) };
        }
      })(), a = i.attempt, this.builtinGrammars.set(t, a);
    }
    return a;
  }
  /**
   * Forget everything cached for an uploaded schema (its parsed info, with
   * the compiled grammar and embedded rules) — used when the user removes it.
   */
  forgetCustom(t) {
    for (const n of [...this.customCache.keys()])
      n.startsWith(`${t}#`) && this.customCache.delete(n);
  }
  /** Load a built-in schema by ID */
  async loadBuiltin(t) {
    let n, a;
    switch (t) {
      case "tei_lite":
        n = Fa(), a = "TEI Lite";
        break;
      case "tei_all":
        n = await Ua(), a = "TEI All";
        break;
      default:
        throw new Error(`Unknown builtin schema: ${t}`);
    }
    const i = this.buildSchemaInfo(t, a, n);
    return Object.assign(i, await this.builtinGrammar(t, a)), i;
  }
  /**
   * Load a custom schema from RNG XML source.
   *
   * @param name      display name; the schema id is `custom_<name>`
   * @param fileName  original file name, used in error messages
   * @param files     the other files of a multi-file schema (<include>,
   *                  <externalRef>); they are merged into one grammar
   * @throws SchemaLoadError with a user-facing explanation whenever the file
   *   cannot serve as a schema — it is never registered as an empty schema,
   *   and a multi-file schema with a missing file is never registered partly
   *   (the message names every missing file).
   */
  async loadCustomRng(t, n, a = `${n}.rng`, i = {}) {
    const r = `custom_${n}`, s = i.companions ?? [], l = `${r}#${Zr(
      [
        i.exactPaths ? `${i.mainPath ?? ""}` : "",
        t,
        ...s.map((b) => `\0${b.path}\0${b.text}`)
      ].join("")
    )}`, c = this.customCache.get(l);
    if (c) return c;
    const u = Fr(t, a), d = Ur(u, a);
    if (d) throw d;
    if (u === "schematron")
      throw new re(u, Y("schema.schematronNotSchema", a));
    let p = t;
    if (Fe(t))
      try {
        p = _t(
          t,
          i.mainPath ?? a,
          i.exactPaths ? kr(s) : vr(s)
        );
      } catch (b) {
        throw b instanceof le ? b.code === "missing" ? Vr(a, b.files) : b.code === "not-well-formed" ? Nt(b.files[0] ?? a, b.message) : Yr(a, b.message) : Nt(a, b instanceof Error ? b.message : "");
      }
    let h;
    try {
      h = Ja(p);
    } catch (b) {
      throw Nt(
        a,
        b instanceof Error ? b.message.replace(/^RNG parse error:\s*/, "") : ""
      );
    }
    if (h.length === 0)
      throw Wr(a);
    const g = this.buildSchemaInfo(r, n, h);
    g.sourceFileName = a, g.sourceFingerprint = ga(t, s), i.exactPaths && i.mainPath && (g.workspacePath = i.mainPath), s.length > 0 && (g.sourceFileCount = 1 + s.length), g.embeddedRules = Kt(p, n);
    try {
      g.grammar = new bn(p);
    } catch {
    }
    return this.customCache.size >= 8 && this.customCache.clear(), this.customCache.set(l, g), g;
  }
  /** Build SchemaInfo from element specs */
  buildSchemaInfo(t, n, a) {
    const i = /* @__PURE__ */ new Map();
    for (const r of a)
      i.set(r.name, r);
    return {
      id: t,
      name: n,
      elements: a,
      elementMap: i,
      hasSalveGrammar: !1
    };
  }
}
function Zr(e) {
  let t = 5381;
  for (let n = 0; n < e.length; n++)
    t = (t << 5) + t + e.charCodeAt(n) | 0;
  return (t >>> 0).toString(36);
}
const Qr = "custom_";
function Jr(e) {
  return !!e && e.startsWith(Qr);
}
const es = { tei_lite: "TEI Lite", tei_all: "TEI All" };
function ts(e) {
  return es[e] ?? e;
}
function ns(e) {
  let t = e.split(/[?#]/)[0].split(/[\\/]/).pop() ?? "";
  try {
    t = decodeURIComponent(t);
  } catch {
  }
  return t.replace(/\.(rng|xml)$/i, "");
}
function as(e, t, n = {}) {
  const a = [], i = rs(e, n.parsed);
  return i.length > 0 ? i : (t && a.push(...is(e, t, n.references === !0)), a);
}
function is(e, t, n) {
  if (t.grammar)
    try {
      return t.grammar.validate(e, n ? { references: !0 } : void 0);
    } catch {
    }
  if (Lr(e)) {
    const a = [...new Set([...e.matchAll(/&([^\s&;#<>"']+);/g)].map((i) => i[1]))].filter(
      (i) => !["lt", "gt", "amp", "quot", "apos"].includes(i)
    );
    return [
      {
        message: ta(
          a,
          "are not expanded by the basic checks of this schema"
        ),
        line: 1,
        column: 1,
        severity: "warning",
        notice: "limited"
      }
    ];
  }
  return ls(e, t);
}
function rs(e, t) {
  const n = [], a = t ?? he(e), i = we(a);
  if (i) {
    const r = i.textContent ?? "XML is not well-formed", s = r.match(/line\s*(?:number\s*)?(\d+)/i), l = r.match(/column\s*(\d+)/i);
    let c = s ? parseInt(s[1], 10) : 1, u = l ? parseInt(l[1], 10) : 1, d = r.replace(/\s*Below is a rendering[\s\S]*$/i, "").replace(/^[\s\S]*(?:at\s+column\s+\d+|Column\s+\d+)[:\s]+/i, "").trim();
    if (!d || /^[:\s]*$/.test(d) || d.length < 3) {
      const g = [
        /StartTag:\s*(.+)/i,
        /EndTag:\s*(.+)/i,
        /Opening and ending tag mismatch[:\s]*(.+)/i,
        /expected\s+(.+)/i,
        /not\s+well-?formed/i
      ];
      for (const b of g) {
        const f = r.match(b);
        if (f) {
          d = f[0].trim();
          break;
        }
      }
    }
    d || (d = "XML is not well-formed");
    const p = os(e);
    if (p)
      c = p.line, u = p.column;
    else {
      const g = ia(e, -1);
      if (g.length > 0) {
        const b = g[0];
        c = b.line, u = b.column, d = b.message;
      }
    }
    n.push({
      message: d,
      line: c,
      column: u,
      severity: "error"
    });
    const h = ss(e, c);
    n.push(...h);
  }
  return n;
}
function ss(e, t) {
  const n = [], a = e.split(`
`), i = /<(?![?!/a-zA-Z_])/g;
  for (let s = 0; s < a.length; s++) {
    const l = s + 1, c = a[s];
    if (l === t) continue;
    let u;
    for (i.lastIndex = 0; (u = i.exec(c)) !== null; ) {
      const d = c.substring(0, u.index);
      d.includes("<!--") && !d.includes("-->") || n.push({
        message: 'Invalid character after "<"',
        line: l,
        column: u.index + 1,
        severity: "error"
      });
    }
  }
  const r = ia(e, t);
  return n.push(...r), n.slice(0, 5);
}
function os(e) {
  const t = e.split(`
`), n = /<(?![?!/a-zA-Z_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD])/g;
  for (let a = 0; a < t.length; a++) {
    const i = a + 1, r = t[a];
    n.lastIndex = 0;
    let s;
    for (; (s = n.exec(r)) !== null; ) {
      const l = r.substring(0, s.index);
      if (!(l.includes("<!--") && !l.includes("-->")) && !(l.includes("<![CDATA[") && !l.includes("]]>")))
        return {
          line: i,
          column: s.index + 1
        };
    }
  }
  return null;
}
function na(e) {
  const t = [0];
  for (let n = 0; n < e.length; n++)
    e[n] === `
` && t.push(n + 1);
  return t;
}
function ut(e, t) {
  let n = 0, a = e.length - 1;
  for (; n < a; ) {
    const i = n + a + 1 >> 1;
    e[i] <= t ? n = i : a = i - 1;
  }
  return { line: n + 1, column: t - e[n] + 1 };
}
function aa(e) {
  return e.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?]]>/g, (t) => " ".repeat(t.length));
}
function ia(e, t) {
  const n = [], a = na(e), i = aa(e), r = /* @__PURE__ */ new Map(), s = [], l = /<(\/?[^\s/>][^\s/>]*)(?:\s[\s\S]*?)?\s*\/?>/g;
  let c;
  for (; (c = l.exec(i)) !== null; ) {
    const d = c[0], p = c[1];
    if (d.endsWith("/>") || d.startsWith("<?") || d.startsWith("<!")) continue;
    const h = p.startsWith("/"), g = h ? p.slice(1) : p, b = ut(a, c.index);
    if (s.push({
      name: g,
      type: h ? "closing" : "opening",
      line: b.line,
      column: b.column
    }), h) {
      const f = r.get(g);
      f && f.length > 0 && f.pop();
    } else {
      const f = r.get(g) || [];
      f.push({ line: b.line, column: b.column }), r.set(g, f);
    }
  }
  const u = /* @__PURE__ */ new Map();
  for (const d of s) {
    const p = u.get(d.name) || 0;
    d.type === "opening" ? u.set(d.name, p + 1) : p <= 0 ? d.line !== t && n.push({
      message: `Orphan closing tag </${d.name}> without matching opening tag`,
      line: d.line,
      column: d.column,
      severity: "error"
    }) : u.set(d.name, p - 1);
  }
  for (const [d, p] of r.entries())
    if (p.length > 0) {
      const h = p[0];
      h.line !== t && (n.some((b) => b.message.includes(`</${d}>`)) || n.push({
        message: `Unclosed tag <${d}>`,
        line: h.line,
        column: h.column,
        severity: "error"
      }));
    }
  return n;
}
function xe(e, t, n) {
  const a = n ?? 1;
  return n === void 0 ? { line: t, column: a } : { line: t, column: a, endColumn: a + 1 + e.length };
}
function ls(e, t) {
  const n = [], a = na(e), i = aa(e), r = [], s = /<(\/?[^\s/>][^\s/>]*)(\s(?:[^>"'/]|"[^"]*"|'[^']*')*)?\s*\/?>/g;
  let l;
  for (; (l = s.exec(i)) !== null; ) {
    const c = l[0], u = l[1], d = l[2] ?? "", p = ut(a, l.index), h = p.column, g = p.line;
    if (c.startsWith("<?") || c.startsWith("<!")) continue;
    const b = u.startsWith("/"), f = b ? u.slice(1) : u;
    if (b) {
      if (r.length > 0 && r[r.length - 1].name === f) {
        const S = r.pop(), T = t.elementMap.get(f);
        if (T?.contentModel && n.push(...ds(T, S.children)), T?.contentModel) {
          const D = Rt(T.contentModel), M = new Set(S.children.map((j) => j.name));
          for (const j of D)
            M.has(j) || n.push({
              message: `<${f}> requires <${j}> child element`,
              ...xe(f, S.line, S.column),
              severity: "warning"
              // Warning to avoid blocking valid partial edits
            });
        }
      }
      continue;
    }
    const $ = t.elementMap.get(f);
    if (!$ && f !== "xml" && n.push({
      message: `Unknown element <${f}>`,
      ...xe(f, g, h),
      severity: "warning"
    }), r.length > 0 && $) {
      const S = r[r.length - 1], T = t.elementMap.get(S.name), D = !!T?.children && !T.openContent && T.contentModel?.type !== "empty" && (T.children.length > 0 || T.childrenComplete === !0);
      T && D && (T.children.includes(f) || n.push({
        message: `<${f}> is not allowed inside <${S.name}>`,
        ...xe(f, g, h),
        severity: "error"
      }));
    }
    if ($) {
      const S = /* @__PURE__ */ new Set();
      if (d) {
        const T = l.index + l[0].indexOf(d);
        for (const { name: D, index: M } of An(d)) {
          if (S.add(D), D === "xmlns" || D.startsWith("xmlns:")) continue;
          const j = $.attributes?.find((G) => G.name === D);
          if (j) {
            if (j.values && j.values.length > 0 && !j.valuesOpen) {
              const G = ms(d, D), C = (G === null ? [] : j.valuesTokenized ? G.split(/\s+/).filter(Boolean) : G ? [G] : []).find((E) => !j.values.includes(E));
              if (C !== void 0) {
                const E = j.values.slice(0, 5).join(", "), y = j.values.length > 5 ? "..." : "", L = ut(a, T + M);
                n.push({
                  message: `Invalid value "${C}" for @${D}. Allowed: ${E}${y}`,
                  line: L.line,
                  column: L.column,
                  endColumn: L.column + D.length,
                  severity: "warning"
                });
              }
            }
          } else {
            const G = ut(a, T + M);
            n.push({
              message: `Unknown attribute "${D}" on <${f}>`,
              line: G.line,
              column: G.column,
              endColumn: G.column + D.length,
              severity: "warning"
            });
          }
        }
      }
      if ($.attributes)
        for (const T of $.attributes)
          T.required && !S.has(T.name) && n.push({
            message: `Missing required attribute "${T.name}" on <${f}>`,
            ...xe(f, g, h),
            severity: "error"
          });
    }
    if (r.length > 0 && r[r.length - 1].children.push({ name: f, line: g, column: h }), !c.endsWith("/>"))
      r.push({ name: f, line: g, column: h, children: [] });
    else if ($?.contentModel && $.contentModel.type !== "empty") {
      const S = Rt($.contentModel);
      S.length > 0 && n.push({
        message: `<${f}/> is self-closing but requires children: ${S.slice(0, 3).join(", ")}${S.length > 3 ? "..." : ""}`,
        ...xe(f, g, h),
        severity: "warning"
      });
    }
  }
  return n;
}
const xn = /* @__PURE__ */ new WeakMap();
function cs(e) {
  const t = xn.get(e);
  if (t) return t;
  const n = /* @__PURE__ */ new Map(), a = (i) => {
    for (const r of i.items ?? [])
      r.kind === "element" && r.name ? n.set(r.name, (n.get(r.name) ?? 0) + 1) : r.kind === "group" && r.content && a(r.content);
  };
  return a(e), xn.set(e, n), n;
}
function ds(e, t) {
  const n = e.contentModel;
  if (!n) return [];
  if (n.type === "empty") {
    if (t.length > 0 && !e.openContent) {
      const a = t[0];
      return [
        {
          message: `<${e.name}> should be empty but contains children`,
          ...xe(a.name, a.line, a.column),
          severity: "error"
        }
      ];
    }
    return [];
  }
  return ra(e.name, n, t, cs(n), {
    optional: !1,
    repeatable: !1
  });
}
function ra(e, t, n, a, i) {
  const r = {
    optional: i.optional || t.minOccurs === 0,
    repeatable: i.repeatable || t.maxOccurs > 1
  };
  switch (t.type) {
    case "choice":
      return r.repeatable ? [] : us(e, t, n, a);
    case "sequence":
    case "interleave":
    case "group":
      return ps(e, t, n, a, r);
    default:
      return [];
  }
}
function us(e, t, n, a) {
  const i = [];
  if (!t.items) return i;
  const r = [];
  for (const c of t.items) {
    const u = /* @__PURE__ */ new Set();
    sa(c, u), u.size > 0 && r.push(u);
  }
  const s = (c) => {
    if ((a.get(c) ?? 0) !== 1) return -1;
    let u = -1;
    for (let d = 0; d < r.length; d++)
      if (r[d].has(c)) {
        if (u !== -1) return -1;
        u = d;
      }
    return u;
  };
  let l = null;
  for (const c of n) {
    const u = s(c.name);
    if (u !== -1) {
      if (!l)
        l = { group: u, child: c };
      else if (u !== l.group) {
        i.push({
          message: `<${c.name}> cannot be used together with <${l.child.name}> inside <${e}> (choice violation)`,
          ...xe(c.name, c.line, c.column),
          severity: "error"
        });
        break;
      }
    }
  }
  return i;
}
function ps(e, t, n, a, i) {
  const r = [];
  if (!t.items) return r;
  const s = /* @__PURE__ */ new Map();
  for (const l of n)
    s.set(l.name, (s.get(l.name) ?? 0) + 1);
  for (const l of t.items)
    if (l.kind === "element" && l.name) {
      if ((a.get(l.name) ?? 0) !== 1) continue;
      const c = s.get(l.name) ?? 0;
      if (!i.optional && c < l.minOccurs) {
        const u = n[0];
        r.push({
          message: `<${l.name}> must appear at least ${l.minOccurs} time(s) in <${e}>`,
          ...u ? xe(u.name, u.line, u.column) : { line: 1, column: 1 },
          severity: "warning"
          // Warning since we may not have complete content yet
        });
      }
      if (!i.repeatable && l.maxOccurs !== 1 / 0 && c > l.maxOccurs) {
        let u = 0;
        for (const d of n)
          if (d.name === l.name && (u++, u > l.maxOccurs)) {
            r.push({
              message: `<${l.name}> can appear at most ${l.maxOccurs} time(s) in <${e}>`,
              ...xe(d.name, d.line, d.column),
              severity: "error"
            });
            break;
          }
      }
    } else l.kind === "group" && l.content && r.push(
      ...ra(e, l.content, n, a, {
        optional: i.optional || l.minOccurs === 0,
        repeatable: i.repeatable || l.maxOccurs > 1
      })
    );
  return r;
}
function sa(e, t) {
  if (e.kind === "element" && e.name)
    t.add(e.name);
  else if (e.kind === "group" && e.content?.items)
    for (const n of e.content.items)
      sa(n, t);
}
function Rt(e) {
  const t = [];
  if (!e.items || e.minOccurs === 0 || e.type === "choice")
    return t;
  for (const n of e.items)
    n.kind === "element" && n.name && n.minOccurs > 0 ? t.push(n.name) : n.kind === "group" && n.content && n.minOccurs > 0 && t.push(...Rt(n.content));
  return t;
}
function ms(e, t) {
  const n = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), a = new RegExp(`(?:^|[^-\\w.:])${n}\\s*=\\s*["']([^"']*)["']`), i = e.match(a);
  return i ? i[1] : null;
}
function fs(e) {
  return !e || e.embeddedRulesDisabled ? null : e.embeddedRules ?? null;
}
function hs(e, t = {}) {
  return e ? e.grammarLoadError !== void 0 || t.entitiesNotExpanded ? "limited" : e.grammar ? "full" : "basic" : "none";
}
function gs(e, t) {
  return hs(e, {
    entitiesNotExpanded: t.some((n) => n.notice === "limited")
  });
}
async function bs(e, t, n, a, i = {}) {
  const r = he(e), s = !we(r), l = as(e, n, {
    parsed: r,
    references: i.references === !0
  }), c = l.map(
    (p) => s ? p.advisory === "reference" ? "reference" : "relaxng" : "well-formedness"
  ), u = gs(n, l);
  n || (l.push({
    message: Jr(t) ? `Schema "${t.replace(/^custom_/, "")}.rng" is not loaded — only well-formedness was checked` : `Schema "${ts(t)}" could not be loaded — only well-formedness was checked`,
    line: 1,
    column: 1,
    severity: "warning"
  }), c.push("checker"));
  const d = i.embeddedRules === !1 ? null : fs(n);
  for (const p of d ? [d, ...a] : a) {
    await ht(p);
    for (const h of Hi(e, p, r))
      l.push(h), c.push("schematron");
  }
  return { errors: l, sources: c, checkingLevel: u, wellFormed: s };
}
function xs(e) {
  return {
    errorCount: e.filter((t) => t.severity === "error" && t.notice !== "skipped").length,
    warningCount: e.filter(
      (t) => t.severity === "warning" && t.notice !== "skipped" && !t.advisory
    ).length,
    referenceWarningCount: e.filter((t) => t.advisory === "reference").length,
    skippedChecks: e.filter((t) => t.notice === "skipped").reduce((t, n) => t + (n.checks ?? 1), 0)
  };
}
function ys(e, t) {
  return e.map((n, a) => {
    const i = {
      severity: n.severity,
      source: t[a] ?? "checker",
      message: n.message,
      line: n.line,
      column: n.column
    };
    return n.endLine !== void 0 && (i.endLine = n.endLine), n.endColumn !== void 0 && (i.endColumn = n.endColumn), n.notice ? i.notice = n.notice : i.source === "checker" && i.severity === "warning" && (i.notice = "not-checked"), n.checks !== void 0 && (i.checks = n.checks), i;
  });
}
function ws(e, t, n, a) {
  const i = xs(e), r = e.filter(
    (s, l) => t[l] === "checker" && s.severity === "warning" && !s.notice
  ).length;
  return {
    valid: i.errorCount === 0 && i.warningCount - r === 0 && n === "full" && a,
    wellFormed: a,
    checkingLevel: n,
    errorCount: i.errorCount,
    warningCount: i.warningCount - r,
    referenceWarningCount: i.referenceWarningCount ?? 0,
    skippedChecks: i.skippedChecks ?? 0,
    diagnostics: ys(e, t)
  };
}
const vs = ["tei_all", "tei_lite"], oa = /* @__PURE__ */ new WeakMap(), la = new Kr();
function ca(e, t) {
  const n = Object.freeze({
    id: e.id,
    name: e.name,
    kind: t,
    checkingLevel: e.grammarLoadError !== void 0 ? "limited" : e.grammar ? "full" : "basic",
    embeddedRuleCount: e.embeddedRules ? Fn(e.embeddedRules).active : 0,
    ...e.grammarLoadError !== void 0 ? { grammarLoadError: e.grammarLoadError } : {}
  });
  return oa.set(n, e), n;
}
function ks(e) {
  if (!e) return null;
  const t = oa.get(e);
  if (!t) throw new TypeError("Not a schema returned by loadBuiltinSchema / loadRelaxNgSchema");
  return t;
}
async function $s(e) {
  if (!vs.includes(e)) throw new TypeError(`Unknown built-in schema: ${e}`);
  const t = await la.loadBuiltin(e);
  return await ht(t.embeddedRules), ca(t, "builtin");
}
async function Es(e, t = {}) {
  const n = t.path ?? "schema.rng", a = n.split("/").pop() || n, i = t.resolve ? await Ss(n, e, t.resolve) : [], r = await la.loadCustomRng(
    e,
    t.name ?? ns(a),
    a,
    { companions: i, mainPath: n, exactPaths: !0 }
  );
  return await ht(r.embeddedRules), ca(r, "relaxng");
}
async function Ss(e, t, n) {
  if (!Fe(t)) return [];
  const a = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
  for (; ; ) {
    const { missing: r } = Jn(e, t, (l) => a.get(l) ?? null), s = r.filter((l) => !i.has(l));
    if (s.length === 0) break;
    for (const l of s) {
      i.add(l);
      try {
        const c = await n(l);
        c !== null && a.set(l, c);
      } catch {
      }
    }
  }
  return [...a.entries()].map(([r, s]) => ({ path: r, text: s }));
}
const da = /* @__PURE__ */ new WeakMap();
async function Ts(e, t = {}) {
  const n = t.path ?? "rules.sch", a = n.split("/").pop() || n, i = t.resolve ? await As(n, e, t.resolve) : {}, r = qi(e, t.name ?? a.replace(/\.[^.]*$/, ""), {
    files: i
  });
  await ht(r);
  const s = Fn(r), l = Object.freeze({
    name: r.name,
    queryBinding: r.queryBinding,
    active: s.active,
    skipped: s.skipped,
    skips: s.skips.map(({ where: c, reason: u, count: d }) => ({ where: c, reason: u, count: d }))
  });
  return da.set(l, r), l;
}
const Ns = /* @__PURE__ */ new Set([
  "http://purl.oclc.org/dsdl/schematron",
  "http://www.ascc.net/xml/schematron"
]);
async function As(e, t, n) {
  const a = {}, i = [
    { path: e, text: t, depth: 0 }
  ], r = /* @__PURE__ */ new Set([e]);
  for (; i.length > 0; ) {
    const { path: s, text: l, depth: c } = i.shift();
    if (c > 20) continue;
    const u = he(l);
    if (!we(u))
      for (const d of Array.from(u.getElementsByTagName("*"))) {
        if (d.localName !== "include" || d.namespaceURI !== null && !Ns.has(d.namespaceURI)) continue;
        const p = (d.getAttribute("href") ?? "").split("#")[0];
        if (!p || p in a) continue;
        const h = Cs(s, p);
        if (h === null || r.has(h)) continue;
        r.add(h);
        let g;
        try {
          g = await n(h);
        } catch {
          g = null;
        }
        g !== null && (a[p] = g, i.push({ path: h, text: g, depth: c + 1 }));
      }
  }
  return a;
}
function Cs(e, t) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null;
  const n = t.startsWith("/") ? [] : e.split("/").slice(0, -1);
  for (const a of t.split(/[\\/]/)) {
    let i = a;
    try {
      i = decodeURIComponent(a);
    } catch {
    }
    i === "" || i === "." || (i === ".." && n.length > 0 && n[n.length - 1] !== ".." ? n.pop() : n.push(i));
  }
  return (t.startsWith("/") ? "/" : "") + n.join("/");
}
function Ds(e) {
  const t = da.get(e);
  if (!t) throw new TypeError("Not a rule set returned by loadSchematron");
  return t;
}
const Is = (e) => e ? (Array.isArray(e) ? e : [e]).map((t) => Ds(t)) : [];
async function js(e, t = {}) {
  const n = ks(t.schema), { errors: a, sources: i, checkingLevel: r, wellFormed: s } = await bs(
    e,
    n?.id ?? "none",
    n,
    Is(t.schematron),
    { references: t.references !== !1, embeddedRules: t.embeddedRules }
  );
  if (!n) {
    const l = i.indexOf("checker");
    l !== -1 && (a.splice(l, 1), i.splice(l, 1));
  }
  return ws(a, i, r, s);
}
const qs = "0.11.1", Ls = 4;
class ua {
  entries = /* @__PURE__ */ new Map();
  get(t, n, a = () => !0) {
    const i = this.entries.get(t), r = i ?? n();
    if (this.entries.delete(t), this.entries.set(t, r), !i) {
      const s = () => {
        this.entries.get(t) === r && this.entries.delete(t);
      };
      r.then((l) => a(l) || s(), s), this.entries.size > Ls && this.entries.delete(this.entries.keys().next().value);
    }
    return r;
  }
  clear() {
    this.entries.clear();
  }
}
const Ot = new ua(), pa = new ua();
function Rs() {
  Ot.clear(), pa.clear();
}
const Os = (e) => e === "tei_all" || e === "tei_lite";
function ma(e, t) {
  const {
    text: n,
    fileName: a = t,
    files: i = {}
  } = typeof e == "string" ? { text: e } : e;
  if (typeof n != "string") throw new TypeError("The schema or rule text must be a string");
  const r = Object.keys(i).sort();
  return {
    text: n,
    fileName: a,
    key: JSON.stringify([a, n, ...r.flatMap((s) => [s, i[s]])]),
    resolve: (s) => Object.hasOwn(i, s) ? i[s] : null
  };
}
function Ps(e) {
  if (typeof e == "string" && Os(e))
    return Ot.get(
      e,
      () => $s(e),
      (r) => r.checkingLevel !== "limited"
    );
  const { text: t, fileName: n, key: a, resolve: i } = ma(e, "schema.rng");
  return Ot.get(a, () => Es(t, { path: n, resolve: i }));
}
function zs(e) {
  const { text: t, fileName: n, key: a, resolve: i } = ma(e, "rules.sch");
  return pa.get(a, () => Ts(t, { path: n, resolve: i }));
}
async function Ms(e, t = {}) {
  if (typeof e != "string") throw new TypeError("The document must be a string");
  Pn().status === "failed" && await zn({ retry: !0 }) && Rs();
  const [n, a] = await Promise.all([
    t.schema ? Ps(t.schema) : null,
    t.schematron ? zs(t.schematron) : null
  ]);
  return js(e, {
    schema: n,
    ...a ? { schematron: a } : {},
    references: t.references,
    embeddedRules: t.embeddedRules
  });
}
export {
  Ls as CACHE_SIZE,
  re as SchemaLoadError,
  qs as VERSION,
  Rs as clearCache,
  Ms as validate
};
