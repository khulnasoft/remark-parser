import { readFile } from 'node:fs/promises'
import { createProcessor } from '../src/index.js'

const filePath = process.argv[2]
if (!filePath) {
  console.error('Usage: node examples/validate-links.js <markdown-file>')
  process.exitCode = 2
} else {
  const value = await readFile(filePath, 'utf8')
  const processor = createProcessor({
    validateRelativeLinks: true,
    prettier: false,
  })
  const file = await processor.process({ path: filePath, value })
  process.stdout.write(String(file))
  if (file.messages.length > 0) {
    process.exitCode = 1
  }
}
