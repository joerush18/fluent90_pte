import { useEffect, useState } from 'react'

/** Round button bottom-right once the page has scrolled a screen; takes you back to the top. */
export default function BackToTop() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!shown) return null

  function up() {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    // Focus first: in Chrome, moving focus cancels a smooth scroll already under way.
    document.getElementById('main')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={up}
      aria-label="Back to top"
      className="clay-btn clay-btn-primary fixed bottom-4 right-4 z-40 !h-12 !min-h-0 !w-12 !rounded-full !p-0 sm:bottom-6 sm:right-6"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current" aria-hidden>
        <path d="M10 3.6 3.3 10.3l1.4 1.4L9 7.4V17h2V7.4l4.3 4.3 1.4-1.4L10 3.6Z" />
      </svg>
    </button>
  )
}
