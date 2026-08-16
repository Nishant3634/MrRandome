import { NAV_ITEMS } from '../nav'

function FloatingNav({ active, onChange, onSignOut }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border-2 border-charcoal-950/70 bg-charcoal-50 p-1.5 shadow-nav sm:gap-2">
        <span className="flex h-9 shrink-0 items-center gap-2 rounded-full pl-1 pr-2 sm:pl-2 sm:pr-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-jade-500 text-sm font-bold text-white">
            ✎
          </span>
          <span className="hidden font-display text-sm font-bold uppercase tracking-wide text-charcoal-950 md:block">
            MrRandom
          </span>
        </span>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === active
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-all duration-200 sm:px-4 ${
                  isActive
                    ? 'bg-jade-500 text-white shadow-[0_4px_14px_rgba(222,93,20,0.45)]'
                    : 'text-charcoal-700 hover:bg-charcoal-200/70 hover:text-charcoal-950'
                }`}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="ml-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-charcoal-600 transition-colors duration-200 hover:bg-charcoal-200/70 hover:text-charcoal-950 sm:ml-1"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default FloatingNav