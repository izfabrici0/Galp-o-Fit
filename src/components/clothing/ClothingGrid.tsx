'use client'

import { motion } from 'motion/react'
import { Shirt } from 'lucide-react'
import { ClothingCard } from '@/components/clothing/ClothingCard'
import { cn } from '@/lib/utils'
import type { Clothing, Profile } from '@/types'

interface ClothingGridProps {
  clothes: Clothing[]
  profile?: Profile
  date?: string
  showUser?: boolean
  showDelete?: boolean
  onDelete?: (id: string) => void
  onCardClick?: (clothing: Clothing) => void
  className?: string
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 24,
    },
  },
}

export function ClothingGrid({
  clothes,
  profile,
  date,
  showUser = false,
  showDelete = false,
  onDelete,
  onCardClick,
  className,
}: ClothingGridProps) {
  if (clothes.length === 0) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-graphite-light">
          <Shirt className="h-10 w-10 text-ice-muted/40" />
        </div>
        <p className="text-sm text-ice-muted">Nenhuma roupa encontrada</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      className={cn(
        'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        className,
      )}
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {clothes.map((clothing) => (
        <motion.div key={clothing.id} variants={itemVariants}>
          <ClothingCard
            clothing={clothing}
            profile={profile}
            date={date}
            showUser={showUser}
            showDelete={showDelete}
            onDelete={onDelete}
            onClick={() => onCardClick?.(clothing)}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}
