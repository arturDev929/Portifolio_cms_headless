import { useCallback, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Camera, CodeXml, Mail, MapPin, Phone } from 'lucide-react'
import { socialLinks as defaultSocials } from '../socialLinks.js'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import Toast from './Toast.jsx'

function Contact({ language, t }) {
  const [toast, setToast] = useState(null)
  const { settings } = useSiteSettings()
  const dismissToast = useCallback(() => setToast(null), [])

  const emailAddress = settings.contact.email || 'arturpaulo929@gmail.com'
  const phoneHref = settings.contact.phone || ''
  const phoneLabel = settings.contact.phoneDisplay || settings.contact.phone || ''
  const location = settings.contact.location || ''
  const socials = [
    { href: settings.social.github || defaultSocials.github, label: 'GitHub', Icon: CodeXml },
    { href: settings.social.instagram || defaultSocials.instagram, label: 'Instagram', Icon: Camera },
    { href: settings.social.linkedin || defaultSocials.linkedin, label: 'LinkedIn', Icon: BriefcaseBusiness },
  ]

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const message = String(formData.get('message') || '').trim()

    if (!form.checkValidity() || !name || !email || !message) {
      setToast({ type: 'error', message: t.formError })
      return
    }

    const subject = encodeURIComponent(language === 'pt'
      ? `Mensagem de ${name} através do portfólio`
      : `Message from ${name} via portfolio`)
    const body = encodeURIComponent(language === 'pt'
      ? `${message}\n\nEmail para resposta: ${email}`
      : `${message}\n\nReply email: ${email}`)
    setToast({ type: 'success', message: t.formSuccess })
    window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`
    form.reset()
  }

  return (
    <section className="section contact-section" id="contacto">
      <div className="container contact-layout">
        <div className="contact-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> {t.contactEyebrow}</p>
          <h2>{t.contactTitle}<br /><span className="text-accent">{t.contactAccent}</span></h2>
          <p className="contact-intro">
            {t.contactIntro}
          </p>
          <a className="contact-email" href={`mailto:${emailAddress}`}>
            <Mail size={18} /> {emailAddress} <ArrowRight size={16} />
          </a>
          {phoneHref && (
            <a className="contact-detail" href={`tel:${phoneHref.replace(/\s+/g, '')}`}>
              <Phone size={16} /> {phoneLabel}
            </a>
          )}
          {location && (
            <p className="contact-location"><MapPin size={15} /> {location}</p>
          )}
          <div className="contact-socials">
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon size={18} /></a>
            ))}
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="form-heading">
            <span>01 - {t.formTitle}</span>
            <p>{t.formIntro}</p>
          </div>
          <label htmlFor="contact-name">{t.nameLabel}</label>
          <input id="contact-name" name="name" type="text" placeholder={t.namePlaceholder} autoComplete="name" required />
          <label htmlFor="contact-email">{t.emailLabel}</label>
          <input id="contact-email" name="email" type="email" placeholder={t.emailPlaceholder} autoComplete="email" required />
          <label htmlFor="contact-message">{t.messageLabel}</label>
          <textarea id="contact-message" name="message" rows="4" placeholder={t.messagePlaceholder} required />
          <button className="button button-primary form-submit" type="submit">
            {t.submit} <ArrowRight size={17} />
          </button>
          <p className="form-feedback">{t.formDefault}</p>
        </form>
      </div>
      {toast && (
        <div className="toast-host">
          <Toast
            type={toast.type}
            title={toast.type === 'success' ? t.toastSuccessTitle : t.toastErrorTitle}
            message={toast.message}
            closeLabel={t.closeNotification}
            onDismiss={dismissToast}
          />
        </div>
      )}
    </section>
  )
}

export default Contact
