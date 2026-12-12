const STAGES = [1, 2, 3, 4];

export default function StageDots({ stage, onSelectStage }) {
  return (
    <nav className="dots" id="dots" aria-label="Chapitres">
      {STAGES.map((i) => (
        <button
          key={i}
          type="button"
          className={stage === i ? 'on' : ''}
          onClick={() => onSelectStage(i)}
          aria-label={String(i)}
        />
      ))}
    </nav>
  );
}
