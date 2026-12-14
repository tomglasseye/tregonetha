import {publicClient} from '~/sanity/loader.server'
import {siteUrl} from '~/siteUrl.server'
import {isSiteHidden} from '~/lib/siteHidden.server'

type Entry = {slug: string; isHomepage?: boolean; updatedAt: string; noIndex?: boolean}

/**
 * Only published, indexable pages. The page's "Hide this page from search
 * engines" toggle (or the older one inside SEO) keeps it out.
 */
const SITEMAP_QUERY = /* groq */ `
  *[_type == "page"
    && defined(slug.current)
    && !(_id in path("drafts.**"))
    && noIndex != true
    && seo.noIndex != true
  ]{
    "slug": slug.current,
    isHomepage,
    "updatedAt": _updatedAt
  } | order(slug asc)
`

export async function loader({request}: {request: Request}) {
  const origin = siteUrl(request)
  // The whole site hidden in Site settings: an empty, valid sitemap.
  const pages = (await isSiteHidden()) ? [] : await publicClient.fetch<Entry[]>(SITEMAP_QUERY)

  const urls = pages.map((page) => {
    // The homepage is "/" rather than "", so <loc> matches its canonical URL.
    const path = page.isHomepage ? '/' : `/${page.slug}`
    return [
      '  <url>',
      `    <loc>${origin}${path}</loc>`,
      `    <lastmod>${page.updatedAt.slice(0, 10)}</lastmod>`,
      // The homepage and the service pages are the ones worth crawling often.
      `    <priority>${page.isHomepage ? '1.0' : '0.8'}</priority>`,
      '  </url>',
    ].join('\n')
  })

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n')

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600, stale-while-revalidate=86400',
    },
  })
}
