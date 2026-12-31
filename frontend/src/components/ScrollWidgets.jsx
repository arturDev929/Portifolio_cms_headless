import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

// Thin progress bar fixed to the top of the viewport.
export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      const element = document.documentElement
      const max = element.scrollHeight - element.clientHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, element.scrollTop / max)) : 0)
    }

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

// Floating button that appears after the visitor scrolls past the hero and
// hides again over the footer, which already has its own "back to top" link.
export function BackToTop({ label = 'Voltar ao topo' }) {
  const [visible, setVisible] = useState(false)
  const [footerInView, setFooterInView] = useState(false)

  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      setVisible(window.scrollY > 640)
    }

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })

    const footer = document.querySelector('.site-footer')
    let observer
    if (footer && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        setFooterInView(entry.isIntersecting)
      }, { threshold: 0.15 })
      observer.observe(footer)
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [])

  const shown = visible && !footerInView

  return (
    <button
      type="button"
      className={`back-to-top-floating${shown ? ' is-visible' : ''}`}
      aria-label={label}
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <ArrowUp size={18} />
    </button>
  )
}
