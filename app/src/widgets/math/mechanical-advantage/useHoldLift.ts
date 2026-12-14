import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { EFFORT_SPEED } from './model'

export function useHoldLift(limit: number) {
  const [travel, setTravel] = useState(0)
  const progress = useRef(0)
  const frame = useRef<number | null>(null)
  const keys = useRef(new Set<string>())
  const pointer = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    keys.current.clear()
    pointer.current = null
  }, [])

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden) stop()
    }

    window.addEventListener('blur', stop)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      window.removeEventListener('blur', stop)
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      stop()
    }
  }, [stop])

  function start() {
    if (frame.current !== null || progress.current >= limit) return
    let previous = performance.now()

    function advance(now: number) {
      const next = Math.min(limit, progress.current + Math.max(0, now - previous) * EFFORT_SPEED / 1000)
      previous = Math.max(previous, now)
      progress.current = next
      setTravel(next)
      if (next === limit) stop()
      else frame.current = requestAnimationFrame(advance)
    }

    frame.current = requestAnimationFrame(advance)
  }

  function releasePointer(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    if (keys.current.size === 0) stop()
  }

  function cancelPointer(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId === pointer.current) stop()
  }

  return {
    travel,
    reset() {
      stop()
      progress.current = 0
      setTravel(0)
    },
    holdProps: {
      onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || pointer.current !== null || progress.current >= limit) return
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        pointer.current = event.pointerId
        start()
      },
      onPointerUp: releasePointer,
      onPointerCancel: cancelPointer,
      onLostPointerCapture: cancelPointer,
      onBlur: stop,
      onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key !== ' ' && event.key !== 'Enter') return
        event.preventDefault()
        if (event.repeat || progress.current >= limit) return
        keys.current.add(event.key)
        start()
      },
      onKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
        if (!keys.current.delete(event.key)) return
        event.preventDefault()
        if (!keys.current.size && pointer.current === null) stop()
      },
    },
  }
}
