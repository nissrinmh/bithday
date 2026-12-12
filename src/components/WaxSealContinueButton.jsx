import { useId } from 'react';

export default function WaxSealContinueButton({ label, onClick, ariaLabel, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const outerId = `btnWaxOut-${uid}`;
  const wellId = `btnWaxWell-${uid}`;
  const goldId = `btnWaxGold-${uid}`;
  const embossId = `btnWaxEmboss-${uid}`;

  return (
    <button
      type="button"
      className={`wax-continue-btn${className ? ` ${className}` : ''}`}
      onClick={onClick}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <svg className="wax-continue-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id={outerId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#b83249" />
            <stop offset="45%" stopColor="#6e0e22" />
            <stop offset="82%" stopColor="#3c0511" />
            <stop offset="100%" stopColor="#1e0207" />
          </radialGradient>
          <radialGradient id={wellId} cx="62%" cy="65%" r="65%">
            <stop offset="0%" stopColor="#8a182d" />
            <stop offset="55%" stopColor="#580a19" />
            <stop offset="100%" stopColor="#2e040c" />
          </radialGradient>
          <linearGradient id={goldId} x1="18%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#ffefc2" />
            <stop offset="45%" stopColor="#d4a652" />
            <stop offset="100%" stopColor="#8c6223" />
          </linearGradient>
          <filter id={embossId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0.8"
              dy="1.4"
              stdDeviation="1.2"
              floodColor="#180205"
              floodOpacity="0.88"
            />
          </filter>
        </defs>

        <path
          d="M60,7 C70,6 79,11 87,13 C96,15 103,23 108,32 C114,42 112,51 114,61 C115,71 109,81 105,89 C100,98 92,104 82,109 C72,113 64,112 54,113 C44,114 35,108 27,104 C18,99 12,90 9,80 C6,70 8,60 7,50 C6,39 13,30 18,22 C24,14 33,12 42,9 C49,7 54,8 60,7 Z"
          fill={`url(#${outerId})`}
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
        <circle
          cx="60"
          cy="60"
          r="41"
          fill={`url(#${wellId})`}
          stroke="#270309"
          strokeWidth="2.2"
        />
        <circle
          cx="60"
          cy="60"
          r="38.5"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="1.1"
          strokeDasharray="2.2 2.4"
          opacity="0.85"
        />
        <circle
          cx="60"
          cy="60"
          r="34.5"
          fill="none"
          stroke="rgba(232, 194, 122, 0.3)"
          strokeWidth="0.7"
        />

        <g filter={`url(#${embossId})`} fill={`url(#${goldId})`} stroke={`url(#${goldId})`}>
          <path
            d="M51,42 L49,35 L54.5,38 L60,31 L65.5,38 L71,35 L69,42 Z"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <circle cx="49" cy="33.5" r="1.2" stroke="none" />
          <circle cx="60" cy="29.5" r="1.5" stroke="none" />
          <circle cx="71" cy="33.5" r="1.2" stroke="none" />

          <path
            d="M40,80 C46,87 53,90 60,90 C67,90 74,87 80,80"
            fill="none"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.82"
          />

          <text
            x="60"
            y="64"
            textAnchor="middle"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="16"
            fontWeight="700"
            letterSpacing="0.7"
            stroke="none"
          >
            {label}
          </text>
          <path
            d="M53,75 L67,75 M63.5,71.5 L67,75 L63.5,78.5"
            fill="none"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </button>
  );
}
