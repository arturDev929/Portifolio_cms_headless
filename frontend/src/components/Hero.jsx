import { ArrowRight, BriefcaseBusiness, Camera, CodeXml, GraduationCap, Mail, MapPin } from 'lucide-react'
import { socialLinks as defaultSocials } from '../socialLinks.js'
import { useSiteSettings } from '../settings/useSiteSettings.js'
import { localized } from '../settings/settingsUtils.js'

function Hero({ t, experience, experiencePeriod, experienceLoading, experienceError, language }) {
  const { settings } = useSiteSettings()

  const fullName = settings.profile.fullName
  const nameLine1 = settings.hero.nameLine1 || fullName
  const nameLine2 = settings.hero.nameLine2
  const role = localized(settings.profile.role, language) || t.role
  const field = localized(settings.profile.field, language) || t.field
  const availability = localized(settings.profile.availability, language) || t.available
  const description = localized(settings.hero.description, language) || t.description
  const focus = settings.hero.focus || 'Node.js · Express · MySQL'
  const location = settings.profile.location || t.profileLocation
  const email = settings.contact.email || 'arturpaulo929@gmail.com'

  const focusChips = focus
    .split('·')
    .map((chip) => chip.trim())
    .filter(Boolean)
    .slice(0, 4)

  const socialLinks = [
    { href: settings.social.github || defaultSocials.github, label: 'GitHub', icon: CodeXml },
    { href: settings.social.instagram || defaultSocials.instagram, label: 'Instagram', icon: Camera },
    { href: settings.social.linkedin || defaultSocials.linkedin, label: 'LinkedIn', icon: BriefcaseBusiness },
    { href: `mailto:${email}`, label: 'Email', icon: Mail },
  ]

  return (
    <section className="hero-section container" id="inicio">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-dot" /> {availability}</p>
        <h1 className="hero-title">
          <span className="hero-greeting">{localized(settings.hero.greeting, language) || t.heroGreeting}</span>
          <span className="hero-name">
            {nameLine1}
            {nameLine2 && <><br />{nameLine2}</>}
            <span className="text-accent">.</span>
          </span>
        </h1>
        <p className="hero-role">{role} <span>·</span> {field}</p>
        <p className="hero-description">
          {description}
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#projetos">
            {t.projects} <ArrowRight size={17} />
          </a>
          <a className="button button-secondary" href="#contacto">
            {t.contact}
          </a>
        </div>
        <div className="hero-socials" aria-label="Redes sociais">
          {socialLinks.map(({ href, label, icon: Icon }) => (
            <a
              className="social-link"
              href={href}
              key={label}
              aria-label={label}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              <Icon size={18} />
            </a>
          ))}
          <span className="social-caption">{t.findOnline}</span>
        </div>
      </div>

      <aside className="hero-profile" aria-labelledby="profile-card-title">
        <div className="hero-floating" aria-hidden="true">
          {focusChips.map((chip, index) => (
            <span key={chip} className={`hero-chip hero-chip-${index + 1}`}>
              <span className="hero-chip-dot" />
              {chip}
            </span>
          ))}
        </div>
        <div className="profile-sheet">
          <div className="profile-window-bar" aria-hidden="true">
            <span className="profile-window-dots"><i /><i /><i /></span>
            <span className="profile-window-file">profile.ts</span>
            <span className="profile-window-language">TS</span>
          </div>
          <div className="profile-sheet-heading">
            <span className="profile-monogram" aria-hidden="true">{settings.profile.monogram || 'AP'}</span>
            <div>
              <h2 id="profile-card-title">{fullName}</h2>
              <p>{role}</p>
            </div>
          </div>
          <dl className="profile-details">
            <div>
              <dt><GraduationCap size={15} /> {t.profileEducation}</dt>
              <dd>{field}</dd>
            </div>
            <div>
              <dt>{t.profileExperience}</dt>
              <dd>
                {experience
                  ? <>
                    <strong>{experience.role} · {experience.company}</strong>
                    {experiencePeriod && <span>{experiencePeriod}</span>}
                  </>
                  : <span>{experienceLoading
                    ? t.experiencesLoading
                    : experienceError
                      ? t.experiencesUnavailable
                      : t.experiencesEmpty}</span>}
              </dd>
            </div>
            <div>
              <dt>{t.profileFocus}</dt>
              <dd>{focus}</dd>
            </div>
          </dl>
          <p className="profile-location"><MapPin size={15} /> {location}</p>
        </div>
      </aside>
    </section>
  )
}

export default Hero
