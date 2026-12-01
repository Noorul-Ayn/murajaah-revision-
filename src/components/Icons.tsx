const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

/** A lawh: the slate used for memorizing. */
export function LawhIcon() {
  return (
    <svg {...base}>
      <path d="M10.5 2.5h3v1.6" />
      <path d="M5 21V9.5C5 6 8.1 4.1 12 4.1S19 6 19 9.5V21z" />
      <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4.5" />
    </svg>
  )
}

/** An open mushaf. */
export function BookIcon() {
  return (
    <svg {...base}>
      <path d="M12 6.5C10 5 7.2 4.5 3.5 4.8v13.4c3.7-.3 6.5.2 8.5 1.8 2-1.6 4.8-2.1 8.5-1.8V4.8C16.8 4.5 14 5 12 6.5z" />
      <path d="M12 6.5V20" />
    </svg>
  )
}

export function HomeIcon() {
  return (
    <svg {...base}>
      <path d="M4 11.5 12 4.5l8 7" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5v-5h4v5" />
    </svg>
  )
}

export function GridIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="4" width="7.5" height="6.5" rx="1.5" />
      <rect x="13" y="4" width="7.5" height="6.5" rx="1.5" />
      <rect x="3.5" y="13.5" width="7.5" height="6.5" rx="1.5" />
      <rect x="13" y="13.5" width="7.5" height="6.5" rx="1.5" />
    </svg>
  )
}

export function SlidersIcon() {
  return (
    <svg {...base}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  )
}

export function MicIcon() {
  return (
    <svg {...base} width="20" height="20">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg {...base} width="22" height="22" fill="currentColor">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  )
}

export function PauseIcon() {
  return (
    <svg {...base} width="22" height="22" fill="currentColor">
      <rect x="6.5" y="5.5" width="3.5" height="13" rx="1" />
      <rect x="14" y="5.5" width="3.5" height="13" rx="1" />
    </svg>
  )
}

/** Points left: in a right-to-left mushaf, the next ayah is to the left. */
export function NextIcon() {
  return (
    <svg {...base} width="22" height="22">
      <path d="M17 6.5v11L9.5 12z" fill="currentColor" />
      <path d="M6.5 6.5v11" strokeWidth="2.2" />
    </svg>
  )
}

export function PrevIcon() {
  return (
    <svg {...base} width="22" height="22">
      <path d="M7 6.5v11l7.5-5.5z" fill="currentColor" />
      <path d="M17.5 6.5v11" strokeWidth="2.2" />
    </svg>
  )
}

export function HeadphonesIcon() {
  return (
    <svg {...base} width="20" height="20">
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3.5" y="14" width="4" height="6" rx="1.5" />
      <rect x="16.5" y="14" width="4" height="6" rx="1.5" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...base} width="22" height="22">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function HeartIcon() {
  return (
    <svg {...base} width="36" height="36">
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />
    </svg>
  )
}
