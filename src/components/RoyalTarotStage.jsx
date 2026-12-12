import { useEffect, useRef, useState } from 'react';
import { COURT_TAROT_CARDS } from '../data/content';
import saryNecklaceUrl from '../assets/sary-necklace.png';
import ElegantCrownSvg from './ElegantCrownSvg';
import WaxSealContinueButton from './WaxSealContinueButton';

function TarotMotifSvg({ motif }) {
  if (motif === 'crown') {
    return <ElegantCrownSvg size={38} className="tarot-motif-svg" />;
  }
  if (motif === 'masks') {
    return (
      <svg viewBox="0 0 48 40" width="38" height="32" fill="none" className="tarot-motif-svg" aria-hidden="true">
        <path
          d="M7 10c0 12 4.5 21 11.5 22.5C25.5 31 30 22 30 10c-4 2.5-8.5 2.5-11.5 0-3 2.5-7.5 2.5-11.5 0Z"
          fill="url(#tarotGold)"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M12 18c1.5-1.4 3-1.4 4.2 0M20.5 18c1.5-1.4 3-1.4 4.2 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M14 23.5c2.6 2.5 6.4 2.5 9 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M22 14c3.2-1.8 6.8-3.8 10.5-6.2 3.2 2.4 6.5 2.4 9.5.4 0 11-4.2 19-10.5 20.5-2.5-.6-4.7-2-6.5-4"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path d="M29.5 17.2c1.2-1.2 2.4-1.2 3.4 0M36.5 17.2c1.2-1.2 2.4-1.2 3.4 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <defs>
          <linearGradient id="tarotGold" x1="0" y1="0" x2="48" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff1c4" />
            <stop offset="1" stopColor="#b97b2e" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (motif === 'gem') {
    return (
      <svg viewBox="0 0 44 40" width="36" height="32" fill="none" className="tarot-motif-svg" aria-hidden="true">
        <path
          d="M22 36S5 24.5 5 13.5A8.5 8.5 0 0 1 19.8 7.6L22 10.2l2.2-2.6A8.5 8.5 0 0 1 39 13.5C39 24.5 22 36 22 36Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M11 13.5 22 31l11-17.5M6.5 15h31M16.5 8.5 22 15l5.5-6.5"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeOpacity="0.72"
        />
      </svg>
    );
  }
  if (motif === 'chalice') {
    return (
      <svg viewBox="0 0 44 44" width="36" height="36" fill="none" className="tarot-motif-svg" aria-hidden="true">
        <path
          d="M13 8h18l-1.6 10.5c-.7 4.2-3.7 7-7.4 7s-6.7-2.8-7.4-7L13 8Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M22 25.5V36M15.5 36.5h13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M14.5 14h15" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        <circle cx="19" cy="4.5" r="1.1" fill="currentColor" />
        <circle cx="25.5" cy="3.5" r="1.3" fill="currentColor" />
        <circle cx="22.5" cy="6.2" r="0.9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 44 44" width="36" height="36" fill="none" className="tarot-motif-svg" aria-hidden="true">
      <path
        d="M22 4l4.2 12.2L38.5 20l-12.3 3.8L22 36l-4.2-12.2L5.5 20l12.3-3.8L22 4Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M22 11l1.8 6.2L30 19l-6.2 1.8L22 27l-1.8-6.2L14 19l6.2-1.8L22 11Z"
        fill="currentColor"
      />
      <circle cx="9" cy="9" r="1.2" fill="currentColor" />
      <circle cx="35" cy="9" r="1.2" fill="currentColor" />
      <circle cx="9" cy="33" r="1.2" fill="currentColor" />
      <circle cx="35" cy="33" r="1.2" fill="currentColor" />
    </svg>
  );
}

export default function RoyalTarotStage({
  lang,
  isActive,
  onRevealCard,
  onContinue,
  t,
}) {
  const sectionRef = useRef(null);
  const [flippedIds, setFlippedIds] = useState([]);
  const [tilts, setTilts] = useState({});

  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isActive]);

  const toggleCard = (cardId, idx) => {
    setFlippedIds((prev) => {
      const exists = prev.includes(cardId);
      if (!exists) {
        onRevealCard?.(idx);
        return [...prev, cardId];
      }
      onRevealCard?.(idx);
      return prev.filter((id) => id !== cardId);
    });
  };

  const allRevealed = flippedIds.length === COURT_TAROT_CARDS.length;

  const handleRevealToggleAll = () => {
    onRevealCard?.(allRevealed ? 0 : 4);
    if (allRevealed) {
      setFlippedIds([]);
    } else {
      setFlippedIds(COURT_TAROT_CARDS.map((card) => card.id));
    }
  };

  const handleCardPointerMove = (cardId, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilts((prev) => ({
      ...prev,
      [cardId]: {
        rx: (0.5 - ny) * 11,
        ry: (nx - 0.5) * 14,
        mx: nx * 100,
        my: ny * 100,
      },
    }));
  };

  const handleCardPointerLeave = (cardId) => {
    setTilts((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
  };

  return (
    <section ref={sectionRef} className={`stage${isActive ? ' on' : ''}`} id="s3">
      <div className="crystal-pendant sary-necklace" aria-hidden="true">
        <div className="crystal-pendant-glow" />
        <img
          src={saryNecklaceUrl}
          alt=""
          className="crystal-pendant-img"
          draggable={false}
        />
        <span className="pendant-star-glint" />
      </div>

      <div className="wrap tarot-wrap">
        <div className="showcase-header">
          <div className="crown-ornament-bar" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-dot" />
            <ElegantCrownSvg size={36} className="header-royal-crown" />
            <span className="ornament-dot" />
            <span className="ornament-line" />
          </div>

          <h2 className="celebration-title">{t.t3}</h2>
          <p className="celebration-sub">{t.h3}</p>

          <div className="sub-diamond-divider" aria-hidden="true">
            <span />
            <i />
            <span />
          </div>
        </div>

        <div className="tarot-fan-deck" role="list" aria-label={t.t3}>
          {COURT_TAROT_CARDS.map((card, idx) => {
            const isFlipped = flippedIds.includes(card.id);
            const offset = idx - (COURT_TAROT_CARDS.length - 1) / 2;
            const tilt = tilts[card.id] || { rx: 0, ry: 0, mx: 50, my: 35 };

            return (
              <div
                key={card.id}
                role="listitem"
                className={`tarot-slot${isFlipped ? ' is-flipped' : ''}`}
                style={{
                  '--fan-rot': `${offset * 2.6}deg`,
                  '--fan-y': `${Math.abs(offset) * Math.abs(offset) * 5}px`,
                  '--rx': `${tilt.rx.toFixed(2)}deg`,
                  '--ry': `${tilt.ry.toFixed(2)}deg`,
                  '--mx': `${tilt.mx.toFixed(1)}%`,
                  '--my': `${tilt.my.toFixed(1)}%`,
                }}
              >
                <button
                  type="button"
                  className={`tarot-card-3d${isFlipped ? ' flipped' : ''}`}
                  aria-pressed={isFlipped}
                  onClick={() => toggleCard(card.id, idx)}
                  onPointerMove={(e) => handleCardPointerMove(card.id, e)}
                  onPointerLeave={() => handleCardPointerLeave(card.id)}
                >
                  {/* Front (Mystic Royal Arcana Prompt) */}
                  <span className="tarot-face tarot-front">
                    <span className="tarot-sheen" aria-hidden="true" />
                    <span className="tarot-inner-frame">
                      <span className="tarot-corner tl" aria-hidden="true" />
                      <span className="tarot-corner tr" aria-hidden="true" />
                      <span className="tarot-corner bl" aria-hidden="true" />
                      <span className="tarot-corner br" aria-hidden="true" />

                      <span className="tarot-roman">{card.roman}</span>

                      <span className="tarot-medallion" aria-hidden="true">
                        <TarotMotifSvg motif={card.motif} />
                      </span>

                      <span className="tarot-question">
                        {card.question[lang] || card.question.fr}
                      </span>

                      <span className="tarot-cue">✦ {t.tarotFlipHint}</span>
                    </span>
                  </span>

                  {/* Back (Revealed Secret & Anecdote) */}
                  <span className="tarot-face tarot-back">
                    <span className="tarot-sheen" aria-hidden="true" />
                    <span className="tarot-inner-frame tarot-inner-back">
                      <span className="tarot-back-head">
                        <span className="tarot-back-num">{card.roman}</span>
                        <span className="tarot-back-title">
                          {card.title[lang] || card.title.fr}
                        </span>
                      </span>

                      <span className="tarot-back-rule" aria-hidden="true" />

                      <span className="tarot-answer">
                        « {card.answer[lang] || card.answer.fr} »
                      </span>

                      <span className="tarot-back-foot">
                        <span className="tarot-by">— {card.by}</span>
                        <span className="tarot-flip-back-cue">{t.tarotFlipBack} ↻</span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="tarot-controls-bar">
          <span className={`tarot-progress-chip${allRevealed ? ' done' : ''}`}>
            {allRevealed
              ? t.tarotAllDone
              : `${flippedIds.length} / ${COURT_TAROT_CARDS.length} ${t.tarotCount}`}
          </span>

          <button
            type="button"
            className="tarot-deck-action-btn"
            onClick={handleRevealToggleAll}
          >
            {allRevealed ? t.tarotReset : t.tarotRevealAll}
          </button>
        </div>
      </div>

      <div className="showcase-wax-seal-corner">
        <WaxSealContinueButton
          label={t.nx2.replace(' →', '')}
          ariaLabel={t.nx2}
          onClick={onContinue}
        />
      </div>
    </section>
  );
}
