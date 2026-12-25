export function CardLink({ number, onOpen }: { number: number; onOpen: (n: number) => void }) {
  return (
    <button type="button" className="card-link" onClick={() => onOpen(number)}>
      원리 카드 {number}
    </button>
  );
}
