import {useEffect, useRef, useState} from 'react'
import {Link, useRouteLoaderData} from 'react-router'
import type {loader as rootLoader} from '~/root'
import type {Navigation, SiteSettings} from '~/types'
import {OPEN_CONSENT_EVENT, readConsent, saveConsent, type ConsentChoice} from '~/lib/consent'
import {opt} from '~/lib/stega'
import {resolveHref} from './ui/Button'

/** No tag on the page (no GTM_ID, or the Studio's preview) means nothing to ask about. */
function useHasAnalytics() {
  return Boolean(useRouteLoaderData<typeof rootLoader>('root')?.gtmId)
}

/** The privacy or cookie page, once one is listed under Legal links in the Studio. */
function policyHref(navigation?: Navigation, settings?: SiteSettings) {
  return (navigation?.legalLinks ?? [])
    .map((item) => opt(resolveHref({link: item.link}, settings)))
    .find((href) => /privacy|cookie/i.test(href))
}

// Accept and Reject share one style on purpose: refusing has to be as easy, and
// look as easy, as agreeing.
const CHOICE =
  'inline-flex min-h-11 flex-1 items-center justify-center rounded-pill bg-lake px-6 py-2.5 font-semibold text-cream transition-colors hover:bg-lake-soft sm:flex-none'

export function CookieBanner({
  navigation,
  settings,
}: {
  navigation?: Navigation
  settings?: SiteSettings
}) {
  const hasAnalytics = useHasAnalytics()
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  // Decided in the browser, never on the server, so pages stay the same for
  // everyone and remain cacheable.
  useEffect(() => {
    if (!hasAnalytics) return
    if (!readConsent()) setOpen(true)

    const reopen = () => {
      opener.current = document.activeElement as HTMLElement | null
      setOpen(true)
      requestAnimationFrame(() => panel.current?.focus())
    }
    window.addEventListener(OPEN_CONSENT_EVENT, reopen)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen)
  }, [hasAnalytics])

  if (!hasAnalytics || !open) return null

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice)
    setOpen(false)
    opener.current?.focus()
  }
  const policy = policyHref(navigation, settings)

  return (
    // z-30: under the header (z-50) and the open mobile menu (z-40).
    <section
      ref={panel}
      tabIndex={-1}
      aria-label="Cookie choices"
      className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-3xl rounded-panel bg-cream p-5 text-ink shadow-xl ring-1 ring-rule sm:flex sm:items-center sm:gap-6 sm:p-6"
    >
      <div className="text-sm">
        <h2 className="text-base font-bold">Cookies on this site</h2>
        <p className="mt-1">
          We&rsquo;d like to use Google Analytics cookies to see how people use the site, so we can
          improve it. They&rsquo;re only set if you accept.
          {policy ? (
            <>
              {' '}
              <Link to={policy} className="text-teal underline underline-offset-4">
                Read our privacy policy
              </Link>
            </>
          ) : null}
        </p>
      </div>
      <div className="mt-4 flex shrink-0 gap-3 sm:mt-0">
        <button type="button" className={CHOICE} onClick={() => choose('rejected')}>
          Reject
        </button>
        <button type="button" className={CHOICE} onClick={() => choose('accepted')}>
          Accept
        </button>
      </div>
    </section>
  )
}

/** Footer link: changing your mind has to be as easy as choosing was. */
export function CookieSettingsButton({className}: {className?: string}) {
  if (!useHasAnalytics()) return null
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      Cookie settings
    </button>
  )
}
