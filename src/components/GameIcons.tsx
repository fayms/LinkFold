import React from 'react';

/** Bespoke inline SVG Title Lockup for Linkfold */
export function LinkfoldLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-4 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        width="56"
        height="56"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
      >
        {/* Back recessed tile */}
        <rect
          x="18"
          y="6"
          width="38"
          height="38"
          rx="8"
          fill="#1B3A33"
          stroke="#D99B26"
          strokeWidth="2.2"
        />
        <rect
          x="23"
          y="11"
          width="28"
          height="28"
          rx="4"
          fill="none"
          stroke="#D99B26"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        {/* Front ivory letterpress tile */}
        <rect
          x="8"
          y="20"
          width="38"
          height="38"
          rx="8"
          fill="#F7F4EB"
          stroke="#C5BEA9"
          strokeWidth="1.5"
        />
        {/* Brass interlock link */}
        <path
          d="M27 28V22C27 17.5 30.5 14 35 14H41C45.5 14 49 17.5 49 22V28C49 32.5 45.5 36 41 36H37"
          fill="none"
          stroke="#D99B26"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Letterpress 'L' monogram */}
        <path
          d="M19 30V48H33"
          fill="none"
          stroke="#16211E"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col">
        <span
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F7F4EB] leading-none"
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
        >
          Linkfold
        </span>
      </div>
    </div>
  );
}

/** Compact HUD Emblem */
export function LinkfoldMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width="26"
      height="26"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="9"
        y="3"
        width="19"
        height="19"
        rx="4"
        fill="#1B3A33"
        stroke="#D99B26"
        strokeWidth="1.6"
      />
      <rect
        x="4"
        y="10"
        width="19"
        height="19"
        rx="4"
        fill="#F7F4EB"
      />
      <path
        d="M10 15V24H17"
        fill="none"
        stroke="#16211E"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * World-matched Brass Wax Seal Pip with 3 readable states:
 * - full: glowing stamped brass wax seal
 * - cracked: just lost / damaged transition
 * - empty: hollow dark recessed socket
 */
export function WaxSealIcon({
  state,
  size = 20,
}: {
  state: 'full' | 'cracked' | 'empty';
  size?: number;
}) {
  if (state === 'empty') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="shrink-0">
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="#0B1715"
          stroke="#3A544E"
          strokeWidth="1.6"
          strokeDasharray="3 2"
        />
        <circle cx="12" cy="12" r="4.5" fill="none" stroke="#283F3A" strokeWidth="1.2" />
      </svg>
    );
  }

  if (state === 'cracked') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="shrink-0">
        <circle cx="12" cy="12" r="9.5" fill="#6F2B24" stroke="#C94A38" strokeWidth="1.5" />
        <path
          d="M9 5L12.5 11L10 14L14 19"
          fill="none"
          stroke="#130A09"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="9.5" fill="#D99B26" stroke="#7A520B" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="6.5" fill="#B87E15" stroke="#F6D58B" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M9.5 8.8V14.8H14.5"
        fill="none"
        stroke="#FFF7E2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Vertical interlocking chain bridge between adjacent words */
export function ChainLinkConnector({
  locked,
  label,
}: {
  locked: boolean;
  label?: string;
}) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-0.5 select-none" aria-hidden="true">
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 24 20" width="18" height="15" className="shrink-0">
          <rect
            x="8"
            y="1"
            width="8"
            height="11"
            rx="4"
            fill="none"
            stroke={locked ? '#34B382' : '#4E6B64'}
            strokeWidth="2"
          />
          <rect
            x="8"
            y="8"
            width="8"
            height="11"
            rx="4"
            fill="none"
            stroke={locked ? '#D99B26' : '#3A544E'}
            strokeWidth="2"
          />
        </svg>
      </div>
      {locked && label && (
        <span className="text-xs font-medium tracking-wide text-[#9FDCC3] anim-snap">
          {label}
        </span>
      )}
    </div>
  );
}
