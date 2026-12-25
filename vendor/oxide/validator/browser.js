function Da(e) {
  let t = 3735928559, n = 1103547991;
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    t = Math.imul(t ^ o, 2654435761), n = Math.imul(n ^ o, 1597334677);
  }
  t = Math.imul(t ^ t >>> 16, 2246822507), t ^= Math.imul(n ^ n >>> 13, 3266489909), n = Math.imul(n ^ n >>> 16, 2246822507), n ^= Math.imul(t ^ t >>> 13, 3266489909);
  const a = 4294967296 * (2097151 & n) + (t >>> 0);
  return `${e.length}:${a.toString(36)}`;
}
function Ia(e, t = []) {
  return Da([e, ...t.map((n) => n.text).sort()].join("\0"));
}
const Ra = [], La = [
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
], ja = {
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
}, Oa = ["anchor", "catRef", "lb", "milestone", "pb", "ptr"], qa = [], Pa = [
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
], Kt = {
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
}, za = {
  classCode: "scheme",
  graphic: "url",
  language: "ident",
  milestone: "unit"
}, Ma = {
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
}, _a = {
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
}, Ba = [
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
function r(e, t, n, a = []) {
  return {
    name: e,
    documentation: t,
    children: n,
    attributes: [...Ba, ...a]
  };
}
const Xa = ["fileDesc", "encodingDesc", "profileDesc", "revisionDesc", "xenoData"], Fa = [
  "titleStmt",
  "editionStmt",
  "extent",
  "publicationStmt",
  "seriesStmt",
  "notesStmt",
  "sourceDesc"
], Ga = [
  "title",
  "author",
  "editor",
  "funder",
  "principal",
  "sponsor",
  "respStmt"
], rt = [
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
], h = [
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
], An = [
  // Root
  r("TEI", "Root element of a TEI document", ["teiHeader", "text", "facsimile", "standOff"]),
  // Header
  r("teiHeader", "TEI header containing metadata", Xa),
  r("fileDesc", "File description", Fa),
  r("titleStmt", "Title statement", Ga),
  r("title", "Title of the work", h, [
    { name: "level", values: ["a", "m", "s", "j", "u"], documentation: "Bibliographic level" }
  ]),
  r("author", "Author of the work", h),
  r("editor", "Editor of the work", h, [
    { name: "role", documentation: "Role of the editor" }
  ]),
  r("respStmt", "Responsibility statement", ["resp", "name", "persName", "orgName"]),
  r("resp", "Nature of responsibility", h),
  r("publicationStmt", "Publication statement", [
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
  r("publisher", "Publisher name", h),
  r("pubPlace", "Publication place", h),
  r(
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
  r(
    "licence",
    "Licence information",
    ["p"],
    [{ name: "target", documentation: "URL of the licence" }]
  ),
  r("sourceDesc", "Source description", [
    "p",
    "bibl",
    "biblStruct",
    "biblFull",
    "listBibl",
    "msDesc",
    "listWit"
  ]),
  r("encodingDesc", "Encoding description", [
    "projectDesc",
    "editorialDecl",
    "tagsDecl",
    "classDecl",
    "appInfo",
    "p"
  ]),
  r("profileDesc", "Profile description", [
    "creation",
    "langUsage",
    "textClass",
    "correspDesc",
    "settingDesc",
    "particDesc",
    "abstract"
  ]),
  r("revisionDesc", "Revision description", ["change", "listChange"]),
  r("change", "A change record", h, [
    { name: "when", documentation: "Date of change" },
    { name: "who", documentation: "Person responsible" }
  ]),
  r("idno", "Identifier", h, [
    { name: "type", documentation: "Type of identifier (e.g. ISBN, DOI, URL)" }
  ]),
  // Text structure
  r("text", "Text body container", ["front", "body", "back", "group"]),
  r("front", "Front matter", ["titlePage", ...rt]),
  r("body", "Document body", rt),
  r("back", "Back matter", rt),
  r("group", "Group of texts", ["text", "group"]),
  r("div", "Text division", rt, [
    { name: "type", documentation: "Type (e.g. chapter, section, act, scene)" }
  ]),
  r("head", "Heading", h),
  r("p", "Paragraph", h),
  r("ab", "Anonymous block", h),
  r("trailer", "Closing formula at end of division", h),
  r("closer", "Closing group (e.g. at end of letter)", [
    "salute",
    "signed",
    "dateline",
    "p",
    ...h
  ]),
  r("opener", "Opening group (e.g. at start of letter)", [
    "salute",
    "signed",
    "dateline",
    "p",
    ...h
  ]),
  r("salute", "Salutation", h),
  r("signed", "Signature", h),
  r("dateline", "Dateline", h),
  // Poetry
  r(
    "lg",
    "Line group (stanza)",
    ["l", "lg", "head", "trailer", "pb", "lb"],
    [
      { name: "type", documentation: "Type (e.g. stanza, couplet, tercet)" },
      { name: "rhyme", documentation: "Rhyme scheme" },
      { name: "met", documentation: "Metre" }
    ]
  ),
  r("l", "Verse line", h, [
    { name: "met", documentation: "Metre" },
    { name: "rhyme", documentation: "Rhyme label" },
    { name: "part", values: ["I", "M", "F", "N", "Y"], documentation: "Part of metrical line" }
  ]),
  // Drama
  r(
    "sp",
    "Speech",
    ["speaker", "p", "lg", "l", "ab", "stage", "note"],
    [{ name: "who", documentation: "Speaker identifier" }]
  ),
  r("speaker", "Speaker name", h),
  r("stage", "Stage direction", h, [
    { name: "type", documentation: "Type (e.g. entrance, exit, setting, delivery, business)" }
  ]),
  r("castList", "Cast list", ["castItem", "castGroup", "head"]),
  r("castItem", "Cast list item", ["role", "roleDesc", "actor"]),
  r("role", "Role name", h),
  r("roleDesc", "Role description", h),
  // Highlighting & emphasis
  r("hi", "Highlighted text", h, [
    { name: "rend", documentation: "Rendition (e.g. italic, bold, sup, sub)" }
  ]),
  r("emph", "Emphasized text", h),
  // Names & entities
  r("name", "Name", h, [
    { name: "type", documentation: "Type (e.g. person, place, org)" },
    { name: "ref", documentation: "Reference to authority record" }
  ]),
  r(
    "persName",
    "Personal name",
    [...h, "forename", "surname", "genName", "roleName", "addName", "nameLink"],
    [{ name: "ref", documentation: "Reference to person record" }]
  ),
  r("forename", "Forename", h),
  r("surname", "Surname", h),
  r(
    "placeName",
    "Place name",
    [...h, "settlement", "region", "country", "bloc", "geogName"],
    [{ name: "ref", documentation: "Reference to place record" }]
  ),
  r("settlement", "Settlement name", h),
  r("region", "Region name", h),
  r("country", "Country name", h),
  r("orgName", "Organization name", h, [
    { name: "ref", documentation: "Reference to org record" }
  ]),
  r("rs", "Referring string", h, [
    { name: "type", documentation: "Type of referent" },
    { name: "ref", documentation: "Reference" },
    { name: "key", documentation: "Key for referent" }
  ]),
  // Dates & numbers
  r("date", "Date", h, [
    { name: "when", documentation: "Normalized date (ISO 8601)" },
    { name: "notBefore", documentation: "Earliest possible date" },
    { name: "notAfter", documentation: "Latest possible date" },
    { name: "from", documentation: "Start of date range" },
    { name: "to", documentation: "End of date range" },
    { name: "calendar", documentation: "Calendar system" }
  ]),
  r("num", "Number", h, [
    { name: "value", documentation: "Numeric value" },
    { name: "type", documentation: "Type (cardinal, ordinal, fraction, percentage)" }
  ]),
  r("measure", "Measurement", h, [
    { name: "quantity", documentation: "Numeric quantity" },
    { name: "unit", documentation: "Unit of measurement" },
    { name: "commodity", documentation: "Commodity being measured" }
  ]),
  // Quotation & citation
  r("q", "Quoted text", h, [
    { name: "who", documentation: "Speaker" },
    { name: "type", documentation: "Type (spoken, written, thought)" }
  ]),
  r("quote", "Block quotation", [...h, "p", "lg", "l"]),
  r("cit", "Citation (quote + reference)", ["quote", "bibl", "ref", "q"]),
  r("bibl", "Bibliographic reference", [
    ...h,
    "author",
    "editor",
    "title",
    "date",
    "publisher",
    "pubPlace",
    "idno"
  ]),
  // Terms & glosses
  r("foreign", "Foreign word", h, [
    { name: "xml:lang", documentation: "Language of the foreign text" }
  ]),
  r("term", "Technical term", h, [
    { name: "ref", documentation: "Reference to definition" }
  ]),
  r("gloss", "Gloss or explanation", h),
  r("soCalled", "So-called", h),
  r("mentioned", "Mentioned word", h),
  // Editorial
  r("abbr", "Abbreviation", h),
  r("expan", "Expansion of abbreviation", h),
  r("choice", "Editorial choice", ["abbr", "expan", "orig", "reg", "sic", "corr", "seg"]),
  r("orig", "Original form", h),
  r("reg", "Regularized form", h),
  r("sic", "Apparent error in source", h),
  r("corr", "Correction", h),
  r("add", "Addition", h, [
    { name: "place", documentation: "Place of addition (above, below, inline, margin)" }
  ]),
  r("del", "Deletion", h, [
    { name: "rend", documentation: "How rendered (strikethrough, overwritten, erased)" }
  ]),
  r("subst", "Substitution", ["add", "del"]),
  r("supplied", "Supplied text", h, [
    { name: "reason", documentation: "Reason for supplying (damage, omitted, illegible)" }
  ]),
  r("unclear", "Unclear text", h, [
    { name: "reason", documentation: "Reason text is unclear" },
    { name: "cert", values: ["high", "medium", "low"], documentation: "Certainty" }
  ]),
  r(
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
  r("ref", "Reference or link", h, [
    { name: "target", documentation: "Target URL or pointer" },
    { name: "type", documentation: "Type of reference" }
  ]),
  r(
    "ptr",
    "Pointer",
    [],
    [
      { name: "target", documentation: "Target URL or pointer" },
      { name: "type", documentation: "Type of pointer" }
    ]
  ),
  r(
    "note",
    "Note or annotation",
    [...h, "p"],
    [
      { name: "place", documentation: "Where the note appears (foot, end, margin, inline)" },
      { name: "type", documentation: "Type of note" },
      { name: "target", documentation: "What the note is about" },
      { name: "anchored", values: ["true", "false"], documentation: "Whether anchored" }
    ]
  ),
  r("anchor", "Anchor point", []),
  // Lists
  r(
    "list",
    "List",
    ["item", "head", "label", "pb", "lb"],
    [{ name: "type", documentation: "Type (ordered, bulleted, gloss, simple)" }]
  ),
  r("item", "List item", [...h, "p", "list"]),
  r("label", "Label", h),
  // Tables
  r(
    "table",
    "Table",
    ["row", "head"],
    [
      { name: "rows", documentation: "Number of rows" },
      { name: "cols", documentation: "Number of columns" }
    ]
  ),
  r(
    "row",
    "Table row",
    ["cell"],
    [{ name: "role", values: ["label", "data"], documentation: "Role of row" }]
  ),
  r("cell", "Table cell", h, [
    { name: "role", values: ["label", "data"], documentation: "Role of cell" },
    { name: "rows", documentation: "Row span" },
    { name: "cols", documentation: "Column span" }
  ]),
  // Figures & graphics
  r(
    "figure",
    "Figure",
    ["graphic", "head", "figDesc", "p"],
    [{ name: "type", documentation: "Type of figure" }]
  ),
  r(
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
  r("figDesc", "Figure description", h),
  // Milestones
  r(
    "pb",
    "Page break",
    [],
    [
      { name: "n", documentation: "Page number" },
      { name: "facs", documentation: "Facsimile reference" }
    ]
  ),
  r("lb", "Line break", [], [{ name: "n", documentation: "Line number" }]),
  r("cb", "Column break", [], [{ name: "n", documentation: "Column number" }]),
  r(
    "milestone",
    "Milestone",
    [],
    [
      { name: "unit", documentation: "Type of section" },
      { name: "n", documentation: "Number" }
    ]
  ),
  // Segments
  r("seg", "Arbitrary segment", h, [
    { name: "type", documentation: "Type of segment" },
    { name: "function", documentation: "Function" }
  ]),
  r("fw", "Forme work (header/footer)", h, [
    { name: "type", documentation: "Type (header, footer, pageNum, sig, catch)" },
    { name: "place", documentation: "Where it appears" }
  ]),
  // Critical apparatus
  r("app", "Apparatus entry", ["lem", "rdg", "rdgGrp", "note", "witDetail"]),
  r("lem", "Lemma (base text reading)", h, [
    { name: "wit", documentation: "Witness(es)" }
  ]),
  r("rdg", "Reading (variant)", h, [
    { name: "wit", documentation: "Witness(es)" },
    { name: "type", documentation: "Type of variant" }
  ]),
  r("witDetail", "Witness detail", h, [
    { name: "wit", documentation: "Witness" },
    { name: "target", documentation: "Target reading" }
  ]),
  // Manuscript description (simplified)
  r("msDesc", "Manuscript description", [
    "msIdentifier",
    "head",
    "p",
    "msContents",
    "physDesc",
    "history",
    "additional"
  ]),
  r("msIdentifier", "Manuscript identifier", [
    "settlement",
    "institution",
    "repository",
    "collection",
    "idno",
    "altIdentifier",
    "msName"
  ])
], Ua = [
  // Transcription
  r("facsimile", "Facsimile", ["surface", "surfaceGrp"]),
  r(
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
  r("zone", "Zone on a surface", ["graphic", "zone"]),
  r("sourceDoc", "Source document", ["surface", "surfaceGrp"]),
  // Corpus
  r("teiCorpus", "TEI corpus", ["teiHeader", "TEI"]),
  r("particDesc", "Participant description", ["person", "personGrp", "listPerson", "p"]),
  r("settingDesc", "Setting description", ["setting", "listPlace", "p"]),
  r(
    "person",
    "Person",
    ["persName", "birth", "death", "age", "sex", "occupation", "residence", "note"],
    [
      { name: "sex", documentation: "Sex" },
      { name: "age", documentation: "Age" },
      { name: "role", documentation: "Role" }
    ]
  ),
  r("listPerson", "List of persons", ["person", "personGrp", "listPerson", "head"]),
  // Linking
  r("standOff", "Stand-off markup", [
    "listAnnotation",
    "listEvent",
    "listPerson",
    "listPlace",
    "listOrg",
    "listBibl"
  ]),
  r("listAnnotation", "List of annotations", ["annotation"]),
  r(
    "annotation",
    "Annotation",
    ["p", "note"],
    [
      { name: "target", documentation: "Target of annotation" },
      { name: "type", documentation: "Type of annotation" }
    ]
  ),
  // Correspondence
  r("correspDesc", "Correspondence description", ["correspAction", "correspContext", "note"]),
  r(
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
  r("listPlace", "List of places", ["place", "listPlace", "head"]),
  r(
    "place",
    "Place",
    ["placeName", "location", "desc", "note"],
    [{ name: "type", documentation: "Type of place" }]
  ),
  r("listOrg", "List of organizations", ["org", "listOrg", "head"]),
  r(
    "org",
    "Organization",
    ["orgName", "desc", "note"],
    [{ name: "type", documentation: "Type of organization" }]
  ),
  r("listEvent", "List of events", ["event", "listEvent", "head"]),
  r(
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
  r("s", "Sentence", h, [{ name: "type", documentation: "Type of sentence" }]),
  r("w", "Word", h, [
    { name: "lemma", documentation: "Lemma form" },
    { name: "pos", documentation: "Part of speech" },
    { name: "type", documentation: "Type of word" }
  ]),
  r("c", "Character", [], [{ name: "type", documentation: "Type of character" }]),
  r(
    "pc",
    "Punctuation character",
    [],
    [
      { name: "force", values: ["strong", "weak", "inter"], documentation: "Boundary strength" },
      { name: "unit", documentation: "Unit delimited" },
      { name: "pre", values: ["true", "false"], documentation: "Precedes its unit" }
    ]
  ),
  r("cl", "Clause", h, [{ name: "type", documentation: "Type of clause" }]),
  r("phr", "Phrase", h, [
    { name: "type", documentation: "Type of phrase" },
    { name: "function", documentation: "Grammatical function" }
  ]),
  r("span", "Span of text with annotation", h, [
    { name: "from", documentation: "Start point" },
    { name: "to", documentation: "End point" },
    { name: "type", documentation: "Type of annotation" }
  ]),
  r(
    "interp",
    "Interpretive annotation",
    ["p", "desc"],
    [
      { name: "type", documentation: "Type of interpretation" },
      { name: "inst", documentation: "Instance pointer" }
    ]
  ),
  r(
    "interpGrp",
    "Group of interpretations",
    ["interp", "interpGrp"],
    [{ name: "type", documentation: "Type of interpretation group" }]
  ),
  // Transcription (additional)
  r(
    "handShift",
    "Hand shift",
    [],
    [
      { name: "new", documentation: "New hand" },
      { name: "medium", documentation: "Writing medium" }
    ]
  ),
  r("damage", "Damaged text", h, [
    { name: "type", documentation: "Type of damage" },
    { name: "degree", documentation: "Degree of damage" },
    { name: "agent", documentation: "Cause of damage" }
  ]),
  r("surplus", "Surplus text", h, [
    { name: "reason", documentation: "Reason text is surplus" }
  ]),
  // Dictionaries
  r("entry", "Dictionary entry", ["form", "gramGrp", "sense", "etym", "note", "re"]),
  r(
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
  r("orth", "Orthographic form", h),
  r("sense", "Sense of a word", ["def", "cit", "note", "sense", "usg", "xr"]),
  r("def", "Definition", h),
  // Title page (for prose template)
  r("titlePage", "Title page", [
    "docTitle",
    "byline",
    "docAuthor",
    "docEdition",
    "docImprint",
    "docDate",
    "epigraph",
    "figure"
  ]),
  r("docTitle", "Document title on title page", ["titlePart"]),
  r("titlePart", "Part of a title", h, [
    {
      name: "type",
      values: ["main", "sub", "alt", "short", "desc"],
      documentation: "Type of title part"
    }
  ]),
  r("docAuthor", "Author on title page", h),
  r("docDate", "Date on title page", h, [
    { name: "when", documentation: "Normalized date" }
  ])
], Wa = [
  // Core manuscript content
  r("msContents", "Intellectual content of manuscript", [
    "summary",
    "msItem",
    "msItemStruct",
    "textLang",
    "p"
  ]),
  r(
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
  r("msItemStruct", "Structured description of a manuscript item", [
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
  r("summary", "Overview of the intellectual content", h),
  r("incipit", "Opening words of a text", h, [
    {
      name: "defective",
      values: ["true", "false", "unknown"],
      documentation: "Whether the incipit is defective"
    }
  ]),
  r("explicit", "Closing words of a text", h, [
    {
      name: "defective",
      values: ["true", "false", "unknown"],
      documentation: "Whether the explicit is defective"
    }
  ]),
  r("rubric", "Title or heading as given in the manuscript", h),
  r("finalRubric", "Final title or colophon", h),
  r("colophon", "Colophon of a manuscript", h),
  r("filiation", "Information about the manuscript's place in a stemma", h),
  r("locus", "Reference to a location in a manuscript", h, [
    { name: "from", documentation: "Starting folio/page" },
    { name: "to", documentation: "Ending folio/page" },
    { name: "scheme", documentation: "Foliation scheme" }
  ]),
  r("locusGrp", "Group of loci", ["locus"]),
  r("textLang", "Languages and writing systems of the intellectual content", h, [
    { name: "mainLang", documentation: "Principal language" },
    { name: "otherLangs", documentation: "Other languages" }
  ]),
  // Physical description
  r("physDesc", "Physical description of the manuscript", [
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
  r(
    "objectDesc",
    "Description of the physical components",
    ["p", "supportDesc", "layoutDesc"],
    [{ name: "form", documentation: "Form of the object (codex, scroll, etc.)" }]
  ),
  r(
    "supportDesc",
    "Description of the materials",
    ["p", "support", "extent", "foliation", "collation", "condition"],
    [{ name: "material", documentation: "Material (parchment, paper, etc.)" }]
  ),
  r("support", "Description of the physical support", ["p", "material", "watermark"]),
  r("material", "Material of the support", h),
  r("watermark", "Watermark description", h),
  r("extent", "Size or extent of the manuscript", ["measure", "dimensions", "p"]),
  r(
    "dimensions",
    "Dimensions of the object",
    ["height", "width", "depth", "dim"],
    [
      { name: "type", documentation: "What is measured (leaf, written, binding)" },
      { name: "unit", documentation: "Unit of measurement" }
    ]
  ),
  r("height", "Height", h, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  r("width", "Width", h, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  r("depth", "Depth", h, [
    { name: "quantity", documentation: "Numeric value" },
    { name: "unit", documentation: "Unit" }
  ]),
  r("dim", "Single dimension", h, [
    { name: "type", documentation: "Type of dimension" }
  ]),
  r("foliation", "Description of the foliation scheme", h),
  r("collation", "Description of the quire structure", [
    "p",
    "formula",
    "catchwords",
    "signatures"
  ]),
  r("formula", "Collation formula", h),
  r("catchwords", "Description of catchwords", h),
  r("signatures", "Description of quire signatures", h),
  r("condition", "Physical condition of the manuscript", ["p"]),
  r("layoutDesc", "Description of the layout", ["layout", "p", "summary"]),
  r(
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
  r(
    "handDesc",
    "Description of hands used in the manuscript",
    ["handNote", "p", "summary"],
    [{ name: "hands", documentation: "Number of hands" }]
  ),
  r(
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
  r("scriptDesc", "Description of scripts used", ["scriptNote", "p", "summary"]),
  r(
    "scriptNote",
    "Description of a particular script",
    ["p"],
    [{ name: "script", documentation: "Type of script" }]
  ),
  r("typeDesc", "Description of types used", ["typeNote", "p", "summary"]),
  r("typeNote", "Description of a particular type", ["p"]),
  // Decoration
  r("decoDesc", "Description of decorative components", ["decoNote", "p", "summary"]),
  r(
    "decoNote",
    "Description of a decorative component",
    ["p", "list"],
    [{ name: "type", documentation: "Type of decoration" }]
  ),
  // Additions and binding
  r("additions", "Later additions to the manuscript", ["p", "list"]),
  r("bindingDesc", "Description of the binding", ["binding", "p", "condition", "decoNote"]),
  r(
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
  r("sealDesc", "Description of seals", ["seal", "p", "decoNote"]),
  r(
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
  r("accMat", "Accompanying material", ["p", "list"]),
  r("musicNotation", "Description of musical notation", ["p", "term"]),
  // History
  r("history", "History of the manuscript", [
    "p",
    "summary",
    "origin",
    "provenance",
    "acquisition"
  ]),
  r("origin", "Origin of the manuscript", ["p", "origPlace", "origDate"]),
  r("origPlace", "Place of origin", h, [
    { name: "ref", documentation: "Reference to a place authority" }
  ]),
  r("origDate", "Date of origin", h, [
    { name: "when", documentation: "Normalized date" },
    { name: "notBefore", documentation: "Earliest possible date" },
    { name: "notAfter", documentation: "Latest possible date" }
  ]),
  r(
    "provenance",
    "Provenance record",
    ["p"],
    [
      { name: "when", documentation: "Date of this provenance event" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  r(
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
  r("additional", "Additional information", ["p", "adminInfo", "surrogates", "listBibl"]),
  r("adminInfo", "Administrative information", [
    "p",
    "recordHist",
    "availability",
    "custodialHist",
    "note"
  ]),
  r("recordHist", "Record history", ["p", "source", "change"]),
  r("custodialHist", "Custodial history", ["custEvent", "p"]),
  r(
    "custEvent",
    "Custodial event",
    ["p"],
    [
      { name: "type", documentation: "Type of event" },
      { name: "when", documentation: "Date of event" }
    ]
  ),
  r("surrogates", "Information about surrogates", ["p", "bibl", "listBibl"]),
  // Identifier extensions
  r("institution", "Institution holding the manuscript", h),
  r("repository", "Repository holding the manuscript", h),
  r("collection", "Collection containing the manuscript", h),
  r(
    "altIdentifier",
    "Alternative identifier",
    ["settlement", "institution", "repository", "collection", "idno", "note"],
    [{ name: "type", documentation: "Type of identifier" }]
  ),
  r("msName", "Alternative name for the manuscript", h),
  // Bibliographic extensions
  r("listBibl", "List of bibliographic references", ["bibl", "biblStruct", "listBibl", "head"]),
  r("biblStruct", "Structured bibliographic reference", [
    "analytic",
    "monogr",
    "series",
    "note",
    "idno",
    "relatedItem"
  ]),
  r("analytic", "Analytic level (article, chapter)", [
    "author",
    "editor",
    "respStmt",
    "title",
    "date",
    "idno"
  ]),
  r("monogr", "Monographic level (book, journal)", [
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
  r("series", "Series statement", ["title", "biblScope", "idno", "respStmt", "editor"]),
  r("imprint", "Publication information", ["publisher", "pubPlace", "date", "biblScope"]),
  r("biblScope", "Scope of bibliographic reference", h, [
    { name: "unit", documentation: "Unit (page, volume, issue)" },
    { name: "from", documentation: "Starting value" },
    { name: "to", documentation: "Ending value" }
  ]),
  r("edition", "Edition statement", h),
  r("biblFull", "Full bibliographic description", [
    "titleStmt",
    "editionStmt",
    "extent",
    "publicationStmt",
    "seriesStmt",
    "notesStmt",
    "sourceDesc"
  ]),
  r(
    "relatedItem",
    "Related item",
    ["bibl", "biblStruct", "biblFull", "p"],
    [
      { name: "type", documentation: "Type of relationship" },
      { name: "target", documentation: "Target of relationship" }
    ]
  )
], Va = [
  // Abstract and creation
  r("abstract", "Summary of the content", ["p", ...h]),
  r("creation", "Information about creation", [
    "date",
    "placeName",
    "persName",
    "p",
    ...h
  ]),
  // Language usage
  r("langUsage", "Languages used in the text", ["language", "p"]),
  r("language", "Language used", h, [
    { name: "ident", documentation: "Language code" },
    { name: "usage", documentation: "Approximate percentage" }
  ]),
  // Text classification
  r("textClass", "Text classification", ["keywords", "classCode", "catRef"]),
  r(
    "keywords",
    "Keywords",
    ["term", "list"],
    [{ name: "scheme", documentation: "Scheme of keywords" }]
  ),
  r("classCode", "Classification code", h, [
    { name: "scheme", documentation: "Classification scheme" }
  ]),
  r(
    "catRef",
    "Category reference",
    [],
    [
      { name: "target", documentation: "Target category" },
      { name: "scheme", documentation: "Classification scheme" }
    ]
  ),
  r("taxonomy", "Taxonomy definition", ["category", "taxonomy", "desc", "bibl"]),
  r(
    "category",
    "Category in a taxonomy",
    ["catDesc", "category"],
    [{ name: "xml:id", documentation: "Category identifier" }]
  ),
  r("catDesc", "Category description", h),
  r("classDecl", "Classification declarations", ["taxonomy"]),
  // Tags declaration
  r("tagsDecl", "Tags declaration", ["rendition", "namespace", "tagUsage"]),
  r(
    "tagUsage",
    "Usage information for an element",
    [],
    [
      { name: "gi", documentation: "Generic identifier (element name)" },
      { name: "occurs", documentation: "Number of occurrences" }
    ]
  ),
  r("rendition", "Rendition information", h, [
    { name: "xml:id", documentation: "Rendition identifier" },
    { name: "scheme", documentation: "Rendition scheme (css, xslfo)" },
    { name: "scope", documentation: "Scope (selector)" }
  ]),
  r(
    "namespace",
    "Namespace declaration",
    ["tagUsage"],
    [{ name: "name", documentation: "Namespace URI" }]
  ),
  // References declaration
  r("refsDecl", "References declaration", ["cRefPattern", "refState", "p"]),
  r(
    "cRefPattern",
    "Canonical reference pattern",
    ["p"],
    [
      { name: "matchPattern", documentation: "Regex to match" },
      { name: "replacementPattern", documentation: "Replacement XPath" }
    ]
  ),
  r(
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
  r("projectDesc", "Project description", ["p"]),
  r("samplingDecl", "Sampling declaration", ["p"]),
  // Editorial declaration
  r("editorialDecl", "Editorial declaration", [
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
  r(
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
  r(
    "normalization",
    "Normalization principles",
    ["p"],
    [
      { name: "method", values: ["silent", "markup"], documentation: "Normalization method" },
      { name: "source", documentation: "Authority for normalization" }
    ]
  ),
  r(
    "quotation",
    "Quotation handling",
    ["p"],
    [{ name: "marks", values: ["none", "some", "all"], documentation: "Quotation marks handling" }]
  ),
  r(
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
  r("segmentation", "Segmentation principles", ["p"]),
  r("stdVals", "Standard values", ["p"]),
  r("interpretation", "Interpretation principles", ["p"]),
  r(
    "punctuation",
    "Punctuation handling",
    ["p"],
    [
      { name: "marks", values: ["none", "some", "all"], documentation: "Punctuation handling" },
      { name: "placement", values: ["internal", "external"], documentation: "Placement" }
    ]
  ),
  // Application info
  r("appInfo", "Application information", ["application"]),
  r(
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
  r("xenoData", "Non-TEI metadata", h),
  // Statement groups
  r("editionStmt", "Edition statement", ["edition", "p", "respStmt"]),
  r("seriesStmt", "Series statement", ["title", "idno", "respStmt", "biblScope", "p"]),
  r("notesStmt", "Notes statement", ["note", "relatedItem"]),
  // Misc header elements
  r("funder", "Funding body", h, [
    { name: "ref", documentation: "Reference to funder record" }
  ]),
  r("principal", "Principal researcher", h, [
    { name: "ref", documentation: "Reference to person record" }
  ]),
  r("sponsor", "Sponsoring organization", h, [
    { name: "ref", documentation: "Reference to org record" }
  ]),
  r("authority", "Release authority", h),
  r("distributor", "Distributor", h),
  r("address", "Postal or electronic address", [
    "addrLine",
    "street",
    "postCode",
    "postBox",
    "settlement",
    "region",
    "country",
    "name"
  ]),
  r("addrLine", "Address line", h),
  r("street", "Street address", h),
  r("postCode", "Postal code", h),
  r("postBox", "Post office box", h)
], Ha = [
  // Person components
  r(
    "birth",
    "Birth information",
    ["date", "placeName", "p", ...h],
    [
      { name: "when", documentation: "Date of birth" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  r(
    "death",
    "Death information",
    ["date", "placeName", "p", ...h],
    [
      { name: "when", documentation: "Date of death" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  r(
    "floruit",
    "Floruit period",
    ["date", "p", ...h],
    [
      { name: "when", documentation: "Floruit date" },
      { name: "notBefore", documentation: "Earliest possible date" },
      { name: "notAfter", documentation: "Latest possible date" }
    ]
  ),
  r(
    "residence",
    "Place of residence",
    ["placeName", "p", ...h],
    [
      { name: "from", documentation: "Start of residence" },
      { name: "to", documentation: "End of residence" }
    ]
  ),
  r(
    "affiliation",
    "Organizational affiliation",
    ["orgName", "p", ...h],
    [
      { name: "from", documentation: "Start of affiliation" },
      { name: "to", documentation: "End of affiliation" }
    ]
  ),
  r(
    "education",
    "Education information",
    ["p", ...h],
    [
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  r("faith", "Religious faith", ["p", ...h]),
  r("langKnowledge", "Language knowledge", ["langKnown", "p"]),
  r("langKnown", "Known language", h, [
    { name: "tag", documentation: "Language tag" },
    { name: "level", documentation: "Proficiency level" }
  ]),
  r(
    "nationality",
    "Nationality",
    ["p", ...h],
    [
      { name: "key", documentation: "Nationality code" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  r(
    "occupation",
    "Occupation",
    ["p", ...h],
    [
      { name: "scheme", documentation: "Occupation scheme" },
      { name: "code", documentation: "Occupation code" },
      { name: "from", documentation: "Start date" },
      { name: "to", documentation: "End date" }
    ]
  ),
  r("sex", "Sex", h, [{ name: "value", documentation: "Sex value" }]),
  r("age", "Age", h, [{ name: "value", documentation: "Numeric age" }]),
  r(
    "socecStatus",
    "Socio-economic status",
    ["p", ...h],
    [
      { name: "scheme", documentation: "Status scheme" },
      { name: "code", documentation: "Status code" }
    ]
  ),
  r(
    "trait",
    "Trait or characteristic",
    ["p", "label", "desc"],
    [{ name: "type", documentation: "Type of trait" }]
  ),
  r(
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
  r("genName", "Generational component (Jr., III)", h),
  r("roleName", "Role or position", h, [
    { name: "type", documentation: "Type of role" }
  ]),
  r("addName", "Additional name", h, [
    { name: "type", documentation: "Type of additional name" }
  ]),
  r("nameLink", "Connecting element in a name", h),
  // Groups
  r(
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
  r("location", "Location of a place", [
    "geo",
    "address",
    "placeName",
    "country",
    "region",
    "settlement",
    "p"
  ]),
  r("geo", "Geographic coordinates", h, [
    { name: "decls", documentation: "Coordinate reference system" }
  ]),
  r("bloc", "Bloc or supranational grouping", h),
  r("geogName", "Geographic name", h, [
    { name: "type", documentation: "Type of geographic feature" }
  ]),
  r("geogFeat", "Geographic feature", h),
  r("climate", "Climate description", ["p", "ab"]),
  r("terrain", "Terrain description", ["p", "ab"]),
  r(
    "population",
    "Population information",
    ["p", "ab"],
    [
      { name: "when", documentation: "Date of population count" },
      { name: "quantity", documentation: "Population number" }
    ]
  ),
  // Relations
  r(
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
  r(
    "relationGrp",
    "Group of relations",
    ["relation", "relationGrp", "desc"],
    [{ name: "type", documentation: "Type of relation group" }]
  ),
  r("listRelation", "List of relations", [
    "relation",
    "relationGrp",
    "listRelation",
    "head",
    "desc"
  ]),
  // Event description
  r("desc", "Description", h),
  // Setting
  r("setting", "Setting description", [
    "p",
    "name",
    "placeName",
    "date",
    "time",
    "locale",
    "activity"
  ]),
  r("time", "Time reference", h, [{ name: "when", documentation: "Normalized time" }]),
  r("locale", "Locale description", h),
  r("activity", "Activity description", h)
], Ya = [
  // Witness list
  r("listWit", "List of witnesses", ["witness", "listWit", "head"]),
  r(
    "witness",
    "Witness description",
    ["bibl", "biblStruct", "msDesc", "p", ...h],
    [{ name: "xml:id", documentation: 'Witness identifier (e.g., "A", "B")' }]
  ),
  // Apparatus extensions
  r(
    "rdgGrp",
    "Group of readings",
    ["rdg", "rdgGrp", "note"],
    [{ name: "type", documentation: "Type of reading group" }]
  ),
  r("lacunaStart", "Start of lacuna", [], [{ name: "wit", documentation: "Witness(es)" }]),
  r("lacunaEnd", "End of lacuna", [], [{ name: "wit", documentation: "Witness(es)" }]),
  r("witStart", "Start of witness reading", [], [{ name: "wit", documentation: "Witness" }]),
  r("witEnd", "End of witness reading", [], [{ name: "wit", documentation: "Witness" }]),
  r(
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
], Ka = [
  r(
    "link",
    "Association between elements",
    [],
    [
      { name: "targets", documentation: "Target elements" },
      { name: "type", documentation: "Type of link" }
    ]
  ),
  r(
    "linkGrp",
    "Group of links",
    ["link", "linkGrp"],
    [{ name: "type", documentation: "Type of link group" }]
  ),
  r(
    "join",
    "Join elements",
    [],
    [
      { name: "targets", documentation: "Target elements to join" },
      { name: "result", documentation: "Result element type" }
    ]
  ),
  r(
    "joinGrp",
    "Group of joins",
    ["join", "joinGrp"],
    [{ name: "result", documentation: "Result element type" }]
  ),
  r(
    "alt",
    "Alternation",
    [],
    [
      { name: "targets", documentation: "Alternative targets" },
      { name: "mode", values: ["excl", "incl"], documentation: "Exclusion or inclusion" },
      { name: "weights", documentation: "Weights for alternatives" }
    ]
  ),
  r(
    "altGrp",
    "Group of alternations",
    ["alt", "altGrp"],
    [{ name: "mode", values: ["excl", "incl"], documentation: "Exclusion or inclusion" }]
  ),
  r(
    "timeline",
    "Timeline",
    ["when"],
    [
      { name: "origin", documentation: "Origin point" },
      { name: "unit", documentation: "Time unit" }
    ]
  ),
  r(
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
], Za = [
  r(
    "spanGrp",
    "Group of spans",
    ["span", "spanGrp"],
    [{ name: "type", documentation: "Type of span group" }]
  )
], Qa = [
  r("surfaceGrp", "Group of surfaces", ["surface", "surfaceGrp"]),
  r("line", "Line on a surface", h, [
    { name: "ulx", documentation: "Upper left x" },
    { name: "uly", documentation: "Upper left y" },
    { name: "lrx", documentation: "Lower right x" },
    { name: "lry", documentation: "Lower right y" }
  ]),
  r("path", "SVG path for zone shape", [], [{ name: "points", documentation: "SVG path data" }]),
  r(
    "mod",
    "Modification (add, del, subst)",
    ["add", "del", "unclear", ...h],
    [{ name: "type", documentation: "Type of modification" }]
  ),
  r("redo", "Reinstatement of deleted text", h, [
    { name: "target", documentation: "What is reinstated" }
  ]),
  r("undo", "Cancellation of an addition", h, [
    { name: "target", documentation: "What is undone" }
  ]),
  r("retrace", "Retracing of text", h),
  r("restore", "Restoration of text", h, [
    { name: "type", documentation: "Type of restoration" }
  ]),
  r(
    "space",
    "Significant space",
    [],
    [
      { name: "quantity", documentation: "Amount of space" },
      { name: "unit", documentation: "Unit of space" },
      { name: "dim", values: ["horizontal", "vertical"], documentation: "Direction" }
    ]
  ),
  r("metamark", "Mark in the source not part of content", h, [
    { name: "function", documentation: "Function of metamark" },
    { name: "place", documentation: "Location of metamark" },
    { name: "target", documentation: "What it refers to" }
  ]),
  r(
    "transpose",
    "Transposition of elements",
    ["ptr"],
    [{ name: "type", documentation: "Type of transposition" }]
  ),
  r("transposition", "Group of transpositions", ["transpose"]),
  r("listTranspose", "List of transpositions", ["transpose", "listTranspose"]),
  r("listChange", "List of changes", ["change", "listChange"])
], Ja = [
  r("charDecl", "Character declarations", ["char", "glyph", "desc"]),
  r(
    "char",
    "Character definition",
    ["charName", "charProp", "mapping", "figure", "note", "desc"],
    [{ name: "xml:id", documentation: "Character identifier" }]
  ),
  r("charName", "Character name", h),
  r("charProp", "Character property", ["unicodeName", "localName", "value"]),
  r("unicodeName", "Unicode property name", h),
  r("localName", "Local property name", h),
  r("value", "Property value", h),
  r("g", "Special character reference", h, [
    { name: "ref", documentation: "Reference to character definition" }
  ]),
  r(
    "glyph",
    "Glyph definition",
    ["glyphName", "charProp", "mapping", "figure", "note", "desc"],
    [{ name: "xml:id", documentation: "Glyph identifier" }]
  ),
  r("glyphName", "Glyph name", h),
  r("mapping", "Character mapping", h, [
    { name: "type", documentation: "Type of mapping" }
  ])
], ei = [
  r("caesura", "Metrical pause", []),
  r("rhyme", "Rhyming element", h, [
    { name: "label", documentation: "Rhyme scheme label" },
    { name: "type", documentation: "Type of rhyme" }
  ]),
  r("metSym", "Metrical symbol", h, [
    { name: "value", documentation: "Symbol value" },
    { name: "terminal", values: ["true", "false"], documentation: "Terminal symbol" }
  ]),
  r(
    "metDecl",
    "Metrical declaration",
    ["metSym", "p"],
    [
      { name: "type", documentation: "Type of meter" },
      { name: "pattern", documentation: "Metrical pattern" }
    ]
  )
], ti = [
  r(
    "u",
    "Utterance",
    [...h, "pause", "vocal", "kinesic", "incident"],
    [
      { name: "who", documentation: "Speaker" },
      {
        name: "trans",
        values: ["smooth", "latching", "overlap", "pause"],
        documentation: "Transition type"
      }
    ]
  ),
  r(
    "pause",
    "Pause in speech",
    [],
    [
      { name: "dur", documentation: "Duration" },
      { name: "type", documentation: "Type of pause" }
    ]
  ),
  r("vocal", "Vocalization", h, [
    { name: "type", documentation: "Type (e.g., cough, laugh)" },
    { name: "who", documentation: "Who made the sound" }
  ]),
  r("kinesic", "Kinesic movement", h, [
    { name: "type", documentation: "Type of movement" },
    { name: "who", documentation: "Who made the movement" }
  ]),
  r("incident", "External event", h, [
    { name: "type", documentation: "Type of incident" }
  ]),
  r("writing", "Written material in spoken text", h, [
    { name: "type", documentation: "Type of writing" },
    { name: "who", documentation: "Who wrote it" }
  ]),
  r(
    "shift",
    "Shift in vocal quality",
    [],
    [
      { name: "feature", documentation: "Changed feature" },
      { name: "new", documentation: "New value" }
    ]
  ),
  r("broadcast", "Broadcast metadata", ["p", "bibl", "recording"]),
  r(
    "recording",
    "Recording metadata",
    ["p", "date", "respStmt", "equipment"],
    [
      { name: "type", values: ["audio", "video"], documentation: "Recording type" },
      { name: "dur", documentation: "Duration" }
    ]
  ),
  r("equipment", "Recording equipment", ["p"]),
  r("scriptStmt", "Script statement", ["p", "bibl"])
], ni = [
  r("formula", "Mathematical formula", h, [
    { name: "notation", documentation: "Notation system (e.g., TeX, MathML)" }
  ]),
  r(
    "notatedMusic",
    "Notated music",
    ["graphic", "binaryObject", "ptr"],
    [{ name: "type", documentation: "Notation type" }]
  ),
  r(
    "binaryObject",
    "Binary data",
    [],
    [
      { name: "mimeType", documentation: "MIME type" },
      { name: "encoding", documentation: "Encoding (e.g., base64)" }
    ]
  ),
  r(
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
let lt = null;
function ai() {
  return lt || (lt = import("./browser-chunks/teiP5Generated-BeMH88Gv.js").catch((e) => {
    throw lt = null, e;
  })), lt;
}
let ct = null;
async function ii() {
  if (ct) return ct;
  const e = await ai();
  return ct = e.TEI_P5_ELEMENTS.map((t) => ({
    name: t.name,
    documentation: t.documentation,
    children: t.children,
    attributes: e.getElementAttributes(t.name)
  })), ct;
}
const Cn = { type: "empty", minOccurs: 0, maxOccurs: 0 }, et = (e) => e ? e.split(" ").filter(Boolean) : [];
let vt = null;
function oi() {
  if (vt) return vt;
  const e = new Map(An.map((o) => [o.name, o])), t = Object.keys(Kt), n = new Set(qa), a = new Set(Oa), i = t.map((o) => {
    const s = e.get(o), c = new Set(et(La[ja[o]])), l = new Map((s?.attributes ?? []).map((g) => [g.name, g])), d = new Set(et(Pa[Kt[o]])), u = new Set(et(za[o])), p = Array.from(d).map((g) => {
      const f = { ...l.get(g) ?? { name: g } };
      u.has(g) && (f.required = !0);
      const b = Ma[`${o} ${g}`];
      if (b !== void 0) {
        const x = b.startsWith("~");
        f.values = et(x ? b.slice(1) : b), x && (f.valuesTokenized = !0);
      } else f.values && (f.valuesOpen = !0);
      return f;
    }), m = n.has(o);
    return {
      name: o,
      documentation: s?.documentation || _a[o] || void 0,
      children: Array.from(c).sort(),
      attributes: p,
      ...m ? { openContent: !0 } : { childrenComplete: !0 },
      ...a.has(o) && c.size === 0 ? { contentModel: Cn } : {}
    };
  });
  return vt = i, i;
}
async function si() {
  const e = await ii(), t = await import("./browser-chunks/teiAllOfficial-cX8rmLlx.js"), n = /* @__PURE__ */ new Map();
  for (const s of e)
    n.set(s.name, s);
  const a = [
    An,
    Ua,
    Wa,
    Va,
    Ha,
    Ya,
    Ka,
    Za,
    Qa,
    Ja,
    ei,
    ti,
    ni,
    Ra
  ];
  for (const s of a)
    for (const c of s) {
      const l = n.get(c.name);
      if (l) {
        const d = ri(c.children, l.children), u = li(l.attributes ?? [], c.attributes ?? []);
        n.set(c.name, {
          ...l,
          documentation: c.documentation || l.documentation,
          children: d,
          attributes: u
        });
      }
    }
  const i = new Set(t.TEI_ALL_OPEN), o = new Set(t.TEI_ALL_EMPTY);
  return Array.from(n.values()).map((s) => {
    if (i.has(s.name)) return { ...s, openContent: !0 };
    const c = t.TEI_ALL_CHILDREN[s.name];
    if (c === void 0) return s;
    const l = et(t.TEI_ALL_CHILD_LISTS[c]);
    return {
      ...s,
      children: l,
      childrenComplete: !0,
      ...o.has(s.name) ? { contentModel: Cn } : {}
    };
  });
}
function ri(e, t) {
  if (!(!e && !t))
    return e ? t ? [.../* @__PURE__ */ new Set([...e, ...t])] : e : t;
}
function li(e, t) {
  const n = new Set(e.map((i) => i.name)), a = [...e];
  for (const i of t)
    n.has(i.name) || a.push(i);
  return a;
}
const Se = {
  ANY_TYPE: 0,
  NUMBER_TYPE: 1,
  STRING_TYPE: 2,
  BOOLEAN_TYPE: 3,
  ORDERED_NODE_SNAPSHOT_TYPE: 7
}, Ce = {
  ELEMENT_NODE: 1,
  ATTRIBUTE_NODE: 2,
  TEXT_NODE: 3,
  CDATA_SECTION_NODE: 4
}, ci = 4;
function di() {
  let e;
  return {
    name: "browser",
    parseXml: (t) => new DOMParser().parseFromString(t, "application/xml"),
    serializeXml: (t) => new XMLSerializer().serializeToString(t),
    evaluateXPath1: (t, n, a, i, o) => t.evaluate(n, a, i, o, null),
    compilesXPath1(t, n) {
      if (typeof document > "u" || typeof document.createExpression != "function")
        return null;
      const a = (i, o) => {
        try {
          return document.createExpression(i, o), !0;
        } catch {
          return !1;
        }
      };
      if (e === void 0) {
        const i = (o) => o === "tei" ? "http://www.tei-c.org/ns/1.0" : null;
        e = a("tei:a[@b]", i) && !a("a b", i);
      }
      return e ? a(t, n) : null;
    },
    createXPath2DomFacade: () => null
  };
}
let kt = null;
function ot() {
  return kt || (kt = di()), kt;
}
function xe(e) {
  return ot().parseXml(e);
}
function ke(e) {
  return e.getElementsByTagNameNS("*", "parsererror")[0] ?? null;
}
const fe = "http://relaxng.org/ns/structure/1.0", Dn = "http://www.tei-c.org/ns/1.0", ui = 500, pi = 2e5;
let jt = 0;
function Xt(e) {
  return e.size >= ui || jt <= 0 ? !1 : (jt--, !0);
}
const mi = { type: "empty", minOccurs: 0, maxOccurs: 0 };
function wt(e) {
  const t = e.getAttribute("name");
  if (t) return [t.trim()];
  let n = null;
  for (let o = 0; o < e.children.length; o++)
    if (e.children[o].namespaceURI === fe) {
      n = e.children[o];
      break;
    }
  if (!n) return null;
  const a = [], i = (o) => {
    switch (o.localName) {
      case "name": {
        const s = o.textContent?.trim();
        return s && a.push(s.includes(":") ? s.slice(s.indexOf(":") + 1) : s), !0;
      }
      case "choice": {
        for (let s = 0; s < o.children.length; s++) {
          const c = o.children[s];
          if (c.namespaceURI === fe && !i(c)) return !1;
        }
        return !0;
      }
      default:
        return !1;
    }
  };
  return i(n) && a.length > 0 ? a : null;
}
function In(e) {
  return e.localName === "name" || e.localName === "anyName" || e.localName === "nsName";
}
function fi(e) {
  const t = xe(e), n = ke(t);
  if (n)
    throw new Error(`RNG parse error: ${n.textContent}`);
  const a = /* @__PURE__ */ new Map(), i = t.getElementsByTagNameNS(fe, "define");
  for (let l = 0; l < i.length; l++) {
    const d = i[l], u = d.getAttribute("name");
    u && a.set(u, { name: u, node: d });
  }
  const o = t.getElementsByTagNameNS(fe, "element"), s = [], c = /* @__PURE__ */ new Set();
  for (let l = 0; l < o.length; l++) {
    const d = o[l], u = wt(d);
    if (!u) continue;
    const p = d.getAttribute("ns") || Dn;
    for (const m of u)
      c.has(m) || (c.add(m), s.push(hi(m, p, d, a, /* @__PURE__ */ new Set())));
  }
  return s.sort((l, d) => l.name.localeCompare(d.name));
}
function hi(e, t, n, a, i) {
  jt = pi;
  const o = xi(n, a, i), s = wi(n, a), c = On(n);
  let l = ve(n, a, /* @__PURE__ */ new Set());
  return s.open ? l?.type === "empty" && (l = void 0) : s.children.length === 0 && !s.hasText ? l = mi : l?.type === "empty" && (l = s.hasText ? { type: "text", minOccurs: 0, maxOccurs: 1 / 0 } : void 0), {
    name: e,
    ns: t !== Dn ? t : void 0,
    documentation: c,
    children: s.children,
    attributes: o,
    contentModel: l,
    childrenComplete: s.open ? void 0 : !0,
    openContent: s.open ? !0 : void 0
  };
}
function Rn(e) {
  const t = [], n = e.localName === "element";
  for (let a = 0; a < e.children.length; a++) {
    const i = e.children[a];
    if (i.namespaceURI !== fe) continue;
    const o = i.localName;
    o === "attribute" || o === "documentation" || o === "desc" || n && In(i) || t.push(i);
  }
  return t;
}
function Ke(e) {
  return !e || e.type === "empty";
}
function ve(e, t, n) {
  const a = Rn(e);
  if (a.length === 0)
    return;
  if (a.length === 1)
    return Ln(a[0], t, n);
  const i = [];
  for (const o of a) {
    const s = jn(o, t, n);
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
function Ln(e, t, n) {
  const a = e.localName;
  switch (a) {
    case "element": {
      const i = wt(e);
      return i ? {
        type: "element",
        items: i.map((o) => ({
          kind: "element",
          name: o,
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
      for (const o of Rn(e)) {
        const s = jn(o, t, n);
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
      const i = ve(e, t, n);
      return i ? { ...i, minOccurs: 0, maxOccurs: i.maxOccurs === 1 / 0 ? 1 / 0 : 1 } : void 0;
    }
    case "zeroOrMore": {
      const i = ve(e, t, n);
      return i ? { ...i, minOccurs: 0, maxOccurs: 1 / 0 } : void 0;
    }
    case "oneOrMore": {
      const i = ve(e, t, n);
      return i ? { ...i, minOccurs: 1, maxOccurs: 1 / 0 } : void 0;
    }
    case "ref": {
      const i = e.getAttribute("name");
      if (i && !n.has(i) && Xt(n)) {
        const o = t.get(i);
        if (o) {
          n.add(i);
          const s = ve(o.node, t, n);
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
function jn(e, t, n) {
  switch (e.localName) {
    case "element": {
      const i = wt(e);
      return i ? i.length === 1 ? { kind: "element", name: i[0], minOccurs: 1, maxOccurs: 1 } : {
        kind: "group",
        content: {
          type: "choice",
          items: i.map((o) => ({
            kind: "element",
            name: o,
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
      if (i && !n.has(i) && Xt(n)) {
        const o = t.get(i);
        if (o) {
          n.add(i);
          const s = ve(o.node, t, n);
          return n.delete(i), Ke(s) ? void 0 : {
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
      const i = ve(e, t, n);
      return Ke(i) ? void 0 : { kind: "group", content: i, minOccurs: 0, maxOccurs: 1 };
    }
    case "zeroOrMore": {
      const i = ve(e, t, n);
      return Ke(i) ? void 0 : { kind: "group", content: i, minOccurs: 0, maxOccurs: 1 / 0 };
    }
    case "oneOrMore": {
      const i = ve(e, t, n);
      return Ke(i) ? void 0 : { kind: "group", content: i, minOccurs: 1, maxOccurs: 1 / 0 };
    }
    case "choice":
    case "interleave":
    case "mixed":
    case "group": {
      const i = Ln(e, t, n);
      return Ke(i) ? void 0 : { kind: "group", content: i, minOccurs: 1, maxOccurs: 1 };
    }
    default:
      return;
  }
}
function gi(e, t) {
  const n = { values: [], open: !1, tokenized: !1 }, a = /* @__PURE__ */ new Set();
  let i = !1;
  const o = (s) => {
    for (let c = 0; c < s.children.length; c++) {
      const l = s.children[c];
      if (l.namespaceURI === fe)
        switch (l.localName) {
          case "name":
          case "anyName":
          case "nsName":
            break;
          // the attribute's name class
          case "value": {
            i = !0;
            const d = l.textContent?.trim();
            d && !n.values.includes(d) && n.values.push(d);
            break;
          }
          case "list":
            i = !0, n.tokenized = !0, o(l);
            break;
          case "choice":
          case "group":
          case "interleave":
          case "optional":
          case "oneOrMore":
          case "zeroOrMore":
            o(l);
            break;
          case "ref": {
            i = !0;
            const d = l.getAttribute("name"), u = d ? t.get(d) : void 0;
            u ? a.has(u.name) || (a.add(u.name), o(u.node)) : n.open = !0;
            break;
          }
          default:
            i = !0, n.open = !0;
        }
    }
  };
  return o(e), i || (n.open = !0), n;
}
function bi(e, t) {
  return !e || !t ? !e && !t : e.length === t.length && e.every((n) => t.includes(n));
}
function xi(e, t, n) {
  const a = [], i = /* @__PURE__ */ new Map();
  function o(s, c) {
    for (let l = 0; l < s.children.length; l++) {
      const d = s.children[l], u = d.localName, p = d.namespaceURI;
      if (p === fe && u === "attribute") {
        const m = d.getAttribute("name");
        if (m) {
          const g = gi(d, t), f = g.values.length > 0 ? g.values : void 0, b = i.get(m);
          if (b !== void 0) {
            const x = a[b];
            if (c && !x.required && (x.required = !0), !bi(x.values, f) || !!x.valuesOpen !== g.open || !!x.valuesTokenized !== g.tokenized) {
              const S = [...x.values ?? []];
              for (const D of f ?? []) S.includes(D) || S.push(D);
              x.values = S.length > 0 ? S : void 0, x.valuesOpen = !0;
            }
          } else
            i.set(m, a.length), a.push({
              name: m,
              required: c,
              values: f,
              valuesOpen: f && g.open ? !0 : void 0,
              valuesTokenized: f && g.tokenized ? !0 : void 0,
              documentation: On(d)
            });
        }
      } else if (p === fe && u === "optional")
        o(d, !1);
      else if (p === fe && u === "ref") {
        const m = d.getAttribute("name");
        if (m && !n.has(m) && Xt(n)) {
          const g = t.get(m);
          g && (n.add(m), o(g.node, c), n.delete(m));
        }
      } else p === fe && (u === "group" || u === "interleave" || u === "choice" || u === "zeroOrMore" || u === "oneOrMore") && o(d, c && u !== "choice" && u !== "zeroOrMore");
    }
  }
  return o(e, !0), a;
}
function wi(e, t) {
  const n = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  let i = !1, o = !1;
  const s = [e];
  let c = !0;
  for (; s.length > 0; ) {
    const l = s.pop(), d = c && l.localName === "element";
    c = !1;
    for (let u = 0; u < l.children.length; u++) {
      const p = l.children[u];
      if (p.namespaceURI !== fe) continue;
      const m = p.localName;
      if (!(d && In(p)))
        switch (m) {
          case "attribute":
          case "documentation":
          case "desc":
          case "empty":
          case "notAllowed":
          case "param":
            break;
          case "element": {
            const g = wt(p);
            g ? g.forEach((f) => n.add(f)) : o = !0;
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
            const g = p.getAttribute("name"), f = g ? t.get(g) : void 0;
            f ? a.has(f.name) || (a.add(f.name), s.push(f.node)) : o = !0;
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
            o = !0;
        }
    }
  }
  return { children: Array.from(n).sort(), hasText: i, open: o };
}
function On(e) {
  for (let t = 0; t < e.children.length; t++) {
    const n = e.children[t];
    if (n.localName === "documentation" || n.localName === "desc")
      return n.textContent?.trim() || void 0;
  }
}
const qn = "a-zA-Z_\\u00C0-\\uFFFD", yi = `${qn}0-9.:\\u00B7-`, vi = new RegExp(`[${qn}][${yi}]*`);
function* ki(e) {
  const t = e.length;
  let n = 0, a = 1, i = 0;
  for (; n < t; ) {
    const o = e.charCodeAt(n);
    if (o === 10) {
      a++, i = n + 1, n++;
      continue;
    }
    if (o !== 60) {
      n++;
      continue;
    }
    const s = n, c = a, l = s - i + 1;
    if (e.startsWith("<!--", n)) {
      const T = e.indexOf("-->", n + 4), M = T === -1 ? t : T + 3;
      yield {
        kind: "comment",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: c,
        column: l
      };
      for (let z = n; z < M; z++)
        e.charCodeAt(z) === 10 && (a++, i = z + 1);
      n = M;
      continue;
    }
    if (e.startsWith("<![CDATA[", n)) {
      const T = e.indexOf("]]>", n + 9), M = T === -1 ? t : T + 3;
      yield {
        kind: "cdata",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: c,
        column: l
      };
      for (let z = n; z < M; z++)
        e.charCodeAt(z) === 10 && (a++, i = z + 1);
      n = M;
      continue;
    }
    if (e.charCodeAt(n + 1) === 63) {
      const T = e.indexOf("?>", n + 2), M = T === -1 ? t : T + 2;
      yield {
        kind: "pi",
        name: "",
        attributesText: "",
        offset: s,
        length: M - s,
        line: c,
        column: l
      };
      for (let z = n; z < M; z++)
        e.charCodeAt(z) === 10 && (a++, i = z + 1);
      n = M;
      continue;
    }
    if (e.charCodeAt(n + 1) === 33) {
      let T = n + 2, M = 0, z = 0;
      for (; T < t; ) {
        const _ = e.charCodeAt(T);
        if (_ === 10 && (a++, i = T + 1), z)
          _ === z && (z = 0);
        else if (_ === 34 || _ === 39)
          z = _;
        else if (_ === 91)
          M++;
        else if (_ === 93)
          M > 0 && M--;
        else if (_ === 62 && M === 0)
          break;
        T++;
      }
      n = T < t ? T + 1 : t;
      continue;
    }
    const d = e.charCodeAt(n + 1) === 47, u = d ? n + 2 : n + 1, m = e.slice(u).match(vi), g = m && m.index === 0 ? m[0] : "";
    if (!g) {
      n++;
      continue;
    }
    let f = u + g.length, b = 0;
    for (; f < t; ) {
      const T = e.charCodeAt(f);
      if (b)
        T === b && (b = 0);
      else if (T === 34 || T === 39)
        b = T;
      else if (T === 62)
        break;
      T === 10 && (a++, i = f + 1), f++;
    }
    if (f >= t)
      return;
    const x = !d && e.charCodeAt(f - 1) === 47, S = x ? f - 1 : f, D = e.slice(u + g.length, S).trim();
    yield {
      kind: d ? "close" : x ? "self-close" : "open",
      name: g,
      attributesText: D,
      offset: s,
      length: f + 1 - s,
      line: c,
      column: l
    }, n = f + 1;
  }
}
function $i(e, t) {
  const n = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const l of Ni(t)) {
    const d = a.get(l.localName) ?? 0;
    n.set(l, d), a.set(l.localName, d + 1);
  }
  const i = /* @__PURE__ */ new Map();
  for (const l of ki(e)) {
    if (l.kind !== "open" && l.kind !== "self-close") continue;
    const d = l.name.indexOf(":"), u = d === -1 ? l.name : l.name.slice(d + 1), p = i.get(u);
    p ? p.push(l) : i.set(u, [l]);
  }
  const o = (l) => i.get(l.localName)?.[n.get(l) ?? 0], s = (l) => {
    const d = o(l);
    return d ? {
      line: d.line,
      column: d.column + 1,
      endLine: d.line,
      endColumn: d.column + 1 + d.name.length
    } : null;
  }, c = (l) => {
    const d = l.ownerElement;
    if (!d) return null;
    const u = o(d);
    if (!u) return null;
    const p = u.offset + 1 + u.name.length, m = e.slice(p, u.offset + u.length), g = Pn(m).find((S) => S.name === l.name);
    if (!g) return s(d);
    let f = u.line, b = u.column;
    const x = p + g.index;
    for (let S = u.offset; S < x; S++)
      e.charCodeAt(S) === 10 ? (f++, b = 1) : b++;
    return { line: f, column: b, endLine: f, endColumn: b + l.name.length };
  };
  return (l) => {
    switch (l.nodeType) {
      case 1:
        return s(l);
      case 2:
        return c(l);
      case 9: {
        const d = l.documentElement;
        return d ? s(d) : null;
      }
      default: {
        const d = l.parentNode;
        return d && d.nodeType === 1 ? s(d) : null;
      }
    }
  };
}
const Ei = /[a-zA-Z_]/, Si = /[\w.:-]/, Ti = /\s/;
function Pn(e) {
  const t = [], n = e.length;
  let a = 0;
  for (; a < n; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const o = e.indexOf(i, a + 1);
      a = o === -1 ? n : o + 1;
      continue;
    }
    if (Ei.test(i)) {
      let o = a + 1;
      for (; o < n && Si.test(e[o]); ) o++;
      let s = o;
      for (; s < n && Ti.test(e[s]); ) s++;
      e[s] === "=" ? (t.push({ name: e.slice(a, o), index: a }), a = s + 1) : a = o;
      continue;
    }
    a++;
  }
  return t;
}
function Ni(e) {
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
const Ai = /[\p{L}\p{Nl}_]/u, Zt = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}_.\-·]/u, Ci = /* @__PURE__ */ new Set([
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
]), Di = /* @__PURE__ */ new Set(["instance", "treat", "castable", "cast"]), Ii = /* @__PURE__ */ new Set(["for", "some", "every", "let"]), Ri = /* @__PURE__ */ new Set(["attribute", "namespace"]);
function Li(e) {
  return e.includes("'") ? e.includes('"') ? `concat('${e.split("'").join(`', "'", '`)}')` : `"${e}"` : `'${e}'`;
}
function ji(e, t) {
  const n = [], a = e.length;
  let i = 0, o = !1, s = !1, c = 0;
  const l = (u, p, m = !1) => {
    n.push(u), o = p, s = m;
  }, d = (u) => t === void 0 ? `*[local-name()='${u}']` : `*[local-name()='${u}' and namespace-uri()=${Li(t)}]`;
  for (; i < a; ) {
    const u = e[i];
    if (/\s/.test(u)) {
      n.push(u), i++;
      continue;
    }
    if (u === "(" && e[i + 1] === ":") {
      const p = e.indexOf(":)", i + 2), m = p === -1 ? a : p + 2;
      n.push(e.slice(i, m)), i = m;
      continue;
    }
    if (u === "'" || u === '"') {
      let p = i + 1;
      for (; p < a && e[p] !== u; ) p++;
      n.push(e.slice(i, Math.min(p + 1, a))), i = p + 1, o = !0, s = !1;
      continue;
    }
    if (/[0-9]/.test(u) || u === "." && /[0-9]/.test(e[i + 1] ?? "")) {
      let p = i;
      for (; p < a && /[0-9.]/.test(e[p]); ) p++;
      if (/[eE]/.test(e[p] ?? ""))
        for (p++, /[+-]/.test(e[p] ?? "") && p++; p < a && /[0-9]/.test(e[p]); ) p++;
      n.push(e.slice(i, p)), i = p, o = !0, s = !1;
      continue;
    }
    if (u === ".") {
      n.push(e[i + 1] === "." ? ".." : "."), i += e[i + 1] === "." ? 2 : 1, o = !0, s = !1;
      continue;
    }
    if (u === "@" || u === "$") {
      l(u, !1, !0), i++;
      continue;
    }
    if (u === ":" && e[i + 1] === ":") {
      l("::", !1, s), i += 2;
      continue;
    }
    if (u === "Q" && e[i + 1] === "{") {
      const p = e.indexOf("}", i + 2);
      let m = p === -1 ? a : p + 1;
      for (; m < a && Zt.test(e[m]); ) m++;
      l(e.slice(i, m), !0, !1), i = m;
      continue;
    }
    if (Ai.test(u)) {
      let p = i + 1;
      for (; p < a && Zt.test(e[p]); ) p++;
      const m = e.slice(i, p);
      let g = p;
      for (; g < a && /\s/.test(e[g]); ) g++;
      const f = e[g] ?? "";
      if (e[g] === ":" && e[g + 1] === ":") {
        l(m, !1, Ri.has(m)), i = p;
        continue;
      }
      if (e[p] === ":" && e[p + 1] !== ":" && e[p + 1] !== "=") {
        n.push(m + ":"), i = p + 1, o = !1, s = !0, c = 0;
        continue;
      }
      if (f === "(" && e[g + 1] !== ":") {
        l(m, !1, !1), c = 0, i = p;
        continue;
      }
      if (s) {
        l(m, !0, !1), i = p;
        continue;
      }
      if (o && Di.has(m)) {
        l(m, !1, !1), c = 2, i = p;
        continue;
      }
      if (c > 0) {
        l(m, c === 1, !1), c--, i = p;
        continue;
      }
      if (!o && Ii.has(m) && f === "$") {
        l(m, !1, !1), i = p;
        continue;
      }
      if (Ci.has(m) && o) {
        l(m, !1, !1), i = p;
        continue;
      }
      l(d(m), !0, !1), i = p;
      continue;
    }
    if (u === "/" && e[i + 1] === "/") {
      l("//", !1, !1), i += 2;
      continue;
    }
    if (u === "/" || u === "(" || u === "[" || u === "," || u === "|" || u === "{") {
      l(u, !1, !1), i++;
      continue;
    }
    if (u === ")" || u === "]" || u === "}") {
      l(u, !0, !1), i++;
      continue;
    }
    if (u === "*") {
      l("*", !0, !1), i++;
      continue;
    }
    if (u === "=" || u === "!" || u === "<" || u === ">" || u === "+" || u === "-" || u === ":" || u === "?") {
      l(u, !1, !1), i++;
      continue;
    }
    n.push(u), i++;
  }
  return n.join("");
}
function zn(e) {
  const t = [];
  let n = 0, a = null, i = 0;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (a) {
      s === a && (a = null);
      continue;
    }
    s === "'" || s === '"' ? a = s : s === "[" || s === "(" ? n++ : s === "]" || s === ")" ? n-- : s === "|" && n === 0 && (t.push(e.slice(i, o).trim()), i = o + 1);
  }
  return t.push(e.slice(i).trim()), t;
}
const Mn = /[\p{L}\p{Nl}_]/u, _n = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}_.\-·]/u;
function Xe(e, t) {
  if (t >= e.length || !Mn.test(e[t])) return t;
  let n = t + 1;
  for (; n < e.length && _n.test(e[n]); ) n++;
  return n;
}
const Oi = /* @__PURE__ */ new Set([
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
]), qi = /* @__PURE__ */ new Set(["@", "axis", "(", "[", ","]);
function Ot(e, t) {
  for (; t < e.length && /\s/.test(e[t]); ) t++;
  return t;
}
function Pi(e) {
  const t = [];
  let n = 0;
  const a = () => {
    const o = t[t.length - 1];
    return !!o && !qi.has(o.kind) && !Oi.has(o.kind);
  }, i = (o, s, c, l = e.slice(s, c)) => {
    t.push({ kind: o, value: l, start: s, end: c });
  };
  for (; n < e.length && (n = Ot(e, n), !(n >= e.length)); ) {
    const o = e[n], s = n;
    if (o === '"' || o === "'") {
      const d = e.indexOf(o, n + 1);
      if (d === -1) {
        i("bad", n, e.length, "an unterminated string");
        break;
      }
      i("str", n, d + 1, e.slice(n + 1, d)), n = d + 1;
      continue;
    }
    if (/[0-9]/.test(o) || o === "." && /[0-9]/.test(e[n + 1] ?? "")) {
      let d = n;
      for (; d < e.length && /[0-9]/.test(e[d]); ) d++;
      if (e[d] === ".")
        for (d++; d < e.length && /[0-9]/.test(e[d]); ) d++;
      if (/[eE]/.test(e[d] ?? "")) {
        i("bad", n, d + 1, "a number in exponent notation"), n = d + 1;
        continue;
      }
      i("num", n, d), n = d;
      continue;
    }
    if (o === ".") {
      e[n + 1] === "." ? (i("..", n, n + 2), n += 2) : (i(".", n, n + 1), n++);
      continue;
    }
    if (o === "$") {
      const d = Xe(e, n + 1);
      if (d === n + 1) {
        i("bad", n, n + 1, "'$'"), n++;
        continue;
      }
      let u = d;
      if (e[d] === ":" && e[d + 1] !== ":") {
        const p = Xe(e, d + 1);
        p > d + 1 && (u = p);
      }
      i("var", n, u, e.slice(n + 1, u)), n = u;
      continue;
    }
    if (o === "*") {
      i(a() ? "mul" : "star", n, n + 1), n++;
      continue;
    }
    if (Mn.test(o)) {
      const d = Xe(e, n);
      let u = d;
      if (e[d] === ":" && e[d + 1] !== ":")
        if (e[d + 1] === "*") u = d + 2;
        else {
          const g = Xe(e, d + 1);
          g > d + 1 && (u = g);
        }
      const p = e.slice(n, u);
      if (a()) {
        i("opname", n, u, p), n = u;
        continue;
      }
      const m = Ot(e, u);
      if (e[m] === "(") i("func", n, u, p);
      else if (e[m] === ":" && e[m + 1] === ":") {
        i("axis", n, m + 2, p), n = m + 2;
        continue;
      } else i("name", n, u, p);
      n = u;
      continue;
    }
    const c = e.slice(n, n + 2);
    if (c === "//" || c === "!=" || c === "<=" || c === ">=") {
      i(c, n, n + 2), n += 2;
      continue;
    }
    if ("()[]@,/|+-=<>".includes(o)) {
      i(o, n, n + 1), n++;
      continue;
    }
    let l = n + 1;
    (o === ":" && e[n + 1] === "=" || o === "|" && e[n + 1] === "|" || o === "=" && e[n + 1] === ">") && (l = n + 2), i("bad", s, l, `'${e.slice(s, l)}'`), n = l;
  }
  return t;
}
class se extends Error {
}
const zi = /* @__PURE__ */ new Set([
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
]), Bn = /* @__PURE__ */ new Set(["if", "for", "some", "every", "let"]), Mi = {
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
}, $t = /* @__PURE__ */ new Set(["node", "text", "comment", "processing-instruction"]), _i = /* @__PURE__ */ new Set([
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
]), Re = (e) => e.kind === "number" || e.kind === "double", Et = (e) => e.card !== "many";
class Bi {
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
    if (!t) throw new se("an incomplete expression");
    return t;
  }
  accept(t, n) {
    const a = this.peek();
    return a && a.kind === t && (n === void 0 || a.value === n) ? (this.i++, a) : null;
  }
  expect(t) {
    const n = this.peek();
    if (!n || n.kind !== t) throw new se(this.describeUnexpected(n));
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
    return t ? t.kind === "bad" ? `XPath 2.0+ syntax (${t.value})` : t.kind === "opname" && zi.has(t.value) ? `XPath 2.0 operator '${t.value}'` : t.kind === "opname" ? `'${t.value}' where an operator is expected` : t.kind === "," ? "a sequence (XPath 2.0)" : `unexpected '${t.value}'` : "an incomplete expression";
  }
  parseAll() {
    const t = this.expr();
    if (this.i < this.toks.length) throw new se(this.describeUnexpected(this.peek()));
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
      (!Re(t) || !Re(a)) && this.noteDiff(`'${n.value}' on non-numbers differs in XPath 2.0`), t = { kind: "boolean", card: "one" };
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
    return (!Re(t) || !Re(n)) && this.noteDiff(`'${a}' on non-numbers differs in XPath 2.0`), { kind: t.kind === "double" || n.kind === "double" || a === "div" ? "double" : "number", card: "one" };
  }
  unaryExpr() {
    let t = !1;
    for (; this.accept("-"); ) t = !0;
    const n = this.unionExpr();
    return t ? (Re(n) || this.noteDiff("unary '-' on a non-number differs in XPath 2.0"), { kind: Re(n) ? n.kind : "double", card: "one" }) : n;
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
    if (!t) throw new se("an incomplete expression");
    if (t.kind === "var" || t.kind === "(" || t.kind === "str" || t.kind === "num" || t.kind === "func" && !$t.has(t.value)) {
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
        if (this.peek()?.kind === ")") throw new se("an empty sequence () (XPath 2.0)");
        const n = this.expr();
        if (this.peek()?.kind === ",") throw new se("a sequence (XPath 2.0)");
        return this.expect(")"), n;
      }
      case "func":
        return this.functionCall(t);
      default:
        throw new se(this.describeUnexpected(t));
    }
  }
  functionCall(t) {
    const n = t.value;
    if (Bn.has(n)) throw new se(`an XPath 2.0 '${n}' expression`);
    if (n === "current" && (this.usesCurrent = !0), n.includes(":"))
      throw this.notePrefix(n), new se(`function ${n}() (not in XPath 1.0)`);
    const a = Mi[n];
    if (!a)
      throw new se(
        _i.has(n) ? `XSLT function ${n}()` : `function ${n}() (not in XPath 1.0)`
      );
    this.expect("(");
    const i = [];
    if (!this.accept(")"))
      for (; i.push(this.expr()), !this.accept(")"); )
        this.expect(",");
    if (i.length < a.min || i.length > a.max)
      throw new se(`${n}() with ${i.length} argument${i.length === 1 ? "" : "s"}`);
    a.differs && this.noteDiff(a.differs), i.forEach((s, c) => this.checkArg(n, a.args[Math.min(c, a.args.length - 1)], s)), n === "string" && i[0]?.kind === "double" && this.noteDiff("string() of a double is formatted differently in XPath 2.0"), n === "concat" && i.some((s) => s.kind === "double") && this.noteDiff("a double is formatted differently in XPath 2.0");
    const o = a.ret === "arg0" ? i[0]?.kind === "double" ? "double" : "number" : a.ret;
    return { kind: o, card: o === "nodes" ? "many" : "one" };
  }
  checkArg(t, n, a) {
    const i = (o) => this.noteDiff(`${t}() ${o} in XPath 2.0`);
    switch (n) {
      case "nodes":
        a.kind !== "nodes" && i("given a non-node argument behaves differently");
        break;
      case "nodes1":
        (a.kind !== "nodes" || !Et(a)) && i("given more than one node raises an error");
        break;
      case "str":
        a.kind === "string" || a.kind === "nodes" && Et(a) || i("needs a single string");
        break;
      case "str1":
        a.kind === "string" || a.kind === "nodes" && a.card === "one" || i("needs exactly one string");
        break;
      case "num":
        Re(a) || i("needs a number");
        break;
      case "any1":
      case "atom1":
        (!Et(a) || a.kind === "any") && i("given more than one item raises an error");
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
    return ["name", "star", "axis", "@", ".", ".."].includes(t.kind) || t.kind === "func" && $t.has(t.value);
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
      ].includes(n)) throw new se(`the axis '${n}'`);
      n === "namespace" && this.noteDiff("the namespace axis is not available in XPath 2.0"), a = this.next();
    } else
      a = t;
    let i = !1;
    if (a.kind === "name")
      this.notePrefix(a.value), i = !a.value.endsWith(":*");
    else if (a.kind !== "star") if (a.kind === "func" && $t.has(a.value))
      this.expect("("), a.value === "processing-instruction" && this.accept("str"), this.expect(")");
    else throw a.kind === "func" ? new se(
      ["element", "attribute", "document-node", "schema-element", "schema-attribute"].includes(
        a.value
      ) ? `the XPath 2.0 kind test ${a.value}()` : `function ${a.value}() in a path step`
    ) : new se(this.describeUnexpected(a));
    for (; this.peek()?.kind === "["; ) this.predicate();
    return n === "attribute" && i || n === "self" || n === "parent" ? "opt" : "many";
  }
}
const dt = /* @__PURE__ */ new Map();
function Qt(e) {
  const t = dt.get(e);
  if (t) return t;
  const n = Pi(e), a = new Bi(n);
  let i;
  try {
    if (n.length === 0) throw new se("an empty expression");
    i = {
      xpath1: !0,
      type: a.parseAll(),
      sameIn2: a.diff === null,
      diffReason: a.diff ?? void 0,
      variables: a.variables,
      prefixes: [...a.prefixes],
      usesCurrent: a.usesCurrent
    };
  } catch (o) {
    if (!(o instanceof se)) throw o;
    const s = n.findIndex(
      (u, p) => u.kind === "name" && Bn.has(u.value) && n[p + 1]?.kind === "var"
    );
    s !== -1 && (o.message = `an XPath 2.0 '${n[s].value}' expression`);
    const c = [], l = /* @__PURE__ */ new Set();
    let d = !1;
    n.forEach((u, p) => {
      u.kind === "var" && !c.includes(u.value) && c.push(u.value), (u.kind === "name" || u.kind === "func" || u.kind === "var") && u.value.includes(":") && l.add(u.value.slice(0, u.value.indexOf(":"))), u.kind === "func" && u.value === "current" && n[p + 1]?.kind === "(" && n[p + 2]?.kind === ")" && (d = !0);
    });
    for (const u of Xn(e)) c.includes(u) || c.push(u);
    i = {
      xpath1: !1,
      notXPath1Reason: `uses ${o.message}`,
      sameIn2: !1,
      diffReason: "not XPath 1.0",
      variables: c,
      prefixes: [...l],
      usesCurrent: d
    };
  }
  return dt.size > 5e3 && dt.clear(), dt.set(e, i), i;
}
function Xn(e) {
  const t = [];
  return Fn(e, (n) => {
    t.includes(n) || t.push(n);
  }), t;
}
function Fn(e, t) {
  let n = "", a = 0;
  for (; a < e.length; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const o = e.indexOf(i, a + 1), s = o === -1 ? e.length : o + 1;
      n += e.slice(a, s), a = s;
      continue;
    }
    if (i === "(" && e[a + 1] === ":") {
      const o = e.indexOf(":)", a + 2), s = o === -1 ? e.length : o + 2;
      n += e.slice(a, s), a = s;
      continue;
    }
    if (i === "$") {
      const o = Ot(e, a + 1), s = Xe(e, o);
      if (s > o) {
        let c = s;
        if (e[s] === ":" && e[s + 1] !== ":") {
          const u = Xe(e, s + 1);
          u > s + 1 && (c = u);
        }
        const l = e.slice(o, c), d = t(l);
        n += d ?? e.slice(a, c), a = c;
        continue;
      }
    }
    n += i, a++;
  }
  return n;
}
function Jt(e) {
  return Xn(e);
}
function St(e) {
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
function Gn(e, t) {
  return Fn(e, (n) => t.get(n));
}
function en(e, t) {
  let n = "", a = 0;
  for (; a < e.length; ) {
    const i = e[a];
    if (i === '"' || i === "'") {
      const s = e.indexOf(i, a + 1), c = s === -1 ? e.length : s + 1;
      n += e.slice(a, c), a = c;
      continue;
    }
    const o = /^current\s*\(\s*\)/.exec(e.slice(a));
    if (o && (a === 0 || !(_n.test(e[a - 1]) || /[:$]/.test(e[a - 1])))) {
      n += `$${t}`, a += o[0].length;
      continue;
    }
    n += i, a++;
  }
  return n;
}
let mt = null, qe = null, Ve = { status: "idle", version: 0 };
const Xi = /* @__PURE__ */ new Set();
function Fi(e) {
  return "evaluateXPath" in e ? e : e.default;
}
const Gi = () => import("./browser-chunks/fontoxpath.esm-CjmwCGKP.js").then(Fi);
let Ui = Gi;
function ft(e) {
  Ve = { ...e, version: Ve.version + 1 };
  for (const t of Xi) t();
}
function Wi() {
  ft({ status: Ve.status, error: Ve.error });
}
function Un() {
  return Ve;
}
function Vi() {
  return mt;
}
function Wn(e = {}) {
  return mt ? Promise.resolve(mt) : qe || (Ve.status === "failed" && !e.retry ? Promise.resolve(null) : (ft({ status: "loading" }), qe = Ui().then(
    (t) => (mt = t, qe = null, ft({ status: "ready" }), t),
    (t) => (qe = null, ft({ status: "failed", error: t instanceof Error ? t.message : String(t) }), null)
  ), qe));
}
const Ft = /* @__PURE__ */ new Set([
  "http://purl.oclc.org/dsdl/schematron",
  // ISO
  "http://www.ascc.net/xml/schematron"
  // legacy 1.x
]), Hi = "http://www.tei-c.org/ns/1.0", Yi = "http://www.w3.org/XML/1998/namespace", Ge = "oxide-current", Ki = /* @__PURE__ */ new Set(["xs", "fn", "math", "map", "array", "err", "local"]), Zi = /* @__PURE__ */ new Set(["xslt", "xslt1", "xpath", "xpath1", "exslt"]), tn = /* @__PURE__ */ new Set([
  "xslt2",
  "xslt3",
  "xpath2",
  "xpath3",
  "xpath31",
  "xquery",
  "xquery3",
  "xquery31"
]);
function ae(e, t) {
  return e.localName !== t ? !1 : e.namespaceURI === null || Ft.has(e.namespaceURI);
}
function Vn(e) {
  return e.namespaceURI === null || Ft.has(e.namespaceURI);
}
function be(e, t) {
  return Array.from(e.children).filter((n) => ae(n, t));
}
function Qi(e, t) {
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
function Ji(e, t, n = {}) {
  const a = xe(e);
  if (ke(a))
    throw new Error("Not well-formed XML");
  const i = a.documentElement;
  if (!ae(i, "schema"))
    throw new Error(`Root element is <${i.localName}>, expected Schematron <schema>`);
  const o = [];
  Yn(i, n.files ?? {}, o, 0, /* @__PURE__ */ new Set());
  const s = Array.from(i.getElementsByTagName("*")).filter(Vn), c = Hn(s), d = be(i, "title")[0]?.textContent?.trim() || null, u = Kn({
    name: t,
    title: d,
    nsMap: c,
    queryBinding: i.getAttribute("queryBinding"),
    defaultPhase: i.getAttribute("defaultPhase"),
    schemaLets: be(i, "let"),
    phases: be(i, "phase"),
    patternEls: be(i, "pattern"),
    looseRules: [],
    all: s,
    skips: o
  });
  if (u.testCount + u.skippedCount === 0)
    throw new Error("No <rule>/<assert> found — is this a Schematron file?");
  return u;
}
function nn(e, t) {
  const n = xe(e);
  if (ke(n)) return null;
  const a = [];
  for (const l of Ft) a.push(...Array.from(n.getElementsByTagNameNS(l, "*")));
  if (a.length === 0) return null;
  a.sort((l, d) => l.compareDocumentPosition(d) & ci ? -1 : 1);
  const i = [];
  for (const l of a.filter((d) => d.localName === "include"))
    i.push({
      where: `include '${l.getAttribute("href") ?? ""}'`,
      reason: "included file is not available inside a RELAX NG schema",
      count: 0
    });
  const o = a.find((l) => l.localName === "schema"), s = (l) => {
    const d = l.parentElement;
    return !d || !Vn(d) || d === o;
  }, c = Kn({
    name: t,
    title: null,
    nsMap: Hn(a),
    queryBinding: o?.getAttribute("queryBinding") ?? "xslt2",
    defaultPhase: o?.getAttribute("defaultPhase") ?? null,
    schemaLets: a.filter((l) => l.localName === "let" && s(l)),
    phases: a.filter((l) => l.localName === "phase"),
    patternEls: a.filter((l) => l.localName === "pattern"),
    // A rule embedded without its own <pattern> forms a pattern by itself.
    looseRules: a.filter(
      (l) => l.localName === "rule" && !(l.parentElement && ae(l.parentElement, "pattern")) && !(l.parentElement && ae(l.parentElement, "rules"))
    ),
    all: a,
    skips: i
  });
  return c.embedded = !0, c.testCount + c.skippedCount === 0 ? null : c;
}
function Hn(e) {
  const t = {};
  for (const n of e) {
    if (n.localName !== "ns") continue;
    const a = n.getAttribute("prefix"), i = n.getAttribute("uri");
    a && i && (t[a] = i);
  }
  return t;
}
function Yn(e, t, n, a, i) {
  const o = Array.from(e.getElementsByTagName("*")).filter((s) => ae(s, "include"));
  for (const s of o) {
    const c = s.getAttribute("href") ?? "", [l, d] = c.split("#"), u = l.split("/").pop() ?? l, p = (D) => Object.prototype.hasOwnProperty.call(t, D) && typeof t[D] == "string" ? t[D] : void 0, m = p(l) ?? p(u), g = (D) => {
      n.push({ where: `include '${c}'`, reason: D, count: 0 }), s.remove();
    };
    if (m === void 0) {
      g("file not supplied — choose it together with the rule set (nothing is fetched)");
      continue;
    }
    if (a > 20 || i.has(u)) {
      g("include cycle");
      continue;
    }
    const f = xe(m);
    if (ke(f)) {
      g("included file is not well-formed XML");
      continue;
    }
    let b = f.documentElement;
    if (d && (b = Array.from(f.getElementsByTagName("*")).find(
      (D) => D.getAttribute("id") === d
    ) ?? null), !b) {
      g(`no element with id '${d}' in the included file`);
      continue;
    }
    i.add(u), Yn(b, t, n, a + 1, i), i.delete(u);
    const x = s.ownerDocument, S = ae(b, "schema") ? Array.from(b.children) : [b];
    for (const D of S) s.parentNode?.insertBefore(x.importNode(D, !0), s);
    s.remove();
  }
}
class Tt extends Error {
}
function Pe(e, t) {
  if (!t || t.size === 0 || !e.includes("$")) return e;
  const n = [...t.keys()].sort((o, s) => s.length - o.length);
  let a = "", i = 0;
  for (; i < e.length; ) {
    if (e[i] === "$") {
      const o = n.find(
        (s) => e.startsWith(s, i + 1) && !/[\w\-·\p{L}]/u.test(e[i + 1 + s.length] ?? "")
      );
      if (o !== void 0) {
        a += t.get(o), i += 1 + o.length;
        continue;
      }
    }
    a += e[i], i++;
  }
  return a;
}
function eo(e) {
  const t = ot(), n = Gt(e);
  return (a) => t.compilesXPath1(a, n) ?? !0;
}
function Gt(e) {
  return (t) => t ? e[t] ?? (t === "tei" ? Hi : t === "xml" ? Yi : null) : null;
}
const Nt = String.raw`(?:[\p{L}_][\p{L}\p{N}_.\-·]*:)?[\p{L}_][\p{L}\p{N}_.\-·]*`, to = new RegExp(
  String.raw`^\s*(?:\(\s*(${Nt}(?:\s*\|\s*${Nt})*)\s*\)|(${Nt}))\s*(?:[\[/]|$)`,
  "u"
);
function no(e) {
  const t = [];
  for (const n of zn(e)) {
    const a = to.exec(n);
    if (!a) return null;
    t.push(...(a[1] ?? a[2]).split("|").map((i) => i.trim()));
  }
  return t.length > 0 ? t : null;
}
function an(e) {
  const t = /* @__PURE__ */ new Set(), n = /\$\s*([\p{L}_][\p{L}\p{N}_.\-·]*)\s*(?:in\b|:=)/gu;
  let a;
  for (; (a = n.exec(e)) !== null; ) t.add(a[1]);
  return t;
}
function Kn(e) {
  const { nsMap: t, skips: n } = e, a = e.queryBinding?.trim().toLowerCase() || null, i = a && tn.has(a) ? "2.0" : "1.0", o = e.queryBinding ? `queryBinding="${e.queryBinding}"` : "no queryBinding", s = a !== null && !Zi.has(a) && !tn.has(a), c = eo(t);
  let l = !1;
  const d = (y) => y in t || y === "xml" || y === "tei" || i === "2.0" && Ki.has(y), u = (y, j, F = {}) => {
    const G = F.context ? Qn(y) : y, U = Qt(G);
    if (s) return { skip: `unknown queryBinding '${e.queryBinding}'` };
    const B = U.prefixes.find((V) => !d(V));
    if (B)
      return {
        skip: `namespace prefix '${B}' is not declared (add <ns prefix="${B}" uri="…"/>)`
      };
    const O = i === "2.0" ? an(G) : /* @__PURE__ */ new Set(), he = Jt(G).filter((V) => !O.has(V)), J = [], ie = (V) => {
      if (J.includes(V)) return null;
      const W = j.get(V);
      if (!W) return `variable $${V} is not defined`;
      if (W.let.skip) return `uses variable $${V}, which cannot be evaluated (${W.let.skip})`;
      if (i === "1.0" && W.nodes)
        return `variable $${V} holds nodes; XPath 1.0 rule sets can only use string, number or boolean variables`;
      for (const Y of W.let.expr?.vars ?? []) {
        const Q = ie(Y);
        if (Q) return Q;
      }
      if (W.let.expr && W.let.expr.engine === "xpath2")
        for (const Y of Jt(W.let.expr.source)) {
          if (an(W.let.expr.source).has(Y)) continue;
          const Q = ie(Y);
          if (Q) return Q;
        }
      return J.push(V), null;
    };
    for (const V of he) {
      const W = ie(V);
      if (W) return { skip: W };
    }
    const Z = [...j.keys()].filter((V) => J.includes(V));
    if (i === "1.0") {
      if (!U.xpath1)
        return U.notXPath1Reason?.includes("XSLT function") ? { skip: `${U.notXPath1Reason}, which is not supported` } : { skip: `${U.notXPath1Reason}; the rule set uses XPath 1.0 (${o})` };
      const V = Gn(G, new Map(Z.map((W) => [W, "''"])));
      return c(V) ? {
        expr: {
          source: y,
          engine: "native",
          code: G,
          vars: Z,
          nodes: U.type?.kind === "nodes"
        }
      } : { skip: "the browser's XPath 1.0 engine rejects this expression" };
    }
    if (U.xpath1 && U.sameIn2 && he.length === 0 && !U.usesCurrent && c(G))
      return {
        expr: { source: y, engine: "native", code: G, vars: [], nodes: U.type?.kind === "nodes" }
      };
    l = !0;
    let $e = U.usesCurrent ? en(G, Ge) : G;
    return Z.length > 0 && ($e = `let ${Z.map((W) => {
      const Y = j.get(W), Q = Y.let.expr.source, De = Q.includes("current()") ? en(Q, Ge) : Q;
      return Y.let.scope === "global" ? `$${W} := (root(.) ! (${De}))` : `$${W} := (${De})`;
    }).join(", ")} return (${$e})`), { expr: { source: y, engine: "xpath2", code: $e, vars: [], nodes: !1 } };
  }, p = (y, j, F, G) => {
    const U = y.getAttribute("name");
    if (!U) return null;
    const B = y.getAttribute("value"), O = { name: U, scope: F };
    let he = !1;
    if (B === null)
      O.skip = "a let without @value (element content) is not supported";
    else {
      const J = Pe(B, G), ie = u(J, j);
      if (ie.skip) O.skip = ie.skip;
      else {
        O.expr = ie.expr;
        const Z = Qt(J);
        he = !!Z.xpath1 && Z.type?.kind === "nodes", i === "1.0" && he && (O.skip = "its value is a node-set; XPath 1.0 rule sets can only use string, number or boolean variables");
      }
    }
    return { let: O, nodes: he };
  }, m = (y, j, F, G, U) => {
    for (const B of y) {
      const O = p(B, j, F, G);
      O && (j.set(O.let.name, O), U?.push(O.let));
    }
  }, g = /* @__PURE__ */ new Map(), f = [];
  m(e.schemaLets, g, "global", null, f);
  let b = null, x = null, S = null;
  const D = e.defaultPhase?.trim();
  if (D && D !== "#ALL") {
    const y = e.phases.find((j) => j.getAttribute("id") === D);
    y ? (b = D, x = new Set(
      be(y, "active").map((j) => j.getAttribute("pattern") ?? "")
    ), m(be(y, "let"), g, "global", null, f)) : S = `the default phase '${D}' is not defined`;
  }
  const T = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Map();
  for (const y of e.all)
    y.getAttribute("abstract") !== "true" || !y.getAttribute("id") || (y.localName === "rule" && T.set(y.getAttribute("id"), y), y.localName === "pattern" && M.set(y.getAttribute("id"), y));
  const z = (y, j = 0) => {
    if (j > 20) throw new Tt("extends nests too deeply (cycle?)");
    const F = [];
    for (const G of Array.from(y.children))
      if (ae(G, "extends")) {
        const U = G.getAttribute("rule");
        if (!U) throw new Tt("extends with @href is not supported");
        const B = T.get(U);
        if (!B) throw new Tt(`extends an unknown abstract rule '${U}'`);
        F.push(...z(B, j + 1));
      } else
        F.push(G);
    return F;
  }, _ = [];
  let C = 0, A = 0;
  const k = (y) => {
    let j = 0;
    for (const F of y)
      for (const G of [F, ...Array.from(F.getElementsByTagName("*"))])
        (ae(G, "assert") || ae(G, "report")) && G.getAttribute("test") !== null && j++;
    return j;
  }, v = (y, j, F, G) => {
    A++;
    const U = G ? `pattern '${G}'` : `pattern ${A}`;
    if (S) {
      const Z = k(j);
      n.push({ where: U, reason: S, count: Z });
      return;
    }
    if (x && !(G && x.has(G))) {
      const Z = k(j);
      Z > 0 && n.push({
        where: U,
        reason: `phase not selected (the rule set runs phase '${b}')`,
        count: Z
      });
      return;
    }
    const B = new Map(g), O = [];
    y && m(be(y, "let"), B, "global", F, O);
    const he = y?.getAttribute("role") ?? null, J = [];
    let ie = null;
    for (const Z of j) {
      if (Z.getAttribute("abstract") === "true") continue;
      const $e = Z.getAttribute("context");
      if ($e === null) continue;
      const V = Pe($e, F), W = `${U} › rule '${V}'`, Y = { context: V, lets: [], tests: [], where: W };
      let Q;
      try {
        Q = z(Z);
      } catch (P) {
        Y.skip = P instanceof Error ? P.message : "extends failed";
        const K = k(Array.from(Z.children).filter((re) => !ae(re, "extends")));
        n.push({ where: W, reason: Y.skip, count: K }), ie = `comes after rule '${V}', which cannot be evaluated`, J.push(Y);
        continue;
      }
      const De = Q.filter(
        (P) => (ae(P, "assert") || ae(P, "report")) && P.getAttribute("test") !== null
      );
      if (ie)
        Y.skip = ie;
      else {
        const P = u(V, B, { context: !0 });
        P.skip ? (Y.skip = `context: ${P.skip}`, ie = `comes after rule '${V}', whose context cannot be evaluated`) : Y.contextExpr = P.expr;
      }
      const w = new Map(B);
      Y.skip || m(
        Q.filter((P) => ae(P, "let")),
        w,
        "rule",
        F,
        Y.lets
      );
      const E = Z.getAttribute("role") ?? he;
      let $ = 0;
      const I = /* @__PURE__ */ new Map();
      for (const P of De) {
        const K = ae(P, "assert") ? "assert" : "report", re = Pe(P.getAttribute("test"), F), de = P.getAttribute("role") ?? E, H = {
          test: re,
          kind: K,
          role: de,
          severity: Qi(de, K),
          message: "",
          parts: []
        };
        if (Y.skip)
          H.skip = Y.skip;
        else {
          const te = u(re, w);
          te.skip ? H.skip = te.skip : H.expr = te.expr, H.parts = ao(
            P,
            (Ee) => u(Pe(Ee, F), w).expr ?? null,
            (Ee) => Pe(Ee, F)
          );
        }
        H.message = Pe(Zn(P), F), H.skip ? ($++, I.set(H.skip, (I.get(H.skip) ?? 0) + 1)) : C++, Y.tests.push(H);
      }
      if (Y.skip?.startsWith("context:") && De.length === 0 && n.push({ where: W, reason: Y.skip, count: 0 }), $ > 0)
        for (const [P, K] of I) n.push({ where: W, reason: P, count: K });
      J.push(Y);
    }
    _.push({ label: U, lets: O, rules: J });
  };
  for (const y of e.patternEls) {
    if (y.getAttribute("abstract") === "true") continue;
    const j = y.getAttribute("id"), F = y.getAttribute("is-a");
    if (F) {
      const G = M.get(F);
      if (!G) {
        A++, n.push({
          where: j ? `pattern '${j}'` : `pattern ${A}`,
          reason: `is-a names an unknown abstract pattern '${F}'`,
          count: 0
        });
        continue;
      }
      const U = /* @__PURE__ */ new Map();
      for (const B of be(y, "param")) {
        const O = B.getAttribute("name");
        O && U.set(O, B.getAttribute("value") ?? "");
      }
      v(G, be(G, "rule"), U, j);
      continue;
    }
    v(y, be(y, "rule"), null, j);
  }
  for (const y of e.looseRules) v(null, [y], null, null);
  const L = n.reduce((y, j) => y + j.count, 0);
  return {
    name: e.name,
    title: e.title,
    nsMap: t,
    queryBinding: e.queryBinding,
    semantics: i,
    phase: b,
    patterns: _,
    lets: f,
    testCount: C,
    skippedCount: L,
    skips: n,
    needsXPath2: l
  };
}
function Zn(e) {
  let t = "";
  for (const n of Array.from(e.childNodes))
    if (n.nodeType === Ce.TEXT_NODE || n.nodeType === Ce.CDATA_SECTION_NODE)
      t += n.textContent ?? "";
    else if (n.nodeType === Ce.ELEMENT_NODE) {
      const a = n;
      ae(a, "name") ? t += "<name>" : ae(a, "value-of") ? t += `{${a.getAttribute("select") ?? ""}}` : t += Zn(a);
    }
  return t.replace(/\s+/g, " ").trim();
}
function ao(e, t, n) {
  const a = [], i = (o) => {
    for (const s of Array.from(o.childNodes))
      if (s.nodeType === Ce.TEXT_NODE || s.nodeType === Ce.CDATA_SECTION_NODE)
        a.push(n(s.textContent ?? ""));
      else if (s.nodeType === Ce.ELEMENT_NODE) {
        const c = s;
        if (ae(c, "name")) {
          const l = c.getAttribute("path");
          a.push({ kind: "name", expr: l ? t(`name(${l})`) : null });
        } else if (ae(c, "value-of")) {
          const l = c.getAttribute("select");
          a.push({ kind: "value-of", expr: l ? t(l) : null });
        } else
          i(c);
      }
  };
  return i(e), a;
}
function Qn(e) {
  return zn(e).map((t) => {
    if (t.startsWith("/")) return t;
    if (t.startsWith("(")) {
      const n = io(t, 0);
      if (n > 0)
        return `(${Qn(t.slice(1, n))})${t.slice(n + 1)}`;
    }
    return /^(id|key|doc|document|root)\s*\(/.test(t) ? t : `//${t}`;
  }).join(" | ");
}
function io(e, t) {
  let n = 0, a = null;
  for (let i = t; i < e.length; i++) {
    const o = e[i];
    if (a) {
      o === a && (a = null);
      continue;
    }
    if (o === '"' || o === "'") a = o;
    else if (o === "(" || o === "[") n++;
    else if ((o === ")" || o === "]") && (n--, n === 0))
      return i;
  }
  return -1;
}
const nt = /* @__PURE__ */ new WeakMap();
function oo(e, t) {
  for (const n of e.lets) n.expr && t(n.expr);
  for (const n of e.patterns)
    for (const a of n.rules) {
      a.contextExpr && t(a.contextExpr);
      for (const i of a.lets) i.expr && t(i.expr);
      for (const i of a.tests) {
        i.expr && t(i.expr);
        for (const o of i.parts) typeof o != "string" && o.expr && t(o.expr);
      }
    }
}
function so(e) {
  const t = e.split(`
`).find((a) => /XP[SD]T\d{4}|XPST/.test(a)) ?? e.split(`
`)[0], n = /XPST0017: Function Q\{[^}]*\}([\w.-]+) with arity of (\d+)/.exec(t);
  return n ? `function ${n[1]}() with ${n[2]} argument${n[2] === "1" ? "" : "s"} is not available` : t.startsWith("XPST0003") ? "XPath syntax not supported by the XPath 2.0 engine" : t.startsWith("XPST0081") ? "a namespace prefix is not declared" : t.startsWith("XPST0008") ? "a variable is not defined" : t.replace(/\s+/g, " ").slice(0, 160);
}
async function yt(e) {
  if (!e || !e.needsXPath2 || nt.has(e)) return;
  const t = await Wn();
  if (!t || nt.has(e)) return;
  const n = /* @__PURE__ */ new Map(), a = xe("<oxide-probe/>");
  oo(e, (i) => {
    if (!(i.engine !== "xpath2" || n.has(i.code)))
      try {
        t.evaluateXPath(
          i.code,
          a.documentElement,
          null,
          { [Ge]: a.documentElement },
          t.evaluateXPath.ANY_TYPE,
          {
            namespaceResolver: Gt(e.nsMap)
          }
        );
      } catch (o) {
        const s = o instanceof Error ? o.message : String(o);
        /^\s*XPST\d{4}|\bXPST\d{4}[:,]/.test(s) && !/XPST0008, The variable oxide/.test(s) && n.set(i.code, so(s));
      }
  }), nt.set(e, n), Wi();
}
function ro(e, t, n) {
  const a = [];
  for (let i = 0; i <= t; i++) {
    const o = e.rules[i].contextExpr;
    o && a.push(o);
  }
  return n.expr && a.push(n.expr), a;
}
function Jn(e) {
  const t = Un(), n = nt.get(e), a = [...e.skips];
  let i = 0, o = 0;
  const s = /* @__PURE__ */ new Map(), c = (l, d) => {
    const u = `${l}\0${d}`, p = s.get(u);
    p ? p.count++ : s.set(u, { where: l, reason: d, count: 1 });
  };
  for (const l of e.patterns)
    l.rules.forEach((d, u) => {
      for (const p of d.tests) {
        if (p.skip) continue;
        const m = ro(l, u, p), g = m.map((f) => f.engine === "xpath2" ? n?.get(f.code) : void 0).find((f) => f !== void 0);
        if (g) {
          c(d.where, g);
          continue;
        }
        if (m.some((f) => f.engine === "xpath2")) {
          if (t.status === "failed") {
            c(
              d.where,
              `the XPath 2.0 engine could not be loaded (${t.error ?? "unknown error"})`
            );
            continue;
          }
          n || o++;
        }
        i++;
      }
    });
  return a.push(...s.values()), {
    name: e.name,
    semantics: e.semantics,
    queryBinding: e.queryBinding,
    active: i,
    skipped: a.reduce((l, d) => l + d.count, 0),
    skips: a,
    pending: o,
    needsXPath2: e.needsXPath2,
    engineStatus: e.needsXPath2 ? t.status === "ready" ? "ready" : t.status === "failed" ? "failed" : "loading" : "not-needed",
    engineError: t.error
  };
}
class on extends Error {
}
function lo(e, t, n) {
  const a = n ?? xe(e);
  return ke(a) ? [] : new uo(e, a, t).run();
}
function co(e) {
  const t = e.nodeType === Ce.ATTRIBUTE_NODE ? e : null, n = t ? t.ownerElement : e.nodeType === Ce.ELEMENT_NODE ? e : e.parentElement;
  return {
    ...n ? { element: n.nodeName } : {},
    ...n?.parentElement ? { parent: n.parentElement.nodeName } : {},
    ...t ? { attribute: t.nodeName, value: t.value } : {}
  };
}
class uo {
  constructor(t, n, a) {
    this.xml = t, this.doc = n, this.schema = a, this.fx = a.needsXPath2 ? Vi() : null, this.failures = nt.get(a);
    const i = n.documentElement.namespaceURI;
    this.defaultNs = i && !Object.values(a.nsMap).includes(i) ? i : null, this.nativeResolver = Gt(a.nsMap), this.fxOptions = {
      namespaceResolver: (o) => o === "" ? this.defaultNs : this.nativeResolver(o)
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
  platform = ot();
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
        checks: n,
        code: "schematron-skipped"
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
      const o = t.rules[i];
      if (o.skip || !o.contextExpr || this.unavailable(o.contextExpr)) return;
      let s;
      try {
        s = this.cannotMatch(o.context) ? [] : this.selectNodes(o.contextExpr, this.doc);
      } catch (c) {
        let l = 0;
        for (let d = i; d < t.rules.length; d++)
          l += t.rules[d].tests.filter((u) => !u.skip).length;
        this.skipRuntime(`context '${o.context}' could not be evaluated (${At(c)})`, l);
        return;
      }
      for (const c of s)
        a.has(c) || (a.add(c), this.checkNode(o, c));
    }
  }
  /** True when none of the elements the context starts from occurs (see contextHeadNames). */
  cannotMatch(t) {
    const n = no(t);
    if (!n) return !1;
    for (const a of n) {
      const i = a.indexOf(":"), o = i === -1 ? a : a.slice(i + 1), s = i === -1 ? this.defaultNs : this.nativeResolver(a.slice(0, i));
      if (i !== -1 && s === null) return !1;
      const c = `${s ?? ""}\0${o}`;
      if (this.elementCount.size === 0) {
        this.elementCount.set("", 0);
        for (let l = this.doc.documentElement; l; l = l.firstElementChild ?? mo(l)) {
          const d = `${l.namespaceURI ?? ""}\0${l.localName}`;
          this.elementCount.set(d, (this.elementCount.get(d) ?? 0) + 1);
        }
      }
      if ((this.elementCount.get(c) ?? 0) > 0) return !1;
    }
    return !0;
  }
  checkNode(t, n) {
    const a = /* @__PURE__ */ new Map();
    for (const i of t.tests) {
      if (i.skip || !i.expr || this.unavailable(i.expr)) continue;
      let o;
      try {
        o = this.evalBoolean(i.expr, n, t, a);
      } catch (l) {
        this.skipRuntime(
          l instanceof on ? l.message : `'${i.test}' raised an error (${At(l)})`
        );
        continue;
      }
      if (!(i.kind === "assert" ? !o : o)) continue;
      const c = this.spanOf(n);
      this.errors.push({
        message: `[Schematron] ${this.renderMessage(i, n, t, a)}`,
        line: c?.line ?? 1,
        column: c?.column ?? 1,
        ...c ? { endLine: c.endLine, endColumn: c.endColumn } : {},
        severity: i.severity,
        code: i.kind === "assert" ? "schematron-assert" : "schematron-report",
        ...co(n)
      });
    }
  }
  spanOf(t) {
    return this.locate || (this.locate = $i(this.xml, this.doc)), this.locate(t);
  }
  // ── native evaluation ──
  evaluate1(t, n, a) {
    return this.platform.evaluateXPath1(this.doc, t, n, this.nativeResolver, a);
  }
  nativeCode(t) {
    if (this.defaultNs === null) return t.code;
    let n = this.rewritten.get(t.code);
    return n === void 0 && (n = ji(t.code, this.defaultNs), this.rewritten.set(t.code, n)), n;
  }
  /** Native expression text with this node's variable values written in. */
  nativeText(t, n, a, i) {
    const o = this.nativeCode(t);
    if (t.vars.length === 0) return o;
    const s = /* @__PURE__ */ new Map();
    for (const c of t.vars) s.set(c, this.variableLiteral(c, n, a, i));
    return Gn(o, s);
  }
  variableLiteral(t, n, a, i) {
    const o = n?.lets.find((u) => u.name === t), s = o ? void 0 : this.pattern?.lets.find((u) => u.name === t), c = o ? i : this.globalValues, l = o ? t : s ? `${this.patternIndex}:${t}` : t;
    let d = c.get(l);
    if (!d) {
      const u = o ?? s ?? this.schema.lets.find((p) => p.name === t);
      if (!u?.expr) d = { error: `variable $${t} is not available` };
      else {
        const p = o ? a : this.doc;
        try {
          const m = this.nativeText(u.expr, o ? n : null, p, i), g = this.evaluate1(m, p, Se.ANY_TYPE), f = g.resultType === Se.NUMBER_TYPE ? St(g.numberValue) : g.resultType === Se.STRING_TYPE ? St(g.stringValue) : g.resultType === Se.BOOLEAN_TYPE ? St(g.booleanValue) : null;
          d = f === null ? { error: `variable $${t} does not hold a string, number or boolean` } : { literal: f };
        } catch (m) {
          d = { error: `variable $${t} could not be evaluated (${At(m)})` };
        }
      }
      c.set(l, d);
    }
    if ("error" in d) throw new on(d.error);
    return d.literal;
  }
  // ── engine dispatch ──
  selectNodes(t, n) {
    if (t.engine === "xpath2")
      return this.fx.evaluateXPathToNodes(
        t.code,
        n,
        this.facade,
        { [Ge]: n },
        this.fxOptions
      );
    const a = this.nativeText(t, null, n, /* @__PURE__ */ new Map()), i = this.evaluate1(a, n, Se.ORDERED_NODE_SNAPSHOT_TYPE), o = [];
    for (let s = 0; s < i.snapshotLength; s++) o.push(i.snapshotItem(s));
    return o;
  }
  evalBoolean(t, n, a, i) {
    if (t.engine === "xpath2")
      return this.fx.evaluateXPathToBoolean(
        t.code,
        n,
        this.facade,
        { [Ge]: n },
        this.fxOptions
      );
    const o = this.nativeText(t, a, n, i);
    return this.evaluate1(o, n, Se.BOOLEAN_TYPE).booleanValue;
  }
  evalString(t, n, a, i) {
    if (t.engine === "xpath2") {
      if (this.unavailable(t)) throw new Error("unavailable");
      return this.fx.evaluateXPathToStrings(
        t.code,
        n,
        this.facade,
        { [Ge]: n },
        this.fxOptions
      ).join(" ");
    }
    const o = this.nativeText(t, a, n, i);
    if (t.nodes && this.schema.semantics === "2.0") {
      const s = this.evaluate1(o, n, Se.ORDERED_NODE_SNAPSHOT_TYPE), c = [];
      for (let l = 0; l < s.snapshotLength; l++)
        c.push(s.snapshotItem(l)?.textContent ?? "");
      return c.join(" ");
    }
    return this.evaluate1(o, n, Se.STRING_TYPE).stringValue;
  }
  renderMessage(t, n, a, i) {
    let o = "";
    for (const s of t.parts) {
      if (typeof s == "string") {
        o += s;
        continue;
      }
      if (s.kind === "name" && !s.expr) {
        o += po(n);
        continue;
      }
      try {
        o += s.expr ? this.evalString(s.expr, n, a, i) : "…";
      } catch {
        o += "…";
      }
    }
    return o.replace(/\s+/g, " ").trim();
  }
}
function po(e) {
  return e.nodeType === 1 || e.nodeType === 2 ? e.nodeName : "";
}
function At(e) {
  return (e instanceof Error ? e.message : String(e)).split(`
`)[0].slice(0, 160);
}
function mo(e) {
  let t = e;
  for (; t && !t.nextElementSibling; ) t = t.parentElement;
  return t ? t.nextElementSibling : null;
}
const ze = (e, t, n) => e === 1 ? t : n, fo = {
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
  "app.schemaSelector.removeMessage": (e, t, n) => `Remove "${e}" (${t}) from this browser?` + (n > 0 ? ` ${n} open ${ze(n, "document uses", "documents use")} it and will only be checked for well-formedness until you load the file again.` : " You can load the file again at any time."),
  "app.schemaSelector.remove": "Remove",
  "app.schemaSelector.checks": (e) => `${e} ${ze(e, "check", "checks")}`,
  "app.schemaSelector.rulesTip": (e, t) => `This schema embeds Schematron rules: ${e} (details: the Schematron counts in the status bar). Click to turn them ${t ? "off" : "on"}.`,
  "app.schemaSelector.rules": (e) => `Schema rules: ${e ? "on" : "off"}`,
  // ─── uploaded schemas dialog (CustomSchemasDialog.tsx) ───
  "app.customSchemas.title": "Uploaded schemas",
  "app.customSchemas.intro": "Schemas you loaded are remembered in this browser. Remove one you no longer need.",
  "app.customSchemas.empty": "No uploaded schemas.",
  "app.customSchemas.meta": (e, t, n) => `${e} · ${t} ${ze(t, "element", "elements")}` + (n > 0 ? ` · used by ${n} open ${ze(n, "document", "documents")}` : ""),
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
  "app.search.count": (e) => `${e} ${ze(e, "match", "matches")}`,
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
  "app.intake.schemaLoaded": (e, t, n, a, i) => `Schema loaded: ${e} — ${t} ${ze(t, "element", "elements")}` + (n ? ` from ${n} files` : "") + (a !== null ? `, embedded Schematron: ${a}` : "") + (i > 1 ? ` · applied to ${i} open documents` : ""),
  "app.intake.declaredNotLoaded": (e, t) => `${e} declares the schema "${t}.rng", which is not loaded yet — only well-formedness is checked. Use "Load…" next to the schema list (or drop the .rng file here).`
}, ea = {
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
  "diag.schematronSkipped": (e, t, n) => `[Schematron] ${e} check${e === 1 ? "" : "s"} of “${t}” could not be evaluated on this document: ${n}`
}, ho = {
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
}, sn = (e) => `${e} folder${e === 1 ? "" : "s"}`, go = {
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
  "files.tree.unreadable": (e, t) => `${sn(e)} could not be read (${t})`,
  "files.tree.tooDeep": (e, t) => `${sn(e)} ${e === 1 ? "is" : "are"} nested too deeply to scan (${t})`,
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
}, ne = (e) => e === 1 ? "" : "s", bo = {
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
  "panels.errors": (e) => `${e} error${ne(e)}`,
  "panels.warnings": (e) => `${e} warning${ne(e)}`,
  "panels.referenceWarnings": (e) => `${e} reference warning${ne(e)}`,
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
  "panels.status.errorsAria": (e, t) => `${t ? "More than " : ""}${e} validation error${ne(e)}. Press Enter to go to first error.`,
  "panels.status.errorsSummary": (e, t, n) => `${e} error${ne(t)}: ${n}`,
  "panels.status.showAllTitle": "Show all problems, grouped by kind",
  "panels.status.showAllAria": (e, t, n) => `Show all ${e} problem${ne(t)}${n < t ? ` (${n} kind${ne(n)})` : ""}`,
  "panels.status.showAll": (e, t) => t < e ? `All (${t} kind${ne(t)})…` : "All…",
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
  "panels.status.problemsHeading": (e, t, n, a) => `Problems (${e}${n < t ? ` in ${n} kind${ne(n)}` : ""})` + (a > 0 ? ` · ${a} reference warning${ne(a)}` : ""),
  "panels.status.closeProblems": "Close problems list",
  "panels.status.notChecked": "Not checked yet.",
  "panels.status.noProblems": "No problems in this document.",
  "panels.status.problemsList": "Problems in this document",
  // ─── grouped diagnostics ───
  "panels.diag.hide": "Hide the locations",
  "panels.diag.show": "Show every location",
  "panels.diag.occurrences": (e) => `${e} occurrence${ne(e)}`,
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
  "panels.problems.cancelled": (e, t) => `Cancelled — partial results: only ${e} of ${t} file${ne(t)} were checked.`,
  "panels.problems.filesChecked": (e) => `${e} file${ne(e)} checked`,
  "panels.problems.schemaFilesSkipped": (e) => ` (${e} schema file${ne(e)} skipped)`,
  "panels.problems.schematronSkipped": (e, t) => `${e} Schematron check${ne(e)} could not be evaluated in ${t} file${ne(t)} (not counted as problems).`,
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
  "panels.rules.engineLoading": (e) => `Loading the XPath 2.0 engine… (${e} check${ne(e)} wait for it)`,
  "panels.rules.engineFailed": (e) => `The XPath 2.0 engine could not be loaded (${e}).`,
  "panels.rules.retrying": "Retrying…",
  "panels.rules.retry": "Retry",
  "panels.rules.skipsOf": (e) => `Skipped checks of ${e}`,
  "panels.rules.checks": (e) => `${e} check${ne(e)}: `,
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
}, xo = {
  "shell.dialogLoading": "Loading…",
  "shell.storagePending": "Saving to this browser…",
  "shell.storagePendingTitle": "A change is still being written to this browser’s storage. Closing or reloading the page now asks first."
}, wo = {
  ...fo,
  ...bo,
  ...go,
  ...ea,
  ...ho,
  ...xo
}, Le = 'Use a .rng file downloaded from TEI Roma (https://roma.tei-c.org/) as "RELAX NG schema (XML syntax)".', ta = {
  // ─── schema files (schemaFile.ts, SchemaEngine.ts) ───
  "schema.selectedFile": "the selected file",
  "schema.rngOld": (e) => `⚠️ ${e}: this is the old RELAX NG 0.9 format.

This editor reads RELAX NG 1.0 (xmlns="http://relaxng.org/ns/structure/1.0") only.

💡 What to do:
• Convert it again with trang: java -jar trang.jar old.rng new.rng
• ${Le}`,
  "schema.rnc": (e) => `⚠️ ${e}: RELAX NG Compact syntax (.rnc) is not supported.

💡 What to do:
• Convert it to the XML syntax with trang: java -jar trang.jar schema.rnc schema.rng
• ${Le}`,
  "schema.dtd": (e) => `⚠️ ${e}: DTDs are not supported.

💡 What to do:
• Convert it with trang: java -jar trang.jar schema.dtd schema.rng
• ${Le}`,
  "schema.xsd": (e) => `⚠️ ${e}: W3C XML Schema (.xsd) is not supported.

💡 What to do:
• ${Le}`,
  "schema.odd": (e) => `⚠️ ${e}: this is a TEI ODD (schema specification). An ODD cannot be used as a schema itself.

💡 What to do:
• Upload the ODD to TEI Roma (https://roma.tei-c.org/), download "RELAX NG schema (XML syntax)" and load that .rng file.`,
  "schema.teiDocument": (e) => `⚠️ ${e}: this is a TEI document, not a schema.

Choose a schema (.rng) file. To edit this file, open it with File › Open.`,
  "schema.otherXml": (e) => `⚠️ ${e}: not a RELAX NG schema.

The root element must be RELAX NG's <grammar> (xmlns="http://relaxng.org/ns/structure/1.0").

💡 ${Le}`,
  "schema.notXml": (e) => `⚠️ ${e}: not an XML file.

Choose a RELAX NG schema file (XML syntax, .rng).

💡 ${Le}`,
  "schema.noElements": (e) => `⚠️ ${e}: no element definition (<element>) was found in the schema.

The file seems to be empty or not RELAX NG.

💡 ${Le}`,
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
  ...wo
}, yo = { en: ta };
function vo(e, t, ...n) {
  const a = (yo[e] ?? ta)[t];
  return typeof a == "function" ? a(...n) : a;
}
let ko = () => "en";
function ee(e, ...t) {
  return vo(ko(), e, ...t);
}
const $o = {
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
}, Eo = "9-a,d,w-z,11-16,18-1b,1m-1n,1r-1s,2j-2l,2n,3f,3h,3j-4h,4r,4t,53,57,5b,ou,p3,122-127,13d-13e,14u,14w,14z,16b-16c,16o-16r,170-171,17f,17j,19m-19p,1ck,1ct,1ds-1e5,1e7,1us-1ut,1v4,2r8,2tr,2u2-2u3,2ys-2z6,30a-30d,32d,37u-37z,3cr,3tt-3u0,4fh-4fi,4g0,4gr-4gs,4iz-4j1,4l1-4l2,4ok-4ol,4pg-4pi,4pk-4pm,4qo-4qy,4r2,4zo-4zp,6bk-6df,6dh-6dt,6dv-6dw,6dz,6e7-6eb,6ei-6en,6f1-6f2,6fh-6fi,6y1-6y2,71w-71y,7s8-7sl,7vq-7vv,877-87s,89k-89n,8ak-8al,9hc-9hf,9hk-9ht,9hw-9i7,9io,9j1,9ls,9ob,188w,1d6n,1e0u-1e0v,1e7k-1e8i,1e8k-1e8x,1e8z,1e94,1e96-1e97,1edb,1edd-1edf,1edh-1edm,1edo-1edr,1ee2-1ee3,1ee7-1ee8,1eez-1ef1,1ef3,1efv,1efx,1efz-1eg5,1ek9-1ekb,1erk-1erl,1fa7,2jxv-2jy2,jny9,jnz4-jo1r,l2io,mh31,mh34,nvnh", So = "1c-1l,19c-19l,1dc-1dl,1uu-1v3,1ye-1yn,21y-227,25i-25r,292-29b,2cn-2cv,2g6-2gf,2jq-2jz,2na-2nj,2ts-2u1,2xc-2xl,2zk-2zt,37k-37t,3u1-3u9,4ps-4q1,4r4-4rd,4zq-4zz,1eds-1ee1,1fhc-1fhl,2l72-2l8f", Ue = "http://www.w3.org/2001/XMLSchema-datatypes", gt = (e) => e.replace(/[ \t\n\r]+/g, " ").replace(/^ | $/g, ""), To = [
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
], No = [
  [45, 46],
  [48, 57],
  [183, 183],
  [768, 879],
  [8255, 8256]
], Ao = 58, rn = (e, t) => e.some(([n, a]) => t >= n && t <= a);
function Ut(e, t, n = !1) {
  if (e === "") return !1;
  let a = !n;
  for (const i of e) {
    const o = i.codePointAt(0);
    if (!(rn(To, o) || t && o === Ao) && (a || !rn(No, o))) return !1;
    a = !1;
  }
  return !0;
}
const je = { test: (e) => Ut(e, !1) }, Co = { test: (e) => Ut(e, !0) }, ln = { test: (e) => Ut(e, !0, !0) }, Te = "(?:Z|[+-](?:(?:0\\d|1[0-3]):[0-5]\\d|14:00))?", ut = "-?(?:[1-9]\\d{4,}|\\d{4})", Ze = "(?:0[1-9]|1[0-2])", pt = "(?:0[1-9]|[12]\\d|3[01])", cn = "(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?|24:00:00(?:\\.0+)?)", Qe = /^[+-]?\d+$/, na = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/, dn = /^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d*)?|-?INF|NaN)$/;
function Ct(e, t, n) {
  if (e !== null && /^-?0+$/.test(e)) return !1;
  const a = Number(t), i = Number(n);
  if (a === 2) {
    if (i > 29) return !1;
    if (i === 29 && e !== null && !e.startsWith("-")) {
      const o = BigInt(e);
      if (!(o % 4n === 0n && (o % 100n !== 0n || o % 400n === 0n))) return !1;
    }
    return !0;
  }
  return i <= ([4, 6, 9, 11].includes(a) ? 30 : 31);
}
const un = /^(-?\d+)-(\d\d)-(\d\d)/, pn = (e) => !/^-?0+(?:$|[-+Z])/.test(e), aa = {
  boolean: (e) => /^(?:true|false|1|0)$/.test(e),
  decimal: (e) => na.test(e),
  integer: (e) => Qe.test(e),
  long: (e) => Qe.test(e),
  int: (e) => Qe.test(e) && Me(e, -2147483648, 2147483647),
  short: (e) => Qe.test(e) && Me(e, -32768, 32767),
  byte: (e) => Qe.test(e) && Me(e, -128, 127),
  nonNegativeInteger: (e) => /^(?:\+?\d+|-0+)$/.test(e),
  positiveInteger: (e) => /^\+?\d*[1-9]\d*$/.test(e),
  nonPositiveInteger: (e) => /^(?:-\d+|\+?0+)$/.test(e),
  negativeInteger: (e) => /^-\d*[1-9]\d*$/.test(e),
  unsignedLong: (e) => /^\+?\d+$/.test(e),
  unsignedInt: (e) => /^\+?\d+$/.test(e) && Me(e, 0, 4294967295),
  unsignedShort: (e) => /^\+?\d+$/.test(e) && Me(e, 0, 65535),
  unsignedByte: (e) => /^\+?\d+$/.test(e) && Me(e, 0, 255),
  double: (e) => dn.test(e),
  float: (e) => dn.test(e),
  date: (e) => {
    if (!Ne(`${ut}-${Ze}-${pt}${Te}`)(e)) return !1;
    const [, t, n, a] = un.exec(e);
    return Ct(t, n, a);
  },
  time: Ne(`${cn}${Te}`),
  dateTime: (e) => {
    if (!Ne(`${ut}-${Ze}-${pt}T${cn}${Te}`)(e)) return !1;
    const [, t, n, a] = un.exec(e);
    return Ct(t, n, a);
  },
  gYear: (e) => Ne(`${ut}${Te}`)(e) && pn(e),
  gYearMonth: (e) => Ne(`${ut}-${Ze}${Te}`)(e) && pn(e),
  gMonth: Ne(`--${Ze}${Te}`),
  gMonthDay: (e) => Ne(`--${Ze}-${pt}${Te}`)(e) && Ct(null, e.slice(2, 4), e.slice(5, 7)),
  gDay: Ne(`---${pt}${Te}`),
  // Seconds: "1.", ".5" are allowed (XSD's decimal lexical form; xmllint
  // agrees — v0.6.1, "PT.5S" used to be rejected).
  duration: (e) => /^-?P(?:\d+Y)?(?:\d+M)?(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?(?:(?:\d+(?:\.\d*)?|\.\d+)S)?)?$/.test(
    e
  ) && /\d/.test(e) && !e.endsWith("T"),
  language: (e) => /^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$/.test(e),
  NCName: (e) => je.test(e),
  ID: (e) => je.test(e),
  IDREF: (e) => je.test(e),
  ENTITY: (e) => je.test(e),
  Name: (e) => Co.test(e),
  QName: (e) => {
    const t = e.split(":");
    return t.length <= 2 && t.every((n) => je.test(n));
  },
  NMTOKEN: (e) => ln.test(e),
  NMTOKENS: (e) => e !== "" && e.split(" ").every((t) => ln.test(t)),
  // libxml2 DEVIATION (accepted): an empty IDREFS passes xmllint.
  IDREFS: (e) => e === "" || e.split(" ").every((t) => je.test(t)),
  ENTITIES: (e) => e !== "" && e.split(" ").every((t) => je.test(t)),
  hexBinary: (e) => /^(?:[0-9a-fA-F]{2})*$/.test(e)
  // base64Binary: NOT checked — libxml2 accepts strings XSD rejects (and vice
  // versa); no certain answer. anyURI, token, normalizedString, string: any.
}, ia = /* @__PURE__ */ new Set([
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
]), Do = /* @__PURE__ */ new Set(["NMTOKENS", "IDREFS", "ENTITIES"]), Io = /* @__PURE__ */ new Set(["string"]);
function Ne(e) {
  const t = new RegExp(`^${e}$`);
  return (n) => t.test(n);
}
function bt(e, t) {
  if (e === "double" || e === "float") {
    if (t === "INF") return 1 / 0;
    if (t === "-INF") return -1 / 0;
    if (t === "NaN") return NaN;
  }
  return !na.test(t) && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)[eE][+-]?\d+$/.test(t) ? NaN : Number(t);
}
function Me(e, t, n) {
  const a = Number(e);
  return a >= t && a <= n;
}
function oa(e, t) {
  const n = (d) => {
    const u = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(d);
    if (!u || u[2] === "" && (u[3] ?? "") === "") return null;
    const p = u[2].replace(/^0+/, ""), m = (u[3] ?? "").replace(/0+$/, ""), g = p === "" && m === "";
    return { neg: u[1] === "-" && !g, int: p, frac: m };
  }, a = n(e), i = n(t);
  if (!a || !i) return null;
  if (a.neg !== i.neg) return a.neg ? -1 : 1;
  const o = a.neg ? -1 : 1;
  if (a.int.length !== i.int.length) return o * (a.int.length < i.int.length ? -1 : 1);
  if (a.int !== i.int) return o * (a.int < i.int ? -1 : 1);
  const s = Math.max(a.frac.length, i.frac.length), c = a.frac.padEnd(s, "0"), l = i.frac.padEnd(s, "0");
  return c === l ? 0 : o * (c < l ? -1 : 1);
}
const mn = /* @__PURE__ */ new Map(), fn = /* @__PURE__ */ new Map();
function Dt(e) {
  let t = fn.get(e);
  if (t === void 0) {
    const n = (a) => `\\u{${a.toString(16)}}`;
    t = e.split(",").filter((a) => a !== "").map((a) => {
      const [i, o] = a.split("-").map((s) => parseInt(s, 36));
      return o === void 0 ? n(i) : `${n(i)}-${n(o)}`;
    }).join(""), fn.set(e, t);
  }
  return t;
}
function Ro(e) {
  const t = mn.get(e);
  if (t !== void 0) return t;
  const n = Dt(So), a = Dt(Eo), i = {
    d: `[${n}]`,
    D: `[^${n}]`,
    s: "[ \\t\\n\\r]",
    S: "[^ \\t\\n\\r]",
    w: `[^${a}]`,
    W: `[${a}]`
  }, o = {
    d: n,
    s: " \\t\\n\\r",
    W: a
  };
  let s = "", c = !1, l = !0;
  for (let u = 0; u < e.length && l; u++) {
    const p = e[u];
    if (p === "\\") {
      const m = e[u + 1] ?? "";
      if (u++, "iIcC".includes(m) && m !== "")
        l = !1;
      else if (m === "p" || m === "P") {
        const g = /^\{([A-Za-z]+)\}/.exec(e.slice(u + 1)), f = g ? $o[g[1]] : void 0;
        if (!g || f === void 0 || c && m === "P")
          l = !1;
        else {
          const b = Dt(f);
          s += c ? b : m === "p" ? `[${b}]` : `[^${b}]`, u += g[0].length;
        }
      } else c && m in o ? s += o[m] : c && "DSw".includes(m) && m !== "" ? l = !1 : !c && m in i ? s += i[m] : !c && m === "-" ? s += "-" : s += "\\" + m;
    } else c ? (p === "]" ? c = !1 : p === "[" && (l = !1), s += p) : p === "[" ? (c = !0, s += p) : p === "." ? s += "[^\\n\\r]" : p === "^" || p === "$" ? s += "\\" + p : s += p;
  }
  let d = null;
  if (l && !c)
    try {
      d = new RegExp(`^(?:${s})$`, "u");
    } catch {
      d = null;
    }
  return mn.set(e, d), d;
}
function qt(e, t, n) {
  return e === Ue ? Io.has(t) ? n : t === "normalizedString" ? n.replace(/[\t\n\r]/g, " ") : gt(n) : t === "string" ? n : gt(n);
}
function Lo(e, t, n, a) {
  if (e !== Ue) return !0;
  const i = qt(e, t, a), o = aa[t];
  if (o && !o(i)) return !1;
  for (const s of n)
    switch (s.name) {
      case "pattern": {
        const c = Ro(s.value);
        if (c && !c.test(i)) return !1;
        break;
      }
      case "length":
      case "minLength":
      case "maxLength": {
        const c = Number(s.value);
        if (!Number.isFinite(c) || t === "hexBinary" || t === "base64Binary") break;
        const l = Do.has(t) ? i === "" ? 0 : i.split(" ").length : Array.from(i).length;
        if (s.name === "length" && l !== c || s.name === "minLength" && l < c || s.name === "maxLength" && l > c) return !1;
        break;
      }
      case "minInclusive":
      case "maxInclusive":
      case "minExclusive":
      case "maxExclusive": {
        if (!ia.has(t)) break;
        if (t !== "double" && t !== "float") {
          const d = oa(i, gt(s.value));
          if (d === null) break;
          if (s.name === "minInclusive" && d < 0 || s.name === "maxInclusive" && d > 0 || s.name === "minExclusive" && d <= 0 || s.name === "maxExclusive" && d >= 0) return !1;
          break;
        }
        const c = bt(t, i), l = bt(t, gt(s.value));
        if (Number.isNaN(l)) break;
        if ((t === "double" || t === "float") && i === "NaN") return !1;
        if (Number.isNaN(c)) break;
        if (s.name === "minInclusive" && c < l || s.name === "maxInclusive" && c > l || s.name === "minExclusive" && c <= l || s.name === "maxExclusive" && c >= l) return !1;
        break;
      }
    }
  return !0;
}
const jo = /* @__PURE__ */ new Set([
  "dateTime",
  "date",
  "time",
  "gYear",
  "gYearMonth",
  "gMonth",
  "gMonthDay",
  "gDay"
]), hn = /(?:Z|[+-]\d\d:\d\d)$/;
function Oo(e, t, n, a) {
  const i = qt(e, t, n), o = qt(e, t, a);
  if (i === o) return !0;
  if (e !== Ue) return !1;
  const s = aa[t], c = (l) => s ? s(l) : !0;
  if (t === "double" || t === "float")
    return !c(i) || !c(o) ? !1 : i === "NaN" || o === "NaN" ? i === o : bt(t, i) === bt(t, o);
  if (ia.has(t)) return c(i) && c(o) && oa(i, o) === 0;
  if (t === "boolean") {
    const l = (d) => d === "true" || d === "1";
    return c(i) && c(o) && l(i) === l(o);
  }
  if (t === "hexBinary") return c(i) && c(o) && i.toUpperCase() === o.toUpperCase();
  if (t === "base64Binary") return i.replace(/[ \t\n\r]/g, "") === o.replace(/[ \t\n\r]/g, "");
  if (jo.has(t)) {
    if (!c(i) || !c(o)) return !1;
    if (hn.test(i) || hn.test(o) || /(?:^|T)24:/.test(i) || /(?:^|T)24:/.test(o))
      return !0;
    const l = (d) => d.replace(/\.(\d*?)0*$/, (u, p) => p ? `.${p}` : "");
    return l(i) === l(o);
  }
  return t === "duration" || t === "QName" || t === "NOTATION" ? c(i) && c(o) : !1;
}
const Fe = "http://relaxng.org/ns/structure/1.0", qo = "http://www.w3.org/XML/1998/namespace";
function sa(e, t, n) {
  if (e.locate) return e.locate(t, n);
  const a = e(t);
  return a === null ? null : { path: t, text: a };
}
class ue extends Error {
  code;
  files;
  constructor(t, n, a = []) {
    super(n), this.name = "IncludeError", this.code = t, this.files = a;
  }
}
const ra = 2e3;
function He(e) {
  return /<(?:[\w.-]+:)?(?:include|externalRef)\b/.test(e);
}
const gn = (e) => /^[a-z][a-z0-9+.-]*:/i.test(e);
function la(e) {
  try {
    return decodeURIComponent(e);
  } catch {
    return e;
  }
}
function We(e, t) {
  const n = t.trim().split("#")[0];
  if (gn(n)) return n;
  if (gn(e))
    try {
      return new URL(n, e).href;
    } catch {
      return n;
    }
  const a = /[\\/]$/.test(n), i = n.startsWith("/") ? [] : e.split("/").slice(0, -1);
  for (const o of n.split(/[\\/]/)) {
    const s = la(o);
    s === "" || s === "." || (s === ".." && i.length > 0 && i[i.length - 1] !== ".." ? i.pop() : i.push(s));
  }
  return i.join("/") + (a && i.length > 0 ? "/" : "");
}
function pe(e) {
  const t = e.split(/[?#]/)[0].replace(/[\\/]+$/, "");
  return la(t.split(/[\\/]/).pop() ?? t);
}
function at(e, t) {
  const n = [];
  for (let i = e; i; i = i.parentElement) {
    const o = i.getAttributeNS(qo, "base");
    o && n.unshift(o);
  }
  let a = t;
  for (const i of n) a = We(a, i);
  return a;
}
function Pt(e) {
  const t = [];
  for (let n = 0; n < e.children.length; n++)
    e.children[n].namespaceURI === Fe && t.push(e.children[n]);
  return t;
}
function Po(e, t) {
  const n = [], a = (i) => {
    for (const o of Pt(i))
      o.localName === "include" || o.localName === "externalRef" ? (n.push({
        el: o,
        kind: o.localName,
        path: We(at(o, t), o.getAttribute("href") ?? "")
      }), o.localName === "include" && a(o)) : a(o);
  };
  return e.namespaceURI === Fe && (e.localName === "include" || e.localName === "externalRef") && n.push({
    el: e,
    kind: e.localName,
    path: We(at(e, t), e.getAttribute("href") ?? "")
  }), a(e), n;
}
function zt(e, t) {
  const n = ot().parseXml(e);
  if (n.getElementsByTagName("parsererror").length > 0)
    throw new ue("not-well-formed", `${pe(t)} is not well-formed XML`, [
      t
    ]);
  return n;
}
function ca(e, t, n) {
  const a = [], i = [], o = /* @__PURE__ */ new Set([e]), s = /* @__PURE__ */ new Set(), c = [
    { path: e, id: e, text: t }
  ];
  let l = 0;
  for (; c.length > 0; ) {
    const { path: d, id: u, text: p } = c.shift();
    if (++l > ra)
      throw new ue("too-many", "The schema includes too many files", [d]);
    if (!He(p)) continue;
    let m;
    try {
      m = zt(p, d);
    } catch {
      continue;
    }
    for (const g of Po(m.documentElement, d)) {
      const f = sa(n, g.path, u);
      if (f === null) {
        s.has(g.path) || i.push(g.path), s.add(g.path);
        continue;
      }
      o.has(f.path) || (o.add(f.path), a.push(g.path), c.push({ path: g.path, id: f.path, text: f.text }));
    }
  }
  return { found: a, missing: i };
}
function Wt(e, t, n) {
  if (!He(e)) return e;
  const { found: a, missing: i } = ca(t, e, n);
  if (a.length === 0 && i.length === 0) return e;
  if (i.length > 0)
    throw new ue(
      "missing",
      `Missing schema file${i.length === 1 ? "" : "s"}: ${i.map(pe).join(", ")}`,
      i
    );
  const o = zt(e, t);
  let s = 0;
  const c = (b, x) => {
    const S = sa(n, b, x[x.length - 1] ?? null);
    if (S === null)
      throw new ue("missing", `Missing schema file: ${pe(b)}`, [b]);
    if (x.includes(S.path))
      throw new ue(
        "cycle",
        `Include cycle: ${[...x.slice(x.indexOf(S.path)), S.path].map(pe).join(" → ")}`,
        [b]
      );
    if (++s > ra)
      throw new ue("too-many", "The schema includes too many files", [b]);
    const D = zt(S.text, b).documentElement;
    if (D.namespaceURI !== Fe)
      throw new ue("not-pattern", `${pe(b)} is not a RELAX NG 1.0 schema`, [
        b
      ]);
    return { root: D, id: S.path };
  }, l = (b, x, S) => {
    for (const D of Pt(b))
      D.localName === "externalRef" ? p(D, x, S) : D.localName === "include" ? g(D, x, S) : l(D, x, S);
  }, d = (b, x) => {
    const { root: S, id: D } = c(b, x);
    if (S.localName === "include" || S.localName === "externalRef")
      throw new ue(
        "not-pattern",
        `${pe(b)}: a schema file cannot consist of a single <${S.localName}>`,
        [b]
      );
    return l(S, b, [...x, D]), S;
  }, u = (b) => {
    b.hasAttribute("datatypeLibrary") || b.setAttribute("datatypeLibrary", "");
  }, p = (b, x, S) => {
    const D = We(at(b, x), b.getAttribute("href") ?? ""), T = d(D, S);
    u(T), !T.hasAttribute("ns") && b.hasAttribute("ns") && T.setAttribute("ns", b.getAttribute("ns") ?? ""), b.replaceWith(b.ownerDocument.importNode(T, !0));
  }, m = (b, x = []) => {
    for (const S of Pt(b))
      S.localName === "start" || S.localName === "define" ? x.push(S) : S.localName === "div" && m(S, x);
    return x;
  }, g = (b, x, S) => {
    l(b, x, S);
    const D = We(at(b, x), b.getAttribute("href") ?? ""), T = d(D, S);
    if (T.localName !== "grammar")
      throw new ue(
        "not-grammar",
        `${pe(D)} is included but is not a <grammar>`,
        [D]
      );
    const M = m(b), z = m(T);
    if (M.some((v) => v.localName === "start")) {
      const v = z.filter((L) => L.localName === "start");
      if (v.length === 0)
        throw new ue(
          "start-override",
          `The <include> of ${pe(D)} replaces <start>, but that file has no <start>`,
          [D]
        );
      for (const L of v) L.remove();
    }
    const _ = new Set(
      M.filter((v) => v.localName === "define").map((v) => v.getAttribute("name")?.trim() ?? "")
    );
    for (const v of _) {
      const L = z.filter(
        (y) => y.localName === "define" && y.getAttribute("name")?.trim() === v
      );
      if (L.length === 0)
        throw new ue(
          "override",
          `The <include> of ${pe(D)} replaces the definition "${v}", which that file does not define`,
          [D]
        );
      for (const y of L) y.remove();
    }
    const C = b.ownerDocument, A = C.createElementNS(Fe, "div");
    for (const v of Array.from(b.attributes))
      v.namespaceURI === null && v.localName === "href" || A.setAttributeNS(v.namespaceURI, v.name, v.value);
    const k = C.createElementNS(Fe, "div");
    for (const v of Array.from(T.attributes))
      k.setAttributeNS(v.namespaceURI, v.name, v.value);
    k.hasAttribute("datatypeLibrary") || k.setAttribute("datatypeLibrary", "");
    for (const v of Array.from(T.childNodes)) k.appendChild(C.importNode(v, !0));
    for (A.appendChild(k); b.firstChild; ) A.appendChild(b.firstChild);
    b.replaceWith(A);
  }, f = o.documentElement;
  if (f.namespaceURI === Fe && f.localName === "externalRef") {
    const b = We(at(f, t), f.getAttribute("href") ?? ""), x = d(b, [t]);
    u(x), !x.hasAttribute("ns") && f.hasAttribute("ns") && x.setAttribute("ns", f.getAttribute("ns") ?? "");
    const S = o.importNode(x, !0);
    o.replaceChild(S, f);
  } else
    l(f, t, [t]);
  return ot().serializeXml(o);
}
function zo(e) {
  const t = new Map(e.map((a) => [a.path, a])), n = (a, i) => {
    const o = t.get(a);
    if (o !== void 0) return o;
    const s = pe(a), c = e.filter((d) => d.path !== i);
    let l = c.filter((d) => pe(d.path) === s);
    return l.length === 0 && (l = c.filter((d) => pe(d.path).toLowerCase() === s.toLowerCase())), l.length === 1 ? l[0] : null;
  };
  return Object.assign((a) => n(a, null)?.text ?? null, { locate: n });
}
function Mo(e) {
  const t = new Map(e.map((n) => [n.path, n]));
  return Object.assign((n) => t.get(n)?.text ?? null, {
    locate: (n) => t.get(n) ?? null
  });
}
function me(e, t, n) {
  switch (e.t) {
    case "name":
      return e.local === n && e.ns === t;
    case "any":
      return !(e.except && me(e.except, t, n));
    case "ns":
      return e.ns === t && !(e.except && me(e.except, t, n));
    case "choice":
      return me(e.a, t, n) || me(e.b, t, n);
  }
}
function it(e, t = []) {
  switch (e.t) {
    case "name":
      t.includes(e.local) || t.push(e.local);
      break;
    case "choice":
      it(e.a, t), it(e.b, t);
      break;
    default:
      t.includes("*") || t.push("*");
  }
  return t;
}
function tt(e) {
  switch (e.t) {
    case "name":
      return `n{${e.ns}}${e.local}`;
    case "any":
      return `a(${e.except ? tt(e.except) : ""})`;
    case "ns":
      return `s{${e.ns}}(${e.except ? tt(e.except) : ""})`;
    case "choice":
      return `c(${tt(e.a)}|${tt(e.b)})`;
  }
}
class _o {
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
          for (const c of s.alts) i(c);
        else n.has(s.id) || (n.add(s.id), a.push(s));
    };
    for (const s of t) i(s);
    if (a.length === 0) return this.notAllowed;
    if (a.length === 1) return a[0];
    a.sort((s, c) => s.id - c.id);
    const o = "C" + a.map((s) => s.id).join(",");
    return this.intern(o, (s) => ({
      t: "choice",
      id: s,
      alts: a,
      nullable: a.some((c) => c.nullable)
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
    return n.t === "notAllowed" ? n : this.intern(`@${tt(t)}=${n.id}`, (a) => ({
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
    const o = `D${t}\0${n}\0${a.map((s) => `${s.name}=${s.value}`).join("\0")}\0${i ? i.id : ""}`;
    return this.intern(o, (s) => ({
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
const Be = "http://relaxng.org/ns/structure/1.0", Bo = "http://www.w3.org/XML/1998/namespace";
class ge extends Error {
  constructor(t) {
    super(t), this.name = "GrammarUnsupportedError";
  }
}
class bn {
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
    const o = this.defines.get(t);
    if (!o) throw new ge(`Reference to undefined pattern "${t}"`);
    if (this.inProgress.has(t)) return a;
    this.inProgress.add(t);
    try {
      const s = n(o, this);
      return this.compiled.set(t, s), s;
    } finally {
      this.inProgress.delete(t);
    }
  }
}
function Ae(e) {
  const t = [];
  for (let n = 0; n < e.children.length; n++)
    e.children[n].namespaceURI === Be && t.push(e.children[n]);
  return t;
}
function Je(e, t) {
  for (let n = e; n; n = n.parentElement)
    if (n.hasAttribute(t)) return n.getAttribute(t);
  return null;
}
const Xo = (e) => e.localName === "name" || e.localName === "anyName" || e.localName === "nsName" || e.localName === "choice";
function xn(e, t = {}) {
  const n = t.resolve && He(e) ? Wt(e, t.path ?? "schema.rng", t.resolve) : e, a = xe(n);
  if (ke(a)) throw new ge("Schema is not well-formed XML");
  const i = a.documentElement;
  if (i.namespaceURI !== Be) throw new ge("Not a RELAX NG 1.0 schema");
  if (a.getElementsByTagNameNS(Be, "include").length > 0 || a.getElementsByTagNameNS(Be, "externalRef").length > 0)
    throw new ge("Schema refers to other files (<include>/<externalRef>)");
  const o = new _o(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = new bn(null), d = (C, A) => {
    let k = s.get(C);
    if (k) return k;
    k = new bn(A), s.set(C, k);
    const v = (L) => {
      for (const y of Ae(L))
        if (y.localName === "define") {
          const j = y.getAttribute("name")?.trim();
          if (!j) continue;
          const F = k.defines.get(j);
          F ? F.push(y) : k.defines.set(j, [y]);
        } else y.localName === "start" ? k.starts.push(y) : y.localName === "div" && v(y);
    };
    return v(C), k;
  }, u = (C) => {
    const A = [];
    for (let v = C.parentElement; v; v = v.parentElement)
      v.namespaceURI === Be && v.localName === "grammar" && A.unshift(v);
    let k = l;
    for (const v of A) k = d(v, k === l ? null : k);
    return k;
  }, p = (C, A, k) => {
    const v = A.indexOf(":");
    if (v === -1) return { ns: k, local: A };
    const L = A.slice(0, v);
    return { ns: L === "xml" ? Bo : C.lookupNamespaceURI(L) ?? "", local: A.slice(v + 1) };
  }, m = (C) => {
    switch (C.localName) {
      case "name": {
        const { ns: A, local: k } = p(
          C,
          (C.textContent ?? "").trim(),
          Je(C, "ns") ?? ""
        );
        return { t: "name", ns: A, local: k };
      }
      case "anyName":
        return { t: "any", except: g(C) };
      case "nsName":
        return { t: "ns", ns: Je(C, "ns") ?? "", except: g(C) };
      case "choice": {
        const A = Ae(C).map(m);
        if (A.length === 0) throw new ge("Empty name-class <choice>");
        return A.reduce((k, v) => ({ t: "choice", a: k, b: v }));
      }
      default:
        throw new ge(`Unexpected <${C.localName}> in a name class`);
    }
  }, g = (C) => {
    const A = Ae(C).find((v) => v.localName === "except");
    if (!A) return null;
    const k = Ae(A).map(m);
    return k.length === 0 ? null : k.reduce((v, L) => ({ t: "choice", a: v, b: L }));
  }, f = (C, A) => {
    const k = Ae(C), v = C.getAttribute("name");
    if (v !== null) {
      const L = A ? C.getAttribute("ns") ?? "" : Je(C, "ns") ?? "", { ns: y, local: j } = p(C, v.trim(), L);
      return { nc: { t: "name", ns: y, local: j }, content: k };
    }
    if (k.length === 0 || !Xo(k[0]))
      throw new ge(`<${C.localName}> without a name`);
    return { nc: m(k[0]), content: k.slice(1) };
  }, b = (C, A) => C.map((k) => T(k, A)).reduce((k, v) => o.group(k, v), o.empty), x = (C, A) => {
    const k = C.map((L) => b(Ae(L), A));
    return k.length === 1 ? k[0] : (C.map((L) => L.getAttribute("combine")).find((L) => L) ?? "choice") === "interleave" ? k.reduce((L, y) => o.interleave(L, y)) : o.choiceOf(k);
  }, S = (C, A) => {
    let k = c.get(C);
    if (!k) {
      const { nc: v, content: L } = f(C, !1);
      k = o.element(v, () => b(L, A)), c.set(C, k);
    }
    return k;
  }, D = (C) => {
    if (C.starts.length === 0) throw new ge("Grammar has no <start>");
    return x(C.starts, C);
  };
  function T(C, A) {
    const k = () => Ae(C);
    switch (C.localName) {
      case "element":
        return S(C, A);
      case "attribute": {
        const { nc: v, content: L } = f(C, !0);
        return o.attribute(v, L.length === 0 ? o.text : b(L, A));
      }
      case "group":
      case "div":
        return b(k(), A);
      case "interleave":
        return k().map((v) => T(v, A)).reduce((v, L) => o.interleave(v, L), o.empty);
      case "choice":
        return o.choiceOf(k().map((v) => T(v, A)));
      case "optional":
        return o.optional(b(k(), A));
      case "zeroOrMore":
        return o.zeroOrMore(b(k(), A));
      case "oneOrMore":
        return o.oneOrMore(b(k(), A));
      case "list":
        return o.list(b(k(), A));
      case "mixed":
        return o.interleave(b(k(), A), o.text);
      case "ref": {
        const v = C.getAttribute("name")?.trim() ?? "";
        return A.ref(v, x, o.notAllowed);
      }
      case "parentRef": {
        if (!A.parent)
          throw new ge("<parentRef> outside a nested grammar");
        const v = C.getAttribute("name")?.trim() ?? "";
        return A.parent.ref(v, x, o.notAllowed);
      }
      case "empty":
        return o.empty;
      case "text":
        return o.text;
      case "notAllowed":
        return o.notAllowed;
      case "value": {
        const v = C.getAttribute("type")?.trim(), L = v ? Je(C, "datatypeLibrary") ?? "" : "";
        return o.value(L, v ?? "token", C.textContent ?? "");
      }
      case "data": {
        const v = [];
        let L = null;
        for (const y of k())
          y.localName === "param" ? v.push({
            name: y.getAttribute("name")?.trim() ?? "",
            value: y.textContent ?? ""
          }) : y.localName === "except" && (L = o.choiceOf(Ae(y).map((j) => T(j, A))));
        return o.data(
          Je(C, "datatypeLibrary") ?? "",
          C.getAttribute("type")?.trim() ?? "token",
          v,
          L
        );
      }
      case "grammar":
        return D(d(C, A === l ? null : A));
      default:
        throw new ge(`Unsupported RELAX NG construct <${C.localName}>`);
    }
  }
  const M = i.localName === "grammar" ? D(d(i, null)) : T(i, l);
  let z = null;
  return { builder: o, start: M, elementsNamed: (C) => {
    if (!z) {
      z = /* @__PURE__ */ new Map();
      const A = a.getElementsByTagNameNS(Be, "element");
      for (let k = 0; k < A.length; k++) {
        let v;
        try {
          v = S(A[k], u(A[k]));
        } catch {
          continue;
        }
        const L = [];
        Mt(v.nc, L);
        for (const y of L) {
          const j = z.get(y);
          j ? j.push(v) : z.set(y, [v]);
        }
      }
    }
    return z.get(C) ?? [];
  } };
}
function Mt(e, t) {
  e.t === "name" ? t.includes(e.local) || t.push(e.local) : e.t === "choice" && (Mt(e.a, t), Mt(e.b, t));
}
const wn = "http://relaxng.org/ns/compatibility/datatypes/1.0", yn = /* @__PURE__ */ new Set(["ID", "IDREF", "IDREFS"]), Fo = (e) => /^[ \t\n\r]*$/.test(e);
class Go {
  constructor(t) {
    this.b = t;
  }
  // ─── start tag ────────────────────────────────────────────────────────────
  startTagOpen(t, n, a, i = !1) {
    const o = `{${n}}${a}`, s = i ? t.stoR ??= /* @__PURE__ */ new Map() : t.sto ??= /* @__PURE__ */ new Map();
    let c = s.get(o);
    return c || (c = this.computeStartTagOpen(t, n, a, i), s.set(o, c)), c;
  }
  computeStartTagOpen(t, n, a, i) {
    const o = this.b;
    switch (t.t) {
      case "choice":
        return o.choiceOf(t.alts.map((s) => this.startTagOpen(s, n, a, i)));
      case "element":
        return me(t.nc, n, a) ? o.after(t.content(), o.empty) : o.notAllowed;
      case "interleave": {
        const { a: s, b: c } = t;
        return o.choice(
          this.applyAfter((l) => o.interleave(l, c), this.startTagOpen(s, n, a, i)),
          this.applyAfter((l) => o.interleave(s, l), this.startTagOpen(c, n, a, i))
        );
      }
      case "oneOrMore": {
        const s = o.optional(t);
        return this.applyAfter((c) => o.group(c, s), this.startTagOpen(t.p, n, a, i));
      }
      case "group": {
        const { a: s, b: c } = t, l = this.applyAfter(
          (d) => o.group(d, c),
          this.startTagOpen(s, n, a, i)
        );
        return s.nullable || i ? o.choice(l, this.startTagOpen(c, n, a, i)) : l;
      }
      case "after": {
        const s = t.b;
        return this.applyAfter((c) => o.after(c, s), this.startTagOpen(t.a, n, a, i));
      }
      default:
        return o.notAllowed;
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
    const o = `{${n}}${a}`, s = this.attributeLeaves(t, n, a);
    let c = o, l = null;
    if (i !== null && s.length > 0) {
      l = /* @__PURE__ */ new Set();
      let p = "";
      for (const m of s) {
        const g = this.valueMatches(m.p, i);
        g && l.add(m), p += g ? "1" : "0";
      }
      l.size < s.length ? c = `${o}=${p}` : l = null;
    }
    const d = t.att?.get(c);
    if (d) return d;
    const u = this.computeAttribute(t, n, a, l, /* @__PURE__ */ new Map());
    return (t.att ??= /* @__PURE__ */ new Map()).set(c, u), u;
  }
  /** Attribute declarations under `p` whose name class contains the name. Memoized. */
  attributeLeaves(t, n, a) {
    const i = `{${n}}${a}`, o = t.attLeaves?.get(i);
    if (o) return o;
    const s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = (u) => {
      if (!c.has(u.id))
        switch (c.add(u.id), u.t) {
          case "after":
            l(u.a);
            break;
          case "choice":
            for (const p of u.alts) l(p);
            break;
          case "group":
          case "interleave":
            l(u.a), l(u.b);
            break;
          case "oneOrMore":
            l(u.p);
            break;
          case "attribute":
            me(u.nc, n, a) && s.add(u);
            break;
        }
    };
    l(t);
    const d = [...s].sort((u, p) => u.id - p.id);
    return (t.attLeaves ??= /* @__PURE__ */ new Map()).set(i, d), d;
  }
  /**
   * `accepts`: the matching declarations that accept the value; null = all of
   * them (also the name-only probe). `local` memo: per call, so it never
   * outlives the value.
   */
  computeAttribute(t, n, a, i, o) {
    const s = o.get(t);
    if (s) return s;
    const c = this.b, l = (u) => this.computeAttribute(u, n, a, i, o);
    let d;
    switch (t.t) {
      case "after":
        d = c.after(l(t.a), t.b);
        break;
      case "choice":
        d = c.choiceOf(t.alts.map(l));
        break;
      case "group":
        d = c.choice(c.group(l(t.a), t.b), c.group(t.a, l(t.b)));
        break;
      case "interleave":
        d = c.choice(c.interleave(l(t.a), t.b), c.interleave(t.a, l(t.b)));
        break;
      case "oneOrMore":
        d = c.group(l(t.p), c.optional(t));
        break;
      case "attribute":
        d = me(t.nc, n, a) && (i === null || i.has(t)) ? c.empty : c.notAllowed;
        break;
      default:
        d = c.notAllowed;
    }
    return o.set(t, d), d;
  }
  valueMatches(t, n) {
    return t.nullable && Fo(n) || this.text(t, n).nullable;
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
        return Oo(t.lib, t.type, t.value, n) ? a.empty : a.notAllowed;
      case "data":
        return Lo(t.lib, t.type, t.params, n) && !(t.except && this.text(t.except, n).nullable) ? a.empty : a.notAllowed;
      case "list": {
        let i = t.p;
        for (const o of n.split(/[ \t\n\r]+/))
          if (o !== "" && (i = this.text(i, o), i.t === "notAllowed"))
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
    let o;
    switch (t.t) {
      case "choice":
        o = i.choiceOf(t.alts.map((s) => this.endTag(s, n)));
        break;
      case "after":
        o = t.a.nullable || n ? t.b : i.notAllowed;
        break;
      default:
        o = i.notAllowed;
    }
    return n ? t.endR = o : t.end = o, o;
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
        it(t.nc, n);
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
        it(t.nc, n);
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
        it(t.nc, n);
        break;
    }
    return n;
  }
  /**
   * ID-type of an attribute of this name here, from every attribute
   * declaration that can match it (see IdKind). Memoized.
   */
  attributeIdKind(t, n, a) {
    const i = `{${n}}${a}`, o = t.idk?.get(i);
    if (o) return o;
    const s = /* @__PURE__ */ new Set();
    this.collectIdKinds(t, n, a, s, /* @__PURE__ */ new Set());
    let c = "none";
    return s.size === 1 && yn.has([...s][0]) ? c = [...s][0] : (s.has("ID") || s.has("maybeID")) && (c = "maybeID"), (t.idk ??= /* @__PURE__ */ new Map()).set(i, c), c;
  }
  collectIdKinds(t, n, a, i, o) {
    if (!o.has(t.id))
      switch (o.add(t.id), t.t) {
        case "after":
          this.collectIdKinds(t.a, n, a, i, o);
          break;
        case "choice":
          for (const s of t.alts) this.collectIdKinds(s, n, a, i, o);
          break;
        case "group":
        case "interleave":
          this.collectIdKinds(t.a, n, a, i, o), this.collectIdKinds(t.b, n, a, i, o);
          break;
        case "oneOrMore":
          this.collectIdKinds(t.p, n, a, i, o);
          break;
        case "attribute": {
          if (!me(t.nc, n, a)) break;
          const s = t.p, c = t.nc.t === "name" && s.t === "data" && (s.lib === Ue || s.lib === wn) && yn.has(s.type) && s.params.length === 0 && s.except === null;
          i.add(c ? s.type : this.hasIdData(s) ? "maybeID" : "other");
          break;
        }
      }
  }
  /**
   * URI-type of an attribute of this name here (see UriKind): from every
   * attribute declaration that can match it. Memoized. v0.8.0.
   */
  attributeUriKind(t, n, a) {
    const i = `{${n}}${a}`, o = t.urk?.get(i);
    if (o) return o;
    const s = /* @__PURE__ */ new Set();
    this.collectUriKinds(t, n, a, s, /* @__PURE__ */ new Set());
    const c = s.size === 1 ? [...s][0] : "none";
    return (t.urk ??= /* @__PURE__ */ new Map()).set(i, c), c;
  }
  collectUriKinds(t, n, a, i, o) {
    if (!o.has(t.id))
      switch (o.add(t.id), t.t) {
        case "after":
          this.collectUriKinds(t.a, n, a, i, o);
          break;
        case "choice":
          for (const s of t.alts) this.collectUriKinds(s, n, a, i, o);
          break;
        case "group":
        case "interleave":
          this.collectUriKinds(t.a, n, a, i, o), this.collectUriKinds(t.b, n, a, i, o);
          break;
        case "oneOrMore":
          this.collectUriKinds(t.p, n, a, i, o);
          break;
        case "attribute":
          me(t.nc, n, a) && i.add(this.uriValueKind(t.p));
          break;
      }
  }
  /** 'uri' / 'uris' / 'none' for an attribute VALUE pattern. */
  uriValueKind(t) {
    const n = (a) => a.t === "data" && a.lib === Ue && a.type === "anyURI";
    if (n(t)) return "uri";
    if (t.t === "choice") {
      const a = new Set(t.alts.map((i) => this.uriValueKind(i)));
      return a.size === 1 ? [...a][0] : "none";
    }
    if (t.t === "list") {
      let a = 0;
      const i = (o, s) => {
        if (s.has(o.id)) return !0;
        switch (s.add(o.id), o.t) {
          case "data":
            return a++, n(o);
          case "empty":
            return !0;
          case "choice":
            return o.alts.every((c) => i(c, s));
          case "group":
          case "interleave":
            return i(o.a, s) && i(o.b, s);
          case "oneOrMore":
            return i(o.p, s);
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
        return (t.lib === Ue || t.lib === wn) && t.type === "ID";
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
  attributeValues(t, n, a, i = [], o = /* @__PURE__ */ new Set()) {
    if (o.has(t.id)) return i;
    switch (o.add(t.id), t.t) {
      case "after":
        this.attributeValues(t.a, n, a, i, o);
        break;
      case "choice":
        for (const s of t.alts) this.attributeValues(s, n, a, i, o);
        break;
      case "group":
      case "interleave":
        this.attributeValues(t.a, n, a, i, o), this.attributeValues(t.b, n, a, i, o);
        break;
      case "oneOrMore":
        this.attributeValues(t.p, n, a, i, o);
        break;
      case "attribute":
        me(t.nc, n, a) && this.collectValues(t.p, i, /* @__PURE__ */ new Set());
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
const da = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
function Uo(e) {
  return e.includes("&#") ? e.replace(/&#(x[0-9a-fA-F]+|\d+);/g, (t, n) => {
    const a = n[0] === "x" ? parseInt(n.slice(1), 16) : parseInt(n, 10);
    try {
      return String.fromCodePoint(a);
    } catch {
      return t;
    }
  }) : e;
}
function Wo(e) {
  const t = /* @__PURE__ */ new Map();
  let n = !1;
  const a = e.replace(/<!--[\s\S]*?-->/g, " ").replace(/<\?[\s\S]*?\?>/g, " "), i = /<!ENTITY\s+(%\s+)?([^\s%;"'<>]+)\s+("([^"]*)"|'([^']*)'|[^>]*?)\s*>/g;
  let o;
  for (; (o = i.exec(a)) !== null; ) {
    if (o[1]) continue;
    const s = o[2];
    if (t.has(s)) continue;
    const c = o[4] ?? o[5];
    if (c === void 0) {
      t.set(s, null);
      continue;
    }
    const l = Uo(c.replace(/\r\n?/g, `
`));
    t.set(s, /[<&%]/.test(l) || /%[^\s;]+;/.test(c) ? null : l);
  }
  return /%[^\s;"'<>]+;/.test(a.replace(/"[^"]*"|'[^']*'/g, "")) && (n = !0), { entities: t, usesParameterEntities: n };
}
function Vo(e) {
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
      const o = Ho(e, a + 1);
      return e.slice(a + 1, o);
    } else if (i === ">")
      return null;
  }
  return null;
}
function Ho(e, t) {
  let n = "";
  for (let a = t; a < e.length; a++) {
    const i = e[a];
    if (n)
      i === n && (n = "");
    else if (e.startsWith("<!--", a)) {
      const o = e.indexOf("-->", a + 4);
      a = o === -1 ? e.length : o + 2;
    } else if (i === '"' || i === "'")
      n = i;
    else if (i === "]")
      return a;
  }
  return e.length;
}
function Yo(e) {
  const t = e.includes("<!ENTITY") ? Vo(e) : null, { entities: n, usesParameterEntities: a } = t ? Wo(t) : { entities: /* @__PURE__ */ new Map(), usesParameterEntities: !1 }, i = [], o = {
    unresolved: !1,
    decode(s, c = !1) {
      return s.includes("&") ? s.replace(/&(#x[0-9a-fA-F]+|#\d+|[^\s&;#<>"']+);/g, (l, d) => {
        if (d[0] === "#") {
          const m = d[1] === "x" ? parseInt(d.slice(2), 16) : parseInt(d.slice(1), 10);
          try {
            return String.fromCodePoint(m);
          } catch {
            return l;
          }
        }
        const u = da[d];
        if (u !== void 0) return u;
        const p = a ? void 0 : n.get(d);
        return typeof p == "string" ? c ? p.replace(/[\t\n\r]/g, " ") : p : (o.unresolved = !0, i.includes(d) || i.push(d), l);
      }) : s;
    },
    unresolvedNames: i
  };
  return o;
}
function Ko(e) {
  if (!e.includes("&")) return !1;
  const t = e.replace(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->/g, "");
  for (const n of t.matchAll(/&([^\s&;#<>"']+);/g))
    if (da[n[1]] === void 0) return !0;
  return !1;
}
function ua(e, t = "cannot be expanded here (declared outside the document, or containing markup)") {
  const n = e.slice(0, 5).map((a) => `&${a};`).join(", ");
  return `Limited checking: the entit${e.length === 1 ? "y" : "ies"} ${n}${e.length > 5 ? ", …" : ""} ${t} — the document was checked for well-formedness only, not against the schema`;
}
const Zo = "http://www.w3.org/XML/1998/namespace", _e = 1e3;
let pa = null;
function Qo(e) {
  pa = e;
}
const vn = (e) => /^[ \t\n\r]*$/.test(e);
function kn(e, t = 8) {
  return e.slice(0, t).map((a) => a === "*" ? "any element" : `<${a}>`).join(", ") + (e.length > t ? `, … (${e.length - t} more)` : "");
}
function Jo(e, t, n = {}) {
  const a = n.references === !0, i = [], o = [], s = t.builder, c = new Go(s), l = pa?.(), d = Yo(e), u = [0];
  for (let w = 0; w < e.length; w++) e.charCodeAt(w) === 10 && u.push(w + 1);
  const p = (w) => {
    let E = 0, $ = u.length - 1;
    for (; E < $; ) {
      const I = E + $ + 1 >> 1;
      u[I] <= w ? E = I : $ = I - 1;
    }
    return { line: E + 1, column: w - u[E] + 1 };
  };
  let m = -1;
  const g = (w, E, $, I) => {
    const { line: P, column: K } = p(w);
    i.push({
      message: $,
      line: P,
      column: K,
      endColumn: K + Math.max(1, E),
      severity: "error",
      ...I()
    }), o.push(w);
  }, f = (w, E, $, I) => {
    if (m === -1) {
      if (i.length >= _e) {
        m = w;
        return;
      }
      g(w, E, $, I);
    }
  }, b = (w, E, $, I) => {
    (m === -1 || w < m) && g(w, E, $, I);
  };
  let x = t.start;
  const S = [], D = [], T = [], M = /* @__PURE__ */ new Set(), z = [], _ = [], C = /* @__PURE__ */ new Set(), A = (w) => w.split(/[ \t\n\r]+/).filter((E) => E !== ""), k = (w) => w.replace(/^[ \t\n\r]+|[ \t\n\r]+$/g, ""), v = () => S[S.length - 1], L = (w) => {
    if (w === "xml") return Zo;
    for (let E = S.length - 1; E >= 0; E--) {
      const $ = S[E].ns?.get(w);
      if ($ !== void 0) return $;
    }
    return "";
  }, y = (w) => ({
    element: w.name,
    ...w.parent === void 0 ? {} : { parent: w.parent }
  }), j = (w) => v() === w ? S : [...S, w], F = (w, E) => {
    const $ = w.text;
    if (w.text = "", w.textSolid = !1, x === null) return;
    if ($ === "") {
      E && !w.hadChild && c.dataPossible(x) && (x = s.choice(x, c.text(x, "")));
      return;
    }
    const I = vn($);
    if (c.dataPossible(x)) {
      const re = c.text(x, $);
      if (I)
        x = s.choice(x, re);
      else if (re.t === "notAllowed") {
        const de = c.mixedText(x);
        if (de.t !== "notAllowed")
          x = de;
        else {
          w.contentError = !0;
          const H = $.trim().replace(/\s+/g, " "), te = x;
          f(
            w.textOffset,
            Math.min(H.length, 40),
            `"${H.length > 40 ? H.slice(0, 40) + "…" : H}" is not a valid value for <${w.name}>`,
            () => ({
              code: "invalid-text",
              ...y(w),
              value: H,
              ...l?.textValues(te)
            })
          );
        }
      } else
        x = re;
      return;
    }
    if (I) return;
    const P = x, K = c.mixedText(P);
    K.t === "notAllowed" ? (w.contentError = !0, f(
      w.textOffset,
      Math.min($.trim().length, 40),
      `Text is not allowed in <${w.name}>`,
      () => ({
        code: "text-not-allowed",
        ...y(w),
        value: $.trim().replace(/\s+/g, " "),
        ...l?.expectedElements(P, j(w))
      })
    )) : x = K;
  }, G = (w, E, $) => {
    if (E.length === 0) return !0;
    for (const I of E) {
      if (I === "*") continue;
      const P = c.startTagOpen(w, $, I);
      if (P.t === "notAllowed") continue;
      const K = c.endTag(c.startTagClose(P, !0), !0);
      if (K.t !== "notAllowed" && c.endTag(K).t !== "notAllowed") return !0;
    }
    return !1;
  }, U = () => {
    const w = S.pop();
    F(w, !0);
    let E = null;
    if (x !== null) {
      const $ = x;
      if (E = c.endTag(x), E.t === "notAllowed") {
        const I = c.requiredElements(x);
        w.contentError && G(x, I, w.elementNs) || f(
          w.nameOffset,
          w.name.length,
          I.length > 0 ? `<${w.name}> is incomplete: missing ${kn(I)}` : `<${w.name}> is incomplete: required content is missing`,
          () => ({
            code: "incomplete-content",
            ...y(w),
            ...l?.missingElements($, j(w)),
            ...l?.expectedElements($, j(w))
          })
        ), E = c.endTag(x, !0);
      }
    }
    x = w.restore !== void 0 ? w.restore : E;
  }, B = e.length;
  let O = 0;
  for (; O < B; ) {
    const w = e.indexOf("<", O), E = w === -1 ? B : w;
    if (E > O) {
      const N = v();
      if (N) {
        const q = e.slice(O, E);
        if (!N.textSolid) {
          const R = q.search(/[^ \t\n\r]/);
          R !== -1 && (N.textSolid = !0), (R !== -1 || N.text === "") && (N.textOffset = O + (R === -1 ? 0 : R));
        }
        N.text += d.decode(q);
      }
    }
    if (w === -1) break;
    if (O = w, e.startsWith("<!--", O)) {
      const N = e.indexOf("-->", O + 4);
      O = N === -1 ? B : N + 3;
      continue;
    }
    if (e.startsWith("<![CDATA[", O)) {
      const N = e.indexOf("]]>", O + 9), q = v();
      if (q) {
        const R = e.slice(O + 9, N === -1 ? B : N);
        q.textSolid || (q.textOffset = O + 9, vn(R) || (q.textSolid = !0)), q.text += R;
      }
      O = N === -1 ? B : N + 3;
      continue;
    }
    if (e.startsWith("<?", O)) {
      const N = e.indexOf("?>", O + 2);
      O = N === -1 ? B : N + 2;
      continue;
    }
    if (e.startsWith("<!", O)) {
      let N = 0, q = O + 2;
      for (; q < B; q++) {
        const R = e[q];
        if (R === "[") N++;
        else if (R === "]") N--;
        else if (R === ">" && N <= 0) break;
      }
      O = q + 1;
      continue;
    }
    if (e[O + 1] === "/") {
      const N = e.indexOf(">", O);
      S.length > 0 && U(), O = N === -1 ? B : N + 1;
      continue;
    }
    let $ = O + 1;
    for (; $ < B && !/[\s/>]/.test(e[$]); ) $++;
    const I = e.slice(O + 1, $), P = O + 1, K = [];
    let re = null, de = !1;
    for (; ; ) {
      for (; $ < B && /\s/.test(e[$]); ) $++;
      if ($ >= B) break;
      if (e[$] === ">") {
        $++;
        break;
      }
      if (e[$] === "/") {
        de = !0, $ = e.indexOf(">", $), $ = $ === -1 ? B : $ + 1;
        break;
      }
      const N = $;
      for (; $ < B && !/[\s=/>]/.test(e[$]); ) $++;
      const q = e.slice(N, $);
      for (; $ < B && /\s/.test(e[$]); ) $++;
      if (e[$] !== "=") continue;
      for ($++; $ < B && /\s/.test(e[$]); ) $++;
      const R = e[$], oe = e.indexOf(R, $ + 1);
      if (R !== '"' && R !== "'" || oe === -1) {
        $ = B;
        break;
      }
      const le = d.decode(e.slice($ + 1, oe).replace(/[\t\n\r]/g, " "), !0);
      $ = oe + 1, q === "xmlns" ? (re ??= /* @__PURE__ */ new Map()).set("", le) : q.startsWith("xmlns:") ? (re ??= /* @__PURE__ */ new Map()).set(q.slice(6), le) : K.push({ qname: q, value: le, offset: N });
    }
    O = $;
    const H = v();
    H && (F(H, !1), H.hadChild = !0);
    const te = {
      name: I,
      parent: H?.name,
      nameOffset: P,
      hadChild: !1,
      text: "",
      textSolid: !1,
      textOffset: 0,
      ns: re,
      elementNs: "",
      contentError: !1,
      based: (H?.based ?? !1) || K.some((N) => N.qname === "xml:base")
    };
    S.push(te);
    const Ee = I.indexOf(":"), Ie = Ee === -1 ? I : I.slice(Ee + 1), st = L(Ee === -1 ? "" : I.slice(0, Ee));
    te.elementNs = st;
    const Vt = (N) => {
      const q = t.elementsNamed(Ie);
      if (te.restore = N, q.length === 0)
        return x = null, !1;
      const R = c.startTagOpen(s.choiceOf(q), st, Ie);
      return x = R.t === "notAllowed" ? null : R, x !== null;
    };
    if (x === null)
      !Vt(null) && t.elementsNamed(Ie).length === 0 && f(P, I.length, `Unknown element <${I}>`, () => ({
        code: "unknown-element",
        ...y(te)
      }));
    else {
      const N = x;
      let q = c.startTagOpen(N, st, Ie);
      if (q.t === "notAllowed") {
        H && (H.contentError = !0);
        const R = c.expectedElements(N), oe = R.length > 0 ? `; expected ${kn(R)}` : "", le = (we) => () => ({
          code: we,
          ...y(te),
          ...l?.expectedElements(N, S)
        });
        if (q = c.startTagOpen(N, st, Ie, !0), q.t !== "notAllowed")
          f(
            P,
            I.length,
            `<${I}> is not allowed here yet${oe}`,
            le("element-not-allowed-yet")
          ), x = q;
        else if (Vt(N)) {
          const we = H ? ` in <${H.name}>` : " as the document element";
          f(
            P,
            I.length,
            `<${I}> is not allowed here${we}${oe}`,
            le(H ? "element-not-allowed" : "root-not-allowed")
          );
        } else t.elementsNamed(Ie).length > 0 ? f(
          P,
          I.length,
          `<${I}> is in the wrong namespace for this schema`,
          le("wrong-namespace")
        ) : f(P, I.length, `Unknown element <${I}>`, le("unknown-element"));
      } else
        x = q;
    }
    const Aa = K.map((N) => {
      if (x === null) return "maybeID";
      const q = N.qname.indexOf(":");
      return c.attributeIdKind(
        x,
        q === -1 ? "" : L(N.qname.slice(0, q)),
        q === -1 ? N.qname : N.qname.slice(q + 1)
      );
    });
    if (a && K.forEach((N) => {
      const q = N.qname.indexOf(":"), R = q === -1 ? N.qname : N.qname.slice(q + 1);
      if (R === "id" && C.add(k(N.value)), x === null) return;
      const oe = c.attributeUriKind(
        x,
        q === -1 ? "" : L(N.qname.slice(0, q)),
        R
      );
      oe !== "none" && _.push({
        value: N.value,
        list: oe === "uris",
        qname: N.qname,
        offset: N.offset,
        frame: te
      });
    }), K.forEach((N, q) => {
      const R = Aa[q];
      if (N.qname === "xml:id")
        D.push({
          value: N.value,
          offset: N.offset,
          qname: N.qname,
          certain: R === "ID",
          frame: te
        }), R === "maybeID" && M.add(k(N.value));
      else if (R === "ID")
        T.push({
          value: k(N.value),
          offset: N.offset,
          qname: N.qname,
          xmlIdIndex: D.length,
          frame: te
        });
      else if (R === "maybeID")
        M.add(k(N.value)), M.add(N.value);
      else if (R === "IDREF" || R === "IDREFS")
        for (const oe of A(N.value))
          z.push({ token: oe, qname: N.qname, offset: N.offset, frame: te });
    }), x !== null) {
      for (const R of K) {
        const oe = R.qname.indexOf(":"), le = oe === -1 ? R.qname : R.qname.slice(oe + 1), we = oe === -1 ? "" : L(R.qname.slice(0, oe)), Oe = x, Ht = c.attribute(Oe, we, le, R.value);
        if (Ht.t !== "notAllowed")
          x = Ht;
        else if (c.attribute(Oe, we, le, null).t === "notAllowed")
          f(
            R.offset,
            R.qname.length,
            `Attribute "${R.qname}" is not allowed on <${I}>`,
            () => ({
              code: "attribute-not-allowed",
              ...y(te),
              attribute: R.qname,
              value: R.value,
              ...l?.expectedAttributes(
                Oe,
                S,
                K.map((Ye) => Ye.qname)
              )
            })
          );
        else {
          const Ye = c.attributeValues(Oe, we, le).map((Yt) => Yt === "" ? "(empty)" : Yt), Ca = Ye.length > 0 ? ` Allowed: ${Ye.slice(0, 12).join(", ")}${Ye.length > 12 ? ", …" : ""}` : "";
          f(
            R.offset,
            R.qname.length,
            `Invalid value "${R.value}" for attribute "${R.qname}" on <${I}>.${Ca}`,
            () => ({
              code: "invalid-attribute-value",
              ...y(te),
              attribute: R.qname,
              value: R.value,
              ...l?.attributeValues(Oe, we, le)
            })
          ), x = c.attribute(Oe, we, le, null);
        }
      }
      const N = x;
      let q = c.startTagClose(N);
      if (q.t === "notAllowed") {
        const R = c.requiredAttributes(N);
        f(
          P,
          I.length,
          `<${I}> is missing required attribute${R.length === 1 ? "" : "s"}: ${R.join(", ") || "?"}`,
          () => ({
            code: "missing-attribute",
            ...y(te),
            ...l?.missingAttributes(N, S)
          })
        ), q = c.startTagClose(N, !0);
      }
      x = q.t === "notAllowed" ? null : q;
    }
    de && U();
  }
  if (d.unresolved)
    return [
      {
        message: ua(d.unresolvedNames),
        line: 1,
        column: 1,
        severity: "warning",
        notice: "limited",
        code: "entities-not-expanded"
      }
    ];
  const he = i.length, J = /* @__PURE__ */ new Set(), ie = [], Z = [], $e = D.map((w) => J.has(w.value) ? !1 : (J.add(w.value), !0)), V = ({ offset: w, qname: E, frame: $ }, I) => b(
    w,
    E.length,
    `Duplicate ${E === "xml:id" ? "xml:id" : "ID"} "${I}" — an ID must be unique in the document`,
    () => ({ code: "duplicate-id", ...y($), attribute: E, value: I })
  );
  let W = 0;
  const Y = (w) => {
    for (; W < T.length && T[W].xmlIdIndex <= w; W++) {
      const E = T[W];
      J.has(E.value) ? V(E, E.value) : J.add(E.value);
    }
  };
  D.forEach((w, E) => {
    if (Y(E), !w.certain || $e[E]) return;
    const $ = k(w.value);
    J.has($) ? V(w, $) : J.add($);
  }), Y(1 / 0);
  for (const w of z)
    J.has(w.token) || M.has(w.token) || b(
      w.offset,
      w.qname.length,
      `"${w.token}" in attribute "${w.qname}" on <${w.frame.name}> does not refer to any ID in the document`,
      () => ({
        code: "dangling-idref",
        ...y(w.frame),
        attribute: w.qname,
        value: w.token
      })
    );
  if (a) {
    const w = (E) => J.has(E) || M.has(E) || C.has(E);
    for (const E of _) {
      const $ = k(E.value);
      if (!(!E.list && /[ \t\n\r]/.test($)))
        for (const I of E.list ? A(E.value) : $ === "" ? [] : [$]) {
          const P = es(I, E.frame.based, w);
          if (P === null || m !== -1 && E.offset >= m) continue;
          const { line: K, column: re } = p(E.offset), de = `in attribute "${E.qname}" on <${E.frame.name}>`;
          ie.push({
            message: P === "percent" ? `"${I}" ${de} has a "%" that is not followed by two hexadecimal digits` : P === "hash" ? `"${I}" ${de} has more than one "#"` : `"${I}" ${de} points to no xml:id in this document`,
            line: K,
            column: re,
            endColumn: re + Math.max(1, E.qname.length),
            severity: "warning",
            advisory: "reference",
            code: P === "percent" ? "malformed-uri-escape" : P === "hash" ? "multiple-fragments" : "dangling-pointer",
            ...y(E.frame),
            attribute: E.qname,
            value: I
          }), Z.push(E.offset);
        }
    }
  }
  let Q = i;
  if (i.length > he && (Q = i.map((E, $) => $).sort((E, $) => o[E] - o[$] || E - $).map((E) => i[E])), Q.length > _e && (m = [...o].sort((w, E) => w - E)[_e], Q = Q.slice(0, _e)), m !== -1) {
    const { line: w, column: E } = p(m);
    Q.push({
      message: `Only the first ${_e} problems are listed — the document has more from here on. Fix these and the rest will show.`,
      line: w,
      column: E,
      severity: "warning",
      notice: "truncated",
      code: "too-many-problems"
    });
  }
  if (ie.length === 0) return Q;
  const De = ie.map((w, E) => E).sort((w, E) => Z[w] - Z[E] || w - E);
  return Q.concat(De.slice(0, _e).map((w) => ie[w]));
}
function es(e, t, n) {
  if (/%(?![0-9A-Fa-f]{2})/.test(e)) return "percent";
  const a = e.indexOf("#");
  if (a !== -1 && e.indexOf("#", a + 1) !== -1) return "hash";
  if (a !== 0 || t) return null;
  const i = e.slice(1);
  if (i === "" || i.includes("(") || n(i)) return null;
  let o;
  try {
    o = decodeURIComponent(i);
  } catch {
    return null;
  }
  return n(o) ? null : "target";
}
const ts = 4e5;
class $n {
  compiled;
  /** Single-document source (multi-file schemas are flattened once, here). */
  source;
  /**
   * @throws GrammarUnsupportedError when the schema cannot be compiled, or
   *   IncludeError when a multi-file schema cannot be assembled.
   */
  constructor(t, n = {}) {
    this.source = n.resolve && He(t) ? Wt(t, n.path ?? "schema.rng", n.resolve) : t, this.compiled = xn(this.source);
  }
  /**
   * @param options.references opt-in reference checks (v0.8.0): advisory
   *   warnings only, never part of the xmllint gate. Default off.
   */
  validate(t, n = {}) {
    return this.compiled.builder.size > ts && (this.compiled = xn(this.source)), Jo(t, this.compiled, n);
  }
}
const ns = "http://relaxng.org/ns/structure/1.0", as = "http://relaxng.org/ns/structure/0.9", is = "http://www.w3.org/2001/XMLSchema", os = [
  "http://purl.oclc.org/dsdl/schematron",
  "http://www.ascc.net/xml/schematron"
], ss = "http://www.tei-c.org/ns/1.0";
class ce extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SchemaLoadError", this.code = t;
  }
}
function rs(e) {
  let t = e.charCodeAt(0) === 65279 ? 1 : 0;
  const n = e.length;
  for (; ; ) {
    for (; t < n && /\s/.test(e[t]); ) t++;
    if (t >= n || e[t] !== "<") return null;
    if (e.startsWith("<?", t)) {
      const f = e.indexOf("?>", t + 2);
      if (f === -1) return null;
      t = f + 2;
    } else if (e.startsWith("<!--", t)) {
      const f = e.indexOf("-->", t + 4);
      if (f === -1) return null;
      t = f + 3;
    } else if (e.startsWith("<!", t)) {
      let f = 0, b = t + 2;
      for (; b < n; b++) {
        const x = e[b];
        if (x === "[") f++;
        else if (x === "]") f--;
        else if (x === ">" && f <= 0) break;
      }
      if (b >= n) return null;
      t = b + 1;
    } else
      break;
  }
  let a = t + 1, i = "";
  const o = Math.min(n, t + 1e5);
  for (; a < o; a++) {
    const f = e[a];
    if (i)
      f === i && (i = "");
    else if (f === '"' || f === "'")
      i = f;
    else if (f === ">")
      break;
  }
  const s = e.slice(t + 1, a), c = /^([^\s/>]+)/.exec(s);
  if (!c) return null;
  const l = c[1], d = l.indexOf(":"), u = d === -1 ? "" : l.slice(0, d), p = d === -1 ? l : l.slice(d + 1);
  if (!/^[A-Za-z_][\w.-]*$/.test(p)) return null;
  const m = u ? `xmlns:${u}` : "xmlns", g = new RegExp(`(?:^|\\s)${m}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(s);
  return { local: p, ns: g ? g[1] ?? g[2] ?? "" : "" };
}
function ls(e, t = "") {
  const n = t.toLowerCase(), a = (e.charCodeAt(0) === 65279 ? e.slice(1, 4001) : e.slice(0, 4e3)).trimStart();
  if (n.endsWith(".dtd") || /^<!(ELEMENT|ATTLIST|ENTITY)\b/.test(a)) return "dtd";
  if (!a.startsWith("<"))
    return n.endsWith(".rnc") || /^\s*(default\s+namespace|namespace|datatypes)\s+[\w.-]*\s*=|^\s*start\s*=|^\s*element\s+[\w:.-]+\s*\{/m.test(
      a
    ) ? "rnc" : "not-xml";
  const i = rs(e);
  return i ? i.ns === ns ? "rng" : i.ns === as ? "rng-old" : i.ns === is && i.local === "schema" ? "xsd" : os.includes(i.ns) && i.local === "schema" ? "schematron" : i.local === "TEI" || i.local === "teiCorpus" || i.ns === ss ? /<(?:[\w.-]+:)?schemaSpec\b/.test(e) ? "odd" : "tei-document" : "other-xml" : n.endsWith(".rnc") ? "rnc" : "not-xml";
}
function cs(e, t) {
  const n = t || ee("schema.selectedFile");
  switch (e) {
    case "rng":
    case "schematron":
      return null;
    case "rng-old":
      return new ce(e, ee("schema.rngOld", n));
    case "rnc":
      return new ce(e, ee("schema.rnc", n));
    case "dtd":
      return new ce(e, ee("schema.dtd", n));
    case "xsd":
      return new ce(e, ee("schema.xsd", n));
    case "odd":
      return new ce(e, ee("schema.odd", n));
    case "tei-document":
      return new ce(e, ee("schema.teiDocument", n));
    case "other-xml":
      return new ce(e, ee("schema.otherXml", n));
    case "not-xml":
      return new ce(e, ee("schema.notXml", n));
  }
}
function ds(e) {
  return new ce(
    "no-elements",
    ee("schema.noElements", e || ee("schema.selectedFile"))
  );
}
function us(e) {
  const t = e.split(/[?#]/)[0].replace(/[\\/]+$/, "").split(/[\\/]/).pop() || e;
  return t === e ? t : `${t}  (${e})`;
}
function ps(e, t) {
  const n = e || ee("schema.selectedFile"), a = t.slice(0, 12).map((o) => `• ${us(o)}`).join(`
`), i = t.length > 12 ? `
• ${ee("schema.moreFiles", t.length - 12)}` : "";
  return new ce(
    "needs-includes",
    ee("schema.needsIncludes", n, t.length, `${a}${i}`)
  );
}
function ms(e, t) {
  return new ce(
    "include-error",
    ee("schema.includeError", e || ee("schema.selectedFile"), t)
  );
}
function It(e, t) {
  const n = t.replace(/\s+/g, " ").trim().slice(0, 240);
  return new ce(
    "not-well-formed",
    ee("schema.notWellFormed", e || ee("schema.selectedFile"), n)
  );
}
class fs {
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
          const o = await this.importOfficialGrammar(t);
          return {
            grammar: new $n(o),
            embeddedRules: nn(o, n)
          };
        } catch (o) {
          return this.builtinGrammars.get(t) === i.attempt && this.builtinGrammars.delete(t), { grammarLoadError: o instanceof Error ? o.message : String(o) };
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
        n = oi(), a = "TEI Lite";
        break;
      case "tei_all":
        n = await si(), a = "TEI All";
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
    const o = `custom_${n}`, s = i.companions ?? [], c = `${o}#${hs(
      [
        i.exactPaths ? `${i.mainPath ?? ""}` : "",
        t,
        ...s.map((f) => `\0${f.path}\0${f.text}`)
      ].join("")
    )}`, l = this.customCache.get(c);
    if (l) return l;
    const d = ls(t, a), u = cs(d, a);
    if (u) throw u;
    if (d === "schematron")
      throw new ce(d, ee("schema.schematronNotSchema", a));
    let p = t;
    if (He(t))
      try {
        p = Wt(
          t,
          i.mainPath ?? a,
          i.exactPaths ? Mo(s) : zo(s)
        );
      } catch (f) {
        throw f instanceof ue ? f.code === "missing" ? ps(a, f.files) : f.code === "not-well-formed" ? It(f.files[0] ?? a, f.message) : ms(a, f.message) : It(a, f instanceof Error ? f.message : "");
      }
    let m;
    try {
      m = fi(p);
    } catch (f) {
      throw It(
        a,
        f instanceof Error ? f.message.replace(/^RNG parse error:\s*/, "") : ""
      );
    }
    if (m.length === 0)
      throw ds(a);
    const g = this.buildSchemaInfo(o, n, m);
    g.sourceFileName = a, g.sourceFingerprint = Ia(t, s), i.exactPaths && i.mainPath && (g.workspacePath = i.mainPath), s.length > 0 && (g.sourceFileCount = 1 + s.length), g.embeddedRules = nn(p, n);
    try {
      g.grammar = new $n(p);
    } catch {
    }
    return this.customCache.size >= 8 && this.customCache.clear(), this.customCache.set(c, g), g;
  }
  /** Build SchemaInfo from element specs */
  buildSchemaInfo(t, n, a) {
    const i = /* @__PURE__ */ new Map();
    for (const o of a)
      i.set(o.name, o);
    return {
      id: t,
      name: n,
      elements: a,
      elementMap: i,
      hasSalveGrammar: !1
    };
  }
}
function hs(e) {
  let t = 5381;
  for (let n = 0; n < e.length; n++)
    t = (t << 5) + t + e.charCodeAt(n) | 0;
  return (t >>> 0).toString(36);
}
const gs = "http://www.w3.org/XML/1998/namespace";
function xt(e, t = []) {
  switch (e.t) {
    case "name":
      t.push(e);
      break;
    case "choice":
      xt(e.a, t), xt(e.b, t);
      break;
    case "ns":
      t.push({ ns: e.ns, local: "*" });
      break;
    default:
      t.push({ ns: null, local: "*" });
  }
  return t;
}
const ma = (e) => `${e.ns === null ? "" : `{${e.ns}}`}${e.local}`;
function Rt(e) {
  const t = /* @__PURE__ */ new Set();
  return e.filter((n) => {
    const a = ma(n);
    return !t.has(a) && t.add(a);
  });
}
function En(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { ns: i } of e) i?.forEach((o, s) => t.set(s, o));
  const n = /* @__PURE__ */ new Map([
    [gs, "xml"],
    ["", ""]
  ]);
  t.forEach((i, o) => {
    o !== "" && !n.has(i) && n.set(i, o);
  });
  const a = new Map(n);
  return a.delete(""), a.set(t.get("") ?? "", ""), { key: JSON.stringify([...t]), element: a, attribute: n };
}
function Sn(e, t) {
  if (e.ns === null) return e.local;
  const n = t.get(e.ns);
  return n === void 0 || e.local === "*" ? `{${e.ns}}${e.local}` : n === "" ? e.local : `${n}:${e.local}`;
}
function bs() {
  const e = (l, d) => {
    const u = [], p = /* @__PURE__ */ new Set(), m = (g) => {
      if (!p.has(g.id))
        switch (p.add(g.id), g.t) {
          case "after":
            m(g.a);
            break;
          case "choice":
            g.alts.forEach(m);
            break;
          case "group":
            m(g.a), (d === "attribute" || g.a.nullable) && m(g.b);
            break;
          case "interleave":
            m(g.a), m(g.b);
            break;
          case "oneOrMore":
            m(g.p);
            break;
          case "element":
          case "attribute":
            g.t === d && xt(g.nc, u);
            break;
        }
    };
    return m(l), Rt(u);
  }, t = (l, d) => {
    const u = /* @__PURE__ */ new Map(), p = (f) => {
      let b = u.get(f.id);
      return b || u.set(f.id, b = m(f)), b;
    }, m = (f) => {
      switch (f.t) {
        case "after":
          return p(f.a);
        case "group": {
          const b = p(f.a);
          return d === "element" && b.length > 0 ? b : [...b, ...p(f.b)];
        }
        case "interleave":
          return [...p(f.a), ...p(f.b)];
        case "oneOrMore":
          return p(f.p);
        case "choice": {
          const b = f.alts.map(p);
          return b.some((x) => x.length === 0) ? [] : [Rt(b.flat(2))];
        }
        case "element":
        case "attribute":
          return f.t === d ? [Rt(xt(f.nc))] : [];
        default:
          return [];
      }
    }, g = /* @__PURE__ */ new Set();
    return p(l).filter((f) => {
      const b = f.map(ma).join(" ");
      return !g.has(b) && g.add(b);
    });
  }, n = (l) => {
    const d = /* @__PURE__ */ new Set();
    let u = !1;
    const p = /* @__PURE__ */ new Set(), m = (g) => {
      if (!p.has(g.id))
        switch (p.add(g.id), g.t) {
          case "value":
            d.add(g.value);
            break;
          case "data":
          case "text":
            u = !0;
            break;
          case "after":
            m(g.a);
            break;
          case "choice":
            g.alts.forEach(m);
            break;
          case "group":
          case "interleave":
            m(g.a), m(g.b);
            break;
          case "oneOrMore":
          case "list":
            m(g.p);
            break;
        }
    };
    return l.forEach(m), d.size === 0 ? {} : { allowedValues: [...d], ...u ? { allowedValuesOpen: !0 } : {} };
  }, a = (l, d, u) => {
    const p = [], m = /* @__PURE__ */ new Set(), g = (f) => {
      m.has(f.id) || (m.add(f.id), f.t === "attribute" ? me(f.nc, d, u) && p.push(f.p) : f.t === "choice" ? f.alts.forEach(g) : f.t === "group" || f.t === "interleave" ? (g(f.a), g(f.b)) : f.t === "after" ? g(f.a) : f.t === "oneOrMore" && g(f.p));
    };
    return g(l), p;
  }, i = /* @__PURE__ */ new Map(), o = (l, d) => (i.has(l) || i.set(l, d()), i.get(l)), s = (l, d, u) => {
    const p = En(d);
    return o(
      `${u} ${l.id} ${p.key}`,
      () => e(l, u).map((m) => Sn(m, p[u]))
    );
  }, c = (l, d, u) => {
    const p = En(d);
    return o(
      `+${u} ${l.id} ${p.key}`,
      () => t(l, u).map((m) => m.map((g) => Sn(g, p[u])))
    );
  };
  return {
    expectedElements: (l, d) => ({ expectedElements: s(l, d, "element") }),
    missingElements: (l, d) => ({ missingElements: c(l, d, "element") }),
    expectedAttributes: (l, d, u) => ({
      expectedAttributes: s(l, d, "attribute").filter((p) => !u.includes(p))
    }),
    missingAttributes: (l, d) => ({ missingAttributes: c(l, d, "attribute") }),
    attributeValues: (l, d, u) => o(`= ${l.id} {${d}}${u}`, () => n(a(l, d, u))),
    textValues: (l) => o(`text ${l.id}`, () => n([l]))
  };
}
const xs = "custom_";
function ws(e) {
  return !!e && e.startsWith(xs);
}
const ys = { tei_lite: "TEI Lite", tei_all: "TEI All" };
function vs(e) {
  return ys[e] ?? e;
}
function ks(e) {
  let t = e.split(/[?#]/)[0].split(/[\\/]/).pop() ?? "";
  try {
    t = decodeURIComponent(t);
  } catch {
  }
  return t.replace(/\.(rng|xml)$/i, "");
}
function $s(e, t, n = {}) {
  const a = [], i = Ss(e, n.parsed);
  return i.length > 0 ? i : (t && a.push(...Es(e, t, n.references === !0)), a);
}
function Es(e, t, n) {
  if (t.grammar)
    try {
      return t.grammar.validate(e, n ? { references: !0 } : void 0);
    } catch {
    }
  if (Ko(e)) {
    const a = [...new Set([...e.matchAll(/&([^\s&;#<>"']+);/g)].map((i) => i[1]))].filter(
      (i) => !["lt", "gt", "amp", "quot", "apos"].includes(i)
    );
    return [
      {
        message: ua(
          a,
          "are not expanded by the basic checks of this schema"
        ),
        line: 1,
        column: 1,
        severity: "warning",
        notice: "limited",
        code: "entities-not-expanded"
      }
    ];
  }
  return As(e, t);
}
function Ss(e, t) {
  const n = [], a = t ?? xe(e), i = ke(a);
  if (i) {
    const o = i.textContent ?? "XML is not well-formed", s = o.match(/line\s*(?:number\s*)?(\d+)/i), c = o.match(/column\s*(\d+)/i);
    let l = s ? parseInt(s[1], 10) : 1, d = c ? parseInt(c[1], 10) : 1, u = { code: "xml-syntax" }, p = o.replace(/\s*Below is a rendering[\s\S]*$/i, "").replace(/^[\s\S]*(?:at\s+column\s+\d+|Column\s+\d+)[:\s]+/i, "").trim();
    if (!p || /^[:\s]*$/.test(p) || p.length < 3) {
      const f = [
        /StartTag:\s*(.+)/i,
        /EndTag:\s*(.+)/i,
        /Opening and ending tag mismatch[:\s]*(.+)/i,
        /expected\s+(.+)/i,
        /not\s+well-?formed/i
      ];
      for (const b of f) {
        const x = o.match(b);
        if (x) {
          p = x[0].trim();
          break;
        }
      }
    }
    p || (p = "XML is not well-formed");
    const m = Ns(e);
    if (m)
      l = m.line, d = m.column, u = { code: "malformed-tag" };
    else {
      const f = ga(e, -1);
      if (f.length > 0) {
        const b = f[0];
        l = b.line, d = b.column, p = b.message, u = { code: b.code, element: b.element };
      }
    }
    n.push({
      message: p,
      line: l,
      column: d,
      severity: "error",
      ...u
    });
    const g = Ts(e, l);
    n.push(...g);
  }
  return n;
}
function Ts(e, t) {
  const n = [], a = e.split(`
`), i = /<(?![?!/a-zA-Z_])/g;
  for (let s = 0; s < a.length; s++) {
    const c = s + 1, l = a[s];
    if (c === t) continue;
    let d;
    for (i.lastIndex = 0; (d = i.exec(l)) !== null; ) {
      const u = l.substring(0, d.index);
      u.includes("<!--") && !u.includes("-->") || n.push({
        message: 'Invalid character after "<"',
        line: c,
        column: d.index + 1,
        severity: "error",
        code: "malformed-tag"
      });
    }
  }
  const o = ga(e, t);
  return n.push(...o), n.slice(0, 5);
}
function Ns(e) {
  const t = e.split(`
`), n = /<(?![?!/a-zA-Z_\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD])/g;
  for (let a = 0; a < t.length; a++) {
    const i = a + 1, o = t[a];
    n.lastIndex = 0;
    let s;
    for (; (s = n.exec(o)) !== null; ) {
      const c = o.substring(0, s.index);
      if (!(c.includes("<!--") && !c.includes("-->")) && !(c.includes("<![CDATA[") && !c.includes("]]>")))
        return {
          line: i,
          column: s.index + 1
        };
    }
  }
  return null;
}
function fa(e) {
  const t = [0];
  for (let n = 0; n < e.length; n++)
    e[n] === `
` && t.push(n + 1);
  return t;
}
function ht(e, t) {
  let n = 0, a = e.length - 1;
  for (; n < a; ) {
    const i = n + a + 1 >> 1;
    e[i] <= t ? n = i : a = i - 1;
  }
  return { line: n + 1, column: t - e[n] + 1 };
}
function ha(e) {
  return e.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?]]>/g, (t) => " ".repeat(t.length));
}
function ga(e, t) {
  const n = [], a = fa(e), i = ha(e), o = /* @__PURE__ */ new Map(), s = [], c = /<(\/?[^\s/>][^\s/>]*)(?:\s[\s\S]*?)?\s*\/?>/g;
  let l;
  for (; (l = c.exec(i)) !== null; ) {
    const u = l[0], p = l[1];
    if (u.endsWith("/>") || u.startsWith("<?") || u.startsWith("<!")) continue;
    const m = p.startsWith("/"), g = m ? p.slice(1) : p, f = ht(a, l.index);
    if (s.push({
      name: g,
      type: m ? "closing" : "opening",
      line: f.line,
      column: f.column
    }), m) {
      const b = o.get(g);
      b && b.length > 0 && b.pop();
    } else {
      const b = o.get(g) || [];
      b.push({ line: f.line, column: f.column }), o.set(g, b);
    }
  }
  const d = /* @__PURE__ */ new Map();
  for (const u of s) {
    const p = d.get(u.name) || 0;
    u.type === "opening" ? d.set(u.name, p + 1) : p <= 0 ? u.line !== t && n.push({
      message: `Orphan closing tag </${u.name}> without matching opening tag`,
      line: u.line,
      column: u.column,
      severity: "error",
      code: "orphan-closing-tag",
      element: u.name
    }) : d.set(u.name, p - 1);
  }
  for (const [u, p] of o.entries())
    if (p.length > 0) {
      const m = p[0];
      m.line !== t && (n.some((f) => f.message.includes(`</${u}>`)) || n.push({
        message: `Unclosed tag <${u}>`,
        line: m.line,
        column: m.column,
        severity: "error",
        code: "unclosed-tag",
        element: u
      }));
    }
  return n;
}
function ye(e, t, n) {
  const a = n ?? 1;
  return n === void 0 ? { line: t, column: a } : { line: t, column: a, endColumn: a + 1 + e.length };
}
function Tn(e) {
  return e.length > 0 ? { parent: e[e.length - 1].name } : {};
}
function As(e, t) {
  const n = [], a = fa(e), i = ha(e), o = [], s = /<(\/?[^\s/>][^\s/>]*)(\s(?:[^>"'/]|"[^"]*"|'[^']*')*)?\s*\/?>/g;
  let c;
  for (; (c = s.exec(i)) !== null; ) {
    const l = c[0], d = c[1], u = c[2] ?? "", p = ht(a, c.index), m = p.column, g = p.line;
    if (l.startsWith("<?") || l.startsWith("<!")) continue;
    const f = d.startsWith("/"), b = f ? d.slice(1) : d;
    if (f) {
      if (o.length > 0 && o[o.length - 1].name === b) {
        const D = o.pop(), T = t.elementMap.get(b);
        if (T?.contentModel && n.push(...Ds(T, D.children)), T?.contentModel) {
          const M = _t(T.contentModel), z = new Set(D.children.map((_) => _.name));
          for (const _ of M)
            z.has(_) || n.push({
              message: `<${b}> requires <${_}> child element`,
              ...ye(b, D.line, D.column),
              severity: "warning",
              // Warning to avoid blocking valid partial edits
              code: "incomplete-content",
              element: b,
              ...Tn(o),
              missingElements: [[_]]
            });
        }
      }
      continue;
    }
    const x = t.elementMap.get(b), S = { element: b, ...Tn(o) };
    if (!x && b !== "xml" && n.push({
      message: `Unknown element <${b}>`,
      ...ye(b, g, m),
      severity: "warning",
      code: "unknown-element",
      ...S
    }), o.length > 0 && x) {
      const D = o[o.length - 1], T = t.elementMap.get(D.name), M = !!T?.children && !T.openContent && T.contentModel?.type !== "empty" && (T.children.length > 0 || T.childrenComplete === !0);
      T && M && (T.children.includes(b) || n.push({
        message: `<${b}> is not allowed inside <${D.name}>`,
        ...ye(b, g, m),
        severity: "error",
        code: "element-not-allowed",
        ...S,
        expectedElements: T.children
      }));
    }
    if (x) {
      const D = /* @__PURE__ */ new Set();
      if (u) {
        const T = c.index + c[0].indexOf(u), M = Pn(u), z = M.map((_) => _.name);
        for (const { name: _, index: C } of M) {
          if (D.add(_), _ === "xmlns" || _.startsWith("xmlns:")) continue;
          const A = x.attributes?.find((k) => k.name === _);
          if (A) {
            if (A.values && A.values.length > 0 && !A.valuesOpen) {
              const k = Ls(u, _), L = (k === null ? [] : A.valuesTokenized ? k.split(/\s+/).filter(Boolean) : k ? [k] : []).find((y) => !A.values.includes(y));
              if (L !== void 0) {
                const y = A.values.slice(0, 5).join(", "), j = A.values.length > 5 ? "..." : "", F = ht(a, T + C);
                n.push({
                  message: `Invalid value "${L}" for @${_}. Allowed: ${y}${j}`,
                  line: F.line,
                  column: F.column,
                  endColumn: F.column + _.length,
                  severity: "warning",
                  code: "invalid-attribute-value",
                  ...S,
                  attribute: _,
                  value: L,
                  allowedValues: A.values
                });
              }
            }
          } else {
            const k = ht(a, T + C);
            n.push({
              message: `Unknown attribute "${_}" on <${b}>`,
              line: k.line,
              column: k.column,
              endColumn: k.column + _.length,
              severity: "warning",
              code: "attribute-not-allowed",
              ...S,
              attribute: _,
              expectedAttributes: x.attributes?.map((v) => v.name).filter((v) => !z.includes(v))
            });
          }
        }
      }
      if (x.attributes)
        for (const T of x.attributes)
          T.required && !D.has(T.name) && n.push({
            message: `Missing required attribute "${T.name}" on <${b}>`,
            ...ye(b, g, m),
            severity: "error",
            code: "missing-attribute",
            ...S,
            missingAttributes: [[T.name]]
          });
    }
    if (o.length > 0 && o[o.length - 1].children.push({ name: b, line: g, column: m }), !l.endsWith("/>"))
      o.push({ name: b, line: g, column: m, children: [] });
    else if (x?.contentModel && x.contentModel.type !== "empty") {
      const D = _t(x.contentModel);
      D.length > 0 && n.push({
        message: `<${b}/> is self-closing but requires children: ${D.slice(0, 3).join(", ")}${D.length > 3 ? "..." : ""}`,
        ...ye(b, g, m),
        severity: "warning",
        code: "incomplete-content",
        ...S,
        missingElements: D.map((T) => [T])
      });
    }
  }
  return n;
}
const Nn = /* @__PURE__ */ new WeakMap();
function Cs(e) {
  const t = Nn.get(e);
  if (t) return t;
  const n = /* @__PURE__ */ new Map(), a = (i) => {
    for (const o of i.items ?? [])
      o.kind === "element" && o.name ? n.set(o.name, (n.get(o.name) ?? 0) + 1) : o.kind === "group" && o.content && a(o.content);
  };
  return a(e), Nn.set(e, n), n;
}
function Ds(e, t) {
  const n = e.contentModel;
  if (!n) return [];
  if (n.type === "empty") {
    if (t.length > 0 && !e.openContent) {
      const a = t[0];
      return [
        {
          message: `<${e.name}> should be empty but contains children`,
          ...ye(a.name, a.line, a.column),
          severity: "error",
          code: "element-not-allowed",
          element: a.name,
          parent: e.name,
          expectedElements: []
        }
      ];
    }
    return [];
  }
  return ba(e.name, n, t, Cs(n), {
    optional: !1,
    repeatable: !1
  });
}
function ba(e, t, n, a, i) {
  const o = {
    optional: i.optional || t.minOccurs === 0,
    repeatable: i.repeatable || t.maxOccurs > 1
  };
  switch (t.type) {
    case "choice":
      return o.repeatable ? [] : Is(e, t, n, a);
    case "sequence":
    case "interleave":
    case "group":
      return Rs(e, t, n, a, o);
    default:
      return [];
  }
}
function Is(e, t, n, a) {
  const i = [];
  if (!t.items) return i;
  const o = [];
  for (const l of t.items) {
    const d = /* @__PURE__ */ new Set();
    xa(l, d), d.size > 0 && o.push(d);
  }
  const s = (l) => {
    if ((a.get(l) ?? 0) !== 1) return -1;
    let d = -1;
    for (let u = 0; u < o.length; u++)
      if (o[u].has(l)) {
        if (d !== -1) return -1;
        d = u;
      }
    return d;
  };
  let c = null;
  for (const l of n) {
    const d = s(l.name);
    if (d !== -1) {
      if (!c)
        c = { group: d, child: l };
      else if (d !== c.group) {
        i.push({
          message: `<${l.name}> cannot be used together with <${c.child.name}> inside <${e}> (choice violation)`,
          ...ye(l.name, l.line, l.column),
          severity: "error",
          code: "element-conflict",
          element: l.name,
          parent: e,
          otherElement: c.child.name
        });
        break;
      }
    }
  }
  return i;
}
function Rs(e, t, n, a, i) {
  const o = [];
  if (!t.items) return o;
  const s = /* @__PURE__ */ new Map();
  for (const c of n)
    s.set(c.name, (s.get(c.name) ?? 0) + 1);
  for (const c of t.items)
    if (c.kind === "element" && c.name) {
      if ((a.get(c.name) ?? 0) !== 1) continue;
      const l = s.get(c.name) ?? 0;
      if (!i.optional && l < c.minOccurs) {
        const d = n[0];
        o.push({
          message: `<${c.name}> must appear at least ${c.minOccurs} time(s) in <${e}>`,
          ...d ? ye(d.name, d.line, d.column) : { line: 1, column: 1 },
          severity: "warning",
          // Warning since we may not have complete content yet
          code: "too-few-elements",
          element: c.name,
          parent: e
        });
      }
      if (!i.repeatable && c.maxOccurs !== 1 / 0 && l > c.maxOccurs) {
        let d = 0;
        for (const u of n)
          if (u.name === c.name && (d++, d > c.maxOccurs)) {
            o.push({
              message: `<${c.name}> can appear at most ${c.maxOccurs} time(s) in <${e}>`,
              ...ye(u.name, u.line, u.column),
              severity: "error",
              code: "too-many-elements",
              element: u.name,
              parent: e
            });
            break;
          }
      }
    } else c.kind === "group" && c.content && o.push(
      ...ba(e, c.content, n, a, {
        optional: i.optional || c.minOccurs === 0,
        repeatable: i.repeatable || c.maxOccurs > 1
      })
    );
  return o;
}
function xa(e, t) {
  if (e.kind === "element" && e.name)
    t.add(e.name);
  else if (e.kind === "group" && e.content?.items)
    for (const n of e.content.items)
      xa(n, t);
}
function _t(e) {
  const t = [];
  if (!e.items || e.minOccurs === 0 || e.type === "choice")
    return t;
  for (const n of e.items)
    n.kind === "element" && n.name && n.minOccurs > 0 ? t.push(n.name) : n.kind === "group" && n.content && n.minOccurs > 0 && t.push(..._t(n.content));
  return t;
}
function Ls(e, t) {
  const n = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), a = new RegExp(`(?:^|[^-\\w.:])${n}\\s*=\\s*["']([^"']*)["']`), i = e.match(a);
  return i ? i[1] : null;
}
function js(e) {
  return !e || e.embeddedRulesDisabled ? null : e.embeddedRules ?? null;
}
function Os(e, t = {}) {
  return e ? e.grammarLoadError !== void 0 || t.entitiesNotExpanded ? "limited" : e.grammar ? "full" : "basic" : "none";
}
function qs(e, t) {
  return Os(e, {
    entitiesNotExpanded: t.some((n) => n.notice === "limited")
  });
}
async function Ps(e, t, n, a, i = {}) {
  const o = xe(e), s = !ke(o), c = $s(e, n, {
    parsed: o,
    references: i.references === !0
  }), l = c.map(
    (p) => s ? p.advisory === "reference" ? "reference" : "relaxng" : "well-formedness"
  ), d = qs(n, c);
  n || (c.push({
    message: ws(t) ? `Schema "${t.replace(/^custom_/, "")}.rng" is not loaded — only well-formedness was checked` : `Schema "${vs(t)}" could not be loaded — only well-formedness was checked`,
    line: 1,
    column: 1,
    severity: "warning",
    code: "schema-not-loaded"
  }), l.push("checker"));
  const u = i.embeddedRules === !1 ? null : js(n);
  for (const p of u ? [u, ...a] : a) {
    await yt(p);
    for (const m of lo(e, p, o))
      c.push(m), l.push("schematron");
  }
  return { errors: c, sources: l, checkingLevel: d, wellFormed: s };
}
function zs(e) {
  return {
    errorCount: e.filter((t) => t.severity === "error" && t.notice !== "skipped").length,
    warningCount: e.filter(
      (t) => t.severity === "warning" && t.notice !== "skipped" && !t.advisory
    ).length,
    referenceWarningCount: e.filter((t) => t.advisory === "reference").length,
    skippedChecks: e.filter((t) => t.notice === "skipped").reduce((t, n) => t + (n.checks ?? 1), 0)
  };
}
const Ms = ["code", "element", "parent", "otherElement", "attribute", "value"], _s = [
  "expectedElements",
  "missingElements",
  "expectedAttributes",
  "missingAttributes",
  "allowedValues"
];
function Bs(e, t, n) {
  const a = t;
  for (const i of Ms) e[i] !== void 0 && (a[i] = e[i]);
  for (const i of _s) {
    const o = e[i];
    o && (n.has(o) || n.set(
      o,
      Object.freeze(o.map((s) => typeof s == "string" ? s : Object.freeze([...s])))
    ), a[i] = n.get(o));
  }
  e.allowedValuesOpen && (t.allowedValuesOpen = !0);
}
function Xs(e, t) {
  const n = /* @__PURE__ */ new Map();
  return e.map((a, i) => {
    const o = {
      severity: a.severity,
      source: t[i] ?? "checker",
      message: a.message,
      line: a.line,
      column: a.column
    };
    return a.endLine !== void 0 && (o.endLine = a.endLine), a.endColumn !== void 0 && (o.endColumn = a.endColumn), a.notice ? o.notice = a.notice : o.source === "checker" && o.severity === "warning" && (o.notice = "not-checked"), a.checks !== void 0 && (o.checks = a.checks), Bs(a, o, n), o;
  });
}
function Fs(e, t, n, a) {
  const i = zs(e), o = e.filter(
    (s, c) => t[c] === "checker" && s.severity === "warning" && !s.notice
  ).length;
  return {
    valid: i.errorCount === 0 && i.warningCount - o === 0 && n === "full" && a,
    wellFormed: a,
    checkingLevel: n,
    errorCount: i.errorCount,
    warningCount: i.warningCount - o,
    referenceWarningCount: i.referenceWarningCount ?? 0,
    skippedChecks: i.skippedChecks ?? 0,
    diagnostics: Xs(e, t)
  };
}
Qo(bs);
const Gs = ["tei_all", "tei_lite"], wa = /* @__PURE__ */ new WeakMap(), ya = new fs();
function va(e, t) {
  const n = Object.freeze({
    id: e.id,
    name: e.name,
    kind: t,
    checkingLevel: e.grammarLoadError !== void 0 ? "limited" : e.grammar ? "full" : "basic",
    embeddedRuleCount: e.embeddedRules ? Jn(e.embeddedRules).active : 0,
    ...e.grammarLoadError !== void 0 ? { grammarLoadError: e.grammarLoadError } : {}
  });
  return wa.set(n, e), n;
}
function Us(e) {
  if (!e) return null;
  const t = wa.get(e);
  if (!t) throw new TypeError("Not a schema returned by loadBuiltinSchema / loadRelaxNgSchema");
  return t;
}
async function Ws(e) {
  if (!Gs.includes(e)) throw new TypeError(`Unknown built-in schema: ${e}`);
  const t = await ya.loadBuiltin(e);
  return await yt(t.embeddedRules), va(t, "builtin");
}
async function Vs(e, t = {}) {
  const n = t.path ?? "schema.rng", a = n.split("/").pop() || n, i = t.resolve ? await Hs(n, e, t.resolve) : [], o = await ya.loadCustomRng(
    e,
    t.name ?? ks(a),
    a,
    { companions: i, mainPath: n, exactPaths: !0 }
  );
  return await yt(o.embeddedRules), va(o, "relaxng");
}
async function Hs(e, t, n) {
  if (!He(t)) return [];
  const a = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
  for (; ; ) {
    const { missing: o } = ca(e, t, (c) => a.get(c) ?? null), s = o.filter((c) => !i.has(c));
    if (s.length === 0) break;
    for (const c of s) {
      i.add(c);
      try {
        const l = await n(c);
        l !== null && a.set(c, l);
      } catch {
      }
    }
  }
  return [...a.entries()].map(([o, s]) => ({ path: o, text: s }));
}
const ka = /* @__PURE__ */ new WeakMap();
async function Ys(e, t = {}) {
  const n = t.path ?? "rules.sch", a = n.split("/").pop() || n, i = t.resolve ? await Zs(n, e, t.resolve) : {}, o = Ji(e, t.name ?? a.replace(/\.[^.]*$/, ""), {
    files: i
  });
  await yt(o);
  const s = Jn(o), c = Object.freeze({
    name: o.name,
    queryBinding: o.queryBinding,
    active: s.active,
    skipped: s.skipped,
    skips: s.skips.map(({ where: l, reason: d, count: u }) => ({ where: l, reason: d, count: u }))
  });
  return ka.set(c, o), c;
}
const Ks = /* @__PURE__ */ new Set([
  "http://purl.oclc.org/dsdl/schematron",
  "http://www.ascc.net/xml/schematron"
]);
async function Zs(e, t, n) {
  const a = {}, i = [
    { path: e, text: t, depth: 0 }
  ], o = /* @__PURE__ */ new Set([e]);
  for (; i.length > 0; ) {
    const { path: s, text: c, depth: l } = i.shift();
    if (l > 20) continue;
    const d = xe(c);
    if (!ke(d))
      for (const u of Array.from(d.getElementsByTagName("*"))) {
        if (u.localName !== "include" || u.namespaceURI !== null && !Ks.has(u.namespaceURI)) continue;
        const p = (u.getAttribute("href") ?? "").split("#")[0];
        if (!p || p in a) continue;
        const m = Qs(s, p);
        if (m === null || o.has(m)) continue;
        o.add(m);
        let g;
        try {
          g = await n(m);
        } catch {
          g = null;
        }
        g !== null && (a[p] = g, i.push({ path: m, text: g, depth: l + 1 }));
      }
  }
  return a;
}
function Qs(e, t) {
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
function Js(e) {
  const t = ka.get(e);
  if (!t) throw new TypeError("Not a rule set returned by loadSchematron");
  return t;
}
const er = (e) => e ? (Array.isArray(e) ? e : [e]).map((t) => Js(t)) : [];
async function tr(e, t = {}) {
  const n = Us(t.schema), { errors: a, sources: i, checkingLevel: o, wellFormed: s } = await Ps(
    e,
    n?.id ?? "none",
    n,
    er(t.schematron),
    { references: t.references !== !1, embeddedRules: t.embeddedRules }
  );
  if (!n) {
    const c = i.indexOf("checker");
    c !== -1 && (a.splice(c, 1), i.splice(c, 1));
  }
  return Fs(a, i, o, s);
}
const nr = {
  "diag.anyElement": "임의의 요소",
  "diag.more": (e) => `… (외 ${e}개)`,
  "diag.badTextValue": (e, t) => `"${e}"은(는) <${t}>의 값으로 유효하지 않습니다`,
  "diag.textNotAllowed": (e) => `<${e}> 안에는 텍스트를 쓸 수 없습니다`,
  "diag.incompleteMissing": (e, t) => `<${e}>이(가) 완전하지 않습니다: ${t}이(가) 빠졌습니다`,
  "diag.incomplete": (e) => `<${e}>이(가) 완전하지 않습니다: 필수 내용이 빠졌습니다`,
  "diag.unknownElement": (e) => `알 수 없는 요소 <${e}>`,
  "diag.notAllowedYet": (e) => `<${e}>은(는) 아직 이 위치에 올 수 없습니다`,
  "diag.notAllowedIn": (e, t) => `<${e}>은(는) <${t}> 안의 이 위치에 올 수 없습니다`,
  "diag.notAllowedAsRoot": (e) => `<${e}>은(는) 문서 요소(루트)로 쓸 수 없습니다`,
  "diag.expected": (e) => `; 올 수 있는 것: ${e}`,
  "diag.wrongNamespace": (e) => `<${e}>의 네임스페이스가 이 스키마와 맞지 않습니다`,
  "diag.attributeNotAllowed": (e, t) => `<${t}>에는 "${e}" 속성을 쓸 수 없습니다`,
  "diag.badAttributeValue": (e, t, n) => `<${n}>의 "${t}" 속성 값 "${e}"이(가) 유효하지 않습니다.`,
  "diag.allowedValues": (e) => ` 허용 값: ${e}`,
  "diag.missingAttributes": (e, t, n) => `<${e}>에 필수 속성이 없습니다: ${n}`,
  "diag.duplicateId": (e, t) => `${e} "${t}"이(가) 중복됩니다 — ID는 문서 안에서 유일해야 합니다`,
  "diag.danglingIdref": (e, t, n) => `<${n}>의 "${t}" 속성에 있는 "${e}"이(가) 문서의 어떤 ID도 가리키지 않습니다`,
  "diag.badPercent": (e, t, n) => `<${n}>의 "${t}" 속성에 있는 "${e}"에서 "%" 뒤에 16진수 두 자리가 없습니다`,
  "diag.twoHashes": (e, t, n) => `<${n}>의 "${t}" 속성에 있는 "${e}"에 "#"이 두 개 이상 있습니다`,
  "diag.danglingPointer": (e, t, n) => `<${n}>의 "${t}" 속성에 있는 "${e}"이(가) 이 문서의 어떤 xml:id도 가리키지 않습니다`,
  "diag.truncated": (e) => `처음 ${e}개의 문제만 표시합니다 — 이 위치부터 문제가 더 있습니다. 이 문제들을 고치면 나머지가 표시됩니다.`,
  "diag.badTagStart": '"<" 뒤에 올 수 없는 문자가 있습니다',
  "diag.orphanClosingTag": (e) => `여는 태그가 없는 닫는 태그 </${e}>`,
  "diag.unclosedTag": (e) => `닫히지 않은 태그 <${e}>`,
  "diag.closingTagMismatch": (e, t) => `</${e}>이(가) 와야 하는데 </${t}>이(가) 있습니다`,
  "diag.notWellFormed": "XML이 정형(well-formed)이 아닙니다",
  "diag.requiresChild": (e, t) => `<${e}>에는 자식 요소 <${t}>이(가) 있어야 합니다`,
  "diag.notAllowedInside": (e, t) => `<${e}>은(는) <${t}> 안에 올 수 없습니다`,
  "diag.unknownAttribute": (e, t) => `<${t}>의 알 수 없는 속성 "${e}"`,
  "diag.badAttributeValueBasic": (e, t, n) => `@${t}의 값 "${e}"이(가) 유효하지 않습니다. 허용 값: ${n}`,
  "diag.missingAttribute": (e, t) => `<${t}>에 필수 속성 "${e}"이(가) 없습니다`,
  "diag.selfClosingNeedsChildren": (e, t) => `<${e}/>은(는) 빈 태그로 닫혀 있지만 자식 요소가 필요합니다: ${t}`,
  "diag.shouldBeEmpty": (e) => `<${e}>은(는) 비어 있어야 하는데 자식 요소가 있습니다`,
  "diag.choiceViolation": (e, t, n) => `<${n}> 안에서 <${e}>은(는) <${t}>와(과) 함께 쓸 수 없습니다 (선택 위반)`,
  "diag.minOccurs": (e, t, n) => `<${n}> 안에 <${e}>이(가) ${t}번 이상 있어야 합니다`,
  "diag.maxOccurs": (e, t, n) => `<${n}> 안에 <${e}>은(는) ${t}번까지만 올 수 있습니다`,
  "diag.entitiesNotExpandedHere": (e) => `제한된 검사: 엔티티 ${e}을(를) 여기서 펼칠 수 없습니다(문서 밖에서 선언되었거나 마크업을 포함) — 문서는 스키마가 아니라 정형성만 검사했습니다`,
  "diag.entityNotExpandedHere": (e) => `제한된 검사: 엔티티 ${e}을(를) 여기서 펼칠 수 없습니다(문서 밖에서 선언되었거나 마크업을 포함) — 문서는 스키마가 아니라 정형성만 검사했습니다`,
  "diag.entitiesNotExpandedBasic": (e) => `제한된 검사: 이 스키마의 기본 검사는 엔티티 ${e}을(를) 펼치지 않습니다 — 문서는 스키마가 아니라 정형성만 검사했습니다`,
  "diag.entityNotExpandedBasic": (e) => `제한된 검사: 이 스키마의 기본 검사는 엔티티 ${e}을(를) 펼치지 않습니다 — 문서는 스키마가 아니라 정형성만 검사했습니다`,
  "diag.customSchemaNotLoaded": (e) => `스키마 "${e}.rng"을(를) 불러오지 않았습니다 — 정형성만 검사했습니다`,
  "diag.builtinSchemaNotLoaded": (e) => `스키마 "${e}"을(를) 불러올 수 없었습니다 — 정형성만 검사했습니다`,
  "diag.fileUnreadable": (e) => `파일을 읽을 수 없습니다: ${e}`,
  "diag.schematronSkipped": (e, t, n) => `[Schematron] “${t}”의 검사 ${e}개를 이 문서에서 평가할 수 없었습니다: ${n}`
};
function $a(e, t) {
  const n = /^(.*), … \((\d+) more\)$/.exec(t), a = (n ? n[1] : t).split(", ").map((i) => i === "any element" ? e("diag.anyElement") : i).join(", ");
  return n ? `${a}, ${e("diag.more", Number(n[2]))}` : a;
}
function Lt(e, t) {
  return t === void 0 ? "" : e("diag.expected", $a(e, t));
}
const X = "([^<>]+)", ar = [
  // RELAX NG engine
  [
    new RegExp(`^"(.*)" is not a valid value for <${X}>$`, "s"),
    (e, t) => e("diag.badTextValue", t[1], t[2])
  ],
  [new RegExp(`^Text is not allowed in <${X}>$`), (e, t) => e("diag.textNotAllowed", t[1])],
  [
    new RegExp(`^<${X}> is incomplete: required content is missing$`),
    (e, t) => e("diag.incomplete", t[1])
  ],
  [
    new RegExp(`^<${X}> is incomplete: missing (.+)$`),
    (e, t) => e("diag.incompleteMissing", t[1], $a(e, t[2]))
  ],
  [new RegExp(`^Unknown element <${X}>$`), (e, t) => e("diag.unknownElement", t[1])],
  [
    new RegExp(`^<${X}> is not allowed here yet(?:; expected (.+))?$`),
    (e, t) => e("diag.notAllowedYet", t[1]) + Lt(e, t[2])
  ],
  [
    new RegExp(`^<${X}> is not allowed here in <${X}>(?:; expected (.+))?$`),
    (e, t) => e("diag.notAllowedIn", t[1], t[2]) + Lt(e, t[3])
  ],
  [
    new RegExp(`^<${X}> is not allowed here as the document element(?:; expected (.+))?$`),
    (e, t) => e("diag.notAllowedAsRoot", t[1]) + Lt(e, t[2])
  ],
  [
    new RegExp(`^<${X}> is in the wrong namespace for this schema$`),
    (e, t) => e("diag.wrongNamespace", t[1])
  ],
  [
    new RegExp(`^Attribute "([^"]+)" is not allowed on <${X}>$`),
    (e, t) => e("diag.attributeNotAllowed", t[1], t[2])
  ],
  [
    new RegExp(
      `^Invalid value "(.*)" for attribute "([^"]+)" on <${X}>\\.(?: Allowed: (.+))?$`,
      "s"
    ),
    (e, t) => e("diag.badAttributeValue", t[1], t[2], t[3]) + (t[4] === void 0 ? "" : e("diag.allowedValues", t[4]))
  ],
  [
    new RegExp(`^<${X}> is missing required attributes?: (.+)$`),
    (e, t) => e("diag.missingAttributes", t[1], /attributes:/.test(t[0]) ? 2 : 1, t[2])
  ],
  [
    /^Duplicate (xml:id|ID) "(.*)" — an ID must be unique in the document$/s,
    (e, t) => e("diag.duplicateId", t[1], t[2])
  ],
  [
    new RegExp(
      `^"(.*)" in attribute "([^"]+)" on <${X}> does not refer to any ID in the document$`,
      "s"
    ),
    (e, t) => e("diag.danglingIdref", t[1], t[2], t[3])
  ],
  [
    new RegExp(
      `^"(.*)" in attribute "([^"]+)" on <${X}> has a "%" that is not followed by two hexadecimal digits$`,
      "s"
    ),
    (e, t) => e("diag.badPercent", t[1], t[2], t[3])
  ],
  [
    new RegExp(`^"(.*)" in attribute "([^"]+)" on <${X}> has more than one "#"$`, "s"),
    (e, t) => e("diag.twoHashes", t[1], t[2], t[3])
  ],
  [
    new RegExp(
      `^"(.*)" in attribute "([^"]+)" on <${X}> points to no xml:id in this document$`,
      "s"
    ),
    (e, t) => e("diag.danglingPointer", t[1], t[2], t[3])
  ],
  [
    /^Only the first (\d+) problems are listed — the document has more from here on\. Fix these and the rest will show\.$/,
    (e, t) => e("diag.truncated", Number(t[1]))
  ],
  // well-formedness and basic checks
  [/^Invalid character after "<"$/, (e) => e("diag.badTagStart")],
  [
    new RegExp(`^Orphan closing tag </${X}> without matching opening tag$`),
    (e, t) => e("diag.orphanClosingTag", t[1])
  ],
  [new RegExp(`^Unclosed tag <${X}>$`), (e, t) => e("diag.unclosedTag", t[1])],
  [
    new RegExp(`^Expected </${X}>, found </${X}>$`),
    (e, t) => e("diag.closingTagMismatch", t[1], t[2])
  ],
  [/^XML is not well-formed$/, (e) => e("diag.notWellFormed")],
  [
    new RegExp(`^<${X}> requires <${X}> child element$`),
    (e, t) => e("diag.requiresChild", t[1], t[2])
  ],
  [
    new RegExp(`^<${X}> is not allowed inside <${X}>$`),
    (e, t) => e("diag.notAllowedInside", t[1], t[2])
  ],
  [
    new RegExp(`^Unknown attribute "([^"]+)" on <${X}>$`),
    (e, t) => e("diag.unknownAttribute", t[1], t[2])
  ],
  [
    /^Invalid value "(.*)" for @([^\s.]+)\. Allowed: (.*)$/s,
    (e, t) => e("diag.badAttributeValueBasic", t[1], t[2], t[3])
  ],
  [
    new RegExp(`^Missing required attribute "([^"]+)" on <${X}>$`),
    (e, t) => e("diag.missingAttribute", t[1], t[2])
  ],
  [
    /^<([^<>/]+)\/> is self-closing but requires children: (.+)$/,
    (e, t) => e("diag.selfClosingNeedsChildren", t[1], t[2])
  ],
  [
    new RegExp(`^<${X}> should be empty but contains children$`),
    (e, t) => e("diag.shouldBeEmpty", t[1])
  ],
  [
    new RegExp(`^<${X}> cannot be used together with <${X}> inside <${X}> \\(choice violation\\)$`),
    (e, t) => e("diag.choiceViolation", t[1], t[2], t[3])
  ],
  [
    new RegExp(`^<${X}> must appear at least (\\d+) time\\(s\\) in <${X}>$`),
    (e, t) => e("diag.minOccurs", t[1], t[2], t[3])
  ],
  [
    new RegExp(`^<${X}> can appear at most (\\d+) time\\(s\\) in <${X}>$`),
    (e, t) => e("diag.maxOccurs", t[1], t[2], t[3])
  ],
  [
    /^Limited checking: the entities (.+) cannot be expanded here \(declared outside the document, or containing markup\) — the document was checked for well-formedness only, not against the schema$/,
    (e, t) => e("diag.entitiesNotExpandedHere", t[1])
  ],
  [
    /^Limited checking: the entity (.+) cannot be expanded here \(declared outside the document, or containing markup\) — the document was checked for well-formedness only, not against the schema$/,
    (e, t) => e("diag.entityNotExpandedHere", t[1])
  ],
  [
    /^Limited checking: the entities (.+) are not expanded by the basic checks of this schema — the document was checked for well-formedness only, not against the schema$/,
    (e, t) => e("diag.entitiesNotExpandedBasic", t[1])
  ],
  [
    /^Limited checking: the entity (.+) are not expanded by the basic checks of this schema — the document was checked for well-formedness only, not against the schema$/,
    (e, t) => e("diag.entityNotExpandedBasic", t[1])
  ],
  // corpus validation
  [
    /^Schema "(.+)\.rng" is not loaded — only well-formedness was checked$/,
    (e, t) => e("diag.customSchemaNotLoaded", t[1])
  ],
  [
    /^Schema "(.+)" could not be loaded — only well-formedness was checked$/,
    (e, t) => e("diag.builtinSchemaNotLoaded", t[1])
  ],
  [/^Could not read file: (.*)$/s, (e, t) => e("diag.fileUnreadable", t[1])],
  // Schematron (the rule's own text is the rule author's and is not translated)
  [
    /^\[Schematron\] (\d+) checks? of “(.+)” could not be evaluated on this document: (.+)$/s,
    (e, t) => e("diag.schematronSkipped", Number(t[1]), t[2], t[3])
  ]
];
function ir(e, t, n) {
  for (const [a, i] of ar) {
    const o = a.exec(n);
    if (o && i(e, o) === n) return i(t, o);
  }
  return n;
}
const Ea = (e) => (t, ...n) => {
  const a = e[t];
  return typeof a == "function" ? a(...n) : a;
}, or = Ea(ea), sr = Ea(nr);
function pr(e, t) {
  const { message: n } = e;
  return t === "ko" ? ir(or, sr, n) : n;
}
const mr = "0.12.0", rr = 4;
class Sa {
  entries = /* @__PURE__ */ new Map();
  get(t, n, a = () => !0) {
    const i = this.entries.get(t), o = i ?? n();
    if (this.entries.delete(t), this.entries.set(t, o), !i) {
      const s = () => {
        this.entries.get(t) === o && this.entries.delete(t);
      };
      o.then((c) => a(c) || s(), s), this.entries.size > rr && this.entries.delete(this.entries.keys().next().value);
    }
    return o;
  }
  clear() {
    this.entries.clear();
  }
}
const Bt = new Sa(), Ta = new Sa();
function lr() {
  Bt.clear(), Ta.clear();
}
const cr = (e) => e === "tei_all" || e === "tei_lite";
function Na(e, t) {
  const {
    text: n,
    fileName: a = t,
    files: i = {}
  } = typeof e == "string" ? { text: e } : e;
  if (typeof n != "string") throw new TypeError("The schema or rule text must be a string");
  const o = Object.keys(i).sort();
  return {
    text: n,
    fileName: a,
    key: JSON.stringify([a, n, ...o.flatMap((s) => [s, i[s]])]),
    resolve: (s) => Object.hasOwn(i, s) ? i[s] : null
  };
}
function dr(e) {
  if (typeof e == "string" && cr(e))
    return Bt.get(
      e,
      () => Ws(e),
      (o) => o.checkingLevel !== "limited"
    );
  const { text: t, fileName: n, key: a, resolve: i } = Na(e, "schema.rng");
  return Bt.get(a, () => Vs(t, { path: n, resolve: i }));
}
function ur(e) {
  const { text: t, fileName: n, key: a, resolve: i } = Na(e, "rules.sch");
  return Ta.get(a, () => Ys(t, { path: n, resolve: i }));
}
async function fr(e, t = {}) {
  if (typeof e != "string") throw new TypeError("The document must be a string");
  Un().status === "failed" && await Wn({ retry: !0 }) && lr();
  const [n, a] = await Promise.all([
    t.schema ? dr(t.schema) : null,
    t.schematron ? ur(t.schematron) : null
  ]);
  return tr(e, {
    schema: n,
    ...a ? { schematron: a } : {},
    references: t.references,
    embeddedRules: t.embeddedRules
  });
}
export {
  rr as CACHE_SIZE,
  ce as SchemaLoadError,
  mr as VERSION,
  lr as clearCache,
  pr as diagnosticText,
  fr as validate
};
