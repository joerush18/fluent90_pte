import { allQuestions } from '../src/content/index'
import { validateBank } from '../src/content/validate'

const errors = validateBank(allQuestions())
if (errors.length) {
  console.error(`Content validation failed (${errors.length} errors):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log(`Content OK: ${allQuestions().length} questions valid.`)
