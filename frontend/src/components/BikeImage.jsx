export default function BikeImage({ color = "#c62828", type = "Commuter" }) {
  const scooter = type === "Scooter";
  return (
    <svg viewBox="0 0 320 180" className="bike-svg" role="img" aria-label={type + " bike"}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2a30" /><stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#sky)" />
      <circle cx="262" cy="42" r="22" fill="#e5252a" opacity=".85" />
      <rect y="148" width="320" height="32" fill="#000000" />
      <g fill="none" stroke="#111" strokeWidth="9">
        <circle cx="76" cy="124" r="26" /><circle cx="248" cy="124" r="26" />
      </g>
      <g fill="none" stroke="#e5252a" strokeWidth="3">
        <circle cx="76" cy="124" r="14" /><circle cx="248" cy="124" r="14" />
      </g>
      {scooter ? (
        <g>
          <path d="M76 124 L110 124 Q120 80 160 78 L205 78 L226 56 L238 56 L248 124" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
          <path d="M108 100 Q150 96 190 100 L190 76 L120 76 Z" fill={color} />
          <rect x="226" y="40" width="26" height="8" rx="4" fill="#ddd" />
        </g>
      ) : (
        <g>
          <path d="M76 124 L130 124 L160 86 L226 80 L248 124" fill="none" stroke="#9aa5b1" strokeWidth="6" strokeLinecap="round" />
          <path d="M140 84 Q170 56 214 66 L222 86 L150 94 Z" fill={color} />
          <path d="M96 84 Q120 70 146 82 L140 98 L90 98 Z" fill="#1b1b1b" />
          <path d="M220 66 L232 44 L252 40" fill="none" stroke="#ddd" strokeWidth="5" strokeLinecap="round" />
          <circle cx="236" cy="62" r="8" fill="#ffe28a" />
        </g>
      )}
    </svg>
  );
}
