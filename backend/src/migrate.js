import fs from 'node:fs/promises'
import path from 'node:path'
import mysql from 'mysql2/promise'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'

const directory = path.dirname(fileURLToPath(import.meta.url))

async function migrate() {
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
    ssl: false,
  })

  const files = (await fs.readdir(path.join(directory, 'migrations')))
    .filter((file) => file.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const sql = await fs.readFile(path.join(directory, 'migrations', file), 'utf8')
    await connection.query(sql)
    console.log(`Applied ${file}`)
  }

  await connection.end()
}

migrate().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
