import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getSitemapXml, getRobotsTxt } from '../src/seo.js'
import { pool } from '../src/db.js'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(scriptDir, '../../frontend/public')

const xml = await getSitemapXml()
const txt = await getRobotsTxt()

await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'sitemap.xml'), xml, 'utf8')
await writeFile(path.join(outDir, 'robots.txt'), txt, 'utf8')
console.log(`SEO files written to ${outDir}`)

await pool.end()
