export function IconFolder({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <defs>
        <linearGradient id="fld" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe59a" />
          <stop offset="1" stopColor="#f5b83d" />
        </linearGradient>
      </defs>
      <path fill="url(#fld)" d="M6 14h14l4 4h18v22H6V14z" />
      <path fill="#d89623" d="M6 14h14l2 2H6v-2z" />
    </svg>
  );
}

export function IconThisPC({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect x="8" y="10" width="32" height="22" rx="2" fill="#2d7dd2" />
      <rect x="12" y="14" width="24" height="14" rx="1" fill="#8ec5ff" opacity="0.9" />
      <rect x="18" y="34" width="12" height="4" rx="1" fill="#6b6b6b" />
      <rect x="14" y="38" width="20" height="2" rx="1" fill="#9d9d9d" />
    </svg>
  );
}

export function IconNotepad({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect x="10" y="6" width="28" height="36" rx="2" fill="#f3f3f3" stroke="#c8c8c8" />
      <line x1="16" y1="14" x2="32" y2="14" stroke="#2563eb" strokeWidth="2" />
      <line x1="16" y1="20" x2="32" y2="20" stroke="#bdbdbd" strokeWidth="2" />
      <line x1="16" y1="26" x2="30" y2="26" stroke="#bdbdbd" strokeWidth="2" />
    </svg>
  );
}

export function IconRecycle({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#6bbd6e"
        d="M18 8h12l2 4h8v4H8v-4h8l2-4zm-8 10h28v24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V18z"
      />
      <path fill="#3d8b40" d="M20 22h2v12h-2zm6 0h2v12h-2zm6 0h2v12h-2z" />
    </svg>
  );
}

export function IconEdge({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="24" r="18" fill="#0078d4" />
      <path
        fill="#fff"
        d="M30 14c-4-1-9 0-12 4-5 6-2 14 5 16 2 1 5 0 6-2-3 1-7-1-9-5-2-5 1-11 6-13 4-2 9 0 12 3-1-1-2-2-3-3z"
        opacity="0.9"
      />
    </svg>
  );
}

export function IconFile({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#e8e8e8"
        stroke="#bdbdbd"
        strokeWidth="1"
        d="M10 8h18l8 8v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"
      />
      <path fill="#9e9e9e" d="M28 8v8h8" />
      <rect x="14" y="22" width="20" height="3" rx="1" fill="#757575" />
      <rect x="14" y="28" width="14" height="3" rx="1" fill="#bdbdbd" />
    </svg>
  );
}

export function IconStart({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="3" width="8" height="8" rx="1" fill="currentColor" />
      <rect x="13" y="3" width="8" height="8" rx="1" fill="currentColor" />
      <rect x="3" y="13" width="8" height="8" rx="1" fill="currentColor" />
      <rect x="13" y="13" width="8" height="8" rx="1" fill="currentColor" />
    </svg>
  );
}
