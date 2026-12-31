import { useEffect, useState } from 'react'
import {
  Check,
  Globe,
  LoaderCircle,
  Mail,
  PanelBottom,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { adminRequest } from '../services/adminApi.js'
import { DEFAULT_SITE_SETTINGS } from '../settings/defaultSettings.js'
import { Skeleton } from './Skeletons.jsx'

const GROUPS = [
  {
    id: 'profile',
    title: 'Perfil e identidade',
    description: 'Nome, marca, cargo e dados principais apresentados no topo do portfólio.',
    icon: UserRound,
    fields: [
      { key: 'fullName', label: 'Nome completo', placeholder: 'Artur Macumba Paulo' },
      { key: 'brandName', label: 'Nome curto da marca', placeholder: 'artur', hint: 'Usado no cabeçalho, rodapé e página de erro.' },
      { key: 'monogram', label: 'Monograma', placeholder: 'AP', hint: 'Duas a três letras no cartão do perfil.' },
      { key: 'location', label: 'Localização', placeholder: 'Cidade, País' },
      { key: 'availability', label: 'Estado de disponibilidade', localized: true },
      { key: 'role', label: 'Cargo / Título profissional', localized: true },
      { key: 'field', label: 'Área / Formação', localized: true },
    ],
  },
  {
    id: 'hero',
    title: 'Entrada (Hero)',
    description: 'A primeira mensagem que os visitantes veem ao abrir o site.',
    icon: Sparkles,
    fields: [
      { key: 'greeting', label: 'Saudação', localized: true },
      { key: 'nameLine1', label: 'Nome — primeira linha', placeholder: 'Artur Macumba' },
      { key: 'nameLine2', label: 'Nome — segunda linha', placeholder: 'Paulo' },
      { key: 'focus', label: 'Foco / stack em destaque', placeholder: 'Node.js · Express · MySQL', wide: true },
      { key: 'description', label: 'Descrição principal', type: 'textarea', rows: 4, localized: true },
    ],
  },
  {
    id: 'about',
    title: 'Sobre mim',
    description: 'Título e parágrafos da secção “Sobre”.',
    icon: UserRound,
    fields: [
      { key: 'title', label: 'Título (primeira parte)', localized: true },
      { key: 'accent', label: 'Título (parte destacada)', localized: true },
      { key: 'paragraph1', label: 'Primeiro parágrafo', type: 'textarea', rows: 5, localized: true },
      { key: 'paragraph2', label: 'Segundo parágrafo', type: 'textarea', rows: 5, localized: true },
    ],
  },
  {
    id: 'contact',
    title: 'Contactos',
    description: 'Email, telefone e localização usados na secção de contacto.',
    icon: Mail,
    fields: [
      { key: 'email', label: 'Email', type: 'email', placeholder: 'nome@exemplo.com' },
      { key: 'phone', label: 'Telefone (link)', placeholder: '+244900000000', hint: 'Número usado no link tel:.' },
      { key: 'phoneDisplay', label: 'Telefone para mostrar', placeholder: '+244 900 000 000' },
      { key: 'location', label: 'Localização', placeholder: 'Cidade, País' },
    ],
  },
  {
    id: 'social',
    title: 'Redes sociais',
    description: 'Links dos perfis apresentados no Hero e no Contacto.',
    icon: Share2,
    fields: [
      { key: 'github', label: 'GitHub', type: 'url', placeholder: 'https://github.com/utilizador' },
      { key: 'instagram', label: 'Instagram', type: 'url', placeholder: 'https://www.instagram.com/utilizador' },
      { key: 'linkedin', label: 'LinkedIn', type: 'url', placeholder: 'https://www.linkedin.com/in/utilizador' },
    ],
  },
  {
    id: 'footer',
    title: 'Rodapé',
    description: 'Texto final do site.',
    icon: PanelBottom,
    fields: [
      { key: 'text', label: 'Texto do rodapé', localized: true },
    ],
  },
  {
    id: 'seo',
    title: 'SEO e separador do navegador',
    description: 'Título e descrição que aparecem no separador e nos motores de busca.',
    icon: Search,
    fields: [
      { key: 'title', label: 'Título da página', localized: true },
      { key: 'description', label: 'Meta descrição', type: 'textarea', rows: 3, localized: true },
    ],
  },
]

function SettingsField({ groupId, field, value, onValueChange }) {
  const isLocalized = Boolean(field.localized)
  const isTextarea = field.type === 'textarea'
  const isWide = field.wide || isLocalized || isTextarea

  if (isLocalized) {
    const localizedValue = value && typeof value === 'object' ? value : { pt: '', en: '' }
    return (
      <div className={`cms-field settings-field settings-localized${isWide ? ' is-wide' : ''}`}>
        <span>{field.label}{field.required && <em> *</em>}</span>
        <div className="settings-locales">
          {['pt', 'en'].map((locale) => (
            <label className="settings-locale" key={locale}>
              <span className="settings-locale-tag">{locale === 'pt' ? 'PT' : 'EN'}</span>
              {isTextarea ? (
                <textarea
                  rows={field.rows || 4}
                  value={localizedValue[locale] || ''}
                  onChange={(event) => onValueChange(groupId, field.key, event.target.value, locale)}
                  placeholder={field.placeholder}
                />
              ) : (
                <input
                  type="text"
                  value={localizedValue[locale] || ''}
                  onChange={(event) => onValueChange(groupId, field.key, event.target.value, locale)}
                  placeholder={field.placeholder}
                />
              )}
            </label>
          ))}
        </div>
        {field.hint && <small>{field.hint}</small>}
      </div>
    )
  }

  return (
    <label className={`cms-field settings-field${isWide ? ' is-wide' : ''}`}>
      <span>{field.label}{field.required && <em> *</em>}</span>
      {isTextarea ? (
        <textarea
          rows={field.rows || 4}
          value={value || ''}
          onChange={(event) => onValueChange(groupId, field.key, event.target.value)}
          placeholder={field.placeholder}
        />
      ) : (
        <input
          type={field.type || 'text'}
          value={value || ''}
          onChange={(event) => onValueChange(groupId, field.key, event.target.value)}
          placeholder={field.placeholder}
        />
      )}
      {field.hint && <small>{field.hint}</small>}
    </label>
  )
}

function SettingsLoading() {
  return (
    <div className="settings-loading" aria-busy="true">
      {[0, 1, 2].map((group) => (
        <section className="cms-card settings-group" key={group}>
          <div className="settings-group-head">
            <Skeleton className="sk-icon" />
            <div className="settings-group-head-text">
              <Skeleton className="sk-line sk-w-35" />
              <Skeleton className="sk-line sk-w-60" />
            </div>
          </div>
          <div className="cms-field-grid">
            <Skeleton className="sk-line sk-w-90 settings-loading-line" />
            <Skeleton className="sk-line sk-w-70 settings-loading-line" />
            <Skeleton className="sk-line sk-w-95 settings-loading-line is-wide" />
          </div>
        </section>
      ))}
    </div>
  )
}

function SiteSettingsPanel({ token, notify, onSaved, onUnauthorized }) {
  const [draft, setDraft] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const data = await adminRequest(token, '/admin/settings')
        if (!cancelled) {
          setDraft(data)
          setDirty(false)
        }
      } catch (error) {
        if (cancelled) return
        if (error.status === 401) onUnauthorized?.()
        notify(error.message || 'Não foi possível carregar as definições.', 'error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [token, notify, onUnauthorized])

  function handleValueChange(groupId, key, value, locale) {
    setDirty(true)
    setDraft((current) => {
      if (!current) return current
      const group = { ...(current[groupId] || {}) }
      if (locale) {
        group[key] = { ...(group[key] || { pt: '', en: '' }), [locale]: value }
      } else {
        group[key] = value
      }
      return { ...current, [groupId]: group }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving || !draft) return
    setSaving(true)
    try {
      const result = await adminRequest(token, '/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(draft),
      })
      setDraft(result.settings)
      setDirty(false)
      notify('Informações do site guardadas e publicadas.')
      onSaved?.()
    } catch (error) {
      if (error.status === 401) onUnauthorized?.()
      notify(error.message || 'Não foi possível guardar as definições.', 'error')
    } finally {
      setSaving(false)
    }
  }

  function handleResetDefaults() {
    if (!window.confirm('Repor os conteúdos de origem? As alterações não guardadas serão perdidas e os valores padrão voltam ao formulário (só ficam ativos depois de guardar).')) return
    setDraft(structuredClone(DEFAULT_SITE_SETTINGS))
    setDirty(true)
    notify('Valores padrão carregados. Clica em “Guardar alterações” para publicar.', 'info')
  }

  if (loading || !draft) return <SettingsLoading />

  return (
    <form className="settings-form" onSubmit={handleSubmit}>
      <div className="settings-toolbar cms-card">
        <div className="settings-toolbar-copy">
          <span className="cms-section-icon"><Globe size={19} /></span>
          <div>
            <h2>Informações do site</h2>
            <p>Edita textos, contactos e redes sociais. As alterações guardadas aparecem de imediato no portfólio.</p>
          </div>
        </div>
        <div className="settings-toolbar-actions">
          <button type="button" className="cms-secondary-button" onClick={handleResetDefaults} disabled={saving}>
            <RotateCcw size={15} /> Repor padrão
          </button>
          <button type="submit" className="cms-primary-button" disabled={saving || !dirty}>
            {saving ? <LoaderCircle size={16} className="is-spinning" /> : <Check size={16} />}
            {saving ? 'A guardar…' : 'Guardar alterações'}
          </button>
        </div>
      </div>

      {GROUPS.map((group) => {
        const Icon = group.icon
        return (
          <section className="cms-card settings-group" key={group.id}>
            <header className="settings-group-head">
              <span className="cms-section-icon"><Icon size={18} /></span>
              <div>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
            </header>
            <div className="cms-field-grid">
              {group.fields.map((field) => (
                <SettingsField
                  key={`${group.id}-${field.key}`}
                  groupId={group.id}
                  field={field}
                  value={draft[group.id]?.[field.key]}
                  onValueChange={handleValueChange}
                />
              ))}
            </div>
          </section>
        )
      })}

      <div className="settings-savebar">
        <span>{dirty ? 'Tens alterações por guardar.' : 'Tudo sincronizado com o site.'}</span>
        <button type="submit" className="cms-primary-button" disabled={saving || !dirty}>
          {saving ? <LoaderCircle size={16} className="is-spinning" /> : <Check size={16} />}
          {saving ? 'A guardar…' : 'Guardar alterações'}
        </button>
      </div>
    </form>
  )
}

export default SiteSettingsPanel
