import { authHandlers } from './auth.js'
import { referentielHandlers } from './referentiel.js'
import { entriesHandlers } from './entries.js'
import { gedHandlers } from './ged.js'
import { tiersHandlers } from './tiers.js'
import { treasuryHandlers } from './treasury.js'
import { reportsHandlers } from './reports.js'
import { importsHandlers } from './imports.js'

export const handlers = [
  ...authHandlers,
  ...reportsHandlers,
  ...referentielHandlers,
  ...entriesHandlers,
  ...gedHandlers,
  ...tiersHandlers,
  ...treasuryHandlers,
  ...importsHandlers,
]
