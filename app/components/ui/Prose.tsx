import {PortableText, type PortableTextComponents} from '@portabletext/react'
import type {PortableTextBlock} from '@portabletext/react'
import {Link} from 'react-router'
import {Figure} from './Figure'
import {telHref} from './Button'
import type {SanityImage} from '~/types'

const components: PortableTextComponents = {
  types: {
    figure: ({value}: {value: SanityImage}) => (
      <Figure image={value} className="my-8" sizes={{max: 720}} />
    ),
  },
  marks: {
    link: ({value, children}) => {
      // `value.href` is a plain pasted address, from before every section's
      // editor had the page picker.
      const raw: string = value?.link?.href ?? value?.href ?? '#'
      const href = raw.startsWith('tel:') ? telHref(raw.slice(4)) : raw
      if (href.startsWith('/') && !href.startsWith('//')) {
        return <Link to={href}>{children}</Link>
      }
      return (
        <a
          href={href}
          {...(value?.link?.newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
        >
          {children}
        </a>
      )
    },
    em: ({children}) => <em className="font-display italic">{children}</em>,
  },
}

export function Prose({
  value,
  className = '',
  compact = false,
}: {
  value?: PortableTextBlock[] | null
  className?: string
  /** Smaller headings, for copy that sits under a section or card heading. */
  compact?: boolean
}) {
  if (!value?.length) return null
  return (
    <div className={`u-prose ${compact ? 'u-prose-compact' : ''} ${className}`}>
      <PortableText value={value} components={components} />
    </div>
  )
}
