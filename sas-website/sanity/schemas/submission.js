import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'submission',
  title: 'Contact submission',
  type: 'document',
  // Read-only in the Studio: these are created by the website, not edited by hand.
  readOnly: true,
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string'}),
    defineField({name: 'email', title: 'Email', type: 'string'}),
    defineField({name: 'region', title: 'Region', type: 'string'}),
    defineField({name: 'service', title: 'Service of interest', type: 'string'}),
    defineField({name: 'message', title: 'Message', type: 'text'}),
    defineField({name: 'createdAt', title: 'Received', type: 'datetime'}),
  ],
  orderings: [{title: 'Newest', name: 'newest', by: [{field: 'createdAt', direction: 'desc'}]}],
  preview: {select: {title: 'name', subtitle: 'email'}},
})
