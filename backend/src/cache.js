import { createClient } from 'redis'
import { config } from './config.js'

const memory = new Map()

let redis = null
if (config.redisUrl) {
  redis = createClient({ url: config.redisUrl })
  redis.on('error', () => {})
  redis.connect().catch(() => {
    redis = null
  })
}

export async function getCache(key) {
  if (redis?.isOpen) {
    const value = await redis.get(key)
    return value ? JSON.parse(value) : null
  }

  const entry = memory.get(key)
  if (!entry) return null
  if (entry.expiresAt <= Date.now()) {
    memory.delete(key)
    return null
  }
  return entry.value
}

export async function setCache(key, value, ttlSeconds = 60) {
  if (redis?.isOpen) {
    await redis.set(key, JSON.stringify(value), { EX: ttlSeconds })
    return
  }
  memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 })
}

export async function deleteCache(prefix) {
  if (redis?.isOpen) {
    for await (const key of redis.scanIterator({ MATCH: `${prefix}:*`, COUNT: 100 })) {
      await redis.del(key)
    }
  }
  for (const key of memory.keys()) {
    if (key.startsWith(`${prefix}:`) || key === prefix) memory.delete(key)
  }
}
