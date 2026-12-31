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
import { ScrollProgress, BackToTop } from './components/ScrollWidgets.jsx'
import { ExperienceSkeleton } from './components/Skeletons.jsx'
import { apiGet, API_URL } from './services/api.js'
import { useSiteSettings } from './settings/useSiteSettings.js'
import { localized } from './settings/settingsUtils.js'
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
  const { settings } = useSiteSettings()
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
  const ownerName = settings.profile.fullName || 'Artur Macumba Paulo'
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
    if (pathname !== '/') return undefined

    const sections = Array.from(document.querySelectorAll('.portfolio-shell main > section'))
    const revealAll = () => sections.forEach((section) => section.classList.add('is-revealed'))

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || !('IntersectionObserver' in window)
    ) {
      revealAll()
      return undefined
    }

    function revealInView() {
      const viewportHeight = window.innerHeight
      sections.forEach((section) => {
        if (section.classList.contains('is-revealed')) return
        const rect = section.getBoundingClientRect()
        if (rect.top < viewportHeight * 0.92 && rect.bottom > 0) {
          section.classList.add('is-revealed')
        }
      })
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        currentObserver.unobserve(entry.target)
      })
    }, { threshold: 0.06, rootMargin: '0px 0px -3% 0px' })

    sections.forEach((section) => observer.observe(section))

    // Scroll fallback for environments where observer callbacks are delayed.
    let scrollFrame = 0
    function handleScroll() {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        revealInView()
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    // Restoring from the back/forward cache can skip initial observer
    // callbacks; make sure nothing stays invisible.
    function handlePageShow(event) {
      if (event.persisted) revealAll()
      else revealInView()
    }
    window.addEventListener('pageshow', handlePageShow)

    // Safety net for environments that throttle observers in background tabs.
    const safetyTimer = window.setTimeout(revealInView, 900)
    const safetyTimerLong = window.setTimeout(revealAll, 4000)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('pageshow', handlePageShow)
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
      window.clearTimeout(safetyTimer)
      window.clearTimeout(safetyTimerLong)
    }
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
    const homeTitle = localized(settings.seo.title, language)
    document.title = pathname === '/admin'
      ? `Painel administrativo - ${ownerName}`
      : pathname !== '/'
        ? language === 'pt'
          ? `Página não encontrada - ${ownerName}`
          : `Page not found - ${ownerName}`
        : homeTitle
    const description = pathname === '/'
      ? localized(settings.seo.description, language)
      : ''
    let metaDescription = document.querySelector('meta[name="description"]')
    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.name = 'description'
      document.head.appendChild(metaDescription)
    }
    if (description) metaDescription.setAttribute('content', description)
    try {
      localStorage.setItem('portfolio-language', language)
    } catch {
      // The selected language still works when storage is unavailable.
    }
  }, [language, pathname, settings, ownerName])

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
    return <ErrorPage t={t} language={language} onHome={() => navigate('/')} />
  }

  const aboutTitle = localized(settings.about.title, language) || t.aboutTitle
  const aboutAccent = localized(settings.about.accent, language) || t.aboutAccent
  const aboutParagraph1 = localized(settings.about.paragraph1, language) || t.about1
  const aboutParagraph2 = localized(settings.about.paragraph2, language) || t.about2

  return (
    <div className="portfolio-shell has-scroll-reveal">
      <ScrollProgress />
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
          language={language}
          experience={featuredExperience}
          experiencePeriod={featuredExperiencePeriod}
          experienceLoading={experiencesLoading}
          experienceError={experiencesError}
        />

        <section className="section about-section" id="sobre">
          <div className="section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t.aboutEyebrow}</p>
            <h2>{aboutTitle} <span className="text-accent">{aboutAccent}</span></h2>
          </div>
          <div className="about-copy">
            <p>
              {aboutParagraph1}
            </p>
            <p>
              {aboutParagraph2}
            </p>
            <div className="experience-history" aria-busy={experiencesLoading}>
              {experiencesLoading && (
                <>
                  <ExperienceSkeleton />
                  <ExperienceSkeleton />
                </>
              )}
              {experiencesError && <p className="experience-feedback" role="status">{t.experiencesLoadError}</p>}
              {!experiencesLoading && !experiencesError && experiences.length === 0 && (
                <p className="experience-feedback">{t.experiencesEmpty}</p>
              )}
              {!experiencesLoading && experiences.map((experience) => {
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
      <Footer t={t} language={language} />
      <BackToTop label={t.backTop} />
    </div>
  )
}

export default App
