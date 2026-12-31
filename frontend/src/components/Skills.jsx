import {
  Blocks,
  Braces,
  Database,
  GitBranch,
  LayoutTemplate,
  Server,
  Wrench,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiGet } from '../services/api.js'
import { SkillCardSkeleton } from './Skeletons.jsx'

const skillGroups = [
  {
    titleIndex: 0,
    icon: LayoutTemplate,
    skills: ['React.js & Next.js', 'JavaScript', 'HTML5 & CSS3', 'Bootstrap & Tailwind CSS'],
  },
  {
    titleIndex: 1,
    icon: Server,
    skills: ['Node.js & Express.js', 'APIs REST', 'Socket.IO', 'JWT & Nodemailer'],
  },
  {
    titleIndex: 2,
    icon: Database,
    skills: ['MySQL & PostgreSQL', 'Modelação de dados', 'Consultas SQL'],
  },
  {
    titleIndex: 3,
    icon: Wrench,
    skills: ['Git & GitHub', 'Swagger', 'Microsoft Word', 'Microsoft Excel'],
  },
]

const groupIcons = [LayoutTemplate, Server, Database, Wrench, Blocks]

function Skills({ t }) {
  const [remoteSkills, setRemoteSkills] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiGet('/skills')
      .then((rows) => {
        if (!cancelled) setRemoteSkills(Array.isArray(rows) ? rows : [])
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const isLoading = remoteSkills === null && !loadFailed

  // Repeated seeds can leave duplicate rows; collapse equal name/category
  // pairs so the grid and React keys stay unique.
  const dedupedSkills = (() => {
    if (!remoteSkills) return []
    const byKey = new Map()
    for (const skill of remoteSkills) {
      const key = `${skill.category}::${skill.name}`
      const existing = byKey.get(key)
      if (!existing) {
        byKey.set(key, skill)
      } else {
        const currentProficiency = Number(existing.proficiency) || 0
        const nextProficiency = Number(skill.proficiency) || 0
        if (nextProficiency > currentProficiency) byKey.set(key, skill)
      }
    }
    return [...byKey.values()]
  })()

  const displayedGroups = remoteSkills
    ? [...new Set(dedupedSkills.map((skill) => skill.category))].map((category, index) => ({
      titleIndex: index,
      titleOverride: category,
      icon: groupIcons[index % groupIcons.length] || Blocks,
      skills: dedupedSkills
        .filter((skill) => skill.category === category)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((skill) => ({
          name: skill.name,
          proficiency: Number.isFinite(Number(skill.proficiency)) ? Number(skill.proficiency) : null,
        })),
    }))
    : skillGroups

  return (
    <section className="section skills-section" id="competencias">
      <div className="container">
        <div className="section-heading skills-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> {t.skillsEyebrow}</p>
          <h2>{t.skillsTitle}<br /><span className="text-accent">{t.skillsAccent}</span></h2>
          <p className="section-intro">
            {t.skillsIntro}
          </p>
        </div>

        {isLoading ? (
          <div className="skills-grid" aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
              <SkillCardSkeleton key={`skill-skeleton-${index}`} />
            ))}
          </div>
        ) : displayedGroups.length === 0 ? (
          <p className="articles-feedback">{t.skillsIntro}</p>
        ) : (
          <div className="skills-grid">
            {displayedGroups.map(({ titleIndex, titleOverride, icon: Icon, skills }, groupIndex) => (
              <article
                className="skill-card"
                key={titleOverride || titleIndex}
                style={{ animationDelay: `${Math.min(groupIndex, 8) * 80 + 80}ms` }}
              >
                <div className="skill-card-heading">
                  <span className="skill-icon"><Icon size={19} /></span>
                  <h3>{titleOverride || t.skillCategories[titleIndex]}</h3>
                </div>
                <ul>
                  {skills.map((skill) => {
                    const name = typeof skill === 'string' ? skill : skill.name
                    const proficiency = typeof skill === 'object' ? skill.proficiency : null
                    return (
                      <li key={name}>
                        <span className="skill-check">↗</span>
                        <span className="skill-item-body">
                          <span className="skill-item-name">{name}</span>
                          {proficiency !== null && (
                            <span className="skill-meter" aria-hidden="true">
                              <span style={{ '--meter-value': `${proficiency}%` }} />
                            </span>
                          )}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </article>
            ))}
          </div>
        )}
        <div className="stack-note">
          <Blocks size={17} />
          <span>{t.mainStack}</span>
          <i />
          <Braces size={16} />
          <span>React.js</span><i />
          <Server size={16} />
          <span>Node.js</span><i />
          <Database size={16} />
          <span>MySQL</span><i />
          <GitBranch size={16} />
          <span>Git</span>
        </div>
      </div>
    </section>
  )
}

export default Skills
