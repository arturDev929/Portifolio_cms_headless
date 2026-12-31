import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiGet } from '../services/api.js'
import { DEFAULT_SITE_SETTINGS } from './defaultSettings.js'
import { mergeSettings } from './settingsUtils.js'
import { SiteSettingsContext } from './SiteSettingsContext.js'

async function fetchMergedSettings() {
  const remote = await apiGet('/settings')
  return mergeSettings(DEFAULT_SITE_SETTINGS, remote)
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => structuredClone(DEFAULT_SITE_SETTINGS))
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false
    fetchMergedSettings()
      .then((next) => {
        if (cancelled) return
        setSettings(next)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const refresh = useCallback(async () => {
    try {
      const next = await fetchMergedSettings()
      setSettings(next)
      setStatus('ready')
      return next
    } catch {
      setSettings(structuredClone(DEFAULT_SITE_SETTINGS))
      setStatus('error')
      return null
    }
  }, [])

  const value = useMemo(
    () => ({ settings, status, refresh, setSettings }),
    [settings, status, refresh],
  )

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}
