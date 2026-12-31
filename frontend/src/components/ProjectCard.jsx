import { ArrowUpRight, CodeXml } from 'lucide-react'
import { API_URL } from '../services/api.js'

function ProjectVisual({ type, title, category, coverImage, index }) {
  const initials = title
    .split(/\s+/)
    .filter((word) => !['de', 'da', 'do', 'dos', 'das', 'and', 'the'].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className={`project-visual visual-${type}`}
      aria-hidden="true"
    >
      {coverImage ? (
        <img className="project-cover-image" src={coverImage} alt="" loading="lazy" />
      ) : (
        <>
          <span className="project-visual-mark" aria-hidden="true">{initials}</span>
          <div className="project-visual-meta">
            <span className="project-visual-category">{category}</span>
            <span className="project-visual-index">{String(index + 1).padStart(2, '0')}</span>
          </div>
        </>
      )}
    </div>
  )
}

function ProjectCard({ project, language, t, index, style }) {
  const title = language === 'en' ? (project.titleEn || project.title) : project.title
  const description = language === 'en'
    ? (project.descriptionEn || project.description)
    : (project.description || project.summary || '')
  const status = language === 'en'
    ? (project.statusEn || project.status || 'Published')
    : (project.status === 'published'
      ? 'Publicado'
      : project.status === 'draft'
        ? 'Rascunho'
        : project.status || 'Desenvolvido')
  const category = project.category || project.category_name || 'Full-stack'
  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : Array.isArray(project.tags)
      ? project.tags.map((tag) => tag.name)
      : ['Projeto']
  const demoUrl = project.demoUrl || project.demo_url
  const codeUrl = project.codeUrl || project.repository_url
  const coverImage = project.coverImage || project.cover_image
  const coverImageUrl = coverImage?.startsWith('/uploads/')
    ? `${API_URL}${coverImage}`
    : coverImage
  const visual = project.visual || (
    project.slug?.includes('assiduidade') || project.slug?.includes('attendance') ? 'attendance'
      : project.slug?.includes('bilhete') || project.slug?.includes('tickets') || project.slug?.includes('cinema') ? 'tickets'
        : 'university'
  )
  return (
    <article className="project-card" style={style}>
      <ProjectVisual
        type={visual}
        title={title}
        category={category}
        coverImage={coverImageUrl}
        index={index}
      />
      <div className="project-details">
        <div className="project-meta"><span>{category}</span><span>{status}</span></div>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="project-tags">
          {technologies.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        <div className="project-links">
          {demoUrl ? (
            <a href={demoUrl} target="_blank" rel="noreferrer">
              {t.demoLive} <ArrowUpRight size={15} />
            </a>
          ) : (
            <span className="project-link-unavailable">{t.demoUnavailable}</span>
          )}
          {codeUrl ? (
            <a href={codeUrl} target="_blank" rel="noreferrer">
              <CodeXml size={15} /> GitHub
            </a>
          ) : (
            <span className="project-link-unavailable"><CodeXml size={15} /> {t.codeUnavailable}</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
