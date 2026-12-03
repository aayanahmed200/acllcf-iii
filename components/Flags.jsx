export default function Flag({ country }) {
  const flags = {
    gb: (
      <>
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0 60 40M60 0 0 40" stroke="#ffffff" strokeWidth="8" />
        <path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="4" />
        <path d="M30 0v40M0 20h60" stroke="#ffffff" strokeWidth="13" />
        <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" />
      </>
    ),
    fr: (
      <>
        <rect width="20" height="40" fill="#002395" />
        <rect x="20" width="20" height="40" fill="#ffffff" />
        <rect x="40" width="20" height="40" fill="#ed2939" />
      </>
    ),
    de: (
      <>
        <rect width="60" height="13.34" fill="#000000" />
        <rect y="13.34" width="60" height="13.33" fill="#dd0000" />
        <rect y="26.67" width="60" height="13.33" fill="#ffce00" />
      </>
    ),
    pk: (
      <>
        <rect width="60" height="40" fill="#01411c" />
        <rect width="12" height="40" fill="#ffffff" />
        <circle cx="38" cy="20" r="10" fill="#ffffff" />
        <circle cx="41.5" cy="17.5" r="9" fill="#01411c" />
        <path
          d="M45.2 12.6l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z"
          fill="#ffffff"
        />
      </>
    ),
    world: (
      <>
        <rect width="60" height="40" fill="#0d2f4e" />
        <circle cx="30" cy="20" r="13.6" fill="#2f7fae" />
        <circle cx="30" cy="20" r="13.6" fill="none" stroke="#e9dcc4" strokeWidth="1.8" />
        <ellipse cx="30" cy="20" rx="6.2" ry="13.6" fill="none" stroke="#e9dcc4" strokeWidth="1.6" />
        <path d="M16.4 20h27.2" stroke="#e9dcc4" strokeWidth="1.6" strokeLinecap="round" />
      </>
    )
  };

  const shape = flags[country];
  if (!shape) return null;

  return (
    <span className="wing-flag" aria-hidden="true">
      <svg viewBox="0 0 60 40" role="presentation">
        {shape}
      </svg>
    </span>
  );
}
