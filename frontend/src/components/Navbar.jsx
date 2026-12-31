import { useEffect, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import { localized } from '../settings/settingsUtils.js'

const navSections = [
  { id: 'sobre', href: '#sobre' },
  { id: 'competencias', href: '#competencias' },
  { id: 'projetos', href: '#projetos' },
  { id: 'artigos', href: '#artigos' },
  { id: 'contacto', href: '#contacto' },
]

function Navbar({ theme, onThemeChange, language, onLanguageChange, t }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeId, setActiveId] = useState('inicio')
  const [scrolled, setScrolled] = useState(false)
  const { settings } = useSiteSettings()
  const brandName = localized(settings.profile.brandName, language) || 'artur'

  function closeMenu() {
    setMenuOpen(false)
  }

  useEffect(() => {
    let frame = 0
    function updateScrolled() {
      frame = 0
      setScrolled(window.scrollY > 12)
      const nearBottom = window.innerHeight + window.scrollY
        >= document.documentElement.scrollHeight - 120
      if (nearBottom) setActiveId('contacto')
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(updateScrolled)
    }
    updateScrolled()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const sections = ['inicio', ...navSections.map((item) => item.id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (!sections.length || !('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]) setActiveId(visible[0].target.id)
    }, {
      rootMargin: '-38% 0px -55% 0px',
      threshold: [0, 0.15, 0.4, 1],
    })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <nav className="navbar container" aria-label={t.navLabel}>
        <a className="brand" href="#inicio" onClick={closeMenu} aria-label={t.homeLabel}>
          <span className="brand-mark" aria-hidden="true">{brandName.slice(0, 1).toLowerCase()}.</span>
          <span>{brandName.toLowerCase()}<span className="brand-period">.</span></span>
        </a>

        <button
          className="icon-button mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div
          className={`nav-content${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          <div className="nav-links">
            {navSections.map((item, index) => (
              <a
                key={item.id}
                href={item.href}
                onClick={closeMenu}
                className={activeId === item.id ? 'is-active' : ''}
                aria-current={activeId === item.id ? 'true' : undefined}
              >
                {t.nav[index]}
              </a>
            ))}
          </div>
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
            onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
          </button>
          <button
            className="language-toggle"
            type="button"
            aria-label={t.language}
            onClick={() => onLanguageChange(language === 'pt' ? 'en' : 'pt')}
          >
            <strong>{language === 'pt' ? 'PT' : 'EN'}</strong>
            <span>{language === 'pt' ? 'English' : 'Português'}</span>
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
