import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Order', type: 'number', description: 'Controls tab order (1–6)'}),
    defineField({name: 'number', title: 'Number label', type: 'string', description: 'e.g. "01"'}),
    defineField({name: 'title', title: 'Title', type: 'string', validation: r => r.required()}),
    defineField({name: 'shortLabel', title: 'Short tab label', type: 'string'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 4}),
    defineField({name: 'features', title: 'Scope / features', type: 'array', of: [{type: 'string'}]}),
    defineField({
      name: 'image', title: 'Image', type: 'image', options: {hotspot: true},
      fields: [{name: 'alt', title: 'Alt text', type: 'string'}],
    }),
  ],
  orderings: [{title: 'Order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'shortLabel', media: 'image'}},
})
