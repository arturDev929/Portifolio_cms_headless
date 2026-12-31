import { pool } from './db.js'

export const DEFAULT_SETTINGS = Object.freeze({
  version: 1,
  profile: {
    fullName: 'Artur Macumba Paulo',
    brandName: 'artur',
    monogram: 'AP',
    role: {
      pt: 'Desenvolvedor Back-end',
      en: 'Back-end Developer',
    },
    field: {
      pt: 'Ciências da Computação',
      en: 'Computer Science',
    },
    location: 'Sequele, Icolo e Bengo · Angola',
    availability: {
      pt: 'Disponível para novos projetos',
      en: 'Available for new projects',
    },
  },
  hero: {
    greeting: {
      pt: 'Olá, sou',
      en: "Hello, I'm",
    },
    nameLine1: 'Artur Macumba',
    nameLine2: 'Paulo',
    description: {
      pt: 'Sou estudante de Ciências da Computação e desenvolvedor back-end. Trabalho com APIs e bases de dados e gosto de transformar necessidades do dia a dia em ferramentas simples de usar.',
      en: 'I am a Computer Science student and back-end developer. I work with APIs and databases, and enjoy turning everyday needs into tools that are straightforward to use.',
    },
    focus: 'Node.js · Express · MySQL',
  },
  about: {
    title: {
      pt: 'Perceber o problema antes',
      en: 'Understand the problem',
    },
    accent: {
      pt: 'de escrever código.',
      en: 'before writing code.',
    },
    paragraph1: {
      pt: 'Estudo Ciências da Computação e tenho formação técnica em Informática. Gosto de perceber como um problema acontece antes de pensar numa solução - sobretudo quando envolve APIs, dados e processos que podem ser simplificados.',
      en: 'I study Computer Science and have technical training in IT. I like to understand how a problem works before reaching for a solution - especially when APIs, data or everyday processes are involved.',
    },
    paragraph2: {
      pt: 'Nos projetos académicos e pessoais, trabalhei em ideias ligadas à gestão universitária, assiduidade escolar e venda de bilhetes. Na Epia Digital, fiz estágio em desenvolvimento back-end.',
      en: 'My academic and personal projects have explored university management, school attendance and ticket sales. I also completed a back-end development internship at Epia Digital.',
    },
  },
  contact: {
    email: 'arturpaulo929@gmail.com',
    phone: '+244929277043',
    phoneDisplay: '+244 929 277 043',
    location: 'Sequele, Icolo e Bengo · Angola',
  },
  social: {
    github: 'https://github.com/arturDev929?tab=repositories',
    instagram: 'https://www.instagram.com/arturpaulo929/',
    linkedin: 'https://www.linkedin.com/in/arturmacumbapaulo/',
  },
  footer: {
    text: {
      pt: 'Feito com intenção.',
      en: 'Built with intention.',
    },
  },
  seo: {
    title: {
      pt: 'Artur Macumba Paulo - Desenvolvedor Back-end',
      en: 'Artur Macumba Paulo - Back-end Developer',
    },
    description: {
      pt: 'Portfólio de Artur Macumba Paulo, desenvolvedor back-end. Projetos, competências, artigos e contacto.',
      en: 'Portfolio of Artur Macumba Paulo, back-end developer. Projects, skills, articles and contact.',
    },
  },
})

// Each leaf describes how an incoming value is sanitized.
const SCHEMA = {
  profile: {
    fullName: { type: 'string', max: 180 },
    brandName: { type: 'string', max: 60 },
    monogram: { type: 'string', max: 10 },
    role: { type: 'localized', max: 180 },
    field: { type: 'localized', max: 180 },
    location: { type: 'string', max: 180 },
    availability: { type: 'localized', max: 180 },
  },
  hero: {
    greeting: { type: 'localized', max: 120 },
    nameLine1: { type: 'string', max: 120 },
    nameLine2: { type: 'string', max: 120 },
    description: { type: 'localized', max: 4000 },
    focus: { type: 'string', max: 240 },
  },
  about: {
    title: { type: 'localized', max: 240 },
    accent: { type: 'localized', max: 240 },
    paragraph1: { type: 'localized', max: 6000 },
    paragraph2: { type: 'localized', max: 6000 },
  },
  contact: {
    email: { type: 'string', max: 190 },
    phone: { type: 'string', max: 60 },
    phoneDisplay: { type: 'string', max: 60 },
    location: { type: 'string', max: 180 },
  },
  social: {
    github: { type: 'url', max: 500 },
    instagram: { type: 'url', max: 500 },
    linkedin: { type: 'url', max: 500 },
  },
  footer: {
    text: { type: 'localized', max: 240 },
  },
  seo: {
    title: { type: 'localized', max: 240 },
    description: { type: 'localized', max: 600 },
  },
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cleanString(value, max) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function cleanLocalized(value, max) {
  if (isPlainObject(value)) {
    return {
      pt: cleanString(value.pt, max),
      en: cleanString(value.en, max),
    }
  }
  // A plain string fills the Portuguese variant; English keeps its default.
  return { pt: cleanString(value, max), en: '' }
}

function cleanUrl(value, max) {
  const url = cleanString(value, max)
  if (!url) return ''
  if (!/^https?:\/\//i.test(url)) {
    const error = new Error('Os endereços das redes sociais devem começar por http:// ou https://.')
    error.status = 400
    throw error
  }
  return url
}

function normalizeGroup(groupName, incomingGroup, fallbackGroup) {
  const groupSchema = SCHEMA[groupName]
  const result = { ...fallbackGroup }
  if (!isPlainObject(incomingGroup)) return result

  for (const [key, rule] of Object.entries(groupSchema)) {
    if (!Object.hasOwn(incomingGroup, key)) continue
    const incoming = incomingGroup[key]
    const fallback = fallbackGroup[key]

    if (rule.type === 'localized') {
      const cleaned = cleanLocalized(incoming, rule.max)
      result[key] = {
        pt: cleaned.pt || (isPlainObject(fallback) ? fallback.pt : ''),
        en: cleaned.en || (isPlainObject(fallback) ? fallback.en : ''),
      }
    } else if (rule.type === 'url') {
      result[key] = cleanUrl(incoming, rule.max)
    } else {
      const cleaned = cleanString(incoming, rule.max)
      result[key] = cleaned || fallback
    }
  }
  return result
}

export function mergeWithDefaults(stored) {
  const result = structuredClone(DEFAULT_SETTINGS)
  if (!isPlainObject(stored)) return result

  for (const groupName of Object.keys(SCHEMA)) {
    if (isPlainObject(stored[groupName])) {
      result[groupName] = normalizeGroup(
        groupName,
        stored[groupName],
        DEFAULT_SETTINGS[groupName],
      )
    }
  }
  return result
}

export function normalizeSettings(input) {
  return mergeWithDefaults(input)
}

function parseStoredData(raw) {
  if (!raw) return null
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export async function getSiteSettings() {
  try {
    const [rows] = await pool.query(
      'SELECT data FROM site_settings WHERE id = 1 LIMIT 1',
    )
    if (!rows.length) return structuredClone(DEFAULT_SETTINGS)
    return mergeWithDefaults(parseStoredData(rows[0].data))
  } catch (error) {
    // The migration may not have been applied yet; the public site still works
    // with built-in content.
    if (error?.code === 'ER_NO_SUCH_TABLE') {
      return structuredClone(DEFAULT_SETTINGS)
    }
    throw error
  }
}

export async function saveSiteSettings(input) {
  const current = await getSiteSettings()
  const next = normalizeSettings({ ...current, ...(isPlainObject(input) ? input : {}) })
  next.version = DEFAULT_SETTINGS.version

  await pool.query(
    `INSERT INTO site_settings (id, data)
     VALUES (1, :data)
     ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = CURRENT_TIMESTAMP`,
    { data: JSON.stringify(next) },
  )
  return next
}
