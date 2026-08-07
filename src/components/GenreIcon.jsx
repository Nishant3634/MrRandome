const ICON_PATHS = {
  all: (
    <>
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z" />
      <path d="M19 15l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" />
      <path d="M6 2l.6 1.4L8 4l-1.4.6L6 6l-.6-1.4L4 4l1.4-.6z" />
    </>
  ),
  psychology: (
    <path d="M9.5 2a2.5 2.5 0 0 0-2.5 2.5v.5A2.5 2.5 0 0 0 4 7.5v.3a2.5 2.5 0 0 0-1.9 2.4c0 .9.5 1.8 1.3 2.2a2.5 2.5 0 0 0 .6 4.6 2.5 2.5 0 0 0 4.7 1 2.5 2.5 0 0 0 4.6 0 2.5 2.5 0 0 0 4.7-1 2.5 2.5 0 0 0 .6-4.6 2.5 2.5 0 0 0 1.3-2.2 2.5 2.5 0 0 0-1.9-2.4v-.3A2.5 2.5 0 0 0 17 5a2.5 2.5 0 0 0-3-2.5A2.5 2.5 0 0 0 9.5 2z" />
  ),
  philosophy: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M9.5 14v1.5a1.5 1.5 0 0 0 1.5 1.5h2a1.5 1.5 0 0 0 1.5-1.5V14" />
      <path d="M10 19.5h4" />
    </>
  ),
  mathematics: (
    <path d="M18.2 8.3c-1 0-1.9.5-2.8 1.4L12 13.1l-3.4-3.4C7.7 8.8 6.8 8.3 5.8 8.3 4.3 8.3 3 9.6 3 11.1s1.3 2.8 2.8 2.8c1 0 1.9-.5 2.8-1.4l3.4-3.4 3.4 3.4c.9.9 1.8 1.4 2.8 1.4 1.5 0 2.8-1.3 2.8-2.8s-1.3-2.8-2.8-2.8z" />
  ),
  physics: (
    <>
      <circle cx="12" cy="12" r="1" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(120 12 12)" />
    </>
  ),
  people: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  biology: (
    <>
      <path d="M4 2c5 4 5 16 0 20" />
      <path d="M20 2c-5 4-5 16 0 20" />
      <path d="M6.5 5h11" />
      <path d="M5 12h14" />
      <path d="M6.5 19h11" />
    </>
  ),
  history: (
    <>
      <path d="M5 22h14" />
      <path d="M5 2h14" />
      <path d="M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22" />
      <path d="M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2" />
    </>
  ),
  technology: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M15 2v2M9 2v2M15 20v2M9 20v2M2 15h2M2 9h2M20 15h2M20 9h2" />
    </>
  ),
  economics: (
    <>
      <path d="m22 7-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </>
  ),
  astronomy: (
    <>
      <circle cx="12" cy="12" r="4" />
      <ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-18 12 12)" />
    </>
  ),
  neuroscience: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="6" r="2" />
      <circle cx="12" cy="19" r="2" />
      <path d="M7 6h10" />
      <path d="M6.6 7.6 11.2 17.4" />
      <path d="M17.4 7.6 12.8 17.4" />
    </>
  ),
}

export default function Icon({ id, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICON_PATHS[id] ?? ICON_PATHS.all}
    </svg>
  )
}
