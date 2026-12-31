import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, BookOpen, BriefcaseBusiness, Check, ChevronRight, CircleUserRound,
  Eye, EyeOff, FileText, FolderKanban, Globe, LayoutDashboard, LockKeyhole, LogOut,
  Plus, RefreshCw, Upload, Search, Settings, ShieldCheck, Tag, Trash2, X,
} from 'lucide-react'
import { API_URL } from '../services/api.js'
import { adminRequest, readStoredToken, storeToken, clearStoredToken } from '../services/adminApi.js'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import Toast from './Toast.jsx'
import SiteSettingsPanel from './SiteSettingsPanel.jsx'
import { AdminTableSkeletonRows } from './Skeletons.jsx'

const collections = [
  { id: 'projects', label: 'Projetos', icon: FolderKanban },
  { id: 'articles', label: 'Artigos', icon: FileText },
  { id: 'categories', label: 'Categorias', icon: BookOpen },
  { id: 'tags', label: 'Tags', icon: Tag },
  { id: 'experiences', label: 'Experiências', icon: BriefcaseBusiness },
  { id: 'skills', label: 'Competências', icon: ShieldCheck },
]

const mobileNavOptions = [
  { id: 'overview', label: 'Visão geral' },
  ...collections.map(({ id, label }) => ({ id, label })),
  { id: 'settings', label: 'Informações do site' },
  { id: 'account', label: 'Alterar senha' },
]

const templates = {
  projects: {
    title: '', slug: '', summary: '', description: '', coverImage: '',
    demoUrl: '', repositoryUrl: '', categoryId: '', status: 'draft',
    featured: false, tagIds: [],
  },
  articles: {
    title: '', slug: '', excerpt: '', markdownContent: '', coverImage: '',
    categoryId: '', status: 'draft', tagIds: [],
  },
  categories: { name: '', slug: '' },
  tags: { name: '', slug: '' },
  experiences: {
    company: '', role: '', location: '', description: '',
    start_date: '', end_date: '', is_current: false, sort_order: 0,
  },
  skills: { name: '', category: '', proficiency: 50, sort_order: 0 },
}

const fields = {
  projects: [
    { name: 'title', label: 'Título', required: true },
    { name: 'slug', label: 'Slug', hint: 'Gerado automaticamente se ficar vazio.' },
    { name: 'summary', label: 'Resumo', type: 'textarea', rows: 3 },
    { name: 'description', label: 'Descrição', type: 'textarea', rows: 5 },
    { name: 'coverImage', label: 'Imagem de capa', type: 'image' },
    { name: 'demoUrl', label: 'URL da demonstração', type: 'url' },
    { name: 'repositoryUrl', label: 'URL do repositório', type: 'url' },
    { name: 'categoryId', label: 'Categoria', type: 'category' },
    { name: 'tagIds', label: 'Tags', type: 'tags' },
    { name: 'status', label: 'Estado', type: 'status' },
    { name: 'featured', label: 'Destacar na página inicial', type: 'checkbox' },
  ],
  articles: [
    { name: 'title', label: 'Título', required: true },
    { name: 'slug', label: 'Slug', hint: 'Gerado automaticamente se ficar vazio.' },
    { name: 'excerpt', label: 'Resumo', type: 'textarea', rows: 3 },
    { name: 'markdownContent', label: 'Conteúdo Markdown', type: 'textarea', rows: 10 },
    { name: 'coverImage', label: 'Imagem de capa', type: 'image' },
    { name: 'categoryId', label: 'Categoria', type: 'category' },
    { name: 'tagIds', label: 'Tags', type: 'tags' },
    { name: 'status', label: 'Estado', type: 'status' },
  ],
  categories: [
    { name: 'name', label: 'Nome', required: true },
    { name: 'slug', label: 'Slug', hint: 'Gerado automaticamente se ficar vazio.' },
  ],
  tags: [
    { name: 'name', label: 'Nome', required: true },
    { name: 'slug', label: 'Slug', hint: 'Gerado automaticamente se ficar vazio.' },
  ],
  experiences: [
    { name: 'company', label: 'Empresa', required: true },
    { name: 'role', label: 'Cargo', required: true },
    { name: 'location', label: 'Localização' },
    { name: 'description', label: 'Descrição', type: 'textarea', rows: 5 },
    { name: 'start_date', label: 'Data de início', type: 'date' },
    {
      name: 'end_date',
      label: 'Data de fim (opcional)',
      type: 'date',
      hint: 'Deixa em branco se ainda não tens uma data para terminar.',
    },
    { name: 'is_current', label: 'Experiência atual', type: 'checkbox' },
    { name: 'sort_order', label: 'Ordem de exibição', type: 'number' },
  ],
  skills: [
    { name: 'name', label: 'Competência', required: true },
    { name: 'category', label: 'Categoria', required: true },
    { name: 'proficiency', label: 'Nível (0–100)', type: 'number', min: 0, max: 100 },
    { name: 'sort_order', label: 'Ordem de exibição', type: 'number' },
  ],
}

const labels = Object.fromEntries(collections.map(({ id, label }) => [id, label]))
const statusLabels = { draft: 'Rascunho', published: 'Publicado', archived: 'Arquivado' }

function AdminPanel({ onBack }) {
  const { settings: publicSettings, refresh: refreshPublicSettings } = useSiteSettings()
  const adminBrandName = (publicSettings.profile.brandName || 'artur').toLowerCase()
  const [token, setToken] = useState(readStoredToken)
  const [login, setLogin] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [counts, setCounts] = useState({})
  const [form, setForm] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false

    async function loadPageData() {
      setLoading(true)
      setToast(null)
      try {
        if (activeTab === 'overview') {
          const results = await Promise.all(collections.map(({ id }) =>
            adminRequest(token, `/admin/${id}?limit=1`),
          ))
          if (!cancelled) {
            setCounts(Object.fromEntries(collections.map(({ id }, index) => [
              id,
              results[index].pagination?.total ?? results[index].data?.length ?? 0,
            ])))
          }
          return
        }

        if (activeTab === 'account') return

        const [result, categoryResult, tagResult] = await Promise.all([
          adminRequest(token, `/admin/${activeTab}?limit=100`),
          activeTab === 'projects' || activeTab === 'articles'
            ? adminRequest(token, '/admin/categories?limit=100')
            : Promise.resolve(null),
          activeTab === 'projects' || activeTab === 'articles'
            ? adminRequest(token, '/admin/tags?limit=100')
            : Promise.resolve(null),
        ])
        if (!cancelled) {
          setItems(result.data || [])
          if (categoryResult) setCategories(categoryResult.data || [])
          if (tagResult) setTags(tagResult.data || [])
        }
      } catch (error) {
        if (cancelled) return
        if (error.status === 401) {
          clearStoredToken()
          setToken('')
          setLoginError('A sessão expirou. Inicie sessão novamente.')
        } else {
          notify(error.message || 'Não foi possível carregar os dados.', 'error')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadPageData()
    return () => {
      cancelled = true
    }
  }, [token, activeTab, reloadKey, notify])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) return items
    return items.filter((item) => Object.values(item).some((value) =>
      String(value ?? '').toLocaleLowerCase().includes(normalizedQuery),
    ))
  }, [items, query])

  const logout = useCallback(() => {
    clearStoredToken()
    setToken('')
    setActiveTab('overview')
    setItems([])
    setToast(null)
  }, [])

  function chooseTab(tab) {
    setActiveTab(tab)
    setItems([])
    setQuery('')
    setToast(null)
    setShowForm(false)
    setEditingId(null)
    setForm({})
  }

  async function handleLogin(event) {
    event.preventDefault()
    setLoginError('')
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(login),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error || 'Não foi possível iniciar sessão.')
      storeToken(body.token)
      setToken(body.token)
      setLogin({ email: '', password: '' })
    } catch (error) {
      setLoginError(error.message)
    }
  }

  function startCreate() {
    setForm({ ...templates[activeTab] })
    setEditingId(null)
    setShowForm(true)
    setToast(null)
  }

  function editItem(item) {
    const fieldMap = {
      coverImage: 'cover_image',
      demoUrl: 'demo_url',
      repositoryUrl: 'repository_url',
      categoryId: 'category_id',
      markdownContent: 'markdown_content',
    }
    const nextForm = {}
    for (const key of Object.keys(templates[activeTab])) {
      const value = item[key] ?? item[fieldMap[key]] ?? templates[activeTab][key]
      nextForm[key] = (key === 'start_date' || key === 'end_date') && value
        ? String(value).slice(0, 10)
        : value
    }
    if (activeTab === 'projects' || activeTab === 'articles') {
      nextForm.categoryId = item.category_id ? String(item.category_id) : ''
      nextForm.tagIds = (item.tags || []).map((tag) => Number(tag.id))
    }
    setForm(nextForm)
    setEditingId(item.id)
    setShowForm(true)
    setToast(null)
  }

  function updateField(event) {
    const { name, value, type, checked, selectedOptions } = event.target
    const nextValue = type === 'checkbox'
      ? checked
      : type === 'select-multiple'
        ? Array.from(selectedOptions, (option) => Number(option.value))
        : value
    setForm((current) => ({ ...current, [name]: nextValue }))
  }

  async function handleImageUpload(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      notify('A imagem não pode ultrapassar 5 MB.', 'error')
      return
    }

    setUploadingImage(true)
    setToast(null)
    try {
      const upload = new FormData()
      upload.append('image', file)
      const response = await fetch(`${API_URL}/admin/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: upload,
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        if (response.status === 401) logout()
        throw new Error(body.error || `Falha ao enviar imagem (${response.status}).`)
      }

      setForm((current) => ({
        ...current,
        coverImage: /^https?:\/\//i.test(body.path) ? body.path : `${API_URL}${body.path}`,
      }))
      notify('Imagem enviada. Guarda o registo para aplicar.')
    } catch (error) {
      notify(error.message || 'Não foi possível enviar a imagem.', 'error')
    } finally {
      setUploadingImage(false)
    }
  }

  async function refreshItems() {
    const result = await adminRequest(token, `/admin/${activeTab}?limit=100`)
    setItems(result.data || [])
    setCounts((current) => ({
      ...current,
      [activeTab]: result.pagination?.total ?? result.data?.length ?? 0,
    }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (uploadingImage) return
    setToast(null)
    try {
      const payload = { ...form }
      if (activeTab === 'projects' || activeTab === 'articles') {
        payload.categoryId = payload.categoryId ? Number(payload.categoryId) : null
        payload.tagIds = (payload.tagIds || []).map(Number)
      }
      if (activeTab === 'experiences') {
        payload.start_date = payload.start_date || null
        payload.end_date = payload.end_date || null
      }
      for (const field of fields[activeTab]) {
        if (field.type === 'number') payload[field.name] = Number(payload[field.name] || 0)
      }

      const method = editingId ? 'PUT' : 'POST'
      const path = `/admin/${activeTab}${editingId ? `/${editingId}` : ''}`
      await adminRequest(token, path, { method, body: JSON.stringify(payload) })
      setShowForm(false)
      setEditingId(null)
      notify(editingId ? 'Alterações guardadas.' : 'Registo criado.')
      await refreshItems()
    } catch (error) {
      if (error.status === 401) logout()
      notify(error.message || 'Não foi possível guardar o registo.', 'error')
    }
  }

  async function deleteItem(item) {
    const itemName = item.title || item.name || item.company || item.role || 'este registo'
    if (!window.confirm(`Eliminar "${itemName}"? Esta ação não pode ser desfeita.`)) return
    try {
      await adminRequest(token, `/admin/${activeTab}/${item.id}`, { method: 'DELETE' })
      notify(
        `“${itemName}” não aparece mais em ${labels[activeTab].toLowerCase()}.`,
        'delete',
      )
      await refreshItems()
    } catch (error) {
      if (error.status === 401) logout()
      notify(error.message || 'Não foi possível eliminar o registo.', 'error')
    }
  }

  async function handlePasswordChange(event) {
    event.preventDefault()
    setToast(null)
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notify('A confirmação não corresponde à nova senha.', 'error')
      return
    }
    try {
      const result = await adminRequest(token, '/auth/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      notify(result.message || 'Senha alterada com sucesso.')
    } catch (error) {
      if (error.status === 401 && error.message.includes('Token')) logout()
      notify(error.message || 'Não foi possível alterar a senha.', 'error')
    }
  }

  function renderField(field) {
    const value = form[field.name] ?? ''
    if (field.type === 'checkbox') {
      return (
        <label className="cms-check-field" key={field.name}>
          <input type="checkbox" name={field.name} checked={Boolean(value)} onChange={updateField} />
          <span>{field.label}</span>
        </label>
      )
    }

    let input
    if (field.type === 'image') {
      input = (
        <div className="cms-image-field">
          <input
            name={field.name}
            type="url"
            value={value}
            onChange={updateField}
            placeholder="https://... ou envia uma imagem"
          />
          <div className="cms-image-upload-control">
            <Upload size={15} />
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingImage}
              aria-label="Selecionar uma imagem do computador"
            />
          </div>
          <small>JPG, PNG, GIF ou WebP. Máximo 5 MB.</small>
          {uploadingImage && <span className="cms-image-upload-status">A enviar imagem…</span>}
          {value && <img className="cms-image-preview" src={value} alt="Pré-visualização da imagem de capa" />}
        </div>
      )
    } else if (field.type === 'textarea') {
      input = <textarea name={field.name} rows={field.rows || 4} value={value} onChange={updateField} required={field.required} />
    } else if (field.type === 'status') {
      input = (
        <select name={field.name} value={value} onChange={updateField}>
          <option value="draft">Rascunho</option>
          <option value="published">Publicado</option>
          <option value="archived">Arquivado</option>
        </select>
      )
    } else if (field.type === 'category') {
      input = (
        <select name={field.name} value={value} onChange={updateField}>
          <option value="">Sem categoria</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      )
    } else if (field.type === 'tags') {
      input = (
        <select name={field.name} multiple size={Math.min(Math.max(tags.length, 2), 5)} value={value} onChange={updateField}>
          {tags.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
        </select>
      )
    } else {
      input = (
        <input
          name={field.name}
          type={field.type || 'text'}
          value={value}
          onChange={updateField}
          required={field.required}
          min={field.min}
          max={field.max}
          placeholder={field.placeholder}
        />
      )
    }

    return (
      <label className="cms-field" key={field.name}>
        <span>{field.label}{field.required && <em> *</em>}</span>
        {input}
        {field.hint && <small>{field.hint}</small>}
        {field.type === 'tags' && <small>Use Ctrl/Cmd para selecionar várias tags.</small>}
      </label>
    )
  }

  function renderTableValue(item) {
    const title = item.title || item.name || item.company || item.role || `Registo #${item.id}`
    const description = item.summary || item.excerpt || item.role || item.category || item.slug || ''
    return (
      <div className="cms-table-title">
        <span className="cms-row-avatar">{title.slice(0, 1).toUpperCase()}</span>
        <div>
          <strong>{title}</strong>
          <small>{description}</small>
        </div>
      </div>
    )
  }

  if (!token) {
    return (
      <div className="cms-page cms-login-page">
        <span className="cms-login-orb cms-login-orb-1" aria-hidden="true" />
        <span className="cms-login-orb cms-login-orb-2" aria-hidden="true" />
        <span className="cms-login-grid" aria-hidden="true" />
        <header className="cms-public-header">
          <a className="cms-brand" href="/" onClick={(event) => { event.preventDefault(); onBack() }}>
            <span className="cms-brand-mark">{adminBrandName.slice(0, 1)}.</span>
            <span>{adminBrandName}<span>.</span></span>
          </a>
          <button type="button" className="cms-back-link" onClick={onBack}><ArrowLeft size={16} /> Voltar ao portfólio</button>
        </header>
        <main className="cms-login-layout">
          <section className="cms-login-intro">
            <span className="cms-kicker"><LockKeyhole size={15} /> ÁREA RESTRITA</span>
            <h1>O teu conteúdo,<br /><span>sob o teu controlo.</span></h1>
            <p>Entra no painel para gerir projetos, artigos, competências e a tua experiência profissional.</p>
            <div className="cms-login-points">
              <span><Check size={16} /> Publica sem alterar código</span>
              <span><Check size={16} /> Guarda rascunhos com segurança</span>
              <span><Check size={16} /> Conteúdo sincronizado com o portfólio</span>
            </div>
          </section>
          <form className="cms-login-card" onSubmit={handleLogin}>
            <div className="cms-login-icon"><ShieldCheck size={22} /></div>
            <p className="cms-eyebrow">PAINEL ADMINISTRATIVO</p>
            <h2>Bem-vindo de volta</h2>
            <p className="cms-muted">Usa as credenciais de administrador para continuar.</p>
            <label className="cms-field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="username"
                value={login.email}
                onChange={(event) => setLogin({ ...login, email: event.target.value })}
                placeholder="admin@exemplo.com"
                required
              />
            </label>
            <div className="cms-field">
              <span>Senha</span>
              <div className="cms-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={login.password}
                  onChange={(event) => setLogin({ ...login, password: event.target.value })}
                  placeholder="A tua senha"
                  required
                />
                <button
                  type="button"
                  className="cms-password-toggle"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {loginError && <p className="cms-alert cms-alert-error" role="alert">{loginError}</p>}
            <button type="submit" className="cms-primary-button cms-login-submit">Entrar no painel <ChevronRight size={17} /></button>
            <p className="cms-secure-note"><LockKeyhole size={13} /> Ligação protegida por autenticação</p>
          </form>
        </main>
        <footer className="cms-login-footer">© {new Date().getFullYear()} Artur Macumba Paulo · CMS</footer>
      </div>
    )
  }

  const currentCollection = collections.find(({ id }) => id === activeTab)
  const pageTitle = activeTab === 'overview' ? 'Visão geral'
    : activeTab === 'account' ? 'A minha conta'
      : activeTab === 'settings' ? 'Informações do site'
        : currentCollection?.label || 'Painel administrativo'

  return (
    <div className="cms-page">
      <aside className="cms-sidebar">
        <a className="cms-brand" href="/" onClick={(event) => { event.preventDefault(); onBack() }}>
          <span className="cms-brand-mark">{adminBrandName.slice(0, 1)}.</span>
          <span>{adminBrandName}<span>.</span></span>
        </a>
        <div className="cms-sidebar-caption">ESPAÇO DE TRABALHO</div>
        <nav className="cms-navigation" aria-label="Navegação do painel">
          <button type="button" className={activeTab === 'overview' ? 'is-active' : ''} onClick={() => chooseTab('overview')}>
            <LayoutDashboard size={17} /> Visão geral
          </button>
          <div className="cms-nav-caption">CONTEÚDO</div>
          {collections.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={activeTab === id ? 'is-active' : ''} onClick={() => chooseTab(id)}>
              <Icon size={17} /> {label}
              {counts[id] > 0 && <span className="cms-nav-count">{counts[id]}</span>}
            </button>
          ))}
          <div className="cms-nav-caption">SITE</div>
          <button type="button" className={activeTab === 'settings' ? 'is-active' : ''} onClick={() => chooseTab('settings')}>
            <Globe size={17} /> Informações do site
          </button>
        </nav>
        <div className="cms-sidebar-bottom">
          <button type="button" className={activeTab === 'account' ? 'is-active' : ''} onClick={() => chooseTab('account')}>
            <Settings size={17} /> Alterar senha
          </button>
          <button type="button" onClick={onBack}><ArrowLeft size={17} /> Ver portfólio</button>
          <button type="button" className="cms-logout" onClick={logout}><LogOut size={17} /> Terminar sessão</button>
          <div className="cms-user-card">
            <span className="cms-user-avatar"><CircleUserRound size={20} /></span>
            <span><strong>Administrador</strong><small>Conteúdo e perfil</small></span>
          </div>
        </div>
      </aside>

      <main className="cms-main">
        <header className="cms-topbar">
          <div>
            <span className="cms-breadcrumb">Painel <ChevronRight size={13} /> {pageTitle}</span>
            <h1>{pageTitle}</h1>
          </div>
          <div className="cms-topbar-actions">
            <span className="cms-status-dot">Sistema online</span>
            <button type="button" className="cms-icon-button" aria-label="Recarregar dados" onClick={() => setReloadKey((current) => current + 1)}>
              <RefreshCw size={17} />
            </button>
            {activeTab !== 'overview' && activeTab !== 'account' && activeTab !== 'settings' && (
              <button type="button" className="cms-primary-button cms-create-button" onClick={startCreate}>
                <Plus size={17} /> Novo {activeTab === 'projects' ? 'projeto' : activeTab === 'articles' ? 'artigo' : 'registo'}
              </button>
            )}
          </div>
        </header>

        <div className="cms-mobile-nav">
          <label className="sr-only" htmlFor="cms-mobile-select">Área do painel</label>
          <select
            id="cms-mobile-select"
            value={activeTab}
            onChange={(event) => chooseTab(event.target.value)}
          >
            {mobileNavOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </div>

        <div className="cms-content" key={activeTab}>
          {activeTab === 'overview' ? (
            <section className="cms-overview">
              <div className="cms-welcome-card">
                <div>
                  <p className="cms-eyebrow">BEM-VINDO AO TEU CMS</p>
                  <h2>Olá, {publicSettings.profile.fullName.split(' ')[0] || 'Artur'} <span>👋</span></h2>
                  <p>Gere o teu conteúdo num só lugar. As alterações publicadas aparecem no portfólio.</p>
                  <div className="cms-welcome-actions">
                    <button type="button" className="cms-primary-button" onClick={() => chooseTab('settings')}>
                      <Globe size={15} /> Editar informações do site
                    </button>
                    <button type="button" className="cms-secondary-button" onClick={onBack}>
                      <ArrowLeft size={15} /> Ver portfólio
                    </button>
                  </div>
                </div>
                <div className="cms-welcome-art"><LayoutDashboard size={58} strokeWidth={1.2} /></div>
              </div>
              <div className="cms-stat-grid">
                {collections.map(({ id, label, icon: Icon }) => (
                  <button type="button" className="cms-stat-card" key={id} onClick={() => chooseTab(id)}>
                    <span className="cms-stat-icon"><Icon size={19} /></span>
                    <span className="cms-stat-label">{label}</span>
                    <strong>{counts[id] ?? '-'}</strong>
                    <span className="cms-stat-link">Gerir <ChevronRight size={14} /></span>
                  </button>
                ))}
              </div>
              <div className="cms-quick-card">
                <div>
                  <span className="cms-quick-icon"><FileText size={18} /></span>
                  <div><strong>Pronto para publicar algo novo?</strong><small>Adiciona um projeto ou partilha um artigo técnico.</small></div>
                </div>
                <button type="button" className="cms-secondary-button" onClick={() => chooseTab('projects')}>Gerir projetos <ChevronRight size={15} /></button>
              </div>
            </section>
          ) : activeTab === 'settings' ? (
            <SiteSettingsPanel
              token={token}
              notify={notify}
              onSaved={refreshPublicSettings}
              onUnauthorized={logout}
            />
          ) : activeTab === 'account' ? (
            <section className="cms-account-section">
              <div className="cms-section-intro">
                <span className="cms-section-icon"><LockKeyhole size={20} /></span>
                <div><h2>Segurança da conta</h2><p>Confirma a senha atual para definir uma nova senha.</p></div>
              </div>
              <form className="cms-card cms-account-form" onSubmit={handlePasswordChange}>
                <label className="cms-field">
                  <span>Senha atual</span>
                  <input type="password" autoComplete="current-password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} required />
                </label>
                <label className="cms-field">
                  <span>Nova senha <small>(mínimo 16 caracteres)</small></span>
                  <input type="password" autoComplete="new-password" minLength={16} value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} required />
                </label>
                <label className="cms-field">
                  <span>Confirmar nova senha</span>
                  <input type="password" autoComplete="new-password" minLength={16} value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} required />
                </label>
                <div className="cms-form-actions"><button type="submit" className="cms-primary-button"><Check size={16} /> Atualizar senha</button></div>
              </form>
            </section>
          ) : (
            <section className="cms-collection">
              <div className="cms-collection-heading">
                <div><h2>{labels[activeTab]}</h2><p>Cria, atualiza e organiza os registos do teu portfólio.</p></div>
                <span className="cms-record-count">{loading ? 'A carregar…' : `${items.length} registos`}</span>
              </div>

              {showForm && (
                <form className="cms-card cms-editor" onSubmit={handleSave}>
                  <div className="cms-card-heading">
                    <div><span className="cms-section-icon"><Plus size={19} /></span><div><h3>{editingId ? 'Editar registo' : 'Novo registo'}</h3><p>Preenche os campos e guarda as alterações.</p></div></div>
                    <button type="button" className="cms-icon-button" aria-label="Fechar formulário" onClick={() => setShowForm(false)} disabled={uploadingImage}><X size={17} /></button>
                  </div>
                  <div className="cms-field-grid">{fields[activeTab].map(renderField)}</div>
                  <div className="cms-form-actions">
                    <button type="button" className="cms-secondary-button" onClick={() => setShowForm(false)} disabled={uploadingImage}>Cancelar</button>
                    <button type="submit" className="cms-primary-button" disabled={uploadingImage}><Check size={16} /> {uploadingImage ? 'A enviar imagem…' : editingId ? 'Guardar alterações' : 'Criar registo'}</button>
                  </div>
                </form>
              )}

              <div className="cms-card cms-records-card">
                <div className="cms-records-toolbar">
                  <div><h3>Todos os registos</h3><p>Seleciona uma linha para editar ou eliminar.</p></div>
                  <label className="cms-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar..." /></label>
                </div>
                <div className="cms-table-wrap">
                  <table className="cms-table">
                    <thead><tr><th>Nome</th><th>Estado / categoria</th><th>Atualizado</th><th><span className="sr-only">Ações</span></th></tr></thead>
                    <tbody>
                      {loading && <AdminTableSkeletonRows rows={6} />}
                      {!loading && filteredItems.map((item) => (
                        <tr key={item.id}>
                          <td>{renderTableValue(item)}</td>
                          <td>
                            {item.status
                              ? <span className={`cms-badge cms-badge-${item.status}`}>{statusLabels[item.status] || item.status}</span>
                              : <span className="cms-table-secondary">{item.category_name || item.category || item.location || item.slug || '-'}</span>}
                          </td>
                          <td className="cms-table-date">{item.updated_at ? new Date(item.updated_at).toLocaleDateString('pt-PT') : '-'}</td>
                          <td><div className="cms-row-actions">
                            <button type="button" className="cms-row-edit" onClick={() => editItem(item)}>Editar</button>
                            <button type="button" className="cms-row-delete" aria-label={`Eliminar ${item.title || item.name || item.company || 'registo'}`} onClick={() => deleteItem(item)}><Trash2 size={16} /></button>
                          </div></td>
                        </tr>
                      ))}
                      {!loading && filteredItems.length === 0 && (
                        <tr><td colSpan="4"><div className="cms-empty-state"><span><FileText size={22} /></span><strong>{query ? 'Nenhum resultado encontrado' : 'Ainda não há registos'}</strong><p>{query ? 'Experimenta outra pesquisa.' : `Cria o primeiro registo em ${labels[activeTab].toLowerCase()}.`}</p>{!query && <button type="button" className="cms-secondary-button" onClick={startCreate}><Plus size={15} /> Criar registo</button>}</div></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {filteredItems.length > 0 && <div className="cms-table-footer">A mostrar {filteredItems.length} de {items.length} registos <span>Os dados são guardados no servidor.</span></div>}
              </div>
            </section>
          )}
        </div>
      </main>
      {toast && (
        <div className="toast-host">
          <Toast type={toast.type} message={toast.message} onDismiss={dismissToast} />
        </div>
      )}
    </div>
  )
}

export default AdminPanel
