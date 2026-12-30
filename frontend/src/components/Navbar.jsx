import { useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'

const hrefs = ['#sobre', '#competencias', '#projetos', '#artigos', '#contacto']

function Navbar({ theme, onThemeChange, language, onLanguageChange, t }) {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label={t.navLabel}>
        <a className="brand" href="#inicio" onClick={closeMenu} aria-label={t.homeLabel}>
          <span className="brand-mark">a.</span>
          <span>artur<span className="brand-period">.</span></span>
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
            {hrefs.map((href, index) => (
              <a key={href} href={href} onClick={closeMenu}>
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
