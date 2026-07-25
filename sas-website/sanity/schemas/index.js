import service from './service'
import project from './project'
import submission from './submission'

// Register in sanity.config.js:  schema: { types: schemaTypes }
export const schemaTypes = [service, project, submission]
