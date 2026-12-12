import ElegantCrownSvg from './ElegantCrownSvg';
import VoiceMessagePlayer from './VoiceMessagePlayer';

export default function GalleryCard({
  message,
  lang,
  allLoveLabel,
  voiceLabel,
  slideDir,
}) {
  return (
    <div className={`msg-pane msg-anim-${slideDir}`}>
      <div className="msg-header">
        <div className="msg-author-group">
          <span className="msg-crown-badge" aria-hidden="true">
            <ElegantCrownSvg size={22} />
          </span>
          <div className="msg-author-title">
            <h3>{message.n}</h3>
            <span className="msg-author-rule" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="msg-body">
        {message.img && (
          <div className="msg-photo-frame">
            <img src={message.img} alt={message.n} />
          </div>
        )}
        {(message[lang] || message.fr) && (
          <p className="msg-quote">{message[lang] || message.fr}</p>
        )}
        {message.aud && (
          <VoiceMessagePlayer src={message.aud} label={voiceLabel} />
        )}
      </div>

      <div className="msg-footer">
        <span className="msg-bottom-rule" aria-hidden="true" />
        <div className="msg-sign-heart" aria-hidden="true">
          <span className="msg-sign-text">{allLoveLabel}</span>
          <span className="msg-sign-glyph">♡</span>
          <svg className="msg-sign-swoosh" viewBox="0 0 180 18">
            <path
              d="M4,12 Q88,2 176,10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
