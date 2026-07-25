import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Order', type: 'number'}),
    defineField({name: 'title', title: 'Title', type: 'string', validation: r => r.required()}),
    defineField({name: 'tag', title: 'Tag (location · type)', type: 'string'}),
    defineField({name: 'meta', title: 'Meta line', type: 'string', description: 'e.g. "Client: … · DesignBuilder"'}),
    defineField({name: 'location', title: 'Location', type: 'string'}),
    defineField({name: 'client', title: 'Client', type: 'string'}),
    defineField({name: 'tools', title: 'Tools', type: 'string'}),
    defineField({name: 'role', title: 'Our role', type: 'text', rows: 3}),
    defineField({name: 'outcome', title: 'Outcome', type: 'text', rows: 2}),
    defineField({name: 'caseStudy', title: 'Case-study bullets', type: 'array', of: [{type: 'string'}]}),
    defineField({
      name: 'image', title: 'Image', type: 'image', options: {hotspot: true},
      fields: [{name: 'alt', title: 'Alt text', type: 'string'}],
    }),
  ],
  orderings: [{title: 'Order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'tag', media: 'image'}},
})
