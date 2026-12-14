import {defineType, defineField} from 'sanity'

/** Carries the Yoast values across from WordPress. */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      title: 'Meta title',
      type: 'string',
      description: 'Falls back to the page title. Aim for under 60 characters.',
      validation: (r) => r.max(60).warning('Google truncates past ~60 characters'),
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      validation: (r) => r.max(160).warning('Google truncates past ~160 characters'),
    }),
    defineField({name: 'shareImage', title: 'Social share image', type: 'figure'}),
    /**
     * Retired. Pages now have "Hide this page from search engines" at the foot
     * of the page, and the whole site has its own switch in Site settings. Kept
     * in the schema so a box ticked before the move still counts (the front end
     * reads both); it only shows while it is ticked, so it can be unticked.
     */
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines (old setting)',
      type: 'boolean',
      description:
        'Moved to the bottom of the page. Untick this and use that toggle instead.',
      hidden: ({value, document}) => document?._type === 'siteSettings' || !value,
    }),
  ],
})
