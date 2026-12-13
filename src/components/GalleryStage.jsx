import { useCallback, useEffect, useRef, useState } from 'react';
import saryNecklaceUrl from '../assets/sary-necklace.png';
import roseClusterUrl from '../assets/rose-cluster.png';
import { createCelebrationMessage } from '../services/celebrationMessages';
import { audioEngine } from '../utils/audioEngine';
import ElegantCrownSvg from './ElegantCrownSvg';
import GalleryCard from './GalleryCard';
import RoseClocheDiorama from './RoseClocheDiorama';
import VoiceMessagePlayer from './VoiceMessagePlayer';
import WaxSealContinueButton from './WaxSealContinueButton';

function MiniRoseCluster({ side }) {
  return (
    <img
      src={roseClusterUrl}
      alt=""
      className={`rose-pill-flora rose-pill-flora-${side}`}
      draggable={false}
      aria-hidden="true"
    />
  );
}

function DiamondHeartPendant() {
  return (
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
  );
}

export default function GalleryStage({
  lang,
  isActive,
  messages,
  onFocusCard,
  onAddMessage,
  onContinue,
  t,
}) {
  const sectionRef = useRef(null);
  const fileInputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const swipeStartRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [turnTick, setTurnTick] = useState(0);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 35 });
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceBlob, setVoiceBlob] = useState(null);
  const [voiceUrl, setVoiceUrl] = useState(null);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const voiceUrlRef = useRef(null);
  const photoPreviewRef = useRef('');

  useEffect(() => {
    voiceUrlRef.current = voiceUrl;
  }, [voiceUrl]);

  useEffect(() => {
    photoPreviewRef.current = photoPreview;
  }, [photoPreview]);

  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isActive]);

  useEffect(() => {
    if (!isComposerOpen && recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
  }, [isComposerOpen]);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        recorderRef.current.stop();
      }
      audioEngine.setVoiceLock('record', false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (voiceUrlRef.current) {
        URL.revokeObjectURL(voiceUrlRef.current);
      }
      if (photoPreviewRef.current) {
        URL.revokeObjectURL(photoPreviewRef.current);
      }
    };
  }, []);

  const totalCount = messages.length;
  const safeActive = activeIndex < totalCount ? activeIndex : 0;

  const goToMessage = useCallback(
    (nextIndex, dir = 'next') => {
      if (totalCount <= 1) return;
      const wrapped = ((nextIndex % totalCount) + totalCount) % totalCount;
      if (wrapped === safeActive) return;
      setSlideDir(dir);
      setTurnTick((prev) => prev + 1);
      setActiveIndex(wrapped);
      onFocusCard?.();
    },
    [totalCount, safeActive, onFocusCard]
  );

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setPhotoName(file.name);
  };

  const handleClearPhoto = () => {
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setPhotoName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (!isActive) return undefined;
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape' && isComposerOpen) {
        setIsComposerOpen(false);
        return;
      }
      if (isComposerOpen) return;
      if (e.key === 'ArrowRight') goToMessage(safeActive + 1, 'next');
      if (e.key === 'ArrowLeft') goToMessage(safeActive - 1, 'prev');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isComposerOpen, safeActive, goToMessage]);

  const handleGlassPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setCardTilt({
      rx: (0.5 - ny) * 6.5,
      ry: (nx - 0.5) * 8.5,
      mx: nx * 100,
      my: ny * 100,
    });
  };

  const handleSwipeStart = (e) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleSwipeEnd = (e) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goToMessage(safeActive + 1, 'next');
      else goToMessage(safeActive - 1, 'prev');
    }
  };

  const handleToggleRecord = async () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
      return;
    }

    audioEngine.setVoiceLock('record', true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks = [];
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      mr.onstop = () => {
        const mimeType = mr.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        setIsRecording(false);
        audioEngine.setVoiceLock('record', false);
        setVoiceBlob(blob);
        setVoiceUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setVoiceStatus(t.ok);
      };

      mr.start();
      setIsRecording(true);
      setSubmitError('');
    } catch {
      audioEngine.setVoiceLock('record', false);
      setVoiceStatus('🎤 ✗');
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    const trimmedName = name.trim() || '♥';
    const trimmedText = text.trim();
    const file = fileInputRef.current?.files?.[0];
    if (!trimmedText && !file && !voiceBlob) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const savedMessage = await createCelebrationMessage({
        authorName: trimmedName,
        text: trimmedText,
        imageFile: file,
        audioBlob: voiceBlob,
      });

      if (voiceUrl) {
        URL.revokeObjectURL(voiceUrl);
      }
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }

      const nextIdx = messages.length;
      onAddMessage(savedMessage);
      setVoiceBlob(null);
      setVoiceUrl(null);
      setVoiceStatus('');
      setPhotoPreview('');
      setPhotoName('');
      setName('');
      setText('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setIsComposerOpen(false);
      setSlideDir('next');
      setTurnTick((prev) => prev + 1);
      setActiveIndex(nextIdx);
      onFocusCard?.();
    } catch {
      setSubmitError(t.postError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentMessage = messages[safeActive] || messages[0];
  const turnPhaseClass =
    turnTick > 0 ? ` card-turn-${slideDir}-${turnTick % 2 === 0 ? 'a' : 'b'}` : '';

  return (
    <section ref={sectionRef} className={`stage${isActive ? ' on' : ''}`} id="s2">
      <DiamondHeartPendant />

      <div className="wrap gallery-wrap">
        <div className="showcase-header">
          <div className="crown-ornament-bar" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-dot" />
            <ElegantCrownSvg size={38} className="header-royal-crown" />
            <span className="ornament-dot" />
            <span className="ornament-line" />
          </div>

          <h2 className="celebration-title">
            {t.t2} <span className="title-heart">♡</span>
          </h2>
          <p className="celebration-sub">{t.h2}</p>

          <div className="sub-diamond-divider" aria-hidden="true">
            <span />
            <i />
            <span />
          </div>
        </div>

        <div className="showcase-stage">
          <button
            type="button"
            className="nav-glass-btn nav-glass-prev"
            onClick={() => goToMessage(safeActive - 1, 'prev')}
            aria-label="‹"
          >
            <span>‹</span>
          </button>

          <div
            className={`royal-glass-card${turnPhaseClass}`}
            id="cards"
            style={{
              '--rx': `${cardTilt.rx.toFixed(2)}deg`,
              '--ry': `${cardTilt.ry.toFixed(2)}deg`,
              '--mx': `${cardTilt.mx.toFixed(1)}%`,
              '--my': `${cardTilt.my.toFixed(1)}%`,
            }}
            onPointerMove={handleGlassPointerMove}
            onPointerLeave={() => setCardTilt({ rx: 0, ry: 0, mx: 50, my: 35 })}
            onPointerDown={handleSwipeStart}
            onPointerUp={handleSwipeEnd}
          >
            {/* Corner glass highlights & specular rim sparkle glints */}
            <span className="glass-rim-sheen" aria-hidden="true" />
            <span className="glass-glint glint-tl" aria-hidden="true" />
            <span className="glass-glint glint-tr" aria-hidden="true" />
            <span className="glass-glint glint-bl" aria-hidden="true" />
            <span className="glass-glint glint-br" aria-hidden="true" />

            <div className="royal-glass-grid">
              <div className="royal-left-alcove">
                <RoseClocheDiorama />
              </div>

              <div className="royal-right-message">
                {currentMessage && (
                  <GalleryCard
                    key={`${safeActive}-${currentMessage.n}`}
                    message={currentMessage}
                    lang={lang}
                    allLoveLabel={t.allLove}
                    voiceLabel={t.voiceMsg}
                    slideDir={slideDir}
                  />
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="nav-glass-btn nav-glass-next"
            onClick={() => goToMessage(safeActive + 1, 'next')}
            aria-label="›"
          >
            <span>›</span>
          </button>
        </div>

        <div className="showcase-bottom-actions">
          <button
            type="button"
            className="rose-compose-btn"
            onClick={() => setIsComposerOpen(true)}
          >
            <MiniRoseCluster side="left" />
            <span className="rose-compose-inner">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                <path
                  d="M19.5 3.5C15 4 9.5 8.5 7 14l-2 6 6-2c5.5-2.5 10-8 10.5-12.5 0-1.2-.8-2-2-2zM7 14l3 3"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{t.add}</span>
              <span className="rose-compose-chevron" aria-hidden="true">
                ›
              </span>
            </span>
            <MiniRoseCluster side="right" />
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

      {isComposerOpen && (
        <div
          className="compose-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsComposerOpen(false)}
        >
          <div className="compose-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="compose-close"
              aria-label="×"
              onClick={() => setIsComposerOpen(false)}
            >
              ×
            </button>

            <div className="compose-crown-head">
              <div className="compose-crown-badge" aria-hidden="true">
                <ElegantCrownSvg size={30} />
              </div>
              <h3>{t.add}</h3>
              <div className="compose-divider" aria-hidden="true">
                <span />
                <i />
                <span />
              </div>
            </div>

            <div className="compose-fields">
              <input
                id="an"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.ph.name}
              />
              <textarea
                id="at"
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t.ph.msg}
              />
            </div>

            <div className="compose-media-bar">
              <input
                ref={fileInputRef}
                id="ap"
                type="file"
                accept="image/*"
                className="compose-file-hidden"
                onChange={handlePhotoSelect}
              />

              <button
                type="button"
                className="compose-photo-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
                  <rect
                    x="3"
                    y="4.5"
                    width="18"
                    height="15"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle cx="8.5" cy="9.5" r="1.4" fill="currentColor" />
                  <path
                    d="M4.5 17l4.5-4.5 3.5 3.2 2.8-2.6L19.5 17"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{photoName || t.pickPhoto}</span>
              </button>

              <button
                type="button"
                className={`compose-rec-btn${isRecording ? ' is-recording' : ''}`}
                id="rec"
                disabled={isSubmitting}
                onClick={handleToggleRecord}
              >
                <span className="rec-dot" aria-hidden="true" />
                <span>{isRecording ? t.stop : t.rec}</span>
              </button>
            </div>

            {photoPreview && (
              <div className="compose-photo-preview">
                <img src={photoPreview} alt={photoName} />
                <button
                  type="button"
                  className="compose-photo-clear"
                  onClick={handleClearPhoto}
                  aria-label="×"
                >
                  ×
                </button>
              </div>
            )}

            {voiceStatus && <p id="rs" className="compose-voice-status">{voiceStatus}</p>}

            {voiceUrl && (
              <div className="compose-audio-wrap">
                <VoiceMessagePlayer src={voiceUrl} label={t.voiceMsg} compact />
              </div>
            )}

            {submitError && <p className="compose-error">{submitError}</p>}

            <div className="compose-submit-wrap">
              <button
                type="button"
                className="compose-submit-btn"
                id="aa"
                disabled={isSubmitting}
                onClick={handleSubmit}
              >
                <span>{isSubmitting ? t.posting : t.post}</span>
                <span className="compose-submit-chevron" aria-hidden="true">
                  ›
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
