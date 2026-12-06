import { useEffect, useRef, useState } from 'react'

/*
 * useElementWidth — tracks an element's content width via ResizeObserver.
 * Returns [ref, width]; width is 0 until measured.
 * Usage: const [ref, width] = useElementWidth(); <div ref={ref}>...
 */
export default function useElementWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) setWidth(entry.contentRect.width)
    })
    observer.observe(element)
    const initial = element.getBoundingClientRect().width
    if (initial > 0) setWidth(initial)
    return () => observer.disconnect()
  }, [])

  return [ref, width]
}
