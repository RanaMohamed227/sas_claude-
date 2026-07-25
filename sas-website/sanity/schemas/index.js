import service from './service'
import project from './project'

// In a fresh Sanity Studio, import these in sanity.config.js:
//   import {schemaTypes} from './schemas'
//   ... schema: { types: schemaTypes }
export const schemaTypes = [service, project]
