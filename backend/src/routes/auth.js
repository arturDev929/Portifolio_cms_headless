import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'
import { config } from '../config.js'
import { ensureAdmin, requireAuth } from '../auth.js'

const router = Router()

router.post('/login', async (req, res, next) => {
  try {
    await ensureAdmin()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!email || !password) {
      return res.status(400).json({ error: 'Email e password são obrigatórios.' })
    }

    const [rows] = await pool.query(
      'SELECT id, email, password_hash FROM admins WHERE email = :email LIMIT 1',
      { email },
    )
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ error: 'Credenciais inválidas.' })
    }

    const token = jwt.sign(
      { sub: rows[0].id, email: rows[0].email, role: 'admin' },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn },
    )
    return res.json({ token, expiresIn: config.jwtExpiresIn, admin: { email: rows[0].email } })
  } catch (error) {
    return next(error)
  }
})

router.post('/password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || '')
    const newPassword = String(req.body.newPassword || '')
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'A senha atual e a nova senha são obrigatórias.' })
    }
    if (newPassword.length < 16) {
      return res.status(400).json({ error: 'A nova senha deve ter pelo menos 16 caracteres.' })
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'A nova senha deve ser diferente da senha atual.' })
    }

    const [rows] = await pool.query(
      'SELECT password_hash FROM admins WHERE id = :id LIMIT 1',
      { id: req.admin.sub },
    )
    if (!rows.length || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      return res.status(401).json({ error: 'A senha atual está incorreta.' })
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)
    await pool.query(
      'UPDATE admins SET password_hash = :passwordHash WHERE id = :id',
      { passwordHash, id: req.admin.sub },
    )
    return res.json({ message: 'Senha alterada com sucesso.' })
  } catch (error) {
    return next(error)
  }
})

export default router
