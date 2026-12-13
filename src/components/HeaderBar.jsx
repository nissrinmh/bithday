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
          className="sound-icon-btn"
          style={musicOn ? { color: 'var(--gold)' } : undefined}
          onClick={onToggleMusic}
          aria-label={t.music}
          title={t.music}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="M9 18V6.2l9-2V16"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
            <circle cx="15.5" cy="16" r="2.5" fill="currentColor" />
          </svg>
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
