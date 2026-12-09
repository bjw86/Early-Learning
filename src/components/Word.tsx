/** Shows a word with its tricky part highlighted, e.g. fr(ie)nd. */
export function Word({ word, focus, className = '' }: { word: string; focus?: [number, number]; className?: string }) {
  if (!focus) return <span className={`word ${className}`}>{word}</span>;
  const [a, b] = focus;
  return (
    <span className={`word ${className}`}>
      {word.slice(0, a)}
      <mark>{word.slice(a, b + 1)}</mark>
      {word.slice(b + 1)}
    </span>
  );
}
