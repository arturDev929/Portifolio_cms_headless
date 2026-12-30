import { ArrowUpRight } from 'lucide-react'

function Footer({ t }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a className="brand footer-brand" href="#inicio"><span className="brand-mark">a.</span><span>artur<span className="brand-period">.</span></span></a>
        <p>© {new Date().getFullYear()} Artur Macumba Paulo. {t.footer}</p>
        <div className="footer-actions">
          <a className="back-to-top" href="#inicio">{t.backTop} <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
