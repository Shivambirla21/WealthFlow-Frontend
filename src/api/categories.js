import { localClient } from './client.js'
import { categorySchema } from '../domain/schemas/category.js'

export const categories = localClient('categories', categorySchema, {
  defaults: { icon: '', color: '', archived: false },
})
