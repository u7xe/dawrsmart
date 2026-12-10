import { readFileSync } from 'node:fs'

const files = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'vercel.json',
  'manifest.webmanifest'
]

let failed = false
for (const file of files) {
  try {
    JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'))
    process.stdout.write(`OK  ${file}\n`)
  } catch (error) {
    failed = true
    process.stderr.write(`ERR ${file}: ${error.message}\n`)
  }
}
if (failed) process.exitCode = 1
