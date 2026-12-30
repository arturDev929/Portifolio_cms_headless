import { ArrowRight, BriefcaseBusiness, Camera, CodeXml, GraduationCap, Mail, MapPin } from 'lucide-react'
import { socialLinks as profiles } from '../socialLinks.js'

const socialLinks = [
  { href: profiles.github, label: 'GitHub', icon: CodeXml },
  { href: profiles.instagram, label: 'Instagram', icon: Camera },
  { href: profiles.linkedin, label: 'LinkedIn', icon: BriefcaseBusiness },
  { href: 'mailto:arturpaulo929@gmail.com', label: 'Email', icon: Mail },
]

function Hero({ t, experience, experiencePeriod, experienceLoading, experienceError }) {
  return (
    <section className="hero-section container" id="inicio">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-dot" /> {t.available}</p>
        <h1 className="hero-title">
          <span className="hero-greeting">{t.heroGreeting}</span>
          <span className="hero-name">Artur Macumba<br />Paulo<span className="text-accent">.</span></span>
        </h1>
        <p className="hero-role">{t.role} <span>·</span> {t.field}</p>
        <p className="hero-description">
          {t.description}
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
        <div className="profile-sheet">
          <div className="profile-window-bar" aria-hidden="true">
            <span className="profile-window-dots"><i /><i /><i /></span>
            <span className="profile-window-file">profile.ts</span>
            <span className="profile-window-language">TS</span>
          </div>
          <div className="profile-sheet-heading">
            <span className="profile-monogram" aria-hidden="true">AP</span>
            <div>
              <h2 id="profile-card-title">Artur Macumba Paulo</h2>
              <p>{t.role}</p>
            </div>
          </div>
          <dl className="profile-details">
            <div>
              <dt><GraduationCap size={15} /> {t.profileEducation}</dt>
              <dd>{t.field}</dd>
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
              <dd>Node.js · Express · MySQL</dd>
            </div>
          </dl>
          <p className="profile-location"><MapPin size={15} /> {t.profileLocation}</p>
        </div>
      </aside>
    </section>
  )
}

export default Hero
