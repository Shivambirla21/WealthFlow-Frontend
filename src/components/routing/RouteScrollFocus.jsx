import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/*
 * RouteScrollFocus — navigation behaviour (plan 5.6). On every route
 * change: scroll to top and move focus to the page <h1> so keyboard
 * and screen-reader users land on the new page. Lazy pages mount
 * asynchronously, so focus retries for ~2s until an h1 appears.
 */
export default function RouteScrollFocus() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)

    let tries = 0
    let raf
    const attempt = () => {
      const h1 = document.querySelector('#main h1')
      if (h1) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
        h1.focus({ preventScroll: true })
        return
      }
      if (++tries < 120) raf = requestAnimationFrame(attempt)
    }
    raf = requestAnimationFrame(attempt)
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  return null
}
