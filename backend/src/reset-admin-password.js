import bcrypt from 'bcryptjs'
import { config } from './config.js'
import { pool } from './db.js'

async function resetAdminPassword() {
  try {
    const passwordHash = await bcrypt.hash(config.adminPassword, 12)
    const [result] = await pool.query(
      'UPDATE admins SET password_hash = :passwordHash WHERE email = :email',
      { passwordHash, email: config.adminEmail },
    )
    if (!result.affectedRows) {
      throw new Error('No administrator matched ADMIN_EMAIL.')
    }
    console.log('Configured administrator password updated.')
  } finally {
    await pool.end()
  }
}

resetAdminPassword().catch((error) => {
  console.error('Unable to reset administrator password:', error.message)
  process.exitCode = 1
})
