import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from './config.js'
import { pool } from './db.js'

export async function ensureAdmin() {
  const [rows] = await pool.query(
    'SELECT id FROM admins WHERE email = :email LIMIT 1',
    { email: config.adminEmail },
  )
  if (rows.length) return

  const [existingAdmins] = await pool.query('SELECT id FROM admins LIMIT 1')
  if (existingAdmins.length) {
    throw new Error('ADMIN_EMAIL does not match the existing administrator account.')
  }

  const passwordHash = await bcrypt.hash(config.adminPassword, 12)
  await pool.query(
    'INSERT INTO admins (email, password_hash) VALUES (:email, :passwordHash)',
    { email: config.adminEmail, passwordHash },
  )
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação necessário.' })
  }

  try {
    req.admin = jwt.verify(header.slice(7), config.jwtSecret)
    return next()
  } catch {
    return res.status(401).json({ error: 'Sessão inválida ou expirada.' })
  }
}
