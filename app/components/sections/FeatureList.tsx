import type {FeatureListSection, FeatureItem, SiteSettings} from '~/types'
import {Figure} from '../ui/Figure'
import {Prose} from '../ui/Prose'
import {Button} from '../ui/Button'
import {Section as Wrapper, Squiggle, toneMuted, toneRule} from '../ui/Section'
import {Reveal} from '../ui/Reveal'
import {opt} from '~/lib/stega'

/**
 * The workhorse. Four layouts over one shape, for any repeating
 * "heading + body + image" run — the bell tents, the pegs, the wedding blocks.
 */
export function FeatureList({
  section,
  settings,
}: {
  section: FeatureListSection
  settings?: SiteSettings
}) {
  const {eyebrow, heading, intro, appearance} = section
  const layout = opt(section.layout) ?? 'alternating'
  const items = section.items ?? []
  const tone = opt(appearance?.tone)
  const onDark = tone === 'lake'
  const muted = toneMuted(tone)
  const rule = toneRule(tone)
  const headingColor = onDark ? 'text-cream' : 'text-lake'
  const bodyColor = onDark ? 'text-cream/85' : 'text-ink'

  return (
    <Wrapper appearance={appearance} grainSeed={section._key} reveal={false}>
      {eyebrow || heading || intro ? (
        <Reveal className={layout === 'numbered' ? 'mb-14 text-center' : 'mb-14 max-w-[60ch]'}>
          {eyebrow ? <p className={`u-eyebrow mb-4 ${muted}`}>{eyebrow}</p> : null}
          {heading ? <h2 className={`u-h2 ${headingColor}`}>{heading}</h2> : null}
          {heading ? (
            <Squiggle className={`u-squiggle ${layout === 'numbered' ? 'mx-auto' : ''}`} />
          ) : null}
          {intro ? <p className={`mt-5 text-lg ${muted}`}>{intro}</p> : null}
        </Reveal>
      ) : null}

      {layout === 'alternating' ? (
        <div className="space-y-16 md:space-y-24">
          {items.map((item: FeatureItem, i: number) => {
            const flip = i % 2 === 1
            return (
              <Reveal
                key={item._key ?? i}
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
              >
                <div className={flip ? 'lg:order-2' : ''}>
                  <h3 className={`u-h4 ${headingColor}`}>{item.title}</h3>
                  <Prose compact value={item.body} className={`mt-4 ${bodyColor}`} />
                  {item.button?.label ? (
                    <div className="mt-6">
                      <Button cta={item.button} settings={settings} tone={tone} />
                    </div>
                  ) : null}
                </div>
                <Figure
                  image={item.image}
                  aspect={4 / 3}
                  className={`aspect-[4/3] ${flip ? 'lg:order-1' : ''}`}
                  sizes={{cols: {base: 1, lg: 2}, gap: {base: 32, lg: 64}}}
                />
              </Reveal>
            )
          })}
        </div>
      ) : null}

      {layout === 'numbered' ? (
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item: FeatureItem, i: number) => (
            <Reveal key={item._key ?? i} delay={Math.min(i, 3) * 110}>
              <p className={`font-display text-2xl ${muted}`}>{String(i + 1).padStart(2, '0')}</p>
              <hr className={`my-5 border-t ${rule}`} />
              <h3 className={`font-display text-xl ${headingColor}`}>{item.title}</h3>
              <Prose compact value={item.body} className={`mt-3 text-sm ${muted}`} />
            </Reveal>
          ))}
        </div>
      ) : null}

      {layout === 'cards' ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item: FeatureItem, i: number) => (
            <Reveal
              key={item._key ?? i}
              as="article"
              delay={Math.min(i, 3) * 110}
              className={`overflow-hidden rounded-panel ${onDark ? 'bg-cream/10' : tone === 'mist' ? 'bg-cream' : 'bg-mist-soft'}`}
            >
              <Figure
                image={item.image}
                rounded={false}
                aspect={4 / 3}
                className="aspect-[4/3]"
                sizes={{cols: {base: 1, md: 2, lg: 3}, gap: 24}}
              />
              <div className="p-6">
                <h3 className={`font-display text-xl ${headingColor}`}>{item.title}</h3>
                <Prose compact value={item.body} className={`mt-3 text-sm ${muted}`} />
                {item.button?.label ? (
                  <div className="mt-5">
                    <Button cta={item.button} settings={settings} tone={tone} />
                  </div>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>
      ) : null}

      {layout === 'compact' ? (
        <dl className={`border-t ${rule}`}>
          {items.map((item: FeatureItem, i: number) => (
            <Reveal key={item._key ?? i} className={`grid gap-4 border-b py-8 md:grid-cols-3 ${rule}`}>
              <dt className={`font-display text-xl ${headingColor}`}>{item.title}</dt>
              <dd className="md:col-span-2">
                <Prose compact value={item.body} className={bodyColor} />
              </dd>
            </Reveal>
          ))}
        </dl>
      ) : null}
    </Wrapper>
  )
}
