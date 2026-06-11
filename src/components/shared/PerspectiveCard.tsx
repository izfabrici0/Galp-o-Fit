'use client'

import { useRef } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'
import { useMousePosition } from '@/hooks/useMousePosition'
import { cn } from '@/lib/utils'

interface PerspectiveCardProps {
  children: React.ReactNode
  className?: string
  intensity?: number
}

export function PerspectiveCard({
  children,
  className,
  intensity = 10,
}: PerspectiveCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { x, y } = useMousePosition(ref)

  const rotateX = useSpring(useTransform(y, [-1, 1], [intensity, -intensity]), {
    stiffness: 200,
    damping: 30,
  })
  const rotateY = useSpring(useTransform(x, [-1, 1], [-intensity, intensity]), {
    stiffness: 200,
    damping: 30,
  })

  // Light reflection gradient position
  const gradientX = useTransform(x, [-1, 1], [0, 100])
  const gradientY = useTransform(y, [-1, 1], [0, 100])

  return (
    <div ref={ref} className="perspective-1000" style={{ perspective: 1000 }}>
      <motion.div
        className={cn('relative', className)}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}

        {/* Light reflection overlay */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: useTransform(
              [gradientX, gradientY],
              ([gx, gy]) =>
                `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.06) 0%, transparent 60%)`,
            ),
          }}
        />
      </motion.div>
    </div>
  )
}
