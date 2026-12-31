import { ArrowUpRight } from 'lucide-react'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import { localized } from '../settings/settingsUtils.js'

function Footer({ t, language }) {
  const { settings } = useSiteSettings()
  const brandName = localized(settings.profile.brandName, language) || 'artur'
  const footerText = localized(settings.footer.text, language) || t.footer
  const fullName = settings.profile.fullName

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a className="brand footer-brand" href="#inicio">
          <span className="brand-mark" aria-hidden="true">{brandName.slice(0, 1).toLowerCase()}.</span>
          <span>{brandName.toLowerCase()}<span className="brand-period">.</span></span>
        </a>
        <p>© {new Date().getFullYear()} {fullName}. {footerText}</p>
        <div className="footer-actions">
          <a className="back-to-top" href="#inicio">{t.backTop} <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
