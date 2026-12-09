import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  data,
  isRouteErrorResponse,
  redirect,
  useRouteLoaderData,
} from 'react-router'
import {Suspense, lazy} from 'react'
import type {Route} from './+types/root'
import stylesheet from './app.css?url'
// The one font file every page needs, preloaded so text never waits on the
// stylesheet to discover it. Vite fingerprints it to the same /assets URL the
// @font-face in app.css points at, so the browser fetches it once.
import montserratLatin from '@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2?url'
import {
  checkPreviewToken,
  isInPreviewFrame,
  isPreviewEnabled,
  previewExitHeaders,
} from './sanity/preview.server'
import {PreviewNotice} from './components/PreviewNotice'

// Visual editing ships only inside the Studio's preview iframe, never to visitors.
const VisualEditing = lazy(() =>
  import('./components/VisualEditing').then((m) => ({default: m.VisualEditing})),
)

export async function loader({request}: Route.LoaderArgs) {
  // /tree-surgery/ and /tree-surgery would otherwise both answer 200 with the
  // same page, splitting whatever ranking either earns. Every URL on the site is
  // written without a trailing slash, so that is the one that wins. The Studio
  // is the exception (it needs its slash), though Netlify serves it as static
  // files before this ever runs.
  const {pathname, search} = new URL(request.url)
  if (pathname.length > 1 && pathname.endsWith('/') && !pathname.startsWith('/studio')) {
    throw redirect(pathname.replace(/\/+$/, '') + search, 301)
  }

  const preview = await isPreviewEnabled(request)
  const inPreviewFrame = await isInPreviewFrame(request)
  // Opening the site normally clears any lingering preview cookie. This is what
  // replaces an exit button: browsing the real site is how you leave preview.
  const headers = await previewExitHeaders(request)

  // Only inside the Studio iframe, and only far enough to say whether drafts
  // will load. The underlying error stays on the server; the browser gets a
  // reason code, not a Sanity message.
  const token = inPreviewFrame ? await checkPreviewToken() : null
  const tokenStatus = token && !token.ok ? ({ok: false, reason: token.reason} as const) : null

  // Google Tag Manager container, from Netlify's environment variables. It is
  // read at request time, so it can be set or changed without touching code.
  // Validated so nothing but a real container ID ever reaches the inline script,
  // and left off inside the Studio's preview iframe so editing the site doesn't
  // count as visits.
  const gtmRaw = process.env.GTM_ID?.trim().toUpperCase()
  const gtmId = !inPreviewFrame && gtmRaw && /^GTM-[A-Z0-9]+$/.test(gtmRaw) ? gtmRaw : null

  return data({preview, inPreviewFrame, tokenStatus, gtmId}, headers ? {headers} : undefined)
}

export const links: Route.LinksFunction = () => [
  // Montserrat is self-hosted (see app.css): no third-party connection and no
  // render-blocking Google Fonts stylesheet in front of first paint.
  {
    rel: 'preload',
    href: montserratLatin,
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  },
  {rel: 'stylesheet', href: stylesheet},

  // All generated from public/favicon.svg by `npm run build:icons`.
  // The SVG is listed alongside the .ico rather than instead of it: evergreen
  // browsers prefer the SVG, while feed readers and link-preview scrapers still
  // probe /favicon.ico blindly.
  {rel: 'icon', href: '/favicon.ico', sizes: '32x32'},
  {rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml'},
  {rel: 'apple-touch-icon', href: '/apple-touch-icon.png'},
  {rel: 'manifest', href: '/site.webmanifest'},
]

/** The standard GTM loader, as Google issues it, with the container ID swapped in. */
function gtmSnippet(id: string) {
  return `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`
}

export function Layout({children}: {children: React.ReactNode}) {
  const data = useRouteLoaderData<typeof loader>('root')
  const gtmId = data?.gtmId
  return (
    <html lang="en-GB">
      <head>
        {/* As high in <head> as possible, per Google's instructions. */}
        {gtmId ? <script dangerouslySetInnerHTML={{__html: gtmSnippet(gtmId)}} /> : null}
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Tints the browser chrome on Android and iOS Safari to match the
            footer, so the site reads as one surface rather than a page floating
            in someone else's UI. */}
        <meta name="theme-color" content="#0e4a43" />
        <Meta />
        <Links />
        {/* Marks that JS is running, so scroll-reveal only hides content it can
            actually reveal again. Inline and blocking so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{__html: "document.documentElement.classList.add('js')"}}
        />
      </head>
      <body data-preview={data?.preview ? 'true' : undefined}>
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{display: 'none', visibility: 'hidden'}}
              title="Google Tag Manager"
            />
          </noscript>
        ) : null}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-input focus:bg-lake focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App({loaderData}: Route.ComponentProps) {
  return (
    <>
      <Outlet />
      {loaderData?.inPreviewFrame ? (
        <>
          <Suspense fallback={null}>
            <VisualEditing />
          </Suspense>
          {loaderData.tokenStatus ? <PreviewNotice status={loaderData.tokenStatus} /> : null}
        </>
      ) : null}
    </>
  )
}

export function ErrorBoundary({error}: Route.ErrorBoundaryProps) {
  let title = 'Something went wrong'
  let message = 'Please try again, or call us on 07974 937649.'

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? 'Page not found' : `${error.status}`
    message =
      error.status === 404
        ? 'That page has moved or never existed. Try the menu, or give us a call.'
        : error.statusText || message
  }

  return (
    <main id="main" className="u-container flex min-h-screen flex-col justify-center py-section">
      <p className="u-eyebrow text-teal">Tregonetha Lake</p>
      <h1 className="u-h2 mt-4 text-lake">{title}</h1>
      <p className="mt-4 max-w-prose text-muted">{message}</p>
      <a
        href="/"
        className="mt-8 inline-flex w-fit rounded-pill bg-lake px-6 py-3 text-cream transition-colors hover:bg-lake-soft"
      >
        Back to the homepage
      </a>
      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="mt-8 overflow-x-auto rounded-panel bg-mist-soft p-4 text-sm">
          {error.stack}
        </pre>
      ) : null}
    </main>
  )
}
