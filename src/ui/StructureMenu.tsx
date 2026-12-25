/** [화면 6-1] 구조 메뉴: 갈래를 고르면 그 갈래의 단위가 나온다. */
import { useMemo, useState, type ReactNode } from 'react';
import { GENRES, type Genre, type UnitKind } from '../core/structure/kinds.ts';
import { peopleOf } from '../core/structure/people.ts';
import { findSpeaker } from '../core/structure/speaker.ts';
import {
  CROSSING_ANSWERS,
  resolveCrossing,
  type Crossing,
  type CrossingAnswer,
} from '../core/structure/split.ts';
import {
  footnotePlaces,
  makeUnit,
  sectionAround,
  type StructureRequest,
} from '../core/structure/structure.ts';
import { unitText } from '../core/tei/units.ts';
import { findElement, getAttr, type XmlDocument } from '../core/xml/tree.ts';
import { MenuFrame } from './MenuFrame.tsx';
import type { Picked } from './Reader.tsx';
import { short } from './shorten.ts';
import { ACTIONS, REASONS } from './structureWords.ts';
import { TagText } from './TagText.tsx';

interface Props {
  readonly doc: XmlDocument;
  readonly picked: readonly Picked[];
  readonly at: DOMRect;
  readonly genre: Genre | undefined;
  readonly onGenre: (genre: Genre) => void;
  readonly onDone: (doc: XmlDocument, key: number) => void;
  readonly onClose: () => void;
  readonly onTags: () => void;
}

const ENDS = /[.?!…。”"'’)\]」』]$/;
const MAIN_TEXT = /^\s*[[【〔(（]?\s*(본문|원문|경문)/;

export function StructureMenu(props: Props) {
  const { doc, picked, genre, onDone } = props;
  const units = GENRES.find((g) => g.genre === genre)?.units ?? [];
  const [chosen, setChosen] = useState<UnitKind>();
  const unit = units.find((u) => u.kind === chosen) ?? units[0];

  const rows = picked.flatMap((p) => {
    const el = findElement(doc.root, p.unitKey);
    if (!el) return [];
    const text = unitText(el);
    const before = text.slice(0, p.start).trim();
    const words = text.slice(p.start, p.end).trim();
    const partial = words !== text.trim();
    // 문장의 끝에서 끝까지 골랐으면 일부를 고른 것으로, 아니면 끌다가 놓친 것으로 본다.
    const neat =
      (before === '' || ENDS.test(before)) && (text.slice(p.end).trim() === '' || ENDS.test(words));
    return [{ ...p, el, text, words, partial, neat }];
  });
  const partial = rows.some((r) => r.partial);
  const [ownWhole, setWhole] = useState<boolean>();
  const whole = ownWhole ?? rows.some((r) => !r.neat);
  const lines = rows.map((r) => (whole ? r.text.trim() : r.words));
  const ranges = rows.map(({ unitKey, start, end, text }) =>
    whole ? { unitKey, start: 0, end: text.length } : { unitKey, start, end },
  );

  const found = lines.map((l, i) => findSpeaker(l, i < lines.length - 1));
  const [speaker, setSpeaker] = useState<string>();
  const [splitSpeaker, setSplitSpeaker] = useState(true);
  const [ownEach, setEach] = useState<boolean>();
  const speeches = found.filter(Boolean).length;
  const each = ownEach ?? (unit?.kind === 'saying' ? lines.length > 1 : speeches > 1);
  const [ownTitled, setTitled] = useState<boolean>();
  const first = lines[0] ?? '';
  const titled = ownTitled ?? (lines.length > 1 && first.length <= 40 && !ENDS.test(first));
  const [level, setLevel] = useState<'beside' | 'inside'>('beside');
  const [ownQuotes, setQuotes] = useState<readonly number[]>();
  const marked = lines.flatMap((l, i) => (MAIN_TEXT.test(l) ? [i] : []));
  const quotes = ownQuotes ?? (marked.length > 0 ? marked : [0]);
  const places = useMemo(
    () =>
      unit?.kind === 'footnote' && ranges.length === 1
        ? footnotePlaces(doc, ranges[0]?.unitKey ?? -1)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc, unit?.kind, ranges[0]?.unitKey, ranges.length],
  );
  const [place, setPlace] = useState(0);
  const [asking, setAsking] = useState<{ doc: XmlDocument; crossing: Crossing }>();

  const request: StructureRequest | undefined = unit && {
    kind: unit.kind,
    ranges,
    each,
    titled,
    level,
    quotes,
    splitSpeaker,
    ...(speaker === undefined ? {} : { speaker }),
    ...(places[place] ? { place: places[place] } : {}),
  };
  const trial = request && makeUnit(doc, request);
  const refused = trial && !trial.ok && 'refused' in trial ? trial.refused : undefined;

  const go = (from: XmlDocument) => {
    const r = request && makeUnit(from, request);
    if (!r) return;
    if (r.ok) onDone(r.doc, r.key);
    else if ('crossing' in r) setAsking({ doc: from, crossing: r.crossing });
  };

  const people = peopleOf(doc);
  const around = unit?.kind === 'title' && sectionAround(doc, ranges[0]?.unitKey ?? -1);
  const name = speaker ?? found[0]?.name ?? '';

  return (
    <MenuFrame
      label="구조 메뉴"
      at={props.at}
      words={lines.join(' / ')}
      onClose={props.onClose}
      other={{ label: '이름 붙이기', onClick: props.onTags }}
    >
      {asking ? (
        <CrossingQuestion
          crossing={asking.crossing}
          onAnswer={(a) => {
            setAsking(undefined);
            go(resolveCrossing(asking.doc, asking.crossing, a));
          }}
          onCancel={props.onClose}
        />
      ) : (
        <>
          <fieldset className="genres">
            <legend>이 글(또는 이 대목)의 갈래</legend>
            {GENRES.map((g) => (
              <label key={g.genre} className={g.genre === genre ? 'on' : ''}>
                <input
                  type="radio"
                  name="genre"
                  checked={g.genre === genre}
                  onChange={() => {
                    props.onGenre(g.genre);
                    setChosen(undefined);
                    setEach(undefined);
                  }}
                />
                {g.label}
              </label>
            ))}
          </fieldset>
          {!unit ? (
            <p className="hint">갈래를 고르면 그 갈래의 단위가 나옵니다.</p>
          ) : (
            <div className="tag-menu-body">
              <div className="element-list" role="radiogroup" aria-label="단위">
                {units.map((u) => (
                  <label
                    key={u.kind}
                    className={u.kind === unit.kind ? 'element-option on' : 'element-option'}
                  >
                    <input
                      type="radio"
                      name="unit-kind"
                      checked={u.kind === unit.kind}
                      onChange={() => {
                        setChosen(u.kind);
                        setEach(undefined);
                      }}
                    />
                    <span>
                      <b>{u.label}</b> <code>{u.element}</code>
                    </span>
                    <small>{u.description}</small>
                  </label>
                ))}
              </div>
              <form
                className="tag-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!refused) go(doc);
                }}
              >
                {partial && (
                  <Either
                    name="whole"
                    label="줄의 일부만 골랐습니다"
                    value={whole}
                    onChange={setWhole}
                    options={[
                      [true, '그 줄 전체를 쓰기'],
                      [false, '고른 부분만 따로 나누기'],
                    ]}
                  />
                )}
                {unit.kind === 'speech' && lines.length > 1 && speeches > 1 && (
                  <Either
                    name="each"
                    label={`화자의 이름이 ${speeches}번 나옵니다`}
                    value={each}
                    onChange={setEach}
                    options={[
                      [true, '화자가 바뀔 때마다 나누기'],
                      [false, '발언 하나로 묶기'],
                    ]}
                  />
                )}
                {unit.kind === 'speech' && !each && (
                  <>
                    <div className="field">
                      <label htmlFor="speaker">
                        화자 지정 <code>who</code>
                      </label>
                      <input
                        id="speaker"
                        type="text"
                        list="speaker-known"
                        autoComplete="off"
                        value={name}
                        placeholder="누가 한 말인가요"
                        onChange={(e) => setSpeaker(e.target.value)}
                      />
                      <datalist id="speaker-known">
                        {people.map((p) => (
                          <option key={p.id} value={p.name} />
                        ))}
                      </datalist>
                      {people.length > 0 && (
                        <div className="used" aria-label="이 글의 화자">
                          {people.slice(0, 8).map((p) => (
                            <button
                              type="button"
                              key={p.id}
                              aria-pressed={p.name === name}
                              onClick={() => setSpeaker(p.name)}
                            >
                              {p.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {found[0] ? (
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={splitSpeaker}
                          onChange={(e) => setSplitSpeaker(e.target.checked)}
                        />
                        <span>
                          앞의 “{first.slice(0, found[0].end).trim()}”을 화자의 이름{' '}
                          <TagText element="speaker" />
                          (으)로, 나머지를 <TagText element="p" />로 나누기
                        </span>
                      </label>
                    ) : (
                      <p className="hint">
                        화자의 이름과 쌍점까지 함께 고르면 이름과 말한 내용을 나누어 드립니다.
                      </p>
                    )}
                  </>
                )}
                {unit.kind === 'saying' && lines.length > 1 && (
                  <Either
                    name="each"
                    label={`${lines.length}줄을 골랐습니다`}
                    value={each}
                    onChange={setEach}
                    options={[
                      [true, '한 줄이 조목 하나'],
                      [false, '모두 합쳐 조목 하나'],
                    ]}
                  />
                )}
                {unit.kind === 'section' && (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={titled}
                      onChange={(e) => setTitled(e.target.checked)}
                    />
                    <span>
                      첫 줄 “{short(first)}”은 제목 <TagText element="head" />
                    </span>
                  </label>
                )}
                {around && (
                  <Either
                    name="level"
                    label="새 절의 자리"
                    value={level}
                    onChange={setLevel}
                    options={[
                      ['beside', '지금 절과 나란히'],
                      ['inside', '지금 절의 안쪽에'],
                    ]}
                  />
                )}
                {unit.kind === 'gloss' && (
                  <fieldset className="line-roles">
                    <legend>줄마다 무엇인지 골라 주세요</legend>
                    {lines.map((l, i) => (
                      <label key={ranges[i]?.unitKey}>
                        <select
                          aria-label={`${i + 1}째 줄`}
                          value={quotes.includes(i) ? 'quote' : 'p'}
                          onChange={(e) =>
                            setQuotes(
                              e.target.value === 'quote'
                                ? [...quotes, i]
                                : quotes.filter((q) => q !== i),
                            )
                          }
                        >
                          <option value="quote">본문</option>
                          <option value="p">풀이</option>
                        </select>
                        <span>{short(l)}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
                {places.length > 0 && (
                  <Either
                    name="place"
                    label="각주가 달리는 자리"
                    value={place}
                    onChange={setPlace}
                    options={places.map((p, i) => {
                      const el = findElement(doc.root, p.unitKey);
                      const n = el && getAttr(el, 'n');
                      const text = el ? unitText(el).slice(0, p.offset) : '';
                      const at = n ? `${n}번 문단` : '문단';
                      return [
                        i,
                        p.marker ? `${at}의 “…${text.slice(-14).trim()}” 뒤` : `${at}의 맨 끝`,
                      ];
                    })}
                  />
                )}
                {refused && <p className="ask">{REASONS[refused]}</p>}
                <button type="submit" className="primary" disabled={refused !== undefined}>
                  {ACTIONS[unit.kind]}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </MenuFrame>
  );
}

function Either<T extends string | number | boolean>(props: {
  name: string;
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="either">
      <legend>{props.label}</legend>
      {props.options.map(([value, label]) => (
        <label key={String(value)} className="check">
          <input
            type="radio"
            name={props.name}
            checked={props.value === value}
            onChange={() => props.onChange(value)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

function CrossingQuestion(props: {
  crossing: Crossing;
  onAnswer: (answer: CrossingAnswer) => void;
  onCancel: () => void;
}) {
  const { tag, front, back } = props.crossing;
  const words: Readonly<Record<CrossingAnswer, [string, ReactNode]>> = {
    split: ['두 단위에 하나씩 나누어 붙이기', <q>{`${short(front)} | ${short(back)}`}</q>],
    front: ['앞 단위에만 남기기', <q>{short(front)}</q>],
    back: ['뒤 단위에만 남기기', <q>{short(back)}</q>],
    remove: ['태그를 떼고 나누기', <small>글자는 그대로 남고, 딸린 메모는 사라집니다</small>],
  };
  return (
    <div className="ask">
      <p>
        앞서 붙인 <TagText element={tag.name} type={getAttr(tag, 'type')} /> “{short(front)}{' '}
        {short(back)}
        ”이(가) 두 단위에 걸쳐 있습니다. 태그는 한 단위의 안에 있어야 하니, 어떻게 할지 골라 주세요.
      </p>
      {CROSSING_ANSWERS.map((a) => (
        <button key={a} type="button" onClick={() => props.onAnswer(a)}>
          {words[a][0]} {words[a][1]}
        </button>
      ))}
      <button type="button" className="quiet" onClick={props.onCancel}>
        그만두기
      </button>
    </div>
  );
}
