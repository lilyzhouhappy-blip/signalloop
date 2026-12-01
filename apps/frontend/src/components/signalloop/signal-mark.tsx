/** SignalLoop's selected Signal mark. Keep geometry in sync with the favicon. */
export function SignalMark({ size = 32 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true" focusable="false" style={{ display: 'block', flexShrink: 0 }} data-signalloop-logo="signal">
      <rect width="128" height="128" rx="36" fill="#BFE9FF" />
      <g transform="translate(12.8 12.8) scale(.8)">
        <path d="M92 23A49 49 0 1 0 112 74" stroke="#241421" strokeWidth="15" strokeLinecap="round" />
        <rect x="39" y="65" width="12" height="24" rx="6" fill="#241421" />
        <rect x="58" y="49" width="12" height="40" rx="6" fill="#241421" />
        <rect x="77" y="33" width="12" height="56" rx="6" fill="#241421" />
        <circle cx="109" cy="39" r="10" fill="#F36AD4" />
      </g>
    </svg>
  );
}
