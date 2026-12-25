import { CARDS } from '../practice/cards.ts';
import { CardPicture } from './CardPicture.tsx';
import { Dialog } from './Dialog.tsx';

/** 원리 카드 한 장. 앞뒤 카드로 넘길 수 있다. */
export function CardDialog({
  number,
  onChange,
  onClose,
}: {
  number: number;
  onChange: (n: number) => void;
  onClose: () => void;
}) {
  const card = CARDS.find((c) => c.number === number) ?? CARDS[0];
  if (!card) return null;
  return (
    <Dialog title={`원리 카드 ${card.number}`} onClose={onClose} wide>
      <article className="principle-card">
        <h3>{card.title}</h3>
        <CardPicture number={card.number} />
        {card.sentences.map((s) => (
          <p key={s}>{s}</p>
        ))}
        <p className="card-question">
          <b>확인 물음</b> {card.question}
        </p>
      </article>
      <nav className="card-nav" aria-label="원리 카드 고르기">
        {CARDS.map((c) => (
          <button
            key={c.number}
            type="button"
            aria-current={c.number === card.number}
            title={c.title}
            onClick={() => onChange(c.number)}
          >
            {c.number}
          </button>
        ))}
      </nav>
    </Dialog>
  );
}
