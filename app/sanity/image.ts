import {createImageUrlBuilder} from '@sanity/image-url'
import {client} from './client'
import type {SanityImage} from '~/types'

const builder = createImageUrlBuilder(client)

// Derived from the builder rather than imported: the type's module path has
// moved between @sanity/image-url majors, this never breaks.
type ImageSource = Parameters<typeof builder.image>[0]

/** Quality 78 is the point where the next step down starts to show on foliage. */
const QUALITY = 78

/**
 * Candidate widths. Steps of roughly 1.25x through the range phones actually
 * request (a 360–430px screen at 2–3x lands anywhere from 640 to 1300), so the
 * nearest candidate is never much bigger than the slot. Wider gaps above that:
 * few screens need them and every step is another entry in Sanity's CDN cache.
 */
const WIDTHS = [320, 480, 640, 800, 960, 1200, 1440, 1920, 2400]

export function urlFor(source: ImageSource) {
  return builder.image(source).auto('format').quality(QUALITY)
}

type BuildOptions = {
  /** Force a crop to this ratio (width / height). Omit to keep the original. */
  aspect?: number
  /** Never request wider than the source; pass its natural width to cap. */
  maxWidth?: number
}

/**
 * The builder applies the Studio crop and hotspot itself: given a width and a
 * height it works out a rect inside the editor's crop that keeps the hotspot in
 * frame, and with only a width it applies the crop as-is.
 *
 * Do NOT add `.crop('focalpoint')` here. Setting any `crop` mode switches that
 * maths off — the builder then sends no rect at all, and with no `fp-x`/`fp-y`
 * the CDN centres the crop, so both the editor's crop and their hotspot were
 * being ignored.
 */
function sized(source: ImageSource, width: number, {aspect}: BuildOptions) {
  const url = urlFor(source).width(width)
  return aspect ? url.height(Math.round(width / aspect)).fit('crop').url() : url.fit('max').url()
}

/** The share of the original image left after the Studio crop, 0–1 each way. */
function cropFraction(image: SanityImage) {
  const c = image.crop
  return {
    left: c?.left ?? 0,
    top: c?.top ?? 0,
    width: 1 - (c?.left ?? 0) - (c?.right ?? 0),
    height: 1 - (c?.top ?? 0) - (c?.bottom ?? 0),
  }
}

/**
 * Where the hotspot sits inside the cropped image, as a CSS position.
 *
 * Images drawn without a fixed `aspect` are cropped by the browser instead
 * (`object-cover` filling a hero or banner box), which centres by default.
 * Pointing object-position at the hotspot keeps the editor's focal point in
 * view whatever shape the box ends up. Hotspot coordinates are relative to the
 * whole original, so they are re-based onto the cropped area first.
 */
export function hotspotPosition(image: SanityImage | undefined): string | undefined {
  if (!image?.hotspot) return undefined
  const crop = cropFraction(image)
  const clamp = (n: number) => Math.min(100, Math.max(0, n))
  const x = crop.width > 0 ? ((image.hotspot.x - crop.left) / crop.width) * 100 : 50
  const y = crop.height > 0 ? ((image.hotspot.y - crop.top) / crop.height) * 100 : 50
  return `${clamp(Math.round(x * 10) / 10)}% ${clamp(Math.round(y * 10) / 10)}%`
}

export function imageProps(image: SanityImage | undefined, options: BuildOptions = {}) {
  if (!image?.asset) return null

  const source = image as unknown as ImageSource
  const crop = cropFraction(image)
  // Size the srcset from what is left after the Studio crop, not the original:
  // a heavily cropped photo has fewer real pixels to offer.
  const natural = image.dimensions
    ? Math.round(image.dimensions.width * crop.width)
    : Math.max(...WIDTHS)
  const naturalAspect = image.dimensions
    ? (image.dimensions.width * crop.width) / (image.dimensions.height * crop.height)
    : undefined
  const cap = Math.min(options.maxWidth ?? natural, natural)

  // Always keep at least one candidate, even for a small source image.
  const widths = WIDTHS.filter((w) => w <= cap)
  // Offer the source's own width as the top candidate (a 2048px upload should
  // be reachable on a large retina screen, not stop at 1920).
  if (widths.length === 0 || cap > widths[widths.length - 1]) widths.push(cap)

  const largest = widths[widths.length - 1]

  return {
    src: sized(source, largest, options),
    srcSet: widths.map((w) => `${sized(source, w, options)} ${w}w`).join(', '),
    width: largest,
    height: options.aspect
      ? Math.round(largest / options.aspect)
      : naturalAspect
        ? Math.round(largest / naturalAspect)
        : undefined,
    // With a fixed aspect the CDN has already framed the hotspot; centring is right.
    objectPosition: options.aspect ? undefined : hotspotPosition(image),
    lqip: image.lqip,
  }
}
