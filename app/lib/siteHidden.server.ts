import {publicClient} from '~/sanity/loader.server'

/**
 * Site settings → "Hide the whole site from search engines".
 *
 * Read from published content only, so a draft tick in the Studio does nothing
 * until it is published. A failed read counts as "not hidden": robots.txt and
 * the sitemap should not flip to blocking everything because Sanity blipped.
 */
export async function isSiteHidden(): Promise<boolean> {
  try {
    return await publicClient.fetch<boolean>(
      /* groq */ `*[_type == "siteSettings" && !(_id in path("drafts.**"))][0].noIndexSite == true`,
    )
  } catch {
    return false
  }
}
