import { NAV_ITEMS } from '../nav'

function Sidebar({ active, onChange }) {
  return (
    <aside className="flex w-16 shrink-0 flex-col border-r-2 border-charcoal-950 bg-charcoal-50 md:w-56">
      <div className="flex h-16 items-center gap-2 border-b-2 border-charcoal-950 px-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-charcoal-950 bg-jade-500 text-sm font-bold text-white">
          ✎
        </span>
        <span className="hidden font-display text-xl uppercase tracking-wide text-charcoal-950 md:block">
          MrRandom
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5 p-2">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === active
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-charcoal-950 bg-jade-500 text-white'
                  : 'border-transparent text-charcoal-600 hover:bg-charcoal-100 hover:text-charcoal-950'
              }`}
            >
              {item.icon}
              <span className="hidden md:block">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar