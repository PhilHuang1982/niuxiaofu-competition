import { useState, useEffect, useCallback } from 'react'

/**
 * Typewriter effect for a string.
 * @param {string} text      - full target string
 * @param {number} speedMs   - ms per character
 * @param {boolean} enabled  - false = instant show
 */
export function useTypewriter(text, speedMs = 28, enabled = true) {
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setShown(text)
      setDone(true)
      return
    }
    setShown('')
    setDone(false)
    if (!text) { setDone(true); return }

    let i = 0
    let timer

    const tick = () => {
      i++
      setShown(text.slice(0, i))
      if (i >= text.length) {
        setDone(true)
        return
      }
      timer = setTimeout(tick, speedMs)
    }
    timer = setTimeout(tick, speedMs)
    return () => clearTimeout(timer)
  }, [text, speedMs, enabled])

  const skip = useCallback(() => {
    setShown(text)
    setDone(true)
  }, [text])

  return { shown, done, skip }
}
