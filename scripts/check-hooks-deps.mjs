/**
 * Fails when react-hooks/exhaustive-deps violations exist.
 * Usage: node scripts/check-hooks-deps.mjs [files...]   (no files = whole project)
 * Used by the husky pre-commit hook on staged files and by `npm run lint:hooks`.
 */
import { ESLint } from 'eslint'

const RULE = 'react-hooks/exhaustive-deps'
const files = process.argv.slice(2).filter((f) => /\.(ts|tsx)$/.test(f))
const targets = process.argv.length > 2 ? files : ['src']

if (targets.length === 0) process.exit(0)

const eslint = new ESLint()
const results = await eslint.lintFiles(targets)
const violations = results.flatMap((r) =>
  r.messages.filter((m) => m.ruleId === RULE).map((m) => ({ file: r.filePath, ...m }))
)

if (violations.length > 0) {
  console.error(`\n${violations.length} ${RULE} violation(s):`)
  for (const v of violations) console.error(`  ${v.file}:${v.line}:${v.column}  ${v.message.split('\n')[0]}`)
  console.error('\nFix the dependency array (useCallback / useRef); see CONTRIBUTING.md "React Hooks".')
  process.exit(1)
}
