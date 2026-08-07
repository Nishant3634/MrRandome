function SettingsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-3xl tracking-tight text-charcoal-950">Settings</h1>
      <p className="mt-2 text-sm text-charcoal-600">
        App settings will show up here.
      </p>

      <div className="mt-8 flex items-center justify-between rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4">
        <span className="text-sm font-medium text-charcoal-800">
          MrRandom always keeps the warm editorial look — no dark mode switch needed.
        </span>
      </div>
    </section>
  )
}

export default SettingsPage
