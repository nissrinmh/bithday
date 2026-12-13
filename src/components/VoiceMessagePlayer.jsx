import { useEffect, useId, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';

const WAVE_HEIGHTS = [
  32, 56, 84, 48, 92, 66, 40, 78, 98, 62, 44, 88, 72, 52, 95, 68, 42, 82, 58, 76, 46, 34,
];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function VoiceMessagePlayer({ src, label = 'Message vocal', compact = false }) {
  const lockId = `play-${useId()}`;
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  }, [src]);

  useEffect(() => {
    audioEngine.setVoiceLock(lockId, isPlaying);
  }, [lockId, isPlaying]);

  useEffect(() => {
    return () => {
      audioEngine.setVoiceLock(lockId, false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [lockId]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el || !duration || !Number.isFinite(duration)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.currentTime = ratio * duration;
    setCurrentTime(el.currentTime);
  };

  const progress = duration > 0 && Number.isFinite(duration) ? currentTime / duration : 0;

  return (
    <div className={`royal-audio-player${isPlaying ? ' is-playing' : ''}${compact ? ' compact' : ''}`}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <button
        type="button"
        className="royal-audio-toggle"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? (
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5-11-6.5z" />
          </svg>
        )}
      </button>

      <div className="royal-audio-track-col">
        <div className="royal-audio-meta">
          <span className="royal-audio-tag">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            {label}
          </span>
          <span className="royal-audio-time">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div
          className="royal-audio-wave"
          onClick={handleSeek}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 0)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
        >
          {WAVE_HEIGHTS.map((h, idx) => {
            const barFrac = (idx + 0.5) / WAVE_HEIGHTS.length;
            const lit = barFrac <= progress;
            return (
              <span
                key={idx}
                className={`wave-bar${lit ? ' lit' : ''}`}
                style={{
                  '--h': `${h}%`,
                  animationDelay: `${idx * 0.06}s`,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
