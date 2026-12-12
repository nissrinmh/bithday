import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { COMFORT_WORDS, TRIBUTE_CHAPTERS } from '../data/content';
import WaxSealContinueButton from './WaxSealContinueButton';

function AntiqueWaxSeal() {
  return (
    <svg className="wax-seal-svg" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="waxOuter" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#b83249" />
          <stop offset="45%" stopColor="#6e0e22" />
          <stop offset="82%" stopColor="#3c0511" />
          <stop offset="100%" stopColor="#1e0207" />
        </radialGradient>
        <radialGradient id="waxWell" cx="62%" cy="65%" r="65%">
          <stop offset="0%" stopColor="#8a182d" />
          <stop offset="55%" stopColor="#580a19" />
          <stop offset="100%" stopColor="#2e040c" />
        </radialGradient>
        <linearGradient id="crestGold" x1="20%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#f8e1a6" />
          <stop offset="45%" stopColor="#d4a652" />
          <stop offset="100%" stopColor="#8c6223" />
        </linearGradient>
        <filter id="sealEmboss" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.8" dy="1.4" stdDeviation="1.2" floodColor="#180205" floodOpacity="0.85" />
        </filter>
      </defs>

      <path
        d="M60,7 C70,6 79,11 87,13 C96,15 103,23 108,32 C114,42 112,51 114,61 C115,71 109,81 105,89 C100,98 92,104 82,109 C72,113 64,112 54,113 C44,114 35,108 27,104 C18,99 12,90 9,80 C6,70 8,60 7,50 C6,39 13,30 18,22 C24,14 33,12 42,9 C49,7 54,8 60,7 Z"
        fill="url(#waxOuter)"
        stroke="#4f0a17"
        strokeWidth="1.2"
      />
      <path
        d="M22,30 C27,20 39,14 52,13 C67,12 81,16 91,25"
        fill="none"
        stroke="rgba(255, 196, 180, 0.25)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="60" r="38" fill="url(#waxWell)" stroke="#270309" strokeWidth="2.2" />
      <circle
        cx="60"
        cy="60"
        r="35.5"
        fill="none"
        stroke="url(#crestGold)"
        strokeWidth="1.1"
        strokeDasharray="2.2 2.4"
        opacity="0.85"
      />
      <circle cx="60" cy="60" r="31.5" fill="none" stroke="rgba(232, 194, 122, 0.35)" strokeWidth="0.7" />

      <g filter="url(#sealEmboss)" fill="url(#crestGold)" stroke="url(#crestGold)" strokeLinejoin="round">
        <path d="M55,86 C41,83 32,72 32,57 C32,48 36,41 40,37" fill="none" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M65,86 C79,83 88,72 88,57 C88,48 84,41 80,37" fill="none" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M35,71 C30,68 29,63 32,60 C35,63 36,67 35,71 Z" strokeWidth="0.4" />
        <path d="M33,60 C28,56 29,50 33,48 C35,52 35,56 33,60 Z" strokeWidth="0.4" />
        <path d="M36,48 C33,44 35,39 39,38 C40,42 39,45 36,48 Z" strokeWidth="0.4" />
        <path d="M43,80 C38,79 35,74 37,71 C41,73 43,76 43,80 Z" strokeWidth="0.4" />
        <path d="M85,71 C90,68 91,63 88,60 C85,63 84,67 85,71 Z" strokeWidth="0.4" />
        <path d="M87,60 C92,56 91,50 87,48 C85,52 85,56 87,60 Z" strokeWidth="0.4" />
        <path d="M84,48 C87,44 85,39 81,38 C80,42 81,45 84,48 Z" strokeWidth="0.4" />
        <path d="M77,80 C82,79 85,74 83,71 C79,73 77,76 77,80 Z" strokeWidth="0.4" />
        <path d="M49,40 L47,33 L53,36 L60,29 L67,36 L73,33 L71,40 Z" strokeWidth="0.8" />
        <circle cx="47" cy="31.5" r="1.4" stroke="none" />
        <circle cx="60" cy="27.2" r="1.7" stroke="none" />
        <circle cx="73" cy="31.5" r="1.4" stroke="none" />
        <path d="M60,42 C63.5,48 64.5,56 62,62 L58,62 C55.5,56 56.5,48 60,42 Z" strokeWidth="0.6" />
        <path d="M58,61 C51,61 45,56 47,50 C49,46 54,48 55,53 C53,51 50,51 50,54 C50,57 54,59 58,59 Z" strokeWidth="0.5" />
        <path d="M62,61 C69,61 75,56 73,50 C71,46 66,48 65,53 C67,51 70,51 70,54 C70,57 66,59 62,59 Z" strokeWidth="0.5" />
        <rect x="52.5" y="62.2" width="15" height="2.2" rx="1" stroke="none" />
        <path d="M60,65 L63.5,71 L60,76 L56.5,71 Z" strokeWidth="0.5" />
      </g>
    </svg>
  );
}

const DECKLED_SCROLL_PATH =
  'M 14,0 L 586,0 ' +
  'C 587,22 581,38 584,60 C 587,82 580,98 583,122 C 586,144 580,164 584,188 ' +
  'C 587,210 579,232 584,256 C 587,278 581,302 584,326 C 586,350 581,374 585,400 ' +
  'L 15,400 ' +
  'C 18,376 12,352 16,328 C 19,304 12,280 15,256 C 18,234 11,210 15,186 ' +
  'C 18,164 12,142 16,120 C 19,98 13,78 16,56 C 19,34 12,18 14,0 Z';

function ScrollBackdropSvg() {
  const uid = useId().replace(/:/g, '');
  const fillId = `scrollBody-${uid}`;
  const edgeId = `scrollRim-${uid}`;
  const vShadeId = `scrollVShade-${uid}`;

  return (
    <svg
      className="scroll-svg-bg"
      viewBox="0 0 600 400"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={fillId} cx="50%" cy="46%" r="68%">
          <stop offset="0%" stopColor="#350a18" />
          <stop offset="52%" stopColor="#1e060f" />
          <stop offset="86%" stopColor="#110308" />
          <stop offset="100%" stopColor="#090204" />
        </radialGradient>
        <linearGradient id={edgeId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5c1329" stopOpacity="0.45" />
          <stop offset="4%" stopColor="#2a0712" stopOpacity="0.22" />
          <stop offset="11%" stopColor="#14040a" stopOpacity="0" />
          <stop offset="89%" stopColor="#14040a" stopOpacity="0" />
          <stop offset="96%" stopColor="#2a0712" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#5c1329" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={vShadeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#040102" stopOpacity="0.82" />
          <stop offset="7%" stopColor="#090205" stopOpacity="0.22" />
          <stop offset="16%" stopColor="#090205" stopOpacity="0" />
          <stop offset="84%" stopColor="#090205" stopOpacity="0" />
          <stop offset="93%" stopColor="#090205" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#040102" stopOpacity="0.84" />
        </linearGradient>
      </defs>

      <path
        d={DECKLED_SCROLL_PATH}
        fill={`url(#${fillId})`}
        stroke="#d4ac63"
        strokeWidth="1.2"
        strokeOpacity="0.52"
      />
      <path d={DECKLED_SCROLL_PATH} fill={`url(#${edgeId})`} />
      <path d={DECKLED_SCROLL_PATH} fill={`url(#${vShadeId})`} />

      {/* Delicate double hairline aristocratic border + corner diamond accents */}
      <rect
        x="28"
        y="14"
        width="544"
        height="372"
        rx="2"
        fill="none"
        stroke="rgba(227, 194, 122, 0.34)"
        strokeWidth="0.9"
      />
      <rect
        x="34"
        y="19"
        width="532"
        height="362"
        rx="1.5"
        fill="none"
        stroke="rgba(227, 194, 122, 0.14)"
        strokeWidth="0.7"
      />
      <g fill="rgba(227, 194, 122, 0.58)">
        <polygon points="28,10.5 31.5,14 28,17.5 24.5,14" />
        <polygon points="572,10.5 575.5,14 572,17.5 568.5,14" />
        <polygon points="28,382.5 31.5,386 28,389.5 24.5,386" />
        <polygon points="572,382.5 575.5,386 572,389.5 568.5,386" />
      </g>
    </svg>
  );
}

function UpwardScrollGlyph() {
  return (
    <span className="page-turn-curl" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <path
          d="M12 18V6M7.5 10.5L12 6l4.5 4.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function QuillNibCursor() {
  return (
    <span className="ink-quill-wrap" aria-hidden="true">
      <svg className="ink-quill-nib" viewBox="0 0 24 24" width="18" height="18" fill="none">
        <path
          d="M20.2 3.2C15.5 3.8 10.2 8.2 7.4 13.8L5.2 19.6L11 17.4C16.6 14.6 21 9.3 21.6 4.6C21.7 3.7 21 3.1 20.2 3.2Z"
          fill="rgba(246, 218, 152, 0.28)"
          stroke="#f8df9c"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M5.2 19.6L11.5 13.3" stroke="#fff2c8" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="5.2" cy="19.6" r="1.4" fill="#ffe6a3" />
      </svg>
    </span>
  );
}

function SheetHeaderOrnament() {
  return (
    <svg className="sheet-crest-divider" viewBox="0 0 240 24" aria-hidden="true">
      <line x1="8" y1="12" x2="94" y2="12" stroke="rgba(227, 194, 122, 0.42)" strokeWidth="1" />
      <line x1="146" y1="12" x2="232" y2="12" stroke="rgba(227, 194, 122, 0.42)" strokeWidth="1" />
      <path
        d="M120,2 C122.5,6 123,10 121.5,14 L118.5,14 C117,10 117.5,6 120,2 Z"
        fill="#e3c27a"
      />
      <path
        d="M118,13 C113,13 109,10 111,6 C113,4 116,6 116,9 C114,8 113,9 113,11 C114,12 116,12 118,12 Z"
        fill="#cfa253"
      />
      <path
        d="M122,13 C127,13 131,10 129,6 C127,4 124,6 124,9 C126,8 127,9 127,11 C126,12 124,12 122,12 Z"
        fill="#cfa253"
      />
      <rect x="115" y="14.5" width="10" height="1.6" rx="0.8" fill="#e3c27a" />
      <path d="M120,17 L122.5,20.5 L120,23 L117.5,20.5 Z" fill="#cfa253" />
    </svg>
  );
}

export default function LetterStage({
  lang,
  isActive,
  sealBroken,
  onBreakSeal,
  onPageTurn,
  onWordChime,
  onContinue,
  t,
}) {
  const sectionRef = useRef(null);
  const unfoldTimerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const prevLangRef = useRef(lang);

  const [unfolding, setUnfolding] = useState(false);
  const [scrollOpened, setScrollOpened] = useState(false);
  const [actIndex, setActIndex] = useState(0);
  const [flipMeta, setFlipMeta] = useState({ dir: 'next', tick: 0 });
  const [quickRender, setQuickRender] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [wordSelection, setWordSelection] = useState(null);

  const [envTilt, setEnvTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 35 });

  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isActive]);

  useEffect(() => {
    if (!sealBroken) {
      setScrollOpened(false);
      return undefined;
    }
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setScrollOpened(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [sealBroken]);

  useEffect(() => {
    return () => {
      if (unfoldTimerRef.current) clearTimeout(unfoldTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevLangRef.current !== lang) {
      prevLangRef.current = lang;
      if (sealBroken) {
        setQuickRender(true);
      }
    }
  }, [lang, sealBroken]);

  const selectAct = useCallback(
    (nextIdx) => {
      if (nextIdx < 0 || nextIdx >= TRIBUTE_CHAPTERS.length || nextIdx === actIndex) return;
      const dir = nextIdx > actIndex ? 'next' : 'prev';
      setQuickRender(false);
      setFlipMeta((prev) => ({ dir, tick: prev.tick + 1 }));
      setActIndex(nextIdx);
      onPageTurn?.(dir);
    },
    [actIndex, onPageTurn]
  );

  useEffect(() => {
    if (!isActive || !sealBroken) return undefined;
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') selectAct(actIndex + 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') selectAct(actIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isActive, sealBroken, actIndex, selectAct]);

  const handleEnvelopeClick = () => {
    if (unfolding || sealBroken) return;
    setQuickRender(false);
    setUnfolding(true);
    onPageTurn?.('next');
    unfoldTimerRef.current = setTimeout(() => {
      setUnfolding(false);
      setActIndex(0);
      setFlipMeta({ dir: 'next', tick: 0 });
      onBreakSeal();
    }, 680);
  };

  const handlePointerTilt = (e, setter, maxDeg) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setter({
      rx: (0.5 - ny) * maxDeg * 2,
      ry: (nx - 0.5) * maxDeg * 2,
      gx: nx * 100,
      gy: ny * 100,
      mx: nx * 100,
      my: ny * 100,
    });
  };

  const handleSheetPointerDown = (e) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleSheetPointerUp = (e, idx) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dy) > 48 && Math.abs(dy) >= Math.abs(dx)) {
      if (dy < 0 && idx < TRIBUTE_CHAPTERS.length - 1) selectAct(idx + 1);
      if (dy > 0 && idx > 0) selectAct(idx - 1);
    } else if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && idx < TRIBUTE_CHAPTERS.length - 1) selectAct(idx + 1);
      if (dx > 0 && idx > 0) selectAct(idx - 1);
    }
  };

  const handleWordClick = () => {
    const nextIdx = Math.floor(Math.random() * COMFORT_WORDS.length);
    setWordSelection((prev) => ({ index: nextIdx, tick: (prev?.tick ?? 0) + 1 }));
    onWordChime();
  };

  const activeChapter = TRIBUTE_CHAPTERS[actIndex] || TRIBUTE_CHAPTERS[0];
  const totalActChars = activeChapter.lines.reduce((sum, l) => sum + l.text.length, 0);

  useEffect(() => {
    if (!isActive || !sealBroken) return undefined;
    if (quickRender) {
      setTypedCount(totalActChars);
      return undefined;
    }

    setTypedCount(0);
    let intervalId = 0;
    const delayTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= totalActChars) {
            clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, 48);
    }, 460);

    return () => {
      clearTimeout(delayTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, sealBroken, actIndex, quickRender, totalActChars]);

  const isLastAct = actIndex === TRIBUTE_CHAPTERS.length - 1;

  return (
    <section ref={sectionRef} className={`stage${isActive ? ' on' : ''}`} id="s1">
      <div className={`wrap s1-wrap${sealBroken ? ' is-open' : ''}`}>
        {!sealBroken && (
          <div className="env-stage" id="sealBox">
            <button
              type="button"
              id="seal"
              className={`envelope-3d${unfolding ? ' opening' : ''}`}
              title={t.sealTitle}
              style={{
                '--rx': `${envTilt.rx.toFixed(2)}deg`,
                '--ry': `${envTilt.ry.toFixed(2)}deg`,
                '--gx': `${envTilt.gx.toFixed(1)}%`,
                '--gy': `${envTilt.gy.toFixed(1)}%`,
              }}
              onPointerMove={(e) => handlePointerTilt(e, setEnvTilt, 10)}
              onPointerLeave={() => setEnvTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
              onClick={handleEnvelopeClick}
            >
              <span className="env-shadow" aria-hidden="true" />
              <span className="env-back" aria-hidden="true" />
              <span className="env-card-peek" aria-hidden="true">
                <small>{t.envBadge}</small>
                <strong>Sary</strong>
              </span>
              <span className="env-sides" aria-hidden="true">
                <span className="env-side-l" />
                <span className="env-side-r" />
              </span>
              <span className="env-front" aria-hidden="true">
                <span className="env-trim" />
                <span className="env-corners" />
                <span className="env-label">
                  <em>{t.envBadge}</em>
                </span>
              </span>
              <span className="env-flap" aria-hidden="true">
                <span className="env-flap-trim" />
                <span className="env-crest">
                  <AntiqueWaxSeal />
                </span>
              </span>
            </button>
            <p className="sub env-hint">{t.h1}</p>
          </div>
        )}

        {sealBroken && (
          <div className="folio-stage">
            <div
              className="folio-tilt-shell"
              style={{
                '--rx': `${cardTilt.rx.toFixed(2)}deg`,
                '--ry': `${cardTilt.ry.toFixed(2)}deg`,
                '--mx': `${cardTilt.mx.toFixed(1)}%`,
                '--my': `${cardTilt.my.toFixed(1)}%`,
              }}
              onPointerMove={(e) => handlePointerTilt(e, setCardTilt, 5)}
              onPointerLeave={() => setCardTilt({ rx: 0, ry: 0, mx: 50, my: 35 })}
            >
              <div className="folio-stack">
                {TRIBUTE_CHAPTERS.map((chapter, idx) => {
                  const isCurrent = idx === actIndex;
                  const isTurned = idx < actIndex;
                  const depth = Math.max(0, idx - actIndex);
                  const stateClass = isCurrent
                    ? !scrollOpened
                      ? 'is-pre-open'
                      : `is-active${flipMeta.dir === 'prev' ? ' anim-unroll-down' : ''}`
                    : isTurned
                      ? 'is-turned'
                      : `is-under depth-${depth}`;

                  let charCursor = 0;

                  return (
                    <article
                      key={chapter.roman}
                      className={`folio-card sheet scroll-sheet ${stateClass}`}
                      style={{
                        zIndex: isCurrent ? 20 : isTurned ? 25 + idx : 20 - depth,
                      }}
                      onPointerDown={isCurrent ? handleSheetPointerDown : undefined}
                      onPointerUp={isCurrent ? (e) => handleSheetPointerUp(e, idx) : undefined}
                    >
                      <div className="scroll-roll scroll-roll-top" aria-hidden="true">
                        <span className="scroll-cap left" />
                        <span className="scroll-cap right" />
                      </div>

                      <div className="scroll-collapse">
                        <div className="scroll-collapse-inner">
                          <div className="scroll-body-frame">
                            <ScrollBackdropSvg />
                            <div className="folio-sheen" aria-hidden="true" />

                            <div className="sheet-content">
                              <SheetHeaderOrnament />
                              <h3 className="folio-title">{chapter.title[lang]}</h3>

                              <div
                                className="folio-body"
                                key={isCurrent ? `on-${idx}` : `off-${idx}`}
                                onClick={
                                  isCurrent && typedCount < totalActChars
                                    ? () => setTypedCount(totalActChars)
                                    : undefined
                                }
                              >
                                {chapter.lines.map((line, lIdx) => {
                                  const lineLen = line.text.length;
                                  const lineStart = charCursor;
                                  charCursor += lineLen;

                                  if (!isCurrent) {
                                    return (
                                      <p
                                        key={lIdx}
                                        className={`folio-line folio-line-${line.lang} is-handwritten`}
                                      >
                                        {line.text}
                                      </p>
                                    );
                                  }

                                  const shown = Math.max(0, Math.min(lineLen, typedCount - lineStart));
                                  const visibleText = line.text.slice(0, shown);
                                  const hiddenText = line.text.slice(shown);
                                  const isWritingHere =
                                    typedCount >= lineStart &&
                                    typedCount < charCursor &&
                                    typedCount < totalActChars;

                                  return (
                                    <p
                                      key={lIdx}
                                      className={`folio-line folio-line-${line.lang} is-handwritten`}
                                    >
                                      <span className="ink-written">{visibleText}</span>
                                      {isWritingHere && <QuillNibCursor />}
                                      {hiddenText && (
                                        <span className="ink-ghost" aria-hidden="true">
                                          {hiddenText}
                                        </span>
                                      )}
                                    </p>
                                  );
                                })}
                              </div>

                              <div className="sheet-footer">
                                {idx > 0 ? (
                                  <button
                                    type="button"
                                    className="sheet-back-link"
                                    onClick={() => selectAct(idx - 1)}
                                  >
                                    {t.prevAct}
                                  </button>
                                ) : (
                                  <span />
                                )}

                                {idx < TRIBUTE_CHAPTERS.length - 1 ? (
                                  <button
                                    type="button"
                                    className="page-turn-btn"
                                    onClick={() => selectAct(idx + 1)}
                                  >
                                    <span className="page-turn-label">{t.nextAct}</span>
                                    <UpwardScrollGlyph />
                                  </button>
                                ) : (
                                  <WaxSealContinueButton
                                    label={t.nx.replace(' →', '')}
                                    ariaLabel={t.nx}
                                    onClick={onContinue}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="scroll-roll scroll-roll-bottom" aria-hidden="true">
                        <span className="scroll-roll-curl" />
                        <span className="scroll-cap left" />
                        <span className="scroll-cap right" />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {isLastAct && (
              <div id="wordBox" className="word-box">
                <div className="word" id="word">
                  {wordSelection !== null && (
                    <span key={wordSelection.tick} className="w">
                      « {COMFORT_WORDS[wordSelection.index][lang]} »
                    </span>
                  )}
                </div>
                <button type="button" className="btn ghost" id="wb" onClick={handleWordClick}>
                  {t.wb}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
