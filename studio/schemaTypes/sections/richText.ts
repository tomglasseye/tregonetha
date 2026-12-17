import {defineType, defineField} from 'sanity'
import {sectionDisabledField} from '../objects/sectionToggle'
import {TextIcon} from '@sanity/icons/Text'

/** Prose with headings, lists, links and pull-quotes. */
export const richText = defineType({
  name: 'richText',
  title: 'Rich text',
  type: 'object',
  icon: TextIcon,
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'body',
      type: 'prose',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'width',
      title: 'Measure',
      type: 'string',
      initialValue: 'narrow',
      options: {
        list: [
          {title: 'Narrow (comfortable reading)', value: 'narrow'},
          {title: 'Wide', value: 'wide'},
        ],
        layout: 'radio',
      },
    }),
    defineField({name: 'appearance', type: 'sectionAppearance'}),
    sectionDisabledField,
  ],
  preview: {
    select: {title: 'heading', body: 'body'},
    prepare: ({title, body}) => ({
      title: title || body?.[0]?.children?.map((c: any) => c.text).join('') || 'Rich text',
      subtitle: 'Rich text',
    }),
  },
})
