export function EditorialAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-40 overflow-hidden"
      data-editorial-atmosphere
    >
      <div
        data-editorial-light
        className="absolute -inset-[8%] animate-[editorial-light-drift_var(--editorial-duration-drift)_var(--editorial-ease-breathe)_infinite]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_46%_-8%,rgba(184,145,72,0.075),transparent_46%)]" />

        <div className="absolute inset-0 animate-[editorial-light-breathe_var(--editorial-duration-breathe)_var(--editorial-ease-breathe)_infinite] bg-[radial-gradient(circle_at_78%_62%,rgba(255,250,242,0.038),transparent_36%)]" />
      </div>

      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,250,242,0.025)_0%,transparent_28%,transparent_68%,rgba(184,145,72,0.03)_100%)]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(0,0,0,0.035)_100%)]" />
    </div>
  )
}
