import type {PortableTextBlock} from '@portabletext/react'

export type Tone = 'cream' | 'mist' | 'lake'
export type Spacing = 'normal' | 'tight' | 'none'
export type Pattern = 'none' | 'lines'

export type Appearance = {
  tone?: Tone
  spacing?: Spacing
  pattern?: Pattern
  /** Defaults to true: the section hangs a wavy edge over the next one. */
  waveEdge?: boolean
  anchorId?: string
}

export type SanityImage = {
  _type?: string
  asset?: {_ref?: string; _type?: string}
  url?: string
  alt?: string
  caption?: string
  decorative?: boolean
  hotspot?: {x: number; y: number}
  crop?: {top: number; bottom: number; left: number; right: number}
  lqip?: string
  dimensions?: {width: number; height: number; aspectRatio: number}
}

export type ResolvedLink = {
  kind?: 'internal' | 'external' | 'tel' | 'email'
  href?: string
  newTab?: boolean
  needsSiteContact?: boolean
}

export type Cta = {
  _key?: string
  label?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  link?: ResolvedLink
}

export type Address = {
  line1?: string
  line2?: string
  town?: string
  county?: string
  postcode?: string
}

export type SiteSettings = {
  businessName?: string
  /** Site-wide "hide from search engines" switch. */
  noIndexSite?: boolean
  tagline?: string
  companyNumber?: string
  phone?: string
  phoneLabel?: string
  secondaryPhone?: string
  secondaryPhoneLabel?: string
  emergencyPhone?: string
  email?: string
  address?: Address
  serviceArea?: string
  areasServed?: string[] | null
  openingHours?: {_key?: string; days?: string; hours?: string}[] | null
  instagramHandle?: string
  facebookUrl?: string
  logoUrl?: string
  seo?: Seo
}

export type NavItem = {
  _key?: string
  label?: string
  link?: ResolvedLink
  showInBar?: boolean
  barLabel?: string
  children?: NavItem[] | null
}

export type Navigation = {
  headerLinks?: NavItem[] | null
  headerCta?: Cta
  footerColumns?: {_key?: string; heading?: string; links?: NavItem[] | null}[] | null
  legalLinks?: NavItem[] | null
}

export type Seo = {
  title?: string
  description?: string
  noIndex?: boolean
  shareImage?: SanityImage
}

export type Testimonial = {
  _id?: string
  quote?: string
  author?: string
  location?: string
  date?: string
  rating?: number
}

/** Every section shares these. Individual sections add their own fields. */
export type BaseSection = {
  _key: string
  _type: string
  /** Switched off in the page builder. The query drops these already. */
  disabled?: boolean
  appearance?: Appearance
  heading?: string
  eyebrow?: string
  intro?: string
  buttons?: Cta[] | null
}

export type Section = BaseSection & Record<string, unknown>

export type PageDoc = {
  _id?: string
  _type?: 'page'
  title?: string
  slug?: string
  /** Only ever true on the page rendered at "/". Boolean, so stega-safe. */
  isHomepage?: boolean | null
  sections?: Section[] | null
  seo?: Seo
  /** "Hide this page from search engines", or the older box inside SEO. */
  noIndex?: boolean
  /** What the page describes, for structured data. Set under SEO in Studio. */
  schemaType?: 'BarOrPub' | 'EventVenue' | null
}

export type SiteData = {
  settings?: SiteSettings
  navigation?: Navigation
}

/** Instagram post, normalised from the Behold feed. */
export type InstagramPost = {
  id: string
  permalink: string
  caption?: string
  altText?: string
  mediaType?: string
  thumb: string
  full: string
  width?: number
  height?: number
}

/* ---------------------------------------------------------------------------
   Per-section shapes.

   These replace blanket `as never` casts: each component destructures a real
   type, so layout unions narrow correctly and a typo in a field name is a
   compile error rather than a blank section in production.
--------------------------------------------------------------------------- */

export type HeroSection = BaseSection & {
  _type: 'hero'
  layout?: 'panel' | 'full' | 'banner' | 'split' | 'text'
  standfirst?: string
  showLogo?: boolean
  image?: SanityImage
}

export type StatementSection = BaseSection & {
  _type: 'statement'
  leadIn?: string
  statement?: PortableTextBlock[] | null
}

export type RichTextSection = BaseSection & {
  _type: 'richText'
  body?: PortableTextBlock[] | null
  width?: 'narrow' | 'wide'
}

export type TextWithImageSection = BaseSection & {
  _type: 'textWithImage'
  body?: PortableTextBlock[] | null
  image?: SanityImage
  imagePosition?: 'left' | 'right'
}

export type FeatureItem = {
  _key?: string
  title?: string
  body?: PortableTextBlock[] | null
  image?: SanityImage
  button?: Cta
}

export type FeatureListSection = BaseSection & {
  _type: 'featureList'
  layout?: 'alternating' | 'numbered' | 'cards' | 'compact'
  items?: FeatureItem[] | null
}

export type ServiceCard = {
  _key?: string
  title?: string
  summary?: string
  href?: string
  icon?: string
  image?: SanityImage
}

export type ServiceCardsSection = BaseSection & {
  _type: 'serviceCards'
  cards?: ServiceCard[] | null
}

export type TestimonialsSection = BaseSection & {
  _type: 'testimonials'
  mode?: 'latest' | 'selected'
  limit?: number
  layout?: 'grid' | 'carousel' | 'single'
  items?: Testimonial[] | null
}

export type GallerySection = BaseSection & {
  _type: 'gallery'
  source?: 'instagram' | 'sanity'
  limit?: number
  showCaptions?: boolean
  linkPostsToInstagram?: boolean
  images?: SanityImage[] | null
  fallbackImages?: SanityImage[] | null
  layout?: 'masonry' | 'grid' | 'strip'
  showFollowButton?: boolean
}

export type CallToActionSection = BaseSection & {
  _type: 'callToAction'
  body?: string
  tone?: 'standard' | 'urgent'
  showPhone?: boolean
}

export type ContactFormSection = BaseSection & {
  _type: 'contactForm'
  fields?: string[] | null
  serviceOptions?: string[] | null
  formName?: string
  submitLabel?: string
  successMessage?: string
  consentText?: string
  showContactDetailsAlongside?: boolean
}

export type ContactDetailsSection = BaseSection & {
  _type: 'contactDetails'
  showPhone?: boolean
  showEmail?: boolean
  showAddress?: boolean
  showSocials?: boolean
  showMap?: boolean
}

export type FaqItem = {_key?: string; question?: string; answer?: PortableTextBlock[] | null}

export type FaqSection = BaseSection & {
  _type: 'faq'
  items?: FaqItem[] | null
  emitStructuredData?: boolean
}

export type LogoItem = {_key?: string; name?: string; image?: SanityImage; link?: ResolvedLink}

export type LogoStripSection = BaseSection & {
  _type: 'logoStrip'
  logos?: LogoItem[] | null
}

export type StatItem = {_key?: string; value?: string; label?: string}

export type StatsSection = BaseSection & {
  _type: 'stats'
  items?: StatItem[] | null
}

export type ImageBannerSection = BaseSection & {
  _type: 'imageBanner'
  image?: SanityImage
  height?: 'short' | 'medium' | 'tall'
  overlayText?: string
}

export type PriceTableSection = BaseSection & {
  _type: 'priceTable'
  tables?:
    | {
        _key?: string
        title?: string
        note?: string
        columns?: string[] | null
        rows?: {_key?: string; cells?: string[] | null}[] | null
      }[]
    | null
  footnote?: string
}

export type InfoItem = {_key?: string; label?: string; value?: string; note?: string}

export type InfoListSection = BaseSection & {
  _type: 'infoList'
  layout?: 'rows' | 'cards'
  items?: InfoItem[] | null
}

export type MenuItem = {_key?: string; name?: string; description?: string; price?: string; dietary?: string}

export type MenusSection = BaseSection & {
  _type: 'menus'
  menus?:
    | {
        _key?: string
        title?: string
        note?: string
        fileUrl?: string | null
        groups?: {_key?: string; heading?: string; items?: MenuItem[] | null}[] | null
      }[]
    | null
  footnote?: string
}

export type EventDoc = {
  _id?: string
  title?: string
  startDate?: string
  endDate?: string
  time?: string
  description?: string
  image?: SanityImage
  button?: Cta
}

export type EventsSection = BaseSection & {
  _type: 'events'
  limit?: number
  emptyMessage?: string
  items?: EventDoc[] | null
}

export type CatchReport = {
  _id?: string
  species?: string
  weight?: string
  date?: string
  angler?: string
  note?: string
  photo?: SanityImage
}

export type CatchesSection = BaseSection & {
  _type: 'catches'
  carpOnly?: boolean
  limit?: number
  items?: CatchReport[] | null
}

export type EmbedSection = BaseSection & {
  _type: 'embed'
  embedUrl?: string
  height?: number
  title?: string
}

export type CampsuiteSection = BaseSection & {
  _type: 'campsuite'
  layout?: 'search' | 'bar' | 'calendar'
  calendars?: {_key: string; label?: string; typeId?: number}[] | null
}

export type AnySection =
  | HeroSection
  | StatementSection
  | RichTextSection
  | TextWithImageSection
  | FeatureListSection
  | ServiceCardsSection
  | TestimonialsSection
  | GallerySection
  | CallToActionSection
  | ContactFormSection
  | ContactDetailsSection
  | FaqSection
  | LogoStripSection
  | StatsSection
  | ImageBannerSection
  | PriceTableSection
  | InfoListSection
  | IconNavSection
  | MenusSection
  | EventsSection
  | CatchesSection
  | EmbedSection
  | CampsuiteSection

export type IconNavSection = BaseSection & {
  _type: 'iconNav'
  items?: {_key?: string; icon?: string; label?: string; sublabel?: string; href?: string}[] | null
}

export type SectionType = AnySection['_type']
