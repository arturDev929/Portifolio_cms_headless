export function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

// Deep-merges a partial API payload on top of the built-in defaults so a
// missing or older field never renders as undefined.
export function mergeSettings(base, override) {
  if (!isPlainObject(override)) return structuredClone(base)

  const result = { ...base }
  for (const key of Object.keys(base)) {
    if (!Object.hasOwn(override, key)) continue
    const baseValue = base[key]
    const overrideValue = override[key]

    if (isPlainObject(baseValue) && isPlainObject(overrideValue)) {
      result[key] = mergeSettings(baseValue, overrideValue)
    } else if (overrideValue !== null && overrideValue !== undefined && overrideValue !== '') {
      result[key] = overrideValue
    }
  }
  return result
}

// Reads a bilingual field ({ pt, en }) for the active language, falling back
// to Portuguese and then to any non-empty variant.
export function localized(value, language = 'pt') {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (isPlainObject(value)) {
    const preferred = language === 'en' ? value.en : value.pt
    return String(preferred || value.pt || value.en || '')
  }
  return String(value)
}
