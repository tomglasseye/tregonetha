import {useEffect, useRef} from 'react'
import {useLocation, useNavigate, useRevalidator} from 'react-router'
import {enableVisualEditing, type HistoryUpdate} from '@sanity/visual-editing'
import {useLiveMode} from '~/sanity/loader'
import {client} from '~/sanity/client'

/**
 * Mounted only in draft mode. Two jobs:
 *  - overlays: click a heading in the preview, land on that field in the Studio
 *  - live mode: content updates stream in without a refresh
 *
 * `history` keeps Presentation's URL bar and the iframe's router in step, both
 * ways. Both halves are needed: Presentation only sends a URL typed into its
 * address bar on to the iframe once the iframe has told it where it currently
 * is. Without the iframe → Studio half, typing a slug such as
 * /testing-playground did nothing at all.
 */
export function VisualEditing() {
  const navigate = useNavigate()
  const location = useLocation()
  const revalidator = useRevalidator()

  // Set by Presentation once the overlay connection is up.
  const report = useRef<((update: HistoryUpdate) => void) | null>(null)
  const current = `${location.pathname}${location.search}${location.hash}`
  const currentRef = useRef(current)
  currentRef.current = current

  useEffect(() => {
    const disable = enableVisualEditing({
      history: {
        subscribe: (navigateComposer) => {
          report.current = navigateComposer
          // Tell Presentation where we are straight away, not just on the next click.
          navigateComposer({type: 'replace', url: currentRef.current})
          return () => {
            if (report.current === navigateComposer) report.current = null
          }
        },
        update: (update) => {
          if (update.type === 'push' || update.type === 'replace') {
            // Presentation sends a path, but accept a full URL on this origin too.
            let url = update.url
            try {
              const parsed = new URL(url, window.location.origin)
              if (parsed.origin === window.location.origin) {
                url = `${parsed.pathname}${parsed.search}${parsed.hash}`
              }
            } catch {}
            if (url !== currentRef.current) {
              void navigate(url, {replace: update.type === 'replace'})
            }
          } else if (update.type === 'pop') {
            void navigate(-1)
          }
        },
      },
    })
    return () => disable()
  }, [navigate])

  // iframe → Studio: every client-side navigation updates Presentation's URL bar.
  useEffect(() => {
    report.current?.({type: 'push', url: current})
  }, [current])

  // Live Content API -> re-run loaders when the dataset changes.
  useLiveMode({
    client,
    onConnect: () => revalidator.revalidate(),
  })

  return null
}
