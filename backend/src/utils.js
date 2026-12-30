export function slugify(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function parsePagination(query) {
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 12, 1), 100)
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1)
  const offset = (page - 1) * limit
  return { limit, page, offset }
}
