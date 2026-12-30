import { ArrowLeft } from 'lucide-react'

function ErrorPage({ t, onHome }) {
  function handleHome(event) {
    event.preventDefault()
    onHome()
  }

  return (
    <main className="error-page">
      <div className="error-page-inner">
        <a className="brand error-brand" href="/" onClick={handleHome} aria-label={t.homeLabel}>
          <span className="brand-mark">a.</span>
          <span>artur<span className="brand-period">.</span></span>
        </a>

        <section className="error-layout" aria-labelledby="error-title">
          <div className="error-art" aria-hidden="true">
            <span className="error-art-code">404</span>
            <span className="error-art-label">PAGE NOT FOUND</span>
          </div>

          <div className="error-copy">
            <p className="eyebrow"><span className="eyebrow-dot" />{t.notFoundEyebrow}</p>
            <h1 id="error-title">{t.notFoundTitle}</h1>
            <p className="error-description">{t.notFoundDescription}</p>
            <a className="button button-primary" href="/" onClick={handleHome}>
              <ArrowLeft size={16} aria-hidden="true" />
              {t.notFoundHome}
            </a>
          </div>
        </section>

        <footer className="error-footer">
          <span>© {new Date().getFullYear()} Artur Macumba Paulo.</span>
          <span>{t.footer}</span>
        </footer>
      </div>
    </main>
  )
}

export default ErrorPage
