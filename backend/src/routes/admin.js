import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import { pool } from '../db.js'
import { requireAuth } from '../auth.js'
import { config } from '../config.js'
import { deleteCache } from '../cache.js'
import { renderMarkdown } from '../markdown.js'
import { slugify, parsePagination } from '../utils.js'
import { getImageExtension, isValidImageBuffer } from '../image-upload.js'
import { storeUpload } from '../object-storage.js'
import { getSiteSettings, saveSiteSettings } from '../settings-store.js'

const router = Router()
router.use(requireAuth)

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await getSiteSettings()
    return res.json(settings)
  } catch (error) {
    return next(error)
  }
})

router.put('/settings', async (req, res, next) => {
  try {
    const settings = await saveSiteSettings(req.body)
    await deleteCache('public:settings')
    return res.json({ settings, updated: true })
  } catch (error) {
    if (error?.code === 'ER_NO_SUCH_TABLE') {
      return res.status(503).json({
        error: 'A tabela de definições ainda não existe. Executa "npm run migrate" no backend e tenta novamente.',
      })
    }
    return next(error)
  }
})

function text(value, maxLength = 500) {
  return value == null ? '' : String(value).slice(0, maxLength)
}

function positiveInteger(value) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!getImageExtension(file.mimetype)) {
      const error = new Error('Formato inválido. Envia uma imagem JPG, PNG, GIF ou WebP.')
      error.status = 415
      return callback(error)
    }
    return callback(null, true)
  },
})

function parseImageUpload(req, res, next) {
  imageUpload.single('image')(req, res, (error) => {
    if (!error) return next()
    if (error instanceof multer.MulterError) {
      error.status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    } else if (!error.status) {
      error.status = 400
    }
    return next(error)
  })
}

router.post('/uploads', parseImageUpload, async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: 'Seleciona uma imagem para enviar.' })
  if (!isValidImageBuffer(req.file.mimetype, req.file.buffer)) {
    return res.status(415).json({ error: 'O ficheiro enviado não corresponde a uma imagem válida.' })
  }

  const filename = `${randomUUID()}${getImageExtension(req.file.mimetype)}`
  try {
    const objectUrl = await storeUpload(filename, req.file.buffer, req.file.mimetype)
    if (objectUrl) {
      return res.status(201).json({ path: objectUrl })
    }
    await writeFile(path.join(config.uploadDir, filename), req.file.buffer, { flag: 'wx' })
    return res.status(201).json({ path: `/uploads/${filename}` })
  } catch (error) {
    return next(error)
  }
})

async function replaceRelations(table, relationColumn, entityId, relationIds, relationTable) {
  await pool.query(`DELETE FROM ${table} WHERE ${relationColumn} = :entityId`, { entityId })
  for (const relationId of relationIds) {
    const id = positiveInteger(relationId)
    if (!id) continue
    await pool.query(
      `INSERT IGNORE INTO ${table} (${relationColumn}, ${relationTable}_id) VALUES (:entityId, :relationId)`,
      { entityId, relationId: id },
    )
  }
}

function createCrud(table, allowedFields) {
  router.get(`/${table}`, async (req, res, next) => {
    try {
      const { limit, page, offset } = parsePagination(req.query)
      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM ${table}`)
      const [rows] = await pool.query(
        `SELECT * FROM ${table} ORDER BY updated_at DESC LIMIT :limit OFFSET :offset`,
        { limit, offset },
      )
      res.json({
        data: rows,
        pagination: {
          page,
          limit,
          total: Number(countRows[0].total),
          pages: Math.ceil(countRows[0].total / limit),
        },
      })
    } catch (error) {
      next(error)
    }
  })

  router.post(`/${table}`, async (req, res, next) => {
    try {
      const values = {}
      for (const field of allowedFields) {
        if (Object.hasOwn(req.body, field)) values[field] = req.body[field]
      }
      if (Object.hasOwn(values, 'name') && !values.slug) values.slug = slugify(values.name)
      if (Object.hasOwn(values, 'title') && !values.slug) values.slug = slugify(values.title)

      if (!Object.keys(values).length) {
        return res.status(400).json({ error: 'Nenhum campo válido foi enviado.' })
      }

      const fields = Object.keys(values)
      const columns = fields.join(', ')
      const placeholders = fields.map((field) => `:${field}`).join(', ')
      const [result] = await pool.query(
        `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`,
        values,
      )
      await deleteCache(`public:${table}`)
      return res.status(201).json({ id: result.insertId })
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Já existe um registo com este identificador.' })
      }
      return next(error)
    }
  })

  router.put(`/${table}/:id`, async (req, res, next) => {
    try {
      const id = positiveInteger(req.params.id)
      if (!id) return res.status(400).json({ error: 'ID inválido.' })

      const values = {}
      for (const field of allowedFields) {
        if (Object.hasOwn(req.body, field)) values[field] = req.body[field]
      }
      if (!Object.keys(values).length) {
        return res.status(400).json({ error: 'Nenhum campo válido foi enviado.' })
      }

      values.id = id
      const assignments = Object.keys(values)
        .filter((field) => field !== 'id')
        .map((field) => `${field} = :${field}`)
        .join(', ')
      const [result] = await pool.query(
        `UPDATE ${table} SET ${assignments} WHERE id = :id`,
        values,
      )
      if (!result.affectedRows) return res.status(404).json({ error: 'Registo não encontrado.' })
      await deleteCache(`public:${table}`)
      return res.json({ id, updated: true })
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Já existe um registo com este identificador.' })
      }
      return next(error)
    }
  })

  router.delete(`/${table}/:id`, async (req, res, next) => {
    try {
      const id = positiveInteger(req.params.id)
      if (!id) return res.status(400).json({ error: 'ID inválido.' })
      const [result] = await pool.query(`DELETE FROM ${table} WHERE id = :id`, { id })
      if (!result.affectedRows) return res.status(404).json({ error: 'Registo não encontrado.' })
      await deleteCache(`public:${table}`)
      return res.status(204).send()
    } catch (error) {
      return next(error)
    }
  })
}

createCrud('categories', ['name', 'slug'])
createCrud('tags', ['name', 'slug'])
createCrud('experiences', [
  'company', 'role', 'location', 'description', 'start_date', 'end_date',
  'is_current', 'sort_order',
])
createCrud('skills', ['name', 'category', 'proficiency', 'sort_order'])

router.post('/projects', async (req, res, next) => {
  try {
    const slug = text(req.body.slug || slugify(req.body.title), 190)
    const values = {
      title: text(req.body.title, 180),
      slug,
      summary: text(req.body.summary, 500),
      description: text(req.body.description, 10000),
      cover_image: text(req.body.coverImage, 500) || null,
      demo_url: text(req.body.demoUrl, 500) || null,
      repository_url: text(req.body.repositoryUrl, 500) || null,
      category_id: positiveInteger(req.body.categoryId),
      status: ['draft', 'published', 'archived'].includes(req.body.status) ? req.body.status : 'draft',
      featured: Boolean(req.body.featured),
      published_at: req.body.publishedAt || (req.body.status === 'published' ? new Date() : null),
    }
    if (!values.title) return res.status(400).json({ error: 'O título é obrigatório.' })

    const [result] = await pool.query(
      `INSERT INTO projects
       (title, slug, summary, description, cover_image, demo_url, repository_url,
        category_id, status, featured, published_at)
       VALUES (:title, :slug, :summary, :description, :cover_image, :demo_url,
               :repository_url, :category_id, :status, :featured, :published_at)`,
      values,
    )
    await replaceRelations('project_tags', 'project_id', result.insertId,
      Array.isArray(req.body.tagIds) ? req.body.tagIds : [], 'tag')
    await deleteCache('public:projects')
    res.status(201).json({ id: result.insertId })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe este slug.' })
    next(error)
  }
})

router.put('/projects/:id', async (req, res, next) => {
  try {
    const id = positiveInteger(req.params.id)
    if (!id) return res.status(400).json({ error: 'ID inválido.' })
    const slug = text(req.body.slug || slugify(req.body.title), 190)
    const values = {
      id,
      title: text(req.body.title, 180),
      slug,
      summary: text(req.body.summary, 500),
      description: text(req.body.description, 10000),
      cover_image: text(req.body.coverImage, 500) || null,
      demo_url: text(req.body.demoUrl, 500) || null,
      repository_url: text(req.body.repositoryUrl, 500) || null,
      category_id: positiveInteger(req.body.categoryId),
      status: ['draft', 'published', 'archived'].includes(req.body.status) ? req.body.status : 'draft',
      featured: Boolean(req.body.featured),
      published_at: req.body.publishedAt || null,
    }
    const [result] = await pool.query(
      `UPDATE projects SET
       title=:title, slug=:slug, summary=:summary, description=:description,
       cover_image=:cover_image, demo_url=:demo_url, repository_url=:repository_url,
       category_id=:category_id, status=:status, featured=:featured, published_at=:published_at
       WHERE id=:id`,
      values,
    )
    if (!result.affectedRows) return res.status(404).json({ error: 'Projeto não encontrado.' })
    await replaceRelations('project_tags', 'project_id', id,
      Array.isArray(req.body.tagIds) ? req.body.tagIds : [], 'tag')
    await deleteCache('public:projects')
    res.json({ id, updated: true })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe este slug.' })
    next(error)
  }
})

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const id = positiveInteger(req.params.id)
    const [result] = await pool.query('DELETE FROM projects WHERE id = :id', { id })
    if (!result.affectedRows) return res.status(404).json({ error: 'Projeto não encontrado.' })
    await deleteCache('public:projects')
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

router.post('/articles', async (req, res, next) => {
  try {
    const markdown = String(req.body.markdownContent || '')
    const slug = text(req.body.slug || slugify(req.body.title), 190)
    const values = {
      title: text(req.body.title, 180),
      slug,
      excerpt: text(req.body.excerpt, 500),
      markdown_content: markdown,
      html_content: renderMarkdown(markdown),
      cover_image: text(req.body.coverImage, 500) || null,
      category_id: positiveInteger(req.body.categoryId),
      status: ['draft', 'published', 'archived'].includes(req.body.status) ? req.body.status : 'draft',
      published_at: req.body.publishedAt || (req.body.status === 'published' ? new Date() : null),
    }
    if (!values.title) return res.status(400).json({ error: 'O título é obrigatório.' })

    const [result] = await pool.query(
      `INSERT INTO articles
       (title, slug, excerpt, markdown_content, html_content, cover_image, category_id, status, published_at)
       VALUES (:title, :slug, :excerpt, :markdown_content, :html_content, :cover_image,
               :category_id, :status, :published_at)`,
      values,
    )
    await replaceRelations('article_tags', 'article_id', result.insertId,
      Array.isArray(req.body.tagIds) ? req.body.tagIds : [], 'tag')
    await deleteCache('public:articles')
    res.status(201).json({ id: result.insertId })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe este slug.' })
    next(error)
  }
})

router.put('/articles/:id', async (req, res, next) => {
  try {
    const id = positiveInteger(req.params.id)
    if (!id) return res.status(400).json({ error: 'ID inválido.' })
    const markdown = String(req.body.markdownContent || '')
    const values = {
      id,
      title: text(req.body.title, 180),
      slug: text(req.body.slug || slugify(req.body.title), 190),
      excerpt: text(req.body.excerpt, 500),
      markdown_content: markdown,
      html_content: renderMarkdown(markdown),
      cover_image: text(req.body.coverImage, 500) || null,
      category_id: positiveInteger(req.body.categoryId),
      status: ['draft', 'published', 'archived'].includes(req.body.status) ? req.body.status : 'draft',
      published_at: req.body.publishedAt || null,
    }
    const [result] = await pool.query(
      `UPDATE articles SET
       title=:title, slug=:slug, excerpt=:excerpt, markdown_content=:markdown_content,
       html_content=:html_content, cover_image=:cover_image, category_id=:category_id,
       status=:status, published_at=:published_at
       WHERE id=:id`,
      values,
    )
    if (!result.affectedRows) return res.status(404).json({ error: 'Artigo não encontrado.' })
    await replaceRelations('article_tags', 'article_id', id,
      Array.isArray(req.body.tagIds) ? req.body.tagIds : [], 'tag')
    await deleteCache('public:articles')
    res.json({ id, updated: true })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe este slug.' })
    next(error)
  }
})

router.delete('/articles/:id', async (req, res, next) => {
  try {
    const id = positiveInteger(req.params.id)
    const [result] = await pool.query('DELETE FROM articles WHERE id = :id', { id })
    if (!result.affectedRows) return res.status(404).json({ error: 'Artigo não encontrado.' })
    await deleteCache('public:articles')
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

router.get('/projects', async (req, res, next) => {
  try {
    const { limit, page, offset } = parsePagination(req.query)
    const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM projects')
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM projects p LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.updated_at DESC LIMIT :limit OFFSET :offset`,
      { limit, offset },
    )
    for (const project of rows) {
      const [tags] = await pool.query(
        `SELECT t.id, t.name, t.slug
         FROM tags t JOIN project_tags pt ON pt.tag_id = t.id
         WHERE pt.project_id = :id`,
        { id: project.id },
      )
      project.tags = tags
    }
    res.json({
      data: rows,
      pagination: { page, limit, total: Number(countRows[0].total), pages: Math.ceil(countRows[0].total / limit) },
    })
  } catch (error) {
    next(error)
  }
})

router.get('/articles', async (req, res, next) => {
  try {
    const { limit, page, offset } = parsePagination(req.query)
    const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM articles')
    const [rows] = await pool.query(
      `SELECT a.*, c.name AS category_name
       FROM articles a LEFT JOIN categories c ON c.id = a.category_id
       ORDER BY a.updated_at DESC LIMIT :limit OFFSET :offset`,
      { limit, offset },
    )
    for (const article of rows) {
      const [tags] = await pool.query(
        `SELECT t.id, t.name, t.slug
         FROM tags t JOIN article_tags at ON at.tag_id = t.id
         WHERE at.article_id = :id`,
        { id: article.id },
      )
      article.tags = tags
    }
    res.json({
      data: rows,
      pagination: { page, limit, total: Number(countRows[0].total), pages: Math.ceil(countRows[0].total / limit) },
    })
  } catch (error) {
    next(error)
  }
})

router.get('/views/:pageType/:slug', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS views
       FROM unique_page_views
       WHERE page_type = :pageType AND page_slug = :slug`,
      { pageType: req.params.pageType, slug: req.params.slug },
    )
    res.json({ uniqueViews: Number(rows[0].views) })
  } catch (error) {
    next(error)
  }
})

export default router
