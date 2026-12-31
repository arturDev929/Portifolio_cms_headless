import { useEffect, useState } from 'react'
import { ArrowUpRight, FolderSearch } from 'lucide-react'
import ProjectCard from './ProjectCard.jsx'
import projects from './projectsData.js'
import { apiGet } from '../services/api.js'
import { socialLinks } from '../socialLinks.js'
import { ProjectCardSkeleton } from './Skeletons.jsx'

function Projects({ language, t }) {
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [remoteProjects, setRemoteProjects] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiGet('/projects?limit=100')
      .then((result) => {
        if (!cancelled) setRemoteProjects(Array.isArray(result.data) ? result.data : [])
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const isLoading = remoteProjects === null && !loadFailed
  // When the API is unavailable, keep the curated static projects as fallback.
  const sourceProjects = remoteProjects ?? (loadFailed ? projects : [])
  const filteredProjects = activeCategory === 'Todos'
    ? sourceProjects
    : sourceProjects.filter((project) => (
      project.category === activeCategory
      || project.category_name === activeCategory
    ))

  return (
    <section className="section projects-section" id="projetos">
      <div className="container">
        <div className="projects-topline">
          <div className="section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t.projectsEyebrow}</p>
            <h2>{t.projectsTitle}<br /><span className="text-accent">{t.projectsAccent}</span></h2>
          </div>
          <a className="text-link projects-all-link" href={socialLinks.github} target="_blank" rel="noopener noreferrer">
            {t.moreGithub} <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="project-filters" role="group" aria-label={t.filterLabel}>
          {t.categories.map((category, index) => {
            const isActive = (index === 0 && activeCategory === 'Todos')
              || (index > 0 && activeCategory === category)
            return (
              <button
                className={isActive ? 'filter-button is-active' : 'filter-button'}
                type="button"
                key={t.categories[index]}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(index === 0 ? 'Todos' : category)}
              >
                {category}
              </button>
            )
          })}
          <span className="filter-count">
            {isLoading ? '··' : String(filteredProjects.length).padStart(2, '0')} {t.projectCount}
          </span>
        </div>

        {isLoading ? (
          <div className="projects-grid" aria-busy="true" aria-label={t.projectsEyebrow}>
            {Array.from({ length: 6 }, (_, index) => (
              <ProjectCardSkeleton key={`project-skeleton-${index}`} />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-empty">
            <span><FolderSearch size={24} /></span>
            <strong>{language === 'pt' ? 'Nenhum projeto nesta categoria' : 'No projects in this category'}</strong>
            <p>{language === 'pt' ? 'Experimenta outro filtro ou volta mais tarde.' : 'Try another filter or check back later.'}</p>
            <button type="button" className="button button-secondary" onClick={() => setActiveCategory('Todos')}>
              {language === 'pt' ? 'Ver todos' : 'Show all'}
            </button>
          </div>
        ) : (
          <div className="projects-grid" key={activeCategory}>
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                language={language}
                t={t}
                index={index}
                style={{ animationDelay: `${Math.min(index, 8) * 70 + 60}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default Projects
