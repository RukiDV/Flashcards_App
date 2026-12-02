type LogoMarkProps = {
  size?: number
}

// The logo mark: two tilted cards (a flip!) with a white spark ("flash") on the front one.
export function LogoMark({ size = 36 }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        {/* A gradient is a color that changes along a line, here from corner to corner */}
        <linearGradient id="flashflip-back" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ec4899" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="flashflip-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>

      {/* The card behind, turned to the right */}
      <rect
        x="12"
        y="6"
        width="26"
        height="34"
        rx="6"
        fill="url(#flashflip-back)"
        transform="rotate(14 25 23)"
      />
      {/* The card in front, turned to the left */}
      <rect
        x="8"
        y="8"
        width="26"
        height="34"
        rx="6"
        fill="url(#flashflip-front)"
        transform="rotate(-8 21 25)"
      />
      {/* The spark: a four-pointed star */}
      <path
        d="M21 17 L23 23 L29 25 L23 27 L21 33 L19 27 L13 25 L19 23 Z"
        fill="#ffffff"
        transform="rotate(-8 21 25)"
      />
    </svg>
  )
}

// Logo mark and the name "FlashFlip", with "Flip" in a gradient.
// The icon is hidden from screen readers, they just read "FlashFlip".
export function Wordmark() {
  return (
    <span className="brand">
      <LogoMark />
      <span>
        Flash<span className="brand-flip">Flip</span>
      </span>
    </span>
  )
}
