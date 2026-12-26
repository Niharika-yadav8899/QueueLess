import bcrypt from 'bcryptjs'
import { execFileSync } from 'node:child_process'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const SERVER_DIRECTORY = path.dirname(fileURLToPath(import.meta.url)).replace(/[\\/]scripts$/, '')
const ENV_PATH = path.join(SERVER_DIRECTORY, '.env')
const BCRYPT_ROUNDS = 12

function isStrongPassword(password) {
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return false
  const categories = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9\s]/]
  return categories.filter((pattern) => pattern.test(password)).length >= 3
}

function updateEnvironment(content, key, value, lineEnding) {
  const lines = content ? content.split(/\r?\n/) : []
  const hasTrailingLineEnding = /(?:\r\n|\n)$/.test(content)
  if (hasTrailingLineEnding) lines.pop()

  const assignmentPattern = new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=`)
  let found = false
  for (let index = 0; index < lines.length; index += 1) {
    if (assignmentPattern.test(lines[index])) {
      lines[index] = `${key}=${value}`
      found = true
    }
  }
  if (!found) lines.push(`${key}=${value}`)

  const needsEnding = hasTrailingLineEnding || !found
  return lines.join(lineEnding) + (needsEnding ? lineEnding : '')
}

async function main() {
  const readline = createInterface({ input: process.stdin, output: process.stdout })
  let email
  let password
  try {
    email = (await readline.question('Staff email: ')).trim().toLowerCase()
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid staff email address.')
    }

    try {
      execFileSync('git', ['check-ignore', '--quiet', '--', '.env'], { cwd: SERVER_DIRECTORY, stdio: 'ignore' })
    } catch {
      throw new Error('Refusing to write because server/.env is not Git-ignored.')
    }

    password = await readline.question('Staff password: ')
  } finally {
    readline.close()
  }

  if (!isStrongPassword(password)) {
    throw new Error('Use a password of at least 8 characters with at least 3 character types; maximum 72 UTF-8 bytes.')
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  password = undefined
  const existingContent = await readFile(ENV_PATH, 'utf8')
  const fileStats = await stat(ENV_PATH)
  const lineEnding = existingContent.includes('\r\n') ? '\r\n' : '\n'
  let updatedContent = updateEnvironment(existingContent, 'STAFF_EMAIL', email, lineEnding)
  updatedContent = updateEnvironment(updatedContent, 'STAFF_PASSWORD_HASH', passwordHash, lineEnding)
  await writeFile(ENV_PATH, updatedContent, { encoding: 'utf8', mode: fileStats.mode })
}

main().then(
  () => console.log('Staff account configuration saved successfully.'),
  (error) => {
    console.error(`Staff account setup failed: ${error.message}`)
    process.exitCode = 1
  },
)
