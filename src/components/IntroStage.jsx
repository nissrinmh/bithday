export default function IntroStage({ isActive, isUnlocking, onEnter }) {
  return (
    <section
      className={`stage${isActive ? '' : ' off'}${isUnlocking ? ' unlocking' : ''}`}
      id="s0"
    >
      <div className="mystery-veil" aria-hidden="true" />
      <div className="mystery-veil mystery-veil-2" aria-hidden="true" />
      <div className="t">
        <button type="button" className="welcome-trigger" id="open" onClick={onEnter}>
          <span>Welcome</span>
        </button>
      </div>
    </section>
  );
}
