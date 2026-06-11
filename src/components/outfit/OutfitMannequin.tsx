'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { Shirt, Scissors, Footprints } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Clothing, Profile, BodySlot, OutfitBySlots } from '@/types'
import { BODY_SLOT_LABELS } from '@/types'
import { ClothingBadges } from '../clothing/ClothingBadges'

interface OutfitMannequinProps {
  outfit: OutfitBySlots
  profile?: Profile
  showUser?: boolean
  compact?: boolean
  className?: string
}

const slotConfig: Record<BodySlot, {
  icon: React.ComponentType<{ className?: string }>
  emptyText: string
  gradient: string
}> = {
  corpo: {
    icon: Shirt,
    emptyText: 'Sem peça superior',
    gradient: 'from-blue-500/10 to-indigo-500/5',
  },
  calça: {
    icon: Scissors,
    emptyText: 'Sem calça/bermuda',
    gradient: 'from-violet-500/10 to-purple-500/5',
  },
  pé: {
    icon: Footprints,
    emptyText: 'Sem calçado',
    gradient: 'from-emerald-500/10 to-teal-500/5',
  },
}

const slots: BodySlot[] = ['corpo', 'calça', 'pé']

function SlotItem({ slot, clothing, compact }: { slot: BodySlot; clothing?: Clothing; compact?: boolean }) {
  const config = slotConfig[slot]
  const Icon = config.icon
  const height = compact ? 'h-20' : 'h-28'

  if (!clothing) {
    return (
      <div className={cn(
        'flex items-center gap-3 rounded-xl border-2 border-dashed border-glass-border/50 px-3',
        height,
      )}>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-graphite-light flex-shrink-0">
          <Icon className="h-5 w-5 text-ice-muted/30" />
        </div>
        <div>
          <p className="text-xs font-medium text-ice-muted/40">{BODY_SLOT_LABELS[slot]}</p>
          <p className="text-[10px] text-ice-muted/25">{config.emptyText}</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        'group relative flex items-center gap-3 overflow-hidden rounded-xl border border-glass-border bg-gradient-to-r px-1',
        config.gradient,
        height,
      )}
    >
      {/* Clothing image */}
      <div className={cn(
        'relative flex-shrink-0 overflow-hidden rounded-lg',
        compact ? 'h-16 w-14' : 'h-24 w-20',
      )}>
        {clothing.image_url ? (
          <Image
            src={clothing.image_url}
            alt={clothing.name}
            fill
            className="object-cover"
            sizes="80px"
            unoptimized={clothing.image_url.startsWith('http') && !clothing.image_url.includes('supabase')}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-graphite-light">
            <Icon className="h-6 w-6 text-ice-muted/20" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1 pr-2">
        <span className="mb-0.5 inline-block rounded-full bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-ice-muted/60">
          {clothing.category}
        </span>
        <p className={cn(
          'truncate font-medium text-ice-white',
          compact ? 'text-xs' : 'text-sm',
        )}>
          {clothing.name}
        </p>
        {clothing.brand && !compact && (
          <p className="truncate text-[11px] text-ice-muted">{clothing.brand}</p>
        )}
        {!compact && (
          <ClothingBadges
            style={clothing.style}
            formality={clothing.formality}
            season={clothing.season}
            className="mt-1.5"
          />
        )}
      </div>

      {/* Color swatch */}
      {clothing.color && (
        <div
          className="h-3 w-3 flex-shrink-0 rounded-full border border-white/10"
          style={{ backgroundColor: clothing.color.startsWith('#') ? clothing.color : undefined }}
        />
      )}
    </motion.div>
  )
}

export function OutfitMannequin({
  outfit,
  profile,
  showUser = true,
  compact = false,
  className,
}: OutfitMannequinProps) {
  const getInitials = (name: string | null | undefined) =>
    (name ?? '?')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  const filledSlots = slots.filter((s) => outfit[s]).length

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-2xl border border-glass-border bg-graphite p-4 shadow-premium transition-shadow hover:shadow-elevated',
        className,
      )}
    >
      {/* User header */}
      {showUser && profile && (
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8 border border-glass-border">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback className="bg-graphite-light text-[10px] text-ice-muted">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-ice-white">
                {(profile.full_name ?? 'Usuário').split(' ')[0]}
              </p>
              <p className="text-[10px] text-ice-muted">@{profile.username}</p>
            </div>
          </div>
          <span className="rounded-full bg-electric-blue/10 px-2 py-0.5 text-[10px] font-medium text-electric-blue">
            {filledSlots} {filledSlots === 1 ? 'peça' : 'peças'}
          </span>
        </div>
      )}

      {/* Mannequin slots - stacked vertically */}
      <div className="space-y-2">
        {slots.map((slot, i) => (
          <motion.div
            key={slot}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <SlotItem slot={slot} clothing={outfit[slot]} compact={compact} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
