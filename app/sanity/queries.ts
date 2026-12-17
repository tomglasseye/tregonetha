import {defineQuery} from 'groq'

/* ---------------------------------------------------------------- fragments */

const imageFragment = /* groq */ `
  ...,
  "url": asset->url,
  "dimensions": asset->metadata.dimensions,
  "lqip": asset->metadata.lqip,
  alt,
  caption,
  decorative
`

/** Resolves any link kind down to a single href the component can use. */
const linkFragment = /* groq */ `
  ...,
  "href": select(
    kind == "internal" && page->isHomepage == true && defined(anchor) => "/#" + anchor,
    kind == "internal" && page->isHomepage == true => "/",
    kind == "internal" && defined(anchor) => "/" + coalesce(page->slug.current, "") + "#" + anchor,
    kind == "internal" => "/" + coalesce(page->slug.current, ""),
    kind == "external" => url,
    kind == "tel"      => "tel:" + coalesce(phone, *[_type == "siteSettings"][0].phone, ""),
    kind == "email"    => "mailto:" + coalesce(email, *[_type == "siteSettings"][0].email, ""),
    "#"
  ),
  "needsSiteContact": kind in ["tel", "email"] && !defined(phone) && !defined(email)
`

/**
 * The shared text editor (`prose` in the Studio). Use this for every field of
 * that type: without it, links have no address and images have no file.
 */
const proseFragment = /* groq */ `
  ...,
  _type == "figure" => { ${imageFragment} },
  markDefs[] { ..., _type == "link" => { link { ${linkFragment} } } }
`

const ctaFragment = /* groq */ `
  _key, label, variant,
  link { ${linkFragment} }
`

const appearanceFragment = /* groq */ `appearance { tone, spacing, pattern, waveEdge, anchorId }`

/**
 * Section expansion. Only the section types that contain references or images
 * need explicit projections; the rest come through on `...`.
 *
 * Sections switched off in the page builder are dropped here, so they never
 * reach the page — nor the share-image fallback, which looks for a hero.
 */
const sectionsFragment = /* groq */ `
  sections[disabled != true] {
    _key,
    _type,
    ...,
    ${appearanceFragment},
    buttons[] { ${ctaFragment} },

    _type == "hero" => { image { ${imageFragment} } },

    _type == "statement" => { statement[] { ${proseFragment} } },

    _type == "faq" => { items[] { ..., answer[] { ${proseFragment} } } },

    _type == "textWithImage" => {
      body[] { ${proseFragment} },
      image { ${imageFragment} }
    },

    _type == "imageBanner" => { image { ${imageFragment} } },

    _type == "featureList" => {
      items[] {
        _key, title,
        body[] { ${proseFragment} },
        image { ${imageFragment} },
        button { ${ctaFragment} }
      }
    },

    _type == "iconNav" => {
      items[] {
        _key, icon, label, sublabel,
        "href": select(page->isHomepage == true => "/", "/" + page->slug.current)
      }
    },

    _type == "serviceCards" => {
      cards[] {
        _key, summary, icon,
        "title": coalesce(title, page->title),
        "href": select(page->isHomepage == true => "/", "/" + page->slug.current),
        image { ${imageFragment} }
      }
    },

    _type == "testimonials" => {
      "items": select(
        mode == "selected" => selected[]-> { _id, quote, author, location, date, rating },
        *[_type == "testimonial"] | order(coalesce(date, _createdAt) desc) [0...12] {
          _id, quote, author, location, date, rating
        }
      )
    },

    _type == "gallery" => {
      images[] { ${imageFragment} },
      fallbackImages[] { ${imageFragment} }
    },

    _type == "logoStrip" => {
      logos[] { _key, name, image { ${imageFragment} }, link { ${linkFragment} } }
    },

    _type == "menus" => {
      menus[] {
        _key, title, note, groups,
        "fileUrl": file.asset->url
      }
    },

    // Upcoming only: an event drops off the day after it ends. Dates are
    // calendar days, so the comparison runs on the end of that day in UTC.
    _type == "events" => {
      "items": *[_type == "event" && defined(startDate)
        && dateTime(coalesce(endDate, startDate) + "T23:59:59Z") >= dateTime(now())
      ] | order(startDate asc) [0...20] {
        _id, title, startDate, endDate, time, description,
        image { ${imageFragment} },
        button { ${ctaFragment} }
      }
    },

    // Newest first. Carp-only sections skip the silvers.
    _type == "catches" => {
      "items": *[_type == "catchReport" && defined(photo.asset) && defined(date)
        && (^.carpOnly != true || species in ["Common carp", "Mirror carp", "Ghost carp"])
      ] | order(date desc, _createdAt desc) [0...12] {
        _id, species, weight, date, angler, note,
        photo { ${imageFragment} }
      }
    },

    _type == "richText" => { body[] { ${proseFragment} } }
  }
`

const seoFragment = /* groq */ `
  seo {
    title, description, noIndex,
    shareImage { ${imageFragment} }
  }
`

/**
 * The site-wide defaults are stored as `defaultSeo` on siteSettings but the
 * rest of the app reads them as `settings.seo`. Projecting under that name here
 * keeps the two in step — without the alias the default description and the
 * default share image both came back null.
 */
const defaultSeoFragment = /* groq */ `
  "seo": defaultSeo {
    title, description, noIndex,
    shareImage { ${imageFragment} }
  }
`

/** The foot-of-page toggle, or the old one inside the SEO box. */
const noIndexFragment = /* groq */ `"noIndex": noIndex == true || seo.noIndex == true`

/* ------------------------------------------------------------------ queries */

export const SITE_QUERY = defineQuery(/* groq */ `{
  "settings": *[_type == "siteSettings"][0] {
    businessName, tagline, companyNumber,
    phone, phoneLabel, secondaryPhone, secondaryPhoneLabel, emergencyPhone,
    email, address, serviceArea, openingHours,
    instagramHandle, facebookUrl,
    areasServed,
    "logoUrl": logo.asset->url,
    "noIndexSite": noIndexSite == true,
    ${defaultSeoFragment}
  },
  "navigation": *[_type == "navigation"][0] {
    headerLinks[] {
      _key, label, barLabel, showInBar,
      link { ${linkFragment} },
      children[] { _key, label, link { ${linkFragment} } }
    },
    headerCta { ${ctaFragment} },
    footerColumns[] {
      _key, heading,
      links[] { _key, label, link { ${linkFragment} } }
    },
    legalLinks[] { _key, label, link { ${linkFragment} } }
  }
}`)

export const HOME_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && isHomepage == true][0] {
    _id, _type, title, isHomepage,
    "slug": slug.current,
    ${sectionsFragment},
    ${seoFragment},
    ${noIndexFragment}
  }
`)

export const PAGE_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug.current == $slug][0] {
    _id, _type, title,
    "slug": slug.current,
    ${sectionsFragment},
    ${seoFragment},
    ${noIndexFragment}
  }
`)

/** A page by slug. */
export const SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug.current == $slug][0] {
    _id, _type, title, "slug": slug.current, isHomepage, schemaType,
    ${sectionsFragment}, ${seoFragment}, ${noIndexFragment}
  }
`)

/** An old address that should be sent somewhere else. Published docs only. */
export const REDIRECT_QUERY = defineQuery(/* groq */ `
  *[_type == "redirect" && lower(from) in [$path, $pathSlash]][0]{to, permanent}
`)

/** Used to prerender/validate routes at build time. */
export const ALL_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && defined(slug.current)].slug.current
`)
