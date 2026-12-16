// Runs on every start. If ADMIN_PASSWORD or EDITOR_PASSWORD is set (e.g. in Railway's
// Variables tab), it becomes the password for that account. Leave them unset to keep
// the current passwords.
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const db = new PrismaClient()

const ACCOUNTS = [
  { variable: 'ADMIN_PASSWORD', email: process.env.ADMIN_EMAIL || 'admin@disabilitydigest.org' },
  { variable: 'EDITOR_PASSWORD', email: process.env.EDITOR_EMAIL || 'editor@disabilitydigest.org' },
]

async function main() {
  for (const { variable, email } of ACCOUNTS) {
    const password = process.env[variable]
    if (!password) continue
    if (password.length < 12) {
      console.warn(`${variable} is shorter than 12 characters; not applied.`)
      continue
    }
    const result = await db.user.updateMany({
      where: { email },
      data: { passwordHash: await bcrypt.hash(password, 10) },
    })
    console.log(result.count ? `Password set for ${email} from ${variable}.` : `No account ${email} found for ${variable}.`)
  }
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })
