import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { downloadKeepsakePdf } from '../utils/pdfGenerator';
import ElegantCrownSvg from './ElegantCrownSvg';

export default function CakeStage({
  lang,
  isActive,
  cakeDone,
  finaleVisible,
  onBlowTriggered,
  onRelight,
  onMicLevel,
  t,
}) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [micUnsupported, setMicUnsupported] = useState(false);

  const holdIntervalRef = useRef(null);
  const micIntervalRef = useRef(null);
  const micStreamRef = useRef(null);
  const holdTimeRef = useRef(0);

  const stopAllBlowInputs = useCallback(() => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (micIntervalRef.current) {
      clearInterval(micIntervalRef.current);
      micIntervalRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    holdTimeRef.current = 0;
    setHoldProgress(0);
    setMicActive(false);
    onMicLevel(0);
  }, [onMicLevel]);

  useEffect(() => {
    if (!isActive || cakeDone) {
      stopAllBlowInputs();
    }
  }, [isActive, cakeDone, stopAllBlowInputs]);

  useEffect(() => stopAllBlowInputs, [stopAllBlowInputs]);

  const triggerBlow = useCallback(() => {
    if (cakeDone) return;
    stopAllBlowInputs();
    onBlowTriggered();
  }, [cakeDone, onBlowTriggered, stopAllBlowInputs]);

  const handleHoldStart = () => {
    if (cakeDone) return;
    audioEngine.ensureContext();
    holdTimeRef.current = 0;
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = setInterval(() => {
      holdTimeRef.current += 50;
      setHoldProgress(Math.min(100, holdTimeRef.current / 12));
      if (holdTimeRef.current >= 1200) {
        triggerBlow();
      }
    }, 50);
  };

  const handleHoldEnd = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    holdTimeRef.current = 0;
    if (!micActive) {
      setHoldProgress(0);
    }
  };

  const handleMicStart = async () => {
    if (cakeDone || micActive) return;
    const ctx = audioEngine.ensureContext();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      micStreamRef.current = stream;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      let streak = 0;
      setMicActive(true);

      micIntervalRef.current = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const val = (data[i] - 128) / 128;
          sum += val * val;
        }
        const rms = Math.sqrt(sum / data.length);
        streak = rms > 0.055 ? streak + 1 : Math.max(0, streak - 1);
        setHoldProgress(Math.min(100, streak * 20));
        onMicLevel(rms);
        if (streak >= 5) {
          triggerBlow();
        }
      }, 60);
    } catch {
      setMicUnsupported(true);
    }
  };

  const showCakeUi = isActive && !cakeDone;
  const showFinale = isActive && finaleVisible;

  return (
    <>
      <div id="cakeUI" className={showCakeUi ? 'on' : ''}>
        <div className="cake-btn-row">
          {!micUnsupported && (
            <button
              type="button"
              className="cake-pill-btn"
              id="mic"
              style={micActive ? { opacity: 0.58 } : undefined}
              onClick={handleMicStart}
            >
              {t.mic}
            </button>
          )}
          <button
            type="button"
            className="cake-pill-btn cake-pill-hold"
            id="hb"
            style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldEnd}
            onPointerLeave={handleHoldEnd}
            onPointerCancel={handleHoldEnd}
          >
            <i style={{ width: `${holdProgress}%` }} />
            <span>{t.hold}</span>
          </button>
        </div>
      </div>

      <div id="fin" className={showFinale ? 'on' : ''}>
        <div className="fin-royal-plaque">
          <div className="fin-plaque-crown" aria-hidden="true">
            <span className="fin-plaque-rule" />
            <ElegantCrownSvg size={26} className="header-royal-crown" />
            <span className="fin-plaque-rule" />
          </div>

          <h1 className="fin-title">
            <span className="fin-line fin-line-1">{t.finLines[0]}</span>
            <span className="fin-line fin-line-2">{t.finLines[1]}</span>
          </h1>
        </div>

        <div className="fin-actions">
          <button
            type="button"
            className="cake-pill-btn cake-pill-primary"
            id="pdf"
            onClick={() => downloadKeepsakePdf(lang)}
          >
            {t.pdf}
          </button>
          <button
            type="button"
            className="cake-pill-btn"
            id="relight"
            onClick={onRelight}
          >
            {t.rel}
          </button>
        </div>
      </div>
    </>
  );
}
