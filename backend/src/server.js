import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { mkdir } from 'node:fs/promises'
import { rateLimit } from 'express-rate-limit'
import { config } from './config.js'
import { pool } from './db.js'
import { ensureAdmin } from './auth.js'
import authRoutes from './routes/auth.js'
import publicRoutes from './routes/public.js'
import adminRoutes from './routes/admin.js'

const app = express()
const allowedFrontendOrigins = new Set([
  config.frontendUrl,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://portifolio-cms-headless.vercel.app',
  'https://arturpaulo.viroslabs.com',
])

function isAllowedFrontendOrigin(origin) {
  if (!origin || allowedFrontendOrigins.has(origin)) return true

  try {
    const configured = new URL(config.frontendUrl)
    const requested = new URL(origin)
    const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]'])

    return loopbackHosts.has(configured.hostname)
      && loopbackHosts.has(requested.hostname)
      && requested.protocol === configured.protocol
      && requested.port === configured.port
  } catch {
    return false
  }
}

app.disable('x-powered-by')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({
  origin: (origin, callback) => callback(null, isAllowedFrontendOrigin(origin)),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))
app.use('/api/v1/uploads', express.static(config.uploadDir, {
  fallthrough: false,
  immutable: true,
  index: false,
  maxAge: '1y',
}))
app.use('/api/v1/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}))

app.get('/api/v1/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch {
    res.status(503).json({ status: 'degraded', database: 'disconnected' })
  }
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1', publicRoutes)
app.use('/api/v1/admin', adminRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint não encontrado.' })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'Erro interno do servidor.',
  })
})

async function start() {
  await mkdir(config.uploadDir, { recursive: true })
  await ensureAdmin()
  app.listen(config.port, () => {
    console.log(`Portfolio API listening on http://127.0.0.1:${config.port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start API:', error.message)
  process.exit(1)
})
