'use client'

import { useEffect, RefObject } from 'react'
import { useMotionValue } from 'motion/react'

export function useMousePosition(ref: RefObject<HTMLElement | null>) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      // Normalize to -1 to 1 range relative to element center
      x.set((e.clientX - centerX) / (rect.width / 2))
      y.set((e.clientY - centerY) / (rect.height / 2))
    }

    const handleMouseLeave = () => {
      x.set(0)
      y.set(0)
    }

    element.addEventListener('mousemove', handleMouseMove)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mousemove', handleMouseMove)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [ref, x, y])

  return { x, y }
}
