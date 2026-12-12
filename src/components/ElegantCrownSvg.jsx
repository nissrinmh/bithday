export default function ElegantCrownSvg({ className = '', size = 34 }) {
  return (
    <svg
      className={className}
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 64 46"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="elegantCrownGold" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#fff3ca" />
          <stop offset="48%" stopColor="#e3b864" />
          <stop offset="100%" stopColor="#9d6d28" />
        </linearGradient>
      </defs>

      {/* Pearled tips crowning each spire */}
      <circle cx="8" cy="14.5" r="2.2" fill="url(#elegantCrownGold)" />
      <circle cx="20" cy="8.5" r="2.5" fill="url(#elegantCrownGold)" />
      <circle cx="32" cy="4.5" r="3.1" fill="url(#elegantCrownGold)" />
      <circle cx="44" cy="8.5" r="2.5" fill="url(#elegantCrownGold)" />
      <circle cx="56" cy="14.5" r="2.2" fill="url(#elegantCrownGold)" />

      {/* Central fleur-de-lis & scrolled filigree arches */}
      <path
        d="M12,33 L9,17 C14,22 18,22 20,12 C23,21 28,22 32,9 C36,22 41,21 44,12 C46,22 50,22 55,17 L52,33 Z"
        fill="url(#elegantCrownGold)"
        stroke="#fff3cd"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />

      {/* Openwork delicacy inside crown arches */}
      <path
        d="M19,29 C21,23 25,23 27,29 M37,29 C39,23 43,23 45,29"
        stroke="#2b0713"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Ruby jewel inlays along the royal diadem */}
      <circle cx="32" cy="23.5" r="2.3" fill="#c8183b" stroke="#ffdf9e" strokeWidth="0.6" />
      <circle cx="20" cy="25.5" r="1.5" fill="#c8183b" stroke="#ffdf9e" strokeWidth="0.5" />
      <circle cx="44" cy="25.5" r="1.5" fill="#c8183b" stroke="#ffdf9e" strokeWidth="0.5" />

      {/* Engraved double base rim */}
      <path
        d="M10.5,35.5 Q32,39.5 53.5,35.5"
        stroke="url(#elegantCrownGold)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M12,35.5 Q32,39 52,35.5"
        stroke="#fff2cc"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
