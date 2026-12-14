import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { EFFORT_SPEED } from './model'

export function useHoldLift(limit: number) {
  const [travel, setTravel] = useState(0)
  const [holding, setHolding] = useState(false)
  const progress = useRef(0)
  const frame = useRef<number | null>(null)
  const previous = useRef(0)
  const keys = useRef(new Set<string>())
  const pointer = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    keys.current.clear()
    pointer.current = null
  }, [])

  const pause = useCallback(() => {
    stop()
    setHolding(false)
  }, [stop])

  const advanceTravel = useCallback((now: number) => {
    const elapsed = Math.max(0, now - previous.current)
    previous.current = Math.max(previous.current, now)
    progress.current = Math.min(limit, progress.current + elapsed * EFFORT_SPEED / 1000)
    setTravel(progress.current)
  }, [limit])

  const finishHold = useCallback(() => {
    if (frame.current !== null) advanceTravel(performance.now())
    pause()
  }, [advanceTravel, pause])

  useEffect(() => {
    function releasePointer(event: globalThis.PointerEvent) {
      if (event.pointerId !== pointer.current) return
      pointer.current = null
      if (keys.current.size === 0) finishHold()
    }

    function cancelPointer(event: globalThis.PointerEvent) {
      if (event.pointerId === pointer.current) pause()
    }

    function pauseWhenHidden() {
      if (document.hidden) pause()
    }

    window.addEventListener('pointerup', releasePointer, true)
    window.addEventListener('pointercancel', cancelPointer, true)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      window.removeEventListener('pointerup', releasePointer, true)
      window.removeEventListener('pointercancel', cancelPointer, true)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      stop()
    }
  }, [finishHold, pause, stop])

  function start() {
    if (frame.current !== null || progress.current >= limit) return
    previous.current = performance.now()
    setHolding(true)

    function advance(now: number) {
      advanceTravel(now)
      if (progress.current === limit) pause()
      else frame.current = requestAnimationFrame(advance)
    }

    frame.current = requestAnimationFrame(advance)
  }

  return {
    travel,
    holding,
    reset() {
      pause()
      progress.current = 0
      setTravel(0)
    },
    holdProps: {
      onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || pointer.current !== null || progress.current >= limit) return
        event.preventDefault()
        pointer.current = event.pointerId
        start()
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          // The window listeners still handle release inside the page.
        }
      },
      onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
        if (event.pointerId === pointer.current) pause()
      },
      onPointerLeave(event: PointerEvent<HTMLButtonElement>) {
        if (event.pointerId === pointer.current && !event.currentTarget.hasPointerCapture?.(event.pointerId)) pause()
      },
      onContextMenu(event: MouseEvent<HTMLButtonElement>) {
        event.preventDefault()
      },
      onBlur() {
        if (keys.current.size) pause()
      },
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
        if (!keys.current.size && pointer.current === null) finishHold()
      },
    },
  }
}
