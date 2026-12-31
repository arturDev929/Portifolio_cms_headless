import crypto from 'node:crypto'
import { Router } from 'express'
import { pool } from '../db.js'
import { config } from '../config.js'
import { getCache, setCache } from '../cache.js'
import { parsePagination } from '../utils.js'
import { getStoredUpload, getUploadProxyPath } from '../object-storage.js'
import { getSiteSettings } from '../settings-store.js'
import { getSitemapXml, getRobotsTxt } from '../seo.js'

const router = Router()

router.get('/settings', async (_req, res, next) => {
  try {
    const cacheKey = 'public:settings:current'
    const cached = await getCache(cacheKey)
    if (cached) return res.json(cached)
    const settings = await getSiteSettings()
    await setCache(cacheKey, settings, 300)
    return res.json(settings)
  } catch (error) {
    return next(error)
  }
})

router.get('/uploads/:folder/:filename', async (req, res, next) => {
  const { folder, filename } = req.params
  if (folder !== config.objectStorage.folder || filename !== filename.split(/[\\/]/).pop()) {
    return res.status(404).json({ error: 'Imagem não encontrada.' })
  }

  try {
    const object = await getStoredUpload(`${folder}/${filename}`)
    if (!object?.Body) return res.status(404).json({ error: 'Imagem não encontrada.' })
    const body = await object.Body.transformToByteArray()
    res.set('Content-Type', object.ContentType || 'application/octet-stream')
    res.set('Cache-Control', 'public, max-age=31536000, immutable')
    return res.send(Buffer.from(body))
  } catch (error) {
    if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
      return res.status(404).json({ error: 'Imagem não encontrada.' })
    }
    return next(error)
  }
})

async function listWithCount(table, where, params, query, cacheKey) {
  const cached = await getCache(cacheKey)
  if (cached) return cached

  const { limit, page, offset } = parsePagination(query)
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM ${table} ${where}`,
    params,
  )
  const [rows] = await pool.query(
    `SELECT * FROM ${table} ${where} ORDER BY updated_at DESC LIMIT :limit OFFSET :offset`,
    { ...params, limit, offset },
  )
  const result = {
    data: rows,
    pagination: { page, limit, total: Number(countRows[0].total), pages: Math.ceil(countRows[0].total / limit) },
  }
  await setCache(cacheKey, result, 60)
  return result
}

router.get('/projects', async (req, res, next) => {
  try {
    const result = await listWithCount(
      'projects',
      'WHERE status = :status',
      { status: 'published' },
      req.query,
      `public:projects:${JSON.stringify(req.query)}`,
    )

    const data = result.data.map((project) => ({
      ...project,
      cover_image: getUploadProxyPath(project.cover_image) || project.cover_image,
    }))

    for (const project of data) {
      const [tags] = await pool.query(
        `SELECT t.id, t.name, t.slug
         FROM tags t JOIN project_tags pt ON pt.tag_id = t.id
         WHERE pt.project_id = :id`,
        { id: project.id },
      )
      project.tags = tags
    }
    res.json({ ...result, data })
  } catch (error) {
    next(error)
  }
})

router.get('/projects/:slug', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM projects p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = :slug AND p.status = 'published' LIMIT 1`,
      { slug: req.params.slug },
    )
    if (!rows.length) return res.status(404).json({ error: 'Projeto não encontrado.' })
    rows[0].cover_image = getUploadProxyPath(rows[0].cover_image) || rows[0].cover_image

    const [tags] = await pool.query(
      `SELECT t.id, t.name, t.slug
       FROM tags t JOIN project_tags pt ON pt.tag_id = t.id
       WHERE pt.project_id = :id`,
      { id: rows[0].id },
    )
    rows[0].tags = tags
    return res.json(rows[0])
  } catch (error) {
    return next(error)
  }
})

router.get('/articles', async (req, res, next) => {
  try {
    const result = await listWithCount(
      'articles',
      "WHERE status = 'published'",
      {},
      req.query,
      `public:articles:${JSON.stringify(req.query)}`,
    )
    res.json(result)
  } catch (error) {
    next(error)
  }
})

router.get('/articles/:slug', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, c.name AS category_name, c.slug AS category_slug
       FROM articles a LEFT JOIN categories c ON c.id = a.category_id
       WHERE a.slug = :slug AND a.status = 'published' LIMIT 1`,
      { slug: req.params.slug },
    )
    if (!rows.length) return res.status(404).json({ error: 'Artigo não encontrado.' })
    rows[0].cover_image = getUploadProxyPath(rows[0].cover_image) || rows[0].cover_image
    const [tags] = await pool.query(
      `SELECT t.id, t.name, t.slug
       FROM tags t JOIN article_tags at ON at.tag_id = t.id
       WHERE at.article_id = :id`,
      { id: rows[0].id },
    )
    rows[0].tags = tags
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.get('/experiences', async (req, res, next) => {
  try {
    const cached = await getCache('public:experiences')
    if (cached) return res.json(cached)
    const [rows] = await pool.query(
      'SELECT * FROM experiences ORDER BY sort_order ASC, start_date DESC',
    )
    await setCache('public:experiences', rows, 300)
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

router.get('/skills', async (req, res, next) => {
  try {
    const cached = await getCache('public:skills')
    if (cached) return res.json(cached)
    const [rows] = await pool.query(
      'SELECT * FROM skills ORDER BY category ASC, sort_order ASC, name ASC',
    )
    await setCache('public:skills', rows, 300)
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

router.get('/categories', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC')
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

router.get('/tags', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tags ORDER BY name ASC')
    res.json(rows)
  } catch (error) {
    next(error)
  }
})

router.post('/pages/:slug/views', async (req, res, next) => {
  try {
    const pageType = String(req.body.pageType || 'page').slice(0, 40)
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
      || req.socket.remoteAddress
      || 'unknown'
    const visitorHash = crypto
      .createHash('sha256')
      .update(`${config.viewHashSalt}:${ip}:${req.get('user-agent') || 'unknown'}`)
      .digest('hex')

    const [result] = await pool.query(
      `INSERT IGNORE INTO unique_page_views (page_type, page_slug, visitor_hash)
       VALUES (:pageType, :slug, :visitorHash)`,
      { pageType, slug: req.params.slug.slice(0, 190), visitorHash },
    )
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS views
       FROM unique_page_views
       WHERE page_type = :pageType AND page_slug = :slug`,
      { pageType, slug: req.params.slug.slice(0, 190) },
    )
    res.json({ uniqueViews: Number(rows[0].views), recorded: result.affectedRows === 1 })
  } catch (error) {
    next(error)
  }
})

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const xml = await getSitemapXml()
    res.set('Content-Type', 'application/xml; charset=utf-8')
    res.send(xml)
  } catch (error) {
    next(error)
  }
})

router.get('/robots.txt', async (_req, res, next) => {
  try {
    const txt = await getRobotsTxt()
    res.set('Content-Type', 'text/plain; charset=utf-8')
    res.send(txt)
  } catch (error) {
    next(error)
  }
})

export default router
