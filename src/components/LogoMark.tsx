interface LogoMarkProps {
  className?: string;
}

/** Custom geometric SVG mark combining an interlocking X and O inside a rounded square. */
export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        fill="var(--surface-bg)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      {/* Base O ring */}
      <circle
        cx="32"
        cy="32"
        r="16.5"
        stroke="var(--mark-o)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* Mask + first X diagonal (under bottom arc of O) */}
      <line
        x1="18.5"
        y1="18.5"
        x2="45.5"
        y2="45.5"
        stroke="var(--surface-bg)"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <line
        x1="18.5"
        y1="18.5"
        x2="45.5"
        y2="45.5"
        stroke="var(--mark-x)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* Bottom O arc weaving back over the first X stroke */}
      <path
        d="M 43.7 43.7 A 16.5 16.5 0 0 1 20.3 43.7"
        stroke="var(--surface-bg)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M 43.7 43.7 A 16.5 16.5 0 0 1 20.3 43.7"
        stroke="var(--mark-o)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* Second X diagonal weaving over the top */}
      <line
        x1="45.5"
        y1="18.5"
        x2="18.5"
        y2="45.5"
        stroke="var(--surface-bg)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <line
        x1="45.5"
        y1="18.5"
        x2="18.5"
        y2="45.5"
        stroke="var(--mark-x)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
