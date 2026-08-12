import Link from 'next/link'

import { CMSLink } from '@/components/Link'
import { ChurchLogo, siteIdentity } from '@/features/brand'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { SceneTransition } from '@/design-system'

export async function Footer() {
  const footerData = await getCachedGlobal('footer', 1)()

  if (footerData?.enabled === false) {
    return null
  }

  const navigationGroups = footerData?.navigationGroups ?? []

  const legacyNavItems = footerData?.navItems ?? []

  const introduction =
    footerData?.introduction ??
    'A parish family gathered in faith, formed by the Gospel, and sent to bear witness.'

  const blessing = footerData?.blessing ?? 'May the peace of Christ remain with you.'

  const signature =
    footerData?.signature ?? 'Crafted with faith. Designed with purpose. Built to bear witness.'

  const year = new Date().getFullYear()

  return (
    <>
      <SceneTransition
        className="-my-px bg-gradient-to-b from-background via-neutral-950/80 to-neutral-950"
        glow
        size="sm"
        variant="light-to-dark"
      />
      <footer className="relative overflow-hidden bg-neutral-950 text-white" data-editorial-footer>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(184,145,72,0.1),transparent_34%)]"
        />

        <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-16 sm:px-8 sm:pt-20 lg:px-10 lg:pt-24">
          <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
            <div className="max-w-xl">
              <Link
                href="/"
                aria-label={`${siteIdentity.nameUppercase} — Home`}
                className="inline-flex items-center gap-5"
              >
                <ChurchLogo className="h-16 w-16 md:h-20 md:w-20" />

                <div>
                  <p className="font-serif text-xl font-semibold tracking-[0.18em] text-white sm:text-2xl">
                    {siteIdentity.nameUppercase}
                  </p>

                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.15em] text-white/50">
                    {siteIdentity.tagline}
                  </p>
                </div>
              </Link>

              <div aria-hidden="true" className="mt-8 h-px w-20 bg-accent" />

              <p className="mt-7 font-serif text-xl leading-8 text-white/85 sm:text-2xl sm:leading-9">
                {introduction}
              </p>

              <div className="mt-8 text-sm leading-7 text-white/55">
                <p>{siteIdentity.englishName}</p>
                <p>{siteIdentity.address}</p>
                <p>{siteIdentity.location}</p>
              </div>
            </div>

            <div>
              {navigationGroups.length > 0 ? (
                <nav aria-label="Footer navigation" className="grid gap-10 sm:grid-cols-3">
                  {navigationGroups.map((group, groupIndex) => (
                    <div key={group.id ?? `${group.label}-${groupIndex}`}>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                        {group.label}
                      </p>

                      <ul className="mt-5 space-y-3">
                        {(group.links ?? []).map(({ link }, index) => (
                          <li key={link?.label ?? index}>
                            <CMSLink
                              {...link}
                              className="text-sm text-white/65 transition-colors duration-300 hover:text-white"
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>
              ) : legacyNavItems.length > 0 ? (
                <nav aria-label="Footer navigation">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    Explore
                  </p>

                  <ul className="mt-5 space-y-3">
                    {legacyNavItems.map(({ link }, index) => (
                      <li key={link?.label ?? index}>
                        <CMSLink
                          {...link}
                          className="text-sm text-white/65 transition-colors duration-300 hover:text-white"
                        />
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
            </div>
          </div>

          <div className="py-12 text-center sm:py-16">
            <p className="mx-auto max-w-3xl text-balance font-serif text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
              {blessing}
            </p>

            <div aria-hidden="true" className="mx-auto mt-8 h-px w-16 bg-accent" />

            <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/50">{signature}</p>
          </div>

          <div className="flex flex-col gap-5 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {siteIdentity.englishName}. All rights reserved.
            </p>

            <div className="flex items-center gap-4">
              <span className="hidden sm:inline">{siteIdentity.fullVietnameseName}</span>

              <ThemeSelector />
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
