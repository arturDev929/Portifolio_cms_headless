// Reusable loading placeholders. The shimmer is defined in App.css and the
// shapes mirror the real cards so layouts do not jump when data arrives.

export function Skeleton({ className = '', style }) {
  return <span className={`skeleton ${className}`} style={style} aria-hidden="true" />
}

export function ProjectCardSkeleton() {
  return (
    <article className="project-card skeleton-card" aria-hidden="true">
      <div className="project-visual sk-visual">
        <Skeleton className="sk-block sk-cover" />
      </div>
      <div className="project-details">
        <div className="project-meta">
          <Skeleton className="sk-line sk-w-30" />
          <Skeleton className="sk-line sk-w-20" />
        </div>
        <Skeleton className="sk-line sk-title sk-w-75" />
        <Skeleton className="sk-line" />
        <Skeleton className="sk-line sk-w-90" />
        <Skeleton className="sk-line sk-w-55" />
        <div className="project-tags">
          <Skeleton className="sk-chip" />
          <Skeleton className="sk-chip" />
          <Skeleton className="sk-chip" />
        </div>
        <div className="project-links">
          <Skeleton className="sk-line sk-w-30" />
          <Skeleton className="sk-line sk-w-30" />
        </div>
      </div>
    </article>
  )
}

export function ArticleCardSkeleton() {
  return (
    <article className="article-card skeleton-card" aria-hidden="true">
      <div className="article-card-top">
        <Skeleton className="sk-icon" />
        <Skeleton className="sk-line sk-w-25" />
      </div>
      <Skeleton className="sk-line sk-title sk-w-85" />
      <Skeleton className="sk-line" />
      <Skeleton className="sk-line sk-w-95" />
      <Skeleton className="sk-line sk-w-70" />
      <div className="article-reading sk-reading">
        <Skeleton className="sk-line sk-w-35" />
      </div>
    </article>
  )
}

export function SkillCardSkeleton() {
  return (
    <article className="skill-card skeleton-card" aria-hidden="true">
      <div className="skill-card-heading">
        <Skeleton className="sk-icon" />
        <Skeleton className="sk-line sk-w-55" />
      </div>
      <ul className="sk-skill-list">
        {[80, 65, 90, 70].map((width) => (
          <li key={width}>
            <Skeleton className="sk-dot" />
            <Skeleton className="sk-line" style={{ width: `${width}%` }} />
          </li>
        ))}
      </ul>
    </article>
  )
}

export function ExperienceSkeleton() {
  return (
    <article className="experience-note skeleton-card" aria-hidden="true">
      <Skeleton className="sk-line sk-w-30" />
      <Skeleton className="sk-line sk-title sk-w-70" />
      <Skeleton className="sk-line sk-w-40" />
      <Skeleton className="sk-line sk-w-95" />
      <Skeleton className="sk-line sk-w-80" />
    </article>
  )
}

export function AdminTableSkeletonRows({ rows = 5, columns = 4 }) {
  return Array.from({ length: rows }, (_, rowIndex) => (
    <tr key={`skeleton-row-${rowIndex}`} className="cms-skeleton-row" aria-hidden="true">
      {Array.from({ length: columns }, (_, columnIndex) => (
        <td key={`skeleton-cell-${rowIndex}-${columnIndex}`}>
          {columnIndex === 0 ? (
            <div className="cms-table-title">
              <Skeleton className="sk-avatar" />
              <div>
                <Skeleton className="sk-line sk-w-55" />
                <Skeleton className="sk-line sk-w-35" />
              </div>
            </div>
          ) : columnIndex === columns - 1 ? (
            <div className="cms-row-actions">
              <Skeleton className="sk-button" />
              <Skeleton className="sk-icon-button" />
            </div>
          ) : (
            <Skeleton className={`sk-line ${columnIndex === 1 ? 'sk-w-45' : 'sk-w-30'}`} />
          )}
        </td>
      ))}
    </tr>
  ))
}
