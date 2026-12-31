import { useContext } from 'react'
import { SiteSettingsContext } from './SiteSettingsContext.js'

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext)
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider')
  }
  return context
}
