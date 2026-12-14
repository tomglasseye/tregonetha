import {defineType, defineField, defineArrayMember} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'
import {SectionItem} from '../../components/SectionItem'

/** Every section type is allowed on every page. Order and mix are the editor's call. */
export const SECTION_TYPES = [
  'hero',
  'statement',
  'richText',
  'textWithImage',
  'featureList',
  'serviceCards',
  'testimonials',
  'gallery',
  'callToAction',
  'contactForm',
  'contactDetails',
  'faq',
  'logoStrip',
  'stats',
  'imageBanner',
  'priceTable',
  'infoList',
  'menus',
  'events',
  'catches',
  'embed',
  'iconNav',
  'campsuite',
] as const

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 96},
      description:
        'The URL path. Existing slugs are carrying search rankings — do not change them without setting up a redirect.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'isHomepage',
      title: 'This is the homepage',
      type: 'boolean',
      group: 'content',
      initialValue: false,
    }),
    defineField({
      name: 'sections',
      title: 'Page sections',
      type: 'array',
      group: 'content',
      description: 'Use the switch on a section to hide it from the site without deleting it.',
      // Each row gets an on/off switch beside its menu; see
      // components/SectionItem.tsx. It has to be set per member: an item
      // component on the array field itself is never used for its rows.
      of: SECTION_TYPES.map((type) =>
        defineArrayMember({type, components: {item: SectionItem}}),
      ),
      options: {insertMenu: {filter: true, groups: [
        {name: 'lead', title: 'Lead', of: ['hero', 'imageBanner', 'statement']},
        {name: 'body', title: 'Body', of: ['iconNav', 'serviceCards', 'richText', 'textWithImage', 'featureList', 'faq']},
        {name: 'details', title: 'Prices & details', of: ['priceTable', 'infoList', 'menus', 'events']},
        {name: 'proof', title: 'Proof', of: ['catches', 'testimonials', 'gallery', 'logoStrip', 'stats']},
        {name: 'convert', title: 'Book & contact', of: ['campsuite', 'embed', 'callToAction', 'contactForm', 'contactDetails']},
      ]}},
      validation: (r) => r.required().min(1),
    }),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
    defineField({
      name: 'schemaType',
      title: 'This page is about',
      type: 'string',
      group: 'seo',
      description:
        'Tells Google what this page describes, so it can show it as a place in its own right. Leave blank for ordinary pages.',
      options: {
        list: [
          {title: 'A bar or restaurant (Wildfire)', value: 'BarOrPub'},
          {title: 'A wedding or event venue', value: 'EventVenue'},
        ],
        layout: 'radio',
      },
    }),
    // Last on purpose, and on both tabs, so it sits at the foot of the page
    // being edited rather than tucked inside the collapsed SEO box.
    defineField({
      name: 'noIndex',
      title: 'Hide this page from search engines',
      type: 'boolean',
      group: ['content', 'seo'],
      initialValue: false,
      description:
        'Adds a noindex tag and drops the page from the sitemap. The page still works for anyone with the link. Use for test pages and anything not ready to be found.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      slug: 'slug.current',
      home: 'isHomepage',
      sections: 'sections',
      noIndex: 'noIndex',
      legacyNoIndex: 'seo.noIndex',
    },
    prepare: ({title, slug, home, sections, noIndex, legacyNoIndex}) => ({
      title: home ? `${title} (homepage)` : title,
      subtitle: `/${slug ?? ''} — ${sections?.length ?? 0} section(s)${
        noIndex || legacyNoIndex ? ' — hidden from search' : ''
      }`,
    }),
  },
})
