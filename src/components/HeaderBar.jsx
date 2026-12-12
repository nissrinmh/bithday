export default function HeaderBar({
  musicOn,
  onToggleMusic,
  volume,
  onVolumeChange,
  t,
}) {
  return (
    <header>
      <div className="pill">
        <button
          id="snd"
          type="button"
          style={musicOn ? { color: 'var(--gold)' } : undefined}
          onClick={onToggleMusic}
        >
          {t.music}
        </button>
        <input
          id="vol"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label={t.volumeLabel}
        />
      </div>
    </header>
  );
}
