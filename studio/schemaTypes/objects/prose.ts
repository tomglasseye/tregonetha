import {defineType, defineField, defineArrayMember} from 'sanity'

/**
 * The one text editor for the whole site.
 *
 * Every section with formatted copy uses `type: 'prose'`, so headings, lists,
 * links and images work the same wherever you are typing. Add a feature here
 * and every section gets it; don't define `type: 'block'` anywhere else.
 *
 * Its counterpart on the site is `proseFragment` in app/sanity/queries.ts,
 * rendered by app/components/ui/Prose.tsx.
 */
export const prose = defineType({
  name: 'prose',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Heading', value: 'h2'},
        {title: 'Subheading', value: 'h3'},
        {title: 'Small heading', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
        // Offered by the old FAQ editor. Kept because the editor can drop a
        // style it doesn't know from a block, so removing one risks content.
        {title: 'Heading 1', value: 'h1'},
        {title: 'Heading 5', value: 'h5'},
        {title: 'Heading 6', value: 'h6'},
      ],
      marks: {
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              defineField({
                name: 'link',
                type: 'link',
                // Sanity folds away anything nested this deep, which would hide
                // the page picker behind an extra click.
                options: {collapsible: false},
              }),
              // Links made before the page picker reached every section were
              // plain pasted addresses. They still work on the site; this shows
              // the old address so it can be swapped for a proper page link.
              defineField({
                name: 'href',
                title: 'Old pasted address',
                type: 'string',
                readOnly: true,
                description: 'Choose where to link to above and this is ignored.',
                hidden: ({value}) => !value,
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({type: 'figure'}),
  ],
})
