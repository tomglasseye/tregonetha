import {defineField} from 'sanity'

/**
 * On every section. Switched from the toggle on the section's row in the page
 * builder (studio/components/SectionItem.tsx), so it is hidden in the form
 * itself. Unset means shown — existing sections need no migration.
 *
 * A switched-off section stays on the page in Studio, with its content, but the
 * site skips it, Presentation included. Handy for seasonal blocks, or for
 * building a section up before it goes live.
 */
export const sectionDisabledField = defineField({
  name: 'disabled',
  title: 'Switched off',
  type: 'boolean',
  hidden: true,
})
