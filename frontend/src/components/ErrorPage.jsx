import { ArrowLeft, FolderKanban, Home, Mail, UserRound } from 'lucide-react'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import { localized } from '../settings/settingsUtils.js'

function ErrorPage({ t, language = 'pt', onHome }) {
  const { settings } = useSiteSettings()
  const brandName = localized(settings.profile.brandName, language) || 'artur'
  const email = settings.contact.email

  function handleHome(event) {
    event.preventDefault()
    onHome()
  }

  const quickLinks = [
    { hash: '#sobre', label: t.nav[0], icon: UserRound },
    { hash: '#projetos', label: t.nav[2], icon: FolderKanban },
    { href: `mailto:${email}`, label: language === 'pt' ? 'Contacto' : 'Contact', icon: Mail },
  ]

  function handleSectionClick(event, hash) {
    event.preventDefault()
    onHome()
    window.setTimeout(() => {
      const target = document.querySelector(hash)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      window.history.replaceState(null, '', `/${hash}`)
    }, 140)
  }

  return (
    <main className="error-page">
      <div className="error-page-inner">
        <a className="brand error-brand error-enter error-enter-1" href="/" onClick={handleHome} aria-label={t.homeLabel}>
          <span className="brand-mark" aria-hidden="true">{brandName.slice(0, 1).toLowerCase()}.</span>
          <span>{brandName.toLowerCase()}<span className="brand-period">.</span></span>
        </a>

        <section className="error-layout" aria-labelledby="error-title">
          <div className="error-art error-enter error-enter-2" aria-hidden="true">
            <span className="error-orbit error-orbit-1" />
            <span className="error-orbit error-orbit-2" />
            <span className="error-art-code" data-text="404">404</span>
            <span className="error-art-label">PAGE NOT FOUND</span>
            <span className="error-float-card error-float-card-1"><Home size={16} /></span>
            <span className="error-float-card error-float-card-2"><FolderKanban size={16} /></span>
            <span className="error-float-dot error-float-dot-1" />
            <span className="error-float-dot error-float-dot-2" />
          </div>

          <div className="error-copy error-enter error-enter-3">
            <p className="eyebrow"><span className="eyebrow-dot" />{t.notFoundEyebrow}</p>
            <h1 id="error-title">{t.notFoundTitle}</h1>
            <p className="error-description">{t.notFoundDescription}</p>
            <div className="error-actions">
              <a className="button button-primary" href="/" onClick={handleHome}>
                <ArrowLeft size={16} aria-hidden="true" />
                {t.notFoundHome}
              </a>
              <div className="error-quick-links">
                {quickLinks.map(({ hash, href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href || `/${hash}`}
                    className="error-quick-link"
                    onClick={hash ? (event) => handleSectionClick(event, hash) : undefined}
                  >
                    <Icon size={14} /> {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="error-footer error-enter error-enter-4">
          <span>© {new Date().getFullYear()} {settings.profile.fullName}.</span>
          <span>{t.footer}</span>
        </footer>
      </div>
    </main>
  )
}

export default ErrorPage
