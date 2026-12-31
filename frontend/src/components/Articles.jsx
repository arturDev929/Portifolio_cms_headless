import { useEffect, useState } from 'react'
import { ArrowDownRight, CalendarDays, ChevronDown, FileText } from 'lucide-react'
import { apiGet } from '../services/api.js'
import { ArticleCardSkeleton } from './Skeletons.jsx'

function markdownAsText(markdown) {
  return String(markdown || '')
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?|```/g, ''))
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '• ')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function Articles({ language, t }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiGet('/articles?limit=100')
      .then((result) => {
        if (!cancelled) setArticles(result.data || [])
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const locale = language === 'pt' ? 'pt-PT' : 'en'

  return (
    <section className="section articles-section" id="artigos">
      <div className="container">
        <div className="articles-heading">
          <div className="section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t.articlesEyebrow}</p>
            <h2>{t.articlesTitle} <span className="text-accent">{t.articlesAccent}</span></h2>
          </div>
          <p className="articles-intro">{t.articlesIntro}</p>
        </div>

        {error ? (
          <p className="articles-feedback" role="status">{t.articlesError}</p>
        ) : loading ? (
          <div className="articles-grid" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <ArticleCardSkeleton key={`article-skeleton-${index}`} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="articles-empty">
            <span><FileText size={22} /></span>
            <p>{t.noArticles}</p>
          </div>
        ) : (
          <div className="articles-grid">
            {articles.map((article, index) => {
              const content = markdownAsText(article.markdown_content)
              const summary = article.excerpt || content.slice(0, 220)
              const date = article.published_at
                ? new Date(article.published_at).toLocaleDateString(locale, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
                : null

              return (
                <article
                  className="article-card"
                  key={article.id}
                  style={{ animationDelay: `${Math.min(index, 8) * 80 + 80}ms` }}
                >
                  <div className="article-card-top">
                    <span className="article-icon"><FileText size={18} /></span>
                    {date && <span className="article-date"><CalendarDays size={13} /> {date}</span>}
                  </div>
                  <h3>{article.title}</h3>
                  <p className="article-summary">{summary}</p>
                  {content && (
                    <details className="article-reading">
                      <summary>
                        {t.readArticle}
                        <ChevronDown size={15} />
                      </summary>
                      <div className="article-content">
                        {content.split(/\n{2,}/).map((paragraph, paragraphIndex) => (
                          <p key={`${article.id}-${paragraphIndex}`}>{paragraph}</p>
                        ))}
                      </div>
                    </details>
                  )}
                  {!content && <span className="article-read-hint">{t.readArticle} <ArrowDownRight size={14} /></span>}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Articles
