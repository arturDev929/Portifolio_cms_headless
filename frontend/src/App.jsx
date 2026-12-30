import { useEffect, useState } from 'react'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import Projects from './components/Projects.jsx'
import Articles from './components/Articles.jsx'
import Skills from './components/Skills.jsx'
import { translations } from './translations.js'
import AdminPanel from './components/AdminPanel.jsx'
import ErrorPage from './components/ErrorPage.jsx'
import { apiGet, API_URL } from './services/api.js'
import './App.css'

function formatExperienceDate(value, language) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})/)
  if (!match) return ''

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
  return new Intl.DateTimeFormat(language === 'pt' ? 'pt-PT' : 'en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function formatExperiencePeriod(experience, language, t) {
  const start = formatExperienceDate(experience.start_date, language)
  const end = experience.is_current
    ? t.experiencePresent
    : formatExperienceDate(experience.end_date, language)

  return [start, end].filter(Boolean).join(' — ')
}

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('portfolio-theme') || 'dark'
    } catch {
      return 'dark'
    }
  })
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('portfolio-language') || 'pt'
    } catch {
      return 'pt'
    }
  })
  const [pathname, setPathname] = useState(() => window.location.pathname.replace(/\/+$/, '') || '/')
  const [experiences, setExperiences] = useState([])
  const [experiencesLoading, setExperiencesLoading] = useState(true)
  const [experiencesError, setExperiencesError] = useState(false)
  const t = translations[language]
  const featuredExperience = experiences.find((experience) => experience.is_current) || experiences[0]
  const featuredExperiencePeriod = featuredExperience
    ? formatExperiencePeriod(featuredExperience, language, t)
    : ''

  function navigate(path) {
    window.history.pushState({}, '', path)
    setPathname(path)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    function syncPathname() {
      setPathname(window.location.pathname.replace(/\/+$/, '') || '/')
    }
    window.addEventListener('popstate', syncPathname)
    return () => window.removeEventListener('popstate', syncPathname)
  }, [])

  useEffect(() => {
    let cancelled = false

    apiGet('/experiences')
      .then((result) => {
        if (!Array.isArray(result)) throw new TypeError('Invalid experiences response')
        if (!cancelled) {
          setExperiences(result)
          setExperiencesError(false)
        }
      })
      .catch(() => {
        if (!cancelled) setExperiencesError(true)
      })
      .finally(() => {
        if (!cancelled) setExperiencesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (pathname !== '/') return

    const sections = document.querySelectorAll('.portfolio-shell main > section')
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || !('IntersectionObserver' in window)
    ) {
      sections.forEach((section) => section.classList.add('is-revealed'))
      return
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        currentObserver.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0b1220' : '#f4f7fb',
    )
    try {
      localStorage.setItem('portfolio-theme', theme)
    } catch {
      // The selected theme still works when storage is unavailable.
    }
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-PT' : 'en'
    document.title = pathname === '/admin'
      ? 'Painel administrativo - Artur Macumba Paulo'
      : pathname !== '/'
        ? language === 'pt'
          ? 'Página não encontrada - Artur Macumba Paulo'
          : 'Page not found - Artur Macumba Paulo'
        : language === 'pt'
          ? 'Artur Macumba Paulo - Desenvolvedor Back-end'
          : 'Artur Macumba Paulo - Back-end Developer'
    try {
      localStorage.setItem('portfolio-language', language)
    } catch {
      // The selected language still works when storage is unavailable.
    }
  }, [language, pathname])
  useEffect(() => {
    if (pathname !== '/') return
    fetch(`${API_URL}/pages/home/views`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageType: 'page' }),
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  if (pathname === '/admin') {
    return <AdminPanel onBack={() => navigate('/')} />
  }

  if (pathname !== '/') {
    return <ErrorPage t={t} onHome={() => navigate('/')} />
  }

  return (
    <div className="portfolio-shell has-scroll-reveal">
      <Navbar
        theme={theme}
        onThemeChange={setTheme}
        language={language}
        onLanguageChange={setLanguage}
        t={t}
      />
      <main>
        <Hero
          t={t}
          experience={featuredExperience}
          experiencePeriod={featuredExperiencePeriod}
          experienceLoading={experiencesLoading}
          experienceError={experiencesError}
        />

        <section className="section about-section" id="sobre">
          <div className="section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t.aboutEyebrow}</p>
            <h2>{t.aboutTitle} <span className="text-accent">{t.aboutAccent}</span></h2>
          </div>
          <div className="about-copy">
            <p>
              {t.about1}
            </p>
            <p>
              {t.about2}
            </p>
            <div className="experience-history" aria-busy={experiencesLoading}>
              {experiencesLoading && <p className="experience-feedback">{t.experiencesLoading}</p>}
              {experiencesError && <p className="experience-feedback" role="status">{t.experiencesLoadError}</p>}
              {!experiencesLoading && !experiencesError && experiences.length === 0 && (
                <p className="experience-feedback">{t.experiencesEmpty}</p>
              )}
              {experiences.map((experience) => {
                const period = formatExperiencePeriod(experience, language, t)
                return (
                  <article className="experience-note" key={experience.id}>
                    <span className="experience-label">{period || t.experience}</span>
                    <strong>{experience.role} · {experience.company}</strong>
                    {experience.location && <span className="experience-location">{experience.location}</span>}
                    {experience.description && <p className="experience-description">{experience.description}</p>}
                  </article>
                )
              })}
            </div>
            <a className="text-link" href="#contacto">
              {t.letsTalk} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <Skills t={t} />
        <Projects language={language} t={t} />
        <Articles language={language} t={t} />
        <Contact language={language} t={t} />
      </main>
      <Footer t={t} />
    </div>
  )
}

export default App
