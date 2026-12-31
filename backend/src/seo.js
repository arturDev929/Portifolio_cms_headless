import { pool } from './db.js'

const DEFAULT_SITE_URL = 'https://arturpaulo.viroslabs.com'

function getSiteUrl() {
  return (process.env.SEO_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function formatDate(value) {
  if (!value) return null
  if (value instanceof Date) return value.toISOString()
  return new Date(value).toISOString()
}

async function collectEntries() {
  const [projects] = await pool.query(
    `SELECT slug, updated_at FROM projects WHERE status = 'published'`,
  )
  const [articles] = await pool.query(
    `SELECT slug, updated_at FROM articles WHERE status = 'published'`,
  )

  const entries = [{ loc: `${getSiteUrl()}/` }]
  for (const row of projects) {
    entries.push({
      loc: `${getSiteUrl()}/projects/${row.slug}`,
      lastmod: formatDate(row.updated_at),
    })
  }
  for (const row of articles) {
    entries.push({
      loc: `${getSiteUrl()}/articles/${row.slug}`,
      lastmod: formatDate(row.updated_at),
    })
  }
  return entries
}

function buildSitemap(entries) {
  const urls = entries
    .map((entry) => {
      let url = `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>`
      if (entry.lastmod) {
        url += `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
      }
      return `${url}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

async function getSitemapXml() {
  const entries = await collectEntries()
  return buildSitemap(entries)
}

function buildRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${getSiteUrl()}/sitemap.xml\n`
}

async function getRobotsTxt() {
  return buildRobots()
}

export {
  getSiteUrl,
  collectEntries,
  buildSitemap,
  getSitemapXml,
  buildRobots,
  getRobotsTxt,
}
