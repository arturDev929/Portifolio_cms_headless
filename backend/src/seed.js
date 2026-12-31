import { pool } from './db.js'
import { ensureAdmin } from './auth.js'
import { renderMarkdown } from './markdown.js'
import { slugify } from './utils.js'
import { DEFAULT_SETTINGS } from './settings-store.js'

async function seed() {
  await ensureAdmin()

  await pool.query(
    `INSERT IGNORE INTO site_settings (id, data) VALUES (1, :data)`,
    { data: JSON.stringify(DEFAULT_SETTINGS) },
  )

  await pool.query(
    `INSERT IGNORE INTO categories (name, slug)
     VALUES ('Desenvolvimento','desenvolvimento'), ('Educação','educacao'),
            ('E-commerce','e-commerce'), ('Full-stack','full-stack')`,
  )
  await pool.query(
    `INSERT IGNORE INTO tags (name, slug)
     VALUES ('Node.js','node-js'), ('React','react'), ('MySQL','mysql'),
            ('RFID','rfid'), ('Express','express'), ('PostgreSQL','postgresql')`,
  )

  await pool.query(
    `INSERT IGNORE INTO experiences
     (company, role, location, description, start_date, end_date, is_current, sort_order)
     VALUES
     ('Epia Digital','Estagiário','Maianga - Luanda, Angola',
      'Desenvolvimento backend em projetos de controlo de assiduidade escolar com RFID.',
      '2024-12-01','2026-07-31',FALSE,10)`,
  )

  await pool.query(
    `INSERT IGNORE INTO skills (name, category, proficiency, sort_order)
     VALUES
     ('React.js','Front-end',85,10), ('Next.js','Front-end',75,20),
     ('JavaScript','Front-end',90,30), ('HTML5 & CSS3','Front-end',90,40),
     ('Node.js','Back-end',90,10), ('Express.js','Back-end',88,20),
     ('APIs REST','Back-end',90,30), ('JWT','Back-end',82,40),
     ('MySQL','Base de dados',88,10), ('PostgreSQL','Base de dados',80,20),
     ('Git & GitHub','Ferramentas',90,10), ('Swagger','Ferramentas',82,20)`,
  )

  const projects = [
    ['Gestão de Assiduidade Escolar', 'Sistema escolar que automatiza a identificação dos estudantes e o registo de presenças através de tecnologia RFID.', 'published', 'attendance'],
    ['Venda de Bilhetes de Cinema', 'Plataforma online para facilitar a consulta e a compra de bilhetes para sessões de cinema.', 'published', 'tickets'],
    ['Gestão Universitária', 'Sistema integrado para apoiar a gestão de processos universitários, atualmente em desenvolvimento.', 'draft', 'university'],
  ]

  for (const [title, summary, status, idKey] of projects) {
    await pool.query(
      `INSERT IGNORE INTO projects
       (title, slug, summary, description, status, featured, published_at)
       VALUES (:title, :slug, :summary, :description, :status, :featured, :publishedAt)`,
      {
        title,
        slug: idKey,
        summary,
        description: summary,
        status,
        featured: status === 'published',
        publishedAt: status === 'published' ? new Date() : null,
      },
    )
  }

  const articleTitle = 'Arquitetura limpa para APIs Node.js'
  const articleMarkdown = `# Arquitetura limpa para APIs Node.js\n\nEstruturar uma API por responsabilidades facilita testes, manutenção e evolução do produto.\n\n## Principios\n\n- Separação entre transportes, serviços e dados.\n- Validação na fronteira da aplicação.\n- Queries parametrizadas para evitar SQL injection.\n`
  await pool.query(
    `INSERT IGNORE INTO articles
     (title, slug, excerpt, markdown_content, html_content, status, published_at)
     VALUES (:title, :slug, :excerpt, :markdown, :html, 'draft', NULL)`,
    {
      title: articleTitle,
      slug: slugify(articleTitle),
      excerpt: 'Como organizar uma API Node.js preparada para crescer.',
      markdown: articleMarkdown,
      html: renderMarkdown(articleMarkdown),
    },
  )

  await pool.end()
  console.log('Database seed completed.')
}

seed().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
