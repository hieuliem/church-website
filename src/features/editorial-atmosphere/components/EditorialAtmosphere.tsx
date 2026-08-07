export function EditorialAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      data-editorial-atmosphere
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(184,145,72,0.065),transparent_48%)]" />

      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,250,242,0.025)_0%,transparent_30%,transparent_68%,rgba(184,145,72,0.025)_100%)]" />
    </div>
  )
}
