import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const backendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function requiredSetting(name, minimumLength = 1) {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name} is required in the environment.`)
  }
  if (value.length < minimumLength) {
    throw new Error(`${name} must contain at least ${minimumLength} characters.`)
  }
  if (/^(change-this|development-only|replace-with|changeme|password)/i.test(value)) {
    throw new Error(`${name} must be replaced with a unique value.`)
  }
  return value
}

const dbUser = requiredSetting('DB_USER')
if (dbUser.toLowerCase() === 'root') {
  throw new Error('DB_USER must be a dedicated MySQL account, not root.')
}

export const config = {
  port: Number(process.env.PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || 'http://127.0.0.1:5173',
  jwtSecret: requiredSetting('JWT_SECRET', 32),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  viewHashSalt: requiredSetting('VIEW_HASH_SALT', 32),
  redisUrl: process.env.REDIS_URL || '',
  uploadDir: path.resolve(backendDirectory, process.env.UPLOAD_DIR || 'uploads'),
  adminEmail: requiredSetting('ADMIN_EMAIL'),
  adminPassword: requiredSetting('ADMIN_PASSWORD', 16),
  objectStorage: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID?.trim() || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY?.trim() || '',
    endpoint: process.env.AWS_ENDPOINT_URL_S3?.trim() || '',
    region: process.env.AWS_REGION?.trim() || 'auto',
    bucket: process.env.BUCKET_NAME?.trim() || '',
    publicUrl: process.env.OBJECT_STORAGE_PUBLIC_URL?.trim() || '',
    folder: process.env.OBJECT_STORAGE_FOLDER?.trim().replace(/^\/+|\/+$/g, '') || 'arturportifolio',
  },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: dbUser,
    password: requiredSetting('DB_PASSWORD', 16),
    database: process.env.DB_NAME || 'portfolio_cms',
  },
}
