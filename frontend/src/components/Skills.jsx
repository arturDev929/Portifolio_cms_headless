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

function Skills({ t }) {
  const [remoteSkills, setRemoteSkills] = useState(null)

  useEffect(() => {
    apiGet('/skills')
      .then((rows) => setRemoteSkills(rows))
      .catch(() => setRemoteSkills(null))
  }, [])

  const displayedGroups = remoteSkills
    ? [...new Set(remoteSkills.map((skill) => skill.category))].map((category, index) => ({
      titleIndex: index,
      titleOverride: category,
      icon: skillGroups[index]?.icon || Blocks,
      skills: [...new Set(remoteSkills
        .filter((skill) => skill.category === category)
        .map((skill) => skill.name))],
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
        <div className="skills-grid">
          {displayedGroups.map(({ titleIndex, titleOverride, icon: Icon, skills }) => (
            <article className="skill-card" key={titleIndex}>
              <div className="skill-card-heading">
                <span className="skill-icon"><Icon size={19} /></span>
                <h3>{titleOverride || t.skillCategories[titleIndex]}</h3>
              </div>
              <ul>
                {skills.map((skill) => (
                  <li key={skill}><span className="skill-check">↗</span>{skill}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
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
